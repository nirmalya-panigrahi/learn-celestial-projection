import { useMemo, type ReactNode } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
}

/**
 * Renders deterministic LaTeX expressions using KaTeX with trust: false.
 */
export function MathFormula({ tex, display = false, className = '' }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  if (display) {
    return (
      <div
        className={`overflow-x-auto py-1 text-slate-900 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Renders plain prose interleaved with inline $...$ KaTeX math segments
 * and **bold** emphasis spans cleanly without leaving raw markdown asterisks.
 */
export function MathProse({ text, className = '' }: { text: string; className?: string }) {
  const nodes = useMemo<ReactNode[]>(() => {
    const out: ReactNode[] = [];
    // First split by inline math $...$ so bold markers never interfere with TeX
    const mathRegex = /\$([^$]+)\$/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let key = 0;

    const pushFormattedText = (segment: string) => {
      const emphasisRegex = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
      let eLast = 0;
      let eMatch: RegExpExecArray | null;
      while ((eMatch = emphasisRegex.exec(segment)) !== null) {
        if (eMatch.index > eLast) {
          out.push(<span key={key++}>{segment.slice(eLast, eMatch.index)}</span>);
        }
        if (eMatch[1] !== undefined) {
          out.push(
            <strong key={key++} className="font-semibold text-slate-900">
              {eMatch[1]}
            </strong>,
          );
        } else if (eMatch[2] !== undefined) {
          out.push(
            <em key={key++} className="italic">
              {eMatch[2]}
            </em>,
          );
        }
        eLast = emphasisRegex.lastIndex;
      }
      if (eLast < segment.length) {
        out.push(<span key={key++}>{segment.slice(eLast)}</span>);
      }
    };

    while ((match = mathRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        pushFormattedText(text.slice(lastIndex, match.index));
      }
      out.push(<MathFormula key={key++} tex={match[1]} />);
      lastIndex = mathRegex.lastIndex;
    }
    if (lastIndex < text.length) {
      pushFormattedText(text.slice(lastIndex));
    }
    return out;
  }, [text]);

  return <span className={className}>{nodes}</span>;
}
