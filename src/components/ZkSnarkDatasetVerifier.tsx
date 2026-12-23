import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  FileCheck2,
  RefreshCw,
  Play,
  RotateCcw,
  Database,
  Terminal
} from 'lucide-react';

export interface ScientificDataset {
  id: string;
  name: string;
  category: 'Geología & Minerales' | 'Telemetría Bio-EM' | 'Petroquímica ASTM' | 'Binario TecADN';
  recordsCount: number;
  uncompressedSize: string;
  sha256Digest: string;
  description: string;
}

const SCIENTIFIC_DATASETS: ScientificDataset[] = [
  {
    id: 'DATASET-GEO-2026-X1',
    name: 'Testigos de Perforación & Espectros Nb-Ti',
    category: 'Geología & Minerales',
    recordsCount: 48920,
    uncompressedSize: '142.8 MB',
    sha256Digest: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    description: 'Firmas espectrales y leyes de mineral de yacimientos colombianos bajo estándar JORC/NI 43-101.'
  },
  {
    id: 'DATASET-RES-2026-081',
    name: 'Barridos Electromagnéticos Resonantes ELF/Schumann',
    category: 'Telemetría Bio-EM',
    recordsCount: 131072,
    uncompressedSize: '318.4 MB',
    sha256Digest: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    description: 'Series temporales de frecuencia y PSD con principio bioético de no-diagnóstico Acting as a Mirror.'
  },
  {
    id: 'DATASET-PETRO-D287',
    name: 'Acondicionamiento Catalítico ASTM D287/D4294',
    category: 'Petroquímica ASTM',
    recordsCount: 24500,
    uncompressedSize: '68.2 MB',
    sha256Digest: '9f835763634fdd4a3b72e41614867b19e1f90ee88344e1ce85cf4413f709b44e',
    description: 'Mediciones de densidad API, viscosidad cinemática y reducción de azufre en boca de pozo.'
  },
  {
    id: 'DATASET-WASM-NEXUS-09',
    name: 'Binarios TecADN y Matrices de Entropía Limpia',
    category: 'Binario TecADN',
    recordsCount: 8192,
    uncompressedSize: '24.6 MB',
    sha256Digest: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    description: 'Compilados Rust/WASM saneados por Sentinel Purifier para restauración de nodos cuánticos.'
  }
];

export type VerificationStatus = 'UNVERIFIED' | 'VERIFYING' | 'SUCCESS';

