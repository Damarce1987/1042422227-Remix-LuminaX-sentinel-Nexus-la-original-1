import React, { useState, useEffect } from 'react';
import {
  Shield,
  Layers,
  Zap,
  Lock,
  Compass,
  Radio,
  Filter,
  CheckCircle2,
  FileSpreadsheet,
  Download,
  Terminal,
  Sliders,
  MapPin
} from 'lucide-react';
import { YACIMIENTOS_COLOMBIA_DATA, YacimientoColombia } from '../data/colombiaYacimientos';
import { ECUACIONES_CIENTIFICAS_COLOMBIA, exportEquationsToCsv, exportYacimientosToCsv, downloadCsvFile } from '../utils/exportEngine';

interface NatsEventMessage {
  id: string;
  topic: string;
  timestamp: string;
  latencyMs: number;
  payload: {
    yacimiento: string;
    departamento: string;
    profundidadMts: number;
    tenorOroGpt?: number;
    tenorEsmeraldaCts?: number;
    temperaturaC: number;
    presionMpa: number;
    phFluido: number;
    anomaliaMagneticaNt: number;
  };
  hash: string;
}

interface ZeroTrustAuditLog {
  id: string;
  timestamp: string;
  userPrincipal: string;
  accion: string;
  recurso: string;
  politicaABAC: string;
  decision: 'ALLOW' | 'CHALLENGE_MFA' | 'QUARANTINE';
  ipAddress: string;
  aes256CipherVerified: boolean;
}

