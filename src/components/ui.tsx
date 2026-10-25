import type { ReactNode } from "react";

export function Spinner({ label = "Chargement…" }: { label?: string }) {
  return <div className="spinner" role="status"><span className="dot-spin" />{label}</div>;
}

export function ErrorBox({ message }: { message: string }) {
  return <div className="alert bad">{message}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function Chips<T extends string | number>({ value, options, onChange }: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="chips">
      {options.map(([v, label]) => (
        <button
          type="button" key={String(v)} className={"chip" + (v === value ? " on" : "")}
          aria-pressed={v === value} onClick={() => onChange(v)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="card stat">
      <div className="stat-v">{value}</div>
      <div className="muted small">{label}</div>
    </div>
  );
}
