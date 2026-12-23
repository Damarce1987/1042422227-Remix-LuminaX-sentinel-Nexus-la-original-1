import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Layers,
  Download,
  Plus,
  Shield,
  Scale,
  ClipboardList,
  Landmark,
  MapPin
} from 'lucide-react';
import {
  MiningRegulatorySimulator,
  RegulatoryAuditRecord
} from './MiningRegulatorySimulator';
import { GestionContableTributariaPanel } from './GestionContableTributariaPanel';
import {
  GestionTerritorialColombiaPanel,
  TerritorialProjectRecord
} from './GestionTerritorialColombiaPanel';

interface ProjectTask {
  id: string;
  title: string;
  phase: string;
  assignee: string;
  status: 'Completado' | 'En Proceso' | 'Pendiente';
  priority: 'Alta' | 'Media' | 'Baja';
  dueDate: string;
  progress: number;
}

const INITIAL_TASKS: ProjectTask[] = [
  {
    id: 'TSK-01',
    title: 'Despliegue del Motor Ingesta EM en Rust / Tokio',
    phase: 'Fase 1: Núcleo y Base de Datos',
    assignee: 'Jhoana Cabana (Lead)',
    status: 'Completado',
    priority: 'Alta',
    dueDate: '2026-09-30',
    progress: 100
  },
  {
    id: 'TSK-02',
    title: 'Configuración de TimescaleDB y Particionado por Hipertablas',
    phase: 'Fase 1: Núcleo y Base de Datos',
    assignee: 'DevOps & DB Team',
    status: 'Completado',
    priority: 'Alta',
    dueDate: '2026-10-05',
    progress: 100
  },
  {
    id: 'TSK-03',
    title: 'Implementación del Principio Bioético "Acting as a Mirror"',
    phase: 'Fase 2: Motor Espectral',
    assignee: 'Ethics & AI Subsystem',
    status: 'Completado',
    priority: 'Alta',
    dueDate: '2026-10-12',
    progress: 100
  },
  {
    id: 'TSK-04',
    title: 'Circuitos zk-SNARKs Groth16 para Verificación de Datasets',
    phase: 'Fase 3: Privacidad y ZKP',
    assignee: 'Cryptography Engine',
    status: 'Completado',
    priority: 'Alta',
    dueDate: '2026-10-18',
    progress: 100
  },
  {
    id: 'TSK-05',
    title: 'Auditoría de Inmutabilidad EPOS y Sello SHA-256',
    phase: 'Fase 4: Trazabilidad Científica',
    assignee: 'Compliance & Audit',
    status: 'En Proceso',
    priority: 'Media',
    dueDate: '2026-10-25',
    progress: 75
  },
  {
    id: 'TSK-06',
    title: 'Gobernanza FAIRmat y Cierre de Contratos Off-take',
    phase: 'Fase 5: Producción & Comercial',
    assignee: 'Legal & Trading',
    status: 'Pendiente',
    priority: 'Alta',
    dueDate: '2026-11-10',
    progress: 20
  }
];

