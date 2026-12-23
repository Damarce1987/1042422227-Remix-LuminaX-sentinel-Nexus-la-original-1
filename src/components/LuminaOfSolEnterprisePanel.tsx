import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Lock,
  Building2,
  Server,
  Globe2,
  Sliders,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle,
  Workflow,
  RefreshCw,
  Terminal,
  Zap,
  TrendingUp,
  Download
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface OffshoreNode {
  id: string;
  name: string;
  jurisdiction: string;
  flag: string;
  latencyMs: number;
  status: 'active' | 'syncing' | 'stealth';
  privacyScore: number;
  l7FirewallStatus: string;
  encryption: string;
  assetPoolEur: number;
}

interface FinancialTransaction {
  id: string;
  timestamp: string;
  sourceJurisdiction: string;
  destJurisdiction: string;
  amount: number;
  currency: 'CHF' | 'EUR' | 'USD' | 'XAU';
  hashCommitment: string;
  stealthToken: string;
  verified: boolean;
  type: 'Liquidación Segregada' | 'Rebalanceo Offshore' | 'Custodia Fiduciaria';
}

interface SilentAuditLog {
  id: string;
  epochTimestamp: string;
  subsystem: string;
  eventSignature: string;
  merkleRoot: string;
  level: 'AUDIT_OK' | 'ENCLAVE_DISPATCH' | 'ANOMALY_BLOCKED';
  maskedActor: string;
}

const INITIAL_OFFSHORE_NODES: OffshoreNode[] = [
  {
    id: 'NODE-CH-01',
    name: 'Helvetia Alpine Enclave',
    jurisdiction: 'Zúrich, Suiza (FINMA Privacy)',
    flag: '🇨🇭',
    latencyMs: 14.2,
    status: 'active',
    privacyScore: 99.8,
    l7FirewallStatus: 'WAF Anycast L7 Strict',
    encryption: 'AES-256-GCM + Kyber Post-Quantum',
    assetPoolEur: 42800000
  },
  {
    id: 'NODE-IS-02',
    name: 'Nordic Geothermal Bastion',
    jurisdiction: 'Reikiavik, Islandia (Data Freedom)',
    flag: '🇮🇸',
    latencyMs: 22.8,
    status: 'active',
    privacyScore: 99.4,
    l7FirewallStatus: 'Zero-Trace Deep Packet Filtering',
    encryption: 'ChaCha20-Poly1305 Blinded',
    assetPoolEur: 28500000
  },
  {
    id: 'NODE-SG-03',
    name: 'Singa Straits Vault',
    jurisdiction: 'Singapur (MAS Offshore Gateway)',
    flag: '🇸🇬',
    latencyMs: 38.5,
    status: 'active',
    privacyScore: 98.6,
    l7FirewallStatus: 'Anycast Anti-DDoS 4.2 Tbps',
    encryption: 'AES-256-GCM Hardware HSM',
    assetPoolEur: 35100000
  },
  {
    id: 'NODE-LI-04',
    name: 'Vaduz Trust Reserve',
    jurisdiction: 'Vaduz, Liechtenstein (Asset Shield)',
    flag: '🇱🇮',
    latencyMs: 16.9,
    status: 'stealth',
    privacyScore: 99.9,
    l7FirewallStatus: 'Air-Gapped Proxy Layer',
    encryption: 'ECDSA P-384 + Multi-Party Computation',
    assetPoolEur: 52000000
  },
  {
    id: 'NODE-PA-05',
    name: 'Isthmus Pacific Core',
    jurisdiction: 'Ciudad de Panamá (Offshore Registry)',
    flag: '🇵🇦',
    latencyMs: 44.1,
    status: 'active',
    privacyScore: 97.5,
    l7FirewallStatus: 'BGP Anycast Stealth Multiplex',
    encryption: 'AES-256-CTR + HMAC-SHA512',
    assetPoolEur: 19400000
  }
];

