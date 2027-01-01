import {
  Briefcase,
  Check,
  Database,
  Download,
  Flame,
  HeartHandshake,
  Moon,
  Rocket,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { TabId } from '../types';
import { formatLongDateMX } from '../data/defaults';

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onOpenNightClose: () => void;
  onOpenBackup: () => void;
  lastSavedAt: string;
  showInstallBtn: boolean;
  onInstallPWA: () => void;
  nightReminder: boolean;
}

export const TABS: Array<{
  id: TabId;
  label: string;
  shortLabel: string;
  icon: typeof Sun;
}> = [
  { id: 'mi-dia', label: 'Mi Día', shortLabel: 'Mi Día', icon: Sun },
  {
    id: 'automatika',
    label: 'Motor Automatika',
    shortLabel: 'Automatika',
    icon: Rocket,
  },
  {
    id: 'vida',
    label: 'Vida, Casa y Juan',
    shortLabel: 'Vida y Juan',
    icon: HeartHandshake,
  },
  {
    id: 'independencia',
    label: 'Independencia',
    shortLabel: 'Meta',
    icon: TrendingUp,
  },
];

export function Header({
  activeTab,
  onSelectTab,
  onOpenNightClose,
  onOpenBackup,
  lastSavedAt,
  showInstallBtn,
  onInstallPWA,
  nightReminder,
}: HeaderProps) {
  const savedTime = lastSavedAt
    ? new Intl.DateTimeFormat('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(lastSavedAt))
    : '';

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F5]/90 backdrop-blur-md pt-safe">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Marca */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-sm shadow-orange-500/30">
              <Flame className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base sm:text-lg font-bold tracking-tight text-stone-900">
                  Mi Día 2027
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200/70">
                  <Check className="h-3 w-3" />
                  Guardado {savedTime}
                </span>
              </div>
              <p className="truncate text-xs text-stone-500 capitalize">
                {formatLongDateMX()}
              </p>
            </div>
          </div>

          {/* Acciones rápidas */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {showInstallBtn && (
              <button
                type="button"
                onClick={onInstallPWA}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-2.5 py-2 text-xs font-semibold text-orange-700 border border-orange-200 hover:bg-orange-100 transition-colors cursor-pointer"
                title="Instalar en celular o escritorio"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Instalar app</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenNightClose}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs font-semibold transition-all cursor-pointer border ${
                nightReminder
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/30 animate-pulse'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-indigo-300 hover:text-indigo-700'
              }`}
              title="Cierre Nocturno (2 min)"
            >
              <Moon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cierre 9:30</span>
            </button>

            <button
              type="button"
              onClick={onOpenBackup}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 sm:px-3 py-2 text-xs font-semibold text-stone-700 border border-stone-200 hover:border-orange-300 hover:text-orange-700 transition-colors cursor-pointer"
              title="Respaldo JSON (Exportar / Importar)"
            >
              <Database className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Respaldo</span>
            </button>
          </div>
        </div>

        {/* Navegación Desktop / Tablet */}
        <nav
          aria-label="Pestañas principales"
          className="hidden md:flex items-center gap-1 pb-3 -mt-0.5"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-orange-400' : ''}`} />
                {tab.label}
              </button>
            );
          })}
          <div className="ml-auto flex items-center gap-1.5 text-xs text-stone-400 pr-1">
            <Briefcase className="h-3.5 w-3.5" />
            <span>Sin horarios militares</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
