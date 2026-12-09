import React,{useMemo,useState} from 'react';
import type {WorkEntry,Filters} from '../types';
import Icon from './Icon';
import {MONTHS_ORDER} from '../constants';
import {categoryOf,countBy,monthCounts} from '../workFilters';
import {categoryColor,colors} from '../categoryColors';
type Row={label:string;count:number};
type ChartProps={title:string;rows:Row[];total:number;colorOf:(label:string)=>string;onConsult:(label:string)=>void};
const percent=(count:number,total:number)=>Math.round(count/Math.max(1,total)*100);
function Donut({title,rows,total,colorOf,onConsult}:ChartProps) {
 const [selected,setSelected]=useState<string|null>(null);
 const [hovered,setHovered]=useState<string|null>(null);
 const chosen=rows.find(r=>r.label===selected);
 const row=rows.find(r=>r.label===(hovered??selected));let offset=0;
 const toggle=(label:string)=>setSelected(p=>p===label?null:label);
 return <article className="panel chart-panel"><div className="panel-heading"><div><h2>{title}</h2><p>Selecciona una categoría para consultar sus registros.</p></div><span className="chart-type">Distribución</span></div>
 {!total?<p className="empty-chart">No hay registros para graficar.</p>:<div className="donut-layout"><div className="donut-wrap"><svg viewBox="0 0 200 216" role="group" aria-label={title}><defs>{rows.map((r,i)=><linearGradient key={r.label} id={'donut-volume-'+i} x1="0" y1="0" x2="0.8" y2="1"><stop offset="0%" stopColor={'color-mix(in srgb, '+colorOf(r.label)+', white 31%)'}/><stop offset="42%" stopColor={colorOf(r.label)}/><stop offset="72%" stopColor={colorOf(r.label)}/><stop offset="100%" stopColor={'color-mix(in srgb, '+colorOf(r.label)+', black 17%)'}/></linearGradient>)}</defs><g className="donut-base" aria-hidden="true">{[10,7,4].map(depth=>{let depthOffset=0;return <g key={depth}>{rows.map(r=>{const part=r.count/total*100;const start=depthOffset;depthOffset+=part;return <circle key={r.label} cx="100" cy={100+depth} r="76" fill="none" stroke={'color-mix(in srgb, '+colorOf(r.label)+', black '+(depth===10?39:29)+'%)'} strokeWidth="29" pathLength="100" strokeDasharray={part+' '+(100-part)} strokeDashoffset={-start} transform={'rotate(-90 100 '+(100+depth)+')'} opacity={!row||row.label===r.label?1:.30}/>;})}</g>;})}</g><circle cx="100" cy="100" r="76" fill="none" stroke="var(--line)" strokeWidth="29"/>{rows.map((r,i)=>{const part=r.count/total*100;const start=offset;offset+=part;return <circle key={r.label} cx="100" cy="100" r="76" fill="none" stroke={'url(#donut-volume-'+i+')'} strokeWidth={row?.label===r.label?35:29} pathLength="100" strokeDasharray={part+' '+(100-part)} strokeDashoffset={-start} transform="rotate(-90 100 100)" opacity={!row||row.label===r.label?1:.30} className="donut-segment" onPointerEnter={()=>setHovered(r.label)} onPointerLeave={()=>setHovered(null)} onClick={()=>toggle(r.label)}><title>{r.label}: {r.count} registros ({percent(r.count,total)}%)</title></circle>;})}</svg><div className="donut-center"><strong>{row?row.count:total}</strong><span>{row?percent(row.count,total)+'% del total':'Registros'}</span>{row&&<span className="donut-center-name">{row.label}</span>}</div></div><div className="chart-legend">{rows.map(r=><button type="button" className={'legend-item '+(row?.label===r.label?'selected':'')} aria-pressed={selected===r.label} key={r.label} onPointerEnter={()=>setHovered(r.label)} onPointerLeave={()=>setHovered(null)} onFocus={()=>setHovered(r.label)} onBlur={()=>setHovered(null)} onClick={()=>toggle(r.label)}><span className="category-dot" style={{background:colorOf(r.label)}}/><span className="legend-name">{r.label}</span><b>{r.count}</b><small>{percent(r.count,total)}%</small></button>)}</div></div>}
 <div className={"chart-detail "+(chosen?"has-selection":"")}><div aria-live="polite">{chosen?<><strong>{chosen.label}</strong><span>{chosen.count} registros · {percent(chosen.count,total)}% del total</span></>:<span>Selecciona una categoría para ver el detalle.</span>}</div>{chosen&&<button type="button" className="chart-consult" onClick={()=>onConsult(chosen.label)}>Consultar registros <Icon name="arrow" size={15}/></button>}</div>
 </article>;
}
function PeopleBars({title,rows,total,colorOf,onConsult}:ChartProps){
 const [selected,setSelected]=useState<string|null>(null);
 const [hovered,setHovered]=useState<string|null>(null);
 const chosen=rows.find(r=>r.label===selected);
 const row=rows.find(r=>r.label===(hovered??selected));
 return <article className="panel chart-panel"><div className="panel-heading"><div><h2>{title}</h2><p>Selecciona una persona para consultar sus registros.</p></div><span className="chart-type">Comparación</span></div>
 {!total?<p className="empty-chart">No hay registros para graficar.</p>:<><div className="people-bars">{rows.map(r=><button type="button" key={r.label} className={'person-bar '+(row?.label===r.label?'selected':'')} aria-pressed={selected===r.label} onPointerEnter={()=>setHovered(r.label)} onPointerLeave={()=>setHovered(null)} onFocus={()=>setHovered(r.label)} onBlur={()=>setHovered(null)} onClick={()=>setSelected(p=>p===r.label?null:r.label)} title={r.label+': '+r.count+' registros ('+percent(r.count,total)+'%)'}><span className="person-bar-label"><span>{r.label}</span><strong>{r.count} <small>· {percent(r.count,total)}%</small></strong></span><span className="person-track"><span className="person-fill" style={{width:(r.count/Math.max(1,total)*100)+'%',background:colorOf(r.label)}}/></span></button>)}</div></>}
 <div className={"chart-detail "+(chosen?"has-selection":"")}><div aria-live="polite">{chosen?<><strong>{chosen.label}</strong><span>{chosen.count} registros · {percent(chosen.count,total)}% del total</span></>:<span>{rows.length} personas · {total} registros en total</span>}</div>{chosen&&<button type="button" className="chart-consult" onClick={()=>onConsult(chosen.label)}>Consultar registros <Icon name="arrow" size={15}/></button>}</div>
 </article>;
}
export default function WorkCharts({data,people,onConsult}:{data:WorkEntry[];people?:string[];onConsult:(selection:Partial<Pick<Filters,'category'|'person'|'month'|'year'>>)=>void}) {
 const categories=useMemo(()=>countBy(data,categoryOf).sort((a,b)=>b.count-a.count),[data]);
 const persons=useMemo(()=>countBy(data,e=>e.persona).sort((a,b)=>b.count-a.count),[data]);
 const months=useMemo(()=>monthCounts(data),[data]);const max=Math.max(1,...months.map(x=>x.count));
 const allPeople=people??persons.map(p=>p.label).sort();
 const [hoverMonth,setHoverMonth]=useState<string|null>(null);
 const chosenMonth=months.find(m=>m.label===hoverMonth);
 return <section aria-label="Distribución de trabajos" className="chart-section">
 <div className="section-heading"><div><h2><Icon name="chart"/> Distribución de trabajos</h2><p>{data.length} registros según los filtros seleccionados</p></div></div>
 <div className="chart-grid"><Donut title="Por categoría" rows={categories} total={data.length} colorOf={categoryColor} onConsult={label=>onConsult({category:[label]})}/><PeopleBars title="Por persona" rows={persons} total={data.length} colorOf={name=>colors[Math.max(0,allPeople.indexOf(name))%colors.length]} onConsult={label=>onConsult({person:[label]})}/></div>
 <details className="panel month-panel"><summary><div><strong>Actividad por mes y año</strong><small>Consulta la evolución histórica de los registros.</small></div><Icon name="chevron" className="filter-chevron"/></summary>{months.length?<div className="month-scroll"><div className="month-bars" style={{minWidth:Math.max(320,months.length*59)}}>{months.map(m=><button type="button" key={m.label} onClick={()=>setHoverMonth(p=>p===m.label?null:m.label)} className={'month-bar '+(hoverMonth===m.label?'selected':'')} aria-pressed={hoverMonth===m.label} aria-label={m.label+': '+m.count+' registros'} title={m.label+': '+m.count+' registros'}><span className="bar-count">{m.count}</span><span className="bar" style={{height:Math.max(4,m.count/max*126)}}/><span className="bar-label">{m.label}</span></button>)}</div></div>:<p className="empty-chart">No hay registros para graficar.</p>}{chosenMonth&&<div className="chart-detail month-detail"><div aria-live="polite"><strong>{chosenMonth.label}</strong><span>{chosenMonth.count} registros</span></div><button type="button" className="chart-consult" onClick={()=>onConsult({year:[String(chosenMonth.year)],month:[MONTHS_ORDER[chosenMonth.month]||chosenMonth.label.replace(/ \d+$/,"")]})}>Consultar registros <Icon name="arrow" size={15}/></button></div>}</details>
 <p className="chart-note">Los registros sin una clasificación asignada aparecen como “Sin categoría”. Puedes clasificarlos en la tabla.</p>
 </section>;
}