export const ProjectManagementDashboard: React.FC<{ userEmail: string }> = ({ userEmail }) => {
  const [activeSection, setActiveSection] = useState<'territorial' | 'entregables' | 'regulatorio' | 'contable'>('territorial');
  const [tasks, setTasks] = useState<ProjectTask[]>(INITIAL_TASKS);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [newTaskPhase, setNewTaskPhase] = useState<string>('Fase 4: Trazabilidad Científica');
  const [isAddingTask, setIsAddingTask] = useState<boolean>(false);
  const [latestAudit, setLatestAudit] = useState<RegulatoryAuditRecord | null>(null);
  const [territorialRecords, setTerritorialRecords] = useState<TerritorialProjectRecord[]>([]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completado').length;
  const inProgressTasks = tasks.filter(t => t.status === 'En Proceso').length;
  const overallProgress = Math.round(tasks.reduce((acc, t) => acc + t.progress, 0) / totalTasks);

  const filteredTasks = tasks.filter(t => {
    if (filterStatus === 'ALL') return true;
    return t.status === filterStatus;
  });

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: ProjectTask = {
      id: `TSK-0${tasks.length + 1}`,
      title: newTaskTitle.trim(),
      phase: newTaskPhase,
      assignee: userEmail,
      status: 'Pendiente',
      priority: 'Media',
      dueDate: '2026-11-30',
      progress: 0
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setIsAddingTask(false);
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(tasks.map(t => {
      if (t.id === id) {
        const nextStatus: ProjectTask['status'] = 
          t.status === 'Pendiente' ? 'En Proceso' :
          t.status === 'En Proceso' ? 'Completado' : 'Pendiente';
        
        const nextProgress = 
          nextStatus === 'Pendiente' ? 0 :
          nextStatus === 'En Proceso' ? 50 : 100;

        return { ...t, status: nextStatus, progress: nextProgress };
      }
      return t;
    }));
  };

  const handleCreateTaskFromAudit = (newAuditTask: {
    title: string;
    phase: string;
    priority: 'Alta' | 'Media' | 'Baja';
    status: 'Completado' | 'En Proceso' | 'Pendiente';
    progress: number;
  }) => {
    const task: ProjectTask = {
      id: `TSK-${String(tasks.length + 1).padStart(2, '0')}`,
      title: newAuditTask.title,
      phase: newAuditTask.phase,
      assignee: userEmail,
      status: newAuditTask.status,
      priority: newAuditTask.priority,
      dueDate: '2026-11-30',
      progress: newAuditTask.progress
    };
    setTasks((prev) => [task, ...prev]);
  };

  const handleExportManagementReport = () => {
    const report = {
      projectName: "Lumina Resonance Oracle & Sovereign PetroForge",
      academicManager: userEmail,
      timestamp: new Date().toISOString(),
      metrics: {
        totalTasks,
        completedTasks,
        inProgressTasks,
        overallProgress: `${overallProgress}%`
      },
      latestRegulatoryAudit: latestAudit,
      territorialColombiaRecords: territorialRecords,
      tasksRegistry: tasks
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gestion-proyectos-lumina-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 font-mono">
      {/* HEADER BANNER */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950/40 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                GESTIÓN DE PROYECTOS UNIVERSITARIA
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1">
                <Shield className="w-3 h-3" />
                ESTÁNDAR PMI & SCRUM AGILE
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-white">
              Panel de Control de Proyecto: Lumina Resonance Oracle
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
              Metodología de gestión para el seguimiento de entregables, asignación de recursos, control de fases de ingeniería y trazabilidad rigurosa bajo la dirección de <span className="text-cyan-300 font-bold">{userEmail}</span>.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => {
                setActiveSection('entregables');
                setIsAddingTask(true);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold uppercase bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-600/20"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva Tarea / Entregable</span>
            </button>

            <button
              onClick={handleExportManagementReport}
              className="px-3.5 py-2 rounded-xl text-xs font-bold uppercase bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Reporte Gestión</span>
            </button>
          </div>
        </div>

        {/* METRICS GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/5">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase block">Progreso General del Proyecto</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-cyan-300">{overallProgress}%</span>
              <span className="text-[10px] text-emerald-400 font-bold">En Tiempo</span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-cyan-400 transition-all duration-500" style={{ width: `${overallProgress}%` }} />
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase block">Entregables Completados</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-emerald-400">{completedTasks}</span>
              <span className="text-[10px] text-slate-500">de {totalTasks} tareas</span>
            </div>
            <span className="text-[9px] text-slate-500 mt-1 block">Fases 1, 2 y 3 Validadas</span>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase block">Tareas en Ejecución</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-amber-400">{inProgressTasks}</span>
              <span className="text-[10px] text-amber-300">Activas</span>
            </div>
            <span className="text-[9px] text-slate-500 mt-1 block">Auditoría EPOS & ZK</span>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase block">Auditoría Normativa ASTM</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={`text-xl font-black ${
                !latestAudit
                  ? 'text-slate-300'
                  : latestAudit.verdict === 'APROBADO'
                  ? 'text-emerald-400'
                  : latestAudit.verdict === 'CON OBSERVACIONES'
                  ? 'text-amber-400'
                  : 'text-red-400'
              }`}>
                {latestAudit ? `${latestAudit.finalGrade.toFixed(2)} / 5.0` : 'Pendiente'}
              </span>
              <span className="text-[10px] text-cyan-300">
                {latestAudit ? latestAudit.verdict : 'Sin simular'}
              </span>
            </div>
            <span className="text-[9px] text-slate-500 mt-1 block">
              {latestAudit ? `${latestAudit.auditId} • D287 / D4294 / D445` : 'Normas ASTM D287, D4294, D445'}
            </span>
          </div>
        </div>

        {/* SUB-NAVIGATION SWITCHER */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-white/5 relative z-10">
          <button
            type="button"
            onClick={() => setActiveSection('territorial')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'territorial'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'bg-slate-900/60 text-slate-400 border border-white/5 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Gestión Territorial Colombia</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('regulatorio')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'regulatorio'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-slate-900/60 text-slate-400 border border-white/5 hover:text-white'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Simulador Regulatorio Minero (ASTM)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('contable')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'contable'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                : 'bg-slate-900/60 text-slate-400 border border-white/5 hover:text-white'
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>Gestión Contable, DIAN/IRS & Archivo</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('entregables')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${
              activeSection === 'entregables'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'bg-slate-900/60 text-slate-400 border border-white/5 hover:text-white'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Matriz de Entregables PMI ({tasks.length})</span>
          </button>
        </div>
      </div>

      {/* SECTION: GESTION TERRITORIAL COLOMBIA */}
      {activeSection === 'territorial' && (
        <GestionTerritorialColombiaPanel
          userEmail={userEmail}
          onCreateProjectTask={handleCreateTaskFromAudit}
          onRecordsChange={setTerritorialRecords}
        />
      )}

      {/* SECTION 0: CONTABLE, TRIBUTARIO & DOCUMENTAL */}
      {activeSection === 'contable' && (
        <GestionContableTributariaPanel
          userEmail={userEmail}
          onCreateProjectTask={handleCreateTaskFromAudit}
        />
      )}

      {/* SECTION 1: MINING REGULATORY SIMULATOR */}
      {activeSection === 'regulatorio' && (
        <MiningRegulatorySimulator
          userEmail={userEmail}
          onCreateProjectTask={handleCreateTaskFromAudit}
          onAuditCompleted={(record) => setLatestAudit(record)}
        />
      )}

      {/* ADD TASK MODAL FORM */}
      {activeSection === 'entregables' && isAddingTask && (
        <div className="glass-panel p-5 rounded-2xl border border-cyan-500/40 bg-slate-950/95 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Registrar Nuevo Entregable en el Plan de Proyecto
            </h3>
            <button 
              onClick={() => setIsAddingTask(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              [Cerrar]
            </button>
          </div>

          <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Título del Entregable:</label>
              <input
                type="text"
                placeholder="Ej. Integración de Sensores IoT"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full bg-slate-900 border border-cyan-500/30 rounded-lg px-3 py-2 text-xs text-white outline-none"
                required
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Fase del Proyecto:</label>
              <select
                value={newTaskPhase}
                onChange={(e) => setNewTaskPhase(e.target.value)}
                className="w-full bg-slate-900 border border-cyan-500/30 rounded-lg px-3 py-2 text-xs text-cyan-300 outline-none cursor-pointer"
              >
                <option value="Fase 1: Núcleo y Base de Datos">Fase 1: Núcleo y Base de Datos</option>
                <option value="Fase 2: Motor Espectral">Fase 2: Motor Espectral</option>
                <option value="Fase 3: Privacidad y ZKP">Fase 3: Privacidad y ZKP</option>
                <option value="Fase 4: Trazabilidad Científica">Fase 4: Trazabilidad Científica</option>
                <option value="Fase 5: Producción & Comercial">Fase 5: Producción & Comercial</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 px-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold uppercase rounded-lg transition-all"
              >
                Guardar Entregable
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TASKS TABLE & MANAGEMENT FILTERS */}
      {activeSection === 'entregables' && (
      <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-950/85 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Matriz de Tareas y Entregables del Proyecto
            </h3>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Filtrar Estado:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-cyan-300 outline-none cursor-pointer"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="Completado">Completado</option>
              <option value="En Proceso">En Proceso</option>
              <option value="Pendiente">Pendiente</option>
            </select>
          </div>
        </div>

        {/* TASKS LIST */}
        <div className="space-y-2 overflow-x-auto">
          <div className="min-w-[700px] space-y-2">
            {filteredTasks.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-xl bg-slate-900/90 border border-white/5 flex items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleTaskStatus(t.id)}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                      t.status === 'Completado'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                        : t.status === 'En Proceso'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : 'bg-slate-800 border-slate-700 text-slate-500'
                    }`}
                    title="Click para cambiar estado"
                  >
                    {t.status === 'Completado' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-cyan-400 font-bold">{t.id}</span>
                      <span className="text-white font-bold">{t.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{t.phase} • Responsable: {t.assignee}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Progreso</span>
                    <span className="font-bold text-cyan-300">{t.progress}%</span>
                  </div>

                  <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                    t.status === 'Completado'
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                      : t.status === 'En Proceso'
                      ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-400 border border-white/5'
                  }`}>
                    {t.status}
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
