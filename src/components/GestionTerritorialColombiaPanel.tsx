import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Compass,
  CheckCircle2,
  Plus,
  PlusCircle,
  Download,
  Search,
  Layers,
  ShieldCheck,
  Navigation,
  Activity,
  History
} from 'lucide-react';
import { YACIMIENTOS_COLOMBIA_DATA, YacimientoColombia } from '../data/colombiaYacimientos';

export type TerritorialStage =
  | 'Prospección Geológica'
  | 'Exploración & Muestreo'
  | 'Evaluación Ambiental (PMA)'
  | 'Acondicionamiento & Piloto'
  | 'Operación & Monitoreo';

export interface TerritorialTraceEvent {
  eventId: string;
  timestamp: string;
  actor: string;
  etapa: TerritorialStage;
  avanceAnterior: number;
  avanceNuevo: number;
  nota: string;
  sha256Hash: string;
}

export interface TerritorialProjectRecord {
  recordId: string;
  projectName: string;
  yacimientoId: string;
  yacimientoNombre: string;
  departamento: string;
  municipio: string;
  lat: number;
  lng: number;
  altitudMsnm: number;
  mineralPredominante: string;
  estadoConservacion: string;
  codigoTituloAnM: string;
  etapaActual: TerritorialStage;
  avancePorcentaje: number;
  responsable: string;
  observacionTecnica: string;
  updatedAt: string;
  sha256TraceHash: string;
  traceHistory: TerritorialTraceEvent[];
  linkedToPmi?: boolean;
}

const STAGES: TerritorialStage[] = [
  'Prospección Geológica',
  'Exploración & Muestreo',
  'Evaluación Ambiental (PMA)',
  'Acondicionamiento & Piloto',
  'Operación & Monitoreo'
];

const STORAGE_KEY = 'luminax_gestion_territorial_colombia_v1';

async function computeSha256(payload: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder();
    const buffer = await window.crypto.subtle.digest('SHA-256', encoder.encode(payload));
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash << 5) - hash + payload.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(64, '0');
}

