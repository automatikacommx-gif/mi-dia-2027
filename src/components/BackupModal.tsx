import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { AppState } from '../types';
import { exportStateAsJSON, parseImportedState } from '../utils/storage';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  state: AppState;
  onImportState: (next: AppState) => void;
  onResetAll: () => void;
}

export function BackupModal({
  open,
  onClose,
  state,
  onImportState,
  onResetAll,
}: BackupModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleExport = () => {
    exportStateAsJSON(state);
    setFeedback({
      type: 'ok',
      text: 'Respaldo JSON descargado correctamente.',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedState(text);
      onImportState(imported);
      setFeedback({
        type: 'ok',
        text: 'Respaldo importado y guardado en este navegador.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo leer el archivo JSON.',
      });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetAll();
    setConfirmReset(false);
    setFeedback({
      type: 'ok',
      text: 'Se restauró la configuración inicial de Mi Día 2027.',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white border border-stone-200 shadow-2xl p-6 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                Respaldo y datos locales
              </h2>
              <p className="text-xs text-stone-500">
                Todo se guarda automáticamente en tu navegador.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleExport}
            className="w-full flex items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 hover:bg-orange-50 hover:border-orange-300 px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Download className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  Exportar respaldo JSON
                </p>
                <p className="text-xs text-stone-500">
                  Guarda tus bloques, CRM, recetas, rachas e ingresos
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full flex items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 hover:bg-sky-50 hover:border-sky-300 px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Upload className="h-5 w-5 text-sky-600" />
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  Importar respaldo JSON
                </p>
                <p className="text-xs text-stone-500">
                  Restaura tu información desde otro dispositivo
                </p>
              </div>
            </div>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={handleReset}
              className={`w-full flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                confirmReset
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-stone-100 text-stone-600 hover:bg-red-50 hover:text-red-700'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset
                ? 'Confirmar: restablecer todos los datos de ejemplo'
                : 'Restablecer datos de fábrica'}
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="mt-4 text-[11px] text-stone-400 flex items-center justify-between">
          <span>{state.nightCloses.length} cierres nocturnos guardados</span>
          <span>{state.incomes.length} ingresos registrados</span>
        </div>
      </div>
    </div>
  );
}
