import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  AppState,
  AutomatikaProduct,
  DayBlock,
  DayKey,
  DayMode,
  EnergyLevel,
  GroceryItem,
  IncomeEntry,
  Milestone,
  NightCloseEntry,
  PriorityItem,
  ProductChecklist,
  Prospect,
  ProspectStage,
  QuickNote,
  Recipe,
  TabId,
  TaskItem,
} from './types';
import {
  buildDefaultBlocks,
  DAY_LABELS,
  formatMXN,
  getCurrentDayKey,
  getTodayISO,
  MICRO_CLEANING_BY_DAY,
  uid,
} from './data/defaults';
import { createInitialState } from './data/seed';
import { loadState, saveState } from './utils/storage';
import { Header, TABS } from './components/Header';
import { MiDiaTab } from './components/MiDiaTab';
import { AutomatikaTab } from './components/AutomatikaTab';
import { VidaCasaTab } from './components/VidaCasaTab';
import { IndependenciaTab } from './components/IndependenciaTab';
import { NightCloseModal } from './components/NightCloseModal';
import { BackupModal } from './components/BackupModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('mi-dia');
  const [nightOpen, setNightOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [nightReminder, setNightReminder] = useState(false);

  // Guardado automático en localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Capturar evento de instalación PWA en Chrome / Android / Desktop
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Recordatorio discreto a partir de las 9:30 PM si aún no se cierra el día
  useEffect(() => {
    const check = () => {
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      const todayISO = getTodayISO(now);
      const closedToday = state.nightCloses.some((nc) => nc.date === todayISO);
      setNightReminder(mins >= 21 * 60 + 30 && !closedToday);
    };
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [state.nightCloses]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const handleInstallPWA = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      notify('¡Mi Día 2027 instalada en tu dispositivo!');
    }
    setInstallPrompt(null);
  };

  // --- Helpers de sincronización de bloque Juan ---
  const syncJuanBlock = (
    blocks: DayBlock[],
    autonomous: boolean,
  ): DayBlock[] =>
    blocks.map((b) => {
      if (b.id !== 'blk-juan') return b;
      return {
        ...b,
        title: autonomous
          ? 'Bloque Liberado (Juan en camión)'
          : 'Ir por Juan a la escuela',
        subtitle: autonomous
          ? 'Juan ya viaja solo — bloque flexible recuperado'
          : 'Ancla fija familiar · conmutable cuando avance Misión Autonomía',
        protectedBlock: !autonomous,
      };
    });

  // --- Handlers: Mi Día ---
  const handleSetEnergy = (energy: EnergyLevel) => {
    setState((prev) => ({ ...prev, energy }));
    if (energy === 'baja') {
      notify('Energía baja: Automatika sugiere solo microtareas de 15 min.');
    }
  };

  const handleToggleHeavyMode = () => {
    setState((prev) => ({ ...prev, heavyDayMode: !prev.heavyDayMode }));
  };

  const handleSetDayMode = (dayMode: DayMode) => {
    setState((prev) => ({
      ...prev,
      dayMode,
      blocks: prev.blocks.map((b) =>
        b.id === 'blk-chimal-1'
          ? {
              ...b,
              subtitle:
                dayMode === 'presencial'
                  ? 'Día Presencial en oficina (contempla traslado y tupper)'
                  : 'Enfoque principal de mañana (Home Office por defecto)',
            }
          : b,
      ),
    }));
  };

  const handleToggleJuanAutonomous = () => {
    setState((prev) => {
      const nextAuto = !prev.juanAutonomous;
      const stages = prev.autonomyStages.map((st) =>
        st.id === 4
          ? {
              ...st,
              completed: nextAuto,
              completedDate: nextAuto ? getTodayISO() : undefined,
            }
          : st,
      );
      notify(
        nextAuto
          ? '¡Bloque de 1:00–2:45 PM liberado! Juan viaja autónomo.'
          : 'Bloque de 1:00–2:45 PM regresado a ancla fija.',
      );
      return {
        ...prev,
        juanAutonomous: nextAuto,
        autonomyStages: stages,
        blocks: syncJuanBlock(prev.blocks, nextAuto),
      };
    });
  };

  const handleSetAseoDay = (dayOverride: DayKey | null) => {
    setState((prev) => {
      const targetDay = dayOverride ?? getCurrentDayKey();
      const aseo = MICRO_CLEANING_BY_DAY[targetDay];
      return {
        ...prev,
        activeAseoDayOverride: dayOverride,
        blocks: prev.blocks.map((b) => {
          if (b.id !== 'blk-chimal-2') return b;
          const workTasks = b.tasks.filter(
            (t) => !t.text.startsWith('Micro-aseo ('),
          );
          const aseoTasks: TaskItem[] = aseo.tasks.map((txt, idx) => ({
            id: uid('t'),
            text: `Micro-aseo (${DAY_LABELS[targetDay]}): ${txt}`,
            done: false,
            optional: targetDay === 'domingo' || idx === 2,
            micro: targetDay !== 'domingo',
          }));
          return {
            ...b,
            subtitle: `Hoy (${DAY_LABELS[targetDay]}): ${aseo.title} · ${aseo.duration}`,
            tasks: [...workTasks, ...aseoTasks],
          };
        }),
      };
    });
  };

  const handleUpdatePriority = (id: string, patch: Partial<PriorityItem>) => {
    setState((prev) => ({
      ...prev,
      priorities: prev.priorities.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    }));
  };

  const handleAddTask = (
    blockId: string,
    task: TaskItem,
    alsoGrocery = false,
  ) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId ? { ...b, tasks: [...b.tasks, task] } : b,
      ),
      groceries: alsoGrocery
        ? [
            {
              id: uid('g'),
              name: task.text.replace(/^comprar\s+/i, ''),
              category: 'despensa',
              checked: false,
            },
            ...prev.groceries,
          ]
        : prev.groceries,
    }));
  };

  const handleToggleTask = (blockId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId
          ? {
              ...b,
              tasks: b.tasks.map((t) =>
                t.id === taskId ? { ...t, done: !t.done } : t,
              ),
            }
          : b,
      ),
    }));
  };

  const handleToggleTaskOptional = (blockId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId
          ? {
              ...b,
              tasks: b.tasks.map((t) =>
                t.id === taskId ? { ...t, optional: !t.optional } : t,
              ),
            }
          : b,
      ),
    }));
  };

  const handleDeleteTask = (blockId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId
          ? { ...b, tasks: b.tasks.filter((t) => t.id !== taskId) }
          : b,
      ),
    }));
  };

  const handleUpdateBlock = (blockId: string, patch: Partial<DayBlock>) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId ? { ...b, ...patch } : b,
      ),
    }));
  };

  const handleRestoreTodayRoutine = () => {
    const dayKey = getCurrentDayKey();
    setState((prev) => ({
      ...prev,
      activeAseoDayOverride: null,
      blocks: buildDefaultBlocks(dayKey, prev.juanAutonomous),
    }));
    notify(`Rutina base de ${DAY_LABELS[dayKey]} restaurada.`);
  };

  // --- Cierre Nocturno ---
  const handleSaveNightClose = (entry: NightCloseEntry, applyNow: boolean) => {
    setState((prev) => ({
      ...prev,
      nightCloses: [entry, ...prev.nightCloses],
      priorities: applyNow
        ? prev.priorities.map((p) => ({
            ...p,
            text: entry.tomorrowPriorities[p.domain] || p.text,
            done: false,
          }))
        : prev.priorities,
    }));
    notify(
      applyNow
        ? 'Cierre guardado y prioridades aplicadas a Mi Día.'
        : 'Cierre guardado. Mañana aparecerán tus 3 prioridades.',
    );
  };

  // --- Handlers: Motor Automatika ---
  const handleLogBalance = (
    type: 'vender' | 'construir',
    minutes: number,
    note: string,
  ) => {
    setState((prev) => ({
      ...prev,
      sellMinutes: type === 'vender' ? prev.sellMinutes + minutes : prev.sellMinutes,
      buildMinutes:
        type === 'construir' ? prev.buildMinutes + minutes : prev.buildMinutes,
      balanceLogs: [
        {
          id: uid('bal'),
          date: getTodayISO(),
          type,
          minutes,
          note,
        },
        ...prev.balanceLogs,
      ].slice(0, 30),
    }));
    notify(`+${minutes} min registrados en ${type === 'vender' ? 'Vender' : 'Construir'}`);
  };

  const handleResetBalance = () => {
    setState((prev) => ({
      ...prev,
      sellMinutes: 0,
      buildMinutes: 0,
      balanceLogs: [],
    }));
    notify('Contador 50/50 reiniciado.');
  };

  const handleAddProduct = (product: AutomatikaProduct) => {
    setState((prev) => ({ ...prev, products: [...prev.products, product] }));
    notify(`Producto "${product.name}" agregado al catálogo.`);
  };

  const handleUpdateProduct = (
    id: string,
    patch: Partial<AutomatikaProduct>,
  ) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    }));
  };

  const handleToggleProductCheck = (
    id: string,
    key: keyof ProductChecklist,
  ) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== id) return p;
        const checklist = { ...p.checklist, [key]: !p.checklist[key] };
        const ready = checklist.demo && checklist.precio && checklist.pitch;
        return {
          ...p,
          checklist,
          status: ready ? 'listo' : 'en-proceso',
        };
      }),
    }));
  };

  const handleDeleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  };

  const handleAddProspect = (prospect: Prospect) => {
    setState((prev) => ({ ...prev, prospects: [prospect, ...prev.prospects] }));
    notify(`Prospecto "${prospect.name}" añadido a Contacto.`);
  };

  const handleUpdateProspect = (id: string, patch: Partial<Prospect>) => {
    setState((prev) => ({
      ...prev,
      prospects: prev.prospects.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    }));
  };

  const handleMoveProspect = (id: string, nextStage: ProspectStage) => {
    setState((prev) => {
      const target = prev.prospects.find((p) => p.id === id);
      if (!target || target.stage === nextStage) return prev;

      let incomes = prev.incomes;
      let linkedIncomeId = target.linkedIncomeId;
      let closedAt = target.closedAt;

      // Al pasar a "Cerrado", suma automáticamente al Termómetro de Independencia
      if (nextStage === 'cerrado' && !linkedIncomeId) {
        const incomeId = uid('inc');
        linkedIncomeId = incomeId;
        closedAt = getTodayISO();
        const autoIncome: IncomeEntry = {
          id: incomeId,
          date: closedAt,
          source: `${target.product} · ${target.business}`,
          category: 'automatika',
          amountMxn: target.amountMxn,
          note: `Cierre automático desde Mini-CRM (${target.name})`,
          prospectId: target.id,
        };
        incomes = [autoIncome, ...prev.incomes];
        notify(
          `¡Cerrado! +${formatMXN(target.amountMxn, prev.privacyHidden)} sumado al Termómetro de Independencia`,
        );
      } else if (nextStage !== 'cerrado' && linkedIncomeId) {
        // Si se revierte de Cerrado, quitamos el ingreso automático vinculado para mantener consistencia
        incomes = prev.incomes.filter((inc) => inc.id !== linkedIncomeId);
        linkedIncomeId = undefined;
        closedAt = undefined;
        notify(`Prospecto movido a ${nextStage}. Ingreso automático ajustado.`);
      }

      return {
        ...prev,
        incomes,
        prospects: prev.prospects.map((p) =>
          p.id === id
            ? { ...p, stage: nextStage, linkedIncomeId, closedAt }
            : p,
        ),
      };
    });
  };

  const handleDeleteProspect = (id: string) => {
    setState((prev) => ({
      ...prev,
      prospects: prev.prospects.filter((p) => p.id !== id),
    }));
  };

  // --- Handlers: Vida, Casa y Juan ---
  const handleToggleGymDay = (day: DayKey) => {
    setState((prev) => ({
      ...prev,
      gymWeek: prev.gymWeek.map((g) =>
        g.day === day ? { ...g, completed: !g.completed } : g,
      ),
    }));
  };

  const handleSetGymRoutine = (day: DayKey, routine: string) => {
    setState((prev) => ({
      ...prev,
      gymWeek: prev.gymWeek.map((g) =>
        g.day === day ? { ...g, routine } : g,
      ),
    }));
  };

  const handleToggleZeroJunkToday = () => {
    const today = getTodayISO();
    setState((prev) => {
      const exists = prev.zeroJunkDates.includes(today);
      const nextDates = exists
        ? prev.zeroJunkDates.filter((d) => d !== today)
        : [...prev.zeroJunkDates, today].sort();
      if (!exists) notify('¡Sello Cero Chatarra completado hoy!');
      return { ...prev, zeroJunkDates: nextDates };
    });
  };

  const handleChangeWater = (delta: number) => {
    setState((prev) => ({
      ...prev,
      waterGlasses: Math.max(0, Math.min(20, prev.waterGlasses + delta)),
    }));
  };

  const handleChangeWaterGoal = (goal: number) => {
    setState((prev) => ({ ...prev, waterGoal: goal }));
  };

  const handleToggleAutonomyStage = (stageId: number) => {
    setState((prev) => {
      const nextStages = prev.autonomyStages.map((s) => {
        if (s.id !== stageId) return s;
        const done = !s.completed;
        return {
          ...s,
          completed: done,
          completedDate: done ? getTodayISO() : undefined,
        };
      });
      const stage4Done = nextStages.find((s) => s.id === 4)?.completed ?? false;
      const shouldSync = stageId === 4;
      const nextJuanAuto = shouldSync ? stage4Done : prev.juanAutonomous;
      if (stageId === 4 && stage4Done) {
        notify('¡Etapa 4 completada! Bloque 1:00–2:45 PM liberado en Mi Día.');
      }
      return {
        ...prev,
        autonomyStages: nextStages,
        juanAutonomous: nextJuanAuto,
        blocks: shouldSync
          ? syncJuanBlock(prev.blocks, nextJuanAuto)
          : prev.blocks,
      };
    });
  };

  const handleAddRecipe = (recipe: Recipe) => {
    setState((prev) => ({ ...prev, recipes: [recipe, ...prev.recipes] }));
    notify(`Receta "${recipe.name}" agregada.`);
  };

  const handleDeleteRecipe = (id: string) => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.filter((r) => r.id !== id),
    }));
  };

  const handleSendIngredientsToGrocery = (ingredients: string[]) => {
    setState((prev) => {
      const existingLower = new Set(
        prev.groceries.map((g) => g.name.toLowerCase()),
      );
      const added: GroceryItem[] = ingredients
        .filter((ing) => !existingLower.has(ing.toLowerCase()))
        .map((ing) => ({
          id: uid('g'),
          name: ing,
          category: 'despensa',
          checked: false,
        }));
      notify(
        added.length > 0
          ? `${added.length} ingredientes agregados a tu lista de súper.`
          : 'Esos ingredientes ya están en tu lista de súper.',
      );
      return { ...prev, groceries: [...added, ...prev.groceries] };
    });
  };

  const handleAddGrocery = (item: GroceryItem) => {
    setState((prev) => ({ ...prev, groceries: [item, ...prev.groceries] }));
  };

  const handleToggleGrocery = (id: string) => {
    setState((prev) => ({
      ...prev,
      groceries: prev.groceries.map((g) =>
        g.id === id ? { ...g, checked: !g.checked } : g,
      ),
    }));
  };

  const handleDeleteGrocery = (id: string) => {
    setState((prev) => ({
      ...prev,
      groceries: prev.groceries.filter((g) => g.id !== id),
    }));
  };

  const handleClearCheckedGroceries = () => {
    setState((prev) => ({
      ...prev,
      groceries: prev.groceries.filter((g) => !g.checked),
    }));
  };

  const handleAddNote = (note: QuickNote) => {
    setState((prev) => ({ ...prev, notes: [note, ...prev.notes] }));
  };

  const handleDeleteNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  // --- Handlers: Independencia ---
  const handleTogglePrivacy = () => {
    setState((prev) => ({ ...prev, privacyHidden: !prev.privacyHidden }));
  };

  const handleUpdateMilestone = (id: string, patch: Partial<Milestone>) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === id ? { ...m, ...patch } : m,
      ),
    }));
  };

  const handleSetMonthlyOverride = (value: number | null) => {
    setState((prev) => ({ ...prev, monthlyGoalOverride: value }));
  };

  const handleUpdateEmergency = (current: number, target: number) => {
    setState((prev) => ({
      ...prev,
      emergencyCurrentMxn: current,
      emergencyTargetMxn: target,
    }));
  };

  const handleAddIncome = (entry: IncomeEntry) => {
    setState((prev) => ({ ...prev, incomes: [entry, ...prev.incomes] }));
    notify(`Ingreso de ${formatMXN(entry.amountMxn, state.privacyHidden)} registrado.`);
  };

  const handleDeleteIncome = (id: string) => {
    setState((prev) => {
      const target = prev.incomes.find((i) => i.id === id);
      return {
        ...prev,
        incomes: prev.incomes.filter((i) => i.id !== id),
        // Si estaba vinculado a un prospecto, quita el vínculo para evitar inconsistencias
        prospects: target?.prospectId
          ? prev.prospects.map((p) =>
              p.id === target.prospectId ? { ...p, linkedIncomeId: undefined } : p,
            )
          : prev.prospects,
      };
    });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF8F5] text-stone-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNightClose={() => setNightOpen(true)}
        onOpenBackup={() => setBackupOpen(true)}
        lastSavedAt={state.lastSavedAt}
        showInstallBtn={Boolean(installPrompt)}
        onInstallPWA={handleInstallPWA}
        nightReminder={nightReminder}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-5 pb-28 md:pb-12">
        {activeTab === 'mi-dia' && (
          <MiDiaTab
            state={state}
            onSetEnergy={handleSetEnergy}
            onToggleHeavyMode={handleToggleHeavyMode}
            onSetDayMode={handleSetDayMode}
            onToggleJuanAutonomous={handleToggleJuanAutonomous}
            onSetAseoDay={handleSetAseoDay}
            onUpdatePriority={handleUpdatePriority}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onToggleTaskOptional={handleToggleTaskOptional}
            onUpdateBlock={handleUpdateBlock}
            onRestoreTodayRoutine={handleRestoreTodayRoutine}
            onOpenNightClose={() => setNightOpen(true)}
            onJumpToTab={setActiveTab}
            onNotify={notify}
          />
        )}

        {activeTab === 'automatika' && (
          <AutomatikaTab
            state={state}
            onLogBalance={handleLogBalance}
            onResetBalance={handleResetBalance}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onToggleProductCheck={handleToggleProductCheck}
            onDeleteProduct={handleDeleteProduct}
            onAddProspect={handleAddProspect}
            onMoveProspect={handleMoveProspect}
            onDeleteProspect={handleDeleteProspect}
            onUpdateProspect={handleUpdateProspect}
          />
        )}

        {activeTab === 'vida' && (
          <VidaCasaTab
            state={state}
            onToggleGymDay={handleToggleGymDay}
            onSetGymRoutine={handleSetGymRoutine}
            onToggleZeroJunkToday={handleToggleZeroJunkToday}
            onChangeWater={handleChangeWater}
            onChangeWaterGoal={handleChangeWaterGoal}
            onToggleAutonomyStage={handleToggleAutonomyStage}
            onAddRecipe={handleAddRecipe}
            onDeleteRecipe={handleDeleteRecipe}
            onSendIngredientsToGrocery={handleSendIngredientsToGrocery}
            onAddGrocery={handleAddGrocery}
            onToggleGrocery={handleToggleGrocery}
            onDeleteGrocery={handleDeleteGrocery}
            onClearCheckedGroceries={handleClearCheckedGroceries}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activeTab === 'independencia' && (
          <IndependenciaTab
            state={state}
            onTogglePrivacy={handleTogglePrivacy}
            onUpdateMilestone={handleUpdateMilestone}
            onSetMonthlyOverride={handleSetMonthlyOverride}
            onUpdateEmergency={handleUpdateEmergency}
            onAddIncome={handleAddIncome}
            onDeleteIncome={handleDeleteIncome}
          />
        )}
      </main>

      {/* Navegación inferior fija en móvil (PWA style) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-stone-200 bg-white/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 px-2 pt-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-colors cursor-pointer ${
                  active ? 'text-orange-600' : 'text-stone-400'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-xl transition-colors ${
                    active ? 'bg-orange-100' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modales */}
      <NightCloseModal
        open={nightOpen}
        onClose={() => setNightOpen(false)}
        history={state.nightCloses}
        onSaveClose={handleSaveNightClose}
      />

      <BackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        state={state}
        onImportState={(next) => {
          setState(next);
          notify('Respaldo importado con éxito.');
        }}
        onResetAll={() => {
          setState(createInitialState());
          notify('Sistema restaurado a valores iniciales.');
        }}
      />

      {/* Toast discreto */}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 text-white px-4 py-2.5 text-xs font-semibold shadow-xl border border-stone-700">
            <CheckCircle2 className="h-4 w-4 text-orange-400 shrink-0" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