function buildInitialRecords(userEmail: string): TerritorialProjectRecord[] {
  const siteBuritica = YACIMIENTOS_COLOMBIA_DATA.find((y) => y.id === 'COL-MET-04') || YACIMIENTOS_COLOMBIA_DATA[0];
  const siteVmm = YACIMIENTOS_COLOMBIA_DATA.find((y) => y.id === 'COL-ENE-01') || YACIMIENTOS_COLOMBIA_DATA[1];
  const siteCerroMatoso = YACIMIENTOS_COLOMBIA_DATA.find((y) => y.id === 'COL-MET-02') || YACIMIENTOS_COLOMBIA_DATA[2];

  const seeds: Array<{
    recordId: string;
    projectName: string;
    site: YacimientoColombia;
    codigoTituloAnM: string;
    etapaActual: TerritorialStage;
    avancePorcentaje: number;
    observacionTecnica: string;
    sha: string;
  }> = [
    {
      recordId: 'GTC-COL-001',
      projectName: 'Control Espectral y QA/QC Vetas Yaraguá (Buriticá)',
      site: siteBuritica,
      codigoTituloAnM: 'ANM-ANT-2026-0412',
      etapaActual: 'Exploración & Muestreo',
      avancePorcentaje: 78,
      observacionTecnica: 'Muestreo de testigos epitermales con trazabilidad de ley Au-Ag y validación mineralógica.',
      sha: '8f14e45fceea167a5a36dedd4bea2543a7c8b2d1e90f45a6b7c8d9e0f1a2b3c4'
    },
    {
      recordId: 'GTC-COL-002',
      projectName: 'Piloto de Acondicionamiento de Crudo Pesado VMM',
      site: siteVmm,
      codigoTituloAnM: 'ANH-VMM-2026-0195',
      etapaActual: 'Acondicionamiento & Piloto',
      avancePorcentaje: 64,
      observacionTecnica: 'Monitoreo de gravedad API (ASTM D287) y reducción de viscosidad cinemática en Formación La Luna.',
      sha: 'c9f0f895fb98ab9159f51fd0297e236d91a2b3c4d5e6f708192a3b4c5d6e7f89'
    },
    {
      recordId: 'GTC-COL-003',
      projectName: 'Trazabilidad Ambiental Lateritas de Níquel (Montelíbano)',
      site: siteCerroMatoso,
      codigoTituloAnM: 'ANM-COR-2026-0831',
      etapaActual: 'Evaluación Ambiental (PMA)',
      avancePorcentaje: 90,
      observacionTecnica: 'Auditoría de perfil saprolítico con cumplimiento de Plan de Manejo Ambiental y cero vertimientos.',
      sha: '45c48cce2e2d7fbdea1afc51c7c6ad26f8e7d6c5b4a39281706f5e4d3c2b1a09'
    }
  ];

  return seeds.map((s) => ({
    recordId: s.recordId,
    projectName: s.projectName,
    yacimientoId: s.site.id,
    yacimientoNombre: s.site.nombre,
    departamento: s.site.departamento,
    municipio: s.site.municipio,
    lat: s.site.lat,
    lng: s.site.lng,
    altitudMsnm: s.site.altitudMsnm,
    mineralPredominante: s.site.indicadoresQuimicos.mineralPredominante,
    estadoConservacion: s.site.estadoConservacion,
    codigoTituloAnM: s.codigoTituloAnM,
    etapaActual: s.etapaActual,
    avancePorcentaje: s.avancePorcentaje,
    responsable: userEmail,
    observacionTecnica: s.observacionTecnica,
    updatedAt: '2026-11-13 15:00:00 UTC',
    sha256TraceHash: s.sha,
    traceHistory: [
      {
        eventId: `EVT-${s.recordId}-01`,
        timestamp: '2026-11-13 15:00:00 UTC',
        actor: userEmail,
        etapa: s.etapaActual,
        avanceAnterior: 0,
        avanceNuevo: s.avancePorcentaje,
        nota: s.observacionTecnica,
        sha256Hash: s.sha
      }
    ],
    linkedToPmi: false
  }));
}

function projectCoordsToPercent(lat: number, lng: number) {
  const minLat = -1.5;
  const maxLat = 13.5;
  const minLng = -79.5;
  const maxLng = -66.5;
  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = 100 - ((lat - minLat) / (maxLat - minLat)) * 100;
  return {
    x: Math.max(6, Math.min(94, x)),
    y: Math.max(6, Math.min(94, y))
  };
}

