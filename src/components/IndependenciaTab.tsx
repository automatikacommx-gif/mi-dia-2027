import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  PiggyBank,
  Plus,
  Rocket,
  ShieldCheck,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { AppState, IncomeEntry, Milestone } from '../types';
import { formatMXN, formatShortDateMX, getTodayISO, uid } from '../data/defaults';

interface IndependenciaTabProps {
  state: AppState;
  onTogglePrivacy: () => void;
  onUpdateMilestone: (id: string, patch: Partial<Milestone>) => void;
  onSetMonthlyOverride: (value: number | null) => void;
  onUpdateEmergency: (current: number, target: number) => void;
  onAddIncome: (entry: IncomeEntry) => void;
  onDeleteIncome: (id: string) => void;
}

const INCOME_CAT_LABELS: Record<IncomeEntry['category'], string> = {
  automatika: 'Automatika',
  extra: 'Extra',
  reembolso: 'Reembolso',
  otro: 'Otro',
};

export function IndependenciaTab({
  state,
  onTogglePrivacy,
  onUpdateMilestone,
  onSetMonthlyOverride,
  onUpdateEmergency,
  onAddIncome,
  onDeleteIncome,
}: IndependenciaTabProps) {
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<IncomeEntry['category']>('automatika');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [editingTargets, setEditingTargets] = useState(false);

  const currentMonthPrefix = getTodayISO().slice(0, 7); // YYYY-MM
  const recordedThisMonth = state.incomes
    .filter((inc) => inc.date.startsWith(currentMonthPrefix))
    .reduce((sum, inc) => sum + inc.amountMxn, 0);

  const recordedTotal = state.incomes.reduce(
    (sum, inc) => sum + inc.amountMxn,
    0,
  );

  const thermometerCurrent =
    state.monthlyGoalOverride !== null
      ? state.monthlyGoalOverride
      : recordedThisMonth;

  const finalTarget = Math.max(
    1,
    state.milestones[state.milestones.length - 1]?.targetMxn || 40000,
  );
  const overallPct = Math.min(
    100,
    Math.round((thermometerCurrent / finalTarget) * 100),
  );

  const emergencyPct = Math.min(
    100,
    Math.round(
      (state.emergencyCurrentMxn / Math.max(1, state.emergencyTargetMxn)) * 100,
    ),
  );

  const hidden = state.privacyHidden;

  const handleAddIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!source.trim() || !numeric || numeric <= 0) return;
    onAddIncome({
      id: uid('inc'),
      date: date || getTodayISO(),
      source: source.trim(),
      category,
      amountMxn: Math.round(numeric),
      note: note.trim(),
    });
    setSource('');
    setAmount('');
    setNote('');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Termómetro principal de Independencia */}
      <section className="rounded-3xl bg-gradient-to-br from-stone-900 via-stone-900 to-orange-950 text-white shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-sm shadow-orange-500/30">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                Termómetro de Independencia
              </h2>
              <p className="text-xs text-stone-300">
                Ruta financiera privada en MXN para salir con calma de Grupo
                Chimal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditingTargets((v) => !v)}
              className="rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {editingTargets ? 'Listo' : 'Editar hitos'}
            </button>
            <button
              type="button"
              onClick={onTogglePrivacy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              title="Ocultar o mostrar montos"
            >
              {hidden ? (
                <>
                  <Eye className="h-4 w-4 text-orange-300" />
                  Mostrar
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 text-stone-300" />
                  Privado
                </>
              )}
            </button>
          </div>
        </div>

        {/* Monto actual vs Meta final */}
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-300">
              {state.monthlyGoalOverride !== null
                ? 'Base mensual (manual)'
                : 'Ingresos este mes'}
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">
              {formatMXN(thermometerCurrent, hidden)}
            </p>
            <p className="text-[11px] text-orange-300 mt-0.5">
              {overallPct}% hacia salida de Chimal
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-300">
              Meta final mensual
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">
              {formatMXN(finalTarget, hidden)}
            </p>
            <p className="text-[11px] text-stone-300 mt-0.5">
              Faltan {formatMXN(Math.max(0, finalTarget - thermometerCurrent), hidden)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-300">
              Acumulado histórico
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-300">
              {formatMXN(recordedTotal, hidden)}
            </p>
            <p className="text-[11px] text-stone-300 mt-0.5">
              {state.incomes.length} movimientos registrados
            </p>
          </div>
        </div>

        {/* Barra de termómetro con marcadores de los 3 hitos */}
        <div className="space-y-2">
          <div className="relative h-5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${overallPct}%` }}
            />
            {state.milestones.slice(0, 2).map((ms) => {
              const pos = Math.min(
                96,
                Math.max(4, Math.round((ms.targetMxn / finalTarget) * 100)),
              );
              return (
                <div
                  key={ms.id}
                  className="absolute top-0 bottom-0 w-0.5 bg-white/80"
                  style={{ left: `${pos}%` }}
                  title={`${ms.title}: ${formatMXN(ms.targetMxn, hidden)}`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-300">
            <span>$0</span>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.monthlyGoalOverride !== null}
                onChange={(e) =>
                  onSetMonthlyOverride(
                    e.target.checked ? recordedThisMonth : null,
                  )
                }
                className="accent-orange-500"
              />
              <span>Usar cifra mensual manual</span>
              {state.monthlyGoalOverride !== null && !hidden && (
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={state.monthlyGoalOverride}
                  onChange={(e) =>
                    onSetMonthlyOverride(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-24 rounded-lg bg-white/15 border border-white/25 px-2 py-0.5 text-xs font-bold text-white"
                />
              )}
            </label>
            <span>{formatMXN(finalTarget, hidden)}</span>
          </div>
        </div>
      </section>

      {/* Los 3 Hitos editables */}
      <section className="grid gap-3 md:grid-cols-3">
        {state.milestones.map((ms, idx) => {
          const pct = Math.min(
            100,
            Math.round((thermometerCurrent / Math.max(1, ms.targetMxn)) * 100),
          );
          const reached = thermometerCurrent >= ms.targetMxn;
          const remaining = Math.max(0, ms.targetMxn - thermometerCurrent);

          return (
            <article
              key={ms.id}
              className={`rounded-3xl border p-5 space-y-3 shadow-xs ${
                reached
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-white border-stone-200/90'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    reached
                      ? 'bg-emerald-600 text-white'
                      : 'bg-orange-100 text-orange-800'
                  }`}
                >
                  {reached ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> Logrado
                    </>
                  ) : (
                    <>
                      <Target className="h-3 w-3" /> Hito {idx + 1}
                    </>
                  )}
                </span>
                <span className="text-sm font-extrabold text-stone-900 tabular-nums">
                  {pct}%
                </span>
              </div>

              {editingTargets ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={ms.title}
                    onChange={(e) =>
                      onUpdateMilestone(ms.id, { title: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-bold"
                  />
                  <input
                    type="text"
                    value={ms.subtitle}
                    onChange={(e) =>
                      onUpdateMilestone(ms.id, { subtitle: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
                  />
                  <label className="block text-xs font-semibold text-stone-600">
                    Meta MXN:
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={ms.targetMxn}
                      onChange={(e) =>
                        onUpdateMilestone(ms.id, {
                          targetMxn: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-bold"
                    />
                  </label>
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">
                      {ms.title}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {ms.subtitle}
                    </p>
                  </div>

                  <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        reached
                          ? 'bg-emerald-500'
                          : 'bg-gradient-to-r from-orange-400 to-orange-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-bold text-stone-800">
                      Meta: {formatMXN(ms.targetMxn, hidden)}
                    </span>
                    <span className="text-stone-500">
                      {reached
                        ? '¡Completado!'
                        : `Faltan ${formatMXN(remaining, hidden)}`}
                    </span>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </section>

      {/* Fondo de Emergencia */}
      <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 border border-sky-200">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Fondo de Emergencia
              </h2>
              <p className="text-xs text-stone-500">
                Colchón líquido para dar el salto sin ansiedad
              </p>
            </div>
          </div>

          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800 tabular-nums">
            {emergencyPct}% · {formatMXN(state.emergencyCurrentMxn, hidden)} /{' '}
            {formatMXN(state.emergencyTargetMxn, hidden)}
          </span>
        </div>

        <div className="h-4 rounded-full bg-stone-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${emergencyPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[1000, 2500, 5000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() =>
                  onUpdateEmergency(
                    state.emergencyCurrentMxn + amt,
                    state.emergencyTargetMxn,
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl bg-sky-50 border border-sky-200 hover:bg-sky-600 hover:text-white text-sky-800 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
              >
                <PiggyBank className="h-3.5 w-3.5" />+
                {formatMXN(amt, hidden)}
              </button>
            ))}
          </div>

          {!hidden && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
              <label className="flex items-center gap-1">
                Actual:
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={state.emergencyCurrentMxn}
                  onChange={(e) =>
                    onUpdateEmergency(
                      Math.max(0, Number(e.target.value) || 0),
                      state.emergencyTargetMxn,
                    )
                  }
                  className="w-24 rounded-lg border border-stone-200 px-2 py-1 font-bold text-stone-900"
                />
              </label>
              <label className="flex items-center gap-1">
                Meta:
                <input
                  type="number"
                  min={1000}
                  step={5000}
                  value={state.emergencyTargetMxn}
                  onChange={(e) =>
                    onUpdateEmergency(
                      state.emergencyCurrentMxn,
                      Math.max(1000, Number(e.target.value) || 1000),
                    )
                  }
                  className="w-24 rounded-lg border border-stone-200 px-2 py-1 font-bold text-stone-900"
                />
              </label>
            </div>
          )}
        </div>
      </section>

      {/* Historial de ingresos + Registrar nuevo */}
      <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Rocket className="h-5 w-5 text-orange-500" />
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Historial de ingresos registrados
            </h2>
            <p className="text-xs text-stone-500">
              Incluye automáticamente cada prospecto que muevas a "Cerrado" en
              Motor Automatika
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddIncome}
          className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-6"
        >
          <input
            type="text"
            required
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Concepto / cliente"
            className="lg:col-span-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
          />
          <input
            type="number"
            required
            min={1}
            step={50}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Monto MXN"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
          />
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as IncomeEntry['category'])
            }
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
          >
            {(
              Object.keys(INCOME_CAT_LABELS) as Array<IncomeEntry['category']>
            ).map((c) => (
              <option key={c} value={c}>
                {INCOME_CAT_LABELS[c]}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Registrar
          </button>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nota opcional (ej. anticipo 50%, iguala mensual)..."
            className="sm:col-span-2 lg:col-span-6 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
          />
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider text-[10px]">
                <th className="py-2 pr-3">Fecha</th>
                <th className="py-2 pr-3">Concepto</th>
                <th className="py-2 pr-3">Categoría</th>
                <th className="py-2 pr-3 text-right">Monto MXN</th>
                <th className="py-2 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {state.incomes.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-stone-400 text-xs"
                  >
                    Aún no hay ingresos registrados. ¡Cierra un prospecto en
                    Automatika o agrega uno arriba!
                  </td>
                </tr>
              ) : (
                state.incomes.map((inc) => (
                  <tr key={inc.id} className="hover:bg-stone-50/70">
                    <td className="py-2.5 pr-3 text-stone-500 whitespace-nowrap">
                      {formatShortDateMX(inc.date)}
                    </td>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-stone-900">
                        {inc.source}
                      </p>
                      {inc.note && (
                        <p className="text-[11px] text-stone-500">{inc.note}</p>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          inc.category === 'automatika'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {INCOME_CAT_LABELS[inc.category]}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-extrabold text-emerald-700 tabular-nums whitespace-nowrap">
                      +{formatMXN(inc.amountMxn, hidden)}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteIncome(inc.id)}
                        className="rounded-lg p-1 text-stone-300 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        title="Eliminar ingreso"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
