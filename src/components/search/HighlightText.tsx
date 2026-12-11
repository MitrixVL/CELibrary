function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractTokens(query?: string): string[] {
  if (!query) return [];
  const trimmed = query.trim();
  if (!trimmed) return [];

  const words = trimmed
    .split(/\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2);

  const tokens = words.length > 0 ? words : [trimmed];
  return Array.from(new Set(tokens)).sort((a, b) => b.length - a.length);
}

export interface HighlightTextProps {
  text: string;
  query?: string;
}

export function HighlightText({ text, query }: HighlightTextProps) {
  const tokens = extractTokens(query);
  // <bdi>: a title keeps its own direction (an English title inside a Kurdish page, or the reverse).
  if (tokens.length === 0 || !text) {
    return <bdi>{text}</bdi>;
  }

  const pattern = new RegExp(`(${tokens.map(escapeRegex).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return (
    <bdi>
      {parts.map((part, idx) => {
        if (!part) return null;
        const isMatch = tokens.some((token) => token.toLowerCase() === part.toLowerCase());
        if (!isMatch) return <span key={idx}>{part}</span>;
        return (
          <mark
            key={idx}
            className="rounded-md bg-[#FBE0BC] px-1 text-[#111111] dark:bg-[#59442D] dark:text-[#F7F4F1]"
          >
            {part}
          </mark>
        );
      })}
    </bdi>
  );
}
