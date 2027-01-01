import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HeartHandshake,
  Briefcase,
  Moon,
  Rocket,
  Sparkles,
  X,
} from 'lucide-react';
import { NightCloseEntry } from '../types';
import { formatShortDateMX, getTodayISO, uid } from '../data/defaults';

interface NightCloseModalProps {
  open: boolean;
  onClose: () => void;
  history: NightCloseEntry[];
  onSaveClose: (entry: NightCloseEntry, applyNow: boolean) => void;
}

const MOODS: Array<{
  value: NightCloseEntry['mood'];
  label: string;
  emoji: string;
}> = [
  { value: 'excelente', label: 'Excelente', emoji: '🔥' },
  { value: 'bien', label: 'Bien', emoji: '✅' },
  { value: 'normal', label: 'Normal', emoji: '🌤️' },
  { value: 'pesado', label: 'Pesado', emoji: '🔋' },
];

export function NightCloseModal({
  open,
  onClose,
  history,
  onSaveClose,
}: NightCloseModalProps) {
  const [mood, setMood] = useState<NightCloseEntry['mood']>('bien');
  const [winOfDay, setWinOfDay] = useState('');
  const [note, setNote] = useState('');
  const [vida, setVida] = useState('');
  const [chimal, setChimal] = useState('');
  const [automatika, setAutomatika] = useState('');
  const [applyNow, setApplyNow] = useState(false);

  useEffect(() => {
    if (open) {
      setWinOfDay('');
      setNote('');
      setVida('');
      setChimal('');
      setAutomatika('');
      setMood('bien');
      setApplyNow(false);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: NightCloseEntry = {
      id: uid('nc'),
      date: getTodayISO(),
      mood,
      winOfDay: winOfDay.trim() || 'Día cerrado con constancia',
      note: note.trim(),
      tomorrowPriorities: {
        vida: vida.trim() || 'Gimnasio temprano + sello Cero Chatarra',
        chimal: chimal.trim() || 'Avanzar entregable clave en Bloque 1',
        automatika:
          automatika.trim() || 'Bloque sagrado 6:00 PM con foco 50/50',
      },
      appliedToDay: applyNow,
    };
    onSaveClose(entry, applyNow);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-stone-200 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-r from-indigo-950 via-slate-900 to-stone-900 px-6 py-5 text-white rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
              <Moon className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Cierre Nocturno (2 min)</h2>
              <p className="text-xs text-indigo-200">
                Suelta el día y deja listo mañana sin pensar de más.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Estado del día */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
              ¿Cómo se sintió tu día hoy?
            </label>
            <div className="grid grid-cols-4 gap-2">
              {MOODS.map((m) => {
                const active = mood === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMood(m.value)}
                    className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 px-1 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <span className="text-lg leading-none">{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Victoria y nota */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Logro o cosa buena del día
              </label>
              <input
                type="text"
                value={winOfDay}
                onChange={(e) => setWinOfDay(e.target.value)}
                placeholder="Ej. Fui al gym y mandé 2 demos"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Nota rápida / aprendizaje
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Empezar vendiendo antes de abrir código"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* 3 prioridades de mañana */}
          <div className="rounded-2xl border border-orange-200/80 bg-orange-50/50 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-orange-600" />
              <h3 className="text-sm font-bold text-stone-900">
                Las 3 prioridades de mañana
              </h3>
            </div>

            <div className="space-y-2.5">
              <label className="block">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-1">
                  <HeartHandshake className="h-3.5 w-3.5" /> 1. Vida / Juan
                </span>
                <input
                  type="text"
                  value={vida}
                  onChange={(e) => setVida(e.target.value)}
                  placeholder="Ej. Gym 6 AM + practicar parada del camión con Juan"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 mb-1">
                  <Briefcase className="h-3.5 w-3.5" /> 2. Grupo Chimal
                </span>
                <input
                  type="text"
                  value={chimal}
                  onChange={(e) => setChimal(e.target.value)}
                  placeholder="Ej. Terminar reporte semanal antes de la 1:00 PM"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-sky-500 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-orange-700 mb-1">
                  <Rocket className="h-3.5 w-3.5" /> 3. Automatika
                </span>
                <input
                  type="text"
                  value={automatika}
                  onChange={(e) => setAutomatika(e.target.value)}
                  placeholder="Ej. Cerrar propuesta con Carlos y grabar demo de 60 seg"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:outline-none"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 pt-1 text-xs text-stone-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyNow}
                onChange={(e) => setApplyNow(e.target.checked)}
                className="h-4 w-4 rounded accent-orange-500"
              />
              <span>
                Aplicarlas ahora mismo en la tarjeta de 3 prioridades de "Mi Día"
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-stone-900 hover:bg-orange-600 text-white py-3 text-sm font-bold transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            Guardar cierre nocturno
          </button>

          {/* Historial reciente */}
          {history.length > 0 && (
            <div className="pt-3 border-t border-stone-100">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                Últimos cierres
              </p>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {history.slice(0, 4).map((entry) => {
                  const emoji =
                    MOODS.find((m) => m.value === entry.mood)?.emoji || '✨';
                  return (
                    <div
                      key={entry.id}
                      className="rounded-xl bg-stone-50 border border-stone-100 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="font-semibold text-stone-800">
                          {emoji} {entry.winOfDay}
                        </span>
                        <span className="text-stone-400 shrink-0">
                          {formatShortDateMX(entry.date)}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-stone-500 truncate">{entry.note}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
