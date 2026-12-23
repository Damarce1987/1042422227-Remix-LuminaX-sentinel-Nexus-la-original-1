import React, { useState } from 'react';
import { 
  FileText, 
  FileSpreadsheet, 
  Download, 
  Printer, 
  X, 
  CheckCircle2, 
  Globe2, 
  Sparkles, 
  Calculator, 
  Table, 
  BookOpen, 
  Calendar 
} from 'lucide-react';
import { 
  YACIMIENTOS_COLOMBIA_DATA 
} from '../data/colombiaYacimientos';
import { 
  ECUACIONES_CIENTIFICAS_COLOMBIA, 
  exportYacimientosToCsv, 
  exportEquationsToCsv, 
  exportTimelineToCsv, 
  exportNotesToCsv, 
  downloadCsvFile,
  triggerPrintablePdf 
} from '../utils/exportEngine';

interface ExportDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  timelineData?: any[];
  researchNotes?: any[];
  userEmail?: string;
}

export const ExportDossierModal: React.FC<ExportDossierModalProps> = ({
  isOpen,
  onClose,
  timelineData = [],
  researchNotes = [],
  userEmail = 'jhoanacabana16@gmail.com'
}) => {
  const [activeTab, setActiveTab] = useState<'csv' | 'pdf_preview'>('csv');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const showFeedback = (msg: string) => {
    setDownloadSuccess(msg);
    setTimeout(() => setDownloadSuccess(null), 3500);
  };

  // Handlers for CSV downloads
  const handleExportYacimientos = () => {
    const csv = exportYacimientosToCsv(YACIMIENTOS_COLOMBIA_DATA);
    downloadCsvFile(csv, `Yacimientos_Colombia_Atlas_${new Date().toISOString().substring(0, 10)}.csv`);
    showFeedback('¡CSV de Yacimientos Colombianos descargado con éxito!');
  };

  const handleExportEquations = () => {
    const csv = exportEquationsToCsv(ECUACIONES_CIENTIFICAS_COLOMBIA);
    downloadCsvFile(csv, `Ecuaciones_Modelos_Geocientificos_Colombia_${new Date().toISOString().substring(0, 10)}.csv`);
    showFeedback('¡CSV de Ecuaciones Matemáticas y Modelos descargado con éxito!');
  };

  const handleExportTimeline = () => {
    const csv = exportTimelineToCsv(timelineData);
    downloadCsvFile(csv, `Cronologia_Paleoclimatica_Global_4500Ma_${new Date().toISOString().substring(0, 10)}.csv`);
    showFeedback('¡CSV de Cronología Paleoclimática descargado con éxito!');
  };

  const handleExportNotes = () => {
    const csv = exportNotesToCsv(researchNotes);
    downloadCsvFile(csv, `Bitacora_Notas_Campo_Auditoria_${new Date().toISOString().substring(0, 10)}.csv`);
    showFeedback('¡CSV de Bitácora y Auditoría descargado con éxito!');
  };

  const handleExportAllCsv = () => {
    handleExportYacimientos();
    setTimeout(handleExportEquations, 300);
    setTimeout(handleExportTimeline, 600);
    setTimeout(handleExportNotes, 900);
    showFeedback('¡Todos los archivos CSV se están descargando!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      
      {/* Modal Container */}
      <div className="relative w-full max-w-5xl bg-slate-900 border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] my-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-black text-white italic tracking-tight flex items-center gap-2">
                EXPORTADOR CIENTÍFICO DE DATOS Y ECUACIONES
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Hojas de cálculo CSV (Excel / Calc) e Informes Técnicos PDF con preservación matemática.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs Navigation */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-slate-950 border-b border-white/5 gap-2">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('csv')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                activeTab === 'csv'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              HOJAS DE CÁLCULO CSV (EXCEL / CALC)
            </button>
            <button
              onClick={() => setActiveTab('pdf_preview')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                activeTab === 'pdf_preview'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              INFORME TÉCNICO PDF (IMPRIMIR / DESCARGAR)
            </button>
          </div>

          {activeTab === 'pdf_preview' && (
            <button
              onClick={triggerPrintablePdf}
              className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-600/30"
            >
              <Printer className="w-4 h-4" />
              Imprimir / Guardar en PDF
            </button>
          )}

          {activeTab === 'csv' && (
            <button
              onClick={handleExportAllCsv}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-600/30"
            >
              <Download className="w-4 h-4" />
              Descargar Todo (.CSV)
            </button>
          )}
        </div>

        {/* Feedback alert */}
        {downloadSuccess && (
          <div className="px-6 py-2 bg-emerald-950/70 border-b border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {downloadSuccess}
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {/* TAB 1: CSV EXPORTERS */}
          {activeTab === 'csv' && (
            <div className="space-y-6">
              
              <div className="p-4 bg-emerald-950/30 border border-emerald-500/20 rounded-xl space-y-1.5">
                <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Preservación de Ecuaciones y Compatibilidad UTF-8
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Todas las hojas de cálculo CSV generadas incluyen el encabezado <strong>BOM UTF-8</strong> para garantizar que Microsoft Excel, Google Sheets y LibreOffice Calc interpreten de forma intacta símbolos matemáticos (&delta;, &lambda;, &theta;, &tau;, &mu;, &plusmn;, &Omega;), subíndices, superíndices (N₀, &delta;¹⁸O) y fórmulas computacionales evaluables.
                </p>
              </div>

              {/* Grid of 4 CSV Export Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Card 1: Ecuaciones Matemáticas y Modelos Físicos */}
                <div className="bg-slate-950/80 p-5 rounded-xl border border-cyan-500/30 flex flex-col justify-between space-y-4 hover:border-cyan-400/60 transition-all">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono font-bold rounded">
                        MODELOS & ECUACIONES
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {ECUACIONES_CIENTIFICAS_COLOMBIA.length} Modelos
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-cyan-400" />
                      Ecuaciones Matemáticas & Modelos Geocientíficos
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Contiene fórmulas en formato texto, LaTeX y sintaxis computacional de Excel (Decaimiento Radiactivo, Ecuación Paleotermal Epstein & Mayeda δ¹⁸O, Vectores de Tectónica de Placas, Pirólisis Rock-Eval, Ecuación de Scherrer y Resonancia Schumann).
                    </p>
                  </div>
                  <button
                    onClick={handleExportEquations}
                    className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-cyan-600/20"
                  >
                    <Download className="w-4 h-4" />
                    Descargar CSV de Ecuaciones
                  </button>
                </div>

                {/* Card 2: Yacimientos Geológicos y Mineros de Colombia */}
                <div className="bg-slate-950/80 p-5 rounded-xl border border-emerald-500/30 flex flex-col justify-between space-y-4 hover:border-emerald-400/60 transition-all">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded">
                        BASE GEOLÓGICA NACIONAL
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {YACIMIENTOS_COLOMBIA_DATA.length} Yacimientos
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Globe2 className="w-4 h-4 text-emerald-400" />
                      Yacimientos Mineros & Paleontológicos de Colombia
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Incluye Marmato, Buriticá, Segovia, Muzo, Chivor, Cerrejón, Villa de Leyva, Tatacoa, Cratón Guayanés, VMM, con coordenadas geodésicas (WGS84), cronología, litología e indicadores geoquímicos (O₂, CO₂, temperatura).
                    </p>
                  </div>
                  <button
                    onClick={handleExportYacimientos}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
                  >
                    <Download className="w-4 h-4" />
                    Descargar CSV de Yacimientos
                  </button>
                </div>

                {/* Card 3: Cronología Paleoclimática Global */}
                <div className="bg-slate-950/80 p-5 rounded-xl border border-amber-500/30 flex flex-col justify-between space-y-4 hover:border-amber-400/60 transition-all">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 text-[10px] font-mono font-bold rounded">
                        TIEMPO PROFUNDO PLANETARIO
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        4.500 Ma a 0 Ma
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-amber-400" />
                      Cronología Paleoclimática Global (EarthViewer)
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Matriz estratigráfica de la Tierra desde el Hadeano Temprano hasta el Antropoceno con curvas de O₂ atmosférico, CO₂ (ppm), temperatura (°C), duración del día y luminosidad solar.
                    </p>
                  </div>
                  <button
                    onClick={handleExportTimeline}
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-600/20"
                  >
                    <Download className="w-4 h-4" />
                    Descargar CSV Paleoclimático
                  </button>
                </div>

                {/* Card 4: Bitácora de Campo y Auditoría */}
                <div className="bg-slate-950/80 p-5 rounded-xl border border-purple-500/30 flex flex-col justify-between space-y-4 hover:border-purple-400/60 transition-all">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 text-[10px] font-mono font-bold rounded">
                        REGISTRO DE CAMPO INMUTABLE
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {researchNotes.length} Anotaciones
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-purple-400" />
                      Bitácora de Campo & Hashes Criptográficos
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Registro de observaciones geocientíficas, notas de campo sincronizadas con Firebase, frecuencia de coherencia Gaia (Hz) y hashes criptográficos de auditoría.
                    </p>
                  </div>
                  <button
                    onClick={handleExportNotes}
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-purple-600/20"
                  >
                    <Download className="w-4 h-4" />
                    Descargar CSV de Bitácora
                  </button>
                </div>

              </div>

              {/* Sample Preview Table for Equations CSV */}
              <div className="bg-slate-950/90 rounded-xl p-4 border border-white/10 space-y-3">
                <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                  <Table className="w-4 h-4 text-cyan-400" />
                  Muestra del Formato Estructurado de Ecuaciones en CSV
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] font-mono text-slate-300 text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 bg-white/5">
                        <th className="p-2">ID</th>
                        <th className="p-2">Modelo / Disciplina</th>
                        <th className="p-2">Fórmula Estándar</th>
                        <th className="p-2">Sintaxis Computacional (Excel)</th>
                        <th className="p-2">Yacimientos de Aplicación</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {ECUACIONES_CIENTIFICAS_COLOMBIA.slice(0, 3).map((eq) => (
                        <tr key={eq.id} className="hover:bg-white/5">
                          <td className="p-2 font-bold text-cyan-400">{eq.id}</td>
                          <td className="p-2 text-white font-bold">{eq.nombre}</td>
                          <td className="p-2 text-emerald-300 font-bold">{eq.formulaTexto}</td>
                          <td className="p-2 text-amber-300 bg-slate-900/60 rounded">{eq.formulaExcel}</td>
                          <td className="p-2 text-slate-400">{eq.yacimientosAplicacion.substring(0, 45)}...</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: TECHNICAL PDF REPORT PREVIEW */}
          {activeTab === 'pdf_preview' && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-cyan-500/30">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    Vista Previa del Informe Técnico Imprimible en PDF
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Haga clic en el botón superior o inferior para imprimir o generar el PDF directamente con el motor de su navegador.
                  </p>
                </div>
                <button
                  onClick={triggerPrintablePdf}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold rounded-xl transition-all flex items-center gap-2 shadow-md shadow-cyan-600/30"
                >
                  <Printer className="w-4 h-4" />
                  Imprimir / Exportar a PDF
                </button>
              </div>

              {/* Printable Document Sheet Preview */}
              <div id="printable-technical-dossier" className="bg-white text-slate-900 p-8 md:p-12 rounded-2xl shadow-2xl border border-slate-300 space-y-8 font-sans">
                
                {/* Official Header */}
                <div className="border-b-2 border-slate-900 pb-4 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div>
                    <span className="text-[11px] font-mono font-bold tracking-widest text-emerald-700 uppercase">
                      REPÚBLICA DE COLOMBIA • PROYECTO IDENTIDAD SOBERANA & ATLAS GEOCIENTÍFICO
                    </span>
                    <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase mt-1">
                      INFORME TÉCNICO DE YACIMIENTOS & MODELOS MATEMÁTICOS
                    </h1>
                    <p className="text-xs text-slate-600 font-mono mt-0.5">
                      Atlas Georreferenciado, Metalogenético, Paleontológico y Ecuaciones Geoclimáticas
                    </p>
                  </div>
                  <div className="text-left md:text-right font-mono text-[11px] text-slate-600 shrink-0">
                    <p><strong>Fecha de Emisión:</strong> {new Date().toLocaleDateString('es-CO')}</p>
                    <p><strong>Investigador:</strong> {userEmail}</p>
                    <p><strong>Sistema de Coordenadas:</strong> WGS84 Geodésico</p>
                  </div>
                </div>

                {/* Section 1: Mathematical Equations & Dating Models */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-300 pb-1.5">
                    <Calculator className="w-5 h-5 text-emerald-800" />
                    <h2 className="text-base font-black text-slate-900 uppercase tracking-wide">
                      1. Fundamentos Matemáticos y Modelos Geocronológicos
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {ECUACIONES_CIENTIFICAS_COLOMBIA.map((eq) => (
                      <div key={eq.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase px-2 py-0.5 bg-emerald-100 rounded">
                            {eq.id} • {eq.disciplina}
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-slate-900">{eq.nombre}</h3>
                        
                        {/* Mathematical formula display box */}
                        <div className="bg-slate-900 text-cyan-300 p-2.5 rounded-lg font-mono text-xs font-bold text-center border border-slate-800">
                          {eq.formulaTexto}
                        </div>
                        <div className="text-[10px] text-slate-700 font-mono bg-slate-100 p-1.5 rounded border border-slate-200">
                          <strong>Excel:</strong> {eq.formulaExcel}
                        </div>
                        <p className="text-[11px] text-slate-700 leading-relaxed">
                          <strong>Variables:</strong> {eq.variables}
                        </p>
                        <p className="text-[11px] text-slate-700 leading-relaxed">
                          <strong>Constantes:</strong> {eq.constantes}
                        </p>
                        <p className="text-[10px] text-emerald-900 font-medium italic">
                          <strong>Aplicación en Colombia:</strong> {eq.yacimientosAplicacion}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 2: Table of Colombian Yacimientos */}
                <div className="space-y-4 pt-4 border-t border-slate-300">
                  <div className="flex items-center gap-2 border-b border-slate-300 pb-1.5">
                    <Globe2 className="w-5 h-5 text-emerald-800" />
                    <h2 className="text-base font-black text-slate-900 uppercase tracking-wide">
                      2. Registro Georreferenciado de Yacimientos Colombianos
                    </h2>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-[10px] text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-800 text-white font-mono">
                          <th className="p-2 border border-slate-700">Yacimiento</th>
                          <th className="p-2 border border-slate-700">Categoría</th>
                          <th className="p-2 border border-slate-700">Ubicación</th>
                          <th className="p-2 border border-slate-700">Coordenadas</th>
                          <th className="p-2 border border-slate-700">Edad (Ma) / Época</th>
                          <th className="p-2 border border-slate-700">Formación Geológica</th>
                          <th className="p-2 border border-slate-700">Mineral / Fósil Clave</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {YACIMIENTOS_COLOMBIA_DATA.map((y, idx) => (
                          <tr key={y.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="p-2 font-bold text-slate-900 border border-slate-300">{y.nombre}</td>
                            <td className="p-2 font-mono text-emerald-800 font-bold border border-slate-300">{y.categoriaLabel}</td>
                            <td className="p-2 border border-slate-300">{y.municipio}, {y.departamento}</td>
                            <td className="p-2 font-mono border border-slate-300">{y.lat.toFixed(4)}°N, {Math.abs(y.lng).toFixed(4)}°W ({y.altitudMsnm} msnm)</td>
                            <td className="p-2 font-mono font-bold border border-slate-300">{y.mya < 1 ? '16.000 A' : `${y.mya} Ma`} ({y.periodoEpoca})</td>
                            <td className="p-2 italic border border-slate-300">{y.formacionGeologica}</td>
                            <td className="p-2 border border-slate-300">{y.hallazgosClave[0]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section 3: Field Ledger & Cryptographic Signatures */}
                {researchNotes.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-slate-300">
                    <div className="flex items-center gap-2 border-b border-slate-300 pb-1.5">
                      <BookOpen className="w-5 h-5 text-emerald-800" />
                      <h2 className="text-base font-black text-slate-900 uppercase tracking-wide">
                        3. Bitácora de Campo & Auditoría Criptográfica
                      </h2>
                    </div>

                    <div className="space-y-2">
                      {researchNotes.slice(0, 6).map((note) => (
                        <div key={note.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] space-y-1">
                          <div className="flex justify-between font-mono text-[10px] text-slate-600">
                            <span><strong>Registro:</strong> {note.id} • {note.epochName}</span>
                            <span><strong>Fecha:</strong> {note.timestamp}</span>
                          </div>
                          <p className="text-slate-800 font-serif italic">{note.note}</p>
                          <div className="font-mono text-[9px] text-slate-500">
                            Hash Inmutable: {note.txHash}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Signature */}
                <div className="border-t-2 border-slate-900 pt-4 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 font-mono gap-2">
                  <span>Documento Técnico Certificado • Sentinel Nexus Purifier & EarthViewer</span>
                  <span>Página 1 de 1 • Verificación Criptográfica WGS84</span>
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
