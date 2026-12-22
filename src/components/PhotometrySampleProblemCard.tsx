import { useState } from 'react';
import { ChevronDown, ChevronUp, Play } from 'lucide-react';
import type { PhotometrySampleProblem } from '../data/photometrySampleProblems';
import { usePhotometryState } from '../context/PhotometryStateContext';
import { MathFormula, MathProse } from './MathText';

export function PhotometrySampleProblemCard({ problem }: { problem: PhotometrySampleProblem }) {
  const { updateState } = usePhotometryState();
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-xl border border-amber-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-amber-100 bg-amber-50/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Sample IOAA Problem</h3>
          <div className="text-xs text-slate-500 mt-0.5">
            Answer check: <MathProse text={problem.answerSummary} />
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => updateState(problem.presetState)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-50 transition-colors whitespace-nowrap min-h-[34px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Play className="w-3 h-3 text-amber-600" aria-hidden="true" />
            <span>
              <MathProse text={problem.presetLabel} />
            </span>
          </button>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-500 transition-colors whitespace-nowrap min-h-[34px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <span>{open ? 'Hide Solution' : 'Show Solution'}</span>
            {open ? <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" /> : <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        <p className="prose-math text-[14.5px] leading-relaxed text-slate-800">
          <MathProse text={problem.prompt} />
        </p>
        {problem.givenTex && (
          <div className="rounded-lg bg-slate-50 border border-slate-100 px-4 py-2 overflow-x-auto">
            <MathFormula tex={problem.givenTex} display />
          </div>
        )}
      </div>

      {open && (
        <div className="border-t border-amber-200 bg-amber-50/35 px-5 py-5 space-y-4">
          <div className="text-xs font-semibold text-amber-950">Step-by-step derivation</div>
          <ol className="space-y-4">
            {problem.steps.map((step, i) => (
              <li key={i} className="space-y-1.5">
                <div className="flex items-baseline gap-2 text-xs font-semibold text-slate-900">
                  <span className="font-mono text-amber-700 tabular-nums">{i + 1}.</span>
                  <span>
                    <MathProse text={step.title} />
                  </span>
                </div>
                <p className="prose-math text-[13.5px] leading-relaxed text-slate-700 pl-5">
                  <MathProse text={step.explanation} />
                </p>
                {step.tex && (
                  <div className="pl-5">
                    <div className="rounded-lg bg-white border border-slate-200 px-4 py-2 overflow-x-auto">
                      <MathFormula tex={step.tex} display />
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
