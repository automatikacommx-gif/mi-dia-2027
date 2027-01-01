import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Megaphone,
  Package,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AppState,
  AutomatikaProduct,
  ProductChecklist,
  Prospect,
  ProspectStage,
} from '../types';
import { formatMXN, getTodayISO, uid } from '../data/defaults';

interface AutomatikaTabProps {
  state: AppState;
  onLogBalance: (type: 'vender' | 'construir', minutes: number, note: string) => void;
  onResetBalance: () => void;
  onAddProduct: (product: AutomatikaProduct) => void;
  onUpdateProduct: (id: string, patch: Partial<AutomatikaProduct>) => void;
  onToggleProductCheck: (id: string, key: keyof ProductChecklist) => void;
  onDeleteProduct: (id: string) => void;
  onAddProspect: (prospect: Prospect) => void;
  onMoveProspect: (id: string, stage: ProspectStage) => void;
  onDeleteProspect: (id: string) => void;
  onUpdateProspect: (id: string, patch: Partial<Prospect>) => void;
}

const STAGES: Array<{
  id: ProspectStage;
  label: string;
  badge: string;
  header: string;
}> = [
  {
    id: 'contacto',
    label: 'Contacto',
    badge: 'bg-stone-100 text-stone-700',
    header: 'border-t-stone-400',
  },
  {
    id: 'demo',
    label: 'Demo',
    badge: 'bg-sky-100 text-sky-800',
    header: 'border-t-sky-500',
  },
  {
    id: 'propuesta',
    label: 'Propuesta',
    badge: 'bg-amber-100 text-amber-800',
    header: 'border-t-amber-500',
  },
  {
    id: 'cerrado',
    label: 'Cerrado',
    badge: 'bg-emerald-100 text-emerald-800',
    header: 'border-t-emerald-500',
  },
];

