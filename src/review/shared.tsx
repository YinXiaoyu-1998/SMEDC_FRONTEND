import type { ReactNode } from "react";
import { Check } from "lucide-react";
export function Panel({
  title,
  extra,
  children,
  className = "",
}: {
  title: string;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={"panel " + className}>
      <div className="panelHeading">
        <h2>{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}
export function Choice({
  options,
  value,
  onChoose,
  label,
}: {
  options: string[];
  value: number;
  onChoose: (i: number) => void;
  label: string;
}) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map((option, i) => (
        <button
          type="button"
          key={i}
          aria-pressed={i === value}
          onClick={() => onChoose(i)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
export function Mark({
  height = 38,
  old = false,
}: {
  height?: number;
  old?: boolean;
}) {
  return (
    <img
      alt=""
      src={old ? "./kit/original.png" : "./kit/seahorse.png"}
      height={height}
      width={Math.round(height * 0.7)}
      className="mark"
    />
  );
}
export function Swatch({
  hex,
  title,
  selected = false,
  onCopy,
}: {
  hex: string;
  title: string;
  selected?: boolean;
  onCopy: () => void;
}) {
  return (
    <button
      className="swatch"
      style={{ background: hex }}
      onClick={onCopy}
      title={title}
      aria-label={title}
    >
      {selected && <Check size={18} />}
    </button>
  );
}
