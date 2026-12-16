import React from 'react';

export type ScreenVfxKind =
  | 'item_gold'
  | 'item_hp'
  | 'item_sp'
  | 'item_atk'
  | 'checkpoint'
  | 'skirmish_win'
  | 'boss_victory';

export interface ScreenVfxEvent {
  id: number;
  kind: ScreenVfxKind;
  title?: string;
  subtitle?: string;
}

interface ScreenVfxOverlayProps {
  event: ScreenVfxEvent | null;
}

/**
 * Lightweight compositor-only (opacity + transform) elemental screen-glow overlay.
 * Zero backdrop-blur so WebGL never stalls; non-blocking (pointer-events-none).
 * Every game event renders a genuinely distinct light/element visual signature.
 */
export const ScreenVfxOverlay: React.FC<ScreenVfxOverlayProps> = ({ event }) => {
  if (!event) return null;

  const { id, kind, title, subtitle } = event;

  return (
    <div
      key={id}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden select-none"
    >
      {/* 1. ITEM GOLD / CHEST / EXP: Warm Golden Corner Flares + Soft Gold Rim */}
      {kind === 'item_gold' && (
        <>
          <div
            className="animate-vfx-edge absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 12% 14%, rgba(245, 196, 69, 0.32) 0%, transparent 42%), radial-gradient(circle at 88% 86%, rgba(251, 191, 36, 0.26) 0%, transparent 44%)',
              boxShadow: 'inset 0 0 42px rgba(245, 196, 69, 0.28)',
            }}
          />
          <div
            className="animate-vfx-sweep absolute inset-y-0 left-0 w-1/3"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(254, 240, 138, 0.24) 50%, transparent 100%)',
            }}
          />
        </>
      )}

      {/* 2. ITEM HP (VITALITY): Emerald Vitality Edge Pulse */}
      {kind === 'item_hp' && (
        <div
          className="animate-vfx-edge absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, transparent 48%, rgba(16, 185, 129, 0.26) 86%, rgba(52, 211, 153, 0.42) 100%)',
            boxShadow: 'inset 0 0 56px rgba(52, 211, 153, 0.4)',
          }}
        />
      )}

      {/* 3. ITEM SP (ELECTRIC CYAN): Sharp Cyan Energy Shimmer + Sweep */}
      {kind === 'item_sp' && (
        <>
          <div
            className="animate-vfx-edge absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(14, 165, 233, 0.28) 88%, rgba(56, 189, 248, 0.46) 100%)',
              boxShadow: 'inset 0 0 54px rgba(56, 189, 248, 0.42)',
            }}
          />
          <div
            className="animate-vfx-sweep absolute inset-y-0 left-0 w-1/4"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(125, 211, 252, 0.34) 50%, transparent 100%)',
            }}
          />
        </>
      )}

      {/* 4. ITEM ATK / FORGE EQUIP: Fiery Amber-Crimson Diagonal Slash Flash */}
      {kind === 'item_atk' && (
        <>
          <div
            className="animate-vfx-edge absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 52px rgba(249, 115, 22, 0.38)',
            }}
          />
          <div
            className="animate-vfx-sweep absolute inset-y-0 left-0 w-1/3"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(251, 146, 60, 0.38) 45%, rgba(254, 215, 170, 0.45) 55%, transparent 100%)',
            }}
          />
        </>
      )}

      {/* 5. CHECKPOINT CRYSTAL PILLAR: Celestial Cyan-Gold Beacon Glow + Crisp Callout */}
      {kind === 'checkpoint' && (
        <>
          <div
            className="animate-vfx-beacon absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(34, 211, 238, 0.24) 0%, rgba(245, 196, 69, 0.14) 36%, transparent 72%)',
              boxShadow: 'inset 0 0 64px rgba(34, 211, 238, 0.38)',
            }}
          />
          <div
            className="animate-vfx-sweep absolute inset-y-0 left-0 w-2/5"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(103, 232, 249, 0.22) 45%, rgba(253, 224, 71, 0.28) 58%, transparent 100%)',
            }}
          />
          {title && (
            <div className="animate-vfx-banner absolute left-1/2 top-[22%] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 text-center">
              <div className="jrpg-plate border border-cyan-300/60 px-6 py-2.5 shadow-2xl">
                <div className="font-mono text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
                  PILAR KRISTAL CAHAYA
                </div>
                <div className="mt-0.5 font-display text-lg font-extrabold tracking-wide text-amber-200 sm:text-xl">
                  {title}
                </div>
                {subtitle && (
                  <div className="mt-0.5 font-mono text-sm font-semibold text-emerald-300">
                    {subtitle}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* 6. FIELD SKIRMISH VICTORY: Fiery Orange-Gold Elemental Shockwave Sweep */}
      {kind === 'skirmish_win' && (
        <>
          <div
            className="animate-vfx-edge absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(250, 204, 21, 0.22) 0%, rgba(249, 115, 22, 0.16) 44%, transparent 76%)',
              boxShadow: 'inset 0 0 60px rgba(249, 115, 22, 0.42)',
            }}
          />
          <div
            className="animate-vfx-sweep absolute inset-y-0 left-0 w-2/5"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(251, 146, 60, 0.34) 48%, rgba(254, 240, 138, 0.42) 56%, transparent 100%)',
            }}
          />
          {title && (
            <div className="animate-vfx-banner absolute left-1/2 top-[24%] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 text-center">
              <div className="jrpg-plate border border-amber-400/60 px-5 py-2 shadow-2xl">
                <div className="font-display text-base font-extrabold tracking-wide text-amber-300 sm:text-lg">
                  {title}
                </div>
                {subtitle && (
                  <div className="font-mono text-sm font-bold text-orange-200">{subtitle}</div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* 7. BOSS VICTORY SUPERNOVA: Grand Golden Heaven Vignette + Radiant Sweep */}
      {kind === 'boss_victory' && (
        <>
          <div
            className="animate-vfx-beacon absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 36%, rgba(254, 240, 138, 0.34) 0%, rgba(245, 196, 69, 0.2) 38%, rgba(16, 185, 129, 0.12) 68%, transparent 100%)',
              boxShadow: 'inset 0 0 84px rgba(245, 196, 69, 0.48)',
            }}
          />
          <div
            className="animate-vfx-sweep absolute inset-y-0 left-0 w-1/2"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(253, 224, 71, 0.32) 45%, rgba(255, 255, 255, 0.42) 52%, rgba(52, 211, 153, 0.24) 64%, transparent 100%)',
            }}
          />
          {title && (
            <div className="animate-vfx-banner absolute left-1/2 top-[20%] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 text-center">
              <div className="jrpg-plate border border-amber-300/75 px-7 py-2.5 shadow-2xl">
                <div className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
                  KEMENANGAN AGUNG
                </div>
                <div className="mt-0.5 font-display text-xl font-black tracking-wide text-white sm:text-2xl">
                  {title}
                </div>
                {subtitle && (
                  <div className="mt-0.5 font-mono text-sm font-bold text-amber-200">{subtitle}</div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
