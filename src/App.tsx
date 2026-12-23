import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { 
  Globe, 
  Clock, 
  Activity, 
  Database, 
  Sliders, 
  ShieldCheck, 
  ShieldAlert,
  RefreshCw, 
  Compass, 
  Flame, 
  Snowflake, 
  Leaf, 
  Cpu, 
  User, 
  TrendingUp, 
  Share2,
  Terminal,
  Network,
  AlertTriangle,
  Play,
  RotateCcw,
  Binary,
  Layers,
  Fingerprint,
  Radio,
  CheckCircle2,
  Lock,
  ChevronRight,
  MapPin,
  Download,
  Briefcase
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceDot,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';
import { saveResearchNote, getResearchNotes } from './firebase';
import { ColombiaYacimientosExplorer } from './components/ColombiaYacimientosExplorer';
import { LuminaxGeoMiningPanel } from './components/LuminaxGeoMiningPanel';
import { ExportDossierModal } from './components/ExportDossierModal';
import { LuminaOfSolEnterprisePanel } from './components/LuminaOfSolEnterprisePanel';
import { ZkSnarkDatasetVerifier } from './components/ZkSnarkDatasetVerifier';
import { ProjectManagementDashboard } from './components/ProjectManagementDashboard';
import { LuminaxNexusGovernancePanel } from './components/LuminaxNexusGovernancePanel';

// ==========================================
// 1. DATA AND TYPES
// ==========================================

interface GeologicalEpoch {
  mya: number; // Millions of Years Ago
  name: string;
  era: 'Hadeano' | 'Arcaico' | 'Proterozoico' | 'Paleozoico' | 'Mesozoico' | 'Cenozoico';
  description: string;
  o2Percent: number;
  co2Ppm: number;
  temperatureC: number;
  dayLengthHours: number;
  luminosityPercent: number;
  continentsDescription: string;
  activeLife: string;
  globeColor: string;
  ambientEmissive: string;
  glacierExtents: number; // 0 to 1
  volcanicActivity: number; // 0 to 1
  tectonicMapPath: string; // Dynamic schematic map paths
}

const GEOLOGICAL_TIMELINE: GeologicalEpoch[] = [
  {
    mya: 4500,
    name: 'Hadeano Temprano',
    era: 'Hadeano',
    description: 'Acreción y formación planetaria. Bombardeo meteórico extremo y océano global de magma fundido.',
    o2Percent: 0,
    co2Ppm: 120000,
    temperatureC: 220,
    dayLengthHours: 6.0,
    luminosityPercent: 70,
    continentsDescription: 'Inexistentes. Corteza fundida de silicatos y basaltos saturada por impactos de planetesimales.',
    activeLife: 'Entorno prebiótico estéril en evolución química',
    globeColor: '#991b1b',
    ambientEmissive: '#ef4444',
    glacierExtents: 0,
    volcanicActivity: 1.0,
    tectonicMapPath: 'magma'
  },
  {
    mya: 4000,
    name: 'Bombardeo Tardío',
    era: 'Hadeano',
    description: 'Enfriamiento progresivo. Condensación de vapor de agua y formación de los primeros océanos ácidos y calientes.',
    o2Percent: 0.001,
    co2Ppm: 80000,
    temperatureC: 110,
    dayLengthHours: 9.0,
    luminosityPercent: 73,
    continentsDescription: 'Microplacas volcánicas incipientes y arcos de islas que forman los primeros protocratones.',
    activeLife: 'Complejos pre-ARN y sistemas moleculares encapsulados',
    globeColor: '#c2410c',
    ambientEmissive: '#f97316',
    glacierExtents: 0,
    volcanicActivity: 0.9,
    tectonicMapPath: 'incipient'
  },
  {
    mya: 3500,
    name: 'Era del Origen (Estromatolitos)',
    era: 'Arcaico',
    description: 'Aparición de las primeras cianobacterias quimiosintéticas y estromatolitos fotosintéticos anaerobios.',
    o2Percent: 0.01,
    co2Ppm: 40000,
    temperatureC: 55,
    dayLengthHours: 12.0,
    luminosityPercent: 77,
    continentsDescription: 'Emergencia de los primeros microcontinentes estables (Vaalbará y Ur) sobre mantos calientes.',
    activeLife: 'Cianobacterias anaerobias y extremófilos arqueas',
    globeColor: '#854d0e',
    ambientEmissive: '#eab308',
    glacierExtents: 0,
    volcanicActivity: 0.7,
    tectonicMapPath: 'ur'
  },
  {
    mya: 2500,
    name: 'Gran Oxidación (GOE)',
    era: 'Proterozoico',
    description: 'El oxígeno molecular producido satura los océanos y precipita el hierro bandado, saliendo libre a la atmósfera.',
    o2Percent: 1.5,
    co2Ppm: 12000,
    temperatureC: 25,
    dayLengthHours: 15.2,
    luminosityPercent: 82,
    continentsDescription: 'Unión de los cratones arcaicos para dar lugar al primer supercontinente masivo: Kenorland.',
    activeLife: 'Microorganismos aerobios incipientes y estromatolitos gigantes',
    globeColor: '#0f766e',
    ambientEmissive: '#14b8a6',
    glacierExtents: 0.1,
    volcanicActivity: 0.5,
    tectonicMapPath: 'kenorland'
  },
  {
    mya: 1200,
    name: 'Sinfonía de Rodinia',
    era: 'Proterozoico',
    description: 'Aparición de células eucariotas complejas y mecanismos primitivos de reproducción sexual.',
    o2Percent: 3.0,
    co2Ppm: 6000,
    temperatureC: 18,
    dayLengthHours: 18.5,
    luminosityPercent: 88,
    continentsDescription: 'Formación y consolidación del supercontinente Rodinia, ubicado en la franja ecuatorial.',
    activeLife: 'Algas multicelulares fotosintéticas y acritarcos',
    globeColor: '#0369a1',
    ambientEmissive: '#38bdf8',
    glacierExtents: 0.05,
    volcanicActivity: 0.4,
    tectonicMapPath: 'rodinia'
  },
  {
    mya: 650,
    name: 'Tierra Bola de Nieve',
    era: 'Proterozoico',
    description: 'Glaciación global extrema impulsada por retroalimentación de albedo. El hielo alcanza el ecuador planetario.',
    o2Percent: 5.0,
    co2Ppm: 15000,
    temperatureC: -45,
    dayLengthHours: 20.0,
    luminosityPercent: 92,
    continentsDescription: 'Fractura de Rodinia bajo inmensas capas de hielo continental de más de 2 kilómetros de espesor.',
    activeLife: 'Supervivencia microbiana extrema en zonas volcánicas y fuentes hidrotermales',
    globeColor: '#e2e8f0',
    ambientEmissive: '#94a3b8',
    glacierExtents: 0.95,
    volcanicActivity: 0.6,
    tectonicMapPath: 'cryogenian'
  },
  {
    mya: 541,
    name: 'Explosión Cámbrica',
    era: 'Paleozoico',
    description: 'Radiación evolutiva de fauna marina sin precedentes. Esqueletos mineralizados y primeros depredadores activos.',
    o2Percent: 12.0,
    co2Ppm: 4500,
    temperatureC: 22,
    dayLengthHours: 21.0,
    luminosityPercent: 94,
    continentsDescription: 'Surgimiento de Gondwana y Laurencia, distribuidos en latitudes meridionales y cálidas.',
    activeLife: 'Trilobites, anomalocáridos, braquiópodos, moluscos y primeros cordados',
    globeColor: '#047857',
    ambientEmissive: '#10b981',
    glacierExtents: 0,
    volcanicActivity: 0.3,
    tectonicMapPath: 'cambrian'
  },
  {
    mya: 350,
    name: 'Bosques Carboníferos',
    era: 'Paleozoico',
    description: 'Exuberante colonización vegetal continental. Los niveles de oxígeno alcanzan máximos históricos de hasta el 35%.',
    o2Percent: 32.0,
    co2Ppm: 350,
    temperatureC: 12,
    dayLengthHours: 22.4,
    luminosityPercent: 96,
    continentsDescription: 'Aproximación de masas terrestres euroamericanas y de Gondwana. Formación de densos pantanos limítrofes.',
    activeLife: 'Artrópodos gigantes terrestres, helechos arborescentes gigantes y primeros anfibios',
    globeColor: '#15803d',
    ambientEmissive: '#22c55e',
    glacierExtents: 0.2,
    volcanicActivity: 0.3,
    tectonicMapPath: 'carboniferous'
  },
  {
    mya: 252,
    name: 'La Gran Mortandad (Permo-Triásico)',
    era: 'Paleozoico',
    description: 'Mayor extinción biológica masiva terrestre provocada por erupciones siberianas e invernadero descontrolado.',
    o2Percent: 15.0,
    co2Ppm: 4000,
    temperatureC: 30,
    dayLengthHours: 22.9,
    luminosityPercent: 97,
    continentsDescription: 'Fusión de todas las masas de tierra emergidas formando el supercontinente global Pangea.',
    activeLife: 'Extinción del 96% de especies de mares. Sobreviven pequeños sinápsidos y reptiles basales',
    globeColor: '#7f1d1d',
    ambientEmissive: '#f87171',
    glacierExtents: 0,
    volcanicActivity: 1.0,
    tectonicMapPath: 'pangea'
  },
  {
    mya: 150,
    name: 'Apogeo Jurásico',
    era: 'Mesozoico',
    description: 'Clima tropical cálido sin casquetes polares. Los dinosaurios gigantes se diversifican por todo el planeta.',
    o2Percent: 26.0,
    co2Ppm: 1200,
    temperatureC: 24,
    dayLengthHours: 23.4,
    luminosityPercent: 98,
    continentsDescription: 'Fractura inicial de Pangea en Laurasia al norte y Gondwana al sur, creando el Atlántico Central.',
    activeLife: 'Grandes saurópodos, terópodos, pterosaurios y primeras plantas con flores (angiospermas)',
    globeColor: '#0f766e',
    ambientEmissive: '#06b6d4',
    glacierExtents: 0,
    volcanicActivity: 0.4,
    tectonicMapPath: 'gondwana'
  },
  {
    mya: 66,
    name: 'Impacto Chicxulub (K-Pg)',
    era: 'Mesozoico',
    description: 'Impacto de asteroide masivo de 10 km que desencadena un invierno global extremo de hollín y azufre.',
    o2Percent: 21.0,
    co2Ppm: 900,
    temperatureC: 8,
    dayLengthHours: 23.8,
    luminosityPercent: 99,
    continentsDescription: 'Los continentes adquieren una distribución muy similar a la actual. Cierre paulatino del mar Tetis.',
    activeLife: 'Extinción masiva de dinosaurios, amonites y reptiles voladores. Sobreviven mamíferos y aves',
    globeColor: '#451a03',
    ambientEmissive: '#f59e0b',
    glacierExtents: 0.05,
    volcanicActivity: 0.8,
    tectonicMapPath: 'impact'
  },
  {
    mya: 0,
    name: 'Antropoceno / Presente',
    era: 'Cenozoico',
    description: 'Retirada de la última gran glaciación. Florecimiento de la biodiversidad moderna y civilización antropogénica.',
    o2Percent: 20.95,
    co2Ppm: 420,
    temperatureC: 14.5,
    dayLengthHours: 24.0,
    luminosityPercent: 100,
    continentsDescription: 'Morfología continental moderna con casquetes polares estables en Groenlandia y la Antártida.',
    activeLife: 'Homo sapiens, mamíferos euterios, aves modernas e impacto de la actividad tecnológica global',
    globeColor: '#1d4ed8',
    ambientEmissive: '#3b82f6',
    glacierExtents: 0.1,
    volcanicActivity: 0.1,
    tectonicMapPath: 'modern'
  }
];

interface SandboxProcess {
  id: string;
  name: string;
  status: 'isolated' | 'running' | 'terminated' | 'infected';
  entropy: number;
  memoryUsage: number; // MB
  immutableSignature: string;
}

interface MemoryBlock {
  address: string;
  corrupt: boolean;
  value: string;
  repaired: boolean;
}

interface LedgerNote {
  id: string;
  mya: number;
  epochName: string;
  researcher: string;
  note: string;
  timestamp: string;
  txHash: string;
  vibrationalFreq: number;
}

// ==========================================
// 2. 3D GLOBE COMPONENT (THREE.JS / FIBER)
// ==========================================

interface GlobeProps {
  epoch: GeologicalEpoch;
}

const GeologicalGlobe3D: React.FC<GlobeProps> = ({ epoch }) => {
  const globeMesh = useRef<THREE.Mesh>(null);
  const atmosphereMesh = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    if (globeMesh.current) {
      globeMesh.current.rotation.y = elapsed * 0.1;
    }
    if (atmosphereMesh.current) {
      atmosphereMesh.current.rotation.y = -elapsed * 0.05;
    }
  });

  return (
    <group>
      {/* Luces de Escena */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} />
      <pointLight position={[-10, -5, -10]} intensity={0.5} color="#00ff9d" />

      {/* Globo Principal */}
      <mesh ref={globeMesh}>
        <sphereGeometry args={[2.2, 64, 64]} />
        <meshStandardMaterial 
          color={epoch.globeColor}
          roughness={epoch.glacierExtents > 0.5 ? 0.1 : 0.6}
          metalness={epoch.volcanicActivity > 0.5 ? 0.4 : 0.1}
          emissive={epoch.ambientEmissive}
          emissiveIntensity={0.25 + epoch.volcanicActivity * 0.5}
        />
      </mesh>

      {/* Atmósfera Brillante Exterior */}
      <mesh ref={atmosphereMesh} scale={[1.05, 1.05, 1.05]}>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshBasicMaterial 
          color={epoch.o2Percent > 25 ? "#34d399" : "#3b82f6"} 
          transparent 
          opacity={0.12 + (epoch.o2Percent / 100) * 0.15} 
          wireframe 
        />
      </mesh>

      {/* Estrellas Estelares de Fondo */}
      <Stars radius={100} depth={50} count={1000} factor={4} saturation={0.5} fade speed={1} />
      
      {/* Chispas de Vida y Radiación Atmosférica */}
      <Sparkles 
        count={Math.round(epoch.o2Percent * 2 + 15)} 
        scale={4.5} 
        size={1.5} 
        speed={0.8} 
        color={epoch.o2Percent > 18 ? "#00ff9d" : "#ef4444"} 
      />
    </group>
  );
};

