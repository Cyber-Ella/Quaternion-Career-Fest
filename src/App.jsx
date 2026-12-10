import React, { useEffect, useMemo, useState } from 'react';
import { ROLES, COMPANIES } from './data.js';
import { SITE_CONFIG as CFG } from './config.js';

const EV = CFG.event;
const fmt = (value, fallback = 'To be confirmed') => value || fallback;

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <span className="mark-blue" />
      <span className="mark-green" />
      <span className="mark-orange" />
      <span className="mark-silver" />
    </div>
  );
}

function Arrow({ diagonal = false }) {
  return (
    <span className="arrow" aria-hidden="true">
      {diagonal ? '↗' : '→'}
    </span>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [company, setCompany] = useState('');
  const [toast, setToast] = useState('');
  const [formNote, setFormNote] = useState('');
  const [form, setForm] = useState({ name: '', email: '', area: '' });
  const [now, setNow] = useState(Date.now());
  const [rolesInView, setRolesInView] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const target = document.getElementById('roles');
    if (!target || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setRolesInView(entry.isIntersecting),
      { threshold: 0.05 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(''), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const companies = useMemo(
    () => [...new Set(ROLES.map(r => r[1]))].sort(),
    []
  );

  const filteredRoles = useMemo(
    () =>
      ROLES.filter(([title, employer]) =>
        (!company || employer === company) &&
        `${title} ${employer}`.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [query, company]
  );

  const target = EV.dateISO ? new Date(EV.dateISO).getTime() : NaN;
  const diff = target - now;

  const countdown = Number.isFinite(target)
    ? {
        days: Math.max(0, Math.floor(diff / 86400000)),
        hours: Math.max(0, Math.floor((diff % 86400000) / 3600000)),
        mins: Math.max(0, Math.floor((diff % 3600000) / 60000)),
        ended: diff <= 0
      }
    : null;

  const mailto = (subject, body) =>
    `mailto:${encodeURIComponent(CFG.applyEmail.trim()).replace('%40', '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const applicationBody = (title, employer) =>
    `Hello Quaternion team,

I would like to apply for the ${title} role (${employer}).

Full name:
Phone number:
Current location:

My CV is attached. A short note about me:

(Applied via the ${EV.name || 'Career Fest'} landing page)`;

  const apply = (title, employer) => {
    if (!CFG.applyEmail.trim()) {
      setToast('Applications by email open soon. Please visit our booth or check back shortly.');
      return;
    }

    window.location.href = mailto(
      `Application: ${title} (${employer})`,
      applicationBody(title, employer)
    );
  };

  const share = async () => {
    const url = CFG.siteUrl || window.location.href.split('#')[0];

    const payload = {
      title: 'Careers at Quaternion Corp',
      text: `Open roles at Quaternion Group. Meet us at ${EV.name || 'Career Fest'}.`,
      url
    };

    try {
      if (navigator.share) {
        await navigator.share(payload);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setToast('Link copied');
      } else {
        setToast(url);
      }
    } catch {
      /* User cancelled native share. */
    }
  };

  const submitCommunity = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setFormNote('Please enter your name and a valid email address.');
      return;
    }

    if (!CFG.applyEmail.trim()) {
      setFormNote('Thank you. This form goes live as soon as our careers inbox is connected.');
      return;
    }

    const body = `Please add me to the Quaternion talent community.

Name: ${form.name}
Email: ${form.email}
Area of interest: ${form.area || '-'}

(Sent via the ${EV.name || 'Career Fest'} landing page)`;

    setFormNote('Opening your email app. Press send to finish.');
    window.location.href = mailto(`Talent community: ${form.name}`, body);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="colour-rule" />

      <header className="header" id="top">
        <div className="wrap nav-wrap">
          <a className="logo" href="#top" aria-label="Quaternion Corp home">
            <img src="/images/logo.png" alt="Quaternion Corp" />
            <span>QUATERNION <b>CORP</b></span>
          </a>

          <button
            className={`menu-toggle ${menuOpen ? 'active' : ''}`}
            onClick={() => setMenuOpen(v => !v)}
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <i />
            <i />
            <i />
          </button>

          <nav
            className={menuOpen ? 'nav-links open' : 'nav-links'}
            id="site-nav"
            aria-label="Main navigation"
          >
            {[
              ['About', '#about'],
              ['Opportunities', '#roles'],
              ['Our businesses', '#businesses'],
              ['The process', '#how'],
              ['Visit us', '#visit']
            ].map(([label, href]) => (
              <a key={href} href={href} onClick={closeMenu}>
                {label}
              </a>
            ))}

            <a className="nav-cta" href="#roles" onClick={closeMenu}>
              Explore roles <Arrow diagonal />
            </a>
          </nav>
        </div>
      </header>

      <main id="main">

        {/* HERO SECTION */}
        <section className="hero">
          <div className="hero-grid wrap">
            <div className="hero-main">
              <div className="eyebrow">
                <span className="live-dot" /> {EV.name}
                <span className="eyebrow-sep">/</span> {EV.dateLabel}
              </div>

              <p className="hero-kicker">A new chapter starts with people.</p>

              <h1>
                Build<br />
                <em>with us.</em>
              </h1>

              <div className="hero-bottom">
                <p>
                  Bring your perspective, craft and ambition. Explore
                  opportunities to help build businesses across the Quaternion
                  Group.
                </p>

                <div className="hero-actions">
                  <a className="button button-primary" href="#roles">
                    Explore open roles <Arrow />
                  </a>

                  <a className="text-link" href="#about">
                    Discover Quaternion <Arrow diagonal />
                  </a>
                </div>

                {countdown && (
                  <div className="countdown" aria-live="polite">
                    {countdown.ended ? (
                      <p>Thank you for visiting us. Applications are still open.</p>
                    ) : (
                      <>
                        <div>
                          <b>{countdown.days}</b>
                          <span>days</span>
                        </div>

                        <div>
                          <b>{countdown.hours}</b>
                          <span>hours</span>
                        </div>

                        <div>
                          <b>{countdown.mins}</b>
                          <span>mins</span>
                        </div>

                        <p>
                          until we meet in {(EV.city || 'Lagos').split(',')[0]}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="hero-art" aria-label="Quaternion professionals collaborating">
              <img
                className="hero-art-photo"
                src="/images/hero.png"
                alt="Black African professionals collaborating around a laptop"
              />

              <div className="art-index">Q / 01</div>

              <div className="art-caption">
                <span>QUATERNION GROUP</span>
                <span>PEOPLE MAKE THE DIFFERENCE</span>
              </div>

              <div className="art-coordinate">
                06° 27' N&nbsp;&nbsp; 03° 24' E
              </div>
            </div>

            <div className="hero-footnote">
              <span>01 — CAREER FEST 2026</span>
              <span>
                OPPORTUNITY ACROSS OUR PORTFOLIO <Arrow diagonal />
              </span>
            </div>
          </div>
        </section>

        {/* EVENT DETAILS */}
        <section className="event-strip" aria-label="Event details">
          <div className="wrap event-grid">
            <div className="event-intro">
              <span className="micro-label">MEET US</span>
              <strong>{EV.name}</strong>
            </div>

            <div>
              <span className="micro-label">DATE</span>
              <strong>{EV.dateLabel}</strong>
            </div>

            <div>
              <span className="micro-label">TIME</span>
              <strong>{fmt(EV.time)}</strong>
            </div>

            <div>
              <span className="micro-label">LOCATION</span>
              <strong>{fmt(EV.venue, EV.city || 'Lagos, Nigeria')}</strong>
            </div>
          </div>
        </section>

        {/* ABOUT SECTION */}
<section className="section about-section" id="about">
  <div className="wrap about-layout">

    <div className="section-index">
      01 <span>— ABOUT THE GROUP</span>
    </div>

    {/* INTRODUCTION */}
    <div className="about-content">

      <p className="section-kicker">WHO WE ARE</p>

      <h2>
        Four equal elements.
        <br />
        <em>Something greater.</em>
      </h2>

      <div className="about-intro-grid">

        <div className="about-intro-text">

          <p className="large-copy">
            <strong>QUATERNION CORP</strong> is a diversified business
            corporation built on a simple philosophy: four equal
            elements, coming together to create something greater.
          </p>

          <p className="small-copy">
            Our journey began in <strong>2002</strong>, with the
            establishment of our first business. Over the years,
            that entrepreneurial foundation has grown into a
            connected ecosystem of businesses spanning trade and
            investment, sports, professional services, branding and
            manufacturing, fashion, media and entertainment,
            environmental sustainability, experiences and venture
            creation.
          </p>

        </div>

        <figure className="about-photo">
          <img
            src="/images/culture-1.jpg"
            alt="Professionals collaborating and sharing ideas"
            loading="lazy"
          />
          <div className="art-grid-lines" />

              <div className="art-maze">
                <span className="maze-a" />
                <span className="maze-b" />
                <span className="maze-c" />
                <span className="maze-d" />
                <span className="maze-e" />
              </div>
          
          <figcaption>
            QUATERNION CORP / PEOPLE AND POSSIBILITIES
          </figcaption>
        </figure>

      </div>

      {/* COMPANY HISTORY */}
      <div className="about-history">

        <div className="history-year">2002</div>

        <div className="history-copy">
          <p className="section-kicker">OUR JOURNEY</p>

          <h3>Built on enterprise.<br /><em>Growing through possibility.</em></h3>

          <p>
            Our journey began with the establishment of our first
            business. Today, that foundation continues to inform
            the growth of a connected ecosystem of businesses.
          </p>
        </div>

      </div>

      {/* BUSINESS ECOSYSTEM */}
      <div className="about-ecosystem">

        <p className="section-kicker">OUR BUSINESS ECOSYSTEM</p>

        <h3>
          Diverse sectors.
          <br />
          <em>One connected group.</em>
        </h3>

        <div className="ecosystem-grid">

          {[
            'Trade & Investment',
            'Sports',
            'Professional Services',
            'Branding & Manufacturing',
            'Fashion',
            'Media & Entertainment',
            'Environmental Sustainability',
            'Experiences',
            'Venture Creation'
          ].map((item, index) => (
            <div className="ecosystem-item" key={item}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{item}</strong>
              <span className="ecosystem-arrow">↗</span>
            </div>
          ))}

        </div>

      </div>

      {/* HOW WE WORK */}
      <div className="about-philosophy">

        <div>
          <p className="section-kicker">HOW WE WORK</p>
          <h3>
            Independent businesses.
            <br />
            <em>Shared growth.</em>
          </h3>
        </div>

        <div className="philosophy-copy">

          <p>
            Our businesses operate independently, but they are
            designed to complement one another, creating
            opportunities for collaboration, innovation and
            shared growth.
          </p>

          <p>
            As we build the next chapter of QUATERNION CORP,
            we are building more than businesses. We are building
            people, capabilities and opportunities.
          </p>

          <p>
            And we are looking for talented people who want to
            be part of that journey.
          </p>

          <strong className="about-closing">BUILD WITH US.</strong>

        </div>

      </div>

    </div>
  </div>
</section>

        {/* MANIFESTO */}
        <section className="manifesto">
          <div className="wrap manifesto-inner">
            <BrandMark />
            <p>
              Different disciplines.<br />
              <em>Shared ambition.</em>
            </p>
            <span>QUATERNION CORP / BUILD WITH US</span>
          </div>
        </section>

        {/* CULTURE GALLERY */}
        <section className="culture-gallery" aria-label="People and culture at Quaternion">
          <div className="wrap culture-gallery-grid">
            <figure>
              <img src="/images/culture-1.jpg" alt="Colleagues working together" />
              <figcaption>01 / COLLABORATE</figcaption>
            </figure>

            <figure>
              <img
                src="/images/culture-2.jpg"
                alt="Two colleagues sharing ideas over a laptop"
              />
              <figcaption>02 / EXCHANGE IDEAS</figcaption>
            </figure>

            <figure>
              <img
                src="/images/culture-3.jpg"
                alt="Professionals meeting and connecting"
              />
              <figcaption>03 / GROW TOGETHER</figcaption>
            </figure>
          </div>
        </section>

        {/* ROLES SECTION */}
        <section className="section roles-section" id="roles">
          <div className="wrap">
            <div className="section-heading">
              <div>
                <div className="section-index">
                  02 <span>— FIND YOUR PLACE</span>
                </div>

                <p className="section-kicker">2027 staff requirements</p>

                <h2>
                  Current<br />
                  <em>opportunities.</em>
                </h2>
              </div>

              <p className="heading-aside">
                A range of roles across the Quaternion Group. Find the work
                that fits your experience, strengths and ambition.
              </p>
            </div>

            <div className="role-tools">
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  type="search"
                  placeholder="Search by role or company"
                  aria-label="Search roles"
                />
              </label>

              <label className="filter-box">
                <span>FILTER BY COMPANY</span>
                <select
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  aria-label="Filter by company"
                >
                  <option value="">All companies</option>
                  {companies.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <span className="role-count">
                {filteredRoles.length.toString().padStart(2, '0')} OPEN{' '}
                {filteredRoles.length === 1 ? 'ROLE' : 'ROLES'}
              </span>
            </div>

            <div className="role-list">
              {filteredRoles.map(([title, employer], i) => (
                <article
                  className="role-row"
                  key={`${title}-${employer}-${i}`}
                >
                  <span className="role-number">
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  <div className="role-info">
                    <h3>{title}</h3>
                    <span>{employer}</span>
                  </div>

                  <button
                    className="apply-link"
                    onClick={() => apply(title, employer)}
                  >
                    Apply <Arrow diagonal />
                  </button>
                </article>
              ))}
            </div>

            {filteredRoles.length === 0 && (
              <div className="no-results">
                No roles match your search.{' '}
                <button onClick={() => { setQuery(''); setCompany(''); }}>
                  Clear filters
                </button>
              </div>
            )}

            <p className="roles-note">
              Role titles are drawn from the Quaternion Group 2027 staffing
              requirements. Applications are submitted by email.
            </p>
          </div>
        </section>

        {/* PROCESS SECTION */}
        <section className="section process-section" id="how">
          <div className="wrap process-layout">
            <div>
              <div className="section-index">
                03 <span>— THE PROCESS</span>
              </div>

              <p className="section-kicker">Straightforward by design</p>

              <h2>
                Three steps.<br />
                <em>One next move.</em>
              </h2>

              <p className="process-intro">
                No account. No complicated application portal. Just find a
                role and introduce yourself.
              </p>
            </div>

            <div className="process-steps">
              {[
                ['01', 'Choose your role', 'Browse the opportunities and select the position that fits your skills.'],
                ['02', 'Start your email', 'Tap Apply. Your email app opens with the role and subject already filled in.'],
                ['03', 'Send your CV', 'Attach your CV and include your contact details and a short introduction.']
              ].map(([n, t, d]) => (
                <article className="process-step" key={n}>
                  <span>{n}</span>
                  <div>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                  <Arrow diagonal />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* BUSINESSES SECTION */}
        <section className="section businesses-section" id="businesses">
          <div className="wrap">
            <div className="section-heading companies-heading">
              <div>
                <div className="section-index">
                  04 <span>— THE PORTFOLIO</span>
                </div>

                <p className="section-kicker">Many businesses, shared ambition</p>

                <h2>
                  Meet the<br />
                  <em>Quaternion Group.</em>
                </h2>
              </div>

              <p className="heading-aside">
                Explore the businesses and teams that make up our portfolio.
                Open opportunities are listed in the section above.
              </p>
            </div>

            <div className="company-grid">
              {COMPANIES.map(([type, name, description], i) => (
                <article className="company-card" key={name}>
                  <div className="company-card-top">
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <span className={`company-accent accent-${i % 4}`} />
                  </div>

                  <p>{type}</p>
                  <h3>{name}</h3>

                  <div className="company-card-bottom">
                    <span>{description}</span>
                    <Arrow diagonal />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* VISIT SECTION */}
        <section className="visit-section" id="visit">
          <div className="wrap visit-layout">
            <div>
              <div className="section-index">
                05 <span>— IN PERSON</span>
              </div>

              <p className="section-kicker">Visit us at the event</p>

              <h2>
                Let's meet<br />
                <em>in person.</em>
              </h2>

              <p className="visit-copy">
                Speak to our team, learn more about the roles and tell us what
                you could bring to the group.
              </p>

              <button className="button button-light" onClick={share}>
                Share this page <Arrow diagonal />
              </button>
            </div>

            <div className="visit-panel">
              <img
                className="booth-photo"
                src="/images/booth.jpg"
                alt="Quaternion Corp event booth"
              />

              <BrandMark />

              <span className="micro-label">EVENT DETAILS</span>
              <h3>{EV.name}</h3>

              <dl>
                <div>
                  <dt>DATE</dt>
                  <dd>{EV.dateLabel}</dd>
                </div>

                <div>
                  <dt>TIME</dt>
                  <dd>{fmt(EV.time)}</dd>
                </div>

                <div>
                  <dt>VENUE</dt>
                  <dd>{fmt(EV.venue)}</dd>
                </div>

                <div>
                  <dt>BOOTH</dt>
                  <dd>{fmt(EV.booth)}</dd>
                </div>
              </dl>

              <span className="panel-foot">
                QUATERNION CORP <b> / </b> BUILD WITH US
              </span>
            </div>
          </div>
        </section>

        {/* COMMUNITY SECTION */}
        <section className="section community-section" id="community">
          <div className="wrap community-layout">
            <div>
              <div className="section-index">
                06 <span>— STAY CONNECTED</span>
              </div>

              <p className="section-kicker">
                Your next opportunity may be ahead
              </p>

              <h2>
                Not seeing<br />
                <em>your role?</em>
              </h2>

              <p className="community-copy">
                Tell us what you do best. Join the Quaternion talent community
                and hear about future opportunities.
              </p>
            </div>

            <form
              className="community-form"
              onSubmit={submitCommunity}
              noValidate
            >
              <label>
                Your name
                <input
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  autoComplete="name"
                  placeholder="e.g. Ada Okafor"
                  required
                />
              </label>

              <label>
                Email address
                <input
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label>
                Area of interest <span>(optional)</span>
                <input
                  value={form.area}
                  onChange={e => setForm({ ...form, area: e.target.value })}
                  placeholder="e.g. design, operations, sales"
                />
              </label>

              <button className="button button-primary" type="submit">
                Join the community <Arrow />
              </button>

              <p className="form-note" role="status">{formNote}</p>
            </form>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="section faq-section" id="faq">
          <div className="wrap faq-layout">
            <div>
              <div className="section-index">
                07 <span>— GOOD TO KNOW</span>
              </div>

              <p className="section-kicker">A few quick answers</p>

              <h2>
                Before you<br />
                <em>apply.</em>
              </h2>
            </div>

            <div className="faq-list">
              {[
                ['How do I apply?', 'Choose a role, tap Apply, and your email app opens with the subject filled in. Attach your CV and send.'],
                ['Do I need to create an account?', 'No. Applying is by email only.'],
                ['What should I include in my email?', 'Your CV, your full name, your phone number, and a short note on why the role suits you.'],
                ['Can I apply for more than one role?', 'Yes. Send a separate email for each role so we can route it to the right team.'],
                ["What if my role isn't listed?", 'Join the talent community above and tell us what you do best.']
              ].map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}<span>+</span>
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="wrap footer-main">
          <a className="logo footer-logo" href="#top">
            <img src="/images/logo.png" alt="Quaternion Corp" />
          </a>

          <p>
            Build with us.<br />
            <span>Make your next move count.</span>
          </p>

          <a className="back-top" href="#top">BACK TO TOP ↑</a>
        </div>

        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} QUATERNION CORP</span>
          <span>FOUR ELEMENTS. ONE ENTITY.</span>
          <span>
            {CFG.contactPhone
              ? `CONTACT: ${CFG.contactPhone}`
              : 'CAREERS / CAREER FEST 2026'}
          </span>
        </div>
      </footer>

      {!rolesInView && (
        <a className="mobile-apply" href="#roles">
          Explore open roles <Arrow />
        </a>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
        }
