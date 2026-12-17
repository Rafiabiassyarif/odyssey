import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { PlayerInventory, PlayerProfile } from '../types/game';
import { getSubjectById } from '../data/curriculum';
import { getWeaponBonusMultiplier } from '../data/customization';
import { DEFAULT_INVENTORY, getHeroStats } from '../data/itemsAndSkills';
import { useCompactViewport } from '../utils/viewport';
import { StudentAvatar, type AvatarPose } from './StudentAvatar';

interface PlayerStatusHUDProps {
  profile: PlayerProfile;
  /** Current stage level used for HP scaling */
  stageLevel?: number;
  /** Live HP during exploration or battle; defaults to full maxHp */
  currentHp?: number;
  /** Live SP during exploration or battle; defaults to full maxSp */
  currentSp?: number;
  /** Optional bonus ATK% from field exploration */
  extraAtkBuff?: number;
  /** Optional live inventory override (battle/exploration) */
  liveBag?: PlayerInventory;
  /** Optional active combo count in boss battle */
  combo?: number;
  /** Optional active 2x EXP indicator */
  expBoostActive?: boolean;
  /** Optional avatar pose override */
  pose?: AvatarPose;
  /** Optional quick heal handler for exploration mode */
  onQuickHeal?: () => void;
  /** Optional secondary right-aligned context text (e.g. "12/20 Pulau") */
  contextNote?: string;
}

/**
 * Bandai Namco AAA JRPG Party Status Plate.
 * On compact mobile viewports (portrait or landscape), defaults to a slim
 * LV + HP + SP summary pill-free card that expands on tap to reveal full details.
 */
