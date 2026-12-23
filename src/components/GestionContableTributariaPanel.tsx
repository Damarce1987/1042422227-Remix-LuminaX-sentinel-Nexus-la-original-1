import React, { useState, useEffect, useMemo } from 'react';
import {
  FileSpreadsheet,
  Calculator,
  FolderOpen,
  Download,
  ExternalLink,
  Plus,
  PlusCircle,
  RefreshCw,
  Search,
  FileText,
  Landmark
} from 'lucide-react';

export interface LedgerEntry {
  id: string;
  bloque: string;
  fechaHora: string;
  contratoCda: string;
  cliente: string;
  operacion: string;
  nivelConfidencialidad: string;
  debitoUsd: number;
  creditoUsd: number;
  balanceUsd: number;
  merkleProof: string;
  firmaAgente: string;
  estado: string;
}

export interface DianOperationItem {
  id: string;
  fecha: string;
  par: string;
  tipo: 'COMPRA' | 'VENTA' | 'SERVICIO_CIIU_0910';
  cantidad: number;
  precioUsd: number;
  soporteDian: string;
}

interface WorkspaceDocument {
  id: string;
  title: string;
  category: 'Tributario & Contable' | 'Técnico & Minero' | 'Gestión & Arquitectura';
  format: 'PDF' | 'CSV' | 'JSON';
  filename: string;
  summary: string;
}

