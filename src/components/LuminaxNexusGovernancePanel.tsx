import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Scale,
  Coins,
  Radio,
  Recycle,
  CheckSquare,
  GitBranch,
  Lock,
  EyeOff,
  FileCheck2,
  Download,
  Search,
  SlidersHorizontal,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Power,
  Plus,
  Cpu,
  Server
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

interface LuminaxNexusGovernancePanelProps {
  userEmail: string;
}

type NexusSubTab = 'compliance' | 'reconciliation' | 'frequency' | 'circular' | 'roadmap';

type RegulatoryDomain =
  | 'Aduanas Geopolíticas'
  | 'Licencias Ambientales'
  | 'Cambiario Geopolítico'
  | 'Certificación de Refinería';

interface RegulatoryProcedure {
  id: string;
  domain: RegulatoryDomain;
  jurisdiction: string;
  referenceCode: string;
  amountUsd: number;
  mirrorMode: boolean;
  subjectiveBytesRetained: number;
  stateHash: string;
  status: 'Sellado QLDB' | 'En Verificación' | 'Pendiente de Firma';
  timestamp: string;
}

interface HybridAssetEntry {
  id: string;
  category: 'Materias Primas' | 'Inventario Tangible' | 'Criptoactivos';
  assetName: string;
  physicalLot: string;
  ledgerToken: string;
  physicalQty: number;
  unit: string;
  tangibleValueUsd: number;
  onChainValueUsd: number;
  status: 'Conciliado' | 'Desviación' | 'En Tránsito';
  lastSync: string;
}

interface TelemetryChannel {
  id: string;
  name: string;
  source: string;
  frequencyHz: number;
  maxHz: number;
  revoked: boolean;
  ephemeralOnly: boolean;
  kbPerSec: number;
}

interface CircularBatch {
  id: string;
  plant: string;
  inputMaterial: string;
  inputMassKg: number;
  recoveredMassKg: number;
  byproductKg: number;
  controlledLossKg: number;
  labMethod: string;
  co2AvoidedKg: number;
  timestamp: string;
}

interface ClosureCheckItem {
  id: string;
  facilityType: 'refinery' | 'datacenter';
  code: string;
  label: string;
  standard: string;
  verified: boolean;
}

interface RoadmapPhase {
  phase: number;
  title: string;
  objective: string;
  stackFocus: string;
  deliverables: string[];
  status: 'Completada' | 'En Ejecución' | 'Planificada';
}

const STORAGE_KEY_PROCEDURES = 'luminax_nexus_os_procedures_v1';

