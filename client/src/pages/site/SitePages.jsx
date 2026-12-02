import { useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../../components/Seo.jsx';
import Reveal from '../../components/Reveal.jsx';
import { Alert, Field } from '../../components/ui.jsx';
import { api } from '../../api.js';

const categories = [
  { name: 'Double-Sided Foam Tape', text: 'Conformable foam core tapes for emblems, trim and body-side mouldings.', tags: ['Emblems', 'Trim', 'Mouldings'], c1: '#ff8a3d', c2: '#ff5a00' },
  { name: 'Double-Sided Acrylic Tape', text: 'High-strength, transparent bonding for nameplates and interior parts.', tags: ['Nameplates', 'Interior', 'Clear bond'], c1: '#5aa2ff', c2: '#1f5eff' },
  { name: 'VHB Mounting Tape', text: 'Structural-grade acrylic foam that replaces rivets and mechanical fasteners.', tags: ['Structural', 'Panels', 'Long life'], c1: '#8b7bff', c2: '#5b3df5' },
  { name: 'Masking Tape', text: 'Clean-release tapes for paint masking, two-tone finishes and striping.', tags: ['Painting', 'Striping', 'Clean release'], c1: '#f6d365', c2: '#e0a100' },
  { name: 'PET & Reflective Tape', text: 'Durable films for branding, safety markings and conspicuity applications.', tags: ['Branding', 'Safety', 'Outdoor'], c1: '#3ddc97', c2: '#0f9d63' },
  { name: 'Foil, Cloth & Gasket Tape', text: 'Heat, abrasion and sealing solutions for under-bonnet and harness use.', tags: ['Heat shield', 'Harness', 'Sealing'], c1: '#9fb1c9', c2: '#52647e' },
];

const industries = [
  ['Tier 1 Automotive Suppliers', 'Complete tape supply for OEM-facing assembly lines, with consistent batch quality and traceable rolls.'],
  ['Tier 2 Component Makers', 'Cut-to-length and slit tapes for moulded, stamped and decorative components.'],
  ['Commercial Vehicles', 'Branding, reflective marking and panel-mounting tapes built for heavy duty cycles.'],
  ['Two-Wheelers', 'Decals, tank graphics and trim bonding that handle vibration, heat and weather.'],
  ['Electric Vehicles', 'Battery pack insulation, shielding and lightweight bonding alternatives to fasteners.'],
  ['Aftermarket & Accessories', 'Reliable tapes for body kits, stickering and accessory installation.'],
];

const capabilities = [
  ['Wide range', 'Over 200 tape grades from leading global manufacturers, available from stock.'],
  ['Roll-level traceability', 'Every roll carries a unique ID and its remaining length is tracked after each cut.'],
  ['Cut-to-length service', 'Precise lengths cut from master rolls to match your production schedule.'],
  ['Multiple sourcing', 'A network of approved vendors keeps supply steady and prices competitive.'],
  ['Stock visibility', 'Live availability in rolls and metres, with low-stock monitoring on every grade.'],
  ['Quality handling', 'Damaged or unusable material is quarantined and removed from available stock.'],
];

const process = [
  ['Enquiry', 'Share your application, substrate and volume requirement.'],
  ['Recommendation', 'We shortlist tape grades that suit your bonding conditions.'],
  ['Supply', 'Rolls are cut to length and dispatched against your schedule.'],
  ['Support', 'Repeat orders and stock planning handled by our team.'],
];

const faqs = [
  ['Which tapes do you supply?', 'Foam, acrylic, VHB, masking, PET, reflective, foil, cloth and gasket tapes. In total we stock more than 200 grades in different widths and thicknesses.'],
  ['Can you supply a specific length instead of a full roll?', 'Yes. We cut the length your production needs from a master roll, and the leftover roll goes back to stock with its remaining length recorded.'],
  ['Do you work with Tier 1 and Tier 2 suppliers?', 'Yes. Our customers are Tier 1 and Tier 2 automotive suppliers that need branding, stickering and bonding tapes.'],
  ['How quickly can I get a quote?', 'Send an enquiry from the contact page with your application and volume. Our team replies within one working day.'],
];

function RollIcon({ c1, c2, size = 64 }) {
  const id = `g${c1.slice(1)}${c2.slice(1)}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
      <circle cx="32" cy="32" r="28" fill={`url(#${id})`} />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      <circle cx="32" cy="32" r="11" fill="#0b1626" />
      <circle cx="32" cy="32" r="6" fill="#fff" fillOpacity=".9" />
    </svg>
  );
}

function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="glow" />
      <svg viewBox="0 0 460 420" className="float-a" width="100%">
        <defs>
          <linearGradient id="r1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffa25c" /><stop offset="1" stopColor="#ff5a00" /></linearGradient>
          <linearGradient id="r2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f7fb" /><stop offset="1" stopColor="#b9c6da" /></linearGradient>
          <linearGradient id="r3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5aa2ff" /><stop offset="1" stopColor="#1f5eff" /></linearGradient>
        </defs>
        <ellipse cx="235" cy="385" rx="190" ry="20" fill="#000" opacity=".3" />
        <g className="float-b">
          <circle cx="160" cy="205" r="130" fill="url(#r1)" />
          <circle cx="160" cy="205" r="96" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="3" />
          <circle cx="160" cy="205" r="64" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="3" />
          <circle cx="160" cy="205" r="42" fill="#12294a" />
          <circle cx="160" cy="205" r="30" fill="#0b1626" />
        </g>
        <g className="float-c">
          <circle cx="330" cy="265" r="96" fill="url(#r2)" />
          <circle cx="330" cy="265" r="64" fill="none" stroke="#8fa2bd" strokeOpacity=".5" strokeWidth="3" />
          <circle cx="330" cy="265" r="36" fill="#12294a" />
          <circle cx="330" cy="265" r="25" fill="#0b1626" />
        </g>
        <g className="float-a">
          <circle cx="370" cy="95" r="52" fill="url(#r3)" />
          <circle cx="370" cy="95" r="30" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="3" />
          <circle cx="370" cy="95" r="16" fill="#0b1626" />
        </g>
        <path d="M215 335 C 260 350, 310 345, 400 352" stroke="#ffa25c" strokeWidth="14" strokeLinecap="round" fill="none" opacity=".9" />
      </svg>
      <div className="chip chip-a"><b>200+</b> tape grades</div>
      <div className="chip chip-b"><i /> Roll-level tracking</div>
    </div>
  );
}

