import { CONCEPT_DEEP_DIVES, type ConceptPageId } from '../data/conceptDeepDives';
import { MathFormula, MathProse } from './MathText';

export function ConceptDeepDive({ pageId }: { pageId: ConceptPageId }) {
  const entry = CONCEPT_DEEP_DIVES[pageId];
  const isBlue = entry.theme === 'blue';

  return (
    <section
      className={`rounded-xl border bg-white overflow-hidden ${
        isBlue ? 'border-blue-200/80' : 'border-amber-200/90'
      }`}
    >
      <div
        className={`px-5 py-4 border-b space-y-2 ${
          isBlue ? 'border-blue-100 bg-blue-50/35' : 'border-amber-100 bg-amber-50/40'
        }`}
      >
        <div
          className={`text-xs font-semibold ${
            isBlue ? 'text-blue-700' : 'text-amber-700'
          }`}
        >
          Concept Explanation & Examples
        </div>
        <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900">
          {entry.heading}
        </h2>
        <p className="prose-math text-[14.5px] leading-relaxed text-slate-700 max-w-4xl">
          <MathProse text={entry.explanation} />
        </p>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {entry.examples.map((ex, idx) => (
          <article
            key={ex.title}
            className={`rounded-lg border p-4 flex flex-col gap-2.5 ${
              isBlue ? 'border-blue-100 bg-slate-50/60' : 'border-amber-100 bg-amber-50/20'
            }`}
          >
            <div className="flex items-baseline gap-2">
              <span
                className={`text-xs font-mono font-semibold tabular-nums ${
                  isBlue ? 'text-blue-700' : 'text-amber-700'
                }`}
              >
                Ex {idx + 1}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">{ex.title}</h3>
            </div>
            <p className="prose-math text-[13.5px] leading-relaxed text-slate-700">
              <MathProse text={ex.body} />
            </p>
            {ex.resultTex && (
              <div className="mt-auto rounded-md bg-white border border-slate-200/80 px-3 py-2 overflow-x-auto">
                <MathFormula tex={ex.resultTex} display />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
