import { useState } from 'react';
import {
  Ban,
  Bus,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Home,
  Minus,
  NotebookPen,
  Plus,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AppState,
  DayKey,
  GroceryItem,
  QuickNote,
  Recipe,
} from '../types';
import {
  computeStreak,
  formatShortDateMX,
  getCurrentDayKey,
  getTodayISO,
  ROUTINE_OPTIONS,
  uid,
} from '../data/defaults';

interface VidaCasaTabProps {
  state: AppState;
  onToggleGymDay: (day: DayKey) => void;
  onSetGymRoutine: (day: DayKey, routine: string) => void;
  onToggleZeroJunkToday: () => void;
  onChangeWater: (delta: number) => void;
  onChangeWaterGoal: (goal: number) => void;
  onToggleAutonomyStage: (stageId: number) => void;
  onAddRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (id: string) => void;
  onSendIngredientsToGrocery: (ingredients: string[]) => void;
  onAddGrocery: (item: GroceryItem) => void;
  onToggleGrocery: (id: string) => void;
  onDeleteGrocery: (id: string) => void;
  onClearCheckedGroceries: () => void;
  onAddNote: (note: QuickNote) => void;
  onDeleteNote: (id: string) => void;
}

const GROCERY_CATEGORIES: Record<GroceryItem['category'], string> = {
  proteina: 'Proteína',
  verdura: 'Verduras',
  despensa: 'Despensa',
  limpieza: 'Limpieza',
  otros: 'Otros',
};

