import type { ReactNode } from "react";

export interface SegmentedTab {
  value: string;
  label: ReactNode;
  badge?: ReactNode;
}

/** Simple accessible tab switcher using TailAdmin tokens. */
export default function SegmentedTabs({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: SegmentedTab[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="segmented-tabs" role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={tab.value === value}
          className="segmented-tabs__tab"
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
          {tab.badge !== undefined && (
            <span className="segmented-tabs__badge">{tab.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}
