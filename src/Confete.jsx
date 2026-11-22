'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import ClickSpark from './bits/ClickSpark';
import GlareHover from './bits/GlareHover';
import SpecularButton from './bits/SpecularButton';
import { menu, projects, questions } from './content';

const motionQuery = '(prefers-reduced-motion: reduce)';
const whatsappNumber = '5531993326939';
const navLinks = [['#festas', 'Nossas festas'], ['#cardapio', 'Cardápio'], ['#duvidas', 'Dúvidas']];
const formats = ['Aniversário', 'Brunch', 'Evento corporativo', 'Outra celebração'];
const filters = ['Todas', ...projects.map(project => project.category)];
const confettiColors = ['#ffe651', '#ff662f', '#fb83c8', '#8f64ff', '#ffffff'];
const pieces = Array.from({ length: 24 }, (_, i) => {
  const angle = (i * 137.5) * Math.PI / 180;
  const distance = 45 + (i * 19) % 106;
  return {
    '--x': Math.round(Math.cos(angle) * distance) + 'px',
    '--y': Math.round(Math.sin(angle) * distance - 38) + 'px',
    '--spin': (i * 53 % 340 - 170) + 'deg',
    '--delay': (i % 5) * 22 + 'ms',
    '--piece': confettiColors[i % confettiColors.length],
  };
});

const floaters = [
  ['8%', '16%', 12, 7, 0, 0], ['91%', '12%', 9, 9, 1.2, 1], ['4%', '58%', 10, 8, .6, 2], ['94%', '52%', 8, 10, 2.1, 3],
  ['46%', '6%', 8, 8, 1.7, 4], ['72%', '88%', 11, 9, .3, 0], ['24%', '90%', 9, 11, 2.6, 1], ['58%', '48%', 7, 7, 1, 3],
].map(([left, top, size, time, delay, color]) => ({
  left, top, '--size': size + 'px', '--time': time + 's', '--delay': '-' + delay * 2 + 's', '--piece': confettiColors[color],
}));

function subscribeToMotion(callback) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

function useReducedMotion() {
  return useSyncExternalStore(subscribeToMotion, () => window.matchMedia(motionQuery).matches, () => false);
}

function Icon({ name, size = 19 }) {
  const shapes = {
    spark: 'M12 2v20M2 12h20M5 5l14 14M19 5 5 19',
    diagonal: 'M6 18 18 6M8 6h10v10',
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    close: 'm6 6 12 12M18 6 6 18',
    menu: 'M4 8h16M4 16h16',
    check: 'm5 12 4 4L19 6',
    download: 'M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4',
    pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 10h.01',
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={shapes[name]} />
    </svg>
  );
}

function Brand() {
  return <a className="brand" href="#inicio" aria-label="Confete, início"><Icon name="spark" size={31} /><span>confete<span className="brand-dot">.</span><small>festas & buffet</small></span></a>;
}

function GlassButton({ children, className = '', ...props }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <button type="button" className={'specular-button specular-button--lg glass ' + className} {...props}><span className="specular-button__label">{children}</span></button>;
  }
  return (
    <SpecularButton radius={42} tint="#ffffff" tintOpacity={0.16} blur={10} textColor="currentColor"
      lineColor="#ffffff" baseColor="#d1a3fb" intensity={1.6} idleIntensity={0.58}
      shineSize={27} shineFade={50} thickness={1.9} proximity={78} className={'glass ' + className} {...props}>
      {children}
    </SpecularButton>
  );
}

