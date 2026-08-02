interface Tab {
  key: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
}

/** Folder-tab styling: the active tab reads as "on top" of the panel beneath it. */
export function Tabs({ tabs, activeKey, onChange }: TabsProps) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-[var(--color-line)]">
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={`relative -mb-px flex items-center gap-2 rounded-t-sm border border-b-0 px-4 py-2.5 text-sm font-medium transition-colors
              ${
                isActive
                  ? 'border-[var(--color-line)] bg-[var(--color-paper-raised)] text-[var(--color-ink)]'
                  : 'border-transparent text-[var(--color-ink-faint)] hover:text-[var(--color-ink-soft)]'
              }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                  isActive ? 'bg-[var(--color-ink)] text-white' : 'bg-[var(--color-line)] text-[var(--color-ink-soft)]'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
