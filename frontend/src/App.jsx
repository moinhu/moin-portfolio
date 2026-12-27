import React, { useState } from 'react';
import { experience, projects, skills, links } from './profile';

const tabs = ['All', 'Full-stack', 'Frontend', 'Enterprise', 'AI / ML'];
const initialForm = { name: '', email: '', subject: '', message: '', website: '' };
const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const external = { target: '_blank', rel: 'noopener noreferrer' };

function Tags({ items }) { return <div className="tags">{items.map(item => <span key={item}>{item}</span>)}</div>; }
function Heading({ kicker, title, detail }) { return <div className="section-heading"><div><p className="eyebrow">{kicker}</p><h2>{title}</h2></div>{detail && <p className="muted section-detail">{detail}</p>}</div>; }
function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const change = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    if (status.state === 'sending') return;
    if (import.meta.env.PROD && !apiBase) {
      setStatus({ state: 'error', message: 'The contact service is not configured. Please use the email link.' });
      return;
    }
    setStatus({ state: 'sending', message: 'Sending your message…' });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(apiBase + '/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form), signal: controller.signal
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || payload?.success !== true) throw new Error(payload?.error || 'Unable to send. Please try again or email me directly.');
      setForm(initialForm);
      setStatus({ state: 'success', message: payload.message });
    } catch (error) {
      setStatus({ state: 'error', message: error.name === 'AbortError' ? 'The request timed out. Delivery could not be confirmed; please email me directly.' : error.message === 'Failed to fetch' ? 'Contact service is unavailable. Please try again or email me directly.' : error.message });
    } finally { clearTimeout(timeout); }
  }
  return <section id="contact" className="section contact-section">
    <div className="contact-copy"><p className="eyebrow">Get in touch</p><h2>Let’s build<br/>something useful.</h2><p className="muted">I'm open to software engineering opportunities, especially backend, fintech and full-stack roles.</p>
      <a className="email-link" href={links.email}>momoin737@gmail.com <span>↗</span></a>
      <div className="socials"><a href={links.github} {...external}>GitHub ↗</a><a href={links.linkedin} {...external}>LinkedIn ↗</a><a href={links.leetcode} {...external}>LeetCode ↗</a></div>
    </div>
    <form onSubmit={submit} className="contact-form">
      <div className="form-row"><label>Name<input required name="name" autoComplete="name" maxLength={100} value={form.name} onChange={change} placeholder="Your name"/></label><label>Email<input required name="email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={change} placeholder="you@example.com"/></label></div>
      <label>Subject<input required name="subject" maxLength={150} value={form.subject} onChange={change} placeholder="Role, project or opportunity"/></label>
      <label>Message<textarea required name="message" maxLength={3000} rows={5} value={form.message} onChange={change} placeholder="Tell me what you have in mind…"/></label>
      <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={change}/></label></div>
      <p className="form-note">Your details will only be used to respond to your inquiry.</p>
      <button type="submit" className="button primary" disabled={status.state === 'sending'}>{status.state === 'sending' ? 'Sending…' : 'Send message  ↗'}</button>
      {status.message && <p className={'form-status ' + status.state} role={status.state === 'error' ? 'alert' : 'status'}>{status.message}</p>}
    </form>
  </section>;
}

