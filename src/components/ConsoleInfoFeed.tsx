import React from 'react';

export interface ConsoleKeyHint {
  key: string;
  label: string;
}

interface ConsoleInfoFeedProps {
  /** Active single-line contextual message (shown when hovering, focusing, or on live game events). */
  message: string | null;
  /** Optional short label prefix (e.g. item/stage/event name). */
  label?: string;
  /** Visual accent tone for active feed events. */
  tone?: 'neutral' | 'gold' | 'emerald' | 'crimson' | 'sky';
  /** Optional right-side console key prompts (desktop). */
  hints?: ConsoleKeyHint[];
  /** Positioning mode: fixed to viewport bottom or anchored to parent container bottom. */
  position?: 'fixed' | 'absolute';
}

/**
 * Slim AAA Console Info Feed Bar (Tales of Arise / One Piece Odyssey style).
 * Keeps UI panels clean and uncluttered by surfacing contextual item, skill,
 * stage, and live event info exclusively along the bottom strip when active.
 */
export const ConsoleInfoFeed: React.FC<ConsoleInfoFeedProps> = ({
  message,
  label,
  tone = 'neutral',
  hints,
  position = 'absolute',
}) => {
  // Label chip colour per tone (cartoon sticker style: bright fill, ink outline).
  const chipColor =
    tone === 'emerald'
      ? 'bg-emerald-300'
      : tone === 'crimson'
      ? 'bg-red-300'
      : tone === 'sky'
      ? 'bg-sky-300'
      : 'bg-amber-300';

  const posClass = position === 'fixed' ? 'fixed inset-x-0 bottom-0 z-40' : 'absolute inset-x-0 bottom-0 z-30';

  return (
    <div role="status" aria-live="polite" className={`${posClass} pointer-events-none px-3 pb-2 sm:px-6 sm:pb-3`}>
      <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-3">
        <div className="pointer-events-auto flex min-w-0 max-w-full items-center gap-2.5 rounded-2xl border-[3px] border-[#1A1240] bg-white py-1.5 pl-1.5 pr-4 text-[#1A1240] shadow-[0_4px_0_#1A1240]">
          {message ? (
            <>
              {label && (
                <span
                  className={`max-w-[42vw] shrink-0 truncate rounded-xl border-2 border-[#1A1240] px-2.5 py-0.5 font-display text-sm font-bold tracking-wide text-[#1A1240] ${chipColor}`}
                >
                  {label}
                </span>
              )}
              <span className="line-clamp-2 font-sans text-sm font-bold leading-snug text-[#1A1240] lg:line-clamp-1">{message}</span>
            </>
          ) : (
            <span className="truncate px-2 font-sans text-sm font-semibold text-[#1A1240]/60">
              Arahkan kursor atau pilih perintah untuk melihat detail.
            </span>
          )}
        </div>

        {hints && hints.length > 0 && (
          <div className="pointer-events-auto hidden shrink-0 items-center gap-3 rounded-2xl border-[3px] border-[#1A1240] bg-[#3A1FA0] px-3 py-1.5 font-display text-sm font-bold text-white shadow-[0_4px_0_#1A1240] lg:flex">
            {hints.map((h) => (
              <span key={`${h.key}-${h.label}`} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="console-keycap">{h.key}</span>
                <span>{h.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
