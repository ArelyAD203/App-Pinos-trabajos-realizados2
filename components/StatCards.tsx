import React, {useEffect, useRef, useState} from 'react';
import Icon from './Icon';
import {moveSpotlight,leaveSpotlight} from './visualEffects';

const ClipboardListIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4" />
      <path d="M12 16h4" />
      <path d="M8 11h.01" />
      <path d="M8 16h.01" />
    </svg>
);

const UsersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
);

const CalendarDaysIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M3 10h18" />
    <path d="M8 14h.01" />
    <path d="M12 14h.01" />
    <path d="M16 14h.01" />
    <path d="M8 18h.01" />
    <path d="M12 18h.01" />
    <path d="M16 18h.01" />
  </svg>
);


interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  theme: 'purple' | 'orange' | 'green';
}

function AnimatedNumber({value}:{value:number|string}) {
  const previous=useRef<number|string>(typeof value==='number'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:value);
  const [display,setDisplay]=useState(previous.current);
  useEffect(()=>{
    if(typeof value!=='number'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){previous.current=value;setDisplay(value);return;}
    let frame=0;const start=performance.now();const from=typeof previous.current==='number'?previous.current:0;
    const tick=(now:number)=>{const progress=Math.min(1,(now-start)/430);const next=Math.round(from+(value-from)*(1-Math.pow(1-progress,3)));previous.current=next;setDisplay(next);if(progress<1)frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(frame);
  },[value]);
  return <><span aria-hidden="true">{display}</span><span className="sr-only">{value}</span></>;
}
const StatCard: React.FC<StatCardProps> = ({ title, value, icon, theme }) => {
    return <article className={'stat-card stat-'+theme+' spotlight-surface'} onPointerMove={moveSpotlight} onPointerLeave={leaveSpotlight}>
      <div className="stat-icon">{icon}</div><span className="stat-glint" aria-hidden="true"/>
      <div className="stat-content"><p className="stat-label">{title}</p><p className="stat-value"><AnimatedNumber value={value}/></p><span className="stat-detail">Total histórico</span></div>
      <span className="stat-mark" aria-hidden="true">{icon}</span>
    </article>;
};

interface StatCardsProps {
    totalEntries: number;
    uniquePeople: number;
    activeMonths: number;
}

const StatCards: React.FC<StatCardsProps> = ({ totalEntries, uniquePeople, activeMonths }) => {
    return (
        <section className="stat-section" aria-label="Resumen general"><div className="section-heading stat-heading"><div><h2><Icon name="grid"/> Resumen general</h2><p>Indicadores históricos del condominio</p></div></div><div className="stat-grid">
            <StatCard
                title="Total de Registros"
                value={totalEntries}
                icon={<ClipboardListIcon className="w-8 h-8" />}
                theme="purple"
            />
            <StatCard
                title="Personas Involucradas"
                value={uniquePeople}
                icon={<UsersIcon className="w-8 h-8" />}
                theme="orange"
            />
            <StatCard
                title="Meses con Actividad"
                value={activeMonths}
                icon={<CalendarDaysIcon className="w-8 h-8" />}
                theme="green"
            />
        </div></section>
    );
};

export default StatCards;