const WORKSPACE_DOCUMENTS: WorkspaceDocument[] = [
  {
    id: 'DOC-01',
    title: 'Libro Mayor Operativo (Contratos CDA)',
    category: 'Tributario & Contable',
    format: 'CSV',
    filename: 'Libro_Mayor_Lumina_RWA_CDA_2026-11-09_d5b4af8a.csv',
    summary: 'Registro tabular de débitos, créditos, balances y pruebas Merkle.'
  },
  {
    id: 'DOC-02',
    title: 'Reporte Contable y Tributario DIAN (DvP)',
    category: 'Tributario & Contable',
    format: 'PDF',
    filename: 'Lumina_DEX_DIAN_Contabilidad_1794535294093_b46014c3.pdf',
    summary: 'Trazabilidad de operaciones con soporte para Formularios 210, 160 y 300.'
  },
  {
    id: 'DOC-03',
    title: 'Plantilla Pre-Declaración Formulario 210 (DIAN)',
    category: 'Tributario & Contable',
    format: 'PDF',
    filename: 'PreDeclaracion_Formulario_210_DIAN_2026_1794537253348_0b436a1c.pdf',
    summary: 'Hoja de trabajo informativa para revisión con Contador Público.'
  },
  {
    id: 'DOC-04',
    title: 'Reporte de Cumplimiento Fiscal IRS 1120-RAD',
    category: 'Tributario & Contable',
    format: 'PDF',
    filename: 'Reporte_de_Cumplimiento_Fiscal_Formulario_1120-RAD_86a8fc32__4__86a8fc32.pdf',
    summary: 'Reconciliación cambiaria (IRC Sec. 988) y ajustes Schedule M-1.'
  },
  {
    id: 'DOC-05',
    title: 'Declaración de Modelo Unipersonal (Ley 1258 / DIAN)',
    category: 'Tributario & Contable',
    format: 'PDF',
    filename: 'Declaracion_Modelo_Unipersonal_JhoanaCabana__3__197408e9.pdf',
    summary: 'Marco operativo como Persona Natural Comerciante / Empresa Unipersonal.'
  },
  {
    id: 'DOC-06',
    title: 'Auditoría Cambiaria Jurisdiccional',
    category: 'Tributario & Contable',
    format: 'PDF',
    filename: 'Luminax_Auditoria_Cambiaria_Jurisdiccional_1042422227_1794543305696_8647316d.pdf',
    summary: 'Matriz de requisitos cambiarios (BanRep DCIN-83, IRS, HMRC, RAEE).'
  },
  {
    id: 'DOC-07',
    title: 'Dossier Técnico Ecopetrol (CIIU 0910)',
    category: 'Técnico & Minero',
    format: 'PDF',
    filename: 'Dossier_Ecopetrol_Sintonia_Petrolera_1794280850276_2a153e7f.pdf',
    summary: 'Especificación de apoyo a extracción de petróleo/gas y facturación CUFE.'
  },
  {
    id: 'DOC-08',
    title: 'Resumen Técnico NI 43-101 (ALS Global)',
    category: 'Técnico & Minero',
    format: 'PDF',
    filename: 'Reporte_NI_43_101_CERT-ALS-2026-86933_1793937675406_d7e15939.pdf',
    summary: 'Parámetros geométricos y ensayes de Au, Ag, Cu y Pb.'
  },
  {
    id: 'DOC-09',
    title: 'Secuencia de Refinación Digital ASTM (JSON)',
    category: 'Técnico & Minero',
    format: 'JSON',
    filename: 'refinacion_digital_astm_17750862_1794542170644_35fb8c27.json',
    summary: 'Certificaciones ASTM D287, D4294 y D445 y matriz de diagnóstico.'
  },
  {
    id: 'DOC-10',
    title: 'Refinación Digital Zero-Trust (Esquema P&ID)',
    category: 'Técnico & Minero',
    format: 'PDF',
    filename: 'Refinaci_n_Digital_Zero-Trust_1c30cf9b.pdf',
    summary: 'Diagrama técnico de purga Zero-State y equivalencias ASTM.'
  },
  {
    id: 'DOC-11',
    title: 'Informe Ejecutivo y Evaluación de Tesis',
    category: 'Gestión & Arquitectura',
    format: 'PDF',
    filename: 'INFORME_DE_GESTION_PROYECTO_LUMIOFSOL_INFORME_e21aa230.pdf',
    summary: 'Evaluación PMI/Scrum, KPIs de sprint y dictamen de gestión.'
  },
  {
    id: 'DOC-12',
    title: 'Plan de Gestión de Proyectos y Tesis',
    category: 'Gestión & Arquitectura',
    format: 'PDF',
    filename: 'Plan_Gestion_Tesis_JhoanaCabana_1793764495225_7051679b.pdf',
    summary: 'Objetivos SMART, métricas de calidad y distribución de fondos.'
  },
  {
    id: 'DOC-13',
    title: 'Especificación RISC-V Telemetry Controller',
    category: 'Gestión & Arquitectura',
    format: 'PDF',
    filename: 'Luminax_RISC-V_Telemetry_Controller_recipe__2__6734e38f.pdf',
    summary: 'Arquitectura Rust + Tauri, Tokio, RocksDB y modelo Mirror.'
  },
  {
    id: 'DOC-14',
    title: 'Reporte Técnico Maestro — Agent Core',
    category: 'Gestión & Arquitectura',
    format: 'PDF',
    filename: 'Reporte_T_cnico_Maestro_-_Lumina_Institutional_Agent_Core_945a553f.pdf',
    summary: 'Especificación modular MAS, validador determinista y roadmap.'
  }
];