function Header({ onQuote }) {
  const [opened, setOpened] = useState(false);
  const trigger = useRef(null);
  const header = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = header.current;
      if (!element) return;
      const y = window.scrollY;
      const delta = y - last;
      if (y < 120 || delta < -6) element.dataset.hidden = 'false';
      else if (delta > 6 && trigger.current?.getAttribute('aria-expanded') !== 'true') element.dataset.hidden = 'true';
      if (Math.abs(delta) > 6) last = y;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      if (header.current) header.current.dataset.hidden = 'false';
    };
  }, [reduced]);

  useEffect(() => {
    if (!opened) return;
    const onKey = event => {
      if (event.key === 'Escape') {
        setOpened(false);
        trigger.current?.focus();
      }
    };
    const onPress = event => {
      if (!header.current?.contains(event.target)) setOpened(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [opened]);

  return (
    <header ref={header} className="site-header" data-hidden="false">
      <div className="wrap header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Navegação principal">
          {navLinks.map(([href, label]) => <a href={href} key={href}>{label}</a>)}
        </nav>
        <GlassButton className="header-quote" onClick={() => onQuote()}>Montar orçamento <Icon name="diagonal" size={16} /></GlassButton>
        <button ref={trigger} className="menu-trigger" type="button" aria-controls="mobile-nav" aria-expanded={opened}
          aria-label={opened ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpened(!opened)}><Icon name={opened ? 'close' : 'menu'} size={24} /></button>
        <nav id="mobile-nav" className="mobile-nav" aria-label="Navegação móvel" data-open={opened} inert={!opened}>
          {navLinks.map(([href, label], index) => <a href={href} key={href} style={{ '--i': index }} onClick={() => setOpened(false)}>{label}</a>)}
          <button type="button" style={{ '--i': navLinks.length }} onClick={() => { setOpened(false); trigger.current?.focus(); onQuote(); }}>Montar orçamento <Icon name="diagonal" size={16} /></button>
        </nav>
      </div>
    </header>
  );
}

function Hero({ onQuote }) {
  const reduced = useReducedMotion();
  const [burst, setBurst] = useState(0);

  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero-shape hero-shape-pink" aria-hidden="true" />
      <div className="hero-shape hero-shape-yellow" aria-hidden="true" />
      <div className="hero-floaters" aria-hidden="true">
        {floaters.map((style, index) => <i key={index} style={style} />)}
      </div>
      <div className="wrap hero-layout">
        <div className="hero-copy" data-enter>
          <p className="location"><Icon name="pin" size={17} /> São Paulo e região</p>
          <h1 id="hero-title"><span className="title-line"><span>Festas &amp;</span></span><span className="title-line title-orange"><span>buffet<span className="title-period">.</span></span></span></h1>
          <p className="hero-description">Do primeiro brinde ao último brigadeiro. Criamos mesas, cardápios e festas sob medida para o seu jeito de comemorar.</p>
          <div className="hero-actions">
            <ClickSpark disabled={reduced} sparkColor={confettiColors} sparkCount={14} sparkRadius={47} duration={540}>
              <GlassButton className="primary" onClick={() => onQuote()}>Montar orçamento <Icon name="diagonal" /></GlassButton>
            </ClickSpark>
            <a className="text-link" href="#festas">Ver festas <Icon name="down" size={17} /></a>
          </div>
        </div>
        <div className="hero-art" data-enter>
          <div className="hero-frame">
            <GlareHover width="100%" height="100%" borderRadius="0" glareOpacity={0.21} glareSize={34} transitionDuration={540} className="hero-glare">
              <img src="/images/hero.webp" srcSet="/images/hero-small.webp 750w, /images/hero.webp 1320w"
                sizes="(max-width: 800px) 92vw, 54vw" width="1320" height="880" fetchPriority="high"
                alt="Bolo com cerejas, flores e frutas sobre uma mesa de festa colorida" />
            </GlareHover>
          </div>
          <div className="hero-sticker" aria-hidden="true"><Icon name="spark" size={37} /></div>
          <span className="hero-scribble" aria-hidden="true">✳</span>
          <div className="hero-confetti">
            <button type="button" className="confetti-trigger" onClick={() => setBurst(count => count + 1)} aria-label="Soltar confete">
              <Icon name="spark" size={22} />
            </button>
            {burst > 0 && <span className="confetti-pieces" key={burst} aria-hidden="true">
              {pieces.map((style, index) => <i key={index} style={style} />)}
            </span>}
          </div>
        </div>
      </div>
      <div className="category-band" aria-label="Aniversários, brunches e eventos corporativos">
        <div className="category-track" aria-hidden="true">
          {[0, 1, 2, 3].map(key => <div className="category-set" key={key}>
            <span>Aniversários</span><Icon name="spark" size={22} /><span>Brunches</span><Icon name="spark" size={22} /><span>Eventos corporativos</span><Icon name="spark" size={22} /><span>Buffet sob medida</span><Icon name="spark" size={22} />
          </div>)}
        </div>
      </div>
    </section>
  );
}

function Portfolio({ onProject }) {
  const [filter, setFilter] = useState('Todas');
  const visible = filter === 'Todas' ? projects : projects.filter(project => project.category === filter);

  return (
    <section className="portfolio section-space" id="festas" aria-labelledby="portfolio-title">
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <h2 id="portfolio-title">Nossas festas<span>.</span></h2>
          <p>Três exemplos de como combinamos comida, decoração e serviço para cada ocasião.</p>
        </div>
        <div className="filters" aria-label="Filtrar festas">
          {filters.map(name => <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}
        </div>
        <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'festa exibida' : 'festas exibidas'}</p>
        <div data-reveal-group>
        <div className="portfolio-grid" key={filter}>
          {visible.map((project, index) => (
            <article key={project.id} className={'project-card project-' + project.id} style={{ '--index': index }}>
              <button type="button" onClick={() => onProject(project)} aria-label={'Ver festa: ' + project.title}>
                <GlareHover width="100%" height="100%" borderRadius="0" glareOpacity={0.24} glareSize={26} transitionDuration={500} className="project-glare">
                  <img src={project.image} alt={project.alt} width="500" height="660" loading="lazy" />
                </GlareHover>
                <span className="project-category">{project.category}</span>
                <span className="project-label"><span>{project.title}</span><span className="project-icon"><Icon name="diagonal" size={20} /></span></span>
              </button>
            </article>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}

function Accordion({ items, prefix, defaultOpen = -1 }) {
  const [selected, setSelected] = useState(defaultOpen);
  return (
    <div className="accordion">
      {items.map(([label, body], index) => {
        const id = prefix + '-' + index;
        const open = selected === index;
        return <div className="accordion-item" key={id} data-open={open} data-reveal style={{ '--i': index }}>
          <h3><button type="button" id={id + '-trigger'} aria-expanded={open} aria-controls={id} onClick={() => setSelected(open ? -1 : index)}>{label}<Icon name="down" /></button></h3>
          <div className="accordion-panel" id={id} aria-labelledby={id + '-trigger'} aria-hidden={!open}><div><p>{body}</p></div></div>
        </div>;
      })}
    </div>
  );
}

function Dialog({ children, title, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(null);
  const timer = useRef(null);
  const reduced = useReducedMotion();
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const trigger = document.activeElement;
    const dialog = ref.current;
    dialog.showModal();
    return () => {
      clearTimeout(timer.current);
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    ref.current.scrollTop = 0;
    closeRef.current.focus({ preventScroll: true });
  }, [title]);

  function dismiss() {
    if (closing) return;
    if (reduced) { onClose(); return; }
    setClosing(true);
    timer.current = setTimeout(onClose, 150);
  }

  return (
    <dialog ref={ref} className="dialog" aria-label={title} data-closing={closing}
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="dialog-sheet">
        <button type="button" ref={closeRef} className="dialog-close" onClick={dismiss} aria-label="Fechar janela"><Icon name="close" size={23} /></button>
        {children}
      </div>
    </dialog>
  );
}

function ProjectDetails({ project, onQuote }) {
  return <>
    <img className="dialog-image" src={project.image} alt={project.alt} width="500" height="660" />
    <div className="dialog-content">
      <p className="subject">{project.category}</p>
      <h2>{project.title}</h2>
      <p>{project.description}</p>
      <ul className="project-details">{project.details.map(item => <li key={item}><Icon name="check" size={17} />{item}</li>)}</ul>
      <GlassButton className="primary" onClick={() => onQuote(project.format)}>Montar orçamento <Icon name="diagonal" /></GlassButton>
    </div>
  </>;
}

function Budget({ format }) {
  const [summary, setSummary] = useState(null);
  const [copyState, setCopyState] = useState('');
  const resultTitle = useRef(null);
  const formatField = useRef(null);
  const editing = useRef(false);
  const today = new Intl.DateTimeFormat('sv-SE', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [draft, setDraft] = useState({ format: format || '', guests: '', date: '', city: '', notes: '' });

  useEffect(() => {
    if (summary) {
      resultTitle.current?.focus();
    } else if (editing.current) {
      formatField.current?.focus();
      editing.current = false;
    }
  }, [summary]);

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nextDraft = Object.fromEntries(['format', 'guests', 'date', 'city', 'notes'].map(key => [key, data.get(key).trim()]));
    if (!nextDraft.city) {
      const city = event.currentTarget.elements.city;
      city.setCustomValidity('Informe a cidade do evento.');
      city.reportValidity();
      return;
    }
    const date = nextDraft.date.split('-').reverse().join('/');
    setDraft(nextDraft);
    setCopyState('');
    setSummary([
      'Prévia de orçamento — Confete', '',
      'Formato: ' + nextDraft.format, 'Convidados: ' + nextDraft.guests,
      'Data: ' + date, 'Cidade: ' + nextDraft.city,
      nextDraft.notes ? 'Detalhes: ' + nextDraft.notes : '',
    ].filter((line, index) => line || index === 1).join('\n'));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyState('Resumo copiado.');
    } catch {
      setCopyState('Você pode selecionar o texto ou baixar o resumo.');
    }
  }

  function sendWhatsapp() {
    const message = 'Olá! Gostaria de um orçamento pelo site Confete.\n\n' + summary;
    window.open('https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
  }

  function download() {
    const url = URL.createObjectURL(new Blob([summary], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'orcamento-confete.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="dialog-content budget">
    {summary ? <>
      <p className="subject"><Icon name="check" size={16} /> Resumo pronto</p>
      <h2 ref={resultTitle} tabIndex={-1}>Sua prévia de orçamento</h2>
      <pre>{summary}</pre>
      <div className="budget-actions">
        <GlassButton className="primary" onClick={sendWhatsapp}>Enviar pelo WhatsApp <Icon name="diagonal" /></GlassButton>
        <button type="button" className="plain-button" onClick={download}>Baixar resumo</button>
        <button type="button" className="plain-button" onClick={copy}>Copiar resumo</button>
        <button type="button" className="plain-button" onClick={() => { editing.current = true; setSummary(null); }}>Editar dados</button>
      </div>
      <p className="copy-status" role="status">{copyState}</p>
    </> : <>
      <h2>Monte seu orçamento</h2>
      <p>Gere um resumo do seu evento. Nesta demonstração, os dados ficam no navegador.</p>
      <form method="post" onSubmit={submit}>
        <label>Tipo de evento<select ref={formatField} name="format" required defaultValue={draft.format}><option value="" disabled>Selecione o formato</option>{formats.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Convidados<input name="guests" type="number" min="1" max="5000" placeholder="Ex. 50" required defaultValue={draft.guests} /></label>
        <label>Data do evento<input name="date" type="date" min={today} required defaultValue={draft.date} /></label>
        <label>Cidade<input name="city" placeholder="Ex. São Paulo" maxLength="80" required defaultValue={draft.city} onInput={event => event.currentTarget.setCustomValidity('')} /></label>
        <label className="form-full">Detalhes (opcional)<textarea name="notes" rows="3" maxLength="600" placeholder="Tema, preferências de cardápio ou restrições alimentares" defaultValue={draft.notes} /></label>
        <GlassButton className="primary form-full" type="submit">Gerar resumo <Icon name="diagonal" /></GlassButton>
      </form>
    </>}
  </div>;
}

export default function Confete() {
  const [dialog, setDialog] = useState(null);
  const openQuote = format => setDialog({ type: 'quote', format });
  const reduced = useReducedMotion();

  const progress = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const root = document.documentElement;
    root.dataset.motion = 'on';
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.revealed = 'true';
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal], [data-reveal-group]').forEach(element => observer.observe(element));

    const hero = document.querySelector('.hero');
    const bar = progress.current;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0).toFixed(4) + ')';
      if (hero && y < 1500) hero.style.setProperty('--sy', y.toFixed(1));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
      delete root.dataset.motion;
    };
  }, [reduced]);

  return <>
    <a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <div className="scroll-progress" ref={progress} aria-hidden="true" />
    <Header onQuote={openQuote} />
    <main id="conteudo">
      <Hero onQuote={openQuote} />
      <Portfolio onProject={project => setDialog({ type: 'project', project })} />
      <section id="cardapio" className="food section-space" aria-labelledby="food-title">
        <div className="wrap food-layout">
          <div className="food-image" data-reveal>
            <img src="/images/cardapio.webp" alt="Salgados, doces e frutas em pratos coloridos do buffet" width="1000" height="667" loading="lazy" />
            <span aria-hidden="true"><Icon name="spark" size={37} /></span>
          </div>
          <div>
            <div className="section-heading" data-reveal>
              <h2 id="food-title">Cardápio<br />sob medida<span>.</span></h2>
              <p>Escolha o que vai à mesa. A Confete cuida da apresentação, da montagem e do serviço.</p>
            </div>
            <Accordion items={menu} prefix="menu" defaultOpen={0} />
          </div>
        </div>
      </section>
      <section id="duvidas" className="faq section-space" aria-labelledby="faq-title">
        <div className="wrap faq-layout">
          <div className="section-heading" data-reveal><h2 id="faq-title">Dúvidas<br />de festa<span>.</span></h2></div>
          <Accordion items={questions} prefix="faq" />
        </div>
      </section>
      <section className="closing" aria-labelledby="closing-title">
        <div className="wrap closing-inner" data-reveal>
          <span className="closing-decoration" aria-hidden="true"><Icon name="spark" size={202} /></span>
          <h2 id="closing-title">Bora fazer<br />uma festa<span>?</span></h2>
          <p>Escolha o formato, a data e o número de convidados para montar sua prévia de orçamento.</p>
          <ClickSpark disabled={reduced} sparkColor={confettiColors} sparkCount={12} sparkRadius={44} duration={520}>
            <GlassButton className="closing-button" onClick={() => openQuote()}>Montar orçamento <Icon name="diagonal" /></GlassButton>
          </ClickSpark>
        </div>
      </section>
    </main>
    <footer className="site-footer">
      <div className="wrap footer-inner"><Brand /><p>Projeto fictício. Portfólio ilustrativo.</p><a className="text-link" href="#inicio">Voltar ao início <Icon name="diagonal" size={15} /></a></div>
    </footer>
    {dialog && <Dialog title={dialog.type === 'quote' ? 'Orçamento' : dialog.project.title} onClose={() => setDialog(null)}>
      {dialog.type === 'quote' ? <Budget format={dialog.format} /> : <ProjectDetails project={dialog.project} onQuote={openQuote} />}
    </Dialog>}
  </>;
}
