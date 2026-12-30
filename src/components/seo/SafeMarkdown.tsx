import React from "react";

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <strong key={`${keyPrefix}-b-${i++}`} className="font-semibold text-brand-text">
        {match[1]}
      </strong>
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

/**
 * XSS-safe Markdown renderer using pure React JSX elements (no dangerouslySetInnerHTML).
 * Supports headings (##, ###), unordered lists (- ), ordered lists (1. ), bold (**text**), and paragraphs.
 */
export function SafeMarkdown({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").trim().split(/\n{2,}/);

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-brand-text">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={idx} className="text-lg font-semibold text-brand-brown pt-2">
              {renderInline(trimmed.slice(4), `h3-${idx}`)}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={idx} className="text-xl font-bold text-brand-green pt-3">
              {renderInline(trimmed.slice(3), `h2-${idx}`)}
            </h2>
          );
        }

        const lines = trimmed.split("\n").map((l) => l.trim());
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2">
              {lines.map((line, li) => (
                <li key={li}>{renderInline(line.slice(2), `ul-${idx}-${li}`)}</li>
              ))}
            </ul>
          );
        }

        if (lines.every((l) => /^\d+\.\s+/.test(l))) {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-2">
              {lines.map((line, li) => (
                <li key={li}>
                  {renderInline(line.replace(/^\d+\.\s+/, ""), `ol-${idx}-${li}`)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInline(trimmed, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}