const INITIAL_DIAN_OPS: DianOperationItem[] = [
  {
    id: 'OP-DIAN-01',
    fecha: '2026-11-13 01:59',
    par: 'LUM-AU / USDC',
    tipo: 'COMPRA',
    cantidad: 2.5,
    precioUsd: 2684.5,
    soporteDian: 'Form. 210 (Patrimonio) / Form. 160'
  },
  {
    id: 'OP-DIAN-02',
    fecha: '2026-11-04 09:15',
    par: 'LUM-AU / USDC',
    tipo: 'COMPRA',
    cantidad: 4,
    precioUsd: 2684.5,
    soporteDian: 'Form. 210 (Patrimonio) / Form. 160'
  },
  {
    id: 'OP-DIAN-03',
    fecha: '2026-11-04 10:42',
    par: 'LUM-AG / USDC',
    tipo: 'VENTA',
    cantidad: 250,
    precioUsd: 31.85,
    soporteDian: 'Form. 210 (Renta Líquida) / Form. 300'
  }
];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export const GestionContableTributariaPanel: React.FC<{
  userEmail: string;
  onCreateProjectTask: (task: {
    title: string;
    phase: string;
    priority: 'Alta' | 'Media' | 'Baja';
    status: 'Completado' | 'En Proceso' | 'Pendiente';
    progress: number;
  }) => void;
}> = ({ userEmail, onCreateProjectTask }) => {
  const [subView, setSubView] = useState<'ledger' | 'tributario' | 'repositorio'>('ledger');

  // State 1: CSV Ledger
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [ledgerLoading, setLedgerLoading] = useState<boolean>(true);
  const [ledgerSearch, setLedgerSearch] = useState<string>('');
  const [newEntryClient, setNewEntryClient] = useState<string>('');
  const [newEntryOp, setNewEntryOp] = useState<string>('EMISION_CDA');
  const [newEntryCredit, setNewEntryCredit] = useState<string>('15000');

  // State 2: DIAN / IRS Reconciliation Worksheet
  const [taxTab, setTaxTab] = useState<'dian' | 'irs'>('dian');
  const [trmCop, setTrmCop] = useState<number>(4385.5);
  const [dianOps] = useState<DianOperationItem[]>(INITIAL_DIAN_OPS);

  // IRS 1120-RAD adjustable values
  const [grossReceiptsUsd, setGrossReceiptsUsd] = useState<number>(1250000);
  const [realizedFxGainUsd, setRealizedFxGainUsd] = useState<number>(12850.4);
  const [unrealizedM1Usd, setUnrealizedM1Usd] = useState<number>(42150);
  const [excludeUnrealizedM1, setExcludeUnrealizedM1] = useState<boolean>(true);
  const [taskCreatedMsg, setTaskCreatedMsg] = useState<string | null>(null);

  // State 3: Document Repository Filter
  const [docCategory, setDocCategory] = useState<string>('ALL');
  const [docSearch, setDocSearch] = useState<string>('');

  const loadCsvLedger = async () => {
    setLedgerLoading(true);
    try {
      const res = await fetch('/assets/aistudio/Libro_Mayor_Lumina_RWA_CDA_2026-11-09_d5b4af8a.csv');
      if (!res.ok) throw new Error('CSV fetch error');
      const text = await res.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      const parsed: LedgerEntry[] = lines.slice(1).map((line) => {
        const cols = parseCsvLine(line);
        return {
          id: cols[0] || '',
          bloque: cols[1] || '',
          fechaHora: cols[2] || '',
          contratoCda: cols[3] || '',
          cliente: cols[4] || '',
          operacion: cols[5] || '',
          nivelConfidencialidad: cols[6] || '',
          debitoUsd: Number(cols[7] || 0),
          creditoUsd: Number(cols[8] || 0),
          balanceUsd: Number(cols[9] || 0),
          merkleProof: cols[10] || '',
          firmaAgente: cols[11] || '',
          estado: cols[12] || ''
        };
      });
      setLedgerEntries(parsed);
    } catch {
      // Fallback initial entries matching the attached CSV structure
      setLedgerEntries([
        {
          id: 'LED-2026-001',
          bloque: '19842001',
          fechaHora: '2026-02-01 09:14:22',
          contratoCda: 'CDA-2026-001',
          cliente: 'MexTech Industrial Automation S.A.',
          operacion: 'EMISION_CDA',
          nivelConfidencialidad: 'MILITAR_ZKP',
          debitoUsd: 0,
          creditoUsd: 420000,
          balanceUsd: 420000,
          merkleProof: '0x71a9...88bf',
          firmaAgente: 'Isabella (Legal Tech)',
          estado: 'AUDITADO_INMUTABLE'
        }
      ]);
    } finally {
      setLedgerLoading(false);
    }
  };

  useEffect(() => {
    loadCsvLedger();
  }, []);

  const filteredLedger = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    if (!q) return ledgerEntries;
    return ledgerEntries.filter(
      (e) =>
        e.id.toLowerCase().includes(q) ||
        e.cliente.toLowerCase().includes(q) ||
        e.contratoCda.toLowerCase().includes(q) ||
        e.operacion.toLowerCase().includes(q)
    );
  }, [ledgerEntries, ledgerSearch]);

  const ledgerTotals = useMemo(() => {
    const totalDebito = ledgerEntries.reduce((acc, e) => acc + e.debitoUsd, 0);
    const totalCredito = ledgerEntries.reduce((acc, e) => acc + e.creditoUsd, 0);
    const latestBalance = ledgerEntries.length > 0 ? ledgerEntries[ledgerEntries.length - 1].balanceUsd : 0;
    return { totalDebito, totalCredito, latestBalance };
  }, [ledgerEntries]);

  const handleAddLedgerEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntryClient.trim()) return;
    const credit = Math.max(0, Number(newEntryCredit) || 0);
    const prevBalance = ledgerTotals.latestBalance;
    const newEntry: LedgerEntry = {
      id: `LED-2026-${String(ledgerEntries.length + 1).padStart(3, '0')}`,
      bloque: String(20120000 + ledgerEntries.length * 45),
      fechaHora: new Date().toISOString().replace('T', ' ').substring(0, 19),
      contratoCda: `CDA-2026-00${ledgerEntries.length + 1}`,
      cliente: newEntryClient.trim(),
      operacion: newEntryOp,
      nivelConfidencialidad: 'ESTANDAR_AUDITORIA',
      debitoUsd: 0,
      creditoUsd: credit,
      balanceUsd: prevBalance + credit,
      merkleProof: '0x' + Math.random().toString(16).substring(2, 10) + '...demo',
      firmaAgente: userEmail,
      estado: 'BORRADOR_SIMULADO'
    };
    setLedgerEntries((prev) => [...prev, newEntry]);
    setNewEntryClient('');
  };

  const handleExportCsv = () => {
    const header =
      'ID,Bloque,Fecha/Hora,Contrato CDA,Cliente/Organización,Operación,Nivel Confidencialidad,Débito USD,Crédito USD,Balance USD,Merkle Proof,Firma Agente,Estado';
    const rows = ledgerEntries.map(
      (e) =>
        `${e.id},${e.bloque},"${e.fechaHora}",${e.contratoCda},"${e.cliente}",${e.operacion},${e.nivelConfidencialidad},${e.debitoUsd},${e.creditoUsd},${e.balanceUsd},${e.merkleProof},"${e.firmaAgente}",${e.estado}`
    );
    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Libro_Mayor_Gestion_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // DIAN Calculations
  const dianTotals = useMemo(() => {
    const totalUsd = dianOps.reduce((acc, op) => acc + op.cantidad * op.precioUsd, 0);
    const totalCop = totalUsd * trmCop;
    return { totalUsd, totalCop };
  }, [dianOps, trmCop]);

  // IRS 1120-RAD Calculations
  const irsBookBase = grossReceiptsUsd + realizedFxGainUsd + unrealizedM1Usd;
  const irsAdjustedBase = excludeUnrealizedM1
    ? grossReceiptsUsd + realizedFxGainUsd
    : irsBookBase;
  const irsEstimatedTax = Number((irsAdjustedBase * 0.1401).toFixed(2));

  const filteredDocuments = useMemo(() => {
    return WORKSPACE_DOCUMENTS.filter((doc) => {
      const matchesCat = docCategory === 'ALL' || doc.category === docCategory;
      const q = docSearch.trim().toLowerCase();
      const matchesQ =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.filename.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [docCategory, docSearch]);

  const handleCreateComplianceTask = (title: string, phase: string) => {
    onCreateProjectTask({
      title,
      phase,
      priority: 'Alta',
      status: 'En Proceso',
      progress: 50
    });
    setTaskCreatedMsg(`✓ Entregable agregado al plan PMI: "${title}"`);
    setTimeout(() => setTaskCreatedMsg(null), 4000);
  };

  return (
    <div className="space-y-6 font-mono">
      {/* SUB-HEADER & NAVIGATION */}
      <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/20 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" />
                GESTIÓN CONTABLE, TRIBUTARIA & DOCUMENTAL
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                HOJA DE TRABAJO PARA REVISIÓN PROFESIONAL
              </span>
            </div>
            <h3 className="text-lg font-black text-white">
              Libro Mayor, Pre-Declaración DIAN / IRS 1120-RAD & Archivo Documental
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5 max-w-3xl leading-relaxed">
              Integra los registros contables del libro mayor CSV, simuladores de conciliación tributaria (DIAN Colombia Form. 210/160/300 e IRS 1120-RAD) y acceso directo a los documentos cargados en el proyecto bajo el NIT de trabajo <span className="text-cyan-300 font-bold">1042422227-1</span>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubView('ledger')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                subView === 'ledger'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-900/70 text-slate-400 border border-white/5 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Libro Mayor ({ledgerEntries.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('tributario')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                subView === 'tributario'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-900/70 text-slate-400 border border-white/5 hover:text-white'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Conciliación DIAN / IRS</span>
            </button>

            <button
              type="button"
              onClick={() => setSubView('repositorio')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                subView === 'repositorio'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  : 'bg-slate-900/70 text-slate-400 border border-white/5 hover:text-white'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              <span>Archivo Documental ({WORKSPACE_DOCUMENTS.length})</span>
            </button>
          </div>
        </div>

        {taskCreatedMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            {taskCreatedMsg}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* VIEW 1: LIBRO MAYOR CSV & REGISTRO DE ASIENTOS               */}
      {/* ============================================================ */}
      {subView === 'ledger' && (
        <div className="space-y-5">
          {/* Totals Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel p-4 rounded-xl border border-white/10 bg-slate-950/85">
              <span className="text-[10px] text-slate-400 uppercase block">Total Créditos Registrados</span>
              <span className="text-xl font-black text-emerald-400 mt-1 block">
                ${ledgerTotals.totalCredito.toLocaleString('en-US')} USD
              </span>
            </div>
            <div className="glass-panel p-4 rounded-xl border border-white/10 bg-slate-950/85">
              <span className="text-[10px] text-slate-400 uppercase block">Total Débitos / Colateral</span>
              <span className="text-xl font-black text-amber-300 mt-1 block">
                ${ledgerTotals.totalDebito.toLocaleString('en-US')} USD
              </span>
            </div>
            <div className="glass-panel p-4 rounded-xl border border-white/10 bg-slate-950/85">
              <span className="text-[10px] text-slate-400 uppercase block">Balance Consolidado</span>
              <span className="text-xl font-black text-cyan-300 mt-1 block">
                ${ledgerTotals.latestBalance.toLocaleString('en-US')} USD
              </span>
            </div>
          </div>

          {/* Add Entry Form */}
          <form
            onSubmit={handleAddLedgerEntry}
            className="glass-panel p-4 rounded-2xl border border-white/10 bg-slate-950/85 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                Cliente / Contraparte:
              </label>
              <input
                type="text"
                placeholder="Ej. Laboratorio / Aliado Sector"
                value={newEntryClient}
                onChange={(e) => setNewEntryClient(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-cyan-500/40"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                Tipo de Operación:
              </label>
              <select
                value={newEntryOp}
                onChange={(e) => setNewEntryOp(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-cyan-300 outline-none cursor-pointer"
              >
                <option value="EMISION_CDA">EMISION_CDA</option>
                <option value="FACTURA_SERVICIO_CIIU_0910">FACTURA_SERVICIO_CIIU_0910</option>
                <option value="VERIFICACION_ZKP_CONFIDENCIAL">VERIFICACION_ZKP_CONFIDENCIAL</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">
                Crédito (USD):
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={newEntryCredit}
                onChange={(e) => setNewEntryCredit(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-cyan-500/40"
              />
            </div>
            <button
              type="submit"
              className="py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar Asiento</span>
            </button>
          </form>

          {/* Ledger Table */}
          <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/90 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Buscar por ID, cliente o contrato..."
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-cyan-500/40"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadCsvLedger}
                  className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${ledgerLoading ? 'animate-spin' : ''}`} />
                  <span>Recargar CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar CSV</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px] text-[11px]">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase text-[10px]">
                    <th className="py-2 px-2">ID / Bloque</th>
                    <th className="py-2 px-2">Fecha</th>
                    <th className="py-2 px-2">Contrato / Cliente</th>
                    <th className="py-2 px-2">Operación</th>
                    <th className="py-2 px-2 text-right">Débito</th>
                    <th className="py-2 px-2 text-right">Crédito</th>
                    <th className="py-2 px-2 text-right">Balance</th>
                    <th className="py-2 px-2">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredLedger.map((entry) => (
                    <tr key={entry.id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 px-2">
                        <span className="text-cyan-300 font-bold block">{entry.id}</span>
                        <span className="text-[9px] text-slate-500">#{entry.bloque}</span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-300">{entry.fechaHora}</td>
                      <td className="py-2.5 px-2">
                        <span className="text-white font-bold block">{entry.cliente}</span>
                        <span className="text-[9px] text-slate-400">{entry.contratoCda} • {entry.firmaAgente}</span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-300">{entry.operacion}</td>
                      <td className="py-2.5 px-2 text-right text-amber-300">
                        ${entry.debitoUsd.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-emerald-400">
                        ${entry.creditoUsd.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-white font-bold">
                        ${entry.balanceUsd.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[9px] font-bold">
                          {entry.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* VIEW 2: SIMULADOR DE CONCILIACIÓN DIAN & IRS 1120-RAD        */}
      {/* ============================================================ */}
      {subView === 'tributario' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTaxTab('dian')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
                  taxTab === 'dian'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-white/10'
                }`}
              >
                Colombia DIAN (Form. 210 / 160 / 300)
              </button>
              <button
                type="button"
                onClick={() => setTaxTab('irs')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
                  taxTab === 'irs'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-white/10'
                }`}
              >
                EE.UU. IRS 1120-RAD (Sec. 988 & M-1)
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCreateComplianceTask(
                  taxTab === 'dian'
                    ? 'Revisión Contador Público: Soporte DIAN Form. 210 / 160 / 300'
                    : 'Validación Reconciliación Cambiaria IRS 1120-RAD (Sec. 988)',
                  'Fase 4: Trazabilidad Científica'
                )
              }
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Vincular Revisión a Matriz PMI</span>
            </button>
          </div>

          {taxTab === 'dian' ? (
            <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/90 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-white uppercase">
                    Hoja de Trabajo DIAN — Modelo Unipersonal (CIIU 0910 / Comercio)
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Cálculo informativo en COP con TRM de referencia para validación con Contador Público.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <label className="text-slate-400">TRM (COP/USD):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={trmCop}
                    onChange={(e) => setTrmCop(Number(e.target.value) || 0)}
                    className="w-28 bg-slate-900 border border-cyan-500/30 rounded-lg px-2.5 py-1 text-xs text-cyan-300 font-bold outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[650px] text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 text-[10px] uppercase">
                      <th className="py-2 px-2">Fecha</th>
                      <th className="py-2 px-2">Par / Concepto</th>
                      <th className="py-2 px-2">Tipo</th>
                      <th className="py-2 px-2 text-right">Total USD</th>
                      <th className="py-2 px-2 text-right">Equivalente COP</th>
                      <th className="py-2 px-2">Soporte DIAN</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {dianOps.map((op) => {
                      const totalUsd = op.cantidad * op.precioUsd;
                      const totalCop = totalUsd * trmCop;
                      return (
                        <tr key={op.id}>
                          <td className="py-2.5 px-2 text-slate-300">{op.fecha}</td>
                          <td className="py-2.5 px-2 text-white font-bold">{op.par}</td>
                          <td className="py-2.5 px-2 text-cyan-300">{op.tipo}</td>
                          <td className="py-2.5 px-2 text-right text-emerald-400">
                            ${totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-2.5 px-2 text-right text-white font-bold">
                            ${totalCop.toLocaleString('es-CO', { maximumFractionDigits: 0 })} COP
                          </td>
                          <td className="py-2.5 px-2 text-slate-400 text-[11px]">{op.soporteDian}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/5 text-xs">
                <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-[10px] text-slate-400 uppercase block">Volumen Operaciones</span>
                  <span className="text-base font-black text-emerald-400">
                    ${dianTotals.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-[10px] text-slate-400 uppercase block">Equivalente Moneda Local</span>
                  <span className="text-base font-black text-cyan-300">
                    ${dianTotals.totalCop.toLocaleString('es-CO', { maximumFractionDigits: 0 })} COP
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-[10px] text-slate-400 uppercase block">Checklist Formularios</span>
                  <span className="text-[11px] text-slate-200 block mt-0.5">
                    Form. 210 • Form. 160 (&gt;3.580 UVT) • CUFE Electrónico
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/90 space-y-4">
              <div className="border-b border-white/5 pb-3">
                <h4 className="text-sm font-bold text-white uppercase">
                  Simulador de Reconciliación Cambiaria IRS Formulario 1120-RAD
                </h4>
                <p className="text-[11px] text-slate-400">
                  Alineación de Name Control (`LUMI`), ingresos brutos (Line 1a), ganancia cambiaria realizada (Sec. 988) y exclusión de revalorizaciones no realizadas (Schedule M-1 Line 7).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">
                    Gross Receipts — Line 1a (USD):
                  </label>
                  <input
                    type="number"
                    value={grossReceiptsUsd}
                    onChange={(e) => setGrossReceiptsUsd(Number(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">
                    Realized FX Gain — Sec. 988 (USD):
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={realizedFxGainUsd}
                    onChange={(e) => setRealizedFxGainUsd(Number(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">
                    Schedule M-1 Line 7 No Realizado (USD):
                  </label>
                  <input
                    type="number"
                    value={unrealizedM1Usd}
                    onChange={(e) => setUnrealizedM1Usd(Number(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-cyan-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={excludeUnrealizedM1}
                  onChange={(e) => setExcludeUnrealizedM1(e.target.checked)}
                  className="rounded accent-cyan-400"
                />
                <span>Aplicar ajuste Schedule M-1 Line 7 (excluir revalorizaciones latentes no realizadas)</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/5 text-xs">
                <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-[10px] text-slate-400 uppercase block">Base en Libros</span>
                  <span className="text-base font-black text-slate-200">
                    ${irsBookBase.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-[10px] text-slate-400 uppercase block">Base Imponible Ajustada</span>
                  <span className="text-base font-black text-emerald-400">
                    ${irsAdjustedBase.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
                  <span className="text-[10px] text-slate-400 uppercase block">Impuesto Estimado Ref.</span>
                  <span className="text-base font-black text-cyan-300">
                    ${irsEstimatedTax.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* VIEW 3: REPOSITORIO DOCUMENTAL DEL PROYECTO                  */}
      {/* ============================================================ */}
      {subView === 'repositorio' && (
        <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/90 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filtrar documentos PDF, CSV o JSON..."
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-cyan-500/40"
              />
            </div>

            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-cyan-300 outline-none cursor-pointer"
            >
              <option value="ALL">Todas las Categorías</option>
              <option value="Tributario & Contable">Tributario & Contable</option>
              <option value="Técnico & Minero">Técnico & Minero</option>
              <option value="Gestión & Arquitectura">Gestión & Arquitectura</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 hover:border-cyan-500/30 transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 font-bold">
                      {doc.category}
                    </span>
                    <span className="text-[9px] px-2 py-0.5 rounded bg-white/5 text-slate-300 font-bold">
                      {doc.format}
                    </span>
                  </div>
                  <h5 className="text-xs font-bold text-white flex items-center gap-1.5 pt-1">
                    <FileText className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{doc.title}</span>
                  </h5>
                  <p className="text-[10px] text-slate-400 leading-relaxed">{doc.summary}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 text-[10px]">
                  <span className="text-slate-500 truncate max-w-[200px]">{doc.filename}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`/assets/aistudio/${doc.filename}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 font-bold flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Ver</span>
                    </a>
                    <a
                      href={`/assets/aistudio/${doc.filename}`}
                      download={doc.filename}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 font-bold flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>Bajar</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