const INITIAL_TRANSACTIONS: FinancialTransaction[] = [
  {
    id: 'TX-OFFSHORE-9481',
    timestamp: '2026-09-11 18:04:12',
    sourceJurisdiction: 'Zúrich, Suiza',
    destJurisdiction: 'Vaduz, Liechtenstein',
    amount: 1450000,
    currency: 'CHF',
    hashCommitment: '0x8f2a99c43b9e1107...a812',
    stealthToken: 'TKN-DYN-4982-ZKP',
    verified: true,
    type: 'Custodia Fiduciaria'
  },
  {
    id: 'TX-OFFSHORE-9482',
    timestamp: '2026-09-11 18:11:45',
    sourceJurisdiction: 'Singapur',
    destJurisdiction: 'Reikiavik, Islandia',
    amount: 890000,
    currency: 'EUR',
    hashCommitment: '0x3c7104b281f9a002...94ef',
    stealthToken: 'TKN-DYN-7102-ZKP',
    verified: true,
    type: 'Rebalanceo Offshore'
  },
  {
    id: 'TX-OFFSHORE-9483',
    timestamp: '2026-09-11 18:18:29',
    sourceJurisdiction: 'Vaduz, Liechtenstein',
    destJurisdiction: 'Zúrich, Suiza',
    amount: 3200000,
    currency: 'USD',
    hashCommitment: '0x9920d3f841b52a33...cb71',
    stealthToken: 'TKN-DYN-9921-ZKP',
    verified: true,
    type: 'Liquidación Segregada'
  }
];

const INITIAL_AUDIT_LOGS: SilentAuditLog[] = [
  {
    id: 'LOG-881',
    epochTimestamp: '1789178400.104',
    subsystem: 'GO-ROUTER:anycast.mesh',
    eventSignature: 'SIG_PROXY_ROTATION_STATIONARY_OK',
    merkleRoot: '0x44f128...88ab',
    level: 'AUDIT_OK',
    maskedActor: 'ANON-SUB-9204A'
  },
  {
    id: 'LOG-882',
    epochTimestamp: '1789178430.491',
    subsystem: 'ENCLAVE:swiss.vault.ch',
    eventSignature: 'SIG_OFFSHORE_REBALANCE_HOMOMORPHIC_PASS',
    merkleRoot: '0x81c992...33cd',
    level: 'ENCLAVE_DISPATCH',
    maskedActor: 'ANON-VAULT-K8'
  },
  {
    id: 'LOG-883',
    epochTimestamp: '1789178460.912',
    subsystem: 'L7-WAF:cloudflare.anycast',
    eventSignature: 'REJECT_SUSPICIOUS_GEO_CORRELATION',
    merkleRoot: '0x00ba91...7710',
    level: 'ANOMALY_BLOCKED',
    maskedActor: 'HOSTILE-PROBE-BLOCKED'
  },
  {
    id: 'LOG-884',
    epochTimestamp: '1789178490.220',
    subsystem: 'ZKP-AUTH:totp.rotation',
    eventSignature: 'DYNAMIC_TOKEN_DISPATCH_SUCCESS',
    merkleRoot: '0x6e210a...19ff',
    level: 'AUDIT_OK',
    maskedActor: 'ANON-SUB-7711B'
  }
];

interface LuminaOfSolEnterprisePanelProps {
  userEmail: string;
}

