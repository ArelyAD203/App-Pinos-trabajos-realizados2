import React,{useMemo,useState} from 'react';
import type {WorkEntry} from '../types';
import {categoryOf,countBy,monthCounts} from '../workFilters';
import {categoryColor,colors} from '../categoryColors';
type Row={label:string;count:number};
function Donut({title,rows,total,colorOf}:{title:string;rows:Row[];total:number;colorOf:(label:string)=>string}) {
 const [selected,setSelected]=useState<string|null>(null);
 const row=rows.find(r=>r.label===selected);let offset=0;
 return <article className="panel chart-panel"><div className="panel-heading"><div><h2>{title}</h2><p>Selecciona una opción para destacarla.</p></div></div>
 {!total?<p className="empty-chart">No hay registros para graficar.</p>:<div className="donut-layout"><div className="donut-wrap"><svg viewBox="0 0 200 200" role="img" aria-label={title+': '+rows.map(r=>r.label+' '+r.count).join(', ')}><circle cx="100" cy="100" r="76" fill="none" stroke="var(--line)" strokeWidth="27"/>{rows.map(r=>{const part=r.count/total*100;const start=offset;offset+=part;return <circle key={r.label} cx="100" cy="100" r="76" fill="none" stroke={colorOf(r.label)} strokeWidth={row?.label===r.label?31:27} pathLength="100" strokeDasharray={part+' '+(100-part)} strokeDashoffset={-start} transform="rotate(-90 100 100)" opacity={!row||row.label===r.label?1:.22} className="donut-segment"><title>{r.label}: {r.count} registros</title></circle>;})}</svg><div className="donut-center"><strong>{row?row.count:total}</strong><span>{row?Math.round(row.count/total*100)+'% del total':'Registros'}</span></div></div><div className="chart-legend">{rows.map(r=><button type="button" className={'legend-item '+(row?.label===r.label?'selected':'')} aria-pressed={row?.label===r.label} key={r.label} onClick={()=>setSelected(p=>p===r.label?null:r.label)}><span className="category-dot" style={{background:colorOf(r.label)}}/><span className="legend-name">{r.label}</span><b>{r.count}</b><small>{Math.round(r.count/total*100)}%</small></button>)}</div></div>}
 </article>;
}
export default function WorkCharts({data,people}:{data:WorkEntry[];people?:string[]}) {
 const categories=useMemo(()=>countBy(data,categoryOf).sort((a,b)=>b.count-a.count),[data]);
 const persons=useMemo(()=>countBy(data,e=>e.persona).sort((a,b)=>b.count-a.count),[data]);
 const months=useMemo(()=>monthCounts(data),[data]);const max=Math.max(1,...months.map(x=>x.count));
 const allPeople=people??persons.map(p=>p.label).sort();
 const [hoverMonth,setHoverMonth]=useState<string|null>(null);
 return <section aria-label="Distribución de trabajos" className="chart-section">
 <div className="section-heading"><div><h2>Distribución de trabajos</h2><p>{data.length} registros según los filtros seleccionados</p></div></div>
 <div className="chart-grid"><Donut title="Por categoría" rows={categories} total={data.length} colorOf={categoryColor}/><Donut title="Por persona" rows={persons} total={data.length} colorOf={name=>colors[Math.max(0,allPeople.indexOf(name))%colors.length]}/></div>
 <details className="panel month-panel"><summary><div><strong>Actividad por mes y año</strong><small>Consulta la evolución histórica de los registros.</small></div><span aria-hidden="true">⌄</span></summary>{months.length?<div className="month-scroll"><div className="month-bars" style={{minWidth:Math.max(320,months.length*59)}}>{months.map(m=><button type="button" key={m.label} onClick={()=>setHoverMonth(p=>p===m.label?null:m.label)} className={'month-bar '+(hoverMonth===m.label?'selected':'')} aria-label={m.label+': '+m.count+' registros'}><span className="bar-count">{m.count}</span><span className="bar" style={{height:Math.max(4,m.count/max*126)}}/><span className="bar-label">{m.label}</span></button>)}</div></div>:<p className="empty-chart">No hay registros para graficar.</p>}</details>
 <p className="chart-note">Los registros sin una clasificación asignada aparecen como “Sin categoría”. Puedes clasificarlos en la tabla.</p>
 </section>;
}
