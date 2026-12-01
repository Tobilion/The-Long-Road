import React from 'react';

function renderInlineTokens(line: string): React.ReactNode {
  const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[var(--bg-elevated)] px-1 py-0.5 font-mono-num text-[11px] text-[var(--accent-primary)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const SafeMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-2" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-display text-xs font-bold text-[var(--text-primary)] mt-2">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
          const content = trimmed.replace(/^#{1,2}\s+/, '');
          return (
            <h3 key={idx} className="font-display text-sm font-bold text-[var(--text-primary)] mt-2">
              {content}
            </h3>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <li key={idx} className="ml-4 list-disc text-xs text-[var(--text-secondary)]">
              {renderInlineTokens(trimmed.slice(2))}
            </li>
          );
        }
        return (
          <p key={idx} className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {renderInlineTokens(line)}
          </p>
        );
      })}
    </>
  );
};
