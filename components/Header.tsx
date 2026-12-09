import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import Icon, { type IconName } from './Icon';

const sections: { id: string; label: string; icon: IconName }[] = [
  { id: 'inicio', label: 'Vista general', icon: 'grid' },
  { id: 'filtros', label: 'Filtros de consulta', icon: 'filter' },
  { id: 'graficas', label: 'Gráficas', icon: 'chart' },
  { id: 'registros', label: 'Trabajos realizados', icon: 'records' },
  { id: 'nuevo', label: 'Añadir registro', icon: 'plus' }
];
// Keep this query in sync with the compact navigation rules in index.css.
const compactQuery = '(max-width: 1023px), (max-width: 1400px) and (any-pointer: coarse)';
type Palette = 'blue' | 'graphite' | 'teal';
type Props = {
  theme: 'light' | 'dark';
  setTheme: React.Dispatch<React.SetStateAction<'light' | 'dark'>>;
  palette: Palette;
  setPalette: (palette: Palette) => void;
};

export default function Header({ theme, setTheme, palette, setPalette }: Props) {
  const [active, setActive] = useState('inicio');
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(() => window.matchMedia(compactQuery).matches);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navigation = useRef<{ id: string; top: number; arrived: boolean; started: number } | null>(null);
  const expanded = compact && open;

  useEffect(() => {
    const media = window.matchMedia(compactQuery);
    const update = () => {
      setCompact(media.matches);
      setOpen(false);
    };
    if (media.addEventListener) media.addEventListener('change', update);
    else media.addListener(update);
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', update);
      else media.removeListener(update);
    };
  }, []);

  // A disclosure panel, not a modal: no extra confirmation or change of data.
  // Keep the page in place while the panel is open, including touch scroll.
  useLayoutEffect(() => {
    if (!expanded) return;
    const root = document.documentElement;
    const workspace = document.getElementById('inicio');
    const wasInert = workspace?.inert;
    root.classList.add('compact-menu-open');
    if (workspace) workspace.inert = true;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onEscape);
    return () => {
      root.classList.remove('compact-menu-open');
      if (workspace) workspace.inert = wasInert ?? false;
      document.removeEventListener('keydown', onEscape);
    };
  }, [expanded]);

  useEffect(() => {
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 480);
        const destination = navigation.current;
        if (destination) {
          const atTarget = Math.abs(window.scrollY - destination.top) <= 3;
          if (atTarget) destination.arrived = true;
          // A tall viewport can reach the same maximum scroll position for two
          // sections. Retain the explicitly selected section until scrolling away.
          if (atTarget || (!destination.arrived && performance.now() - destination.started < 1400)) {
            setActive(destination.id);
            return;
          }
          navigation.current = null;
        }
        const limit = compact ? (headerRef.current?.getBoundingClientRect().height ?? 72) + 65 : 150;
        const current = window.scrollY < 10 ? sections[0] : [...sections].reverse().find(section => {
          const el = document.getElementById(section.id);
          return !!el && el.getBoundingClientRect().top <= limit;
        });
        const last = document.getElementById('nuevo');
        const atEnd = window.scrollY > 10 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
        setActive(atEnd && last && last.getBoundingClientRect().top < window.innerHeight ? 'nuevo' : current?.id ?? 'inicio');
      });
    };
    window.addEventListener('scroll', refresh, { passive: true });
    const onResize = () => { navigation.current = null; refresh(); };
    window.addEventListener('resize', onResize);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', refresh);
      window.removeEventListener('resize', onResize);
    };
  }, [compact]);

  const closeMenu = () => {
    if (!expanded) return;
    setOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  const destinationTop = (id: string, target: HTMLElement) => {
    if (id === 'inicio') return 0;
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    return Math.max(0, Math.min(window.scrollY + target.getBoundingClientRect().top - padding - margin,
      document.documentElement.scrollHeight - window.innerHeight));
  };

  const navigate = (event: React.MouseEvent, id: string) => {
    setActive(id);
    if (!compact) {
      const target = document.getElementById(id);
      if (target) {
        const top = destinationTop(id, target);
        navigation.current = { id, top, arrived: Math.abs(window.scrollY - top) <= 3, started: performance.now() };
      }
      return; // Desktop keeps native anchor navigation.
    }
    event.preventDefault();
    setOpen(false);
    const keyboard = event.detail === 0;
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) {
        toggleRef.current?.focus({ preventScroll: true });
        return;
      }
      if (window.location.hash !== '#' + id) window.history.pushState(window.history.state, '', '#' + id);
      if (keyboard) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      } else if (expanded) {
        toggleRef.current?.focus({ preventScroll: true });
      }
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      const top = destinationTop(id, target);
      navigation.current = { id, top, arrived: Math.abs(window.scrollY - top) <= 3, started: performance.now() };
      window.scrollTo({ top, behavior });
    });
  };

  const links = sections.map(s => <a key={s.id} className={'nav-link ' + (active === s.id ? 'active' : '')}
    href={'#' + s.id} aria-current={active === s.id ? 'location' : undefined}
    onClick={event => navigate(event, s.id)}><Icon name={s.icon} size={19}/>{s.label}</a>);

  return <>
    <header className="sidebar" ref={headerRef}>
      <a className="brand" href="#inicio" onClick={event => navigate(event, 'inicio')}><img src="/logo.png" alt="Condominio Pinos 28"/></a>
      <button ref={toggleRef} className="mobile-menu" type="button" aria-expanded={expanded} aria-controls="primary-nav"
        onClick={() => setOpen(value => !value)}><Icon name={expanded ? 'close' : 'menu'}/> <span>Menú</span></button>
      {expanded && <div className="menu-backdrop" aria-hidden="true" onClick={closeMenu}/>}
      <nav id="primary-nav" aria-label="Navegación principal" className={'sidebar-nav ' + (expanded ? 'is-open' : '')}>
        <p className="nav-caption">CONSULTA Y GESTIÓN</p>
        <div className="nav-list" style={{ '--active-index': Math.max(0, sections.findIndex(s => s.id === active)) } as React.CSSProperties}>
          <span className="nav-slider" aria-hidden="true"/>{links}
        </div>
        <div className="appearance-picker">
          <label htmlFor="appearance-palette"><Icon name="palette" size={14}/> ESTILO VISUAL</label>
          <div className="appearance-select">
            <span className={'palette-swatch ' + palette} aria-hidden="true"/>
            <select id="appearance-palette" value={palette} onChange={event => {
              setPalette(event.target.value as Palette);
              closeMenu();
            }}>
              <option value="blue">Azul operativo</option>
              <option value="graphite">Grafito contemporáneo</option>
              <option value="teal">Verde petróleo</option>
            </select>
          </div>
        </div>
      </nav>
      <div className="sidebar-bottom"><ThemeToggle theme={theme} setTheme={change => { setTheme(change); closeMenu(); }}/></div>
    </header>
    {compact && scrolled && !expanded && <button type="button" className="back-to-top" aria-label="Volver arriba" title="Volver arriba"
      onClick={event => navigate(event, 'inicio')}><Icon name="up" size={21}/></button>}
  </>;
}
