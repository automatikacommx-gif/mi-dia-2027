import { AppState } from '../types';
import { createInitialState } from '../data/seed';
import { getCurrentDayKey, getTodayISO, MICRO_CLEANING_BY_DAY, DAY_LABELS, uid } from '../data/defaults';

export const STORAGE_KEY = 'mi-dia-2027-state-v1';

export function loadState(): AppState {
  const fallback = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const merged: AppState = {
      ...fallback,
      ...parsed,
      priorities: Array.isArray(parsed.priorities) ? parsed.priorities : fallback.priorities,
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : fallback.blocks,
      nightCloses: Array.isArray(parsed.nightCloses) ? parsed.nightCloses : fallback.nightCloses,
      balanceLogs: Array.isArray(parsed.balanceLogs) ? parsed.balanceLogs : fallback.balanceLogs,
      products: Array.isArray(parsed.products) ? parsed.products : fallback.products,
      prospects: Array.isArray(parsed.prospects) ? parsed.prospects : fallback.prospects,
      gymWeek: Array.isArray(parsed.gymWeek) ? parsed.gymWeek : fallback.gymWeek,
      zeroJunkDates: Array.isArray(parsed.zeroJunkDates) ? parsed.zeroJunkDates : fallback.zeroJunkDates,
      autonomyStages: Array.isArray(parsed.autonomyStages)
        ? parsed.autonomyStages
        : fallback.autonomyStages,
      recipes: Array.isArray(parsed.recipes) ? parsed.recipes : fallback.recipes,
      groceries: Array.isArray(parsed.groceries) ? parsed.groceries : fallback.groceries,
      notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : fallback.milestones,
      incomes: Array.isArray(parsed.incomes) ? parsed.incomes : fallback.incomes,
    };

    // Transición suave cuando cambia el día calendario: refresca subtítulo de micro-aseo
    const today = getTodayISO();
    if (merged.currentDate !== today) {
      const todayKey = getCurrentDayKey();
      const aseo = MICRO_CLEANING_BY_DAY[todayKey];
      const latestClose = merged.nightCloses[0];
      const updatedPriorities =
        latestClose && !latestClose.appliedToDay
          ? merged.priorities.map((p) => ({
              ...p,
              text: latestClose.tomorrowPriorities[p.domain] || p.text,
              done: false,
            }))
          : merged.priorities.map((p) => ({ ...p, done: false }));

      return {
        ...merged,
        currentDate: today,
        waterGlasses: 0,
        activeAseoDayOverride: null,
        priorities: updatedPriorities,
        nightCloses: latestClose
          ? merged.nightCloses.map((nc, i) => (i === 0 ? { ...nc, appliedToDay: true } : nc))
          : merged.nightCloses,
        blocks: merged.blocks.map((b) => {
          const resetTasks = b.tasks.map((t) => ({ ...t, done: false }));
          if (b.id === 'blk-chimal-2') {
            return {
              ...b,
              subtitle: `Hoy (${DAY_LABELS[todayKey]}): ${aseo.title} · ${aseo.duration}`,
              tasks: resetTasks,
            };
          }
          return { ...b, tasks: resetTasks };
        }),
      };
    }

    return merged;
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  try {
    const payload: AppState = {
      ...state,
      lastSavedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('No se pudo guardar en localStorage:', err);
  }
}

export function exportStateAsJSON(state: AppState): void {
  const filename = `mi-dia-2027-respaldo-${getTodayISO()}.json`;
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedState(jsonText: string): AppState {
  const parsed = JSON.parse(jsonText) as Partial<AppState>;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.blocks)) {
    throw new Error('El archivo JSON no corresponde a un respaldo válido de Mi Día 2027.');
  }
  const base = createInitialState();
  return {
    ...base,
    ...parsed,
    version: 1,
    lastSavedAt: new Date().toISOString(),
    // Asegurar IDs mínimos si algún elemento no los trae
    blocks: parsed.blocks.map((b) => ({
      ...b,
      id: b.id || uid('blk'),
      tasks: Array.isArray(b.tasks)
        ? b.tasks.map((t) => ({ ...t, id: t.id || uid('t') }))
        : [],
    })),
  };
}
