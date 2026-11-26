import { Zap } from 'lucide-react';

interface TopBarProps {
  activeSection: 'canvas' | 'recipes' | 'architecture' | 'specs';
  onNavigate: (section: 'canvas' | 'recipes' | 'architecture' | 'specs') => void;
  onReanimate: () => void;
  isReanimating: boolean;
}

export function TopBar({
  activeSection,
  onNavigate,
  onReanimate,
  isReanimating,
}: TopBarProps) {
  const navItems: Array<{ id: 'canvas' | 'recipes' | 'architecture' | 'specs'; label: string }> = [
    { id: 'canvas', label: 'Canvas' },
    { id: 'recipes', label: 'Recipes' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'specs', label: 'Specs' },
  ];

  return (
    <header className="h-14 px-5 border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B0D14]/95 backdrop-blur-sm flex items-center justify-between gap-8 shrink-0">
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('canvas');
        }}
        className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
      >
        NecroSpec Studio
      </a>

      {/* Zone 2: Concise single-line navigation links */}
      <nav aria-label="Workspace Sections" className="hidden md:flex items-center gap-6">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-sm ${
                isActive
                  ? 'border-emerald-500 text-slate-900 dark:text-slate-50'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary CTA */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onReanimate}
          disabled={isReanimating}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Zap className={`w-3.5 h-3.5 ${isReanimating ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{isReanimating ? 'Reanimating...' : 'Stitch & Reanimate'}</span>
        </button>
      </div>
    </header>
  );
}