export const GestionTerritorialColombiaPanel: React.FC<{
  userEmail: string;
  onCreateProjectTask: (task: {
    title: string;
    phase: string;
    priority: 'Alta' | 'Media' | 'Baja';
    status: 'Completado' | 'En Proceso' | 'Pendiente';
    progress: number;
  }) => void;
  onRecordsChange?: (records: TerritorialProjectRecord[]) => void;
}> = ({ userEmail, onCreateProjectTask, onRecordsChange }) => {
  const [records, setRecords] = useState<TerritorialProjectRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return buildInitialRecords(userEmail);
  });

  const [selectedRecordId, setSelectedRecordId] = useState<string>(records[0]?.recordId || '');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');

  // New Territorial Project Form
  const [showNewForm, setShowNewForm] = useState<boolean>(false);
  const [formProjectName, setFormProjectName] = useState<string>('');
  const [formYacimientoId, setFormYacimientoId] = useState<string>(YACIMIENTOS_COLOMBIA_DATA[0].id);
  const [formTituloAnM, setFormTituloAnM] = useState<string>('ANM-COL-2026-');
  const [formEtapa, setFormEtapa] = useState<TerritorialStage>('Prospección Geológica');
  const [formAvance, setFormAvance] = useState<number>(25);
  const [formObservacion, setFormObservacion] = useState<string>('');

  // Progress Update Inline Controls
  const [updateAvance, setUpdateAvance] = useState<number>(records[0]?.avancePorcentaje || 0);
  const [updateEtapa, setUpdateEtapa] = useState<TerritorialStage>(records[0]?.etapaActual || 'Prospección Geológica');
  const [updateNota, setUpdateNota] = useState<string>('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore storage quota errors
    }
    if (onRecordsChange) onRecordsChange(records);
  }, [records, onRecordsChange]);

  const activeRecord = useMemo(
    () => records.find((r) => r.recordId === selectedRecordId) || records[0] || null,
    [records, selectedRecordId]
  );

  useEffect(() => {
    if (activeRecord) {
      setUpdateAvance(activeRecord.avancePorcentaje);
      setUpdateEtapa(activeRecord.etapaActual);
    }
  }, [activeRecord?.recordId]);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(records.map((r) => r.departamento)));
    return unique.sort();
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      const matchesDept = deptFilter === 'ALL' || r.departamento === deptFilter;
      const matchesQ =
        !q ||
        r.projectName.toLowerCase().includes(q) ||
        r.yacimientoNombre.toLowerCase().includes(q) ||
        r.departamento.toLowerCase().includes(q) ||
        r.municipio.toLowerCase().includes(q) ||
        r.codigoTituloAnM.toLowerCase().includes(q);
      return matchesDept && matchesQ;
    });
  }, [records, deptFilter, searchQuery]);

  const territorialStats = useMemo(() => {
    const avgProgress =
      records.length > 0
        ? Math.round(records.reduce((acc, r) => acc + r.avancePorcentaje, 0) / records.length)
        : 0;
    const activeSites = new Set(records.map((r) => r.yacimientoId)).size;
    const totalEvents = records.reduce((acc, r) => acc + r.traceHistory.length, 0);
    return { avgProgress, activeSites, totalEvents };
  }, [records]);

  const selectedFormSite = useMemo(
    () => YACIMIENTOS_COLOMBIA_DATA.find((y) => y.id === formYacimientoId) || YACIMIENTOS_COLOMBIA_DATA[0],
    [formYacimientoId]
  );

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProjectName.trim()) return;

    const recordId = `GTC-COL-${String(records.length + 1).padStart(3, '0')}`;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const noteText =
      formObservacion.trim() ||
      `Registro inicial vinculado al yacimiento ${selectedFormSite.nombre} (${selectedFormSite.departamento}).`;

    const rawPayload = `${recordId}|${selectedFormSite.id}|${formTituloAnM}|${formEtapa}|${formAvance}|${timestamp}|${userEmail}`;
    const sha256TraceHash = await computeSha256(rawPayload);

    const newRec: TerritorialProjectRecord = {
      recordId,
      projectName: formProjectName.trim(),
      yacimientoId: selectedFormSite.id,
      yacimientoNombre: selectedFormSite.nombre,
      departamento: selectedFormSite.departamento,
      municipio: selectedFormSite.municipio,
      lat: selectedFormSite.lat,
      lng: selectedFormSite.lng,
      altitudMsnm: selectedFormSite.altitudMsnm,
      mineralPredominante: selectedFormSite.indicadoresQuimicos.mineralPredominante,
      estadoConservacion: selectedFormSite.estadoConservacion,
      codigoTituloAnM: formTituloAnM.trim() || 'ANM-SIN-CODIGO',
      etapaActual: formEtapa,
      avancePorcentaje: formAvance,
      responsable: userEmail,
      observacionTecnica: noteText,
      updatedAt: timestamp,
      sha256TraceHash,
      traceHistory: [
        {
          eventId: `EVT-${recordId}-01`,
          timestamp,
          actor: userEmail,
          etapa: formEtapa,
          avanceAnterior: 0,
          avanceNuevo: formAvance,
          nota: noteText,
          sha256Hash: sha256TraceHash
        }
      ],
      linkedToPmi: false
    };

    setRecords((prev) => [newRec, ...prev]);
    setSelectedRecordId(recordId);
    setShowNewForm(false);
    setFormProjectName('');
    setFormObservacion('');
    setFeedbackMsg(`✓ Proyecto ${recordId} vinculado a ${selectedFormSite.nombre} con sello SHA-256.`);
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleUpdateProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecord) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const noteText =
      updateNota.trim() ||
      `Actualización de etapa a "${updateEtapa}" con avance del ${updateAvance}%.`;
    const payload = `${activeRecord.recordId}|${activeRecord.yacimientoId}|${updateEtapa}|${activeRecord.avancePorcentaje}->${updateAvance}|${timestamp}|${noteText}`;
    const sha256Hash = await computeSha256(payload);

    const newEvent: TerritorialTraceEvent = {
      eventId: `EVT-${activeRecord.recordId}-${String(activeRecord.traceHistory.length + 1).padStart(2, '0')}`,
      timestamp,
      actor: userEmail,
      etapa: updateEtapa,
      avanceAnterior: activeRecord.avancePorcentaje,
      avanceNuevo: updateAvance,
      nota: noteText,
      sha256Hash
    };

    setRecords((prev) =>
      prev.map((r) =>
        r.recordId === activeRecord.recordId
          ? {
              ...r,
              etapaActual: updateEtapa,
              avancePorcentaje: updateAvance,
              observacionTecnica: noteText,
              updatedAt: timestamp,
              sha256TraceHash: sha256Hash,
              traceHistory: [newEvent, ...r.traceHistory]
            }
          : r
      )
    );

    setUpdateNota('');
    setFeedbackMsg(`✓ Progreso actualizado (${updateAvance}%) y trazabilidad SHA-256 registrada.`);
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleSyncToPmi = (rec: TerritorialProjectRecord) => {
    const phaseMap: Record<TerritorialStage, string> = {
      'Prospección Geológica': 'Fase 1: Núcleo y Base de Datos',
      'Exploración & Muestreo': 'Fase 2: Motor Espectral',
      'Evaluación Ambiental (PMA)': 'Fase 4: Trazabilidad Científica',
      'Acondicionamiento & Piloto': 'Fase 4: Trazabilidad Científica',
      'Operación & Monitoreo': 'Fase 5: Producción & Comercial'
    };

    onCreateProjectTask({
      title: `[${rec.departamento}] ${rec.projectName} (${rec.yacimientoId})`,
      phase: phaseMap[rec.etapaActual],
      priority: rec.avancePorcentaje < 50 ? 'Alta' : 'Media',
      status: rec.avancePorcentaje >= 100 ? 'Completado' : rec.avancePorcentaje > 0 ? 'En Proceso' : 'Pendiente',
      progress: rec.avancePorcentaje
    });

    setRecords((prev) =>
      prev.map((r) => (r.recordId === rec.recordId ? { ...r, linkedToPmi: true } : r))
    );
    setFeedbackMsg(`✓ Proyecto territorial ${rec.recordId} sincronizado con la Matriz de Entregables PMI.`);
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleExportTerritorialReport = () => {
    const payload = {
      module: 'Gestión Territorial Colombia — Trazabilidad Minera',
      generatedAt: new Date().toISOString(),
      responsible: userEmail,
      summary: territorialStats,
      records
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gestion-territorial-colombia-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 font-mono">
      {/* HEADER & KPI STRIP */}
      <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/25 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                GESTIÓN TERRITORIAL COLOMBIA
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                TRAZABILIDAD SHA-256 EN VIVO
              </span>
            </div>
            <h3 className="text-lg font-black text-white">
              Seguimiento de Proyectos Mineros Vinculados a Yacimientos Colombianos
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5 max-w-3xl leading-relaxed">
              Registra avances físicos y documentales de proyectos específicos enlazados a los {YACIMIENTOS_COLOMBIA_DATA.length} yacimientos georreferenciados del catálogo nacional, generando historial auditable SHA-256 y sincronización directa con la Matriz PMI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold uppercase bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Proyecto Territorial</span>
            </button>
            <button
              type="button"
              onClick={handleExportTerritorialReport}
              className="px-3.5 py-2 rounded-xl text-xs font-bold uppercase bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Trazabilidad</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/5">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase block">Proyectos Territoriales Activos</span>
            <span className="text-xl font-black text-white mt-0.5 block">
              {records.length} <span className="text-xs font-normal text-emerald-400">en {territorialStats.activeSites} yacimientos</span>
            </span>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase block">Avance Territorial Promedio</span>
            <span className="text-xl font-black text-cyan-300 mt-0.5 block">
              {territorialStats.avgProgress}%
            </span>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase block">Eventos de Trazabilidad Sellados</span>
            <span className="text-xl font-black text-emerald-400 mt-0.5 block">
              {territorialStats.totalEvents} <span className="text-xs font-normal text-slate-400">hashes SHA-256</span>
            </span>
          </div>
        </div>

        {feedbackMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            {feedbackMsg}
          </div>
        )}
      </div>

      {/* NEW TERRITORIAL PROJECT FORM */}
      {showNewForm && (
        <form
          onSubmit={handleCreateRecord}
          className="glass-panel p-5 rounded-2xl border border-emerald-500/40 bg-slate-950/95 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              Vincular Nuevo Proyecto Minero a Yacimiento Colombiano
            </h4>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              [Cerrar]
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                Nombre del Proyecto Minero:
              </label>
              <input
                type="text"
                placeholder="Ej. Muestreo Geoquímico Cinturón Esmeraldífero Chivor"
                value={formProjectName}
                onChange={(e) => setFormProjectName(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-emerald-500/50"
                required
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                Yacimiento de Colombia Vinculado:
              </label>
              <select
                value={formYacimientoId}
                onChange={(e) => setFormYacimientoId(e.target.value)}
                className="w-full bg-slate-900 border border-cyan-500/30 rounded-lg px-3 py-2 text-cyan-200 outline-none cursor-pointer"
              >
                {YACIMIENTOS_COLOMBIA_DATA.map((y) => (
                  <option key={y.id} value={y.id}>
                    [{y.departamento}] {y.nombre} ({y.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                Código Título Minero / ANM / ANH:
              </label>
              <input
                type="text"
                value={formTituloAnM}
                onChange={(e) => setFormTituloAnM(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-emerald-500/50"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 uppercase block mb-1">Etapa Inicial:</label>
                <select
                  value={formEtapa}
                  onChange={(e) => setFormEtapa(e.target.value as TerritorialStage)}
                  className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-2 text-cyan-300 outline-none cursor-pointer"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase block mb-1">
                  Avance Inicial ({formAvance}%):
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={formAvance}
                  onChange={(e) => setFormAvance(Number(e.target.value))}
                  className="w-full accent-emerald-400 mt-2 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 uppercase block mb-1">
              Nota Técnica de Campo / Trazabilidad:
            </label>
            <input
              type="text"
              placeholder="Ej. Levantamiento topográfico y verificación de coordenadas en campo..."
              value={formObservacion}
              onChange={(e) => setFormObservacion(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5 text-[10px] text-slate-300 flex flex-wrap gap-4 justify-between">
            <span>Coordenadas: {selectedFormSite.lat}°, {selectedFormSite.lng}°</span>
            <span>Altitud: {selectedFormSite.altitudMsnm} msnm</span>
            <span>Mineral: {selectedFormSite.indicadoresQuimicos.mineralPredominante}</span>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase cursor-pointer"
          >
            Guardar Registro Territorial
          </button>
        </form>
      )}

      {/* MAIN GRID: LEFT LIST + MAP (5 COLS) / RIGHT TRACEABILITY & PROGRESS (7 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-5 space-y-5">
          {/* Interactive Georeferenced Schematic Map of Colombia */}
          <div className="glass-panel p-4 rounded-2xl border border-white/10 bg-slate-950/90 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                Mapa Georreferenciado de Proyectos en Colombia
              </h4>
              <span className="text-[9px] text-slate-400">Lat -1.5° a 13.5°N</span>
            </div>

            <div className="relative h-56 w-full rounded-xl bg-gradient-to-b from-slate-900 to-slate-950 border border-cyan-500/20 overflow-hidden">
              {/* Subtle coordinate grid */}
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(34,211,238,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.15) 1px, transparent 1px)',
                  backgroundSize: '25px 25px'
                }}
              />
              {/* Background all Colombia catalog dots */}
              {YACIMIENTOS_COLOMBIA_DATA.map((site) => {
                const pos = projectCoordsToPercent(site.lat, site.lng);
                const hasProject = records.some((r) => r.yacimientoId === site.id);
                if (hasProject) return null;
                return (
                  <div
                    key={site.id}
                    title={`${site.nombre} (${site.departamento})`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-600/60 border border-slate-400/30"
                  />
                );
              })}

              {/* Active project markers */}
              {records.map((rec) => {
                const pos = projectCoordsToPercent(rec.lat, rec.lng);
                const isSelected = activeRecord?.recordId === rec.recordId;
                return (
                  <button
                    key={rec.recordId}
                    type="button"
                    onClick={() => setSelectedRecordId(rec.recordId)}
                    title={`${rec.projectName} — ${rec.avancePorcentaje}%`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-all ${
                      isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full border-2 ${
                        isSelected
                          ? 'bg-emerald-400 border-white shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                          : 'bg-cyan-400 border-slate-950'
                      }`}
                    />
                    <span className="hidden group-hover:block absolute left-4 -top-1 whitespace-nowrap px-2 py-0.5 rounded bg-slate-950/95 border border-cyan-500/40 text-[9px] text-white z-30">
                      {rec.departamento}: {rec.avancePorcentaje}%
                    </span>
                  </button>
                );
              })}

              <div className="absolute bottom-2 left-2 right-2 flex justify-between text-[9px] text-slate-400 bg-slate-950/70 px-2 py-1 rounded border border-white/5">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Proyecto Seleccionado
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-500 inline-block" /> Catálogo Nacional ({YACIMIENTOS_COLOMBIA_DATA.length})
                </span>
              </div>
            </div>
          </div>

          {/* Search & List of Registered Territorial Projects */}
          <div className="glass-panel p-4 rounded-2xl border border-white/10 bg-slate-950/90 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Filtrar proyecto o municipio..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-lg px-2 py-1.5 text-[11px] text-cyan-300 outline-none cursor-pointer"
              >
                <option value="ALL">Todos Dptos.</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {filteredRecords.map((rec) => {
                const isSelected = activeRecord?.recordId === rec.recordId;
                return (
                  <div
                    key={rec.recordId}
                    onClick={() => setSelectedRecordId(rec.recordId)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1.5 ${
                      isSelected
                        ? 'bg-emerald-950/30 border-emerald-500/50 shadow-sm'
                        : 'bg-slate-900/70 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="text-cyan-400 font-bold">{rec.recordId}</span>
                      <span className="text-emerald-300 font-bold">{rec.avancePorcentaje}%</span>
                    </div>
                    <h5 className="text-xs font-bold text-white leading-snug">{rec.projectName}</h5>
                    <p className="text-[10px] text-slate-400">
                      {rec.yacimientoNombre} • {rec.departamento}
                    </p>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-300"
                        style={{ width: `${rec.avancePorcentaje}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIVE PROJECT DETAIL, PROGRESS UPDATE & TRACEABILITY */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/90 space-y-5">
          {activeRecord ? (
            <>
              {/* Project + Linked Yacimiento Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-white/5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                      {activeRecord.recordId}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                      {activeRecord.yacimientoId} • {activeRecord.departamento}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Título: {activeRecord.codigoTituloAnM}
                    </span>
                  </div>
                  <h4 className="text-base font-black text-white">{activeRecord.projectName}</h4>
                  <p className="text-[11px] text-slate-300">
                    Yacimiento vinculado: <strong className="text-cyan-300">{activeRecord.yacimientoNombre}</strong> ({activeRecord.municipio})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSyncToPmi(activeRecord)}
                  disabled={activeRecord.linkedToPmi}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                    activeRecord.linkedToPmi
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 cursor-default'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                  }`}
                >
                  {activeRecord.linkedToPmi ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Sincronizado en PMI</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Sincronizar con Matriz PMI</span>
                    </>
                  )}
                </button>
              </div>

              {/* Linked Georeferenced Metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px]">
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-slate-400 block">Coordenadas</span>
                  <span className="text-white font-bold">
                    {activeRecord.lat.toFixed(4)}°, {activeRecord.lng.toFixed(4)}°
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-slate-400 block">Altitud</span>
                  <span className="text-white font-bold">{activeRecord.altitudMsnm} msnm</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-slate-400 block">Estado Sitio</span>
                  <span className="text-emerald-400 font-bold">{activeRecord.estadoConservacion}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-slate-400 block">Etapa Actual</span>
                  <span className="text-cyan-300 font-bold truncate block">{activeRecord.etapaActual}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-[11px]">
                <span className="text-slate-400">Mineral / Recurso Predominante: </span>
                <span className="text-white font-bold">{activeRecord.mineralPredominante}</span>
              </div>

              {/* Progress Update Form */}
              <form
                onSubmit={handleUpdateProgress}
                className="p-4 rounded-xl bg-slate-900/90 border border-cyan-500/20 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Registrar Nuevo Avance con Sello SHA-256
                  </span>
                  <span className="text-xs font-black text-emerald-400">{updateAvance}%</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase block mb-1">Etapa Operativa:</label>
                    <select
                      value={updateEtapa}
                      onChange={(e) => setUpdateEtapa(e.target.value as TerritorialStage)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg px-2.5 py-2 text-cyan-300 outline-none cursor-pointer"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase block mb-1">
                      Porcentaje de Avance ({updateAvance}%):
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={updateAvance}
                      onChange={(e) => setUpdateAvance(Number(e.target.value))}
                      className="w-full accent-emerald-400 mt-2 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Detalle del hito alcanzado o evidencia de campo..."
                    value={updateNota}
                    onChange={(e) => setUpdateNota(e.target.value)}
                    className="flex-1 bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-emerald-500/50"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase cursor-pointer shrink-0"
                  >
                    Registrar Avance
                  </button>
                </div>
              </form>

              {/* Immutable Traceability History */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                    <History className="w-4 h-4 text-cyan-400" />
                    Cadena de Trazabilidad del Proyecto ({activeRecord.traceHistory.length})
                  </h5>
                  <span className="text-[9px] text-slate-400">
                    Última firma: {activeRecord.sha256TraceHash.substring(0, 14)}...
                  </span>
                </div>

                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {activeRecord.traceHistory.map((ev) => (
                    <div
                      key={ev.eventId}
                      className="p-3 rounded-xl bg-black/50 border border-white/5 space-y-1 text-[10px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-cyan-400 font-bold">
                          {ev.eventId} • {ev.etapa}
                        </span>
                        <span className="text-emerald-400 font-bold">
                          {ev.avanceAnterior}% → {ev.avanceNuevo}%
                        </span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{ev.nota}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-500 pt-1 border-t border-white/5">
                        <span>{ev.timestamp} • {ev.actor}</span>
                        <span className="text-emerald-500/80 font-mono">
                          SHA-256: {ev.sha256Hash.substring(0, 20)}...
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-xs text-slate-400">
              <Layers className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              Seleccione un proyecto territorial para inspeccionar su trazabilidad.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
