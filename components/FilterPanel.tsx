import React from 'react';
import Icon from './Icon';
import {moveSpotlight,leaveSpotlight} from './visualEffects';
import type { Filters } from '../types';
import { categoryColor } from '../categoryColors';
import { emptyFilters } from '../useSavedView';
interface FilterPanelProps { filters: Filters; resultCount:number; personCounts:{person:string;count:number}[]; setFilters:React.Dispatch<React.SetStateAction<Filters>>; options:{years:number[];months:string[];people:string[];categories:string[]}; }
type Key='year'|'month'|'person'|'category';
export default function FilterPanel({filters,setFilters,options,resultCount,personCounts}:FilterPanelProps) {
 const groups:{key:Key;label:string;values:string[]}[]=[
 {key:'year',label:'Año',values:options.years.map(String)},{key:'month',label:'Mes',values:options.months},{key:'person',label:'Persona',values:options.people},{key:'category',label:'Categoría',values:options.categories}];
 const toggle=(key:Key,value:string)=>setFilters(p=>({...p,[key]:p[key].includes(value)?p[key].filter(x=>x!==value):[...p[key],value]}));
 const closeDropdown=(control:HTMLElement)=>{ const details=control.closest('details'); if(details){ details.open=false; details.querySelector('summary')?.focus({preventScroll:true}); } };
 const selected = groups.flatMap(g=>filters[g.key].map(value=>({key:g.key,value})));
 return <section className="panel filter-panel spotlight-surface" onPointerMove={moveSpotlight} onPointerLeave={leaveSpotlight}>
  <div className="panel-heading"><div><h2><Icon name="filter"/> Filtros de consulta</h2><p>Selecciona uno o varios valores para explorar los registros.</p></div><button type="button" className="text-link" onClick={()=>setFilters(emptyFilters())}><Icon name="refresh" size={15}/> Limpiar filtros</button></div>
  <label htmlFor="record-search" className="sr-only">Buscar por palabra</label><div className="search-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="19" height="19" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="record-search" type="search" value={filters.search} onChange={e=>setFilters(p=>({...p,search:e.target.value}))} placeholder="Buscar en trabajos, personas, meses o años…"/></div>
  <div className="filter-grid">{groups.map(g=><details className="filter-dropdown" key={g.key}><summary><span><strong>{g.label}</strong><small>{filters[g.key].length?filters[g.key].join(', '):'Todos'}</small></span><Icon name="chevron" className="filter-chevron" size={15}/></summary><div className="filter-options"><button type="button" className={'filter-option '+(!filters[g.key].length?'chosen':'')} aria-pressed={!filters[g.key].length} onClick={event=>{setFilters(p=>({...p,[g.key]:[]}));closeDropdown(event.currentTarget);}}>Todos</button>{g.values.map(value=><label key={value} className="filter-option"><input type="checkbox" checked={filters[g.key].includes(value)} onChange={event=>{toggle(g.key,value);closeDropdown(event.currentTarget);}}/>{g.key==='category'&&<span className="category-dot" style={{background:categoryColor(value)}}/>}{value}</label>)}</div></details>)}</div>
  {(selected.length>0||!!filters.search.trim())&&<div className="active-filters" aria-label="Filtros activos">{selected.map(({key,value})=><button key={key+value} type="button" onClick={()=>toggle(key,value)} aria-label={'Quitar filtro '+value}>{key==="category"&&<span className="category-dot" style={{background:categoryColor(value)}}/>}{value} <Icon name="close" size={12}/></button>)}{filters.search.trim()&&<button type="button" onClick={()=>setFilters(p=>({...p,search:''}))}>Búsqueda: {filters.search} ×</button>}</div>}
  <div className="filter-summary" aria-live="polite"><div><span className="summary-count">{resultCount}</span> <strong>registros encontrados</strong><div className="person-counts">{personCounts.map(p=><span key={p.person}>{p.person}: <b>{p.count}</b></span>)}</div></div><a className="secondary-action" href="#registros">Ver registros <Icon name="down" size={15}/></a></div>
 </section>;
}