export const LuminaOfSolEnterprisePanel: React.FC<LuminaOfSolEnterprisePanelProps> = ({ userEmail }) => {
  // Iceberg Architecture State: 'visible' (Capa Visible Profesional) vs 'invisible' (Núcleo Interno Invisible)
  const [icebergLayer, setIcebergLayer] = useState<'visible' | 'invisible'>('visible');
  
  // Data Frequency Filter (Hz & Jitter Dispersion)
  const [dataFrequencyHz, setDataFrequencyHz] = useState<number>(60);
  const [jitterMitigation, setJitterMitigation] = useState<boolean>(true);
  const [metadataSuppression, setMetadataSuppression] = useState<boolean>(true);

  // Financial Transaction State
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(INITIAL_TRANSACTIONS);
  const [nodes] = useState<OffshoreNode[]>(INITIAL_OFFSHORE_NODES);
  const [auditLogs, setAuditLogs] = useState<SilentAuditLog[]>(INITIAL_AUDIT_LOGS);

  // Form for New Encrypted Transaction
  const [txAmount, setTxAmount] = useState<number>(250000);
  const [txCurrency, setTxCurrency] = useState<'CHF' | 'EUR' | 'USD' | 'XAU'>('CHF');
  const [txSource, setTxSource] = useState<string>('NODE-CH-01');
  const [txDest, setTxDest] = useState<string>('NODE-LI-04');
  const [txType, setTxType] = useState<'Liquidación Segregada' | 'Rebalanceo Offshore' | 'Custodia Fiduciaria'>('Liquidación Segregada');
  const [isProcessingTx, setIsProcessingTx] = useState<boolean>(false);
  const [txFeedback, setTxFeedback] = useState<string | null>(null);

  // Dynamic Token / Identity Masking State
  const [currentDynamicToken, setCurrentDynamicToken] = useState<string>('ZKP-7749-X9A');
  const [tokenCountdown, setTokenCountdown] = useState<number>(30);
  const [stealthMode, setStealthMode] = useState<boolean>(true);

  // Roadmap Phase Tracking
  const [activeRoadmapStep, setActiveRoadmapStep] = useState<number>(4);

  // Refresh dynamic token every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setTokenCountdown(prev => {
        if (prev <= 1) {
          const newToken = `ZKP-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
          setCurrentDynamicToken(newToken);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Total Assets Calculated
  const totalOffshorePoolEur = useMemo(() => {
    return nodes.reduce((acc, n) => acc + n.assetPoolEur, 0);
  }, [nodes]);

  // Traffic / Latency Simulation Chart Data based on frequency
  const trafficChartData = useMemo(() => {
    const points = [];
    const baseVariance = jitterMitigation ? 2.1 : 8.5;
    for (let i = 0; i < 12; i++) {
      const freqNoise = Math.sin((i * dataFrequencyHz) / 20) * baseVariance;
      points.push({
        time: `${i * 5}s`,
        throughputKbps: Math.round(1800 + (dataFrequencyHz * 15) + freqNoise * 20),
        latencyMs: Number((16.4 + freqNoise * 0.4).toFixed(1)),
        spectralSuppression: metadataSuppression ? 99.4 : 74.2
      });
    }
    return points;
  }, [dataFrequencyHz, jitterMitigation, metadataSuppression]);

  // Handle Dispatching Encrypted Transaction
  const handleDispatchTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (txAmount <= 0) return;

    setIsProcessingTx(true);
    setTxFeedback('Cifrando envoltorio homomórfico y generando prueba Zero-Knowledge...');

    setTimeout(() => {
      const sourceNodeObj = nodes.find(n => n.id === txSource);
      const destNodeObj = nodes.find(n => n.id === txDest);

      const fakeCommitment = '0x' + Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const newTx: FinancialTransaction = {
        id: `TX-OFFSHORE-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        sourceJurisdiction: sourceNodeObj?.jurisdiction || 'Suiza',
        destJurisdiction: destNodeObj?.jurisdiction || 'Liechtenstein',
        amount: txAmount,
        currency: txCurrency,
        hashCommitment: fakeCommitment,
        stealthToken: currentDynamicToken,
        verified: true,
        type: txType
      };

      setTransactions(prev => [newTx, ...prev]);

      // Add Silent Audit Log
      const newLog: SilentAuditLog = {
        id: `LOG-${Math.floor(890 + Math.random() * 100)}`,
        epochTimestamp: `${(Date.now() / 1000).toFixed(3)}`,
        subsystem: `OFFSHORE-GATEWAY:${txSource.toLowerCase()}`,
        eventSignature: `DISPATCH_E2E_${txType.toUpperCase().replace(/\s+/g, '_')}_SUCCESS`,
        merkleRoot: fakeCommitment.substring(0, 18) + '...',
        level: 'ENCLAVE_DISPATCH',
        maskedActor: `ANON-${currentDynamicToken.substring(0, 8)}`
      };
      setAuditLogs(prev => [newLog, ...prev.slice(0, 9)]);

      setIsProcessingTx(false);
      setTxFeedback(`✓ Transacción ${newTx.id} liquidada con éxito bajo protocolo Anycast sin metadatos.`);
      setTimeout(() => setTxFeedback(null), 5000);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Iceberg Mode Switcher */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 relative overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/40">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3" />
                LUMINAOFSOL ENTERPRISE ECOSYSTEM
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                BLINDAJE HIGH-RESILIENCE
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono text-cyan-300 bg-cyan-950/40 border border-cyan-500/20">
                Operador: {userEmail}
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
              Arquitectura de Resiliencia Empresarial
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-1 max-w-2xl">
              Blindaje tecnológico de alto rendimiento, microservicios en Go distribuidos globalmente, enrutamiento Anycast L7 y bases de datos protegidas en jurisdicciones offshore.
            </p>
          </div>

          {/* Iceberg Architecture Switcher */}
          <div className="flex items-center bg-slate-950/80 p-1.5 rounded-xl border border-white/10 shadow-inner">
            <button
              onClick={() => setIcebergLayer('visible')}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 ${
                icebergLayer === 'visible'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Capa Visible (Front Corporativo)</span>
            </button>
            <button
              onClick={() => setIcebergLayer('invisible')}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 ${
                icebergLayer === 'invisible'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Núcleo Invisible (Blindaje Offshore)</span>
            </button>
          </div>
        </div>

        {/* Global Key Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/5">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Patrimonio en Bóvedas Offshore</span>
            <span className="text-lg font-black text-emerald-400 font-mono">
              €{(totalOffshorePoolEur / 1000000).toFixed(1)}M
            </span>
            <span className="text-[9px] text-slate-500 block mt-0.5">5 Enclaves Soberanos Activos</span>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Token Dinámico Actual</span>
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-cyan-300 font-mono">{currentDynamicToken}</span>
              <button
                type="button"
                onClick={() => setStealthMode(prev => !prev)}
                title="Modo Sigilo / Ofuscación ZKP"
                className={`text-[9px] font-mono px-1.5 py-0.5 rounded border transition-colors ${
                  stealthMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-white/10'
                }`}
              >
                {stealthMode ? 'SIGILO' : 'PAUSA'} ({tokenCountdown}s)
              </button>
            </div>
            <span className="text-[9px] text-slate-500 block mt-0.5">Rotación Criptográfica TOTP/ZKP</span>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Filtro de Frecuencia</span>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-indigo-300 font-mono">{dataFrequencyHz} Hz</span>
              <span className="text-[10px] text-emerald-400 font-mono">Dispersión Activa</span>
            </div>
            <span className="text-[9px] text-slate-500 block mt-0.5">Mitigación de Correlación Temporal</span>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Red de Enrutamiento Anycast</span>
            <div className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-sm font-bold font-mono">WAF L7 / 100% Blindado</span>
            </div>
            <span className="text-[9px] text-slate-500 block mt-0.5">Protección Anti-Subpoena</span>
          </div>
        </div>
      </div>

      {/* VIEW CONDITIONAL: CAPA VISIBLE VS NÚCLEO INVISIBLE */}
      <AnimatePresence mode="wait">
        {icebergLayer === 'visible' ? (
          <motion.div
            key="visible-layer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Front Corporativo Visible */}
            <div className="glass-panel p-6 rounded-2xl border border-blue-500/20 bg-slate-950/70 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-400" />
                    <h3 className="text-base font-bold text-white uppercase font-mono tracking-wider">
                      Capa Visible Corporativa (Front-Facing Enterprise)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    Presentación formal accesible para auditorías contables externas, socios comerciales y entidades reguladoras estándar.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-lg text-xs font-mono bg-blue-500/10 text-blue-300 border border-blue-500/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                    Auditoría Big-Four Compliant
                  </span>
                  <span className="px-3 py-1 rounded-lg text-xs font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    ISO 27001 / SOC 2 Type II
                  </span>
                </div>
              </div>

              {/* Corporate Services Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-white uppercase">Gestión de Tesorería Global</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Canales de compensación internacional en divisas fuertes (EUR, CHF, USD) con liquidación directa T+0.
                  </p>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Disponibilidad</span>
                    <span className="text-emerald-400 font-bold">99.999% SLA</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-white uppercase">Custodia Patrimonial Segura</span>
                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Estructuras de fideicomiso y contratos mercantiles con segregación absoluta frente a riesgos operacionales.
                  </p>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Certificación Legal</span>
                    <span className="text-blue-400 font-bold">Aprobado Jurisdicción A+</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-white uppercase">Consultoría Tecnológica Anycast</span>
                    <Server className="w-4 h-4 text-indigo-400" />
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Enrutamiento distribuido mediante CDN empresarial de baja latencia sin puntos únicos de fallo.
                  </p>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Latencia Global Media</span>
                    <span className="text-indigo-400 font-bold">21.8 ms</span>
                  </div>
                </div>
              </div>

              {/* Informative Callout */}
              <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/20 flex items-start gap-3 text-xs font-mono text-slate-300">
                <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-blue-200">Patrón de Iceberg en Producción:</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    El front-facing corporativo expone únicamente endpoints sanitizados para interacciones B2B habituales. Todo procesamiento de misión crítica, segregación patrimonial y enrutamiento confidencial ocurre en el <strong>Núcleo Invisible</strong> protegido por túneles VPN dinámicos y microservicios Go en enclaves soberanos.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="invisible-layer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Núcleo Invisible: Segmentación Offshore y Blindaje */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Enclaves Offshore y Nodos Go */}
              <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-indigo-500/20 bg-slate-950/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                      Malla de Nodos Offshore Anycast (Microservicios Go)
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-indigo-300 px-2 py-0.5 bg-indigo-500/10 rounded border border-indigo-500/20">
                    Enrutamiento Cifrado WireGuard / AES-256
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {nodes.map(node => (
                    <div 
                      key={node.id} 
                      className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 hover:border-indigo-500/30 transition-all space-y-2 font-mono"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{node.flag}</span>
                          <div>
                            <span className="text-xs font-bold text-white block">{node.name}</span>
                            <span className="text-[9px] text-slate-400">{node.jurisdiction}</span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-400">{node.latencyMs}ms</span>
                      </div>

                      <div className="space-y-1 text-[10px] pt-2 border-t border-white/5">
                        <div className="flex justify-between text-slate-400">
                          <span>Índice Privacidad</span>
                          <span className="text-indigo-300 font-bold">{node.privacyScore}%</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Firewall L7</span>
                          <span className="text-slate-300">{node.l7FirewallStatus}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Cifrado</span>
                          <span className="text-emerald-400 text-[9px] truncate max-w-[140px]">{node.encryption}</span>
                        </div>
                        <div className="flex justify-between text-slate-400 pt-1">
                          <span>Custodia en Bóveda</span>
                          <span className="text-cyan-300 font-bold">€{(node.assetPoolEur / 1000000).toFixed(1)}M</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Filtro de Frecuencia de Datos (Control en Tiempo Real) */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-mono font-bold text-white uppercase">
                        Filtro de Frecuencia y Supresión de Tráfico Espectral
                      </span>
                    </div>
                    <span className="text-xs font-mono text-emerald-400 font-bold">{dataFrequencyHz} Hz</span>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="range"
                      min={10}
                      max={120}
                      step={5}
                      value={dataFrequencyHz}
                      onChange={(e) => setDataFrequencyHz(Number(e.target.value))}
                      className="w-full accent-emerald-500 bg-slate-950 h-2 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-slate-500">
                      <span>10 Hz (Modo Ultra-Sigilo / Mínima Huella)</span>
                      <span>60 Hz (Balance Óptimo)</span>
                      <span>120 Hz (Alta Frecuencia / Máximo Rendimiento)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <label className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-white/5 cursor-pointer text-xs font-mono text-slate-300">
                      <span className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        Dispersión de Jitter Anti-Fingerprinting
                      </span>
                      <input
                        type="checkbox"
                        checked={jitterMitigation}
                        onChange={(e) => setJitterMitigation(e.target.checked)}
                        className="accent-emerald-500"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-white/5 cursor-pointer text-xs font-mono text-slate-300">
                      <span className="flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5 text-cyan-400" />
                        Supresión Total de Metadatos (No-Trace)
                      </span>
                      <input
                        type="checkbox"
                        checked={metadataSuppression}
                        onChange={(e) => setMetadataSuppression(e.target.checked)}
                        className="accent-emerald-500"
                      />
                    </label>
                  </div>

                  {/* Spectral Traffic Chart */}
                  <div className="h-32 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trafficChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                        <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 9 }} />
                        <YAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#020617', borderColor: '#ffffff15', fontSize: '10px' }}
                        />
                        <Area
                          type="monotone"
                          dataKey="throughputKbps"
                          stroke="#6366f1"
                          fill="rgba(99, 102, 241, 0.15)"
                          strokeWidth={1.5}
                          name="Throughput (kbps)"
                        />
                        <Area
                          type="monotone"
                          dataKey="latencyMs"
                          stroke="#10b981"
                          fill="rgba(16, 185, 129, 0.1)"
                          strokeWidth={1.5}
                          name="Latencia (ms)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Formulario de Cifrado E2E para Operaciones Financieras */}
              <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 bg-slate-950/80 space-y-4 font-mono">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Operaciones Financieras Cifradas E2E
                  </h3>
                </div>

                <p className="text-[11px] text-slate-400">
                  Canal de liquidación y custodia segregada con enmascaramiento de identidad y firma criptográfica sin trazas de metadatos.
                </p>

                <form onSubmit={handleDispatchTransaction} className="space-y-3">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Monto de Operación</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={1000}
                        step={1000}
                        value={txAmount}
                        onChange={(e) => setTxAmount(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none"
                        required
                      />
                      <select
                        value={txCurrency}
                        onChange={(e) => setTxCurrency(e.target.value as any)}
                        className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none"
                      >
                        <option value="CHF">CHF</option>
                        <option value="EUR">EUR</option>
                        <option value="USD">USD</option>
                        <option value="XAU">XAU (Oro Fiduciario)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Tipo de Operación Cifrada</label>
                    <select
                      value={txType}
                      onChange={(e) => setTxType(e.target.value as any)}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none"
                    >
                      <option value="Liquidación Segregada">Liquidación Segregada</option>
                      <option value="Rebalanceo Offshore">Rebalanceo Offshore</option>
                      <option value="Custodia Fiduciaria">Custodia Fiduciaria</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Enclave Origen</label>
                      <select
                        value={txSource}
                        onChange={(e) => setTxSource(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2 py-2 text-[11px] text-white focus:border-emerald-500 outline-none"
                      >
                        {nodes.map(n => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Enclave Destino</label>
                      <select
                        value={txDest}
                        onChange={(e) => setTxDest(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2 py-2 text-[11px] text-white focus:border-emerald-500 outline-none"
                      >
                        {nodes.map(n => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Token & Security Badge */}
                  <div className="p-3 bg-slate-900 rounded-xl border border-white/5 space-y-1.5 text-[10px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Firma Dinámica (ZKP):</span>
                      <span className="text-cyan-300 font-bold">{currentDynamicToken}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Protocolo de Cifrado:</span>
                      <span className="text-emerald-400">AES-256-GCM Ephemeral</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Actor Enmascarado:</span>
                      <span className="text-slate-300">ANON-REPRESENTATIVE</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessingTx}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold uppercase transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessingTx ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Compilando Prueba ZKP...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Ejecutar Liquidación E2E Cifrada</span>
                      </>
                    )}
                  </button>

                  {txFeedback && (
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono animate-fadeIn">
                      {txFeedback}
                    </div>
                  )}
                </form>

                {/* Historial de Liquidaciones Recientes */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Últimas Operaciones Cifradas
                  </span>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {transactions.map(tx => (
                      <div key={tx.id} className="p-2 bg-slate-900 rounded-lg border border-white/5 text-[10px] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{tx.type}</span>
                          <span className="text-emerald-400 font-bold">
                            {tx.amount.toLocaleString()} {tx.currency}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-400 text-[9px]">
                          <span>{tx.sourceJurisdiction} → {tx.destJurisdiction}</span>
                          <span className="text-slate-500">{tx.timestamp.substring(11)}</span>
                        </div>
                        <div className="text-[8.5px] text-slate-500 truncate">
                          Commitment: {tx.hashCommitment}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Logs de Auditoría Silenciosos e Inmutables */}
            <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/80 space-y-4 font-mono">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Logs de Auditoría Silenciosos e Inmutables (Zero-Metadata Audit)
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Registro de operaciones con verificación criptográfica SHA-3/Blake3 sin exposición de identidades personales.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Árbol de Merkle Válido
                  </span>
                  <button
                    onClick={() => {
                      const text = JSON.stringify(auditLogs, null, 2);
                      const blob = new Blob([text], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `luminaofsol-silent-audit-${Date.now()}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-xs font-bold border border-white/10 flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Download className="w-3 h-3" />
                    Exportar JSON Criptográfico
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 overflow-x-auto">
                <div className="min-w-[650px] space-y-1.5">
                  {auditLogs.map(log => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-lg bg-slate-900/90 border border-white/5 flex items-center justify-between gap-4 text-[11px]"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          log.level === 'AUDIT_OK'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : log.level === 'ENCLAVE_DISPATCH'
                            ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30'
                            : 'bg-red-500/10 text-red-400 border border-red-500/30'
                        }`}>
                          {log.level}
                        </span>
                        <span className="text-slate-400 text-[10px]">{log.epochTimestamp}</span>
                        <span className="text-white font-bold">{log.subsystem}</span>
                        <span className="text-slate-300 text-[10px]">{log.eventSignature}</span>
                      </div>

                      <div className="flex items-center gap-3 text-right">
                        <span className="text-[10px] text-cyan-300">{log.maskedActor}</span>
                        <span className="text-[9px] text-slate-500">Root: {log.merkleRoot}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Roadmap de Resiliencia 5 Fases */}
            <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/80 space-y-4 font-mono">
              <div className="flex items-center gap-2">
                <Workflow className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Roadmap Estratégico de Blindaje y Soberanía
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {[
                  {
                    step: 1,
                    title: 'Proxies Perfil Bajo',
                    desc: 'Despliegue de la capa de acceso seguro mediante proxies Anycast sin cabeceras identificables.',
                    status: 'Completado',
                    active: true
                  },
                  {
                    step: 2,
                    title: 'Almacenamiento Offshore',
                    desc: 'Bases de datos distribuidas en Suiza, Islandia y Singapur con leyes de privacidad robustas.',
                    status: 'Completado',
                    active: true
                  },
                  {
                    step: 3,
                    title: 'Cero Metadatos',
                    desc: 'Protocolo de comunicación profesional con eliminación de huellas IP y timestamps correlacionados.',
                    status: 'Completado',
                    active: true
                  },
                  {
                    step: 4,
                    title: 'Nodos Financieros Segregados',
                    desc: 'Establecimiento de nodos de control financiero y bóvedas con separación total de cuentas.',
                    status: 'En Operación',
                    active: true
                  },
                  {
                    step: 5,
                    title: 'Auditoría Silenciosa',
                    desc: 'Monitoreo de eventos continuo sin registro de intenciones personales del usuario.',
                    status: 'Activo Continuo',
                    active: true
                  }
                ].map((phase) => {
                  const isSelected = activeRoadmapStep === phase.step;
                  return (
                    <div
                      key={phase.step}
                      onClick={() => setActiveRoadmapStep(phase.step)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden space-y-2 ${
                        isSelected
                          ? 'bg-slate-900/90 border-emerald-500/50 shadow-md shadow-emerald-500/10'
                          : 'bg-slate-900/40 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`}>0{phase.step}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-bold">
                          {phase.status}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-white block">{phase.title}</span>
                      <p className="text-[10px] text-slate-400 leading-relaxed">{phase.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