function DashboardPreview() {
  const rows = [['Foam DS 12mm', 82, 'ok'], ['Acrylic DS 25mm', 46, 'ok'], ['VHB 19mm', 18, 'warn'], ['PET 50mm', 64, 'ok']];
  return (
    <div className="mock" aria-hidden="true">
      <div className="mock-top"><span /><span /><span /><em>Admin Portal</em></div>
      <div className="mock-stats">
        <div><small>Rolls</small><b>512</b></div>
        <div><small>Metres</small><b>21,480</b></div>
        <div className="warn"><small>Low stock</small><b>7</b></div>
      </div>
      {rows.map(([n, v, t]) => (
        <div className="mock-row" key={n}>
          <span>{n}</span>
          <div className="progress"><div className={`progress-bar ${t === 'warn' ? 'warn' : ''}`} style={{ width: `${v}%` }} /></div>
          <small>{v}%</small>
        </div>
      ))}
    </div>
  );
}

export function Home() {
  const ticker = [...categories.map((c) => c.name), 'Cut-to-length', 'Roll traceability', 'Tier 1 & Tier 2 supply'];
  return (
    <>
      <Seo title="Motobond Industries | Automotive Adhesive Tape Solutions" description="Motobond Industries supplies automotive branding and stickering tapes to Tier 1 and Tier 2 suppliers. Over 200 adhesive tape grades, cut to length." path="/" />

      <section className="hero">
        <div className="hero-grid-bg" aria-hidden="true" />
        <div className="container hero-grid">
          <div>
            <span className="pill"><i /> Trusted by Tier 1 and Tier 2 suppliers</span>
            <h1>Precision tapes for <span className="grad">automotive branding</span> and bonding.</h1>
            <p className="lead">Motobond Industries supplies over 200 grades of adhesive tape, cut to the exact length your line needs, with every roll tracked from receipt to the last metre.</p>
            <div className="hero-cta">
              <Link to="/contact" className="btn btn-primary btn-lg">Request a quote</Link>
              <Link to="/products" className="btn btn-ghost btn-lg">Explore products</Link>
            </div>
            <div className="hero-points">
              <span>✓ Cut-to-length</span><span>✓ Multi-vendor sourcing</span><span>✓ Live stock visibility</span>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...ticker, ...ticker].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      <section className="stats-strip" aria-label="Company highlights">
        <div className="container">
          {[['200+', 'Tape grades in range'], ['Tier 1 & 2', 'Automotive suppliers served'], ['100%', 'Roll-level traceability'], ['1 day', 'Typical enquiry response']].map(([v, l]) => (
            <div className="strip-item" key={l}><strong>{v}</strong><span>{l}</span></div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="section-head center">
            <span className="eyebrow">What we supply</span>
            <h2>Tapes for every bonding and finishing task.</h2>
            <p>From emblem mounting to structural bonding, choose from a deep range held in stock.</p>
          </Reveal>
          <div className="grid-3">
            {categories.map((c, i) => (
              <Reveal key={c.name} delay={i * 60}>
                <Link to="/products" className="cat-card">
                  <div className="cat-icon"><RollIcon c1={c.c1} c2={c.c2} /></div>
                  <h3>{c.name}</h3>
                  <p>{c.text}</p>
                  <span className="cat-link">View range →</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container split">
          <Reveal>
            <span className="eyebrow">Inventory you can trust</span>
            <h2 className="h2">Every roll tracked. Every metre accounted for.</h2>
            <p className="muted big-p">We record each roll with its own ID. When a length is cut, the remaining length is saved on the same roll, so what you are promised is what is on the shelf.</p>
            <ul className="ticks">
              <li>Unique ID and remaining length for every roll</li>
              <li>Damaged stock removed from availability automatically</li>
              <li>Low-stock monitoring on all 200+ grades</li>
            </ul>
            <div className="hero-cta" style={{ marginTop: 26 }}>
              <Link to="/capabilities" className="btn btn-dark">Our capabilities</Link>
            </div>
          </Reveal>
          <Reveal delay={120}><DashboardPreview /></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="section-head center">
            <span className="eyebrow">Industries</span>
            <h2>Built around the automotive supply chain.</h2>
          </Reveal>
          <div className="grid-3">
            {industries.slice(0, 3).map(([t, d], i) => (
              <Reveal key={t} delay={i * 70}><div className="card hover"><div className="icon">{i + 1}</div><h3>{t}</h3><p>{d}</p></div></Reveal>
            ))}
          </div>
          <p style={{ marginTop: 28, textAlign: 'center' }}><Link to="/industries" className="btn btn-ghost">See all industries</Link></p>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <Reveal className="section-head center"><span className="eyebrow">How we work</span><h2>From enquiry to supply in four steps.</h2></Reveal>
          <div className="steps">{process.map(([t, d], i) => <Reveal key={t} delay={i * 80}><div className="step"><h3>{t}</h3><p>{d}</p></div></Reveal>)}</div>
        </div>
      </section>

      <section className="section">
        <div className="container faq-wrap">
          <Reveal className="section-head"><span className="eyebrow">FAQ</span><h2>Common questions</h2></Reveal>
          <div className="faq">
            {faqs.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Tell us what you are bonding. We will find the right tape.</h2>
              <p>Send your application and volumes. We reply within one working day.</p>
            </div>
            <Link to="/contact" className="btn btn-primary btn-lg">Contact our team</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function PageHero({ title, text }) {
  return (
    <section className="page-hero">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="container"><h1>{title}</h1><p>{text}</p></div>
    </section>
  );
}

export function ProductsPage() {
  return (
    <>
      <Seo title="Products" description="Browse Motobond Industries adhesive tape categories: foam, acrylic, VHB, masking, PET, reflective, foil, cloth and gasket tapes for automotive use." path="/products" />
      <PageHero title="Products & tape categories" text="More than 200 grades across the categories automotive suppliers rely on every day." />
      <section className="section"><div className="container grid-3">
        {categories.map((c, i) => (
          <Reveal key={c.name} delay={i * 50}>
            <article className="cat-card static">
              <div className="cat-icon"><RollIcon c1={c.c1} c2={c.c2} /></div>
              <h3>{c.name}</h3><p>{c.text}</p>
              <div className="tag-list">{c.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
            </article>
          </Reveal>
        ))}
      </div>
      <div className="container" style={{ marginTop: 40 }}>
        <div className="cta-band"><h2>Need a grade that is not listed?</h2><Link to="/contact" className="btn btn-primary btn-lg">Ask our team</Link></div>
      </div></section>
    </>
  );
}

export function IndustriesPage() {
  return (
    <>
      <Seo title="Industries Served" description="Motobond Industries serves Tier 1 and Tier 2 automotive suppliers, commercial vehicles, two-wheelers, EV and aftermarket manufacturers." path="/industries" />
      <PageHero title="Industries we serve" text="Tapes matched to the demands of each part of the automotive value chain." />
      <section className="section"><div className="container grid-3">
        {industries.map(([t, d], i) => <Reveal key={t} delay={i * 50}><article className="card hover"><div className="icon">{i + 1}</div><h3>{t}</h3><p>{d}</p></article></Reveal>)}
      </div></section>
    </>
  );
}

export function CapabilitiesPage() {
  return (
    <>
      <Seo title="Capabilities" description="Roll-level traceability, cut-to-length service, multi-vendor sourcing and live stock visibility from Motobond Industries." path="/capabilities" />
      <PageHero title="Company capabilities" text="Supply discipline that keeps your production lines running." />
      <section className="section"><div className="container grid-3">
        {capabilities.map(([t, d], i) => <Reveal key={t} delay={i * 50}><article className="card hover"><div className="icon">{i + 1}</div><h3>{t}</h3><p>{d}</p></article></Reveal>)}
      </div></section>
    </>
  );
}

const emptyForm = { name: '', company: '', email: '', phone: '', message: '' };

export function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.phone && !/^[+\d][\d\s-]{6,}$/.test(form.phone)) e.phone = 'Enter a valid phone number';
    if (form.message.trim().length < 10) e.message = 'Please add a few details (at least 10 characters)';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const res = await api.post('/enquiries', form);
      setStatus({ type: 'success', text: res.message });
      setForm(emptyForm);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Seo title="Contact" description="Contact Motobond Industries for automotive adhesive tape enquiries, quotes and supply partnerships." path="/contact" />
      <PageHero title="Contact us" text="Tell us about your application and volumes. Our team will respond within one working day." />
      <section className="section"><div className="container contact-grid">
        <div className="contact-list">
          <div><h4>Address</h4><p>Motobond Industries<br />Ambattur Industrial Estate<br />Chennai, Tamil Nadu 600058</p></div>
          <div><h4>Email</h4><a href="mailto:sales@motobondindustries.com">sales@motobondindustries.com</a></div>
          <div><h4>Phone</h4><a href="tel:+914440001234">+91 44 4000 1234</a></div>
          <div><h4>Working hours</h4><p>Monday to Saturday, 9:00 AM to 6:00 PM IST</p></div>
        </div>
        <form className="card" onSubmit={submit} noValidate>
          <h3 style={{ marginBottom: 18 }}>Send an enquiry</h3>
          <Alert type={status.type || 'error'} onClose={() => setStatus({ type: '', text: '' })}>{status.text}</Alert>
          <div className="form-grid">
            <Field label="Full name *" error={errors.name}><input value={form.name} onChange={set('name')} autoComplete="name" /></Field>
            <Field label="Company" ><input value={form.company} onChange={set('company')} autoComplete="organization" /></Field>
            <Field label="Email *" error={errors.email}><input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
            <Field label="Phone" error={errors.phone}><input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /></Field>
            <div className="full"><Field label="Message *" error={errors.message}><textarea value={form.message} onChange={set('message')} /></Field></div>
          </div>
          <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Submit enquiry'}</button></div>
        </form>
      </div></section>
    </>
  );
}
