import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Battery,
  BatteryCharging,
  BatteryLow,
  Briefcase,
  Building2,
  Bus,
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Edit3,
  EyeOff,
  Gamepad2,
  HeartHandshake,
  Home,
  Moon,
  Plus,
  Rocket,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Utensils,
  Zap,
} from 'lucide-react';
import {
  AppState,
  BlockCategory,
  DayBlock,
  DayKey,
  DayMode,
  EnergyLevel,
  PriorityItem,
  TaskItem,
} from '../types';
import {
  classifyQuickCapture,
  DAY_KEYS,
  DAY_LABELS,
  getCurrentDayKey,
  MICRO_CLEANING_BY_DAY,
  uid,
} from '../data/defaults';

interface MiDiaTabProps {
  state: AppState;
  onSetEnergy: (energy: EnergyLevel) => void;
  onToggleHeavyMode: () => void;
  onSetDayMode: (mode: DayMode) => void;
  onToggleJuanAutonomous: () => void;
  onSetAseoDay: (day: DayKey | null) => void;
  onUpdatePriority: (id: string, patch: Partial<PriorityItem>) => void;
  onAddTask: (blockId: string, task: TaskItem, alsoGrocery?: boolean) => void;
  onToggleTask: (blockId: string, taskId: string) => void;
  onDeleteTask: (blockId: string, taskId: string) => void;
  onToggleTaskOptional: (blockId: string, taskId: string) => void;
  onUpdateBlock: (blockId: string, patch: Partial<DayBlock>) => void;
  onRestoreTodayRoutine: () => void;
  onOpenNightClose: () => void;
  onJumpToTab: (tab: 'automatika' | 'vida' | 'independencia') => void;
  onNotify: (msg: string) => void;
}

const CATEGORY_META: Record<
  BlockCategory,
  {
    icon: typeof Dumbbell;
    badge: string;
    border: string;
    dot: string;
  }
> = {
  gym: {
    icon: Dumbbell,
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    border: 'border-l-emerald-500',
    dot: 'bg-emerald-500',
  },
  chimal: {
    icon: Briefcase,
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    border: 'border-l-sky-500',
    dot: 'bg-sky-500',
  },
  juan: {
    icon: Bus,
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    border: 'border-l-teal-500',
    dot: 'bg-teal-500',
  },
  comida: {
    icon: Utensils,
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    border: 'border-l-amber-500',
    dot: 'bg-amber-500',
  },
  aseo: {
    icon: Home,
    badge: 'bg-lime-50 text-lime-700 border-lime-200',
    border: 'border-l-lime-500',
    dot: 'bg-lime-500',
  },
  automatika: {
    icon: Rocket,
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    border: 'border-l-orange-500',
    dot: 'bg-orange-500',
  },
  juego: {
    icon: Gamepad2,
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    border: 'border-l-violet-500',
    dot: 'bg-violet-500',
  },
  cierre: {
    icon: Moon,
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    border: 'border-l-indigo-500',
    dot: 'bg-indigo-500',
  },
};

const PRIORITY_STYLE: Record<
  PriorityItem['domain'],
  { color: string; bg: string; icon: typeof HeartHandshake }
> = {
  vida: {
    color: 'text-emerald-700',
    bg: 'bg-emerald-50 border-emerald-200/80',
    icon: HeartHandshake,
  },
  chimal: {
    color: 'text-sky-700',
    bg: 'bg-sky-50 border-sky-200/80',
    icon: Briefcase,
  },
  automatika: {
    color: 'text-orange-700',
    bg: 'bg-orange-50 border-orange-200/80',
    icon: Rocket,
  },
};

