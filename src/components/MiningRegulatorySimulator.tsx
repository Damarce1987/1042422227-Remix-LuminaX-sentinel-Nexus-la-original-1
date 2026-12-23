import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  FileCheck2,
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Download,
  PlusCircle,
  RefreshCw,
  MapPin,
  FlaskConical,
  Scale,
  BookOpen,
  Search
} from 'lucide-react';
import { YACIMIENTOS_COLOMBIA_DATA, YacimientoColombia } from '../data/colombiaYacimientos';

export interface AstmCriterionResult {
  code: 'ASTM D287' | 'ASTM D4294' | 'ASTM D445' | 'QA/QC ANM-RUCOM';
  name: string;
  measuredValue: string;
  thresholdLabel: string;
  status: 'CONFORME' | 'OBSERVACIÓN' | 'NO CONFORME';
  scoreOutOf5: number;
  weightPercent: number;
  technicalNote: string;
}

export interface RegulatoryAuditRecord {
  auditId: string;
  timestamp: string;
  auditorEmail: string;
  yacimientoId: string;
  yacimientoNombre: string;
  departamento: string;
  tituloMinero: string;
  loteMuestra: string;
  apiGravity: number;
  sulfurPercent: number;
  viscosityCst: number;
  qaQcChainVerified: boolean;
  zeroFootprintPurge: boolean;
  finalGrade: number; // Escala universitaria 0.0 - 5.0
  verdict: 'APROBADO' | 'CON OBSERVACIONES' | 'NO CONFORME';
  criteria: AstmCriterionResult[];
  sha256Seal: string;
  linkedToTasks?: boolean;
}

interface MiningRegulatorySimulatorProps {
  userEmail: string;
  onCreateProjectTask: (task: {
    title: string;
    phase: string;
    priority: 'Alta' | 'Media' | 'Baja';
    status: 'Completado' | 'En Proceso' | 'Pendiente';
    progress: number;
  }) => void;
  onAuditCompleted?: (record: RegulatoryAuditRecord) => void;
}

async function computeSha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hex string if subtle crypto is unavailable
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(64, '0');
}