// ==========================================
// 2.5 RESEARCH NOTES PERSISTENCE HOOK (30s)
// ==========================================
export function useResearchPersistence(
  researchNoteInput: string,
  setResearchNoteInput: React.Dispatch<React.SetStateAction<string>>,
  researchNotesList: LedgerNote[],
  setResearchNotesList: React.Dispatch<React.SetStateAction<LedgerNote[]>>
) {
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string | null>(null);
  const [isRestored, setIsRestored] = useState<boolean>(false);

  // Restore on mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem('sentinel_research_draft');
      if (savedDraft && typeof savedDraft === 'string') {
        setResearchNoteInput(savedDraft);
      }

      const cachedNotesStr = localStorage.getItem('sentinel_research_notes_cache');
      if (cachedNotesStr) {
        const cachedNotes = JSON.parse(cachedNotesStr);
        if (Array.isArray(cachedNotes) && cachedNotes.length > 0) {
          setResearchNotesList(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const toAdd = cachedNotes.filter((cn: LedgerNote) => !existingIds.has(cn.id));
            return [...prev, ...toAdd];
          });
        }
      }
      setIsRestored(true);
    } catch (e) {
      console.warn("Failed to restore research notes from localStorage", e);
    }
  }, []);

  // Periodic persistence every 30 seconds
  useEffect(() => {
    const saveToLocalStorage = () => {
      try {
        if (researchNoteInput) {
          localStorage.setItem('sentinel_research_draft', researchNoteInput);
        } else {
          localStorage.removeItem('sentinel_research_draft');
        }

        if (researchNotesList && researchNotesList.length > 0) {
          localStorage.setItem('sentinel_research_notes_cache', JSON.stringify(researchNotesList));
        }

        const now = new Date().toLocaleTimeString();
        setLastAutoSaveTime(now);
      } catch (e) {
        console.warn("Auto-save research persistence failed", e);
      }
    };

    // Run every 30 seconds
    const interval = setInterval(saveToLocalStorage, 30000);

    // Also persist on beforeunload
    const handleBeforeUnload = () => {
      saveToLocalStorage();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [researchNoteInput, researchNotesList]);

  return { lastAutoSaveTime, isRestored };
}

// ==========================================
// 3. MAIN APP WORKSPACE
// ==========================================

export default function App() {
  const userEmail = 'jhoanacabana16@gmail.com';
  const [activeTab, setActiveTab] = useState<'earthviewer' | 'purifier' | 'overview' | 'yacimientos' | 'geomining' | 'luminaofsol' | 'management' | 'nexus_os'>('overview');
  
  // ------------------------------------------
  // STATE: EarthViewer
  // ------------------------------------------
  const [selectedMya, setSelectedMya] = useState<number>(0);
  const [isPlayingEarth, setIsPlayingEarth] = useState<boolean>(false);
  const [gaiaFrequency, setGaiaFrequency] = useState<number>(432); // Solfeggio frequency for Gaia
  const [researchNoteInput, setResearchNoteInput] = useState<string>('');
  const [researchNotesList, setResearchNotesList] = useState<LedgerNote[]>([]);
  const [isMirrorActive, setIsMirrorActive] = useState<boolean>(true);
  const earthPlayTimer = useRef<NodeJS.Timeout | null>(null);

  // Background persistence hook every 30 seconds
  const { lastAutoSaveTime, isRestored } = useResearchPersistence(
    researchNoteInput,
    setResearchNoteInput,
    researchNotesList,
    setResearchNotesList
  );

  // Synchronize epoch selection from Yacimientos Explorer to EarthViewer
  const handleSelectEpochFromYacimiento = (mya: number) => {
    setSelectedMya(mya);
    setActiveTab('earthviewer');
  };

  // Log field research note from Yacimientos Explorer
  const handleLogYacimientoResearch = async (noteText: string, yacimientoNombre: string, mya: number) => {
    const fakeHash = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const newNote = {
      id: `COL-${Math.floor(1000 + Math.random() * 9000)}`,
      mya: mya,
      epochName: yacimientoNombre,
      researcher: userEmail,
      note: `[YACIMIENTO COLOMBIA] ${noteText}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      txHash: fakeHash,
      vibrationalFreq: gaiaFrequency
    };

    await saveResearchNote(newNote);
    const updatedNotes = await getResearchNotes();
    setResearchNotesList(updatedNotes);
  };

  // App-level export modal
  const [isAppExportModalOpen, setIsAppExportModalOpen] = useState<boolean>(false);

  // Find current geological epoch from timeline
  const currentEpoch = useMemo(() => {
    return GEOLOGICAL_TIMELINE.reduce((prev, curr) => {
      return Math.abs(curr.mya - selectedMya) < Math.abs(prev.mya - selectedMya) ? curr : prev;
    });
  }, [selectedMya]);

  // Load existing research notes on mount
  useEffect(() => {
    async function loadNotes() {
      const notes = await getResearchNotes();
      setResearchNotesList(notes);
    }
    loadNotes();
  }, []);

  // Earth Timeline Autoplay logic
  useEffect(() => {
    if (isPlayingEarth) {
      earthPlayTimer.current = setInterval(() => {
        setSelectedMya(prev => {
          const myas = GEOLOGICAL_TIMELINE.map(e => e.mya).sort((a, b) => b - a); // [4500, 4000, 3500, ...]
          const currentIndex = myas.indexOf(prev);
          if (currentIndex === -1 || currentIndex === myas.length - 1) {
            return 4500; // Loop back to start
          }
          return myas[currentIndex + 1];
        });
      }, 3000);
    } else {
      if (earthPlayTimer.current) clearInterval(earthPlayTimer.current);
    }
    return () => {
      if (earthPlayTimer.current) clearInterval(earthPlayTimer.current);
    };
  }, [isPlayingEarth]);

  // Save new research note inside Firebase/Local
  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!researchNoteInput.trim()) return;

    const fakeHash = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const newNote = {
      id: `TX-GAIA-${Math.floor(1000 + Math.random() * 9000)}`,
      mya: currentEpoch.mya,
      epochName: currentEpoch.name,
      researcher: userEmail,
      note: researchNoteInput,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      txHash: fakeHash,
      vibrationalFreq: gaiaFrequency
    };

    await saveResearchNote(newNote);
    const updatedNotes = await getResearchNotes();
    setResearchNotesList(updatedNotes);
    setResearchNoteInput('');
  };

  // Recharts paleoclimate historical database transformation
  const paleoclimateChartData = useMemo(() => {
    return [...GEOLOGICAL_TIMELINE]
      .sort((a, b) => b.mya - a.mya) // ancient to present
      .map(epoch => ({
        mya: epoch.mya,
        myaLabel: epoch.mya === 0 ? 'Presente' : `-${epoch.mya}M`,
        Oxigeno: epoch.o2Percent,
        CO2: epoch.co2Ppm,
        Temperatura: epoch.temperatureC,
        DuracionDia: epoch.dayLengthHours,
        Luminosidad: epoch.luminosityPercent,
        name: epoch.name
      }));
  }, []);


  // ------------------------------------------
  // STATE: Sentinel Nexus Purifier
  // ------------------------------------------
  const [purifierStep, setPurifierStep] = useState<number>(0);
  const [nodeShutdown, setNodeShutdown] = useState<boolean>(false);
  const [entropyThreshold, setEntropyThreshold] = useState<number>(0.65);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditProgress, setAuditProgress] = useState<number>(0);
  const [tecADNDeployed, setTecADNDeployed] = useState<boolean>(false);
  const [tecADNProgress, setTecADNProgress] = useState<number>(0);
  const [memoryRepaired, setMemoryRepaired] = useState<boolean>(false);
  const [cryptoSignatureValid, setCryptoSignatureValid] = useState<boolean>(false);
  const [quarantineReleased, setQuarantineReleased] = useState<boolean>(false);
  const [purifierLogs, setPurifierLogs] = useState<string[]>([
    'Iniciando purificador Sentinel Nexus v4.1...',
    'Base de datos vectorial Pinecone sincronizada para "jhoanacabana16@gmail.com".',
    'ALERTA: Se ha detectado una anomalía de entropía de bot maligno en el clúster de red.',
    'FAVOR DE APAGAR EL NODO para iniciar el protocolo sanitario.'
  ]);

  const [processes, setProcesses] = useState<SandboxProcess[]>([
    { id: 'PROC-01', name: 'Core.Nexus.Router', status: 'infected', entropy: 0.89, memoryUsage: 512, immutableSignature: '0x3bf92a...c01' },
    { id: 'PROC-02', name: 'Aegis.Auth.Daemon', status: 'running', entropy: 0.32, memoryUsage: 128, immutableSignature: '0x88ea21...912' },
    { id: 'PROC-03', name: 'Pinecone.Vector.Syncer', status: 'infected', entropy: 0.74, memoryUsage: 1024, immutableSignature: '0xfa398b...02b' },
    { id: 'PROC-04', name: 'Lumina.UI.Bridge', status: 'running', entropy: 0.15, memoryUsage: 256, immutableSignature: '0x99b11e...9fa' },
    { id: 'PROC-05', name: 'BioPulse.Collector', status: 'running', entropy: 0.45, memoryUsage: 320, immutableSignature: '0x2211fd...e3a' }
  ]);

  const [memoryBlocks, setMemoryBlocks] = useState<MemoryBlock[]>([
    { address: '0x00A1F0', corrupt: true, value: 'MALICIOUS_BOT_INJECT_V3', repaired: false },
    { address: '0x00A4C8', corrupt: false, value: 'AUTH_KEY_IMMUTABLE', repaired: false },
    { address: '0x00B291', corrupt: true, value: 'CORRUPTED_STACK_OVERFLOW', repaired: false },
    { address: '0x00C7E0', corrupt: false, value: 'PALEOCLIMATE_LEDGER_HASH', repaired: false },
    { address: '0x00D9F5', corrupt: true, value: 'ORPHAN_PROCESS_DUMP', repaired: false },
    { address: '0x00EAA2', corrupt: false, value: 'COGNITIVE_RESONANCE_VQC', repaired: false },
    { address: '0x00F171', corrupt: false, value: 'SOVEREIGNTY_SHUTTER_MASK', repaired: false },
    { address: '0x00FF8E', corrupt: true, value: 'STACK_SEGMENTATION_VULN', repaired: false }
  ]);

  const addPurifierLog = (msg: string) => {
    const timestamp = new Date().toISOString().substring(11, 19);
    setPurifierLogs(prev => [`[${timestamp}] ${msg}`, ...prev]);
  };

  // Real-time chart noise simulation
  const [purifierEntropyChartData, setPurifierEntropyChartData] = useState<{ time: string; current: number; clean: number }[]>([
    { time: 'T-50', current: 0.81, clean: 0.18 },
    { time: 'T-40', current: 0.79, clean: 0.19 },
    { time: 'T-30', current: 0.88, clean: 0.15 },
    { time: 'T-20', current: 0.92, clean: 0.21 },
    { time: 'T-10', current: 0.84, clean: 0.17 },
    { time: 'T-00', current: 0.89, clean: 0.20 }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPurifierEntropyChartData(prev => {
        const nextTime = `T-${Math.floor(Math.random() * 80 + 10)}`;
        const currentNoise = 0.72 + Math.random() * 0.25;
        const cleanNoise = 0.14 + Math.random() * 0.10;
        return [...prev.slice(1), { time: nextTime, current: currentNoise, clean: cleanNoise }];
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Purifier pipeline step handlers
  const handleShutdownNode = () => {
    setNodeShutdown(true);
    setProcesses(prev => prev.map(p => p.status === 'infected' ? { ...p, status: 'isolated' } : p));
    addPurifierLog('SISTEMA: Nodo apagado de emergencia. Todos los puertos de enrutamiento bloqueados.');
    addPurifierLog('SISTEMA: Tráfico de vectores Pinecone congelado en la subred.');
    setPurifierStep(1);
  };

  const handleRunEntropyAudit = () => {
    if (!nodeShutdown) {
      addPurifierLog('ERROR: Debe apagar el nodo para evitar fugas de bots antes de auditar.');
      return;
    }
    setIsAuditing(true);
    addPurifierLog('WASM RUNTIME: Iniciando escaneo de entropía en memoria de pila...');
    
    let prog = 0;
    const timer = setInterval(() => {
      prog += 20;
      setAuditProgress(prog);
      if (prog >= 100) {
        clearInterval(timer);
        setIsAuditing(false);
        addPurifierLog('WASM RUNTIME: Auditoría completada. Sectores con entropía > ' + entropyThreshold + ' mapeados.');
        addPurifierLog('WASM RUNTIME: 2 Procesos de red flagrados como mutaciones activas de malware.');
        setPurifierStep(2);
      }
    }, 300);
  };

  const handleDeployTecADN = () => {
    if (purifierStep < 2) return;
    addPurifierLog('RUST SANITIZER: Compilando secuencia de ADN Tecnológico (TecADN)...');
    
    let prog = 0;
    const timer = setInterval(() => {
      prog += 25;
      setTecADNProgress(prog);
      if (prog >= 100) {
        clearInterval(timer);
        setTecADNDeployed(true);
        setProcesses(prev => prev.map(p => p.status === 'isolated' ? { ...p, status: 'running', entropy: 0.12 } : p));
        addPurifierLog('RUST SANITIZER: Firmas binarias originales de TecADN re-aplicadas con éxito.');
        addPurifierLog('RUST SANITIZER: Procesos del Sandbox restaurados a estado limpio.');
        setPurifierStep(3);
      }
    }, 250);
  };

  const handleRemapMemory = () => {
    if (purifierStep < 3) return;
    addPurifierLog('PINECONE INDEX: Recuperando snapshot inmutable desde base de vectores semántica...');
    
    setTimeout(() => {
      setMemoryBlocks(prev => prev.map(b => b.corrupt ? { ...b, repaired: true, corrupt: false, value: 'SNAP_RECONSTRUCTED_OK' } : b));
      setMemoryRepaired(true);
      addPurifierLog('MEMORIA: Punteros de estado re-mapeados. 4 bloques corruptos restaurados exitosamente.');
      setPurifierStep(4);
    }, 1200);
  };

  const handleVerifyCryptoSign = () => {
    if (purifierStep < 4) return;
    addPurifierLog('ZERO-TRUST: Desafiando firmas de seguridad del dispositivo...');
    
    setTimeout(() => {
      setCryptoSignatureValid(true);
      addPurifierLog('ZERO-TRUST: Autenticidad confirmada para el Sentinel de ' + userEmail);
      addPurifierLog('ZERO-TRUST: Firma criptográfica asimétrica SHA-256 válida.');
      setPurifierStep(5);
    }, 1000);
  };

  const handleReleaseQuarantine = () => {
    if (purifierStep < 5) return;
    addPurifierLog('KUBERNETES: Liberando el contenedor del entorno de cuarentena...');
    
    setTimeout(() => {
      setQuarantineReleased(true);
      setNodeShutdown(false);
      addPurifierLog('COMPLETO: Nodo reintegrado en la malla de red cuántica de producción. Todo estable.');
      setPurifierStep(6);
    }, 1000);
  };

  const handleResetPurifier = () => {
    setPurifierStep(0);
    setNodeShutdown(false);
    setAuditProgress(0);
    setTecADNProgress(0);
    setTecADNDeployed(false);
    setMemoryRepaired(false);
    setCryptoSignatureValid(false);
    setQuarantineReleased(false);
    setMemoryBlocks(prev => prev.map((b, idx) => ({ ...b, corrupt: idx % 2 === 0, repaired: false, value: b.corrupt ? 'CORRUPTED_ORPHAN' : b.value })));
    setProcesses([
      { id: 'PROC-01', name: 'Core.Nexus.Router', status: 'infected', entropy: 0.89, memoryUsage: 512, immutableSignature: '0x3bf92a...c01' },
      { id: 'PROC-02', name: 'Aegis.Auth.Daemon', status: 'running', entropy: 0.32, memoryUsage: 128, immutableSignature: '0x88ea21...912' },
      { id: 'PROC-03', name: 'Pinecone.Vector.Syncer', status: 'infected', entropy: 0.74, memoryUsage: 1024, immutableSignature: '0xfa398b...02b' },
      { id: 'PROC-04', name: 'Lumina.UI.Bridge', status: 'running', entropy: 0.15, memoryUsage: 256, immutableSignature: '0x99b11e...9fa' },
      { id: 'PROC-05', name: 'BioPulse.Collector', status: 'running', entropy: 0.45, memoryUsage: 320, immutableSignature: '0x2211fd...e3a' }
    ]);
    addPurifierLog('SISTEMA: Caja de arena re-inicializada de forma limpia.');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-400">
      
      {/* ==========================================
          TOP NAVIGATION HEADER
         ========================================== */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Cpu className="w-8 h-8 text-emerald-400 animate-spin" style={{ animationDuration: '8s' }} />
            <div className="absolute inset-0 bg-emerald-500/20 blur-md rounded-full pointer-events-none" />
          </div>
          <div>
            <h1 className="text-lg font-black italic tracking-tight text-white flex items-center gap-2">
              SENTINEL NEXUS PURIFIER & EARTHVIEWER
            </h1>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <span>Sovereign Deep Science Suite v4.5</span>
              <span className="text-emerald-500/60">•</span>
              <span className="text-cyan-400 underline">{userEmail}</span>
            </p>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex flex-wrap items-center bg-slate-900/90 p-1 rounded-xl border border-white/5 gap-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
              activeTab === 'overview' 
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            PANEL GENERAL
          </button>
          <button
            onClick={() => setActiveTab('earthviewer')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
              activeTab === 'earthviewer' 
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5 animate-pulse" />
            CESIUM EARTHVIEWER
          </button>
          <button
            onClick={() => setActiveTab('yacimientos')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
              activeTab === 'yacimientos' 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            YACIMIENTOS COLOMBIA
          </button>
          <button
            onClick={() => setActiveTab('geomining')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
              activeTab === 'geomining' 
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            LUMINAX GEOMINING
          </button>
          <button
            onClick={() => setActiveTab('luminaofsol')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
              activeTab === 'luminaofsol' 
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-indigo-400" />
            LUMINAOFSOL ENTERPRISE
          </button>
          <button
            onClick={() => setActiveTab('purifier')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
              activeTab === 'purifier' 
                ? 'bg-red-500/15 text-red-400 border border-red-500/30' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            SENTINEL PURIFIER
          </button>
          <button
            onClick={() => setActiveTab('management')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'management' 
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
            GESTIÓN
          </button>
          <button
            onClick={() => setActiveTab('nexus_os')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'nexus_os' 
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            NEXUS GOVERNANCE OS
          </button>

          <button
            onClick={() => setIsAppExportModalOpen(true)}
            className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORTAR PDF / CSV
          </button>
        </div>
      </header>

      {/* ==========================================
          MAIN AREA CONTENT
         ========================================== */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">

        {/* ==========================================
            VIEW: UNIFIED HUB OVERVIEW
           ========================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Mission Critical Alert Status Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-panel p-4 rounded-xl flex items-center gap-4 border-l-4 border-l-emerald-500">
                <Globe className="w-10 h-10 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-xs font-mono text-slate-400 uppercase">Investigación Temporal</h3>
                  <p className="text-lg font-black text-white italic">Gaia Coherence Index</p>
                  <p className="text-[10px] font-mono text-emerald-400 mt-0.5">Solfeggio Freq Active: {gaiaFrequency}Hz</p>
                </div>
              </div>

              <div className="glass-panel p-4 rounded-xl flex items-center gap-4 border-l-4 border-l-red-500">
                <ShieldAlert className="w-10 h-10 text-red-500 shrink-0" />
                <div>
                  <h3 className="text-xs font-mono text-slate-400 uppercase">Estado de Cuarentena</h3>
                  <p className="text-lg font-black text-white italic">
                    {quarantineReleased ? 'LIBERADO / CONFIABLE' : 'NODO EN SANEAMIENTO'}
                  </p>
                  <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                    Pipeline Paso: {purifierStep}/6 completados
                  </p>
                </div>
              </div>

              <div className="glass-panel p-4 rounded-xl flex items-center gap-4 border-l-4 border-l-cyan-500">
                <Database className="w-10 h-10 text-cyan-400 shrink-0" />
                <div>
                  <h3 className="text-xs font-mono text-slate-400 uppercase">Pinecone Vector Memory</h3>
                  <p className="text-lg font-black text-white italic">Sincronización Inmutable</p>
                  <p className="text-[10px] font-mono text-cyan-400 mt-0.5">
                    {memoryRepaired ? 'Memoria reconstruida limpia' : 'Anomalías detectadas en cola'}
                  </p>
                </div>
              </div>
            </div>

            {/* Main Welcome Dashboard Panel */}
            <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
              <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 blur-3xl pointer-events-none rounded-full" />
              <div className="relative space-y-4">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-mono border border-emerald-500/20 rounded font-bold uppercase">
                    Ethical Sovereign Workspace
                  </span>
                  <span className="px-2.5 py-0.5 bg-cyan-500/10 text-cyan-400 text-[9px] font-mono border border-cyan-500/20 rounded font-bold uppercase">
                    Acting as a Mirror
                  </span>
                </div>
                <h2 className="text-2xl font-black italic tracking-tight text-white">
                  SANEAMIENTO CUÁNTICO Y MONITOREO DE DEEP-TIME
                </h2>
                <p className="text-slate-300 text-xs font-mono leading-relaxed max-w-4xl">
                  Bienvenido al entorno unificado de investigación de <strong>{userEmail}</strong>. Esta consola amalgama los dos módulos clave del proyecto: el <strong>Cesium EarthViewer</strong> para auditar variables climatológicas, gaseosas, astronómicas y geográficas a lo largo de 4500 millones de años de historia de la Tierra, y el <strong>Sentinel Nexus Purifier</strong>, diseñado para purgar anomalías de entropía biológico-binaria, restaurar las cadenas lógicas con <strong>TecADN</strong> y salvaguardar la memoria semántica en la base de datos de vectores Pinecone.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 pt-4">
                  <div 
                    onClick={() => setActiveTab('earthviewer')}
                    className="p-4 bg-slate-900/60 border border-cyan-500/10 hover:border-cyan-500/40 rounded-xl cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                        Módulo 1: Cesium EarthViewer
                      </h4>
                      <ChevronRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Explora el mapa del tiempo profundo (4.500 Ma). Monitorea glaciaciones, niveles de CO2, oxígeno, temperatura media y duración del día solar.
                    </p>
                  </div>

                  <div 
                    onClick={() => setActiveTab('yacimientos')}
                    className="p-4 bg-slate-900/60 border border-emerald-500/20 hover:border-emerald-500/50 rounded-xl cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                        Módulo 2: Yacimientos Colombia
                      </h4>
                      <ChevronRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Cartografía geocientífica y paleontológica de Colombia: Villa de Leyva, Cerrejón, La Tatacoa, Muzo, Chivor, Segovia y Cratón del Guainía con modelos de datación.
                    </p>
                  </div>

                  <div 
                    onClick={() => setActiveTab('geomining')}
                    className="p-4 bg-slate-900/60 border border-cyan-500/20 hover:border-cyan-500/50 rounded-xl cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                        Módulo 3: Luminax GeoMining
                      </h4>
                      <ChevronRight className="w-4 h-4 text-cyan-300 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Telemetría en vivo con bus NATS JetStream, clustering espacial en PostGIS, soberanía de datos minerales y auditoría Zero Trust / ABAC.
                    </p>
                  </div>

                  <div 
                    onClick={() => setActiveTab('luminaofsol')}
                    className="p-4 bg-slate-900/60 border border-indigo-500/20 hover:border-indigo-500/50 rounded-xl cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono font-bold text-indigo-300 uppercase tracking-wider">
                        Módulo 4: LuminaOfSol Enterprise
                      </h4>
                      <ChevronRight className="w-4 h-4 text-indigo-300 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Blindaje tecnológico offshore, arquitectura de iceberg, operaciones financieras cifradas E2E, microservicios en Go y Anycast L7.
                    </p>
                  </div>

                  <div 
                    onClick={() => setActiveTab('purifier')}
                    className="p-4 bg-slate-900/60 border border-red-500/10 hover:border-red-500/40 rounded-xl cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider">
                        Módulo 5: Sentinel Purifier
                      </h4>
                      <ChevronRight className="w-4 h-4 text-red-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Audita entropía en WebAssembly, deploya el TecADN en jaula segura de Rust, limpia segmentos de memoria y valida firmas criptográficas descentralizadas.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Live activity feed of the entire system */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              
              {/* Coherence Indicators (Radar or stats) */}
              <div className="lg:col-span-4 glass-panel p-5 rounded-xl space-y-4">
                <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                  MÉTRICAS DE SANEAMIENTO DE SISTEMA
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Integridad del ADN Tecnológico</span>
                      <span className="text-emerald-400 font-bold">{tecADNDeployed ? '100%' : '25%'}</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: tecADNDeployed ? '100%' : '25%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Estabilización de Entropía</span>
                      <span className={purifierStep >= 3 ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                        {purifierStep >= 3 ? 'Baja (0.15)' : 'Crítica (0.89)'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: purifierStep >= 3 ? '90%' : '30%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Inmutabilidad de Memoria (Pinecone)</span>
                      <span className="text-cyan-400 font-bold">{memoryRepaired ? 'Sincronizado' : 'Vulnerable'}</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-400 transition-all duration-500" style={{ width: memoryRepaired ? '100%' : '45%' }} />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 space-y-2 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Investigador:</span>
                    <span className="text-white font-bold">{userEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Base de Datos:</span>
                    <span className="text-cyan-400 font-bold">remixed-firestore</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Solfeggio Resonance:</span>
                    <span className="text-emerald-400 font-bold">{gaiaFrequency} Hz</span>
                  </div>
                </div>
              </div>

              {/* Combined System Logs Terminal */}
              <div className="lg:col-span-8 glass-panel p-5 rounded-xl flex flex-col min-h-[250px]">
                <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  REPORTE DE EVENTOS INTEGRADOS (SOVEREIGN INTEGRITY FEED)
                </h3>
                <div className="flex-1 bg-black/80 rounded-lg p-3 font-mono text-[10px] text-slate-300 overflow-y-auto space-y-1.5 border border-white/5 max-h-[200px]">
                  <div>
                    <span className="text-emerald-400">[GAIA_LEDGER]</span> Sincronizado registro de {researchNotesList.length} notas científicas.
                  </div>
                  {purifierLogs.slice(0, 5).map((log, idx) => (
                    <div key={idx}>
                      <span className="text-red-400">[PURIFIER]</span> {log}
                    </div>
                  ))}
                  <div>
                    <span className="text-cyan-400">[SECURE_SHELL]</span> Sello cuántico inmutable firmado por {userEmail}.
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==========================================
            VIEW: CESIUM EARTHVIEWER
           ========================================== */}
        {activeTab === 'earthviewer' && (
          <div className="space-y-6">
            
            {/* Control & Configuration Header block */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-white/5">
              <div>
                <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest">
                  Deep Climate Ledger Active
                </span>
                <h2 className="text-lg font-extrabold text-white mt-1">Explorador Histórico de Gaia</h2>
                <p className="text-[11px] text-slate-400 font-mono">
                  Solfeggio Resonator: <span className="text-emerald-400 font-bold">{gaiaFrequency} Hz</span> • Mirroring: <span className="text-cyan-400 font-bold">Enabled</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => setIsMirrorActive(!isMirrorActive)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-all ${
                    isMirrorActive 
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-bold' 
                      : 'bg-white/5 text-slate-500 border-white/10'
                  }`}
                >
                  {isMirrorActive ? '● MIRRORING ON' : '○ MIRRORING OFF'}
                </button>

                <select
                  value={gaiaFrequency}
                  onChange={(e) => setGaiaFrequency(parseInt(e.target.value))}
                  className="bg-slate-950 text-xs font-mono text-cyan-400 border border-white/10 rounded-lg px-3 py-1.5 focus:outline-none"
                >
                  <option value={432}>432 Hz (Armonía Natural)</option>
                  <option value={528}>528 Hz (Reparación de ADN)</option>
                  <option value={396}>396 Hz (Alineación Mental)</option>
                </select>
              </div>
            </div>

            {/* Grid Layout of EarthViewer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Globe, Controls, and Timeline (7 Columns) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                
                {/* 3D and 2D Interactive Map Container */}
                <div className="relative glass-panel rounded-2xl border border-white/10 h-[400px] w-full bg-black overflow-hidden flex flex-col">
                  
                  {/* Absolute HUD: Era Details */}
                  <div className="absolute top-4 left-4 z-10 pointer-events-none max-w-xs bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-white/10">
                    <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-400 font-bold">
                      <Clock className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: isPlayingEarth ? '3s' : '10s' }} />
                      <span>CÉSIUM SCANNER TEMPORAL</span>
                    </div>
                    <h3 className="text-xl font-black tracking-tight mt-1 text-white uppercase italic">
                      {currentEpoch.name}
                    </h3>
                    <p className="text-xs text-cyan-400 font-mono mt-0.5">
                      Hace {currentEpoch.mya === 0 ? '0' : currentEpoch.mya} Millones de Años ({currentEpoch.era})
                    </p>
                    <div className="my-2 h-px bg-white/10" />
                    <p className="text-[11px] text-slate-300 leading-relaxed italic">
                      "{currentEpoch.description}"
                    </p>
                  </div>

                  {/* Absolute HUD: Climate Indicators */}
                  <div className="absolute bottom-4 left-4 z-10 pointer-events-none bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-white/10 flex flex-col gap-3 min-w-[200px]">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-bold">Composición Atmosférica</span>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      <div>
                        <span className="text-[9px] text-slate-400 block font-mono">O2 ATOM</span>
                        <span className="text-sm font-black text-emerald-400 font-mono">
                          {currentEpoch.o2Percent}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-mono">CO2 TOTAL</span>
                        <span className="text-sm font-black text-red-400 font-mono">
                          {currentEpoch.co2Ppm.toLocaleString()} ppm
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-mono">TEMP. MEDIA</span>
                        <span className="text-sm font-black text-orange-400 font-mono">
                          {currentEpoch.temperatureC} °C
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-mono">DÍA SOLAR</span>
                        <span className="text-sm font-black text-cyan-400 font-mono">
                          {currentEpoch.dayLengthHours} h
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Absolute HUD: Tectonics & Life status */}
                  <div className="absolute top-4 right-4 z-10 pointer-events-none flex flex-col gap-2">
                    {currentEpoch.volcanicActivity > 0.6 && (
                      <div className="bg-red-950/90 border border-red-500/30 rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-red-400 text-[10px] font-mono font-bold">
                        <Flame className="w-3.5 h-3.5 animate-bounce" />
                        <span>FUEGO VOLCÁNICO: {(currentEpoch.volcanicActivity * 100).toFixed(0)}%</span>
                      </div>
                    )}
                    {currentEpoch.glacierExtents > 0.6 && (
                      <div className="bg-sky-950/90 border border-sky-500/30 rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-sky-400 text-[10px] font-mono font-bold">
                        <Snowflake className="w-3.5 h-3.5 animate-pulse" />
                        <span>GLACIACIÓN EXTREMA: {(currentEpoch.glacierExtents * 100).toFixed(0)}%</span>
                      </div>
                    )}
                    <div className="bg-slate-950/90 border border-white/10 rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-emerald-400 text-[10px] font-mono">
                      <Leaf className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[150px] font-bold uppercase">{currentEpoch.activeLife}</span>
                    </div>
                  </div>

                  {/* 3D WebGL Canvas for interactive Globe */}
                  <div className="w-full h-full cursor-grab active:cursor-grabbing">
                    <Canvas camera={{ position: [0, 0, 6.5] }}>
                      <GeologicalGlobe3D epoch={currentEpoch} />
                      <OrbitControls enableZoom={true} enablePan={false} minDistance={4.5} maxDistance={9} />
                    </Canvas>
                  </div>

                  {/* Real-time reflection filter simulation */}
                  <AnimatePresence>
                    {isMirrorActive && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.15 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-cyan-500/20 via-transparent to-emerald-500/20 mix-blend-color-dodge"
                      />
                    )}
                  </AnimatePresence>
                </div>

                {/* Autoplay & Slider controls */}
                <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setIsPlayingEarth(!isPlayingEarth)}
                        className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all ${
                          isPlayingEarth 
                            ? 'bg-red-500/20 border-red-500 text-red-400' 
                            : 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                        }`}
                      >
                        {isPlayingEarth ? <Sliders className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 ml-0.5" />}
                      </button>
                      <div>
                        <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                          Evolución Automática del Paleoclima
                        </h4>
                        <p className="text-[10px] text-slate-400">
                          {isPlayingEarth ? 'Navegando el flujo profundo del tiempo planetario...' : 'Navegación manual activa por defecto.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {GEOLOGICAL_TIMELINE.filter(e => [4500, 2500, 650, 252, 0].includes(e.mya)).map(epoch => (
                        <button
                          key={epoch.mya}
                          onClick={() => { setSelectedMya(epoch.mya); setIsPlayingEarth(false); }}
                          className={`px-2.5 py-1 text-[9px] font-mono border rounded transition-all ${
                            currentEpoch.mya === epoch.mya 
                              ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold' 
                              : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'
                          }`}
                        >
                          {epoch.mya === 0 ? 'Presente' : `-${epoch.mya}Ma`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Precise Time Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-red-400">4.500 Millones de años</span>
                      <span className="text-cyan-400 font-extrabold underline bg-cyan-400/10 px-2 py-0.5 rounded">
                        Seleccionado: {selectedMya === 0 ? '0' : selectedMya} Ma (Millones de años atrás)
                      </span>
                      <span className="text-emerald-400">Presente</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="4500"
                      step="50"
                      value={selectedMya}
                      onChange={(e) => { setSelectedMya(parseInt(e.target.value)); setIsPlayingEarth(false); }}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />

                    {/* Continental Drift info */}
                    <div className="bg-slate-950/80 border border-white/5 p-3 rounded-lg text-[11px] font-mono leading-relaxed space-y-1">
                      <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest block">Paleografía & Deriva Continental:</span>
                      <span className="text-slate-300">{currentEpoch.continentsDescription}</span>
                    </div>
                  </div>

                </div>

              </div>

              {/* Climate Charts & Research Logger (5 Columns) */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                
                {/* Historical Recharts Line Graph */}
                <div className="glass-panel p-5 rounded-xl h-[260px] flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-cyan-400" />
                      COMPORTAMIENTO HISTÓRICO DE O2 / CO2
                    </h3>
                    <span className="text-[8px] font-mono text-slate-400 uppercase">Eje X: Pasado a Presente</span>
                  </div>

                  <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={paleoclimateChartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                        <XAxis dataKey="myaLabel" stroke="#64748b" fontSize={8} fontFamily="monospace" reversed />
                        
                        <YAxis 
                          yAxisId="left" 
                          stroke="#10b981" 
                          fontSize={8} 
                          fontFamily="monospace" 
                          domain={[0, 40]}
                          label={{ value: 'O2 %', angle: -90, position: 'insideLeft', fill: '#10b981', fontSize: 8 }}
                        />
                        <YAxis 
                          yAxisId="right" 
                          orientation="right" 
                          stroke="#ef4444" 
                          fontSize={8} 
                          fontFamily="monospace" 
                          domain={[0, 130000]}
                          label={{ value: 'CO2 ppm', angle: 90, position: 'insideRight', fill: '#ef4444', fontSize: 8 }}
                        />
                        <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: '#ffffff10', fontSize: '9px', fontFamily: 'monospace' }} />
                        
                        {/* Lines */}
                        <Line yAxisId="left" type="monotone" dataKey="Oxigeno" stroke="#10b981" strokeWidth={2} dot={false} />
                        <Line yAxisId="right" type="monotone" dataKey="CO2" stroke="#ef4444" strokeWidth={2} dot={false} />
                        
                        {/* Reference dot for selected MYA */}
                        <ReferenceDot 
                          yAxisId="left"
                          x={currentEpoch.mya === 0 ? 'Presente' : `-${currentEpoch.mya}M`} 
                          y={currentEpoch.o2Percent} 
                          r={5} 
                          fill="#3b82f6" 
                          stroke="#fff" 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Persistent Research Field Log */}
                <div className="glass-panel p-5 rounded-xl flex flex-col flex-1 min-h-[300px]">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    Bitácora Inmutable de Investigación
                  </h3>

                  <form onSubmit={handleSaveNote} className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-lg border border-white/5 text-[10px] font-mono">
                      <User className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="text-slate-400">Científico:</span>
                      <span className="text-white font-bold">{userEmail}</span>
                    </div>

                    <textarea
                      value={researchNoteInput}
                      onChange={(e) => setResearchNoteInput(e.target.value)}
                      placeholder={`Escriba una hipótesis o anomalía encontrada para el ${currentEpoch.name}...`}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 min-h-[70px] resize-none"
                    />

                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-mono text-slate-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>
                          Auto-guardado LocalStorage (30s): {lastAutoSaveTime ? `Último ${lastAutoSaveTime}` : 'Activo'} {isRestored ? '• Restauración Lista' : ''}
                        </span>
                      </span>
                      <button
                        type="submit"
                        disabled={!researchNoteInput.trim()}
                        className="px-3.5 py-1.5 bg-cyan-400 text-slate-950 hover:brightness-110 disabled:opacity-50 text-[10px] font-mono font-bold uppercase rounded-lg transition-all flex items-center gap-1"
                      >
                        <Share2 className="w-3 h-3" />
                        Sellar Nota
                      </button>
                    </div>
                  </form>

                  {/* List of notes */}
                  <div className="flex-1 overflow-y-auto space-y-3 max-h-[150px] pr-1">
                    <AnimatePresence>
                      {researchNotesList.length === 0 ? (
                        <div className="text-center py-6 text-xs font-mono text-slate-500">
                          Sin registros guardados para esta sesión.
                        </div>
                      ) : (
                        researchNotesList.map((log) => (
                          <motion.div
                            key={log.id}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3 bg-white/5 border border-white/5 rounded-lg space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                              <span className="text-cyan-400 font-bold">{log.id}</span>
                              <span>{log.timestamp}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-400 font-bold">
                              <Compass className="w-3.5 h-3.5" />
                              <span>{log.epochName} (-{log.mya} Ma)</span>
                              <span className="text-slate-500">•</span>
                              <span>{log.vibrationalFreq}Hz</span>
                            </div>
                            <p className="text-[10px] text-slate-300 leading-relaxed italic pl-2 border-l border-cyan-400/30">
                              "{log.note}"
                            </p>
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==========================================
            VIEW: YACIMIENTOS DE COLOMBIA
           ========================================== */}
        {activeTab === 'yacimientos' && (
          <ColombiaYacimientosExplorer 
            onSelectEpochMya={handleSelectEpochFromYacimiento}
            onLogResearchNote={handleLogYacimientoResearch}
          />
        )}

        {/* ==========================================
            VIEW: LUMINAX GEOMINING INTELLIGENCE
           ========================================== */}
        {activeTab === 'geomining' && (
          <LuminaxGeoMiningPanel
            userEmail={userEmail}
            onOpenExportModal={() => setIsAppExportModalOpen(true)}
            onSelectYacimiento={(y) => {
              setSelectedMya(y.mya);
              setActiveTab('earthviewer');
            }}
          />
        )}

        {/* ==========================================
            VIEW: LUMINAOFSOL ENTERPRISE ECOSYSTEM
           ========================================== */}
        {activeTab === 'luminaofsol' && (
          <LuminaOfSolEnterprisePanel userEmail={userEmail} />
        )}

        {/* ==========================================
            VIEW: SENTINEL NEXUS PURIFIER
           ========================================== */}
        {activeTab === 'purifier' && (
          <div className="space-y-6">
            
            {/* Purifier Header Panel */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-white/5">
              <div>
                <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/30 rounded text-[9px] font-mono text-red-400 font-bold uppercase tracking-widest flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-red-400 animate-pulse" />
                  Saneamiento de Entropía Activo
                </span>
                <h2 className="text-lg font-extrabold text-white mt-1">Soberanía de Código y ADN Cuántico</h2>
                <p className="text-[11px] text-slate-400 font-mono">
                  Saneamiento en tiempo real con aislamiento de procesos • Lead: <span className="text-red-400">{userEmail}</span>
                </p>
              </div>

              <button
                onClick={handleResetPurifier}
                className="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 border border-white/10 rounded-lg text-[10px] font-mono flex items-center gap-1.5 text-slate-400 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                REINICIAR PURIFICADOR
              </button>
            </div>

            {/* ZK-SNARK DATASET INTEGRITY VERIFIER */}
            <ZkSnarkDatasetVerifier userEmail={userEmail} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Pipeline Roadmap & Sandbox (7 Columns) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                
                {/* Pipeline Roadmap Steps */}
                <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-red-400" />
                    PIPELINE DE DESCONTAMINACIÓN CUÁNTICA
                  </h3>

                  {/* Horizontal steps flow */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[
                      { name: 'Cese Red', step: 1 },
                      { name: 'Scan WASM', step: 2 },
                      { name: 'TecADN deploy', step: 3 },
                      { name: 'Snap RAM', step: 4 },
                      { name: 'Firma Crypto', step: 5 },
                      { name: 'Reintegración', step: 6 }
                    ].map((s, idx) => {
                      const isDone = idx < purifierStep;
                      const isCurrent = idx === purifierStep;
                      return (
                        <div
                          key={s.step}
                          className={`p-2 rounded-xl border font-mono text-center flex flex-col items-center justify-between gap-1 transition-all ${
                            isCurrent 
                              ? 'bg-red-500/10 border-red-500 text-red-400 shadow-md shadow-red-500/5' 
                              : isDone 
                              ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' 
                              : 'bg-slate-950/40 border-white/5 text-slate-500'
                          }`}
                        >
                          <span className="text-[8px] opacity-60">0{s.step}</span>
                          <span className="text-[9px] font-bold block truncate w-full">{s.name}</span>
                          <div className={`w-1.5 h-1.5 rounded-full ${isDone ? 'bg-emerald-500' : isCurrent ? 'bg-red-500 animate-ping' : 'bg-slate-600'}`} />
                        </div>
                      );
                    })}
                  </div>

                  {/* Dynamic Panel based on current pipeline step */}
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 relative overflow-hidden min-h-[180px] flex flex-col justify-between">
                    
                    {/* Big watermark identifier */}
                    <div className="absolute -right-4 -bottom-6 text-8xl font-mono text-white/5 font-black pointer-events-none select-none">
                      0{purifierStep + 1}
                    </div>

                    {purifierStep === 0 && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-mono font-bold text-red-400 uppercase tracking-widest flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 animate-bounce" />
                            PASO 1: CESE INMEDIATO DE OPERACIONES DEL NODO
                          </h4>
                          <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                            Se detectó una inyección maliciosa mutante en los enrutadores de red. Proceda a apagar el nodo inmediatamente para aislar los hilos lógicos y evitar que el bot contamine la memoria vectorial semántica Pinecone.
                          </p>
                        </div>

                        <button
                          onClick={handleShutdownNode}
                          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-mono text-[11px] font-bold rounded-lg transition-all flex items-center gap-2"
                        >
                          <Lock className="w-4 h-4" />
                          APAGAR NODO Y FORZAR CORTE DE RED
                        </button>
                      </div>
                    )}

                    {purifierStep === 1 && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Binary className="w-4 h-4" />
                            PASO 2: ESPECTRO DE ENTROPÍA MEDIANTE WEBASSEMBLY
                          </h4>
                          <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                            Configure el límite de tolerancia de entropía para la auditoría de compilados binarios. El motor WebAssembly mapeará byte por byte buscando inyecciones sospechosas.
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-slate-900/60 p-3 rounded-lg border border-white/5">
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between text-[10px] font-mono text-slate-400">
                              <span>LÍMITE DE ENTROPÍA ESTABLECIDO</span>
                              <span className="text-amber-400 font-bold">{entropyThreshold}</span>
                            </div>
                            <input 
                              type="range"
                              min="0.35"
                              max="0.95"
                              step="0.05"
                              value={entropyThreshold}
                              onChange={(e) => setEntropyThreshold(parseFloat(e.target.value))}
                              className="w-full h-1 bg-white/10 rounded-lg appearance-none accent-amber-400 cursor-pointer"
                            />
                          </div>

                          <button
                            onClick={handleRunEntropyAudit}
                            disabled={isAuditing}
                            className="px-4 py-2 bg-amber-500 text-slate-950 hover:brightness-110 disabled:opacity-50 font-mono text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5"
                          >
                            {isAuditing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                            CORRER AUDITORÍA WASM
                          </button>
                        </div>

                        {auditProgress > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[9px] font-mono text-slate-400">
                              <span>ANALIZANDO SECTORES COMPILADOS...</span>
                              <span>{auditProgress}%</span>
                            </div>
                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-400 transition-all duration-300" style={{ width: `${auditProgress}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {purifierStep === 2 && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Fingerprint className="w-4 h-4 animate-pulse" />
                            PASO 3: DEPLOY DEL ADN TECNOLÓGICO (TecADN) EN RUST
                          </h4>
                          <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                            Con la auditoría finalizada, use el compilador en jaula segura de Rust para regenerar las firmas de ADN tecnológico limpio (TecADN). Esto reescribirá los binarios infectados.
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            onClick={handleDeployTecADN}
                            disabled={tecADNProgress > 0 && tecADNProgress < 100}
                            className="px-4 py-2 bg-cyan-500 text-slate-950 hover:brightness-110 font-mono text-[11px] font-bold rounded-lg transition-all flex items-center gap-2"
                          >
                            <RotateCcw className="w-4 h-4" />
                            RE-ESCRIBIR BINARIOS CON TecADN
                          </button>
                          
                          {tecADNDeployed && (
                            <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1.5">
                              <CheckCircle2 className="w-4.5 h-4.5" /> SECUENCIA TecADN FIRMADA
                            </span>
                          )}
                        </div>

                        {tecADNProgress > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[9px] font-mono text-slate-400">
                              <span>APLICANDO INYECCIÓN TecADN SEGURA...</span>
                              <span>{tecADNProgress}%</span>
                            </div>
                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-cyan-400 transition-all duration-200" style={{ width: `${tecADNProgress}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {purifierStep === 3 && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-mono font-bold text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Database className="w-4 h-4" />
                            PASO 4: RECUPERACIÓN DE MEMORIA Y SNAPSHOTTING SEMÁNTICO
                          </h4>
                          <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                            Para subsanar las fugas de memoria, descargamos el último snapshot inmutable desde la base vectorial Pinecone para re-establecer punteros del sistema libres de corrupción.
                          </p>
                        </div>

                        <button
                          onClick={handleRemapMemory}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-mono text-[11px] font-bold rounded-lg transition-all flex items-center gap-2"
                        >
                          <Activity className="w-4 h-4" />
                          APLICAR SNAPSHOT INTEGRAL PINECONE
                        </button>
                      </div>
                    )}

                    {purifierStep === 4 && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Lock className="w-4 h-4" />
                            PASO 5: DESAFÍO CRIPTOGRÁFICO DE IDENTIDAD SENTINEL
                          </h4>
                          <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                            Proceda con la firma asimétrica de claves cuánticas frente al ledger inmutable descentralizado para confirmar la titularidad legítima del nodo a nombre de {userEmail}.
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            onClick={handleVerifyCryptoSign}
                            disabled={cryptoSignatureValid}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-white font-mono text-[11px] font-bold rounded-lg transition-all flex items-center gap-2"
                          >
                            <Fingerprint className="w-4 h-4 text-emerald-400 animate-pulse" />
                            FIRMAR REGISTRO DE INTEGRIDAD
                          </button>

                          {cryptoSignatureValid && (
                            <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1.5">
                              <ShieldCheck className="w-4.5 h-4.5" /> FIRMA VALIDADA CORRECTAMENTE
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {purifierStep === 5 && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Network className="w-4 h-4" />
                            PASO 6: LIBERACIÓN DE CUARENTENA Y REINTEGRACIÓN
                          </h4>
                          <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                            El nodo ha cumplido con todos los requisitos de purga de virus, entropía baja y firmas digitales legítimas. Promueva el clúster de Kubernetes para reactivar el tráfico seguro.
                          </p>
                        </div>

                        <button
                          onClick={handleReleaseQuarantine}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[11px] font-bold rounded-lg transition-all flex items-center gap-2"
                        >
                          <Sliders className="w-4 h-4" />
                          RE-INTEGRAR NODO A LA RED ACTIVA
                        </button>
                      </div>
                    )}

                    {purifierStep === 6 && (
                      <div className="bg-emerald-950/40 p-4 border border-emerald-500/30 rounded-xl space-y-2 text-center">
                        <div className="flex justify-center">
                          <CheckCircle2 className="w-8 h-8 text-emerald-400 animate-bounce" />
                        </div>
                        <h4 className="text-xs font-mono font-black text-emerald-400 uppercase tracking-widest">
                          SANEAMIENTO COMPLETADO EXITOSAMENTE
                        </h4>
                        <p className="text-[11px] text-slate-300">
                          Todo el clúster cuántico está descontaminado de bots. Su ADN Tecnológico (TecADN) está certificado inmutable, y la red ha salido de cuarentena con estabilidad absoluta.
                        </p>
                      </div>
                    )}

                  </div>
                </div>

                {/* Purifier Logs Console */}
                <div className="glass-panel p-4 rounded-xl flex flex-col flex-1 min-h-[220px]">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Terminal className="w-4 h-4 text-red-400" />
                      CONSOLA SANITARIA (SANDBOX_KERNEL_STREAM)
                    </h3>
                    <span className="text-[8px] font-mono text-red-400 flex items-center gap-1 bg-red-500/5 px-2 py-0.5 border border-red-500/10 rounded">
                      <Radio className="w-3 h-3 animate-pulse" />
                      INTERACTIVE
                    </span>
                  </div>

                  <div className="flex-1 bg-black/85 rounded-lg p-3 font-mono text-[10px] text-slate-300 overflow-y-auto space-y-1.5 border border-white/5 max-h-[180px]">
                    {purifierLogs.map((log, idx) => (
                      <div key={idx} className="leading-relaxed">
                        <span className="text-slate-500">&gt;</span> {log}
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Entropy Analytics & RAM Matrix (5 Columns) */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                
                {/* Entropy trend chart */}
                <div className="glass-panel p-4 rounded-xl h-[220px] flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-red-500" />
                      RANGO DE ENTROPÍA DE PILA COMPILADA
                    </h3>
                    <span className="text-[8px] font-mono text-slate-400 uppercase">Audit Waves</span>
                  </div>

                  <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={purifierEntropyChartData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
                        <XAxis dataKey="time" stroke="#64748b" fontSize={8} fontFamily="monospace" />
                        <YAxis stroke="#64748b" fontSize={8} fontFamily="monospace" domain={[0, 1]} />
                        <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: '#ffffff10', fontSize: '9px', fontFamily: 'monospace' }} />
                        
                        <Area 
                          type="monotone" 
                          dataKey="current" 
                          stroke="#ef4444" 
                          fill="rgba(239, 68, 68, 0.1)" 
                          strokeWidth={1.5} 
                          name="Infectado"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="clean" 
                          stroke="#10b981" 
                          fill="rgba(16, 185, 129, 0.1)" 
                          strokeWidth={1.5} 
                          name="Restaurado"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live Process list from Sandbox */}
                <div className="glass-panel p-4 rounded-xl flex flex-col gap-2.5">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    HILOS CONFINADOS EN SANDBOX DE KUBERNETES
                  </h3>

                  <div className="space-y-2">
                    {processes.map((proc) => {
                      const isHighEntropy = proc.entropy > entropyThreshold;
                      return (
                        <div 
                          key={proc.id} 
                          className="p-2 bg-slate-950 border border-white/5 rounded-lg flex items-center justify-between gap-4 text-xs font-mono"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-slate-500">{proc.id}</span>
                              <span className="text-white font-bold">{proc.name}</span>
                            </div>
                            <span className="text-[9px] text-slate-400 block">Signature: {proc.immutableSignature}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <span className="text-[8px] text-slate-500 uppercase block">Entropía</span>
                              <span className={`font-bold ${isHighEntropy ? 'text-red-400' : 'text-emerald-400'}`}>
                                {(proc.entropy * 100).toFixed(0)}%
                              </span>
                            </div>

                            <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                              proc.status === 'infected' 
                                ? 'bg-red-500/10 border border-red-500/30 text-red-400 animate-pulse' 
                                : proc.status === 'isolated'
                                ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                                : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                            }`}>
                              {proc.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* RAM Sector Blocks Matrix */}
                <div className="glass-panel p-4 rounded-xl flex flex-col gap-2">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-purple-400" />
                    MATRIZ FÍSICA DE SEGMENTOS DE MEMORIA
                  </h3>

                  <div className="grid grid-cols-4 gap-1.5">
                    {memoryBlocks.map((block) => (
                      <div 
                        key={block.address}
                        className={`p-1.5 rounded border text-center transition-all ${
                          block.corrupt 
                            ? 'bg-red-500/10 border-red-500/40 text-red-400 animate-pulse' 
                            : block.repaired 
                            ? 'bg-purple-500/10 border-purple-500/40 text-purple-400' 
                            : 'bg-slate-950 border-white/5 text-slate-400'
                        }`}
                        title={`${block.address}: ${block.value}`}
                      >
                        <span className="text-[8.5px] font-mono block">{block.address}</span>
                        <div className="h-1 w-full bg-current opacity-30 mt-1 rounded" />
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==========================================
            VIEW: PROJECT MANAGEMENT DASHBOARD
           ========================================== */}
        {activeTab === 'management' && (
          <ProjectManagementDashboard userEmail={userEmail} />
        )}

        {/* ==========================================
            VIEW: LUMINAX NEXUS GOVERNANCE & OPERATIONS OS
           ========================================== */}
        {activeTab === 'nexus_os' && (
          <LuminaxNexusGovernancePanel userEmail={userEmail} />
        )}

      </main>

      {/* Export Dossier Modal (Global level) */}
      <ExportDossierModal
        isOpen={isAppExportModalOpen}
        onClose={() => setIsAppExportModalOpen(false)}
        timelineData={GEOLOGICAL_TIMELINE}
        researchNotes={researchNotesList}
        userEmail={userEmail}
      />

      {/* ==========================================
          FOOTER ETHICS BANNER
         ========================================== */}
      <footer className="mt-12 glass-panel border-t border-white/5 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-[10px] font-mono text-slate-400 text-center md:text-left">
        <p>© 2026 Sentinel Nexus Purifier. Diseñado bajo directivas estrictas de Saneamiento Quántico.</p>
        <p className="flex items-center gap-1.5 justify-center md:justify-end text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Sello de Confianza Inmutable para {userEmail}</span>
        </p>
      </footer>

    </div>
  );
}
