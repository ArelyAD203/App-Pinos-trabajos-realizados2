import React, { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';
const sections = [
  {id:'inicio', label:'Vista general', icon:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'},
  {id:'filtros',label:'Filtros de consulta',icon:'M4 6h16 M7 12h10 M10 18h4'},
  {id:'graficas',label:'Gráficas',icon:'M4 20V10 M10 20V4 M16 20v-7 M22 20H2'},
  {id:'registros',label:'Trabajos realizados',icon:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 12h8 M8 16h8'},
  {id:'nuevo',label:'Añadir registro',icon:'M12 5v14 M5 12h14'}
];
type Palette = 'blue' | 'graphite' | 'teal';
export default function Header({theme,setTheme,palette,setPalette}:{theme:'light'|'dark';setTheme:React.Dispatch<React.SetStateAction<'light'|'dark'>>;palette:Palette;setPalette:(palette:Palette)=>void}) {
 const [active,setActive]=useState('inicio');
 const [open,setOpen]=useState(false);
 useEffect(()=>{
   const observer = new IntersectionObserver(entries => {
     const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
     if(visible.length) setActive(visible[0].target.id);
   },{rootMargin:'-8% 0px -65% 0px'});
   const refresh=()=>sections.forEach(s=>{const el=document.getElementById(s.id);if(el)observer.observe(el);});
   refresh(); const mutation=new MutationObserver(refresh); mutation.observe(document.getElementById('root')!,{childList:true,subtree:true});
   return()=>{observer.disconnect();mutation.disconnect();};
 },[]);
 const links=sections.map(s=><a key={s.id} className={'nav-link '+(active===s.id?'active':'')} href={'#'+s.id} aria-current={active===s.id?'location':undefined} onClick={()=>{setActive(s.id);setOpen(false);}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={s.icon}/></svg>{s.label}</a>);
 return <header className="sidebar">
  <a className="brand" href="#inicio" onClick={()=>{setActive('inicio');setOpen(false);}}><img src="/logo.png" alt="Condominio Pinos 28"/></a>
  <button className="mobile-menu" type="button" aria-expanded={open} aria-controls="primary-nav" onClick={()=>setOpen(v=>!v)}>☰ <span>Menú</span></button>
  <nav id="primary-nav" aria-label="Navegación principal" className={'sidebar-nav '+(open?'is-open':'')}><p className="nav-caption">CONSULTA Y GESTIÓN</p>{links}<div className="appearance-picker"><label htmlFor="appearance-palette">ESTILO VISUAL</label><div className="appearance-select"><span className={'palette-swatch '+palette} aria-hidden="true"/><select id="appearance-palette" value={palette} onChange={event=>setPalette(event.target.value as Palette)}><option value="blue">Azul operativo</option><option value="graphite">Grafito contemporáneo</option><option value="teal">Verde petróleo</option></select></div></div></nav>
  <div className="sidebar-bottom"><ThemeToggle theme={theme} setTheme={setTheme}/></div>
 </header>;
}
