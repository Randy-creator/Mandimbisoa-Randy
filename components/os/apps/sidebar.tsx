import type { ReactNode } from "react";

export function SidebarSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-3 first:mt-0">
      <p className="px-2 pb-1 text-[11px] font-semibold text-muted">{title}</p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

type SidebarItemProps = {
  icon?: ReactNode;
  label: string;
  hint?: string;
  active?: boolean;
  onSelect?: () => void;
  href?: string;
  dropProps?: { onDragEnter: () => void; onDragLeave: () => void; onDrop: () => void };
};

export function SidebarItem({ icon, label, hint, active, onSelect, href, dropProps }: SidebarItemProps) {
  const className = `flex w-full items-center gap-2 rounded-lg px-2 py-[5px] text-left text-[13px] transition-colors ${
    active ? "bg-fg/10 font-medium" : "hover:bg-hover"
  }`;
  const inner = (
    <>
      {icon ? <span className="grid size-4 shrink-0 place-items-center text-accent">{icon}</span> : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {hint ? <span className="text-[11px] text-muted">{hint}</span> : null}
    </>
  );

  return (
    <li>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer noopener" className={className}>
          {inner}
        </a>
      ) : (
        <button type="button" onClick={onSelect} aria-current={active ? "true" : undefined} className={className} {...dropProps}>
          {inner}
        </button>
      )}
    </li>
  );
}

export function ToolbarGroup({ children }: { children: ReactNode }) {
  return <div className="capsule flex items-center gap-0.5 p-0.5">{children}</div>;
}

export function ToolbarButton({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-7 min-w-8 place-items-center rounded-full px-2 text-fg/75 transition-colors hover:bg-hover hover:text-fg disabled:opacity-30 disabled:hover:bg-transparent ${
        active ? "bg-fg/10 text-fg" : ""
      }`}
    >
      {children}
    </button>
  );
}
