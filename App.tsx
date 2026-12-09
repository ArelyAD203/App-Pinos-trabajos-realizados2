import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { WorkEntry } from './types';
import { WORK_DATA, MONTHS_ORDER } from './constants';
import { CATEGORIES, categoryOf, filterEntries } from './workFilters';
import { useSavedView } from './useSavedView';
import WorkCharts from './components/WorkCharts';
import Icon from './components/Icon';
import {moveSpotlight,leaveSpotlight} from './components/visualEffects';
import Header from './components/Header';
import StatCards from './components/StatCards';
import FilterPanel from './components/FilterPanel';
import DataTable from './components/DataTable';
import DataActions from './components/DataActions';
import AddEntryForm from './components/AddEntryForm';
import ConfirmationModal from './components/ConfirmationModal';
import { collection, onSnapshot, doc, writeBatch, getDocs, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

const DESIGN_MODE = import.meta.env.VITE_DESIGN_MODE === 'true';
const REVIEW_MODE = DESIGN_MODE || import.meta.env.VITE_REVIEW_MODE === 'true';
const metadataRef = doc(db, 'appMetadata', 'workEntries');
interface UpdateInfo { updatedAt?: string; lastImportAt?: string; importFileName?: string; importCount?: number }
const dateString = (value: any): string | undefined => value?.toDate?.().toISOString() || (typeof value === 'string' ? value : undefined);
const readInfo = (data: any): UpdateInfo => ({ updatedAt: dateString(data?.updatedAt), lastImportAt: dateString(data?.lastImportAt), importFileName: data?.importFileName, importCount: data?.importCount });
const formatDate = (value?: string) => value && !Number.isNaN(Date.parse(value)) ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' }).format(new Date(value)) : 'Sin fecha registrada';

function App() {
  const [palette, setPalette] = useState<'blue' | 'graphite' | 'teal'>(() => {
    try { const saved = localStorage.getItem('pinos-palette'); if (saved === 'blue' || saved === 'graphite' || saved === 'teal') return saved; } catch { /* Use the default palette. */ }
    return 'blue';
  });
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [info, setInfo] = useState<UpdateInfo>({});
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try { const saved = localStorage.getItem('theme'); if (saved === 'light' || saved === 'dark') return saved; } catch { /* Use system preference. */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [workData, setWorkData] = useState<WorkEntry[]>([]);
  const [isFirebaseLoading, setIsFirebaseLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const { view, setFilters, setPage, setPageSize, reset } = useSavedView(DESIGN_MODE ? 'pinos-design-view-v2' : REVIEW_MODE ? 'pinos-review-view-v3' : 'pinos-view-v3', isFirebaseLoading);
  const filters = view.filters;
  const [recordIdToDelete, setRecordIdToDelete] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (DESIGN_MODE) {
      import('./designFixtures').then(({ designFixtures }) => {
        if (!active) return;
        setWorkData(designFixtures);
        setIsFirebaseLoading(false);
      });
      return () => { active = false; };
    }
    if (REVIEW_MODE) {
      Promise.all([getDocs(collection(db, 'workEntries')), getDoc(metadataRef).catch(() => null), import('./previewCategories')]).then(([entries, metadata, { withReviewCategories }]) => {
        if (!active) return;
        setWorkData(withReviewCategories(entries.docs.map(item => ({ ...item.data(), id: item.id } as WorkEntry))));
        setInfo(readInfo(metadata?.data()));
      }).catch(() => {
        if (!active) return;
        setWorkData(WORK_DATA.map(entry => ({ ...entry, id: crypto.randomUUID() })));
        setNotice({ text: 'No se pudieron cargar los datos reales. Se muestran datos de respaldo para esta revisión.', error: true });
      }).finally(() => { if (active) setIsFirebaseLoading(false); });
      return () => { active = false; };
    }
    const unsubscribeEntries = onSnapshot(collection(db, 'workEntries'), snapshot => {
      setWorkData(snapshot.docs.map(item => ({ ...item.data(), id: item.id } as WorkEntry)));
      setLoadFailed(false); setIsFirebaseLoading(false);
    }, () => {
      setLoadFailed(true); setIsFirebaseLoading(false);
      setNotice({ text: 'No se pudieron cargar los registros. Revisa tu conexión y recarga la página.', error: true });
    });
    const unsubscribeMetadata = onSnapshot(metadataRef, snapshot => setInfo(readInfo(snapshot.data())), () => {
      setNotice({ text: 'Los registros están disponibles, pero no se pudo consultar la fecha de actualización.', error: true });
    });
    return () => { unsubscribeEntries(); unsubscribeMetadata(); };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('theme', theme); } catch { /* Theme remains usable. */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem('pinos-palette', palette); } catch { /* Appearance remains usable. */ }
  }, [palette]);

  const filterOptions = useMemo(() => ({
    years: Array.from(new Set<number>(workData.map(entry => Number(entry.ano)))).sort((a, b) => b - a),
    months: MONTHS_ORDER,
    people: Array.from(new Set(workData.map(entry => entry.persona))).sort(),
    categories: Array.from(new Set([...CATEGORIES, ...workData.map(categoryOf)]))
  }), [workData]);
  const filteredData = useMemo(() => filterEntries(workData, filters), [workData, filters]);
  const hasActiveFilters = !!(filters.year.length || filters.month.length || filters.person.length || filters.category.length || filters.search.trim());
  const selectedPeople = filterOptions.people.filter(person => !filters.person.length || filters.person.includes(person));
  const activeMonths = new Set(workData.map(entry => `${entry.ano}-${entry.mes}`)).size;

  useEffect(() => {
    if (!notice || notice.error) return;
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  const perform = async (action: () => Promise<void>, success: string) => {
    if (busyRef.current) throw new Error('Espera a que termine la operación actual.');
    busyRef.current = true; setBusy(true); setNotice(null);
    try { await action(); setNotice({ text: success + (REVIEW_MODE ? ' (Prueba: no se modificaron los datos reales.)' : ''), error: false }); }
    catch (error) { const code = (error as { code?: string })?.code; const text = code === 'permission-denied' ? 'No tienes permiso para guardar este cambio. Revisa el acceso a Firebase.' : code === 'unavailable' ? 'No hay conexión con Firebase. Tus datos de captura se conservan; vuelve a intentar.' : code ? 'No se pudo guardar el cambio. Revisa tu conexión e inténtalo de nuevo.' : error instanceof Error ? error.message : 'No se pudo guardar el cambio. Inténtalo de nuevo.'; setNotice({ text, error: true }); throw error; }
    finally { busyRef.current = false; setBusy(false); }
  };

  // A normal change and its timestamp are committed together.
  const persistChange = async (change: (batch: ReturnType<typeof writeBatch>) => void) => {
    const batch = writeBatch(db); change(batch);
    batch.set(metadataRef, { updatedAt: serverTimestamp() }, { merge: true });
    await batch.commit();
  };
  const markPreviewUpdate = (extra: Partial<UpdateInfo> = {}) => setInfo(prev => ({ ...prev, updatedAt: new Date().toISOString(), ...extra }));

  const handleCategoryChange = async (id: string, categoria: string) => {
    try { await perform(async () => {
      if (REVIEW_MODE) { setWorkData(prev => prev.map(entry => entry.id === id ? { ...entry, categoria } : entry)); markPreviewUpdate(); }
      else await persistChange(batch => batch.update(doc(db, 'workEntries', id), { categoria }));
    }, 'Categoría guardada.'); } catch { /* Notice reports failure; current category is retained. */ }
  };
  const handleAddEntry = async (entry: Omit<WorkEntry, 'id' | 'ano'> & { ano: number | string }) => perform(async () => {
    const data = { ...entry, ano: Number(entry.ano), mes: entry.mes.trim(), trabajo: entry.trabajo.trim() };
    if (REVIEW_MODE) { setWorkData(prev => [...prev, { ...data, id: crypto.randomUUID() }]); markPreviewUpdate(); }
    else await persistChange(batch => batch.set(doc(collection(db, 'workEntries')), data));
  }, 'Registro guardado.');
  const handleConfirmDelete = async () => {
    if (!recordIdToDelete) return;
    try { await perform(async () => {
      if (REVIEW_MODE) { setWorkData(prev => prev.filter(entry => entry.id !== recordIdToDelete)); markPreviewUpdate(); }
      else await persistChange(batch => batch.delete(doc(db, 'workEntries', recordIdToDelete)));
      setRecordIdToDelete(null);
    }, 'Registro eliminado.'); } catch { /* Keep confirmation open for retry. */ }
  };

  const replaceEntries = async (entries: WorkEntry[], fileName?: string) => {
    if (REVIEW_MODE) {
      setWorkData(entries);
      markPreviewUpdate(fileName ? { lastImportAt: new Date().toISOString(), importFileName: fileName, importCount: entries.length } : {});
      return;
    }
    const existing = await getDocs(collection(db, 'workEntries'));
    // Reuse existing document IDs so ordinary replacements fit in one atomic batch.
    const count = Math.max(existing.size, entries.length);
    if (count > 499) throw new Error('El reemplazo admite hasta 499 registros por operación. No se modificaron los datos.');
    const batch = writeBatch(db);
    for (let index = 0; index < count; index++) {
      const ref = existing.docs[index]?.ref || doc(collection(db, 'workEntries'));
      if (entries[index]) { const { id, ...data } = entries[index]; batch.set(ref, data); }
      else batch.delete(ref);
    }
    batch.set(metadataRef, { updatedAt: serverTimestamp(), ...(fileName ? { lastImportAt: serverTimestamp(), importFileName: fileName, importCount: entries.length } : {}) }, { merge: true });
    await batch.commit();
  };
  const handleImportData = (entries: WorkEntry[], fileName: string) => perform(() => replaceEntries(entries, fileName), `Archivo importado: ${entries.length} registros.`);
  const handleClearDatabase = async () => {
    if (!window.confirm('¿Quieres eliminar todos los registros? No necesitas hacerlo antes de importar un Excel.')) return;
    await perform(() => replaceEntries([]), 'Base de datos vaciada.');
  };

  const consultChart = (selection: Partial<Pick<typeof filters, 'year' | 'month' | 'category' | 'person'>>) => {
    setFilters(previous => ({ ...previous, ...selection }));
    requestAnimationFrame(() => document.getElementById('registros')?.scrollIntoView({ block: 'start' }));
  };

  return (
    <div className="app-shell" data-palette={palette}>
      {notice && <div className={'app-notice '+(notice.error?'error':'success')} role={notice.error?'alert':'status'}>
        <span className="notice-icon"><Icon name={notice.error?'alert':'check'} size={22}/></span><div><strong>{notice.error?'No se pudo completar':'Operación realizada'}</strong><p>{notice.text}</p></div><button type="button" aria-label="Cerrar aviso" onClick={()=>setNotice(null)}><Icon name="close"/></button>
      </div>}
      <Header theme={theme} setTheme={setTheme} palette={palette} setPalette={setPalette} />
      <div className="workspace" id="inicio">
        {REVIEW_MODE && <div className="review-banner"><span role="status">{DESIGN_MODE ? 'Vista de diseño · Datos de ejemplo. Sin conexión a los registros de Firebase.' : 'Vista previa: los cambios de datos no modifican Firebase.'}</span></div>}
        <div key={palette} className="page-heading spotlight-surface" onPointerMove={moveSpotlight} onPointerLeave={leaveSpotlight}><div className="hero-art" aria-hidden="true"><svg viewBox="0 0 500 260" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="hero-lines" x1="0" x2="1" y1="1" y2="0"><stop stopColor="white" stopOpacity=".04"/><stop offset=".5" stopColor="white" stopOpacity=".26"/><stop offset="1" stopColor="white" stopOpacity=".08"/></linearGradient></defs><g stroke="url(#hero-lines)" strokeWidth="1.15"><path d="M135 260V111L263 51V260M263 51l56 25v184M319 76l104-40v224M423 36l77 36M83 260V164l52-23M135 111l63 30v119M198 141l65-30M319 76l64 33v151M383 109l40-16M44 260l91-41 63 30 65-30 56 23 64-23 40 18 77-32"/><path d="M151 130v19l15 7v-19zm0 30v19l15 7v-19zm0 30v19l15 7v-19zm63-17v16l17-8v-16zm0 30v16l17-8v-16zm24-43v16l17-8v-16zm0 30v16l17-8v-16zm100-67v18l18 9v-18zm0 30v18l18 9v-18zm0 30v18l18 9v-18zm62-47v18l15-7v-18zm0 30v18l15-7v-18zm39-78v18l25 13v-18zm0 30v18l25 13v-18zm0 30v18l25 13v-18zm0 30v18l25 13v-18z"/></g><circle cx="420" cy="132" r="103" stroke="white" strokeOpacity=".08"/><circle cx="420" cy="132" r="143" stroke="white" strokeOpacity=".06"/></svg></div><div className="heading-content"><p className="eyebrow">ADMINISTRACIÓN RESIDENCIAL <span aria-hidden="true">·</span> PINOS 28</p><h1>Reporte y seguimiento de trabajos realizados</h1><p className="intro-copy">Herramienta digital para registrar, consultar y gestionar las tareas de mantenimiento y los trabajos completados en el condominio, facilitando su seguimiento y la consulta de su historial.</p><div className="author-credit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m13 6 5 5M4 20l4-1 12-12a2 2 0 0 0-3-3L5 16l-1 4Z"/></svg><span>Creado por <strong>Arely Aguilar</strong></span></div></div><a className="primary-action" href="#nuevo"><Icon name="plus"/> Añadir registro</a></div>
        <div className="update-row">
          <div className="update-status"><Icon name="clock" size={16}/><p>Última modificación: <strong>{formatDate(info.updatedAt)}</strong></p></div>
          <button type="button" onClick={reset} className="text-link reset-view"><Icon name="refresh" size={15}/> Restablecer vista</button>
        </div>
        {isFirebaseLoading ? <div className="loading-dashboard" role="status"><div className="loading-label"><span className="loading-spinner"/> Cargando registros…</div><div className="loading-grid">{[1,2,3].map(n=><div key={n} className="loading-card"/>)}</div><div className="loading-block"/></div> : loadFailed ? <div className="panel empty-state" role="alert"><span className="empty-state-icon"><Icon name="alert" size={26}/></span><h2>No hay conexión con los registros</h2><p>Comprueba tu conexión y vuelve a intentar.</p><button onClick={()=>window.location.reload()} className="secondary-action"><Icon name="refresh" size={16}/> Volver a intentar</button></div> : (
          <main className="dashboard">
            <div id="resumen"><StatCards totalEntries={workData.length} uniquePeople={filterOptions.people.length} activeMonths={activeMonths} /></div>
            <div id="filtros"><FilterPanel filters={filters} setFilters={setFilters} options={filterOptions} resultCount={filteredData.length}
              personCounts={selectedPeople.map(person => ({ person, count: filteredData.filter(entry => entry.persona === person).length }))} /></div>
            <div id="graficas"><WorkCharts data={filteredData} people={filterOptions.people} onConsult={consultChart} /></div>
            <DataTable categories={filterOptions.categories} onCategoryChange={handleCategoryChange} people={selectedPeople} data={filteredData} hasActiveFilters={hasActiveFilters} onDeleteEntry={setRecordIdToDelete}
              onClearFilters={()=>setFilters({year:[],month:[],person:[],category:[],search:""})} busy={busy} page={view.page} pageSize={view.pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
            <div id="nuevo"><AddEntryForm peopleOptions={filterOptions.people} monthOptions={MONTHS_ORDER} onAddEntry={handleAddEntry} busy={busy} /></div>
            <div id="utilidades" className="pb-8">
              <DataActions fullData={workData} onImport={handleImportData} onClearData={handleClearDatabase} busy={busy} />
            </div>
          
          </main>
        )}
      </div>
      <ConfirmationModal isOpen={!!recordIdToDelete} onClose={() => setRecordIdToDelete(null)} onConfirm={handleConfirmDelete} busy={busy} title="Confirmar eliminación" message="¿Quieres eliminar este registro? Esta acción no se puede deshacer." />
    </div>
  );
}
export default App;
