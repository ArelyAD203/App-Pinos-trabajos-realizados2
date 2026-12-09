import React, { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import Icon, {type IconName} from './Icon';
const sections:{id:string;label:string;icon:IconName}[] = [
  {id:'inicio',label:'Vista general',icon:'grid'},
  {id:'filtros',label:'Filtros de consulta',icon:'filter'},
  {id:'graficas',label:'Gráficas',icon:'chart'},
  {id:'registros',label:'Trabajos realizados',icon:'records'},
  {id:'nuevo',label:'Añadir registro',icon:'plus'}
];
type Palette = 'blue' | 'graphite' | 'teal';
export default function Header({theme,setTheme,palette,setPalette}:{theme:'light'|'dark';setTheme:React.Dispatch<React.SetStateAction<'light'|'dark'>>;palette:Palette;setPalette:(palette:Palette)=>void}) {
 const [active,setActive]=useState('inicio');
 const [open,setOpen]=useState(false);
 useEffect(()=>{
   let frame=0;
   const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
     const header=document.querySelector('.sidebar')?.getBoundingClientRect();
     const limit=window.innerWidth<=760?(header?.height??72)+100:150;
     const current=[...sections].reverse().find(section=>{const el=document.getElementById(section.id);return !!el&&el.getBoundingClientRect().top<=limit;});
     setActive(current?.id??'inicio');
   });};
   window.addEventListener('scroll',refresh,{passive:true});window.addEventListener('resize',refresh);refresh();
   return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',refresh);window.removeEventListener('resize',refresh);};
 },[]);
 const links=sections.map(s=><a key={s.id} className={'nav-link '+(active===s.id?'active':'')} href={'#'+s.id} aria-current={active===s.id?'location':undefined} onClick={()=>{setActive(s.id);setOpen(false);}}><Icon name={s.icon} size={19}/>{s.label}</a>);
 return <header className="sidebar">
  <a className="brand" href="#inicio" onClick={()=>{setActive('inicio');setOpen(false);}}><img src="/logo.png" alt="Condominio Pinos 28"/></a>
  <button className="mobile-menu" type="button" aria-expanded={open} aria-controls="primary-nav" onClick={()=>setOpen(v=>!v)}><Icon name={open?"close":"menu"}/> <span>Menú</span></button>
  <nav id="primary-nav" aria-label="Navegación principal" className={'sidebar-nav '+(open?'is-open':'')}><p className="nav-caption">CONSULTA Y GESTIÓN</p><div className="nav-list" style={{"--active-index":Math.max(0,sections.findIndex(s=>s.id===active))} as React.CSSProperties}><span className="nav-slider" aria-hidden="true"/>{links}</div><div className="appearance-picker"><label htmlFor="appearance-palette"><Icon name="palette" size={14}/> ESTILO VISUAL</label><div className="appearance-select"><span className={'palette-swatch '+palette} aria-hidden="true"/><select id="appearance-palette" value={palette} onChange={event=>setPalette(event.target.value as Palette)}><option value="blue">Azul operativo</option><option value="graphite">Grafito contemporáneo</option><option value="teal">Verde petróleo</option></select></div></div></nav>
  <div className="sidebar-bottom"><ThemeToggle theme={theme} setTheme={setTheme}/></div>
 </header>;
}