export function VidaCasaTab({
  state,
  onToggleGymDay,
  onSetGymRoutine,
  onToggleZeroJunkToday,
  onChangeWater,
  onChangeWaterGoal,
  onToggleAutonomyStage,
  onAddRecipe,
  onDeleteRecipe,
  onSendIngredientsToGrocery,
  onAddGrocery,
  onToggleGrocery,
  onDeleteGrocery,
  onClearCheckedGroceries,
  onAddNote,
  onDeleteNote,
}: VidaCasaTabProps) {
  const [groceryName, setGroceryName] = useState('');
  const [groceryCat, setGroceryCat] = useState<GroceryItem['category']>('proteina');
  const [noteScope, setNoteScope] = useState<QuickNote['scope']>('juan');
  const [noteText, setNoteText] = useState('');
  const [showRecipeForm, setShowRecipeForm] = useState(false);
  const [recipeDraft, setRecipeDraft] = useState({
    name: '',
    timeMinutes: '25',
    portions: '5',
    protein: 'Pollo',
    ingredients: '',
    steps: '',
  });
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(
    state.recipes[0]?.id ?? null,
  );

  const todayISO = getTodayISO();
  const todayKey = getCurrentDayKey();
  const zeroJunkToday = state.zeroJunkDates.includes(todayISO);
  const streak = computeStreak(state.zeroJunkDates, todayISO);
  const gymCompletedCount = state.gymWeek.filter(
    (d) => !d.isRest && d.completed,
  ).length;
  const stagesCompleted = state.autonomyStages.filter((s) => s.completed).length;
  const waterLiters = (state.waterGlasses * 0.25).toFixed(2).replace(/\.00$/, '');
  const waterPct = Math.min(
    100,
    Math.round((state.waterGlasses / Math.max(1, state.waterGoal)) * 100),
  );

  const handleAddGrocery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groceryName.trim()) return;
    onAddGrocery({
      id: uid('g'),
      name: groceryName.trim(),
      category: groceryCat,
      checked: false,
    });
    setGroceryName('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote({
      id: uid('n'),
      scope: noteScope,
      text: noteText.trim(),
      createdAt: todayISO,
    });
    setNoteText('');
  };

  const handleAddRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeDraft.name.trim()) return;
    const ingList = recipeDraft.ingredients
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    onAddRecipe({
      id: uid('rec'),
      name: recipeDraft.name.trim(),
      timeMinutes: Math.max(5, Number(recipeDraft.timeMinutes) || 25),
      portions: Math.max(1, Number(recipeDraft.portions) || 4),
      protein: recipeDraft.protein.trim() || 'Mixto',
      ingredients: ingList.length ? ingList : ['Ingredientes base'],
      steps:
        recipeDraft.steps.trim() ||
        'Cocinar en olla express a presión según tiempo recomendado.',
    });
    setRecipeDraft({
      name: '',
      timeMinutes: '25',
      portions: '5',
      protein: 'Pollo',
      ingredients: '',
      steps: '',
    });
    setShowRecipeForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Gimnasio semanal Lun–Sáb + Domingo descanso */}
      <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Gimnasio semanal (6:00 AM)
              </h2>
              <p className="text-xs text-stone-500">
                Lunes a Sábado entrenando · Domingo descanso oficial
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 tabular-nums">
            {gymCompletedCount}/6 días
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
          {state.gymWeek.map((item) => {
            const isToday = item.day === todayKey;
            return (
              <div
                key={item.day}
                className={`rounded-2xl border p-3 flex flex-col gap-2 transition-all ${
                  item.isRest
                    ? 'bg-stone-50 border-stone-200 border-dashed'
                    : item.completed
                      ? 'bg-emerald-50 border-emerald-300'
                      : isToday
                        ? 'bg-orange-50/60 border-orange-300'
                        : 'bg-white border-stone-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-stone-800">
                    {item.shortLabel}
                    {isToday && (
                      <span className="ml-1 text-[10px] text-orange-600">
                        • Hoy
                      </span>
                    )}
                  </span>
                  {item.isRest ? (
                    <span className="text-[10px] font-bold text-stone-400 uppercase">
                      Off
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleGymDay(item.day)}
                      className={`flex h-6 w-6 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        item.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-stone-300 hover:border-emerald-500 text-transparent'
                      }`}
                      title={`Marcar ${item.label}`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {item.isRest ? (
                  <p className="text-[11px] text-stone-500 leading-snug">
                    Descanso oficial y recuperación.
                  </p>
                ) : (
                  <select
                    aria-label={`Rutina del ${item.label}`}
                    value={item.routine}
                    onChange={(e) => onSetGymRoutine(item.day, e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-700 focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    {ROUTINE_OPTIONS.filter((r) => r !== 'Descanso oficial').map(
                      (r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ),
                    )}
                  </select>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Cero Chatarra + Agua */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Sello diario 1 clic Cero Chatarra */}
        <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${
                  zeroJunkToday
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-rose-50 border-rose-200 text-rose-600'
                }`}
              >
                <Ban className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Sello "Cero Chatarra"
                </h2>
                <p className="text-xs text-stone-500">
                  Sin refrescos, alcohol, Doritos, papas fritas ni Cheetos
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-800">
                <Flame className="h-3.5 w-3.5" />
                {streak} {streak === 1 ? 'día' : 'días'}
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5">Racha actual</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleZeroJunkToday}
            className={`w-full rounded-2xl py-3.5 px-4 text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              zeroJunkToday
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700'
                : 'bg-stone-900 text-white hover:bg-orange-600'
            }`}
          >
            {zeroJunkToday ? (
              <>
                <CheckCircle2 className="h-5 w-5" />
                ¡Día sellado! Cero chatarra hoy
              </>
            ) : (
              <>
                <Check className="h-5 w-5" />
                Sellar hoy en 1 clic
              </>
            )}
          </button>
        </section>

        {/* Contador de agua */}
        <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 border border-sky-200">
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Hidratación diaria
                </h2>
                <p className="text-xs text-stone-500">
                  Vasos de 250 ml · {waterLiters} L tomados hoy
                </p>
              </div>
            </div>
            <label className="text-[11px] font-semibold text-stone-500 flex items-center gap-1">
              Meta:
              <input
                type="number"
                min={4}
                max={16}
                value={state.waterGoal}
                onChange={(e) =>
                  onChangeWaterGoal(
                    Math.min(16, Math.max(4, Number(e.target.value) || 8)),
                  )
                }
                className="w-12 rounded-lg border border-stone-200 px-1.5 py-0.5 text-center text-xs font-bold text-stone-800"
              />
            </label>
          </div>

          <div className="space-y-2.5">
            <div className="h-3 rounded-full bg-sky-50 overflow-hidden border border-sky-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-500 transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onChangeWater(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <div className="text-center">
                <span className="text-2xl font-extrabold text-stone-900 tabular-nums">
                  {state.waterGlasses}
                </span>
                <span className="text-sm font-semibold text-stone-400">
                  {' '}
                  / {state.waterGoal} vasos
                </span>
              </div>
              <button
                type="button"
                onClick={() => onChangeWater(1)}
                className="flex h-10 px-4 items-center justify-center gap-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Vaso
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Misión Autonomía Juan (Ruta a la Prepa) */}
      <section className="rounded-3xl bg-gradient-to-br from-teal-50/80 via-white to-emerald-50/50 border border-teal-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xs">
              <Bus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Misión Autonomía Juan (Ruta a la Prepa)
              </h2>
              <p className="text-xs text-stone-600">
                4 etapas para irse solo en camión antes de mitad de año y liberar
                el bloque de 1:00 PM – 2:45 PM.
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              state.juanAutonomous
                ? 'bg-emerald-600 text-white'
                : 'bg-teal-100 text-teal-800'
            }`}
          >
            {state.juanAutonomous
              ? '¡Bloque 1:00–2:45 PM liberado!'
              : `${stagesCompleted}/4 etapas`}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {state.autonomyStages.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => onToggleAutonomyStage(stage.id)}
              className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer flex flex-col gap-2 ${
                stage.completed
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                  : 'bg-white border-teal-200/80 hover:border-teal-400 text-stone-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-extrabold leading-snug">
                  {stage.title}
                </span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    stage.completed
                      ? 'bg-white border-white text-emerald-700'
                      : 'border-stone-300 text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>
              <p
                className={`text-[11px] leading-relaxed ${
                  stage.completed ? 'text-emerald-50' : 'text-stone-600'
                }`}
              >
                {stage.description}
              </p>
              <p
                className={`mt-auto pt-1 text-[10px] font-semibold ${
                  stage.completed ? 'text-emerald-100' : 'text-teal-700'
                }`}
              >
                {stage.completed && stage.completedDate
                  ? `Completada (${formatShortDateMX(stage.completedDate)})`
                  : stage.criteria}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Comidas: Recetas Olla Express + Lista de súper */}
      <div className="grid gap-5 lg:grid-cols-5">
        {/* Recetas Olla Express */}
        <section className="lg:col-span-3 rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ChefHat className="h-5 w-5 text-amber-600" />
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Recetas Olla Express (Meal Prep)
                </h2>
                <p className="text-xs text-stone-500">
                  Cocina una vez y come en 5 min entre bloques
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRecipeForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Receta
            </button>
          </div>

          {showRecipeForm && (
            <form
              onSubmit={handleAddRecipe}
              className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2.5"
            >
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={recipeDraft.name}
                  onChange={(e) =>
                    setRecipeDraft((r) => ({ ...r, name: e.target.value }))
                  }
                  placeholder="Nombre del platillo"
                  className="sm:col-span-2 rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={recipeDraft.protein}
                  onChange={(e) =>
                    setRecipeDraft((r) => ({ ...r, protein: e.target.value }))
                  }
                  placeholder="Proteína"
                  className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={5}
                  value={recipeDraft.timeMinutes}
                  onChange={(e) =>
                    setRecipeDraft((r) => ({
                      ...r,
                      timeMinutes: e.target.value,
                    }))
                  }
                  placeholder="Minutos"
                  className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={recipeDraft.portions}
                  onChange={(e) =>
                    setRecipeDraft((r) => ({ ...r, portions: e.target.value }))
                  }
                  placeholder="Porciones"
                  className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={recipeDraft.ingredients}
                onChange={(e) =>
                  setRecipeDraft((r) => ({ ...r, ingredients: e.target.value }))
                }
                placeholder="Ingredientes separados por coma o línea..."
                className="w-full rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs"
              />
              <textarea
                rows={2}
                value={recipeDraft.steps}
                onChange={(e) =>
                  setRecipeDraft((r) => ({ ...r, steps: e.target.value }))
                }
                placeholder="Pasos rápidos en olla express..."
                className="w-full rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRecipeForm(false)}
                  className="text-xs font-semibold text-stone-500 px-3 py-1 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-stone-900 text-white px-4 py-1.5 text-xs font-bold cursor-pointer"
                >
                  Guardar receta
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {state.recipes.map((recipe) => {
              const expanded = expandedRecipeId === recipe.id;
              return (
                <div
                  key={recipe.id}
                  className="rounded-2xl border border-stone-200 bg-stone-50/70 overflow-hidden"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      setExpandedRecipeId(expanded ? null : recipe.id)
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setExpandedRecipeId(expanded ? null : recipe.id);
                      }
                    }}
                    className="flex items-center justify-between gap-2 px-4 py-3 cursor-pointer hover:bg-stone-100/70"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-stone-900 truncate">
                        {recipe.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {recipe.timeMinutes} min
                        </span>
                        <span>· {recipe.portions} porciones</span>
                        <span className="rounded-md bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[10px] font-bold">
                          {recipe.protein}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteRecipe(recipe.id);
                      }}
                      className="rounded-lg p-1 text-stone-300 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Eliminar receta"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {expanded && (
                    <div className="px-4 pb-4 pt-1 border-t border-stone-200/70 bg-white space-y-2.5">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                          Ingredientes
                        </p>
                        <ul className="grid sm:grid-cols-2 gap-1 text-xs text-stone-700">
                          {recipe.ingredients.map((ing, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                              {ing}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed bg-stone-50 rounded-xl p-2.5">
                        {recipe.steps}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onSendIngredientsToGrocery(recipe.ingredients)
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 px-3 py-1.5 text-xs font-bold cursor-pointer"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Mandar ingredientes al súper
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Lista de súper interactiva */}
        <section className="lg:col-span-2 rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-stone-900">
                Lista de súper
              </h2>
            </div>
            {state.groceries.some((g) => g.checked) && (
              <button
                type="button"
                onClick={onClearCheckedGroceries}
                className="text-[11px] font-semibold text-stone-500 hover:text-red-600 cursor-pointer"
              >
                Limpiar listos
              </button>
            )}
          </div>

          <form onSubmit={handleAddGrocery} className="space-y-2">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={groceryName}
                onChange={(e) => setGroceryName(e.target.value)}
                placeholder="Ej. Pechuga, aguacate, jabón..."
                className="flex-1 min-w-0 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-xs font-bold cursor-pointer shrink-0"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {(
                Object.keys(GROCERY_CATEGORIES) as Array<GroceryItem['category']>
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGroceryCat(cat)}
                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                    groceryCat === cat
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                  }`}
                >
                  {GROCERY_CATEGORIES[cat]}
                </button>
              ))}
            </div>
          </form>

          <ul className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
            {state.groceries.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-stone-200 p-4 text-center text-xs text-stone-400">
                Lista vacía. Agrega artículos o mándalos desde tus recetas.
              </li>
            ) : (
              state.groceries.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-stone-50 ${
                    item.checked ? 'opacity-55' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleGrocery(item.id)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border cursor-pointer ${
                      item.checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-stone-300 text-transparent hover:border-emerald-500'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <span
                    className={`flex-1 text-xs font-medium truncate ${
                      item.checked
                        ? 'line-through text-stone-400'
                        : 'text-stone-800'
                    }`}
                  >
                    {item.name}
                  </span>
                  <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-500 shrink-0">
                    {GROCERY_CATEGORIES[item.category]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteGrocery(item.id)}
                    className="p-1 text-stone-300 hover:text-red-500 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      {/* Notas rápidas de Juan y Casa */}
      <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-2">
          <NotebookPen className="h-5 w-5 text-orange-500" />
          <h2 className="text-base font-bold text-stone-900">
            Notas rápidas de Juan y Casa
          </h2>
        </div>

        <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2">
          <div className="inline-flex rounded-xl bg-stone-100 p-1 gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setNoteScope('juan')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                noteScope === 'juan'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-stone-500'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> Juan
            </button>
            <button
              type="button"
              onClick={() => setNoteScope('casa')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                noteScope === 'casa'
                  ? 'bg-white text-amber-700 shadow-xs'
                  : 'text-stone-500'
              }`}
            >
              <Home className="h-3.5 w-3.5" /> Casa
            </button>
          </div>
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder={
              noteScope === 'juan'
                ? 'Aviso escolar, pendiente de la prepa, idea con Juan...'
                : 'Reparación, compra de casa, recordatorio rápido...'
            }
            className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-stone-900 hover:bg-orange-600 text-white px-4 py-2 text-xs font-bold cursor-pointer shrink-0"
          >
            Guardar nota
          </button>
        </form>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {state.notes.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-3.5 flex items-start justify-between gap-2 ${
                n.scope === 'juan'
                  ? 'bg-teal-50/50 border-teal-200/80'
                  : 'bg-amber-50/50 border-amber-200/80'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      n.scope === 'juan'
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {n.scope === 'juan' ? 'Juan' : 'Casa'}
                  </span>
                  <span className="text-[10px] text-stone-400">
                    {formatShortDateMX(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-stone-800 leading-relaxed">
                  {n.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteNote(n.id)}
                className="p-1 text-stone-300 hover:text-red-500 cursor-pointer shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