export function AutomatikaTab({
  state,
  onLogBalance,
  onResetBalance,
  onAddProduct,
  onUpdateProduct,
  onToggleProductCheck,
  onDeleteProduct,
  onAddProspect,
  onMoveProspect,
  onDeleteProspect,
  onUpdateProspect,
}: AutomatikaTabProps) {
  const [balanceNote, setBalanceNote] = useState('');
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodDraft, setProdDraft] = useState({
    name: '',
    description: '',
    priceMxn: '7500',
    pitchNote: '',
  });

  const [showProspectForm, setShowProspectForm] = useState(false);
  const [prospDraft, setProspDraft] = useState({
    name: '',
    business: '',
    product: state.products[0]?.name || 'Cotizador Web',
    amountMxn: String(state.products[0]?.priceMxn || 6500),
    nextStep: '',
    notes: '',
  });

  const [editingProdId, setEditingProdId] = useState<string | null>(null);

  const totalMin = state.sellMinutes + state.buildMinutes;
  const sellPct = totalMin > 0 ? Math.round((state.sellMinutes / totalMin) * 100) : 50;
  const buildPct = totalMin > 0 ? 100 - sellPct : 50;
  const tooMuchBuild = totalMin >= 30 && buildPct > 60;
  const tooMuchSell = totalMin >= 30 && sellPct > 70;

  const pipelineActive = state.prospects
    .filter((p) => p.stage !== 'cerrado')
    .reduce((sum, p) => sum + p.amountMxn, 0);
  const closedTotal = state.prospects
    .filter((p) => p.stage === 'cerrado')
    .reduce((sum, p) => sum + p.amountMxn, 0);

  const handleQuickLog = (type: 'vender' | 'construir', minutes: number) => {
    onLogBalance(
      type,
      minutes,
      balanceNote.trim() ||
        (type === 'vender'
          ? 'Bloque de prospección / seguimiento / cierre'
          : 'Bloque de producto / automatización / demo'),
    );
    setBalanceNote('');
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodDraft.name.trim()) return;
    onAddProduct({
      id: uid('prod'),
      name: prodDraft.name.trim(),
      description: prodDraft.description.trim() || 'Solución lista para empaquetar',
      priceMxn: Math.max(0, Number(prodDraft.priceMxn) || 0),
      status: 'en-proceso',
      checklist: { demo: false, precio: Boolean(prodDraft.priceMxn), pitch: Boolean(prodDraft.pitchNote) },
      pitchNote: prodDraft.pitchNote.trim(),
    });
    setProdDraft({ name: '', description: '', priceMxn: '7500', pitchNote: '' });
    setShowProductForm(false);
  };

  const handleCreateProspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prospDraft.name.trim()) return;
    onAddProspect({
      id: uid('prosp'),
      name: prospDraft.name.trim(),
      business: prospDraft.business.trim() || 'Por definir',
      product: prospDraft.product,
      amountMxn: Math.max(0, Number(prospDraft.amountMxn) || 0),
      stage: 'contacto',
      nextStep: prospDraft.nextStep.trim() || 'Mandar primer mensaje y agendar demo',
      notes: prospDraft.notes.trim(),
      createdAt: getTodayISO(),
    });
    setProspDraft({
      name: '',
      business: '',
      product: state.products[0]?.name || 'Cotizador Web',
      amountMxn: String(state.products[0]?.priceMxn || 6500),
      nextStep: '',
      notes: '',
    });
    setShowProspectForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Indicador 50/50 Vender vs Construir */}
      <section className="rounded-3xl bg-white border border-stone-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900">
              Regla 50/50 · Vender vs. Construir
            </h2>
            <p className="text-xs text-stone-500">
              Evita caer en la trampa de programar sin facturar. Equilibra cada
              semana entre salir a vender y mejorar producto.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetBalance}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar contador
          </button>
        </div>

        {/* Barra dual 50/50 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-orange-700">
              <Megaphone className="h-4 w-4" />
              Vender: {sellPct}% ({state.sellMinutes} min)
            </span>
            <span className="inline-flex items-center gap-1.5 text-sky-700">
              Construir: {buildPct}% ({state.buildMinutes} min)
              <Code2 className="h-4 w-4" />
            </span>
          </div>
          <div className="relative h-6 w-full rounded-2xl bg-stone-100 overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-300 flex items-center justify-start pl-3 text-[11px] font-bold text-white"
              style={{ width: `${sellPct}%` }}
            >
              {sellPct >= 18 ? `${sellPct}%` : ''}
            </div>
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all duration-300 flex items-center justify-end pr-3 text-[11px] font-bold text-white"
              style={{ width: `${buildPct}%` }}
            >
              {buildPct >= 18 ? `${buildPct}%` : ''}
            </div>
            {/* Línea guía 50/50 */}
            <div
              className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/90 shadow-xs"
              title="Objetivo 50/50"
            />
          </div>
        </div>

        {/* Alerta de balance */}
        {tooMuchBuild ? (
          <div className="flex items-center gap-2.5 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              <strong>Alerta de constructor:</strong> llevas {buildPct}%
              construyendo. Antes de abrir código hoy, mete un bloque de 30 min
              de seguimiento, demos o prospección.
            </span>
          </div>
        ) : tooMuchSell ? (
          <div className="flex items-center gap-2.5 rounded-2xl bg-sky-50 border border-sky-200 px-4 py-2.5 text-xs text-sky-900">
            <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
            <span>
              Excelente empuje comercial ({sellPct}% ventas). Si ya tienes demos
              o entregas comprometidas, asigna tiempo a construir y empaquetar.
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              Buen equilibrio 50/50 ({sellPct}% vender / {buildPct}% construir).
              Así Automatika avanza y factura al mismo tiempo.
            </span>
          </div>
        )}

        {/* Registro rápido de minutos */}
        <div className="pt-1 space-y-2.5">
          <input
            type="text"
            value={balanceNote}
            onChange={(e) => setBalanceNote(e.target.value)}
            placeholder="Nota opcional del bloque (ej. Seguimiento a 3 clínicas / Ajuste de POS)..."
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-800 focus:border-orange-400 focus:bg-white focus:outline-none"
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-orange-50/70 border border-orange-200/80 p-2.5">
              <span className="text-xs font-bold text-orange-800 mr-1 inline-flex items-center gap-1">
                <Megaphone className="h-3.5 w-3.5" /> + Vender:
              </span>
              {[15, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleQuickLog('vender', m)}
                  className="rounded-lg bg-white border border-orange-200 px-2.5 py-1 text-xs font-bold text-orange-700 hover:bg-orange-500 hover:text-white transition-colors cursor-pointer"
                >
                  +{m}m
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-sky-50/70 border border-sky-200/80 p-2.5">
              <span className="text-xs font-bold text-sky-800 mr-1 inline-flex items-center gap-1">
                <Code2 className="h-3.5 w-3.5" /> + Construir:
              </span>
              {[15, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleQuickLog('construir', m)}
                  className="rounded-lg bg-white border border-sky-200 px-2.5 py-1 text-xs font-bold text-sky-700 hover:bg-sky-600 hover:text-white transition-colors cursor-pointer"
                >
                  +{m}m
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Catálogo editable de productos listos */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-orange-500" />
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Catálogo de productos listos
              </h2>
              <p className="text-xs text-stone-500">
                Checklist de empaquetado: Demo, Precio y Pitch
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowProductForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-orange-600 text-white px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo producto
          </button>
        </div>

        {showProductForm && (
          <form
            onSubmit={handleCreateProduct}
            className="rounded-3xl bg-white border border-orange-200 p-4 space-y-3 shadow-xs"
          >
            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={prodDraft.name}
                onChange={(e) =>
                  setProdDraft((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Nombre (ej. Agenda Médica)"
                className="sm:col-span-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              />
              <input
                type="number"
                min="0"
                step="100"
                value={prodDraft.priceMxn}
                onChange={(e) =>
                  setProdDraft((p) => ({ ...p, priceMxn: e.target.value }))
                }
                placeholder="Precio MXN"
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>
            <input
              type="text"
              value={prodDraft.description}
              onChange={(e) =>
                setProdDraft((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Qué problema resuelve..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              value={prodDraft.pitchNote}
              onChange={(e) =>
                setProdDraft((p) => ({ ...p, pitchNote: e.target.value }))
              }
              placeholder="Pitch de 1 frase..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="rounded-xl px-3 py-1.5 text-xs font-semibold text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 text-xs font-bold cursor-pointer"
              >
                Agregar producto
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {state.products.map((product) => {
            const doneChecks =
              Number(product.checklist.demo) +
              Number(product.checklist.precio) +
              Number(product.checklist.pitch);
            const isReady = doneChecks === 3;
            const isEditing = editingProdId === product.id;

            return (
              <article
                key={product.id}
                className="flex flex-col rounded-3xl bg-white border border-stone-200/90 shadow-xs p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <input
                        type="text"
                        value={product.name}
                        onChange={(e) =>
                          onUpdateProduct(product.id, { name: e.target.value })
                        }
                        className="w-full rounded-lg border border-stone-300 px-2 py-1 text-sm font-bold"
                      />
                    ) : (
                      <h3 className="text-sm font-bold text-stone-900">
                        {product.name}
                      </h3>
                    )}
                    <span
                      className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isReady
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isReady ? 'Listo para vender' : `Empaquetado ${doneChecks}/3`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProdId(isEditing ? null : product.id)
                      }
                      className="rounded-lg px-2 py-1 text-[11px] font-semibold text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                    >
                      {isEditing ? 'Listo' : 'Editar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(product.id)}
                      className="rounded-lg p-1 text-stone-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Eliminar producto"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={product.description}
                      onChange={(e) =>
                        onUpdateProduct(product.id, {
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-stone-300 px-2 py-1 text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-stone-500">
                        Precio MXN:
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={product.priceMxn}
                        onChange={(e) =>
                          onUpdateProduct(product.id, {
                            priceMxn: Number(e.target.value) || 0,
                          })
                        }
                        className="w-28 rounded-lg border border-stone-300 px-2 py-1 text-xs font-bold"
                      />
                    </div>
                    <input
                      type="text"
                      value={product.pitchNote}
                      onChange={(e) =>
                        onUpdateProduct(product.id, {
                          pitchNote: e.target.value,
                        })
                      }
                      placeholder="Pitch de venta..."
                      className="w-full rounded-lg border border-stone-300 px-2 py-1 text-xs"
                    />
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {product.description}
                    </p>
                    <div className="text-lg font-extrabold text-stone-900 tabular-nums">
                      {formatMXN(product.priceMxn, state.privacyHidden)}
                      <span className="ml-1 text-[11px] font-medium text-stone-400">
                        MXN
                      </span>
                    </div>
                    {product.pitchNote && (
                      <p className="rounded-xl bg-stone-50 border border-stone-100 px-2.5 py-2 text-[11px] italic text-stone-600">
                        "{product.pitchNote}"
                      </p>
                    )}
                  </>
                )}

                {/* Checklist demo / precio / pitch */}
                <div className="mt-auto pt-2 border-t border-stone-100 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { key: 'demo', label: 'Demo' },
                      { key: 'precio', label: 'Precio' },
                      { key: 'pitch', label: 'Pitch' },
                    ] as const
                  ).map((item) => {
                    const checked = product.checklist[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          onToggleProductCheck(product.id, item.key)
                        }
                        className={`inline-flex items-center justify-center gap-1 rounded-xl border py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                          checked
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-stone-50 border-stone-200 text-stone-500 hover:border-orange-300'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Mini-CRM de prospectos */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-orange-500" />
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Mini-CRM de prospectos
              </h2>
              <p className="text-xs text-stone-500">
                Al mover a <strong>Cerrado</strong> se suma automáticamente al
                Termómetro de Independencia.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-xs font-bold text-amber-800 tabular-nums">
              Pipeline: {formatMXN(pipelineActive, state.privacyHidden)}
            </span>
            <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
              Cerrado: {formatMXN(closedTotal, state.privacyHidden)}
            </span>
            <button
              type="button"
              onClick={() => setShowProspectForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo prospecto
            </button>
          </div>
        </div>

        {showProspectForm && (
          <form
            onSubmit={handleCreateProspect}
            className="rounded-3xl bg-white border border-orange-200 p-4 space-y-3 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">
                Registrar prospecto
              </h3>
              <button
                type="button"
                onClick={() => setShowProspectForm(false)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                required
                value={prospDraft.name}
                onChange={(e) =>
                  setProspDraft((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Nombre de contacto"
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={prospDraft.business}
                onChange={(e) =>
                  setProspDraft((p) => ({ ...p, business: e.target.value }))
                }
                placeholder="Negocio / empresa"
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              />
              <select
                value={prospDraft.product}
                onChange={(e) => {
                  const chosen = state.products.find(
                    (pr) => pr.name === e.target.value,
                  );
                  setProspDraft((p) => ({
                    ...p,
                    product: e.target.value,
                    amountMxn: chosen ? String(chosen.priceMxn) : p.amountMxn,
                  }));
                }}
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              >
                {state.products.map((pr) => (
                  <option key={pr.id} value={pr.name}>
                    {pr.name}
                  </option>
                ))}
                <option value="Proyecto a medida">Proyecto a medida</option>
              </select>
              <input
                type="number"
                min="0"
                step="100"
                value={prospDraft.amountMxn}
                onChange={(e) =>
                  setProspDraft((p) => ({ ...p, amountMxn: e.target.value }))
                }
                placeholder="Monto MXN"
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={prospDraft.nextStep}
                onChange={(e) =>
                  setProspDraft((p) => ({ ...p, nextStep: e.target.value }))
                }
                placeholder="Siguiente paso concreto..."
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={prospDraft.notes}
                onChange={(e) =>
                  setProspDraft((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Notas breves..."
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Agregar a Contacto
              </button>
            </div>
          </form>
        )}

        {/* Columnas Kanban */}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {STAGES.map((stage, stageIndex) => {
            const list = state.prospects.filter((p) => p.stage === stage.id);
            const sum = list.reduce((acc, p) => acc + p.amountMxn, 0);
            const nextStage = STAGES[stageIndex + 1];

            return (
              <div
                key={stage.id}
                className={`rounded-3xl bg-stone-100/80 border border-stone-200/80 border-t-4 ${stage.header} p-3 flex flex-col gap-2.5 min-h-[220px]`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
                      {stage.label}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${stage.badge}`}
                    >
                      {list.length}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-stone-500 tabular-nums">
                    {formatMXN(sum, state.privacyHidden)}
                  </span>
                </div>

                {list.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center rounded-2xl border border-dashed border-stone-300/80 p-4 text-center text-xs text-stone-400">
                    Sin prospectos en {stage.label}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {list.map((prosp) => (
                      <div
                        key={prosp.id}
                        className="rounded-2xl bg-white border border-stone-200/90 shadow-xs p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-stone-900 truncate">
                              {prosp.name}
                            </p>
                            <p className="text-xs text-stone-500 truncate">
                              {prosp.business}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteProspect(prosp.id)}
                            className="rounded-lg p-1 text-stone-300 hover:bg-red-50 hover:text-red-600 cursor-pointer shrink-0"
                            title="Eliminar prospecto"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-lg bg-orange-50 text-orange-800 px-2 py-0.5 text-[10px] font-bold truncate">
                            {prosp.product}
                          </span>
                          <span className="text-xs font-extrabold text-stone-900 tabular-nums shrink-0">
                            {formatMXN(prosp.amountMxn, state.privacyHidden)}
                          </span>
                        </div>

                        <input
                          type="text"
                          value={prosp.nextStep}
                          onChange={(e) =>
                            onUpdateProspect(prosp.id, {
                              nextStep: e.target.value,
                            })
                          }
                          placeholder="Siguiente paso..."
                          className="w-full rounded-lg bg-stone-50 border border-stone-100 px-2 py-1 text-[11px] text-stone-700 focus:border-orange-300 focus:bg-white focus:outline-none"
                        />

                        <div className="flex items-center justify-between gap-1.5 pt-1">
                          <select
                            aria-label={`Etapa de ${prosp.name}`}
                            value={prosp.stage}
                            onChange={(e) =>
                              onMoveProspect(
                                prosp.id,
                                e.target.value as ProspectStage,
                              )
                            }
                            className="rounded-lg border border-stone-200 bg-white px-1.5 py-1 text-[10px] font-semibold text-stone-600 cursor-pointer"
                          >
                            {STAGES.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.label}
                              </option>
                            ))}
                          </select>

                          {nextStage ? (
                            <button
                              type="button"
                              onClick={() =>
                                onMoveProspect(prosp.id, nextStage.id)
                              }
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                                nextStage.id === 'cerrado'
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'bg-stone-900 text-white hover:bg-orange-600'
                              }`}
                            >
                              {nextStage.label}
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Sumado
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
