import React, { useState, useMemo } from 'react';
import { 
  MapPin, 
  Search, 
  Compass, 
  Layers, 
  Sparkles, 
  Share2, 
  CheckCircle2, 
  Calculator, 
  Globe2, 
  Bot, 
  Cpu, 
  Send, 
  Loader2, 
  RefreshCw, 
  BookOpen, 
  Download, 
  FileSpreadsheet, 
  FileText 
} from 'lucide-react';
import { YACIMIENTOS_COLOMBIA_DATA } from '../data/colombiaYacimientos';
import { 
  ECUACIONES_CIENTIFICAS_COLOMBIA, 
  exportEquationsToCsv, 
  downloadCsvFile 
} from '../utils/exportEngine';
import { ExportDossierModal } from './ExportDossierModal';

interface ColombiaYacimientosExplorerProps {
  onSelectEpochMya?: (mya: number) => void;
  onLogResearchNote?: (noteText: string, yacimientoNombre: string, mya: number) => void;
}

export const ColombiaYacimientosExplorer: React.FC<ColombiaYacimientosExplorerProps> = ({
  onSelectEpochMya,
  onLogResearchNote
}) => {
  const [selectedYacimientoId, setSelectedYacimientoId] = useState<string>(YACIMIENTOS_COLOMBIA_DATA[0].id);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fieldNoteText, setFieldNoteText] = useState<string>('');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState<boolean>(false);
  const [activeTabSub, setActiveTabSub] = useState<'mapa' | 'ecuaciones' | 'estratigrafia'>('mapa');
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // State: Gemini Inference Engine
  const [geminiInsight, setGeminiInsight] = useState<string | null>(null);
  const [isGeminiLoading, setIsGeminiLoading] = useState<boolean>(false);
  const [customQuestion, setCustomQuestion] = useState<string>('');
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [insightSavedFeedback, setInsightSavedFeedback] = useState<boolean>(false);

  // Filtered list of yacimientos
  const filteredYacimientos = useMemo(() => {
    return YACIMIENTOS_COLOMBIA_DATA.filter((y) => {
      const matchesCategory = selectedCategory === 'all' || y.categoria === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        !q ||
        y.nombre.toLowerCase().includes(q) ||
        y.departamento.toLowerCase().includes(q) ||
        y.municipio.toLowerCase().includes(q) ||
        y.formacionGeologica.toLowerCase().includes(q) ||
        y.eraGeologica.toLowerCase().includes(q) ||
        y.periodoEpoca.toLowerCase().includes(q) ||
        y.hallazgosClave.some(h => h.toLowerCase().includes(q)) ||
        y.tipoRoca.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const selectedYacimiento = useMemo(() => {
    return YACIMIENTOS_COLOMBIA_DATA.find(y => y.id === selectedYacimientoId) || YACIMIENTOS_COLOMBIA_DATA[0];
  }, [selectedYacimientoId]);

  // Coordinate projection onto relative SVG/Canvas bounding box for Colombia
  // Colombia Bounding Box approximately: Lat 0°N to 13°N, Lng -79°W to -67°W
  const getMapCoordinates = (lat: number, lng: number) => {
    const minLat = -0.5;
    const maxLat = 13.5;
    const minLng = -79.5;
    const maxLng = -66.5;

    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = 100 - ((lat - minLat) / (maxLat - minLat)) * 100; // Invert Y axis for screen

    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
  };

  const handleSaveFieldNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldNoteText.trim()) return;

    if (onLogResearchNote) {
      onLogResearchNote(fieldNoteText, selectedYacimiento.nombre, selectedYacimiento.mya);
    }
    setFieldNoteText('');
    setNoteSavedFeedback(true);
    setTimeout(() => setNoteSavedFeedback(false), 3000);
  };

  // Request live Gemini geological / mining inference
  const handleFetchGeminiInsight = async (customPrompt?: string) => {
    setIsGeminiLoading(true);
    setGeminiError(null);
    try {
      const response = await fetch('/api/gemini/yacimientos-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          yacimientoNombre: selectedYacimiento.nombre,
          eraGeologica: selectedYacimiento.eraGeologica,
          periodoEpoca: selectedYacimiento.periodoEpoca,
          mya: selectedYacimiento.mya,
          formacionGeologica: selectedYacimiento.formacionGeologica,
          consultaPersonalizada: customPrompt || customQuestion || undefined,
        }),
      });

      const data = await response.json();
      if (data.success && data.insight) {
        setGeminiInsight(data.insight);
      } else {
        throw new Error(data.error || 'Respuesta vacía del motor de inferencia Gemini');
      }
    } catch (err: any) {
      console.error('Error al consultar Gemini:', err);
      setGeminiError(err?.message || 'Error de conexión con el motor de inferencia Gemini');
    } finally {
      setIsGeminiLoading(false);
    }
  };

  // Save Gemini insight as field research note
  const handleSaveInsightToNotes = () => {
    if (!geminiInsight || !onLogResearchNote) return;
    onLogResearchNote(`[ANÁLISIS GEMINI AI] ${geminiInsight.substring(0, 300)}...`, selectedYacimiento.nombre, selectedYacimiento.mya);
    setInsightSavedFeedback(true);
    setTimeout(() => setInsightSavedFeedback(false), 3500);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Geological & Paleontological Heritage of Colombia */}
      <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-3xl pointer-events-none rounded-full" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded text-[9px] font-mono font-bold uppercase tracking-widest flex items-center gap-1.5">
                <MapPin className="w-3 h-3" />
                Patrimonio Geológico & Paleontológico Nacional
              </span>
              <span className="px-2 py-0.5 bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 rounded text-[9px] font-mono font-bold uppercase">
                {YACIMIENTOS_COLOMBIA_DATA.length} Yacimientos Cartografiados
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black italic tracking-tight text-white flex items-center gap-2">
              YACIMIENTOS Y MEMORIA GEOCLIMÁTICA DE COLOMBIA
            </h2>
            <p className="text-xs text-slate-300 font-mono mt-1 max-w-3xl leading-relaxed">
              Investigación geoquímica y cronoestratigráfica de los depósitos minerales, fósiles y basamentos cratónicos que configuran la historia geológica de Colombia, desde el <strong>Cratón del Guainía (1.750 Ma)</strong> y los mares cretácicos de <strong>Villa de Leyva</strong> hasta la selva paleocena de <strong>Titanoboa en Cerrejón</strong> y la <strong>Fauna de La Venta (Tatacoa)</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-slate-900/90 p-1 rounded-xl border border-white/10 shrink-0">
              <button
                onClick={() => setActiveTabSub('mapa')}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg uppercase transition-all flex items-center gap-1.5 ${
                  activeTabSub === 'mapa' 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Mapa & Cartografía
              </button>
              <button
                onClick={() => setActiveTabSub('ecuaciones')}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg uppercase transition-all flex items-center gap-1.5 ${
                  activeTabSub === 'ecuaciones' 
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-bold' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                Ecuaciones & Datación
              </button>
              <button
                onClick={() => setActiveTabSub('estratigrafia')}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg uppercase transition-all flex items-center gap-1.5 ${
                  activeTabSub === 'estratigrafia' 
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40 font-bold' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Columna Estratigráfica
              </button>
            </div>

            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar PDF / CSV
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab 1: Interactive Map & Detailed Investigation Explorer */}
      {activeTabSub === 'mapa' && (
        <div className="space-y-6">
          
          {/* Filter and Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-white/5">
            <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-white/10 flex-1 max-w-md">
              <Search className="w-4 h-4 text-emerald-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por yacimiento, fósil (Titanoboa, Pliosaurio), municipio o mineral..."
                className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none font-mono"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-500 hover:text-white text-xs font-mono">
                  ✕
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'Todos', color: 'slate' },
                { id: 'paleontologico', label: '🦴 Paleontológicos', color: 'emerald' },
                { id: 'mineral_gemas', label: '💎 Esmeraldas / Gemas', color: 'cyan' },
                { id: 'metalico', label: '⚡ Metálicos / Oro', color: 'amber' },
                { id: 'craton_precambrico', label: '🏛️ Cratón Precámbrico', color: 'purple' },
                { id: 'energetico', label: '🔥 Cuencas / VMM', color: 'red' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 text-[10px] font-mono rounded-lg border transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-bold shadow-sm'
                      : 'bg-slate-950 text-slate-400 border-white/5 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2-Column Layout: Left Cartographic Interactive Map, Right Geological Dossier */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Cartographic Map Canvas with interactive plotted sites (5 Columns) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col h-[520px] relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
                
                <div className="flex items-center justify-between z-10 mb-2">
                  <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Globe2 className="w-3.5 h-3.5 text-emerald-400" />
                    CARTOGRAFÍA GEORREFERENCIADA (COLOMBIA)
                  </span>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Proyección WGS84
                  </span>
                </div>

                {/* Colombia SVG Radar & Stylized Map */}
                <div className="relative flex-1 w-full h-full bg-slate-950/80 rounded-xl border border-emerald-500/10 overflow-hidden flex items-center justify-center p-2">
                  
                  {/* Grid Lines */}
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
                  
                  {/* Stylized Colombia Geographic Outline */}
                  <svg viewBox="0 0 100 100" className="w-full h-full max-h-[460px] drop-shadow-2xl">
                    <defs>
                      <linearGradient id="colombiaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#064e3b" stopOpacity="0.35" />
                        <stop offset="50%" stopColor="#0f766e" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#1e293b" stopOpacity="0.4" />
                      </linearGradient>
                      <filter id="glowPin" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="1.5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>

                    {/* Approximate Polygon for Colombia continental outline & Amazonia/Orinoquia */}
                    <path
                      d="M 28 8 
                         Q 38 4, 48 8 
                         Q 52 14, 58 12 
                         L 68 18 
                         L 62 26 
                         L 68 34 
                         L 85 38 
                         L 94 48 
                         L 88 62 
                         L 72 72 
                         L 64 92 
                         L 52 90 
                         L 48 76 
                         L 36 78 
                         L 26 84 
                         L 20 72 
                         L 22 56 
                         L 16 46 
                         L 24 36 
                         L 26 22 
                         Z"
                      fill="url(#colombiaGrad)"
                      stroke="#10b981"
                      strokeWidth="0.75"
                      strokeDasharray="2 1"
                    />

                    {/* Mountain Cordilleras Schematic Trails (Occidental, Central, Oriental) */}
                    <path d="M 26 70 Q 28 45, 32 25" stroke="#34d399" strokeWidth="0.6" fill="none" opacity="0.4" />
                    <path d="M 32 72 Q 36 48, 40 24" stroke="#34d399" strokeWidth="0.8" fill="none" opacity="0.6" />
                    <path d="M 36 68 Q 44 46, 50 20" stroke="#34d399" strokeWidth="0.8" fill="none" opacity="0.6" />
                    <text x="38" y="52" fill="#34d399" fontSize="2.2" fontFamily="monospace" opacity="0.5">Cord. Oriental</text>
                    <text x="70" y="60" fill="#38bdf8" fontSize="2.2" fontFamily="monospace" opacity="0.5">Cratón Guayanés</text>
                    <text x="48" y="10" fill="#f59e0b" fontSize="2.2" fontFamily="monospace" opacity="0.5">La Guajira (Cerrejón)</text>
                    <text x="24" y="80" fill="#a855f7" fontSize="2.2" fontFamily="monospace" opacity="0.5">Macizo Colombiano</text>

                    {/* Yacimientos Rendered as Interactive Geo Pins */}
                    {filteredYacimientos.map((yac) => {
                      const { x, y } = getMapCoordinates(yac.lat, yac.lng);
                      const isSelected = yac.id === selectedYacimientoId;

                      const pinColor = 
                        yac.categoria === 'paleontologico' ? '#10b981' :
                        yac.categoria === 'mineral_gemas' ? '#06b6d4' :
                        yac.categoria === 'metalico' ? '#f59e0b' :
                        yac.categoria === 'craton_precambrico' ? '#a855f7' : '#ef4444';

                      return (
                        <g 
                          key={yac.id} 
                          onClick={() => setSelectedYacimientoId(yac.id)}
                          className="cursor-pointer transition-all duration-300"
                        >
                          {/* Animated Radar ripple for selected pin */}
                          {isSelected && (
                            <circle
                              cx={x}
                              cy={y}
                              r={6}
                              fill="none"
                              stroke={pinColor}
                              strokeWidth="0.5"
                              className="animate-ping opacity-75 origin-center"
                            />
                          )}

                          {/* Outer glow ring */}
                          <circle
                            cx={x}
                            cy={y}
                            r={isSelected ? 4 : 2.5}
                            fill={pinColor}
                            fillOpacity={isSelected ? 0.35 : 0.15}
                            stroke={pinColor}
                            strokeWidth={isSelected ? 0.8 : 0.4}
                          />

                          {/* Center solid core */}
                          <circle
                            cx={x}
                            cy={y}
                            r={isSelected ? 2 : 1.2}
                            fill={pinColor}
                            filter="url(#glowPin)"
                          />

                          {/* Text Label */}
                          <text
                            x={x + 2.5}
                            y={y + 0.8}
                            fill={isSelected ? '#ffffff' : '#94a3b8'}
                            fontSize={isSelected ? 2.6 : 2}
                            fontWeight={isSelected ? 'bold' : 'normal'}
                            fontFamily="monospace"
                            className="pointer-events-none drop-shadow"
                          >
                            {yac.municipio.split('/')[0].trim()}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Compass Rose Mini HUD */}
                  <div className="absolute bottom-2 left-2 bg-slate-950/90 border border-white/10 p-1.5 rounded text-[8px] font-mono text-slate-400">
                    <div>N ↑ (04°N - 12°N)</div>
                    <div>W ← (67°W - 79°W)</div>
                  </div>
                </div>

                {/* Quick Selection Carousel / List */}
                <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
                  {filteredYacimientos.map((yac) => (
                    <button
                      key={yac.id}
                      onClick={() => setSelectedYacimientoId(yac.id)}
                      className={`px-2 py-1 rounded text-[9px] font-mono whitespace-nowrap border transition-all ${
                        yac.id === selectedYacimientoId
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 font-bold'
                          : 'bg-slate-950 text-slate-400 border-white/5 hover:text-white'
                      }`}
                    >
                      {yac.municipio.split('/')[0].trim()} ({yac.mya < 1 ? '16ka' : `-${yac.mya}Ma`})
                    </button>
                  ))}
                </div>

              </div>
            </div>

            {/* Right: Rich Geological & Scientific Dossier for the selected Yacimiento (7 Columns) */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              
              <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
                
                {/* Header info of selected site */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded text-[9px] font-mono font-bold text-emerald-400 uppercase">
                        {selectedYacimiento.categoriaLabel}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {selectedYacimiento.departamento}, Colombia
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white italic tracking-tight">
                      {selectedYacimiento.nombre}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-slate-900 border border-cyan-500/30 text-cyan-400 rounded-lg text-xs font-mono font-bold">
                      {selectedYacimiento.mya < 1 
                        ? `${(selectedYacimiento.mya * 1000000).toLocaleString()} años atrás` 
                        : `-${selectedYacimiento.mya} Ma`}
                    </span>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-white/5">
                    <span className="text-[9px] text-slate-400 block uppercase">Era Geológica</span>
                    <span className="font-bold text-emerald-400">{selectedYacimiento.eraGeologica}</span>
                  </div>
                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-white/5">
                    <span className="text-[9px] text-slate-400 block uppercase">Período / Época</span>
                    <span className="font-bold text-white truncate block" title={selectedYacimiento.periodoEpoca}>
                      {selectedYacimiento.periodoEpoca.split('(')[0]}
                    </span>
                  </div>
                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-white/5">
                    <span className="text-[9px] text-slate-400 block uppercase">Coordenadas GPS</span>
                    <span className="font-bold text-cyan-400 text-[11px]">
                      {selectedYacimiento.lat.toFixed(2)}°N, {Math.abs(selectedYacimiento.lng).toFixed(2)}°W
                    </span>
                  </div>
                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-white/5">
                    <span className="text-[9px] text-slate-400 block uppercase">Estado Legal</span>
                    <span className="font-bold text-amber-400 text-[10px] truncate block">
                      {selectedYacimiento.estadoConservacion}
                    </span>
                  </div>
                </div>

                {/* Geological Formation & Lithology */}
                <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 space-y-1.5 font-mono text-xs">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">
                      Formación Geológica Huésped:
                    </span>
                    <span className="text-cyan-300 font-semibold">{selectedYacimiento.formacionGeologica}</span>
                  </div>
                  <div className="pt-1 border-t border-white/5">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">
                      Litología & Tipo de Roca:
                    </span>
                    <span className="text-slate-300">{selectedYacimiento.tipoRoca}</span>
                  </div>
                </div>

                {/* Scientific Description */}
                <div className="space-y-1">
                  <h4 className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider">
                    Contexto Científico & Paleogeografía:
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans bg-slate-900/40 p-3 rounded-xl border border-white/5">
                    {selectedYacimiento.descripcionCientifica}
                  </p>
                </div>

                {/* Key Discoveries / Fossils / Minerals */}
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Hallazgos Clave & Fósiles / Especies Famosas:
                  </h4>
                  <div className="space-y-1">
                    {selectedYacimiento.hallazgosClave.map((hallazgo, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs bg-slate-950/80 p-2 rounded-lg border border-white/5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-slate-200">{hallazgo}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Geochemical & Paleoclimate Inferred Indicators */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-950 p-3 rounded-xl border border-white/5 text-[11px] font-mono">
                  <div>
                    <span className="text-[8.5px] text-slate-400 block">O2 Atm. Estimado</span>
                    <span className="text-emerald-400 font-bold">{selectedYacimiento.indicadoresQuimicos.o2Estimado}%</span>
                  </div>
                  <div>
                    <span className="text-[8.5px] text-slate-400 block">CO2 Atm. Estimado</span>
                    <span className="text-red-400 font-bold">{selectedYacimiento.indicadoresQuimicos.co2Estimado} ppm</span>
                  </div>
                  <div>
                    <span className="text-[8.5px] text-slate-400 block">Temp. Paleoclima</span>
                    <span className="text-orange-400 font-bold">{selectedYacimiento.indicadoresQuimicos.temperaturaEstimadaC} °C</span>
                  </div>
                  <div>
                    <span className="text-[8.5px] text-slate-400 block">Frec. Gaia</span>
                    <span className="text-cyan-400 font-bold">{selectedYacimiento.coherenciaGaiaFreq} Hz</span>
                  </div>
                </div>

                {/* Action Buttons: Sync with EarthViewer / Gemini AI Synthesis */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {onSelectEpochMya && (
                    <button
                      onClick={() => onSelectEpochMya(selectedYacimiento.mya)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-mono font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-emerald-500/10"
                    >
                      <Globe2 className="w-4 h-4" />
                      Sincronizar Época en EarthViewer (-{selectedYacimiento.mya} Ma)
                    </button>
                  )}

                  <button
                    onClick={() => handleFetchGeminiInsight()}
                    disabled={isGeminiLoading}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-purple-500/20 disabled:opacity-50"
                  >
                    {isGeminiLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                    {isGeminiLoading ? 'Invocando Gemini...' : 'Inyectar Síntesis Gemini'}
                  </button>
                </div>

                {/* Gemini AI Geoscientific & Mining Inference Panel */}
                <div className="bg-slate-950/90 rounded-xl p-4 border border-purple-500/30 space-y-3 shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
                        <Cpu className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="text-xs font-mono font-bold text-purple-300 uppercase tracking-wider">
                        Motor de Inferencia Gemini (Geociencias & Metalogenia)
                      </h4>
                    </div>
                    {geminiInsight && (
                      <button
                        onClick={() => handleFetchGeminiInsight()}
                        disabled={isGeminiLoading}
                        className="text-[10px] text-purple-400 hover:text-purple-300 font-mono flex items-center gap-1"
                      >
                        <RefreshCw className={`w-3 h-3 ${isGeminiLoading ? 'animate-spin' : ''}`} /> Regenerar
                      </button>
                    )}
                  </div>

                  {/* Custom question input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customQuestion}
                      onChange={(e) => setCustomQuestion(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleFetchGeminiInsight(customQuestion)}
                      placeholder="Consultar a Gemini: ej. ¿Cuál es el modelo de fluidos hidrotermales y trampas estructurales?"
                      className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 font-mono"
                    />
                    <button
                      onClick={() => handleFetchGeminiInsight(customQuestion)}
                      disabled={isGeminiLoading || !customQuestion.trim()}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Consultar
                    </button>
                  </div>

                  {/* Gemini Result Box */}
                  {isGeminiLoading && (
                    <div className="flex items-center justify-center gap-2 py-6 text-purple-300 text-xs font-mono">
                      <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                      Generando síntesis geocientífica y metalogenética con Gemini 2.5 Flash...
                    </div>
                  )}

                  {geminiError && (
                    <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-lg text-xs text-red-300 font-mono">
                      {geminiError}
                    </div>
                  )}

                  {geminiInsight && !isGeminiLoading && (
                    <div className="space-y-2">
                      <div className="p-3 bg-purple-950/20 border border-purple-500/20 rounded-xl text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                        {geminiInsight}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-purple-400/80 font-mono">
                          Modelo: Gemini 2.5 Flash • Contexto Geológico Colombiano
                        </span>
                        <button
                          onClick={handleSaveInsightToNotes}
                          className="px-2.5 py-1 bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 border border-purple-500/30 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1"
                        >
                          <BookOpen className="w-3 h-3" />
                          {insightSavedFeedback ? '¡Guardado en Bitácora!' : 'Guardar Análisis en Bitácora'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Field Notes Logger for this Yacimiento */}
                <form onSubmit={handleSaveFieldNote} className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-400">Registrar Apunte de Campo para este Yacimiento:</span>
                    {noteSavedFeedback && (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Guardado en Bitácora
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={fieldNoteText}
                      onChange={(e) => setFieldNoteText(e.target.value)}
                      placeholder={`Anotar observación o dato de muestreo en ${selectedYacimiento.municipio}...`}
                      className="flex-1 bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 font-mono"
                    />
                    <button
                      type="submit"
                      disabled={!fieldNoteText.trim()}
                      className="px-3 py-1.5 bg-cyan-500 text-slate-950 hover:brightness-110 disabled:opacity-50 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-1"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Anotar
                    </button>
                  </div>
                </form>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* Main Tab 2: Scientific Equations & Radiometric Dating Models */}
      {activeTabSub === 'ecuaciones' && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white italic tracking-tight">
                  ECUACIONES MATEMÁTICAS Y MODELOS DE DATACIÓN RADIOMÉTRICA
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Fundamentos matemáticos y geoquímicos aplicados en la comprobación geocronológica y paleoclimática de Colombia.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const csv = exportEquationsToCsv(ECUACIONES_CIENTIFICAS_COLOMBIA);
                  downloadCsvFile(csv, `Ecuaciones_Modelos_Colombia_${new Date().toISOString().substring(0, 10)}.csv`);
                }}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-cyan-600/20"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Exportar CSV Ecuaciones
              </button>
              <button
                onClick={() => setIsExportModalOpen(true)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
              >
                <FileText className="w-3.5 h-3.5" />
                Dossier Completo PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ECUACIONES_CIENTIFICAS_COLOMBIA.map((eq) => (
              <div key={eq.id} className="bg-slate-950/90 p-5 rounded-xl border border-white/10 space-y-3 hover:border-cyan-500/40 transition-all">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 text-[9px] font-mono rounded font-bold uppercase">
                    {eq.id} • {eq.disciplina}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">{eq.nombre}</h4>
                
                {/* Standard Math Formula Display */}
                <div className="bg-slate-900 p-3 rounded-lg border border-cyan-500/30 text-center font-mono text-cyan-300 text-xs md:text-sm font-bold">
                  {eq.formulaTexto}
                </div>

                {/* Formula in Computational Spreadsheet Format */}
                <div className="bg-slate-950 p-2 rounded-lg border border-white/5 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400">Sintaxis Hoja de Cálculo:</span>
                  <code className="text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    {eq.formulaExcel}
                  </code>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  <strong>Variables:</strong> {eq.variables}
                </p>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  <strong>Constantes:</strong> {eq.constantes}
                </p>
                <div className="p-2.5 bg-emerald-950/30 border border-emerald-500/20 rounded-lg text-xs text-emerald-300 font-sans">
                  <strong>Yacimientos de Aplicación Directa:</strong> {eq.yacimientosAplicacion}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Tab 3: Chronostratigraphic Column */}
      {activeTabSub === 'estratigrafia' && (
        <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white italic tracking-tight">
                  COLUMNA ESTRATIGRÁFICA INTEGRAL DE COLOMBIA
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Secuencia cronológica de las formaciones geológicas y yacimientos nacionales.
                </p>
              </div>
            </div>
          </div>

          <div className="relative border-l-2 border-emerald-500/30 ml-4 pl-6 space-y-6">
            {YACIMIENTOS_COLOMBIA_DATA.slice().sort((a, b) => b.mya - a.mya).map((yac) => (
              <div key={yac.id} className="relative group">
                {/* Node dot on timeline */}
                <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-slate-950 border-2 border-emerald-400 group-hover:bg-emerald-400 transition-colors" />

                <div className="bg-slate-950/80 p-3.5 rounded-xl border border-white/5 group-hover:border-emerald-500/30 transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {yac.mya < 1 ? '16.000 Años (Pleistoceno)' : `-${yac.mya} Ma (${yac.eraGeologica})`}
                    </span>
                    <span className="px-2 py-0.5 bg-white/5 rounded text-[9px] font-mono text-slate-400">
                      {yac.municipio}, {yac.departamento}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white">{yac.nombre}</h4>
                  <p className="text-xs text-emerald-300 font-mono mt-0.5">{yac.formacionGeologica}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{yac.tipoRoca}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export Dossier Modal (CSV / PDF) */}
      <ExportDossierModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        userEmail="jhoanacabana16@gmail.com"
      />

    </div>
  );
};