export const PlayerStatusHUD: React.FC<PlayerStatusHUDProps> = ({
  profile,
  stageLevel,
  currentHp,
  currentSp,
  extraAtkBuff = 0,
  liveBag,
  combo = 0,
  expBoostActive = false,
  pose,
  onQuickHeal,
  contextNote,
}) => {
  const isCompact = useCompactViewport();
  const [compactExpanded, setCompactExpanded] = useState(false);

  const effectiveStage = stageLevel ?? Math.min(profile.highestLevelUnlocked, 20);
  const stats = getHeroStats(profile.xp, profile.upgrades, effectiveStage);
  const subjectInfo = getSubjectById(profile.subject);
  const bag = liveBag ?? profile.inventory ?? DEFAULT_INVENTORY;

  const hp = currentHp !== undefined ? Math.max(0, Math.min(stats.maxHp, currentHp)) : stats.maxHp;
  const sp = currentSp !== undefined ? Math.max(0, Math.min(stats.maxSp, currentSp)) : stats.maxSp;
  const hpPct = Math.round((hp / stats.maxHp) * 100);
  const spPct = Math.round((sp / stats.maxSp) * 100);

  const weaponBonusPct = Math.round((getWeaponBonusMultiplier(profile.customization.weapon) - 1) * 100);
  const totalAtkBonus = stats.atkBonusPercent + weaponBonusPct + extraAtkBuff;

  const hpBarColor =
    hpPct > 50
      ? 'bg-gradient-to-r from-emerald-600 via-emerald-400 to-lime-300'
      : hpPct > 25
      ? 'bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300'
      : 'bg-gradient-to-r from-red-700 via-red-500 to-orange-400';

  const avatarPose = pose ?? (hpPct <= 28 ? 'hurt' : 'idle');

  if (isCompact && !compactExpanded) {
    return (
      <button
        type="button"
        onClick={() => setCompactExpanded(true)}
        aria-expanded={false}
        aria-label={`Status ${profile.name}: Level ${stats.heroLevel}, HP ${hp} per ${stats.maxHp}, SP ${sp} per ${stats.maxSp}. Ketuk untuk detail lengkap.`}
        className="jrpg-frame pointer-events-auto flex min-h-[44px] w-[min(198px,53vw)] flex-col gap-1.5 px-2.5 py-2 text-left text-slate-100 shadow-2xl transition-transform active:scale-[0.99]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-sm font-extrabold tracking-tight text-amber-300 tabular-nums">
            LV.{String(stats.heroLevel).padStart(2, '0')}
          </span>
          <span className="inline-flex items-center gap-1 font-sans text-sm font-semibold text-slate-200">
            <span>Detail</span>
            <ChevronDown className="h-4 w-4 text-amber-300" />
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-7 font-mono text-sm font-bold text-emerald-300">HP</span>
          <div className="jrpg-gauge-track h-2.5 flex-1">
            <div className={`jrpg-gauge-fill ${hpBarColor}`} style={{ width: `${hpPct}%` }} />
          </div>
          <span
            className={`font-mono text-sm font-bold tabular-nums ${
              hpPct <= 25 ? 'text-red-400' : 'text-white'
            }`}
          >
            {hp}/{stats.maxHp}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-7 font-mono text-sm font-bold text-sky-300">SP</span>
          <div className="jrpg-gauge-track h-2 flex-1">
            <div
              className="jrpg-gauge-fill bg-gradient-to-r from-sky-600 via-sky-400 to-cyan-200"
              style={{ width: `${spPct}%` }}
            />
          </div>
          <span className="font-mono text-sm font-bold text-sky-200 tabular-nums">
            {sp}/{stats.maxSp}
          </span>
        </div>
      </button>
    );
  }

  return (
    <div className="jrpg-frame pointer-events-auto max-h-[calc(100dvh-14rem)] sm:max-h-[calc(100dvh-7.5rem)] w-[min(450px,calc(100vw-1.5rem))] overflow-y-auto px-3.5 py-2.5 text-slate-100 shadow-2xl">
      <div className="flex items-start gap-3">
        {/* Chamfered Student Portrait Bezel + Corner Level Stamp */}
        <div className="relative h-[74px] w-[64px] shrink-0">
          <div className="jrpg-portrait-bezel flex h-full w-full items-end justify-center overflow-hidden">
            <StudentAvatar
              tier={profile.tier}
              customization={profile.customization}
              pose={avatarPose}
              size={64}
            />
          </div>
          <div className="absolute -bottom-1.5 -left-1.5 rounded-full border-[3px] border-[#1A1240] bg-[#FFC93C] px-2 shadow-[0_3px_0_#1A1240] py-0.5 font-mono text-sm font-bold leading-none tracking-tight text-[#1A1240] tabular-nums">
            LV.{String(stats.heroLevel).padStart(2, '0')}
          </div>
        </div>

        {/* Right Telemetry Stack: Name, HP (Darah), SP, EXP */}
        <div className="min-w-0 flex-1">
          {/* Identity Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-base font-bold leading-tight tracking-tight text-white">
                {profile.name}
              </div>
              <div className="truncate text-sm text-slate-300">
                {profile.tier} {profile.grade} · {subjectInfo.shortName}
              </div>
            </div>

            {isCompact && (
              <button
                type="button"
                onClick={() => setCompactExpanded(false)}
                aria-expanded={true}
                aria-label="Ringkas status pemain"
                className="jrpg-btn-steel inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 px-2.5 text-sm font-bold text-amber-200"
              >
                <span>Ringkas</span>
                <ChevronUp className="h-4 w-4" />
              </button>
            )}
          </div>

          {(expBoostActive || combo > 0 || contextNote) && (
            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-sm font-bold tabular-nums">
              {expBoostActive && <span className="text-amber-300">2× EXP</span>}
              {combo > 0 && <span className="text-orange-400">COMBO ×{combo}</span>}
              {contextNote && !combo && <span className="text-slate-200">{contextNote}</span>}
            </div>
          )}

          <div className="jrpg-gold-rule my-1.5" />

          {/* HP (DARAH) Skewed Gauge */}
          <div className="flex items-center gap-2">
            <span className="w-9 font-mono text-sm font-bold tracking-wider text-emerald-300">
              HP
            </span>
            <div className="jrpg-gauge-track h-2.5 flex-1">
              <div className={`jrpg-gauge-fill ${hpBarColor}`} style={{ width: `${hpPct}%` }} />
            </div>
            <span
              className={`min-w-[78px] text-right font-mono text-sm font-bold tabular-nums ${
                hpPct <= 25 ? 'text-red-400' : 'text-white'
              }`}
            >
              {hp}
              <span className="text-slate-300">/{stats.maxHp}</span>
            </span>
          </div>

          {/* SP (ENERGI JURUS) Skewed Gauge */}
          <div className="mt-1 flex items-center gap-2">
            <span className="w-9 font-mono text-sm font-bold tracking-wider text-sky-300">
              SP
            </span>
            <div className="jrpg-gauge-track h-2 flex-1">
              <div
                className="jrpg-gauge-fill bg-gradient-to-r from-sky-600 via-sky-400 to-cyan-200"
                style={{ width: `${spPct}%` }}
              />
            </div>
            <span className="min-w-[78px] text-right font-mono text-sm font-bold text-sky-200 tabular-nums">
              {sp}
              <span className="text-slate-300">/{stats.maxSp}</span>
            </span>
          </div>

          {/* EXP Thin Bar */}
          <div className="mt-1 flex items-center gap-2">
            <span className="w-9 font-mono text-sm font-semibold tracking-wider text-amber-300">
              EXP
            </span>
            <div className="jrpg-gauge-track h-1.5 flex-1">
              <div
                className="jrpg-gauge-fill bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-200"
                style={{ width: `${stats.xpPercent}%` }}
              />
            </div>
            <span className="min-w-[78px] text-right font-mono text-sm text-amber-200 tabular-nums">
              {stats.xpIntoLevel}/{stats.xpForNextLevel}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Clean Unboxed Vitals Strip */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono text-sm text-slate-200 tabular-nums">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span>
            ATK <strong className="text-amber-300">+{totalAtkBonus}%</strong>
          </span>
          <span className="text-white/20" aria-hidden="true">|</span>
          <span>
            KOIN <strong className="text-amber-300">{profile.coins}</strong>
          </span>
          <span className="text-white/20" aria-hidden="true">|</span>
          <span>
            RAMUAN <strong className="text-emerald-300">×{bag.hp_potion}</strong>
          </span>
          <span className="text-white/20" aria-hidden="true">|</span>
          <span>
            ELIKSIR <strong className="text-sky-300">×{bag.sp_elixir}</strong>
          </span>
        </div>

        {onQuickHeal && hp < stats.maxHp && bag.hp_potion > 0 && (
          <button
            type="button"
            onClick={onQuickHeal}
            className="inline-flex min-h-[44px] items-center rounded-full border-[3px] border-[#1A1240] bg-[#3DDC97] px-4 py-1.5 font-display text-sm font-bold text-[#1A1240] shadow-[0_4px_0_#1A1240] transition-transform hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_1px_0_#1A1240]"
          >
            Minum Ramuan (+55 HP)
          </button>
        )}
      </div>
    </div>
  );
};