export function MiDiaTab({
  state,
  onSetEnergy,
  onToggleHeavyMode,
  onSetDayMode,
  onToggleJuanAutonomous,
  onSetAseoDay,
  onUpdatePriority,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onToggleTaskOptional,
  onUpdateBlock,
  onRestoreTodayRoutine,
  onOpenNightClose,
  onJumpToTab,
  onNotify,
}: MiDiaTabProps) {
  const [quickInput, setQuickInput] = useState('');
  const [addingBlockId, setAddingBlockId] = useState<string | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskOptional, setNewTaskOptional] = useState(false);
  const [newTaskMicro, setNewTaskMicro] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    timeRange: string;
    title: string;
    subtitle: string;
  }>({ timeRange: '', title: '', subtitle: '' });
  const [onlyMicroAutomatika, setOnlyMicroAutomatika] = useState(true);

  const preview = useMemo(
    () => (quickInput.trim() ? classifyQuickCapture(quickInput) : null),
    [quickInput],
  );

  const realDayKey = getCurrentDayKey();
  const activeAseoDay: DayKey = state.activeAseoDayOverride ?? realDayKey;
  const aseoInfo = MICRO_CLEANING_BY_DAY[activeAseoDay];

  const hiddenOptionalCount = useMemo(() => {
    if (!state.heavyDayMode) return 0;
    return state.blocks.reduce(
      (acc, b) => acc + b.tasks.filter((t) => t.optional && !t.done).length,
      0,
    );
  }, [state.blocks, state.heavyDayMode]);

  const progress = useMemo(() => {
    const visible = state.blocks.flatMap((b) =>
      state.heavyDayMode ? b.tasks.filter((t) => !t.optional || t.done) : b.tasks,
    );
    const done = visible.filter((t) => t.done).length;
    return {
      done,
      total: visible.length,
      pct: visible.length ? Math.round((done / visible.length) * 100) : 0,
    };
  }, [state.blocks, state.heavyDayMode]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = quickInput.trim();
    if (!text) return;
    const result = classifyQuickCapture(text);
    onAddTask(
      result.blockId,
      {
        id: uid('t'),
        text,
        done: false,
        micro: Boolean(result.isMicro),
      },
      result.addToGrocery,
    );
    setQuickInput('');
    onNotify(
      result.addToGrocery
        ? `Agregado a "${result.blockLabel}" y a tu lista de súper`
        : `Agregado a "${result.blockLabel}"`,
    );
  };

  const handleAddBlockTask = (blockId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = newTaskText.trim();
    if (!text) return;
    onAddTask(blockId, {
      id: uid('t'),
      text,
      done: false,
      optional: newTaskOptional,
      micro: newTaskMicro,
    });
    setNewTaskText('');
    setNewTaskOptional(false);
    setNewTaskMicro(false);
    setAddingBlockId(null);
  };

  const startEditBlock = (block: DayBlock) => {
    setEditingBlockId(block.id);
    setEditDraft({
      timeRange: block.timeRange,
      title: block.title,
      subtitle: block.subtitle,
    });
  };

  const saveEditBlock = (blockId: string) => {
    onUpdateBlock(blockId, {
      timeRange: editDraft.timeRange.trim() || 'Bloque flexible',
      title: editDraft.title.trim() || 'Sin título',
      subtitle: editDraft.subtitle.trim(),
    });
    setEditingBlockId(null);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Controles superiores */}
      <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Energía */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Nivel de energía hoy
              </span>
              {state.energy === 'baja' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  <Sparkles className="h-3 w-3" /> Modo microtareas 15 min activo
                </span>
              )}
            </div>
            <div className="inline-flex rounded-2xl bg-stone-100 p-1 gap-1 w-full sm:w-auto">
              {(
                [
                  {
                    value: 'alta',
                    label: 'Alta',
                    icon: BatteryCharging,
                    active: 'bg-emerald-600 text-white shadow-xs',
                  },
                  {
                    value: 'media',
                    label: 'Media',
                    icon: Battery,
                    active: 'bg-amber-500 text-white shadow-xs',
                  },
                  {
                    value: 'baja',
                    label: 'Baja',
                    icon: BatteryLow,
                    active: 'bg-rose-500 text-white shadow-xs',
                  },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const isActive = state.energy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSetEnergy(opt.value)}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? opt.active
                        : 'text-stone-600 hover:bg-stone-200/70'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Switches rápidos */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Switch Home Office / Presencial */}
            <div className="inline-flex rounded-2xl bg-stone-100 p-1 gap-1">
              <button
                type="button"
                onClick={() => onSetDayMode('home-office')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  state.dayMode === 'home-office'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                Home Office
              </button>
              <button
                type="button"
                onClick={() => onSetDayMode('presencial')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  state.dayMode === 'presencial'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                Día Presencial
              </button>
            </div>

            {/* Modo Día Pesado */}
            <button
              type="button"
              onClick={onToggleHeavyMode}
              className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                state.heavyDayMode
                  ? 'bg-stone-900 border-stone-900 text-white shadow-sm'
                  : 'bg-white border-stone-200 text-stone-700 hover:border-orange-300'
              }`}
            >
              <Shield
                className={`h-3.5 w-3.5 ${
                  state.heavyDayMode ? 'text-orange-400' : 'text-stone-500'
                }`}
              />
              Modo Día Pesado
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  state.heavyDayMode
                    ? 'bg-orange-500 text-white'
                    : 'bg-stone-100 text-stone-500'
                }`}
              >
                {state.heavyDayMode ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>

        {/* Barra de progreso suave */}
        <div className="flex items-center gap-3 pt-1">
          <div className="h-2 flex-1 rounded-full bg-stone-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-300"
              style={{ width: `${progress.pct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-stone-600 shrink-0 tabular-nums">
            {progress.done}/{progress.total} tareas · {progress.pct}%
          </span>
        </div>

        {/* Banner Modo Día Pesado */}
        {state.heavyDayMode && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-stone-900 text-stone-100 px-4 py-2.5 text-xs">
            <EyeOff className="h-4 w-4 text-orange-400 shrink-0" />
            <span>
              <strong>Modo Día Pesado activo:</strong> se ocultaron{' '}
              <strong>{hiddenOptionalCount}</strong> tareas opcionales para que
              solo protejas lo esencial hoy.
            </span>
          </div>
        )}

        {/* Banner Día Presencial */}
        {state.dayMode === 'presencial' && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 px-4 py-2.5 text-xs">
            <Building2 className="h-4 w-4 text-sky-600 shrink-0" />
            <span>
              <strong>Día Presencial en Grupo Chimal:</strong> contempla
              traslados, lleva tu comida de olla express en tupper y protege el
              micro-aseo de solo 10–15 min al llegar.
            </span>
          </div>
        )}
      </section>

      {/* 3 Prioridades del Día */}
      <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-orange-500" />
            <h2 className="text-sm font-bold text-stone-900">
              3 Prioridades del Día
            </h2>
          </div>
          <span className="text-[11px] text-stone-400">
            Editables al clic · 1 por frente
          </span>
        </div>

        <div className="grid gap-2.5 md:grid-cols-3">
          {state.priorities.map((prio) => {
            const meta = PRIORITY_STYLE[prio.domain];
            const Icon = meta.icon;
            return (
              <div
                key={prio.id}
                className={`rounded-2xl border p-3 transition-all ${meta.bg} ${
                  prio.done ? 'opacity-65' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${meta.color}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {prio.label}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePriority(prio.id, { done: !prio.done })
                    }
                    className={`flex h-6 w-6 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      prio.done
                        ? 'bg-stone-900 border-stone-900 text-white'
                        : 'bg-white border-stone-300 hover:border-stone-500 text-transparent'
                    }`}
                    title="Marcar prioridad"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={prio.text}
                  onChange={(e) =>
                    onUpdatePriority(prio.id, { text: e.target.value })
                  }
                  placeholder="Define tu prioridad..."
                  className={`w-full bg-transparent text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none ${
                    prio.done ? 'line-through text-stone-500' : ''
                  }`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Barra de Captura Rápida en lenguaje natural */}
      <section className="rounded-3xl bg-gradient-to-br from-orange-50 via-white to-amber-50/70 border border-orange-200/80 p-4 sm:p-5">
        <form onSubmit={handleQuickSubmit} className="space-y-2">
          <label
            htmlFor="quick-capture"
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Captura rápida inteligente
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="quick-capture"
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder='Escribe algo natural: "Mandar demo CRM a prospecto", "Comprar pollo olla express", "Junta Chimal", "Tarea Juan"...'
              className="flex-1 rounded-2xl border border-orange-200 bg-white px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 text-sm font-bold transition-colors cursor-pointer shrink-0 shadow-xs shadow-orange-500/20"
            >
              <Plus className="h-4 w-4" />
              Agregar
            </button>
          </div>

          {preview ? (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-orange-200 px-2.5 py-0.5 font-semibold text-orange-700">
                → {preview.blockLabel}
              </span>
              <span className="text-stone-500">{preview.reason}</span>
              {preview.addToGrocery && (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-700 font-medium">
                  + También se añadirá a lista de súper
                </span>
              )}
            </div>
          ) : (
            <p className="text-[11px] text-stone-500">
              Se clasifica sola por palabras clave: <em>automatika, crm, n8n, demo</em> ·{' '}
              <em>chimal, junta</em> · <em>juan, escuela</em> · <em>gym</em> ·{' '}
              <em>comprar, olla, pollo</em> · <em>limpiar, baño, ropa</em> · <em>juego</em>
            </p>
          )}
        </form>
      </section>

      {/* Cabecera de Bloques Flexibles */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h2 className="text-base font-bold text-stone-900">
            Bloques flexibles del día
          </h2>
          <p className="text-xs text-stone-500">
            Micro-aseo activo:{' '}
            <strong className="text-stone-700">
              {DAY_LABELS[activeAseoDay]} — {aseoInfo.title}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Seleccionar día de micro-aseo"
            value={activeAseoDay}
            onChange={(e) => {
              const val = e.target.value as DayKey;
              onSetAseoDay(val === realDayKey ? null : val);
            }}
            className="rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 focus:border-orange-400 focus:outline-none cursor-pointer"
          >
            {DAY_KEYS.map((dk) => (
              <option key={dk} value={dk}>
                Aseo: {DAY_LABELS[dk]}
                {dk === realDayKey ? ' (Hoy)' : ''}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onRestoreTodayRoutine}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:text-orange-700 hover:border-orange-300 transition-colors cursor-pointer"
            title="Restaurar rutina base del día"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Restaurar rutina</span>
          </button>
        </div>
      </div>

      {/* Lista de Bloques */}
      <div className="space-y-3.5">
        {state.blocks.map((block) => {
          const meta = CATEGORY_META[block.category];
          const Icon = meta.icon;
          const isAutomatika = block.id === 'blk-automatika';
          const isJuan = block.id === 'blk-juan';
          const isCierre = block.id === 'blk-cierre';
          const isChimal2 = block.id === 'blk-chimal-2';
          const isChimal1 = block.id === 'blk-chimal-1';
          const lowEnergyAutomatika = isAutomatika && state.energy === 'baja';

          const visibleTasks = block.tasks.filter((task) => {
            if (state.heavyDayMode && task.optional && !task.done) return false;
            if (lowEnergyAutomatika && onlyMicroAutomatika && !task.micro && !task.done) {
              return false;
            }
            return true;
          });

          const blockDone = block.tasks.filter((t) => t.done).length;
          const blockTotal = block.tasks.length;
          const isEditing = editingBlockId === block.id;

          return (
            <article
              key={block.id}
              className={`rounded-3xl bg-white border border-stone-200/90 border-l-4 ${meta.border} shadow-xs p-4 sm:p-5 transition-all`}
            >
              {/* Header del bloque */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${meta.badge}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  {isEditing ? (
                    <div className="flex-1 space-y-2">
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editDraft.timeRange}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              timeRange: e.target.value,
                            }))
                          }
                          className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 focus:border-orange-500 focus:outline-none"
                          placeholder="Horario flexible"
                        />
                        <input
                          type="text"
                          value={editDraft.title}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              title: e.target.value,
                            }))
                          }
                          className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-bold text-stone-900 focus:border-orange-500 focus:outline-none"
                          placeholder="Título del bloque"
                        />
                      </div>
                      <input
                        type="text"
                        value={editDraft.subtitle}
                        onChange={(e) =>
                          setEditDraft((d) => ({
                            ...d,
                            subtitle: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-1.5 text-xs text-stone-700 focus:border-orange-500 focus:outline-none"
                        placeholder="Descripción o nota del bloque"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveEditBlock(block.id)}
                          className="rounded-xl bg-stone-900 text-white px-3 py-1 text-xs font-semibold cursor-pointer"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBlockId(null)}
                          className="rounded-xl bg-stone-100 text-stone-600 px-3 py-1 text-xs font-semibold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-700 tabular-nums">
                          <Clock className="h-3 w-3 text-stone-500" />
                          {block.timeRange}
                        </span>
                        {block.protectedBlock && (
                          <span className="rounded-full bg-orange-100 text-orange-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                            Protegido
                          </span>
                        )}
                        {isChimal1 && state.dayMode === 'presencial' && (
                          <span className="rounded-full bg-sky-100 text-sky-800 px-2 py-0.5 text-[10px] font-bold">
                            En oficina
                          </span>
                        )}
                        {isChimal2 && (
                          <span className="rounded-full bg-lime-100 text-lime-800 px-2 py-0.5 text-[10px] font-bold">
                            Aseo: {DAY_LABELS[activeAseoDay]}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-stone-900 leading-snug">
                        {block.title}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {block.subtitle}
                      </p>
                    </div>
                  )}
                </div>

                {/* Acciones de bloque */}
                {!isEditing && (
                  <div className="flex items-center gap-1.5 self-end sm:self-start shrink-0">
                    <span className="text-xs font-semibold text-stone-400 tabular-nums mr-1">
                      {blockDone}/{blockTotal}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEditBlock(block)}
                      className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                      title="Editar horario o título del bloque"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAddingBlockId(
                          addingBlockId === block.id ? null : block.id,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-stone-100 hover:bg-orange-100 hover:text-orange-700 px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tarea
                    </button>
                  </div>
                )}
              </div>

              {/* Switch especial bloque Juan (1:00 - 2:45 PM) */}
              {isJuan && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-teal-50/70 border border-teal-200/80 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-teal-900">
                    <Bus className="h-4 w-4 text-teal-600 shrink-0" />
                    <span>
                      {state.juanAutonomous
                        ? 'Modo autónomo activo: Juan ya se va solo en camión y este bloque está liberado.'
                        : 'Ancla activa: ir por Juan a la escuela.'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleJuanAutonomous}
                      className={`rounded-xl px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        state.juanAutonomous
                          ? 'bg-teal-700 text-white'
                          : 'bg-white border border-teal-300 text-teal-800 hover:bg-teal-100'
                      }`}
                    >
                      {state.juanAutonomous
                        ? 'Volver a ancla fija'
                        : 'Ya se va solo en camión'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToTab('vida')}
                      className="text-[11px] font-semibold text-teal-700 underline underline-offset-2 cursor-pointer"
                    >
                      Ver etapas
                    </button>
                  </div>
                </div>
              )}

              {/* Aviso especial energía baja en Automatika */}
              {lowEnergyAutomatika && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 border border-amber-300 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-amber-900">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>
                      <strong>Energía baja:</strong> hoy solo microtareas de 15 min
                      para mantener racha sin quemarte.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOnlyMicroAutomatika((v) => !v)}
                    className="rounded-xl bg-amber-600 text-white px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:bg-amber-700"
                  >
                    {onlyMicroAutomatika
                      ? 'Mostrar todas'
                      : 'Solo microtareas (15m)'}
                  </button>
                </div>
              )}

              {/* Botón destacado en Automatika para abrir Motor */}
              {isAutomatika && !lowEnergyAutomatika && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-orange-50/70 border border-orange-200/80 px-3.5 py-2 text-xs">
                  <span className="text-orange-900">
                    Recuerda la regla <strong>50/50</strong>: no programes todo
                    el bloque sin contactar o dar seguimiento.
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToTab('automatika')}
                    className="font-bold text-orange-700 hover:underline shrink-0 cursor-pointer"
                  >
                    Ir al Motor →
                  </button>
                </div>
              )}

              {/* Tareas del bloque */}
              <ul className="mt-3 space-y-1.5">
                {visibleTasks.length === 0 ? (
                  <li className="rounded-2xl bg-stone-50 border border-dashed border-stone-200 px-3.5 py-2.5 text-xs text-stone-400">
                    {lowEnergyAutomatika && onlyMicroAutomatika
                      ? 'No hay microtareas de 15 min pendientes. Agrega una rápida o muestra todas.'
                      : state.heavyDayMode
                        ? 'Todas las tareas esenciales de este bloque están listas.'
                        : 'Sin tareas todavía. Usa el botón "+ Tarea" para agregar una.'}
                  </li>
                ) : (
                  visibleTasks.map((task) => (
                    <li
                      key={task.id}
                      className={`group flex items-start gap-2.5 rounded-2xl px-2.5 py-2 transition-colors hover:bg-stone-50 ${
                        task.done ? 'opacity-60' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleTask(block.id, task.id)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all cursor-pointer ${
                          task.done
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-stone-300 hover:border-orange-500 text-transparent'
                        }`}
                        aria-label={
                          task.done ? 'Desmarcar tarea' : 'Completar tarea'
                        }
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex-1 min-w-0">
                        <span
                          className={`text-sm leading-snug ${
                            task.done
                              ? 'line-through text-stone-400'
                              : 'text-stone-800'
                          }`}
                        >
                          {task.text}
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-1 empty:hidden">
                          {task.micro && (
                            <span className="rounded-md bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[10px] font-bold">
                              15 min
                            </span>
                          )}
                          {task.optional && (
                            <span className="rounded-md bg-stone-100 text-stone-500 px-1.5 py-0.5 text-[10px] font-semibold">
                              Opcional
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleTaskOptional(block.id, task.id)
                          }
                          className="rounded-lg px-1.5 py-1 text-[10px] font-semibold text-stone-400 hover:bg-stone-200 hover:text-stone-700 cursor-pointer"
                          title="Alternar como opcional"
                        >
                          {task.optional ? 'Esencial' : 'Opc.'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(block.id, task.id)}
                          className="rounded-lg p-1 text-stone-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          title="Eliminar tarea"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))
                )}
              </ul>

              {/* Botón CTA en bloque 9:30 PM */}
              {isCierre && (
                <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-stone-500">
                    {state.nightCloses.length > 0
                      ? `Último cierre registrado: ${state.nightCloses[0].winOfDay}`
                      : 'Cierra el día en 2 min y define tus 3 prioridades de mañana.'}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenNightClose}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Abrir cierre nocturno
                  </button>
                </div>
              )}

              {/* Form para añadir tarea inline */}
              {addingBlockId === block.id && (
                <form
                  onSubmit={(e) => handleAddBlockTask(block.id, e)}
                  className="mt-3 pt-3 border-t border-stone-100 space-y-2"
                >
                  <input
                    type="text"
                    autoFocus
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Nueva tarea para este bloque..."
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-4 text-xs text-stone-600">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newTaskOptional}
                          onChange={(e) => setNewTaskOptional(e.target.checked)}
                          className="accent-orange-500"
                        />
                        Opcional (se oculta en Día Pesado)
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newTaskMicro}
                          onChange={(e) => setNewTaskMicro(e.target.checked)}
                          className="accent-amber-500"
                        />
                        Microtarea 15 min
                      </label>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAddingBlockId(null)}
                        className="rounded-xl px-3 py-1.5 text-xs font-semibold text-stone-500 hover:bg-stone-100 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 text-xs font-bold cursor-pointer"
                      >
                        Guardar tarea
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
