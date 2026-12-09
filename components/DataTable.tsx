import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { categoryColor } from '../categoryColors';
import { categoryOf } from '../workFilters';
import type { WorkEntry } from '../types';
interface DataTableProps {
  data: WorkEntry[]; categories: string[]; people: string[]; hasActiveFilters: boolean;
  onCategoryChange: (id: string, category: string) => Promise<void>;
  onDeleteEntry: (id: string) => void; onClearFilters: () => void; busy: boolean;
  page: number; pageSize: number; onPageChange: (page: number) => void; onPageSizeChange: (size: number) => void;
}
const buttonClass = 'px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-500';
export default function DataTable({ data, categories, onCategoryChange, people, hasActiveFilters, onDeleteEntry, onClearFilters, busy, page, pageSize, onPageChange, onPageSizeChange }: DataTableProps) {
  const [localBusy, setLocalBusy] = useState<string | null>(null);
  const desktopScroll = useRef<HTMLDivElement>(null);
  const mobileScroll = useRef<HTMLUListElement>(null);
  const pageCount = Math.max(1, Math.ceil(data.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visible = data.slice(start, start + pageSize);
  useEffect(() => { if (page > pageCount) onPageChange(pageCount); }, [page, pageCount, onPageChange]);
  useEffect(() => { if (desktopScroll.current) desktopScroll.current.scrollTop=0; if (mobileScroll.current) mobileScroll.current.scrollTop=0; }, [currentPage, pageSize, data]);
  const changeCategory = async (entry: WorkEntry, category: string) => {
    setLocalBusy(entry.id);
    try { await onCategoryChange(entry.id, category); } finally { setLocalBusy(null); }
  };
  const categorySelect = (entry: WorkEntry, prefix: string) => <div className="category-control" style={{borderLeftColor:categoryColor(categoryOf(entry))}}>
    <label htmlFor={`${prefix}-${entry.id}`} className="sr-only">Categoría de {entry.trabajo}</label>
    <select id={`${prefix}-${entry.id}`} value={categoryOf(entry)} disabled={busy || localBusy === entry.id}
      onChange={event => void changeCategory(entry, event.target.value)} className="category-select">
      {categories.map(category => <option key={category}>{category}</option>)}
    </select>
  </div>;
  const deleteButton = (entry: WorkEntry) => <button type="button" disabled={busy} onClick={() => onDeleteEntry(entry.id)} aria-label={`Eliminar registro: ${entry.trabajo}`} className="delete-entry text-red-600 dark:text-red-400 px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"><Icon name="trash" size={15}/> Eliminar</button>;
  const navigate = (next: number) => {
    onPageChange(next);
    document.getElementById('registros')?.scrollIntoView({ block: 'start' });
  };
  return (
    <section id="registros" tabIndex={-1} aria-labelledby="records-title" className="panel records-panel">
      <div className="p-5 flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 dark:border-slate-700">
        <div><h2 id="records-title" className="records-title text-xl font-bold"><Icon name="records" size={20}/> Registros</h2><p className="text-sm text-slate-500 dark:text-slate-400" role="status">{data.length ? `Mostrando ${start + 1}–${Math.min(start + pageSize, data.length)} de ${data.length} registros` : '0 registros'}</p></div>
        <label className="text-sm flex items-center gap-2">Registros por página
          <select aria-label="Registros por página" value={pageSize} onChange={event => onPageSizeChange(Number(event.target.value))} className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700">
            {[25, 50, 100].map(size => <option key={size}>{size}</option>)}
          </select>
        </label>
      </div>
      {!data.length ? <div className="empty-state"><span className="empty-state-icon"><Icon name={hasActiveFilters?"search":"records"} size={26}/></span><h3 className="font-bold text-lg">{hasActiveFilters ? 'No se encontraron resultados' : 'No hay registros disponibles'}</h3><p className="mt-2 text-slate-500 dark:text-slate-400">{hasActiveFilters ? 'Quita algún filtro o cambia la búsqueda.' : 'Importa un Excel o añade un registro para comenzar.'}</p>{hasActiveFilters?<button onClick={onClearFilters} className="secondary-action"><Icon name="refresh" size={16}/> Limpiar filtros</button>:<a href="#nuevo" className="secondary-action"><Icon name="plus" size={16}/> Añadir registro</a>}</div> : <>
        <div className="records-scroll-hint"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 4v16m-4-4 4 4 4-4M8 8l4-4 4 4"/></svg> Desplázate dentro de los registros. La paginación permanece abajo.</div>
        <div ref={desktopScroll} className="hidden md:block records-scroll" tabIndex={0} aria-label="Tabla de registros con desplazamiento">
          <table className="w-full text-sm text-left"><thead className="records-head"><tr>{['Mes', 'Año', 'Persona', 'Trabajo realizado', 'Categoría', 'Acciones'].map(label => <th key={label} scope="col" className="px-4 py-4 font-semibold">{label}</th>)}</tr></thead>
            <tbody>{visible.map(entry => <tr key={entry.id} className="record-row">
              <td className="px-4 py-4 whitespace-nowrap">{entry.mes}</td><td className="px-4 py-4">{entry.ano}</td><td className="px-4 py-4">{entry.persona}</td>
              <td className="px-4 py-4 min-w-60 break-words work-description">{entry.trabajo}</td><td className="px-4 py-4">{categorySelect(entry, 'table-category')}</td><td className="px-4 py-4">{deleteButton(entry)}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <ul ref={mobileScroll} tabIndex={0} aria-label="Tarjetas de registros" className="md:hidden records-scroll records-scroll-mobile divide-y divide-slate-200 dark:divide-slate-700">
          {visible.map(entry => <li key={entry.id} className="p-5 space-y-3">
            <div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{entry.persona}</h3><span className="text-sm text-slate-500 dark:text-slate-400">{entry.mes} {entry.ano}</span></div>
            <p className="whitespace-pre-wrap break-words">{entry.trabajo}</p>
            <label htmlFor={`card-category-${entry.id}`} className="block text-sm font-semibold">Categoría</label>
            {categorySelect(entry, 'card-category')}<div className="text-right">{deleteButton(entry)}</div>
          </li>)}
        </ul>
      </>}
      <nav aria-label="Paginación de registros" className="record-pagination p-4 border-t border-slate-200 dark:border-slate-700 flex flex-wrap justify-between items-center gap-3">
        <p className="text-sm">Página {currentPage} de {pageCount}</p><div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass+" pagination-button"} disabled={currentPage === 1} onClick={() => navigate(1)}>Primera</button>
          <button type="button" className={buttonClass+" pagination-button"} disabled={currentPage === 1} onClick={() => navigate(currentPage - 1)}>Anterior</button>
          <button type="button" className={buttonClass+" pagination-button"} disabled={currentPage === pageCount} onClick={() => navigate(currentPage + 1)}>Siguiente</button>
          <button type="button" className={buttonClass+" pagination-button"} disabled={currentPage === pageCount} onClick={() => navigate(pageCount)}>Última</button>
        </div>
      </nav>
      <div className="records-totals p-5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700">
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">Totales de todos los registros filtrados, incluyendo las demás páginas.</p>
        <dl aria-label="Totales de los registros filtrados" className="flex flex-wrap gap-x-8 gap-y-3">
          {people.map(person => <div key={person} className="flex gap-2"><dt>{person}:</dt><dd className="font-bold">{data.filter(entry => entry.persona === person).length}</dd></div>)}
          <div className="flex gap-2 font-bold"><dt>Total general:</dt><dd>{data.length} registros</dd></div>
        </dl>
      </div>
    </section>
  );
}