export default function App() {
  const [filter, setFilter] = useState('All');
  const [menu, setMenu] = useState(false);
  const visible = filter === 'All' ? projects : projects.filter(p => p.type === filter);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="header"><nav className="nav container" aria-label="Main navigation">
      <a className="brand" href="#home" aria-label="Mo Moin home"><span className="monogram">M<span>.</span></span><span>Mo Moin</span></a>
      <button className="menu-button" aria-label="Toggle navigation" aria-expanded={menu} aria-controls="navlinks" onClick={() => setMenu(!menu)}>Menu {menu ? '−' : '+'}</button>
      <div id="navlinks" className={'nav-links' + (menu ? ' open' : '')}>{['Experience','Projects','Skills','Contact'].map(item => <a key={item} onClick={() => setMenu(false)} href={'#' + item.toLowerCase()}>{item}</a>)}</div>
      <a className="nav-cta" href="#contact">Get in touch ↗</a>
    </nav></header>
    <main id="main" className="container">
      <section className="hero" id="home">
        <div className="hero-copy"><div className="availability"><span></span> Open to opportunities</div>
          <p className="eyebrow hero-eyebrow">Software Engineer · Bengaluru, India</p>
          <h1>Hi, I'm <span>Mo Moin.</span><br/>I build software<br className="desktop-break"/> that matters.</h1>
          <p className="hero-intro">I engineer reliable backend systems and full-stack applications. Currently building enterprise fintech solutions at <strong>Profinch Solutions</strong>.</p>
          <div className="hero-actions"><a className="button primary" href="#projects">Explore my work <span>↗</span></a><a className="button secondary" href="/assets/resume.pdf" download="Mo_Moin_Resume.pdf">Download résumé <span>↓</span></a></div>
          <div className="socials"><a href={links.github} {...external}>GitHub ↗</a><a href={links.linkedin} {...external}>LinkedIn ↗</a><a href={links.leetcode} {...external}>LeetCode ↗</a></div>
        </div>
        <div className="hero-visual"><div className="visual-top"><span>ENGINEERING PROFILE</span><span className="status-dot"></span></div><div className="terminal"><div className="terminal-bar"><span></span><span></span><span></span><small>profile.js</small></div><div className="terminal-code"><div><span className="keyword">const</span> engineer = {'{'}</div><div>  name: <span className="string">'Mo Moin'</span>,</div><div>  role: <span className="string">'Software Engineer'</span>,</div><div>  focus: [</div><div>    <span className="string">'Backend Engineering'</span>,</div><div>    <span className="string">'Full-Stack Development'</span>,</div><div>    <span className="string">'Fintech Systems'</span></div><div>  ],</div><div>  education: <span className="string">'NIT Warangal'</span></div><div>{'};'}</div></div></div><div className="visual-bottom"><span>Java / Spring / React / Oracle</span><span>⌘</span></div></div>
      </section>
      <div className="metrics"><div><strong>1,000+</strong><span>DSA problems solved</span></div><div><strong>200+</strong><span>Enterprise platform users</span></div><div><strong>3+</strong><span>REST APIs developed</span></div><div><strong>NITW</strong><span>B.Tech · 2026</span></div></div>
      <section className="section" id="experience"><Heading kicker="Career" title="Engineering experience" detail="Enterprise applications, banking workflows and practical machine learning."/>
        <div className="timeline">{experience.map(job => <article className="job" key={job.company}><div className="job-meta"><span className="job-dot"></span><p className="job-period">{job.period}</p><p className="muted">{job.location}</p></div><div className="job-content"><h3>{job.role}</h3><p className="company">{job.company}</p><p className="muted">{job.intro}</p><ul>{job.highlights.map(point => <li key={point}>{point}</li>)}</ul><Tags items={job.stack}/></div></article>)}</div>
      </section>
      <section className="section" id="projects"><Heading kicker="Selected work" title="Projects & contributions" detail="From business-critical systems to tools that make everyday work easier."/>
        <div className="filters" aria-label="Filter projects">{tabs.map(tab => <button type="button" aria-pressed={filter === tab} className={filter === tab ? 'active' : ''} key={tab} onClick={() => setFilter(tab)}>{tab}</button>)}</div>
        <div className="project-grid">{visible.map(p => <article className="project" key={p.name}><div className={'project-art ' + p.color}><span className="project-type">{p.type}</span><div className="project-mark" aria-hidden="true">{p.name === 'HuntBoard' ? '▤' : p.name === 'AlgoVisualizer' ? '[ ]' : p.name.startsWith('CUBE') ? '▦' : '◉'}</div><strong>{p.stat}</strong></div><div className="project-body"><h3>{p.name}</h3><p>{p.description}</p><Tags items={p.stack}/>{p.href ? <a className="project-link" href={p.href} {...external}>View repository ↗</a> : <span className="project-note">Professional contribution</span>}</div></article>)}</div>
      </section>
      <section className="section" id="skills"><Heading kicker="Toolkit" title="Technical skills" detail="Languages, frameworks and tools I've used across my projects and professional work."/><div className="skills-grid">{skills.map(([name, items]) => <article className="skill" key={name}><h3>{name}</h3><Tags items={items}/></article>)}</div></section>
      <section className="section education"><Heading kicker="Education" title="Academic background"/><div className="education-card"><div className="school-icon" aria-hidden="true">NITW</div><div><h3>National Institute of Technology, Warangal</h3><p>B.Tech, Biotechnology · Minor in Electronics & Communication Engineering</p><span className="muted">2022–2026 · CGPA 7.54/10</span></div></div><p className="muted education-note">Software Development Club · 1,000+ data structure and algorithm problems solved</p></section>
      <Contact/>
    </main>
    <footer className="footer"><div className="container footer-inner"><a className="brand" href="#home"><span className="monogram">M<span>.</span></span> Mo Moin</a><span>© {new Date().getFullYear()} Mo Moin</span><a href="#home">Back to top ↑</a></div></footer>
  </>;
}
