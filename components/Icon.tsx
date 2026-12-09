import React from 'react';
const paths = {
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 filter:'M4 6h16 M7 12h10 M10 18h4',
 chart:'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
 records:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 12h8 M8 16h8',
 plus:'M12 5v14 M5 12h14',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 down:'M12 5v14m-6-6 6 6 6-6',
 up:'M12 19V5m-6 6 6-6 6 6',
 refresh:'M20 7v5h-5 M4 17v-5h5 M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1',
 clock:'M12 7v5l3 2 M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20',
 check:'M5 12l4 4L19 6',
 alert:'M12 8v5m0 4h.01 M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20',
 search:'M16 16l5 5 M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13',
 close:'M6 6l12 12M18 6 6 18',
 menu:'M4 6h16M4 12h16M4 18h16',
 chevron:'m6 9 6 6 6-6',
 trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5',
 palette:'M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-3.7 1.5 1.5 0 0 1 .7-2.8H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3ZM7 11h.01M10 7h.01M15 7h.01M18 11h.01'
} as const;
export type IconName=keyof typeof paths;
export default function Icon({name,size=18,className=''}:{name:IconName;size?:number;className?:string}) {
 return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