export const MiningRegulatorySimulator: React.FC<MiningRegulatorySimulatorProps> = ({
  userEmail,
  onCreateProjectTask,
  onAuditCompleted
}) => {
  // Prioritize mining & energetic sites first, keeping all Colombian sites accessible
  const sortedSites = useMemo(() => {
    const priorityOrder: Record<YacimientoColombia['categoria'], number> = {
      energetico: 1,
      metalico: 2,
      mineral_gemas: 3,
      craton_precambrico: 4,
      paleontologico: 5
    };
    return [...YACIMIENTOS_COLOMBIA_DATA].sort(
      (a, b) => priorityOrder[a.categoria] - priorityOrder[b.categoria]
    );
  }, []);

  const [selectedSiteId, setSelectedSiteId] = useState<string>(sortedSites[0].id);
  const [tituloMinero, setTituloMinero] = useState<string>('ANM-COL-TM-2026-0418');
  const [loteMuestra, setLoteMuestra] = useState<string>('LOTE-LAB-17750862');
  const [apiGravity, setApiGravity] = useState<number>(32.4);
  const [sulfurPercent, setSulfurPercent] = useState<number>(0.08);
  const [viscosityCst, setViscosityCst] = useState<number>(4.2);
  const [qaQcChainVerified, setQaQcChainVerified] = useState<boolean>(true);
  const [zeroFootprintPurge, setZeroFootprintPurge] = useState<boolean>(true);

  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [activeAudit, setActiveAudit] = useState<RegulatoryAuditRecord | null>(null);
  const [auditHistory, setAuditHistory] = useState<RegulatoryAuditRecord[]>([]);
  const [taskLinkedMessage, setTaskLinkedMessage] = useState<string | null>(null);

  const selectedSite = useMemo(
    () => sortedSites.find((s) => s.id === selectedSiteId) || sortedSites[0],
    [selectedSiteId, sortedSites]
  );

  const applyPreset = (preset: 'conforme' | 'observacion' | 'no_conforme') => {
    if (preset === 'conforme') {
      setLoteMuestra('LOTE-SYNC-17750862');
      setApiGravity(32.4);
      setSulfurPercent(0.08);
      setViscosityCst(4.2);
      setQaQcChainVerified(true);
      setZeroFootprintPurge(true);
    } else if (preset === 'observacion') {
      setLoteMuestra('LOTE-LIM-2026-09B');
      setApiGravity(22.5);
      setSulfurPercent(0.46);
      setViscosityCst(13.8);
      setQaQcChainVerified(true);
      setZeroFootprintPurge(false);
    } else {
      setLoteMuestra('LOTE-CRUDO-RAW-03');
      setApiGravity(13.2);
      setSulfurPercent(2.35);
      setViscosityCst(42.5);
      setQaQcChainVerified(false);
      setZeroFootprintPurge(false);
    }
  };

  const evaluateAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSimulating) return;
    setIsSimulating(true);
    setTaskLinkedMessage(null);

    await new Promise((resolve) => setTimeout(resolve, 650));

    // 1. ASTM D287: Gravedad API / Densidad (Target >= 25.0 °API; >= 20.0 observación; < 20.0 no conforme)
    let d287Status: AstmCriterionResult['status'] = 'CONFORME';
    let d287Score = 5.0;
    let d287Note = 'Gravedad API en rango óptimo de crudo liviano/acondicionado y densidad técnica validada.';
    if (apiGravity < 20.0) {
      d287Status = 'NO CONFORME';
      d287Score = Math.max(1.0, Number((apiGravity / 6).toFixed(1)));
      d287Note = 'Densidad pesada (< 20° API). Requiere proceso de craqueo o mejoramiento catalítico previo a despacho.';
    } else if (apiGravity < 25.0) {
      d287Status = 'OBSERVACIÓN';
      d287Score = 3.6;
      d287Note = 'Rango intermedio (20–24.9° API). Cumple mínimo de transporte pero con penalización de spread.';
    }

    // 2. ASTM D4294: Azufre total XRF (Target <= 0.10% óptimo; <= 0.50% límite IMO; > 0.50% no conforme)
    let d4294Status: AstmCriterionResult['status'] = 'CONFORME';
    let d4294Score = 5.0;
    let d4294Note = 'Contenido de azufre ultra-bajo (<= 0.10% m/m). Cumple especificación ambiental estricta y sin toxicidad residual.';
    if (sulfurPercent > 0.5) {
      d4294Status = 'NO CONFORME';
      d4294Score = Math.max(0.5, Number((3.0 - sulfurPercent).toFixed(1)));
      d4294Note = 'Excede límite máximo permitido de azufre (> 0.50% m/m). Riesgo corrosivo en ductos y rechazo regulatorio.';
    } else if (sulfurPercent > 0.1) {
      d4294Status = 'OBSERVACIÓN';
      d4294Score = 3.8;
      d4294Note = 'Dentro del tope regulatorio (0.11%–0.50%), aunque superior al estándar óptimo de desulfuración profunda.';
    }

    // 3. ASTM D445: Viscosidad Cinemática (Target <= 10.0 cSt óptimo; <= 15.0 cSt aceptable; > 15.0 cSt no conforme)
    let d445Status: AstmCriterionResult['status'] = 'CONFORME';
    let d445Score = 5.0;
    let d445Note = 'Fluidez óptima (<= 10.0 cSt a 40°C). Garantiza bombeo continuo sin requerimiento de nafta diluyente.';
    if (viscosityCst > 15.0) {
      d445Status = 'NO CONFORME';
      d445Score = Math.max(1.0, Number((3.2 - viscosityCst / 25).toFixed(1)));
      d445Note = 'Viscosidad cinemática elevada (> 15.0 cSt). Fricción excesiva en línea de flujo; requiere dilución o tratamiento.';
    } else if (viscosityCst > 10.0) {
      d445Status = 'OBSERVACIÓN';
      d445Score = 3.7;
      d445Note = 'Viscosidad en margen límite (10.1–15.0 cSt). Monitorear caída de presión en manifold.';
    }

    // 4. QA/QC & Trazabilidad Minera ANM / Zero-Footprint
    let qaqcStatus: AstmCriterionResult['status'] = 'CONFORME';
    let qaqcScore = 5.0;
    let qaqcNote = 'Cadena de custodia QA/QC documentada, título minero vigente y purga de memoria volátil verificada.';
    if (!qaQcChainVerified && !zeroFootprintPurge) {
      qaqcStatus = 'NO CONFORME';
      qaqcScore = 1.5;
      qaqcNote = 'Falta validación de cadena de custodia de laboratorio y protocolo de purga de trazas.';
    } else if (!qaQcChainVerified || !zeroFootprintPurge) {
      qaqcStatus = 'OBSERVACIÓN';
      qaqcScore = 3.4;
      qaqcNote = !qaQcChainVerified
        ? 'Falta firma de cadena de custodia QA/QC del laboratorio.'
        : 'Protocolo Zero-Footprint pendiente de verificación de purga.';
    }

    const criteria: AstmCriterionResult[] = [
      {
        code: 'ASTM D287',
        name: 'Gravedad API / Densidad Relativa',
        measuredValue: `${apiGravity.toFixed(1)} °API`,
        thresholdLabel: '>= 25.0 °API (Mín. 20.0)',
        status: d287Status,
        scoreOutOf5: d287Score,
        weightPercent: 30,
        technicalNote: d287Note
      },
      {
        code: 'ASTM D4294',
        name: 'Azufre Total por Fluorescencia XRF',
        measuredValue: `${sulfurPercent.toFixed(2)} % m/m`,
        thresholdLabel: '<= 0.50 % m/m (Óptimo <= 0.10%)',
        status: d4294Status,
        scoreOutOf5: d4294Score,
        weightPercent: 30,
        technicalNote: d4294Note
      },
      {
        code: 'ASTM D445',
        name: 'Viscosidad Cinemática (40 °C)',
        measuredValue: `${viscosityCst.toFixed(1)} cSt`,
        thresholdLabel: '<= 15.0 cSt (Óptimo <= 10.0)',
        status: d445Status,
        scoreOutOf5: d445Score,
        weightPercent: 25,
        technicalNote: d445Note
      },
      {
        code: 'QA/QC ANM-RUCOM',
        name: 'Registro Minero & Custodia Documental',
        measuredValue: qaQcChainVerified && zeroFootprintPurge ? '100% Verificado' : 'Incompleto',
        thresholdLabel: 'Título ANM + QA/QC + Purga',
        status: qaqcStatus,
        scoreOutOf5: qaqcScore,
        weightPercent: 15,
        technicalNote: qaqcNote
      }
    ];

    const weightedGrade = Number(
      criteria
        .reduce((acc, c) => acc + c.scoreOutOf5 * (c.weightPercent / 100), 0)
        .toFixed(2)
    );

    const hasCriticalFailure = criteria.some((c) => c.status === 'NO CONFORME');
    const hasObservation = criteria.some((c) => c.status === 'OBSERVACIÓN');

    const verdict: RegulatoryAuditRecord['verdict'] = hasCriticalFailure || weightedGrade < 3.0
      ? 'NO CONFORME'
      : hasObservation || weightedGrade < 4.5
      ? 'CON OBSERVACIONES'
      : 'APROBADO';

    const auditId = `AUD-ASTM-${new Date().getFullYear()}-${String(auditHistory.length + 1).padStart(3, '0')}`;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const rawPayload = `${auditId}|${selectedSite.id}|${tituloMinero}|${loteMuestra}|${apiGravity}|${sulfurPercent}|${viscosityCst}|${weightedGrade}|${timestamp}`;
    const sha256Seal = await computeSha256Hex(rawPayload);

    const record: RegulatoryAuditRecord = {
      auditId,
      timestamp,
      auditorEmail: userEmail,
      yacimientoId: selectedSite.id,
      yacimientoNombre: selectedSite.nombre,
      departamento: selectedSite.departamento,
      tituloMinero: tituloMinero.trim() || 'SIN-TITULO',
      loteMuestra: loteMuestra.trim() || 'LOTE-SIN-ID',
      apiGravity,
      sulfurPercent,
      viscosityCst,
      qaQcChainVerified,
      zeroFootprintPurge,
      finalGrade: weightedGrade,
      verdict,
      criteria,
      sha256Seal,
      linkedToTasks: false
    };

    setActiveAudit(record);
    setAuditHistory((prev) => [record, ...prev]);
    setIsSimulating(false);
    if (onAuditCompleted) onAuditCompleted(record);
  };

  const handleLinkToProjectTasks = (record: RegulatoryAuditRecord) => {
    const failedNorms = record.criteria
      .filter((c) => c.status !== 'CONFORME')
      .map((c) => c.code)
      .join(', ');

    const isApproved = record.verdict === 'APROBADO';
    onCreateProjectTask({
      title: isApproved
        ? `Acta de Conformidad ASTM (${record.auditId}) - ${record.yacimientoNombre}`
        : `Plan de Acción Correctiva [${failedNorms}] (${record.auditId}) - ${record.yacimientoNombre}`,
      phase: isApproved ? 'Fase 4: Trazabilidad Científica' : 'Fase 5: Producción & Comercial',
      priority: isApproved ? 'Media' : 'Alta',
      status: isApproved ? 'Completado' : 'Pendiente',
      progress: isApproved ? 100 : 15
    });

    setAuditHistory((prev) =>
      prev.map((r) => (r.auditId === record.auditId ? { ...r, linkedToTasks: true } : r))
    );
    if (activeAudit?.auditId === record.auditId) {
      setActiveAudit({ ...record, linkedToTasks: true });
    }
    setTaskLinkedMessage(
      `✓ Hallazgo ${record.auditId} registrado en la Matriz de Entregables del Proyecto.`
    );
    setTimeout(() => setTaskLinkedMessage(null), 4500);
  };

  const handleExportAuditJson = (record: RegulatoryAuditRecord) => {
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.auditId}-${record.yacimientoId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 font-mono">
      {/* SIMULATOR HEADER & ACADEMIC RUBRIC SUMMARY */}
      <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/20 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5" />
                SIMULADOR REGULATORIO MINERO (COLOMBIA)
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                RÚBRICA AUDITORÍA UNIVERSITARIA (0.0 – 5.0)
              </span>
            </div>
            <h3 className="text-lg font-black text-white">
              Validación de Cumplimiento Normativo ASTM & Registro ANM/RUCOM
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5 max-w-3xl leading-relaxed">
              Evalúa muestras de yacimientos colombianos frente a las normas técnicas integradas en la plataforma (<strong className="text-cyan-300">ASTM D287</strong>, <strong className="text-cyan-300">ASTM D4294</strong> y <strong className="text-cyan-300">ASTM D445</strong>) bajo criterios académicos ponderados y trazabilidad SHA-256.
            </p>
          </div>

          {/* Preset Quick Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-400 uppercase mr-1">Casos de Prueba:</span>
            <button
              type="button"
              onClick={() => applyPreset('conforme')}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-all cursor-pointer"
            >
              Muestra Conforme
            </button>
            <button
              type="button"
              onClick={() => applyPreset('observacion')}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-all cursor-pointer"
            >
              En Límite
            </button>
            <button
              type="button"
              onClick={() => applyPreset('no_conforme')}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 transition-all cursor-pointer"
            >
              No Conforme
            </button>
          </div>
        </div>
      </div>

      {/* MAIN SIMULATOR GRID: INPUT FORM (5 COLS) + AUDIT RESULT (7 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: REGULATORY SUBMISSION FORM */}
        <form
          onSubmit={evaluateAudit}
          className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/90 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <FlaskConical className="w-4 h-4 text-cyan-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              1. Parámetros de Registro y Ensayo ASTM
            </h4>
          </div>

          {/* Colombian Deposit Selector */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
              <MapPin className="w-3 h-3 text-emerald-400" />
              Yacimiento / Frente en Colombia:
            </label>
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="w-full bg-slate-900 border border-cyan-500/30 rounded-lg px-3 py-2 text-xs text-cyan-200 outline-none cursor-pointer"
            >
              {sortedSites.map((site) => (
                <option key={site.id} value={site.id}>
                  [{site.departamento}] {site.nombre}
                </option>
              ))}
            </select>
            <p className="text-[9px] text-slate-500 leading-relaxed">
              Mineral predominante: <span className="text-slate-300">{selectedSite.indicadoresQuimicos.mineralPredominante}</span> • Estado: <span className="text-emerald-400">{selectedSite.estadoConservacion}</span>
            </p>
          </div>

          {/* Mining Title & Sample Batch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                Código Título Minero / ANM:
              </label>
              <input
                type="text"
                value={tituloMinero}
                onChange={(e) => setTituloMinero(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-500/50"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                ID Lote / Certificado Lab:
              </label>
              <input
                type="text"
                value={loteMuestra}
                onChange={(e) => setLoteMuestra(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-500/50"
                required
              />
            </div>
          </div>

          {/* ASTM D287 Slider */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5 space-y-1.5">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-200 font-bold">ASTM D287 (Gravedad API)</span>
              <span className={`font-bold ${apiGravity >= 25 ? 'text-emerald-400' : apiGravity >= 20 ? 'text-amber-400' : 'text-red-400'}`}>
                {apiGravity.toFixed(1)} °API
              </span>
            </div>
            <input
              type="range"
              min={8.0}
              max={45.0}
              step={0.1}
              value={apiGravity}
              onChange={(e) => setApiGravity(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-500">
              <span>Pesado (8° API)</span>
              <span>Umbral: &gt;= 25.0 °API</span>
              <span>Liviano (45° API)</span>
            </div>
          </div>

          {/* ASTM D4294 Slider */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5 space-y-1.5">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-200 font-bold">ASTM D4294 (Azufre Total XRF)</span>
              <span className={`font-bold ${sulfurPercent <= 0.1 ? 'text-emerald-400' : sulfurPercent <= 0.5 ? 'text-amber-400' : 'text-red-400'}`}>
                {sulfurPercent.toFixed(2)} % m/m
              </span>
            </div>
            <input
              type="range"
              min={0.0}
              max={3.0}
              step={0.01}
              value={sulfurPercent}
              onChange={(e) => setSulfurPercent(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-500">
              <span>0.00% (Puro)</span>
              <span>Tope Legal: &lt;= 0.50%</span>
              <span>3.00% (Agrio)</span>
            </div>
          </div>

          {/* ASTM D445 Slider */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5 space-y-1.5">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-200 font-bold">ASTM D445 (Viscosidad Cinemática)</span>
              <span className={`font-bold ${viscosityCst <= 10 ? 'text-emerald-400' : viscosityCst <= 15 ? 'text-amber-400' : 'text-red-400'}`}>
                {viscosityCst.toFixed(1)} cSt
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={60.0}
              step={0.1}
              value={viscosityCst}
              onChange={(e) => setViscosityCst(parseFloat(e.target.value))}
              className="w-full accent-indigo-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-500">
              <span>0.4 cSt (Fluido)</span>
              <span>Límite: &lt;= 15.0 cSt</span>
              <span>60.0 cSt (Denso)</span>
            </div>
          </div>

          {/* Checkboxes QA/QC */}
          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2.5 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={qaQcChainVerified}
                onChange={(e) => setQaQcChainVerified(e.target.checked)}
                className="rounded accent-emerald-500"
              />
              <span>Cadena de custodia QA/QC y testigo certificado</span>
            </label>
            <label className="flex items-center gap-2.5 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={zeroFootprintPurge}
                onChange={(e) => setZeroFootprintPurge(e.target.checked)}
                className="rounded accent-emerald-500"
              />
              <span>Protocolo Zero-Footprint (0 Bytes residuales en RAM)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isSimulating}
            className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            {isSimulating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Ejecutando Auditoría Normativa...</span>
              </>
            ) : (
              <>
                <ClipboardCheck className="w-4 h-4" />
                <span>Ejecutar Auditoría Regulatoria ASTM</span>
              </>
            )}
          </button>
        </form>

        {/* RIGHT: UNIVERSITY AUDIT RUBRIC & VERDICT */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/90 flex flex-col justify-between space-y-4">
          {!activeAudit ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white uppercase">
                Listo para Simulación de Auditoría Universitaria
              </h4>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                Seleccione un yacimiento colombiano, ajuste los parámetros de laboratorio ASTM D287, D4294 y D445 (o use un caso de prueba rápido) y presione <strong className="text-cyan-300">"Ejecutar Auditoría Regulatoria ASTM"</strong> para generar el dictamen ponderado.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Verdict Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">
                    Dictamen de Auditoría • {activeAudit.auditId}
                  </span>
                  <h4 className="text-sm font-black text-white mt-0.5">
                    {activeAudit.yacimientoNombre} ({activeAudit.departamento})
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    Título: {activeAudit.tituloMinero} • Lote: {activeAudit.loteMuestra}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[9px] text-slate-400 uppercase block">Nota Rúbrica</span>
                    <span className={`text-xl font-black ${
                      activeAudit.finalGrade >= 4.5
                        ? 'text-emerald-400'
                        : activeAudit.finalGrade >= 3.0
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }`}>
                      {activeAudit.finalGrade.toFixed(2)} / 5.00
                    </span>
                  </div>

                  <span className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase border flex items-center gap-1.5 ${
                    activeAudit.verdict === 'APROBADO'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : activeAudit.verdict === 'CON OBSERVACIONES'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      : 'bg-red-500/15 text-red-300 border-red-500/30'
                  }`}>
                    {activeAudit.verdict === 'APROBADO' ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : activeAudit.verdict === 'CON OBSERVACIONES' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <ShieldAlert className="w-4 h-4" />
                    )}
                    {activeAudit.verdict}
                  </span>
                </div>
              </div>

              {/* Criteria Breakdown Cards */}
              <div className="space-y-2.5">
                {activeAudit.criteria.map((c) => (
                  <div
                    key={c.code}
                    className="p-3 rounded-xl bg-slate-900/80 border border-white/5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {c.status === 'CONFORME' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : c.status === 'OBSERVACIÓN' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                        <span className="text-xs font-bold text-white">{c.code}</span>
                        <span className="text-[11px] text-slate-400">• {c.name}</span>
                      </div>

                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="text-slate-400">Peso: {c.weightPercent}%</span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold">
                          {c.measuredValue}
                        </span>
                        <span className={`font-bold ${
                          c.status === 'CONFORME'
                            ? 'text-emerald-400'
                            : c.status === 'OBSERVACIÓN'
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}>
                          {c.scoreOutOf5.toFixed(1)}/5.0
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] pl-6">
                      <span className="text-slate-400">{c.technicalNote}</span>
                      <span className="text-slate-500 shrink-0">Criterio: {c.thresholdLabel}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cryptographic Seal & Integration Actions */}
              <div className="p-3 rounded-xl bg-black/60 border border-white/5 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px]">
                  <span className="text-slate-400">Sello SHA-256 del Acta:</span>
                  <span className="text-emerald-400 font-mono break-all">{activeAudit.sha256Seal}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => handleLinkToProjectTasks(activeAudit)}
                    disabled={activeAudit.linkedToTasks}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeAudit.linkedToTasks
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 cursor-default'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>
                      {activeAudit.linkedToTasks
                        ? 'Vinculado a Matriz de Entregables'
                        : 'Vincular Hallazgo a Matriz de Entregables'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportAuditJson(activeAudit)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Acta JSON</span>
                  </button>
                </div>

                {taskLinkedMessage && (
                  <div className="text-[10px] text-emerald-400 font-bold pt-1">
                    {taskLinkedMessage}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AUDIT HISTORY TABLE */}
      {auditHistory.length > 0 && (
        <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/85 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              Bitácora de Registros Regulatorios Simulados ({auditHistory.length})
            </h4>
            <span className="text-[10px] text-slate-400">
              Auditoría Universitaria • Colombia
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[720px] space-y-2">
              {auditHistory.map((item) => (
                <div
                  key={item.auditId}
                  onClick={() => setActiveAudit(item)}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-4 text-[11px] cursor-pointer transition-all ${
                    activeAudit?.auditId === item.auditId
                      ? 'bg-slate-900 border-cyan-500/40'
                      : 'bg-slate-900/50 border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-cyan-400 font-bold">{item.auditId}</span>
                    <div>
                      <span className="text-white font-bold block">
                        {item.yacimientoNombre} ({item.departamento})
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {item.tituloMinero} • {item.loteMuestra} • {item.timestamp}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right text-[10px] text-slate-300">
                      <span>D287: {item.apiGravity}°</span> • <span>D4294: {item.sulfurPercent}%</span> • <span>D445: {item.viscosityCst} cSt</span>
                    </div>
                    <span className="font-black text-white">
                      {item.finalGrade.toFixed(2)}/5.0
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      item.verdict === 'APROBADO'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : item.verdict === 'CON OBSERVACIONES'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-red-500/15 text-red-300 border border-red-500/30'
                    }`}>
                      {item.verdict}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
