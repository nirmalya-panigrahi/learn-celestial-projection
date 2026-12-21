import type { ReactNode } from 'react';
import { AlertTriangle, Info, OctagonAlert } from 'lucide-react';
import type { LimitNotice } from '../../math/types';
import { MathFormula, MathProse } from '../MathText';

interface SliderControlProps {
  id: string;
  label: string;
  symbolTex?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  formatValue?: (val: number) => string;
  onChange: (val: number) => void;
  hint?: string;
}

export function SliderControl({
  id,
  label,
  symbolTex,
  value,
  min,
  max,
  step = 0.1,
  unit = '',
  formatValue,
  onChange,
  hint,
}: SliderControlProps) {
  const display = formatValue ? formatValue(value) : `${value.toFixed(step >= 1 ? 0 : step >= 0.1 ? 1 : 2)}${unit}`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
          <span>{label}</span>
          {symbolTex && <MathFormula tex={symbolTex} className="text-slate-500 text-xs" />}
        </label>
        <span className="font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="studio-slider w-full cursor-pointer min-h-[28px]"
      />
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
        <span>{min}{unit}</span>
        {hint && <span className="font-sans text-slate-500 truncate px-2">{hint}</span>}
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function SegmentedToggle<T extends string>({
  label,
  options,
  value,
  onChange,
  ariaLabel,
}: {
  label?: string;
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (val: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && <div className="text-xs font-medium text-slate-700">{label}</div>}
      <div
        role="group"
        aria-label={ariaLabel || label}
        className="inline-flex w-full rounded-lg bg-slate-100 p-1 gap-1"
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors min-h-[34px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface ReadoutItem {
  label: string;
  symbolTex?: string;
  value: string;
  subtext?: string;
}

export function ReadoutStrip({ items }: { items: ReadoutItem[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
      {items.map((item, idx) => (
        <div key={`${item.label}-${item.symbolTex ?? idx}`} className="px-4 py-3 min-w-0">
          <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1 truncate">
            <span>{item.label}</span>
            {item.symbolTex && <MathFormula tex={item.symbolTex} className="text-slate-400" />}
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-slate-900 tabular-nums truncate">
            {item.value}
          </div>
          {item.subtext && (
            <div className="mt-0.5 text-[11px] text-slate-500 truncate">
              <MathProse text={item.subtext} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function LimitAlertList({ limits }: { limits: LimitNotice[] }) {
  if (limits.length === 0) return null;
  return (
    <div className="space-y-2.5" role="status" aria-live="polite">
      {limits.map((lim) => {
        const isSingularity = lim.severity === 'singularity';
        const isWarn = lim.severity === 'warning';
        const Icon = isSingularity ? OctagonAlert : isWarn ? AlertTriangle : Info;
        const containerClass = isSingularity
          ? 'bg-red-50/70 border-red-200 text-red-950'
          : isWarn
            ? 'bg-amber-50/70 border-amber-200 text-amber-950'
            : 'bg-blue-50/60 border-blue-200 text-slate-900';
        const iconClass = isSingularity
          ? 'text-red-700'
          : isWarn
            ? 'text-amber-700'
            : 'text-blue-700';

        return (
          <div
            key={lim.code}
            className={`rounded-xl border px-4 py-3 flex gap-3 items-start ${containerClass}`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconClass}`} aria-hidden="true" />
            <div className="min-w-0 space-y-1 flex-1">
              <div className="text-xs font-semibold tracking-tight">
                {isSingularity ? 'Limit singularity: ' : isWarn ? 'Boundary regime: ' : 'Special case: '}
                {lim.label}
              </div>
              <div className="overflow-x-auto text-xs">
                <MathFormula tex={lim.formula} />
              </div>
              <p className="text-xs leading-relaxed opacity-85">
                <MathProse text={lim.explanation} />
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function FormulaCard({
  title,
  tex,
  caption,
}: {
  title: string;
  tex: string;
  caption?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 space-y-1.5">
      <div className="text-xs font-semibold text-slate-600">{title}</div>
      <MathFormula tex={tex} display />
      {caption && (
        <p className="text-xs text-slate-500 leading-relaxed">
          <MathProse text={caption} />
        </p>
      )}
    </div>
  );
}

export function ConceptNotes({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-slate-200 pt-8 space-y-6">
      <div className="max-w-3xl space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 tracking-tight text-balance">
          {title}
        </h2>
        <p className="prose-math text-[15px] leading-relaxed text-slate-700">
          <MathProse text={lead} />
        </p>
      </div>
      {children}
    </section>
  );
}

export function DetailListGrid({
  sections,
}: {
  sections: Array<{ heading: string; items: string[] }>;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sections.map((sec) => (
        <div key={sec.heading} className="space-y-2.5 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">{sec.heading}</h3>
          <ul className="space-y-2 text-[13.5px] leading-relaxed text-slate-700 prose-math">
            {sec.items.map((item, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-slate-400 select-none shrink-0 font-mono text-xs mt-0.5">
                  {idx + 1}.
                </span>
                <span>
                  <MathProse text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
