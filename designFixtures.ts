// Representative synthetic records for isolated UI review. No Firestore access.
import type { WorkEntry } from './types';
import { MONTHS_ORDER } from './constants';
const examples = [
 ['Mantenimiento','Reparación de pintura en áreas comunes'],
 ['Limpieza','Limpieza de coladeras y azotea'],
 ['Electricidad','Cambio de luminarias del estacionamiento'],
 ['Elevador','Revisión de funcionamiento del elevador'],
 ['Plomería','Revisión de válvulas y conexiones'],
 ['Jardinería','Poda de jardineras de la entrada'],
 ['Administración','Registro de operaciones y reporte mensual'],
 ['Otros','Colocación de señalización'],
 ['Sin categoría','Revisión de área común']
];
export const designFixtures: WorkEntry[] = Array.from({length: 96}, (_,i) => {
 const slot = (i*7+i%5)%16;
 const c = [0,0,0,0,1,1,1,2,2,3,3,4,5,6,7,8][slot];
 return {id: 'demo-'+i, ano:i<32?2025:2026, mes:MONTHS_ORDER[Math.floor(i/3)%12], persona:['Persona A','Persona B','Persona C'][i%5<3?0:i%5===3?1:2], trabajo:examples[c][1], categoria:examples[c][0]};
});