async function computeSha256Hex(payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

const INITIAL_PROCEDURES: RegulatoryProcedure[] = [
  {
    id: 'NX-REG-2026-01',
    domain: 'Aduanas Geopolíticas',
    jurisdiction: 'DIAN Colombia / Puerto Cartagena',
    referenceCode: 'DEX-600-2026-8841',
    amountUsd: 184500,
    mirrorMode: true,
    subjectiveBytesRetained: 0,
    stateHash: '8f3c91a4e20b77d4190a4d11c8b3f5e0219c6a8d3e4f12b7c901a4e8d71b3c02',
    status: 'Sellado QLDB',
    timestamp: '2026-11-10 09:14 UTC'
  },
  {
    id: 'NX-REG-2026-02',
    domain: 'Cambiario Geopolítico',
    jurisdiction: 'Banco de la República / FDC-02',
    referenceCode: 'FX-NUM-1042-2026',
    amountUsd: 92400,
    mirrorMode: true,
    subjectiveBytesRetained: 0,
    stateHash: '4a71de9023bf81c45602a98e71dc4409b2f7e81234a5c6d7e8f90123456789ab',
    status: 'Sellado QLDB',
    timestamp: '2026-11-10 14:32 UTC'
  },
  {
    id: 'NX-REG-2026-03',
    domain: 'Licencias Ambientales',
    jurisdiction: 'ANLA / Cuenca Magdalena Medio',
    referenceCode: 'VITAL-ANLA-2026-319',
    amountUsd: 45000,
    mirrorMode: true,
    subjectiveBytesRetained: 0,
    stateHash: 'c2091b74e8a35512d9f8c7a6b543210fedcba9876543210abcdef12345678901',
    status: 'En Verificación',
    timestamp: '2026-11-11 08:05 UTC'
  },
  {
    id: 'NX-REG-2026-04',
    domain: 'Certificación de Refinería',
    jurisdiction: 'Ecopetrol Barrancabermeja / ASTM D287',
    referenceCode: 'CERT-ALS-2026-86933',
    amountUsd: 310000,
    mirrorMode: true,
    subjectiveBytesRetained: 0,
    stateHash: '9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e',
    status: 'Sellado QLDB',
    timestamp: '2026-11-11 16:48 UTC'
  }
];

const INITIAL_ASSETS: HybridAssetEntry[] = [
  {
    id: 'AST-01',
    category: 'Materias Primas',
    assetName: 'Crudo Castilla Blend (API 18.8)',
    physicalLot: 'LOT-LLN-2026-44',
    ledgerToken: 'LUMX-CRUDO-BBL',
    physicalQty: 2500,
    unit: 'bbl',
    tangibleValueUsd: 172500,
    onChainValueUsd: 172500,
    status: 'Conciliado',
    lastSync: '16:40 UTC'
  },
  {
    id: 'AST-02',
    category: 'Materias Primas',
    assetName: 'Concentrado Polimetálico Au-Cu (Marmato)',
    physicalLot: 'LOT-CAL-2026-19',
    ledgerToken: 'LUMX-AU-GR',
    physicalQty: 1450,
    unit: 'g eq.',
    tangibleValueUsd: 121800,
    onChainValueUsd: 119600,
    status: 'Desviación',
    lastSync: '16:38 UTC'
  },
  {
    id: 'AST-03',
    category: 'Inventario Tangible',
    assetName: 'Ferroníquel Refinado (Cerro Matoso)',
    physicalLot: 'LOT-COR-2026-08',
    ledgerToken: 'LUMX-NI-MT',
    physicalQty: 12.4,
    unit: 'TM',
    tangibleValueUsd: 198400,
    onChainValueUsd: 198400,
    status: 'Conciliado',
    lastSync: '16:42 UTC'
  },
  {
    id: 'AST-04',
    category: 'Criptoactivos',
    assetName: 'Colateral Estable USDC (Tesorería Cambiaria)',
    physicalLot: 'CUST-FIDC-092',
    ledgerToken: 'USDC-SOL-TREASURY',
    physicalQty: 150000,
    unit: 'USDC',
    tangibleValueUsd: 150000,
    onChainValueUsd: 150000,
    status: 'Conciliado',
    lastSync: '16:44 UTC'
  },
  {
    id: 'AST-05',
    category: 'Inventario Tangible',
    assetName: 'Catalizador Platino-Renio Reciclado',
    physicalLot: 'LOT-REF-2026-71',
    ledgerToken: 'LUMX-CIRC-PT',
    physicalQty: 340,
    unit: 'kg',
    tangibleValueUsd: 88400,
    onChainValueUsd: 86900,
    status: 'Desviación',
    lastSync: '16:31 UTC'
  }
];

const INITIAL_CHANNELS: TelemetryChannel[] = [
  {
    id: 'ch-customs',
    name: 'Aduanas & Manifiestos Geopolíticos',
    source: 'Kafka / topic.aduanas.mtls',
    frequencyHz: 18,
    maxHz: 60,
    revoked: false,
    ephemeralOnly: true,
    kbPerSec: 14.4
  },
  {
    id: 'ch-env',
    name: 'Sensores Ambientales & Emisiones',
    source: 'Edge RISC-V / ANLA-Telemetry',
    frequencyHz: 12,
    maxHz: 60,
    revoked: false,
    ephemeralOnly: true,
    kbPerSec: 9.6
  },
  {
    id: 'ch-lab',
    name: 'Laboratorio I+D & Espectrometría',
    source: 'Lab-Gateway / ASTM-Stream',
    frequencyHz: 24,
    maxHz: 60,
    revoked: false,
    ephemeralOnly: true,
    kbPerSec: 19.2
  },
  {
    id: 'ch-dc',
    name: 'Centros de Datos Perimetrales Zero-Trust',
    source: 'K8s-Sovereign / Envoy-mTLS',
    frequencyHz: 30,
    maxHz: 60,
    revoked: false,
    ephemeralOnly: true,
    kbPerSec: 24.0
  }
];

const INITIAL_CIRCULAR_BATCHES: CircularBatch[] = [
  {
    id: 'CIRC-2026-101',
    plant: 'Planta Circular Barrancabermeja',
    inputMaterial: 'Lodos Catalíticos FCC + Residuos Hidrocarburos',
    inputMassKg: 4200,
    recoveredMassKg: 3570,
    byproductKg: 462,
    controlledLossKg: 168,
    labMethod: 'ASTM D2887 + ICP-MS',
    co2AvoidedKg: 5840,
    timestamp: '2026-11-11 10:15'
  },
  {
    id: 'CIRC-2026-102',
    plant: 'Laboratorio Hidrometalúrgico Antioquia',
    inputMaterial: 'Relaves Polimetálicos Au-Cu-Ag',
    inputMassKg: 2800,
    recoveredMassKg: 2296,
    byproductKg: 392,
    controlledLossKg: 112,
    labMethod: 'Fluorescencia XRF + Lixiviación Zero-Cyanide',
    co2AvoidedKg: 3190,
    timestamp: '2026-11-11 15:02'
  }
];

const INITIAL_CLOSURE_CHECKS: ClosureCheckItem[] = [
  {
    id: 'ref-1',
    facilityType: 'refinery',
    code: 'ASTM-D287',
    label: 'Validación final de gravedad API, azufre (D4294) y viscosidad (D445) en lote de despacho',
    standard: 'ASTM D287 / D4294 / D445',
    verified: true
  },
  {
    id: 'ref-2',
    facilityType: 'refinery',
    code: 'MASS-BAL',
    label: 'Cierre de balance de masa en líneas de crudo y reciclaje de nafta diluyente (tolerancia < 0.3%)',
    standard: 'ISO 50001 / Balance Circular',
    verified: true
  },
  {
    id: 'ref-3',
    facilityType: 'refinery',
    code: 'QLDB-SEAL',
    label: 'Conciliación de inventario físico vs. registro inmutable QLDB y despacho DIAN DEX',
    standard: 'Ledger QLDB + DIAN 600',
    verified: false
  },
  {
    id: 'ref-4',
    facilityType: 'refinery',
    code: 'MIRROR-PURGE',
    label: 'Purga de buffers de intención deliberativa en memoria Redis Enterprise (0 bytes residuales)',
    standard: 'Acting as a Mirror / ZK-Proof',
    verified: false
  },
  {
    id: 'dc-1',
    facilityType: 'datacenter',
    code: 'MTLS-ROT',
    label: 'Rotación de certificados mTLS entre nodos Kafka y microservicios Actix-web/Tokio',
    standard: 'Zero-Trust K8s / SPIFFE',
    verified: true
  },
  {
    id: 'dc-2',
    facilityType: 'datacenter',
    code: 'COCKROACH-QUORUM',
    label: 'Verificación de quórum multirregión en CockroachDB y respaldo inmutable de hashes',
    standard: 'Raft Quorum / RPO = 0s',
    verified: true
  },
  {
    id: 'dc-3',
    facilityType: 'datacenter',
    code: 'FIDO2-ATTEST',
    label: 'Atestación de operadores mediante Keycloak OIDC + WebAuthn/FIDO2 y prueba ZK-SNARK',
    standard: 'FIDO2 / Groth16',
    verified: false
  },
  {
    id: 'dc-4',
    facilityType: 'datacenter',
    code: 'FREQ-AUDIT',
    label: 'Verificación de políticas de revocación del Filtro de Frecuencia antes de sellado de turno',
    standard: 'Sovereign Telemetry Policy',
    verified: false
  }
];

const INITIAL_ROADMAP: RoadmapPhase[] = [
  {
    phase: 1,
    title: 'Diseño Ontológico y Mapeo de Matrices Regulatorias',
    objective: 'Estandarización de reglas de aduanas, divisas geopolíticas, refinerías y permisos ambientales.',
    stackFocus: 'CockroachDB Schemas · Ontología DIAN / ANLA / ASTM',
    deliverables: [
      'Taxonomía unificada de códigos arancelarios, numerales cambiarios y licencias ambientales',
      'Reglas de validación cruzada entre despacho físico de refinería y declaración DEX',
      'Modelo de datos inmutable sin almacenamiento de metadatos de perfilamiento'
    ],
    status: 'Completada'
  },
  {
    phase: 2,
    title: 'Infraestructura Zero-Trust y Esquemas ZK de Identidad (Privacidad del Yo)',
    objective: 'Autenticación federada y ejecución de trámites deliberativos sin persistir intenciones subjetivas.',
    stackFocus: 'Keycloak OIDC · WebAuthn/FIDO2 · WebAssembly ZK-SNARKs',
    deliverables: [
      'Flujo de identidad federada Keycloak con llaves hardware FIDO2',
      'Cómputo criptográfico client-side en WebAssembly para pruebas ZK de elegibilidad',
      'Módulo Acting as a Mirror con purga garantizada de borradores en memoria'
    ],
    status: 'Completada'
  },
  {
    phase: 3,
    title: 'Núcleo de Microservicios en Rust para Conciliación y Logística Aduanera',
    objective: 'Motor de alto rendimiento para conciliar materias primas, inventario tangible y criptoactivos.',
    stackFocus: 'Rust Actix-web · Tokio gRPC · Apache Kafka mTLS · QLDB',
    deliverables: [
      'Orquestador asíncrono gRPC para conciliación en tiempo real de spreads y colaterales',
      'Bus de eventos Apache Kafka con cifrado mutuo TLS entre fronteras jurisdiccionales',
      'Sellado de transacciones finales sobre Ledger inmutable QLDB'
    ],
    status: 'En Ejecución'
  },
  {
    phase: 4,
    title: 'Conectores de Telemetría y Filtro de Frecuencia Soberano',
    objective: 'Integración de laboratorios I+D, centros de datos y plantas de reciclaje con control explícito de flujo.',
    stackFocus: 'Redis Enterprise · Edge Collectors · Sovereign Frequency Filter',
    deliverables: [
      'Conectores de espectrometría y balance de masa para economía circular',
      'Panel de modulación en Hz y botón de revocación inmediata por canal de telemetría',
      'Emisión exclusiva de ecos efímeros sin historial predictivo'
    ],
    status: 'En Ejecución'
  },
  {
    phase: 5,
    title: 'Simulación de Auditorías Cruzadas y Protocolos de Cierre Operacional Enterprise',
    objective: 'Calibración final de orquestadores de cierre para refinerías e infraestructura crítica.',
    stackFocus: 'Kubernetes Multicloud Híbrido · Auditoría Multilateral',
    deliverables: [
      'Simulacros de auditoría multilateral simultánea (DIAN, ANLA, ASTM y Auditores Externos)',
      'Orquestador de cierre operativo con generación automática de actas SHA-256',
      'Despliegue en clústeres soberanos perimetrales con políticas Zero-Trust'
    ],
    status: 'Planificada'
  }
];

export const LuminaxNexusGovernancePanel: React.FC<LuminaxNexusGovernancePanelProps> = ({ userEmail }) => {
  const [activeSubTab, setActiveSubTab] = useState<NexusSubTab>('compliance');

  // --- Module 1: Compliance & Acting as a Mirror ---
  const [procedures, setProcedures] = useState<RegulatoryProcedure[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROCEDURES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return INITIAL_PROCEDURES;
  });

  const [domainFilter, setDomainFilter] = useState<string>('Todos');
  const [procedureSearch, setProcedureSearch] = useState<string>('');
  const [newDomain, setNewDomain] = useState<RegulatoryDomain>('Aduanas Geopolíticas');
  const [newJurisdiction, setNewJurisdiction] = useState<string>('DIAN Colombia / Cartagena');
  const [newRefCode, setNewRefCode] = useState<string>('DEX-2026-9910');
  const [newAmountUsd, setNewAmountUsd] = useState<string>('75000');
  const [subjectiveIntention, setSubjectiveIntention] = useState<string>('');
  const [mirrorModeEnabled, setMirrorModeEnabled] = useState<boolean>(true);
  const [lastMirrorPurgeNotice, setLastMirrorPurgeNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROCEDURES, JSON.stringify(procedures));
    } catch {
      // ignore storage errors
    }
  }, [procedures]);

  const filteredProcedures = useMemo(() => {
    return procedures.filter((p) => {
      const matchDomain = domainFilter === 'Todos' || p.domain === domainFilter;
      const q = procedureSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.referenceCode.toLowerCase().includes(q) ||
        p.jurisdiction.toLowerCase().includes(q) ||
        p.stateHash.toLowerCase().includes(q);
      return matchDomain && matchSearch;
    });
  }, [procedures, domainFilter, procedureSearch]);

  const handleSubmitRegulatoryProcedure = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Math.max(0, Number(newAmountUsd) || 0);
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const objectivePayload = `${newDomain}|${newJurisdiction}|${newRefCode}|${numericAmount}|${now}|${userEmail}`;
    const stateHash = await computeSha256Hex(objectivePayload);
    const retainedBytes = mirrorModeEnabled ? 0 : new TextEncoder().encode(subjectiveIntention).length;

    const created: RegulatoryProcedure = {
      id: `NX-REG-2026-${String(procedures.length + 1).padStart(2, '0')}`,
      domain: newDomain,
      jurisdiction: newJurisdiction.trim() || 'Jurisdicción Soberana',
      referenceCode: newRefCode.trim() || `TRM-${Date.now().toString().slice(-6)}`,
      amountUsd: numericAmount,
      mirrorMode: mirrorModeEnabled,
      subjectiveBytesRetained: retainedBytes,
      stateHash,
      status: 'Sellado QLDB',
      timestamp: now
    };

    setProcedures((prev) => [created, ...prev]);

    if (mirrorModeEnabled) {
      const purgedChars = subjectiveIntention.length;
      setSubjectiveIntention('');
      setLastMirrorPurgeNotice(
        `Protocolo Acting as a Mirror ejecutado: ${purgedChars} caracteres de intención deliberativa purgados en RAM (0 bytes persistidos). Estado regulatorio sellado: ${stateHash.slice(0, 16)}...`
      );
    } else {
      setLastMirrorPurgeNotice(
        `Trámite registrado sin modo Mirror (${retainedBytes} bytes de borrador retenidos). Sello: ${stateHash.slice(0, 16)}...`
      );
    }
  };

  const handleAdvanceProcedureStatus = (id: string) => {
    setProcedures((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: RegulatoryProcedure['status'] =
          item.status === 'Pendiente de Firma'
            ? 'En Verificación'
            : item.status === 'En Verificación'
            ? 'Sellado QLDB'
            : 'Sellado QLDB';
        return { ...item, status: nextStatus };
      })
    );
  };

  // --- Module 2: Hybrid Asset Reconciliation ---
  const [assets, setAssets] = useState<HybridAssetEntry[]>(INITIAL_ASSETS);
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<string>('Todos');
  const [assetSearch, setAssetSearch] = useState<string>('');
  const [reconciliationSeal, setReconciliationSeal] = useState<string | null>(null);

  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      const matchCat = assetCategoryFilter === 'Todos' || a.category === assetCategoryFilter;
      const q = assetSearch.trim().toLowerCase();
      const matchQuery =
        !q ||
        a.assetName.toLowerCase().includes(q) ||
        a.physicalLot.toLowerCase().includes(q) ||
        a.ledgerToken.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [assets, assetCategoryFilter, assetSearch]);

  const assetTotals = useMemo(() => {
    const tangible = assets.reduce((acc, item) => acc + item.tangibleValueUsd, 0);
    const onChain = assets.reduce((acc, item) => acc + item.onChainValueUsd, 0);
    const discrepancies = assets.filter((item) => item.status === 'Desviación').length;
    return { tangible, onChain, delta: tangible - onChain, discrepancies };
  }, [assets]);

  const handleReconcileSingleAsset = async (id: string) => {
    const syncTime = new Date().toISOString().slice(11, 16) + ' UTC';
    setAssets((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              onChainValueUsd: item.tangibleValueUsd,
              status: 'Conciliado',
              lastSync: syncTime
            }
          : item
      )
    );
    const hash = await computeSha256Hex(`RECONCILE|${id}|${syncTime}`);
    setReconciliationSeal(`Conciliación atómica ejecutada para ${id} · Proof SHA-256: ${hash.slice(0, 20)}...`);
  };

  const handleReconcileAllAssets = async () => {
    const syncTime = new Date().toISOString().slice(11, 16) + ' UTC';
    setAssets((prev) =>
      prev.map((item) => ({
        ...item,
        onChainValueUsd: item.tangibleValueUsd,
        status: 'Conciliado',
        lastSync: syncTime
      }))
    );
    const hash = await computeSha256Hex(`RECONCILE-ALL|${assets.length}|${syncTime}`);
    setReconciliationSeal(`Conciliación global completada (${assets.length} posiciones) · QLDB Root: ${hash.slice(0, 24)}...`);
  };

  const handleExportAssetsCsv = () => {
    const headers = [
      'ID',
      'Categoria',
      'Activo',
      'Lote_Fisico',
      'Token_Ledger',
      'Cantidad',
      'Unidad',
      'Valor_Tangible_USD',
      'Valor_OnChain_USD',
      'Estado',
      'Ultima_Sincronizacion'
    ];
    const rows = assets.map((a) => [
      a.id,
      a.category,
      `"${a.assetName}"`,
      a.physicalLot,
      a.ledgerToken,
      a.physicalQty,
      a.unit,
      a.tangibleValueUsd,
      a.onChainValueUsd,
      a.status,
      a.lastSync
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Luminax_Nexus_Conciliacion_Hibrida_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- Module 3: Sovereign Frequency Filter ---
  const [channels, setChannels] = useState<TelemetryChannel[]>(INITIAL_CHANNELS);

  const handleChannelFreqChange = (id: string, hz: number) => {
    setChannels((prev) =>
      prev.map((ch) => {
        if (ch.id !== id) return ch;
        const effectiveHz = ch.revoked ? 0 : hz;
        return {
          ...ch,
          frequencyHz: hz,
          kbPerSec: Number((effectiveHz * 0.8).toFixed(1))
        };
      })
    );
  };

  const handleToggleChannelRevoke = (id: string) => {
    setChannels((prev) =>
      prev.map((ch) => {
        if (ch.id !== id) return ch;
        const nextRevoked = !ch.revoked;
        return {
          ...ch,
          revoked: nextRevoked,
          kbPerSec: nextRevoked ? 0 : Number((ch.frequencyHz * 0.8).toFixed(1))
        };
      })
    );
  };

  const handleToggleEphemeral = (id: string) => {
    setChannels((prev) =>
      prev.map((ch) => (ch.id === id ? { ...ch, ephemeralOnly: !ch.ephemeralOnly } : ch))
    );
  };

  const handleGlobalRevoke = () => {
    const anyActive = channels.some((c) => !c.revoked);
    setChannels((prev) =>
      prev.map((ch) => ({
        ...ch,
        revoked: anyActive,
        kbPerSec: anyActive ? 0 : Number((ch.frequencyHz * 0.8).toFixed(1))
      }))
    );
  };

  const telemetrySeries = useMemo(() => {
    const totalActiveKb = channels.reduce((sum, ch) => sum + (ch.revoked ? 0 : ch.kbPerSec), 0);
    const maxTheoreticalKb = channels.reduce((sum, ch) => sum + ch.maxHz * 0.8, 0);
    const attenuatedKb = Math.max(0, Number((maxTheoreticalKb - totalActiveKb).toFixed(1)));
    const slots = ['T-50s', 'T-40s', 'T-30s', 'T-20s', 'T-10s', 'Actual'];
    return slots.map((slot, idx) => {
      const wave = [0.92, 1.04, 0.96, 1.02, 0.98, 1.0][idx];
      return {
        slot,
        emitidoKb: Number((totalActiveKb * wave).toFixed(1)),
        atenuadoKb: Number((attenuatedKb * (2 - wave)).toFixed(1))
      };
    });
  }, [channels]);

  // --- Module 4: Circular Economy, R&D & Operational Closure ---
  const [circularBatches, setCircularBatches] = useState<CircularBatch[]>(INITIAL_CIRCULAR_BATCHES);
  const [batchPlant, setBatchPlant] = useState<string>('Planta Circular Cartagena');
  const [batchMaterial, setBatchMaterial] = useState<string>('Residuos Poliméricos + Catalizador Ni');
  const [batchInputKg, setBatchInputKg] = useState<string>('1500');
  const [batchRecoveredKg, setBatchRecoveredKg] = useState<string>('1260');
  const [batchByproductKg, setBatchByproductKg] = useState<string>('180');
  const [batchMethod, setBatchMethod] = useState<string>('Pirólisis Controlada + Espectrometría');

  const inputKgNum = Math.max(1, Number(batchInputKg) || 0);
  const recoveredKgNum = Math.min(inputKgNum, Math.max(0, Number(batchRecoveredKg) || 0));
  const byproductKgNum = Math.min(inputKgNum - recoveredKgNum, Math.max(0, Number(batchByproductKg) || 0));
  const lossKgNum = Math.max(0, inputKgNum - recoveredKgNum - byproductKgNum);
  const recoveryPct = ((recoveredKgNum + byproductKgNum) / inputKgNum) * 100;

  const handleAddCircularBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const newBatch: CircularBatch = {
      id: `CIRC-2026-${101 + circularBatches.length}`,
      plant: batchPlant.trim() || 'Planta Industrial',
      inputMaterial: batchMaterial.trim() || 'Material Mixto',
      inputMassKg: inputKgNum,
      recoveredMassKg: recoveredKgNum,
      byproductKg: byproductKgNum,
      controlledLossKg: lossKgNum,
      labMethod: batchMethod.trim() || 'ASTM Lab',
      co2AvoidedKg: Math.round((recoveredKgNum + byproductKgNum) * 1.42),
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setCircularBatches((prev) => [newBatch, ...prev]);
  };

  const [closureFacility, setClosureFacility] = useState<'refinery' | 'datacenter'>('refinery');
  const [closureChecks, setClosureChecks] = useState<ClosureCheckItem[]>(INITIAL_CLOSURE_CHECKS);
  const [closureCertificate, setClosureCertificate] = useState<{
    facility: string;
    hash: string;
    issuedAt: string;
  } | null>(null);

  const activeFacilityChecks = useMemo(
    () => closureChecks.filter((c) => c.facilityType === closureFacility),
    [closureChecks, closureFacility]
  );
  const verifiedChecksCount = activeFacilityChecks.filter((c) => c.verified).length;
  const allFacilityChecksVerified =
    activeFacilityChecks.length > 0 && verifiedChecksCount === activeFacilityChecks.length;

  const handleToggleClosureCheck = (id: string) => {
    setClosureChecks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, verified: !item.verified } : item))
    );
    setClosureCertificate(null);
  };

  const handleIssueClosureCertificate = async () => {
    if (!allFacilityChecksVerified) return;
    const issuedAt = new Date().toISOString();
    const facilityName =
      closureFacility === 'refinery'
        ? 'Refinería & Despacho Crudo (Barrancabermeja / Cartagena)'
        : 'Infraestructura Data Center Perimetral Zero-Trust';
    const payload = `${facilityName}|${activeFacilityChecks.map((c) => c.code).join(',')}|${issuedAt}|${userEmail}`;
    const hash = await computeSha256Hex(payload);
    setClosureCertificate({ facility: facilityName, hash, issuedAt });
  };

  // --- Module 5: Roadmap (Fases 1-5) ---
  const [roadmap, setRoadmap] = useState<RoadmapPhase[]>(INITIAL_ROADMAP);
  const [selectedPhaseNum, setSelectedPhaseNum] = useState<number>(3);

  const selectedPhase = useMemo(
    () => roadmap.find((r) => r.phase === selectedPhaseNum) || roadmap[0],
    [roadmap, selectedPhaseNum]
  );

  const handleCyclePhaseStatus = (phaseNum: number) => {
    setRoadmap((prev) =>
      prev.map((p) => {
        if (p.phase !== phaseNum) return p;
        const next: RoadmapPhase['status'] =
          p.status === 'Planificada'
            ? 'En Ejecución'
            : p.status === 'En Ejecución'
            ? 'Completada'
            : 'Planificada';
        return { ...p, status: next };
      })
    );
  };

  const completedPhasesCount = roadmap.filter((p) => p.status === 'Completada').length;

  return (
    <div className="flex flex-col gap-5 text-slate-100">
      {/* Top Executive Header */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-cyan-400">
              Luminax Nexus Governance & Operations OS · Consola Soberana
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Gobernanza Regulatoria, Activos Híbridos & Trazabilidad Circular
            </h2>
            <p className="text-sm text-slate-400 max-w-3xl">
              Plataforma soberana de gobernanza regulatoria, activos tangibles/cripto, aduanas geopolíticas y trazabilidad industrial circular.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleExportAssetsCsv}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              Exportar Conciliación CSV
            </button>
          </div>
        </div>

        {/* Technical Architecture Matrix (Clean inline 1px grid, zero pill clutter) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-800 border border-slate-800 rounded-lg overflow-hidden">
          <div className="bg-slate-950 p-3">
            <div className="text-[11px] font-mono text-slate-400">Frontend & Criptografía</div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5">
              React / WebAssembly Client-Side
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">SHA-256 & Verificación ZK</div>
          </div>
          <div className="bg-slate-950 p-3">
            <div className="text-[11px] font-mono text-slate-400">Microservicios & Bus</div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5">
              Rust Actix-web + Tokio gRPC
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Apache Kafka con mTLS E2E</div>
          </div>
          <div className="bg-slate-950 p-3">
            <div className="text-[11px] font-mono text-slate-400">Persistencia & Ledger</div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5">
              CockroachDB + QLDB Inmutable
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Caché efímera Redis Enterprise</div>
          </div>
          <div className="bg-slate-950 p-3">
            <div className="text-[11px] font-mono text-slate-400">Identidad & Despliegue</div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5">
              Keycloak OIDC + WebAuthn/FIDO2
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">K8s Multicloud Zero-Trust</div>
          </div>
        </div>

        {/* Sub-module Segmented Navigation */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800">
          <button
            onClick={() => setActiveSubTab('compliance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'compliance'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            Trámite & Privacidad del Yo
          </button>
          <button
            onClick={() => setActiveSubTab('reconciliation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'reconciliation'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            Conciliación Híbrida
          </button>
          <button
            onClick={() => setActiveSubTab('frequency')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'frequency'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            Filtro de Frecuencia Soberano
          </button>
          <button
            onClick={() => setActiveSubTab('circular')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'circular'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Recycle className="w-3.5 h-3.5" />
            Economía Circular & Cierre Operativo
          </button>
          <button
            onClick={() => setActiveSubTab('roadmap')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'roadmap'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Roadmap (Fases 1–5)
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* TAB 1: MOTOR DE TRÁMITE & PRIVACIDAD DEL YO (ACTING AS A MIRROR)      */}
      {/* ===================================================================== */}
      {activeSubTab === 'compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Deliberative Submission Form */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-cyan-400" />
                  Ejecución Deliberativa — Acting as a Mirror
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Procesa trámites normativos sin persistir borradores ni intenciones subjetivas; únicamente almacena el estado regulatorio final sellado por SHA-256.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitRegulatoryProcedure} className="flex flex-col gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Dominio Normativo</label>
                <select
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value as RegulatoryDomain)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Aduanas Geopolíticas">Aduanas Geopolíticas</option>
                  <option value="Licencias Ambientales">Licencias Ambientales</option>
                  <option value="Cambiario Geopolítico">Cambiario Geopolítico</option>
                  <option value="Certificación de Refinería">Certificación de Refinería</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Jurisdicción / Autoridad</label>
                  <input
                    type="text"
                    value={newJurisdiction}
                    onChange={(e) => setNewJurisdiction(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    placeholder="Ej. DIAN / ANLA / BanRep"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Código de Expediente</label>
                  <input
                    type="text"
                    value={newRefCode}
                    onChange={(e) => setNewRefCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                    placeholder="DEX-2026-..."
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Monto Declarado (USD)</label>
                <input
                  type="number"
                  min={0}
                  step="100"
                  value={newAmountUsd}
                  onChange={(e) => setNewAmountUsd(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-slate-100 focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-slate-400">
                    Borrador / Intención Deliberativa (Memoria Volátil)
                  </label>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {subjectiveIntention.length} chars en RAM
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={subjectiveIntention}
                  onChange={(e) => setSubjectiveIntention(e.target.value)}
                  placeholder="Escriba aquí hipótesis de enrutamiento aduanero, dudas cambiarias o notas tácticas. Con Modo Mirror activo, este texto se purga al sellar el trámite."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <EyeOff className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-slate-100">
                      Privacidad del Yo (Acting as a Mirror)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Purga intenciones subjetivas · Persiste solo estado final
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMirrorModeEnabled((v) => !v)}
                  className={`px-3 py-1 rounded text-xs font-mono font-medium whitespace-nowrap shrink-0 border transition-colors ${
                    mirrorModeEnabled
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {mirrorModeEnabled ? 'ACTIVO (0 B)' : 'DESACTIVADO'}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <FileCheck2 className="w-4 h-4" />
                Ejecutar Trámite & Sellar Estado Final (QLDB)
              </button>
            </form>

            {lastMirrorPurgeNotice && (
              <div className="bg-slate-950 border border-emerald-500/30 rounded-lg p-3 text-xs text-emerald-300 font-mono leading-relaxed">
                {lastMirrorPurgeNotice}
              </div>
            )}
          </div>

          {/* Right: Unified Regulatory Ledger Table */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Registro Unificado de Cumplimiento Normativo
                </h3>
                <p className="text-xs text-slate-400">
                  {filteredProcedures.length} de {procedures.length} expedientes · Sello criptográfico QLDB
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={procedureSearch}
                    onChange={(e) => setProcedureSearch(e.target.value)}
                    placeholder="Buscar código o hash..."
                    className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 w-44"
                  />
                </div>
                <select
                  value={domainFilter}
                  onChange={(e) => setDomainFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Todos">Todos los dominios</option>
                  <option value="Aduanas Geopolíticas">Aduanas Geopolíticas</option>
                  <option value="Licencias Ambientales">Licencias Ambientales</option>
                  <option value="Cambiario Geopolítico">Cambiario Geopolítico</option>
                  <option value="Certificación de Refinería">Certificación de Refinería</option>
                </select>
              </div>
            </div>

            {filteredProcedures.length === 0 ? (
              <div className="border border-dashed border-slate-800 rounded-lg p-8 text-center">
                <p className="text-xs text-slate-400">
                  No existen expedientes que coincidan con el filtro aplicado.
                </p>
                <button
                  onClick={() => {
                    setDomainFilter('Todos');
                    setProcedureSearch('');
                  }}
                  className="mt-3 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400">
                      <th className="py-2 pr-3 font-medium">Expediente / Dominio</th>
                      <th className="py-2 px-3 font-medium">Jurisdicción</th>
                      <th className="py-2 px-3 font-medium text-right">Monto (USD)</th>
                      <th className="py-2 px-3 font-medium text-right">Intención</th>
                      <th className="py-2 px-3 font-medium">Estado / Hash</th>
                      <th className="py-2 pl-3 font-medium text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {filteredProcedures.map((proc) => (
                      <tr key={proc.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-2.5 pr-3 align-top">
                          <div className="font-mono font-semibold text-slate-100">
                            {proc.referenceCode}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {proc.domain} · {proc.timestamp}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 align-top text-slate-300">
                          {proc.jurisdiction}
                        </td>
                        <td className="py-2.5 px-3 align-top text-right font-mono tabular-nums text-slate-100">
                          ${proc.amountUsd.toLocaleString('en-US')}
                        </td>
                        <td className="py-2.5 px-3 align-top text-right font-mono tabular-nums">
                          <span
                            className={
                              proc.subjectiveBytesRetained === 0
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }
                          >
                            {proc.subjectiveBytesRetained} B
                          </span>
                        </td>
                        <td className="py-2.5 px-3 align-top">
                          <div
                            className={`font-medium ${
                              proc.status === 'Sellado QLDB'
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }`}
                          >
                            {proc.status}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            0x{proc.stateHash.slice(0, 12)}...
                          </div>
                        </td>
                        <td className="py-2.5 pl-3 align-top text-right">
                          {proc.status !== 'Sellado QLDB' ? (
                            <button
                              onClick={() => handleAdvanceProcedureStatus(proc.id)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded text-[11px] font-medium whitespace-nowrap shrink-0"
                            >
                              Sellar
                            </button>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-500">Inmutable</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: CONCILIACIÓN HÍBRIDA (TANGIBLE / MATERIAS PRIMAS / CRIPTO)     */}
      {/* ===================================================================== */}
      {activeSubTab === 'reconciliation' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-5">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-800 border border-slate-800 rounded-lg overflow-hidden">
            <div className="bg-slate-950 p-3.5">
              <div className="text-[11px] font-mono text-slate-400">Valoración Física / Custodia</div>
              <div className="text-lg font-mono font-bold tabular-nums text-white mt-0.5">
                ${assetTotals.tangible.toLocaleString('en-US')} USD
              </div>
            </div>
            <div className="bg-slate-950 p-3.5">
              <div className="text-[11px] font-mono text-slate-400">Valoración Ledger / On-Chain</div>
              <div className="text-lg font-mono font-bold tabular-nums text-cyan-400 mt-0.5">
                ${assetTotals.onChain.toLocaleString('en-US')} USD
              </div>
            </div>
            <div className="bg-slate-950 p-3.5">
              <div className="text-[11px] font-mono text-slate-400">Brecha Neta de Conciliación</div>
              <div
                className={`text-lg font-mono font-bold tabular-nums mt-0.5 ${
                  assetTotals.delta === 0 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                ${assetTotals.delta.toLocaleString('en-US')} USD
              </div>
            </div>
            <div className="bg-slate-950 p-3.5">
              <div className="text-[11px] font-mono text-slate-400">Lotes con Desviación</div>
              <div
                className={`text-lg font-mono font-bold tabular-nums mt-0.5 ${
                  assetTotals.discrepancies === 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {assetTotals.discrepancies} activos
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={assetSearch}
                  onChange={(e) => setAssetSearch(e.target.value)}
                  placeholder="Buscar activo, lote o token..."
                  className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 w-56"
                />
              </div>
              <select
                value={assetCategoryFilter}
                onChange={(e) => setAssetCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="Todos">Todas las clases</option>
                <option value="Materias Primas">Materias Primas</option>
                <option value="Inventario Tangible">Inventario Tangible</option>
                <option value="Criptoactivos">Criptoactivos</option>
              </select>
            </div>
            <button
              onClick={handleReconcileAllAssets}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Conciliar Posiciones en Tiempo Real
            </button>
          </div>

          {reconciliationSeal && (
            <div className="bg-slate-950 border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs font-mono text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{reconciliationSeal}</span>
            </div>
          )}

          {/* High-Density Data Grid */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400">
                  <th className="py-2 pr-3 font-medium">Activo & Clase</th>
                  <th className="py-2 px-3 font-medium">Lote Físico / Token Ledger</th>
                  <th className="py-2 px-3 font-medium text-right">Volumen</th>
                  <th className="py-2 px-3 font-medium text-right">Valor Tangible</th>
                  <th className="py-2 px-3 font-medium text-right">Valor On-Chain</th>
                  <th className="py-2 px-3 font-medium text-right">Delta</th>
                  <th className="py-2 px-3 font-medium">Estado</th>
                  <th className="py-2 pl-3 font-medium text-right">Operación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {filteredAssets.map((asset) => {
                  const diff = asset.tangibleValueUsd - asset.onChainValueUsd;
                  return (
                    <tr key={asset.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-100">{asset.assetName}</div>
                        <div className="text-[11px] text-slate-400">
                          {asset.category} · Sync {asset.lastSync}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        <div className="text-slate-200">{asset.physicalLot}</div>
                        <div className="text-cyan-400">{asset.ledgerToken}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                        {asset.physicalQty.toLocaleString('en-US')} {asset.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-100">
                        ${asset.tangibleValueUsd.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-100">
                        ${asset.onChainValueUsd.toLocaleString('en-US')}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                          diff === 0 ? 'text-slate-400' : 'text-amber-400 font-semibold'
                        }`}
                      >
                        ${diff.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-xs font-medium ${
                            asset.status === 'Conciliado' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {asset.status}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        {asset.status === 'Desviación' ? (
                          <button
                            onClick={() => handleReconcileSingleAsset(asset.id)}
                            className="px-2.5 py-1 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 rounded text-[11px] font-medium whitespace-nowrap shrink-0"
                          >
                            Conciliar
                          </button>
                        ) : (
                          <span className="text-[11px] font-mono text-slate-500">Verificado</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: FILTRO DE FRECUENCIA SOBERANO                                  */}
      {/* ===================================================================== */}
      {activeSubTab === 'frequency' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
                  Modulación y Revocación de Flujos de Telemetría
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  El operador modula la frecuencia en Hz o revoca explícitamente la compartición de datos por canal para neutralizar el perfilamiento predictivo.
                </p>
              </div>
              <button
                onClick={handleGlobalRevoke}
                className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Power className="w-3.5 h-3.5" />
                {channels.some((c) => !c.revoked) ? 'Revocar Todos' : 'Restaurar Canales'}
              </button>
            </div>

            <div className="flex flex-col divide-y divide-slate-800 border border-slate-800 rounded-lg bg-slate-950">
              {channels.map((ch) => (
                <div key={ch.id} className="p-4 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-100">{ch.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">{ch.source}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleToggleEphemeral(ch.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono border whitespace-nowrap shrink-0 ${
                          ch.ephemeralOnly
                            ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                            : 'bg-slate-900 text-slate-400 border-slate-700'
                        }`}
                      >
                        {ch.ephemeralOnly ? 'Eco Efímero' : 'Flujo Directo'}
                      </button>
                      <button
                        onClick={() => handleToggleChannelRevoke(ch.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium border whitespace-nowrap shrink-0 ${
                          ch.revoked
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : 'bg-red-500/15 text-red-300 border-red-500/40'
                        }`}
                      >
                        {ch.revoked ? 'Reactivar Canal' : 'Revocar Flujo'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min={0}
                      max={ch.maxHz}
                      step={1}
                      disabled={ch.revoked}
                      value={ch.revoked ? 0 : ch.frequencyHz}
                      onChange={(e) => handleChannelFreqChange(ch.id, Number(e.target.value))}
                      className="flex-1 accent-cyan-500 cursor-pointer disabled:opacity-40"
                    />
                    <div className="w-36 text-right font-mono text-xs tabular-nums">
                      <span className={ch.revoked ? 'text-red-400' : 'text-cyan-300'}>
                        {ch.revoked ? '0 Hz · REVOCADO' : `${ch.frequencyHz} Hz · ${ch.kbPerSec} KB/s`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Telemetry Bandwidth & Attenuation Chart */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-bold text-white">
                Balance de Exposición vs. Ruido Atenuado
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tasa efectiva transmitida tras aplicar el Filtro de Frecuencia Soberano (KB/s).
              </p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={telemetrySeries} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="slot" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      fontSize: '12px',
                      color: '#f8fafc'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="atenuadoKb"
                    name="Atenuado / Retenido en Borde (KB/s)"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.18}
                  />
                  <Area
                    type="monotone"
                    dataKey="emitidoKb"
                    name="Eco Efímero Transmitido (KB/s)"
                    stroke="#06b6d4"
                    fill="#06b6d4"
                    fillOpacity={0.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-px bg-slate-800 border border-slate-800 rounded-lg overflow-hidden">
              <div className="bg-slate-950 p-3">
                <div className="text-[11px] font-mono text-slate-400">Canales Activos</div>
                <div className="text-base font-mono font-bold tabular-nums text-white mt-0.5">
                  {channels.filter((c) => !c.revoked).length} / {channels.length}
                </div>
              </div>
              <div className="bg-slate-950 p-3">
                <div className="text-[11px] font-mono text-slate-400">Flujo Total Emitido</div>
                <div className="text-base font-mono font-bold tabular-nums text-cyan-400 mt-0.5">
                  {channels
                    .reduce((acc, c) => acc + (c.revoked ? 0 : c.kbPerSec), 0)
                    .toFixed(1)}{' '}
                  KB/s
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: ECONOMÍA CIRCULAR, I+D & ORQUESTADOR DE CIERRE OPERATIVO       */}
      {/* ===================================================================== */}
      {activeSubTab === 'circular' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Circular Mass Balance & R&D */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Recycle className="w-4 h-4 text-emerald-400" />
                Balances de Masa — Economía Circular & Laboratorio I+D
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Cierre estequiométrico de reciclaje industrial (Entrada = Recuperado + Subproducto + Merma Controlada).
              </p>
            </div>

            <form onSubmit={handleAddCircularBatch} className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950 border border-slate-800 rounded-lg p-3.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Planta / Unidad I+D</label>
                <input
                  type="text"
                  value={batchPlant}
                  onChange={(e) => setBatchPlant(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Método de Ensayo I+D</label>
                <input
                  type="text"
                  value={batchMethod}
                  onChange={(e) => setBatchMethod(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-400 mb-1">Corriente de Entrada</label>
                <input
                  type="text"
                  value={batchMaterial}
                  onChange={(e) => setBatchMaterial(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Masa Entrada (kg)</label>
                <input
                  type="number"
                  min={1}
                  value={batchInputKg}
                  onChange={(e) => setBatchInputKg(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Recuperado Primario (kg)</label>
                <input
                  type="number"
                  min={0}
                  value={batchRecoveredKg}
                  onChange={(e) => setBatchRecoveredKg(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Subproducto Revalorizable (kg)</label>
                <input
                  type="number"
                  min={0}
                  value={batchByproductKg}
                  onChange={(e) => setBatchByproductKg(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-100"
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className="text-[11px] font-mono tabular-nums text-slate-300 mb-1">
                  Merma: {lossKgNum} kg · Valorización: <span className="text-emerald-400">{recoveryPct.toFixed(1)}%</span>
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Registrar Lote Circular
                </button>
              </div>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400">
                    <th className="py-2 pr-2 font-medium">Lote / Planta</th>
                    <th className="py-2 px-2 font-medium text-right">Entrada</th>
                    <th className="py-2 px-2 font-medium text-right">Recup. + Sub.</th>
                    <th className="py-2 pl-2 font-medium text-right">CO2e Evitado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-xs">
                  {circularBatches.map((b) => {
                    const eff = (((b.recoveredMassKg + b.byproductKg) / b.inputMassKg) * 100).toFixed(1);
                    return (
                      <tr key={b.id}>
                        <td className="py-2 pr-2">
                          <div className="font-semibold text-slate-100">{b.plant}</div>
                          <div className="text-[11px] text-slate-400">
                            {b.id} · {b.labMethod}
                          </div>
                        </td>
                        <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-200">
                          {b.inputMassKg.toLocaleString('en-US')} kg
                        </td>
                        <td className="py-2 px-2 text-right font-mono tabular-nums text-emerald-400">
                          {(b.recoveredMassKg + b.byproductKg).toLocaleString('en-US')} kg ({eff}%)
                        </td>
                        <td className="py-2 pl-2 text-right font-mono tabular-nums text-cyan-300">
                          {b.co2AvoidedKg.toLocaleString('en-US')} kg
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Audited Operational Closure Orchestrator */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-cyan-400" />
                  Orquestador de Cierre Operativo Auditado
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verificación obligatoria para refinerías y despliegues críticos de infraestructura de data centers.
                </p>
              </div>
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
                <button
                  onClick={() => {
                    setClosureFacility('refinery');
                    setClosureCertificate(null);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
                    closureFacility === 'refinery'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Refinería
                </button>
                <button
                  onClick={() => {
                    setClosureFacility('datacenter');
                    setClosureCertificate(null);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
                    closureFacility === 'datacenter'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  Data Center
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2">
              <span className="text-slate-400">Progreso de Controles Críticos</span>
              <span className={allFacilityChecksVerified ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                {verifiedChecksCount} / {activeFacilityChecks.length} verificados
              </span>
            </div>

            <div className="flex flex-col divide-y divide-slate-800 border border-slate-800 rounded-lg bg-slate-950">
              {activeFacilityChecks.map((check) => (
                <label
                  key={check.id}
                  className="p-3.5 flex items-start gap-3 cursor-pointer hover:bg-slate-900/60 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={check.verified}
                    onChange={() => handleToggleClosureCheck(check.id)}
                    className="mt-0.5 accent-emerald-500 w-4 h-4 shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-cyan-300">
                        {check.code}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {check.standard}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">{check.label}</p>
                  </div>
                </label>
              ))}
            </div>

            <button
              onClick={handleIssueClosureCertificate}
              disabled={!allFacilityChecksVerified}
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                allFacilityChecksVerified
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Emitir Acta de Cierre Operativo SHA-256
            </button>

            {!allFacilityChecksVerified && (
              <div className="flex items-center gap-2 text-[11px] text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Complete los controles pendientes para habilitar el sellado de cierre operativo.</span>
              </div>
            )}

            {closureCertificate && (
              <div className="bg-slate-950 border border-emerald-500/40 rounded-lg p-3.5 text-xs font-mono space-y-1">
                <div className="text-emerald-400 font-semibold">
                  Acta de Cierre Auditado Emitida
                </div>
                <div className="text-slate-300">Entorno: {closureCertificate.facility}</div>
                <div className="text-slate-400 break-all">
                  SHA-256: {closureCertificate.hash}
                </div>
                <div className="text-slate-400">Timestamp: {closureCertificate.issuedAt}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: ROADMAP DE IMPLEMENTACIÓN (FASES 1–5)                          */}
      {/* ===================================================================== */}
      {activeSubTab === 'roadmap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Roadmap Arquitectónico</h3>
              <span className="text-xs font-mono tabular-nums text-cyan-400">
                {completedPhasesCount} / {roadmap.length} completadas
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {roadmap.map((item) => {
                const isSelected = item.phase === selectedPhaseNum;
                return (
                  <button
                    key={item.phase}
                    onClick={() => setSelectedPhaseNum(item.phase)}
                    className={`text-left p-3.5 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-slate-950 border-cyan-500/50'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-cyan-400">
                        Fase {item.phase}
                      </span>
                      <span
                        className={`text-[11px] font-mono ${
                          item.status === 'Completada'
                            ? 'text-emerald-400'
                            : item.status === 'En Ejecución'
                            ? 'text-amber-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-100 mt-1">
                      {item.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <div className="text-xs font-mono text-cyan-400">
                  Fase {selectedPhase.phase} de 5 · {selectedPhase.stackFocus}
                </div>
                <h3 className="text-base font-bold text-white mt-0.5">{selectedPhase.title}</h3>
              </div>
              <button
                onClick={() => handleCyclePhaseStatus(selectedPhase.phase)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-100 whitespace-nowrap shrink-0"
              >
                Cambiar Estado ({selectedPhase.status})
              </button>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300 mb-1">Objetivo Técnico</div>
              <p className="text-xs text-slate-400 leading-relaxed">{selectedPhase.objective}</p>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Entregables Verificables
              </div>
              <div className="flex flex-col divide-y divide-slate-800 border border-slate-800 rounded-lg bg-slate-950">
                {selectedPhase.deliverables.map((deliv, i) => (
                  <div key={i} className="p-3 flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        selectedPhase.status === 'Completada'
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                      }`}
                    />
                    <span>{deliv}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