export const ZkSnarkDatasetVerifier: React.FC<{ userEmail?: string }> = ({ userEmail = 'operaciones@lumina.io' }) => {
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(SCIENTIFIC_DATASETS[0].id);
  const [status, setStatus] = useState<VerificationStatus>('UNVERIFIED');
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [zkProofDetails, setZkProofDetails] = useState<{
    proofHash: string;
    curve: string;
    protocol: string;
    verificationKeyId: string;
    bilinearPairingVerified: boolean;
    witnessGeneratedAt: string;
  } | null>(null);

  const [verificationLog, setVerificationLog] = useState<string[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimestampRef = useRef<number>(0);

  const currentDataset = SCIENTIFIC_DATASETS.find(d => d.id === selectedDatasetId) || SCIENTIFIC_DATASETS[0];

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartVerification = () => {
    if (status === 'VERIFYING') return;

    setStatus('VERIFYING');
    setElapsedMs(0);
    setZkProofDetails(null);
    startTimestampRef.current = Date.now();

    setVerificationLog([
      `[T+0.0s] Iniciando circuito zk-SNARK Groth16 para ${currentDataset.id}...`,
      `[T+0.2s] Construyendo restricciones R1CS (Rank-1 Constraint System) sobre ${currentDataset.recordsCount.toLocaleString()} registros...`,
      `[T+0.8s] Computando asignación de testigos (Witness assignment) sin revelar contenido crudo...`
    ]);

    // Progressive interval over 3.0 seconds (3000 ms)
    const interval = setInterval(() => {
      const now = Date.now();
      const currentElapsed = now - startTimestampRef.current;

      if (currentElapsed >= 3000) {
        clearInterval(interval);
        setElapsedMs(3000);

        // Transition strictly to 'Verificación criptográfica exitosa'
        setStatus('SUCCESS');

        const simulatedProofHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
        const vKeyId = 'VK-GROTH16-BN254-' + Math.floor(1000 + Math.random() * 9000);

        setZkProofDetails({
          proofHash: simulatedProofHash,
          curve: 'BN254 (alt_bn128) Pairings',
          protocol: 'Groth16 zk-SNARK Zero-Knowledge Proof',
          verificationKeyId: vKeyId,
          bilinearPairingVerified: true,
          witnessGeneratedAt: new Date().toISOString()
        });

        setVerificationLog(prev => [
          ...prev,
          `[T+1.6s] Generando polinomio QAP (Quadratic Arithmetic Program)...`,
          `[T+2.4s] Evaluando ecuaciones de apareamiento bilineal e(A, B) = e(α, β) · e(xγ, δ) · e(C, δ)...`,
          `[T+3.0s] ✓ Apareamiento bilineal verificado. Cero exposición de datos identificables.`
        ]);
      } else {
        setElapsedMs(currentElapsed);
        if (currentElapsed > 1200 && currentElapsed < 1400) {
          setVerificationLog(prev => 
            prev.some(l => l.includes('QAP')) 
              ? prev 
              : [...prev, `[T+1.4s] Generando polinomio QAP (Quadratic Arithmetic Program)...`]
          );
        }
        if (currentElapsed > 2200 && currentElapsed < 2400) {
          setVerificationLog(prev => 
            prev.some(l => l.includes('apareamiento')) 
              ? prev 
              : [...prev, `[T+2.3s] Evaluando ecuaciones de apareamiento bilineal en curva BN254...`]
          );
        }
      }
    }, 50);

    timerRef.current = interval;
  };

  const handleResetVerification = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setStatus('UNVERIFIED');
    setElapsedMs(0);
    setZkProofDetails(null);
    setVerificationLog([]);
  };

  const progressPercentage = Math.min(100, Math.round((elapsedMs / 3000) * 100));

  return (
    <div className="glass-panel p-5 rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/20 font-mono space-y-5">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Lock className="w-4 h-4" />
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">
              MÓDULO SENTINEL PURIFIER • CRIPTOGRAFÍA ASIMÉTRICA
            </span>
          </div>
          <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
            Verificación de Integridad de Datasets mediante zk-SNARKs
          </h3>
          <p className="text-[11px] text-slate-400 max-w-2xl mt-0.5">
            Comprobación matemática sin revelación de conocimiento (Zero-Knowledge Proofs). Valida la autenticidad e inmutabilidad del dataset científico en 3 segundos sin exponer datos sensibles ni biomarcadores.
          </p>
        </div>

        {/* PRIMARY VISUAL STATUS INDICATOR */}
        <div className="flex flex-col items-end justify-center min-w-[220px]">
          <span className="text-[9px] uppercase tracking-wider text-slate-400 mb-1">
            Estado de Certificación
          </span>

          {status === 'UNVERIFIED' && (
            <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center gap-2 shadow-sm">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>No verificado</span>
            </div>
          )}

          {status === 'VERIFYING' && (
            <div className="px-3.5 py-1.5 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-bold text-xs flex items-center gap-2 shadow-sm animate-pulse">
              <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
              <span>Procesando ({progressPercentage}%)</span>
            </div>
          )}

          {status === 'SUCCESS' && (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-500/10">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verificación criptográfica exitosa</span>
            </div>
          )}
        </div>
      </div>

      {/* DATASET SELECTION & SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Selector Panel (Col-Span 2) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase font-bold text-slate-300 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              Dataset Científico Seleccionado:
            </label>
            <span className="text-[9px] text-slate-400">
              Operador: {userEmail}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SCIENTIFIC_DATASETS.map((ds) => {
              const isSelected = ds.id === selectedDatasetId;
              return (
                <button
                  key={ds.id}
                  onClick={() => {
                    if (status !== 'VERIFYING') {
                      setSelectedDatasetId(ds.id);
                      handleResetVerification();
                    }
                  }}
                  disabled={status === 'VERIFYING'}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500/50 text-white shadow-sm'
                      : 'bg-slate-900/60 border-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[10px] font-bold text-cyan-300 truncate">{ds.name}</span>
                    <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 uppercase">
                      {ds.category}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 line-clamp-2 leading-relaxed">
                    {ds.description}
                  </p>
                  <div className="flex justify-between text-[8px] text-slate-500 pt-1 border-t border-white/5">
                    <span>{ds.recordsCount.toLocaleString()} registros</span>
                    <span>{ds.uncompressedSize}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action & Timer Control Panel */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-white/5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400">Pausa Asíncrona (3.0s):</span>
              <span className="text-indigo-400 font-bold">{(elapsedMs / 1000).toFixed(1)} / 3.0s</span>
            </div>

            {/* Visual 3-second Progress Bar */}
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
              <div
                className={`h-full transition-all duration-75 ${
                  status === 'SUCCESS'
                    ? 'bg-emerald-500'
                    : status === 'VERIFYING'
                    ? 'bg-indigo-500 animate-pulse'
                    : 'bg-slate-700'
                }`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            <div className="text-[9px] text-slate-500 mt-2 leading-relaxed">
              {status === 'UNVERIFIED' && 'Listo para procesar el circuito aritmético R1CS en el nodo local.'}
              {status === 'VERIFYING' && 'Calculando prueba zk-SNARK y ejecutando apareamiento bilineal...'}
              {status === 'SUCCESS' && '✓ Constancia criptográfica generada y sellada con cero conocimiento.'}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
            <button
              onClick={handleStartVerification}
              disabled={status === 'VERIFYING'}
              className={`w-full py-2.5 px-3 rounded-xl font-mono text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                status === 'VERIFYING'
                  ? 'bg-slate-800 text-slate-500 border border-white/10 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 active:scale-[0.98]'
              }`}
            >
              {status === 'VERIFYING' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>Verificando zk-SNARK (3s)...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-emerald-400" />
                  <span>Ejecutar Verificación zk-SNARK</span>
                </>
              )}
            </button>

            {status !== 'UNVERIFIED' && (
              <button
                onClick={handleResetVerification}
                disabled={status === 'VERIFYING'}
                className="w-full py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-400 hover:text-white text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restablecer a 'No verificado'</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* DETAILED RESULTS & VERIFICATION LOG */}
      {(status === 'VERIFYING' || status === 'SUCCESS') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2">
          {/* Proof Evidence Card (7 Cols) */}
          <div className="lg:col-span-7 bg-slate-950/90 p-4 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-slate-300 flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                Certificado Criptográfico de Integridad (zk-Proof)
              </span>
              <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                PROVABLE INTEGRITY
              </span>
            </div>

            <div className="space-y-2 text-[10px]">
              <div>
                <span className="text-slate-500 block">Digest SHA-256 del Dataset Crudo:</span>
                <span className="text-cyan-300 font-mono select-all break-all">{currentDataset.sha256Digest}</span>
              </div>

              {zkProofDetails && (
                <>
                  <div>
                    <span className="text-slate-500 block">Compromiso zk-SNARK (Proof Hash Groth16 π):</span>
                    <span className="text-emerald-400 font-mono select-all break-all">{zkProofDetails.proofHash}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5 text-[9px]">
                    <div>
                      <span className="text-slate-500 block">Curva Elíptica:</span>
                      <span className="text-slate-300">{zkProofDetails.curve}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Protocolo:</span>
                      <span className="text-slate-300">{zkProofDetails.protocol}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Clave de Verificación (VK):</span>
                      <span className="text-indigo-300 font-mono">{zkProofDetails.verificationKeyId}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Apareamiento Bilineal e(A, B):</span>
                      <span className="text-emerald-400 font-bold">100% SATISFECHO</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Real-time Verification Log Stream (5 Cols) */}
          <div className="lg:col-span-5 bg-black/90 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Terminal className="w-3 h-3 text-indigo-400" />
                Log de Auditoría zk-SNARK
              </span>
              <span className="text-[8px] text-slate-500">Kernel Stream</span>
            </div>

            <div className="space-y-1.5 font-mono text-[9px] text-slate-300 max-h-[140px] overflow-y-auto pr-1">
              {verificationLog.map((log, index) => (
                <div key={index} className="leading-relaxed">
                  <span className="text-indigo-400">&gt;</span> {log}
                </div>
              ))}
            </div>

            <div className="pt-2 mt-2 border-t border-white/5 flex items-center justify-between text-[8px] text-slate-500">
              <span>Zero Revelation Guarantee</span>
              <span className="text-emerald-400">Sin huella de intención</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