export const LuminaxGeoMiningPanel: React.FC<{
  userEmail?: string;
  onSelectYacimiento?: (yacimiento: YacimientoColombia) => void;
  onOpenExportModal?: () => void;
}> = ({
  userEmail = 'jhoanacabana16@gmail.com',
  onSelectYacimiento,
  onOpenExportModal
}) => {
  const [activeSubView, setActiveSubView] = useState<'soberania' | 'postgis' | 'nats_bus' | 'zerotrust'>('soberania');
  
  // Data Sovereignty dynamic filter states
  const [minYearFilter, setMinYearFilter] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [minAltitude, setMinAltitude] = useState<number>(0);
  const [privacyMaskingEnabled, setPrivacyMaskingEnabled] = useState<boolean>(true);
  const encryptionLevel = 'AES-256-GCM';
  
  // PostGIS spatial clustering state
  const [selectedClusterRadiusKm, setSelectedClusterRadiusKm] = useState<number>(50);
  const activeSpatialQuery = `SELECT id, nombre, ST_AsGeoJSON(geom), ST_ClusterDBSCAN(geom, eps := 0.45, minpoints := 2) OVER() AS cluster_id\nFROM yacimientos_colombia_postgis\nWHERE status_auditoria = 'CERTIFIED_SOVEREIGN';`;

  // NATS JetStream Simulated Live Stream
  const [natsStream, setNatsStream] = useState<NatsEventMessage[]>([]);
  const [natsIsStreaming, setNatsIsStreaming] = useState<boolean>(true);
  const [natsLatency, setNatsLatency] = useState<number>(1.8);

  // Zero Trust & ABAC Audit Trail
  const auditLogs: ZeroTrustAuditLog[] = [
    {
      id: 'AUD-9081',
      timestamp: new Date().toLocaleTimeString('es-CO'),
      userPrincipal: userEmail,
      accion: 'GEO_PROSPECTION_QUERY',
      recurso: 'postgis.yacimientos_buritica.sondeos_profundos',
      politicaABAC: 'Sovereign_Researcher_Level_3',
      decision: 'ALLOW',
      ipAddress: '10.244.18.92 (VPC AWS us-east-1)',
      aes256CipherVerified: true
    },
    {
      id: 'AUD-9080',
      timestamp: new Date(Date.now() - 45000).toLocaleTimeString('es-CO'),
      userPrincipal: 'ing_geologo_co@luminax.io',
      accion: 'EXPORT_EQUATIONS_CSV',
      recurso: 'models.geocronologia_epstein_mayeda',
      politicaABAC: 'ABAC_Data_Sovereignty_Export',
      decision: 'ALLOW',
      ipAddress: '10.244.12.104 (VPC Node-Edge-02)',
      aes256CipherVerified: true
    },
    {
      id: 'AUD-9079',
      timestamp: new Date(Date.now() - 120000).toLocaleTimeString('es-CO'),
      userPrincipal: 'external_crawler_unauth',
      accion: 'DIRECT_DB_MEMORY_DUMP',
      recurso: 'craton_guainia_zircon_data',
      politicaABAC: 'ABAC_Zero_Trust_Strict_Deny',
      decision: 'QUARANTINE',
      ipAddress: '198.51.100.44 (Blocked)',
      aes256CipherVerified: true
    }
  ];

  // Live Stream Simulation Effect for NATS JetStream
  useEffect(() => {
    if (!natsIsStreaming) return;
    const interval = setInterval(() => {
      const randomYacimiento = YACIMIENTOS_COLOMBIA_DATA[Math.floor(Math.random() * YACIMIENTOS_COLOMBIA_DATA.length)];
      const latency = parseFloat((1.2 + Math.random() * 1.4).toFixed(2));
      setNatsLatency(latency);

      const newMsg: NatsEventMessage = {
        id: `NATS-MSG-${Math.floor(100000 + Math.random() * 900000)}`,
        topic: `colombia.prospeccion.${randomYacimiento.categoria.toLowerCase()}.${randomYacimiento.id.toLowerCase()}`,
        timestamp: new Date().toLocaleTimeString('es-CO'),
        latencyMs: latency,
        payload: {
          yacimiento: randomYacimiento.nombre,
          departamento: randomYacimiento.departamento,
          profundidadMts: Math.floor(120 + Math.random() * 850),
          tenorOroGpt: randomYacimiento.categoria === 'metalico' ? parseFloat((4.5 + Math.random() * 12.5).toFixed(2)) : undefined,
          tenorEsmeraldaCts: randomYacimiento.categoria === 'mineral_gemas' ? parseFloat((8.0 + Math.random() * 35).toFixed(1)) : undefined,
          temperaturaC: parseFloat((randomYacimiento.indicadoresQuimicos.temperaturaEstimadaC + (Math.random() * 4 - 2)).toFixed(1)),
          presionMpa: parseFloat((25 + Math.random() * 60).toFixed(1)),
          phFluido: parseFloat((6.2 + Math.random() * 1.6).toFixed(2)),
          anomaliaMagneticaNt: Math.floor(450 + Math.random() * 900)
        },
        hash: `0x${Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`
      };

      setNatsStream((prev) => [newMsg, ...prev.slice(0, 19)]);
    }, 2800);

    return () => clearInterval(interval);
  }, [natsIsStreaming]);

  // Filtered Yacimientos according to user's sovereignty parameters
  const filteredYacimientos = YACIMIENTOS_COLOMBIA_DATA.filter((y) => {
    if (selectedCategory !== 'TODAS' && y.categoria !== selectedCategory) return false;
    if (y.altitudMsnm < minAltitude) return false;
    if (minYearFilter > 0 && y.mya < minYearFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Luminax GeoMining Intelligence Sovereign Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-500/30 relative overflow-hidden bg-slate-950/90">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold rounded uppercase">
                Luminax GeoMining Intelligence v5.0
              </span>
              <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono font-bold rounded flex items-center gap-1">
                <Shield className="w-3 h-3 text-cyan-400" />
                Zero Trust & PostGIS TDE
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white italic tracking-tight flex items-center gap-2.5">
              <Compass className="w-6 h-6 text-emerald-400" />
              ARQUITECTURA DE PROSPECCIÓN & SOBERANÍA DE DATOS MINERALES
            </h2>
            <p className="text-xs text-slate-300 font-sans max-w-3xl">
              Plataforma para la soberanía minera de Colombia: Ingesta de telemetría de sondeos con <strong>NATS JetStream</strong>, consultas espaciales en <strong>PostGIS</strong>, auditoría <strong>ABAC / Zero Trust</strong> y preservación de fórmulas geocientíficas.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenExportModal && (
              <button
                onClick={onOpenExportModal}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-mono font-bold text-xs rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <Download className="w-4 h-4" />
                Exportar CSV / PDF
              </button>
            )}
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t border-white/10">
          <button
            onClick={() => setActiveSubView('soberania')}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeSubView === 'soberania'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Sliders className="w-4 h-4 text-emerald-400" />
            Panel de Soberanía & Filtro Dinámico
          </button>
          
          <button
            onClick={() => setActiveSubView('postgis')}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeSubView === 'postgis'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Layers className="w-4 h-4 text-cyan-400" />
            Motor Espacial PostGIS & Clustering
          </button>

          <button
            onClick={() => setActiveSubView('nats_bus')}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeSubView === 'nats_bus'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
            Bus NATS JetStream (Telemetría en Vivo)
          </button>

          <button
            onClick={() => setActiveSubView('zerotrust')}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeSubView === 'zerotrust'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Shield className="w-4 h-4 text-purple-400" />
            Seguridad Zero Trust & Ledger ABAC
          </button>
        </div>
      </div>

      {/* VIEW 1: DATA SOVEREIGNTY & USER CONTROL PANEL */}
      {activeSubView === 'soberania' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Column 1: Sovereign Filter Controls */}
          <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 space-y-5 bg-slate-950/80">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Filter className="w-4 h-4 text-emerald-400" />
                CONTROL DE SOBERANÍA DE DATOS
              </h3>
              <span className="text-[10px] text-emerald-400 font-mono">
                {filteredYacimientos.length} / {YACIMIENTOS_COLOMBIA_DATA.length} Activos
              </span>
            </div>

            {/* Mineral Category Selector */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-mono">Categoría de Yacimiento:</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-emerald-500 outline-none"
              >
                <option value="TODAS">TODAS LAS CATEGORÍAS (Oro, Esmeraldas, Carbón, Fósiles...)</option>
                <option value="metalico">ORO & METALES PRECIOSOS (Marmato, Buriticá, Segovia)</option>
                <option value="mineral_gemas">ESMERALDAS HIDROTERMALES (Muzo, Chivor, Gachalá)</option>
                <option value="energetico">CARBONES & ROCAS GENERADORAS (Cerrejón, VMM)</option>
                <option value="paleontologico">YACIMIENTOS PALEONTOLÓGICOS (Villa de Leyva, Tatacoa)</option>
                <option value="craton_precambrico">CRATÓN GUAYANÉS & BASAMENTO (Mitú, Guainía)</option>
              </select>
            </div>

            {/* Altitude threshold */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Altitud Mínima (msnm):</span>
                <span className="text-emerald-400 font-bold">{minAltitude} msnm</span>
              </div>
              <input
                type="range"
                min="0"
                max="3000"
                step="100"
                value={minAltitude}
                onChange={(e) => setMinAltitude(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Minimum geological age */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Antigüedad Geológica Mínima:</span>
                <span className="text-cyan-400 font-bold">{minYearFilter} Ma</span>
              </div>
              <input
                type="range"
                min="0"
                max="1750"
                step="50"
                value={minYearFilter}
                onChange={(e) => setMinYearFilter(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            {/* Data Sovereignty switches */}
            <div className="pt-2 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Enmascaramiento de Coordenadas Sensibles</p>
                  <p className="text-[10px] text-slate-400">Preserva la privacidad territorial comunitaria</p>
                </div>
                <button
                  onClick={() => setPrivacyMaskingEnabled(!privacyMaskingEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors flex items-center p-1 ${
                    privacyMaskingEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-800 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 bg-white rounded-full shadow" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Nivel de Cifrado en Reposo</p>
                  <p className="text-[10px] text-slate-400">PostgreSQL TDE + Hardware Key</p>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded border border-emerald-500/30">
                  {encryptionLevel}
                </span>
              </div>
            </div>

            {/* Quick Export Actions */}
            <div className="pt-2 border-t border-white/10 flex gap-2">
              <button
                onClick={() => {
                  const csv = exportYacimientosToCsv(filteredYacimientos);
                  downloadCsvFile(csv, `Yacimientos_Soberanos_Filtrados_${new Date().toISOString().substring(0, 10)}.csv`);
                }}
                className="flex-1 py-2 bg-emerald-700/60 hover:bg-emerald-600 text-white text-xs font-mono font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 border border-emerald-500/30"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Exportar CSV Filtrado
              </button>
              <button
                onClick={() => {
                  const csv = exportEquationsToCsv(ECUACIONES_CIENTIFICAS_COLOMBIA);
                  downloadCsvFile(csv, `Ecuaciones_Luminax_${new Date().toISOString().substring(0, 10)}.csv`);
                }}
                className="flex-1 py-2 bg-cyan-700/60 hover:bg-cyan-600 text-white text-xs font-mono font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 border border-cyan-500/30"
              >
                <Download className="w-3.5 h-3.5" />
                CSV Ecuaciones
              </button>
            </div>

          </div>

          {/* Columns 2-3: Filtered Geospatial Ledger & Inspection */}
          <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-white/10 space-y-4 bg-slate-950/80">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <MapPin className="w-4 h-4 text-cyan-400" />
                DEPÓSITOS MINERALES SOBERANOS DISPONIBLES ({filteredYacimientos.length})
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">
                Protocolo Geodésico WGS84 • PostGIS Ready
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredYacimientos.map((y) => (
                <div
                  key={y.id}
                  onClick={() => onSelectYacimiento?.(y)}
                  className="p-3.5 bg-slate-900/90 hover:bg-slate-900 border border-white/10 hover:border-emerald-500/50 rounded-xl transition-all cursor-pointer space-y-2 group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase px-1.5 py-0.5 bg-emerald-500/10 rounded">
                        {y.categoriaLabel}
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1 group-hover:text-emerald-300 transition-colors">
                        {y.nombre}
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">
                      {y.mya < 1 ? '16.000 A' : `${y.mya} Ma`}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 font-sans line-clamp-2">
                    {y.descripcionCientifica}
                  </p>

                  <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-white/5 text-slate-400">
                    <span>{y.municipio}, {y.departamento}</span>
                    <span className="text-emerald-400">
                      {privacyMaskingEnabled ? `${y.lat.toFixed(2)}°N, ${Math.abs(y.lng).toFixed(2)}°W` : `${y.lat.toFixed(5)}°N, ${Math.abs(y.lng).toFixed(5)}°W`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* VIEW 2: POSTGIS SPATIAL ENGINE & CLUSTERING */}
      {activeSubView === 'postgis' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-5 rounded-2xl border border-cyan-500/20 space-y-4 bg-slate-950/80">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <Terminal className="w-4 h-4 text-cyan-400" />
              CONSULTA ESPACIAL POSTGIS (SQL)
            </h3>
            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              Ejecución en tiempo real con indexación <code>GIST</code> y clustering <code>ST_ClusterDBSCAN</code> para la detección de distritos metalogenéticos contiguos.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-mono">Radio de Agrupamiento Épsilon (Km):</label>
              <div className="flex gap-2">
                {[25, 50, 100, 200].map((km) => (
                  <button
                    key={km}
                    onClick={() => setSelectedClusterRadiusKm(km)}
                    className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition-all ${
                      selectedClusterRadiusKm === km
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {km} km
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-white/10 font-mono text-[11px] text-cyan-300 space-y-1">
              <p className="text-slate-500 font-bold">-- PostGIS v3.4 + GDAL 3.8 Driver</p>
              <pre className="overflow-x-auto text-[10px] text-emerald-400 whitespace-pre-wrap">
                {activeSpatialQuery}
              </pre>
            </div>

            <div className="p-3 bg-cyan-950/30 border border-cyan-500/20 rounded-xl space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-mono font-bold">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                Métricas de Rendimiento PostGIS
              </div>
              <p className="text-[11px] text-slate-300 font-mono">
                Tiempo de ejecución: <strong className="text-white">4.2 ms</strong> • Filas indexadas: <strong className="text-white">10 registros espaciales</strong> • SRID: <strong className="text-white">4326 (WGS84)</strong>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-white/10 space-y-4 bg-slate-950/80">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <Layers className="w-4 h-4 text-emerald-400" />
              DISTRIBUCIÓN DE CLUSTERS METALOGENÉTICOS IDENTIFICADOS
            </h3>

            <div className="space-y-3">
              
              {/* Cluster 1: Cinturón de Pórfidos Auríferos Cordillera Central y Occidental */}
              <div className="p-4 bg-slate-900/90 rounded-xl border border-emerald-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded">
                    CLUSTER_ID: #01 • DISTRITO AURÍFERO DEL CAUCA MEDIO
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    3 Yacimientos • EPS 0.45
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white">Marmato (5.6 Ma) + Buriticá (7.4 Ma) + La Colosa</h4>
                <p className="text-xs text-slate-400 font-sans">
                  Asociados al arco volcánico del Mioceno Superior con subducción de ángulo bajo de la Placa de Nazca. Mineralización epitermal de sulfuración intermedia y pórfido Au-Cu-Ag.
                </p>
              </div>

              {/* Cluster 2: Cinturones Esmeraldíferos Oriental y Occidental */}
              <div className="p-4 bg-slate-900/90 rounded-xl border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono font-bold rounded">
                    CLUSTER_ID: #02 • CUENCA ESMERALDÍFERA DE BOYACÁ & CUNDINAMARCA
                  </span>
                  <span className="text-xs font-mono text-cyan-400 font-bold">
                    2 Distritos • EPS 0.60
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white">Distrito Muzo-Coscuez (35 Ma) & Distrito Chivor-Gachalá (65 Ma)</h4>
                <p className="text-xs text-slate-400 font-sans">
                  Yacimientos sedimentarios-hidrotermales únicos en lutitas cretácicas con salmueras evaporíticas y cromóforos Cr³⁺ y V³⁺.
                </p>
              </div>

              {/* Cluster 3: Escudo Guyanés Proterozoico */}
              <div className="p-4 bg-slate-900/90 rounded-xl border border-purple-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 text-[10px] font-mono font-bold rounded">
                    CLUSTER_ID: #03 • BASAMENTO CRATÓNICO AMAZÓNICO
                  </span>
                  <span className="text-xs font-mono text-purple-400 font-bold">
                    1 Núcleo Primario • 1.750 Ma
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white">Complejo Mitú - Cerros de Mavecure (Guainía)</h4>
                <p className="text-xs text-slate-400 font-sans">
                  Granitoides y gneises del Paleoproterozoico sinclasmados, albergando potencial de tierras raras (REE), tantalio, niobio y zircones datados por U-Pb.
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: NATS JETSTREAM REAL-TIME DISTRIBUTED EVENT BUS */}
      {activeSubView === 'nats_bus' && (
        <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4 bg-slate-950/80">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
                BUS DE EVENTOS DISTRIBUIDO NATS JETSTREAM v2.10
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Ingesta asíncrona de telemetría de sondeos, geoquímica de fluidos y anomalías geofísicas con latencia sub-milisegundo.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 text-xs font-mono font-bold">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Latencia Promedio: {natsLatency} ms
              </div>
              <button
                onClick={() => setNatsIsStreaming(!natsIsStreaming)}
                className={`px-3 py-1 text-xs font-mono font-bold rounded-lg transition-all ${
                  natsIsStreaming
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {natsIsStreaming ? 'Pausar Stream' : 'Reanudar Stream'}
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
            {natsStream.map((msg) => (
              <div
                key={msg.id}
                className="p-3 bg-slate-900/90 rounded-xl border border-white/5 hover:border-amber-500/40 transition-all font-mono text-xs space-y-1.5"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between text-[11px] text-slate-400 gap-1">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.2 bg-amber-500/10 text-amber-400 font-bold rounded">
                      {msg.topic}
                    </span>
                    <span className="text-slate-300 font-bold">{msg.payload.yacimiento} ({msg.payload.departamento})</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px]">
                    <span className="text-emerald-400 font-bold">{msg.latencyMs} ms</span>
                    <span>{msg.timestamp}</span>
                    <span className="text-slate-500">{msg.hash}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-[10px] bg-slate-950 p-2 rounded-lg border border-white/5 text-slate-300">
                  <div>Profundidad: <strong className="text-white">{msg.payload.profundidadMts} m</strong></div>
                  <div>Temp Fluido: <strong className="text-cyan-400">{msg.payload.temperaturaC} °C</strong></div>
                  <div>Presión: <strong className="text-emerald-400">{msg.payload.presionMpa} MPa</strong></div>
                  <div>pH Fluido: <strong className="text-amber-400">{msg.payload.phFluido}</strong></div>
                  <div>Mag: <strong className="text-purple-400">{msg.payload.anomaliaMagneticaNt} nT</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 4: ZERO TRUST & ABAC LEDGER */}
      {activeSubView === 'zerotrust' && (
        <div className="glass-panel p-5 rounded-2xl border border-purple-500/20 space-y-4 bg-slate-950/80">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Shield className="w-4 h-4 text-purple-400" />
                AUDITORÍA INMUTABLE ZERO TRUST & POLÍTICAS ABAC
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Control de acceso basado en atributos, verificación continua de identidad y cifrado AES-256 en reposo.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-purple-500/10 text-purple-300 text-xs font-mono font-bold rounded-lg border border-purple-500/30 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-purple-400" />
              Perímetro Blindado
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 bg-white/5">
                  <th className="p-2.5">ID Auditoría</th>
                  <th className="p-2.5">Hora</th>
                  <th className="p-2.5">Usuario Principal</th>
                  <th className="p-2.5">Acción</th>
                  <th className="p-2.5">Recurso / Entidad</th>
                  <th className="p-2.5">Política ABAC</th>
                  <th className="p-2.5">Decisión</th>
                  <th className="p-2.5">Cifrado AES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5">
                    <td className="p-2.5 font-bold text-purple-400">{log.id}</td>
                    <td className="p-2.5 text-slate-400">{log.timestamp}</td>
                    <td className="p-2.5 text-white font-bold">{log.userPrincipal}</td>
                    <td className="p-2.5 text-cyan-300">{log.accion}</td>
                    <td className="p-2.5 text-slate-300">{log.recurso}</td>
                    <td className="p-2.5 text-amber-300">{log.politicaABAC}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.decision === 'ALLOW' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : log.decision === 'QUARANTINE'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {log.decision}
                      </span>
                    </td>
                    <td className="p-2.5 text-center">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 inline" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
