import React, { useState } from 'react';
import { Award, BookOpen, Check, Lock, ShieldCheck, Shirt, Swords, UtensilsCrossed } from 'lucide-react';
import type {
  BackGearId,
  BodyStyle,
  CharacterCustomization,
  HeadgearId,
  PlayerProfile,
  TraditionalAttireId,
  WeaponId,
} from '../types/game';
import {
  BACK_GEAR_ITEMS,
  HAIR_COLORS,
  HAIR_STYLES,
  HEADGEAR_ITEMS,
  SKIN_TONES,
  WEAPON_ITEMS,
} from '../data/customization';
import {
  DEFAULT_INVENTORY,
  DEFAULT_UPGRADES,
  getHeroStats,
  SHOP_ITEMS,
  type ShopConsumableItem,
} from '../data/itemsAndSkills';
import {
  ALL_TRADITIONAL_ATTIRES,
  getAttirePartsForStyle,
} from '../data/traditionalAttire';
import { ALL_CULINARY_DISHES } from '../data/culinaryBook';
import { CharacterPreview3D, type Preview3DMode } from './CharacterPreview3D';
import { ConsoleInfoFeed } from './ConsoleInfoFeed';
import { DishIllustrationSvg } from './DishIllustrationSvg';
import { ScreenVfxOverlay, type ScreenVfxEvent, type ScreenVfxKind } from './ScreenVfxOverlay';
import type { Vfx3DKind } from '../three/vfx3D';
import { getStudentCharacterMeta } from '../data/characters';
import { soundFx } from '../utils/sound';

const KID_STAMP_COLORS = ['#FFC93C', '#FF9EBB', '#7DD8F5', '#7FE5B8', '#B79CFF', '#FF8A3D'];

interface CustomizeScreenProps {
  profile: PlayerProfile;
  onUpdateProfile: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onBack: () => void;
}

type CustomizeTab =
  | 'item'
  | 'penampilan'
  | 'lemari'
  | 'buku_rasa'
  | 'topi'
  | 'punggung'
  | 'senjata';

interface FeedState {
  label: string;
  text: string;
  tone?: 'neutral' | 'gold' | 'emerald' | 'crimson' | 'sky';
}

export const CustomizeScreen: React.FC<CustomizeScreenProps> = ({
  profile,
  onUpdateProfile,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<CustomizeTab>('item');
  const [openDish, setOpenDish] = useState<string | null>(null);
  const [previewPose, setPreviewPose] = useState<Preview3DMode>('idle');
  const [hoverFeed, setHoverFeed] = useState<FeedState | null>(null);
  const [eventFeed, setEventFeed] = useState<FeedState | null>(null);
  const [screenVfx, setScreenVfx] = useState<ScreenVfxEvent | null>(null);
  const [previewVfx, setPreviewVfx] = useState<{ id: number; kind: Vfx3DKind } | null>(null);

  const fireItemVfx = (kind: ScreenVfxKind & Vfx3DKind) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setScreenVfx({ id, kind });
    setPreviewVfx({ id, kind });
    window.setTimeout(() => {
      setScreenVfx((cur) => (cur?.id === id ? null : cur));
    }, 1050);
  };

  const heroStats = getHeroStats(profile.xp, profile.upgrades, profile.highestLevelUnlocked);
  const inv = profile.inventory ?? DEFAULT_INVENTORY;

  const isUnlocked = (key: string, cost: number) =>
    cost === 0 || profile.unlockedItems.includes(key);

  const updateCustom = (patch: Partial<CharacterCustomization>, label?: string, text?: string) => {
    soundFx.click();
    onUpdateProfile((prev) => ({
      ...prev,
      customization: {
        ...prev.customization,
        ...patch,
      },
    }));
    if (label && text) {
      setEventFeed({ label, text, tone: 'sky' });
    }
  };

  const handleBuyShopItem = (item: ShopConsumableItem) => {
    if (profile.coins < item.cost) {
      soundFx.wrongAnswer();
      setEventFeed({
        label: item.name,
        text: `Koin belum cukup (butuh ${item.cost} Koin).`,
        tone: 'crimson',
      });
      return;
    }

    const statVfxKind: 'item_hp' | 'item_sp' | 'item_gold' =
      item.statType === 'HP' ? 'item_hp' : item.statType === 'SP' ? 'item_sp' : 'item_gold';
    const soundKind: 'hp' | 'sp' | 'gold' =
      item.statType === 'HP' ? 'hp' : item.statType === 'SP' ? 'sp' : 'gold';

    if (item.kind === 'battle_consumable') {
      soundFx.itemSparkle(soundKind);
      fireItemVfx(statVfxKind);
      setPreviewPose('collect');
      setTimeout(() => setPreviewPose('idle'), 1300);
      const invKey = item.id as 'hp_potion' | 'sp_elixir' | 'exp_scroll';
      onUpdateProfile((prev) => {
        const curInv = prev.inventory ?? DEFAULT_INVENTORY;
        return {
          ...prev,
          coins: prev.coins - item.cost,
          inventory: {
            ...curInv,
            [invKey]: (curInv[invKey] ?? 0) + 1,
          },
        };
      });
      setEventFeed({ label: item.name, text: 'Ditambahkan ke tas pertarungan.', tone: 'emerald' });
    } else if (item.kind === 'permanent_upgrade') {
      soundFx.itemSparkle(soundKind);
      fireItemVfx(statVfxKind);
      setPreviewPose('celebrate');
      setTimeout(() => setPreviewPose('idle'), 1800);
      onUpdateProfile((prev) => {
        const curUp = prev.upgrades ?? DEFAULT_UPGRADES;
        return {
          ...prev,
          coins: prev.coins - item.cost,
          upgrades: {
            bonusMaxHp: curUp.bonusMaxHp + (item.statType === 'HP' ? item.value : 0),
            bonusMaxSp: curUp.bonusMaxSp + (item.statType === 'SP' ? item.value : 0),
          },
        };
      });
      setEventFeed({
        label: item.name,
        text: `Status ${item.statType} permanen meningkat!`,
        tone: 'gold',
      });
    } else {
      soundFx.itemSparkle('gold');
      fireItemVfx('item_gold');
      setPreviewPose('celebrate');
      setTimeout(() => setPreviewPose('idle'), 1800);
      onUpdateProfile((prev) => ({
        ...prev,
        coins: prev.coins - item.cost,
        xp: prev.xp + item.value,
      }));
      setEventFeed({ label: item.name, text: `Memperoleh +${item.value} EXP!`, tone: 'gold' });
    }
  };

  const handleSelectOrBuy = <T extends string>(
    category: 'headgear' | 'backGear' | 'weapon',
    itemId: T,
    cost: number,
    itemName: string
  ) => {
    const key = `${category}:${itemId}`;
    if (isUnlocked(key, cost)) {
      updateCustom({ [category]: itemId } as Partial<CharacterCustomization>, itemName, 'Berhasil dipasang.');
      if (category === 'weapon') fireItemVfx('item_atk');
      return;
    }

    if (profile.coins < cost) {
      soundFx.wrongAnswer();
      setEventFeed({
        label: itemName,
        text: `Koin belum cukup (butuh ${cost} Koin).`,
        tone: 'crimson',
      });
      return;
    }

    soundFx.itemSparkle(category === 'weapon' ? 'atk' : 'gold');
    fireItemVfx(category === 'weapon' ? 'item_atk' : 'item_gold');
    onUpdateProfile((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      unlockedItems: [...prev.unlockedItems, key],
      customization: {
        ...prev.customization,
        [category]: itemId,
      },
    }));
    setEventFeed({ label: itemName, text: 'Berhasil dibeli dan langsung dipakai.', tone: 'emerald' });
  };

  const tabs: { id: CustomizeTab; label: string }[] = [
    { id: 'item', label: 'Item' },
    { id: 'penampilan', label: 'Seragam' },
    { id: 'lemari', label: 'Lemari Nusantara' },
    { id: 'buku_rasa', label: 'Buku Rasa' },
    { id: 'topi', label: 'Kepala' },
    { id: 'punggung', label: 'Punggung' },
    { id: 'senjata', label: 'Senjata' },
  ];

  const unlockedWardrobe = profile.wardrobeAttires ?? [];
  const unlockedDishes = profile.culinaryBookDishes ?? [];
  const equippedAttire: TraditionalAttireId = profile.customization.traditionalAttire ?? 'none';

  const bodyStyles: { id: BodyStyle; label: string; desc: string }[] = (['putra', 'putri', 'hijab'] as BodyStyle[]).map(
    (id) => {
      const meta = getStudentCharacterMeta(profile.tier, id);
      const role = id === 'putra' ? 'Putra' : id === 'putri' ? 'Putri' : 'Hijab';
      return {
        id,
        label: `${meta.name} (${role})`,
        desc: meta.description,
      };
    }
  );

  const activeFeed = hoverFeed ?? eventFeed;

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:pt-8">
      {/* Screen Elemental Glow Overlay for Item & Forge Feedback */}
      <div className="pointer-events-none fixed inset-0 z-30">
        <ScreenVfxOverlay event={screenVfx} />
      </div>

      {/* Clean Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Studio &amp; Item
        </h1>
        <div className="flex items-center gap-3">
          <div className="jrpg-plate flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 font-mono text-sm font-bold tabular-nums">
            <span className="text-slate-400">KOIN</span>{' '}
            <span className="text-amber-300">{profile.coins}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              onBack();
            }}
            className="jrpg-btn-gold inline-flex min-h-[44px] shrink-0 items-center justify-center px-4 py-2 font-mono text-sm font-extrabold whitespace-nowrap"
          >
            Kembali
          </button>
        </div>
      </div>

      <div className="jrpg-gold-rule mb-6" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: LIVE 3D CHARACTER STAGE & STATUS SHEET */}
        <div className="lg:col-span-5">
          <div className="jrpg-frame flex flex-col p-4 sm:p-5">
            <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 font-mono text-sm">
              <span className="font-display text-base font-extrabold text-white">{profile.name}</span>
              <span className="text-amber-300 tabular-nums">
                LV.{String(heroStats.heroLevel).padStart(2, '0')} · {profile.tier} {profile.grade}
              </span>
            </div>

            <div className="w-full border border-white/15 bg-[#1D0C4F]/70">
              <CharacterPreview3D
                tier={profile.tier}
                customization={profile.customization}
                mode={previewPose}
                vfxPulse={previewVfx}
                heightClass="h-80"
              />
            </div>

            {/* 3D Character Animation Tester (8 core game poses) */}
            <div className="mt-3 grid w-full grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'idle', label: 'Siaga', duration: 0 },
                  { id: 'walk', label: 'Jalan', duration: 0 },
                  { id: 'run', label: 'Lari', duration: 0 },
                  { id: 'jump', label: 'Lompat', duration: 1200 },
                  { id: 'interact', label: 'Aksi', duration: 1400 },
                  { id: 'collect', label: 'Ambil', duration: 1300 },
                  { id: 'face_happy', label: 'Senang', duration: 1400 },
                  { id: 'celebrate', label: 'Juara', duration: 1800 },
                ] as { id: Preview3DMode; label: string; duration: number }[]
              ).map((clip) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => {
                    if (clip.id === 'celebrate') soundFx.victory();
                    else if (clip.id === 'interact') soundFx.attackHit();
                    else if (clip.id === 'run' || clip.id === 'walk' || clip.id === 'jump') soundFx.step();
                    else soundFx.click();
                    setPreviewPose(clip.id);
                    if (clip.duration > 0) {
                      window.setTimeout(() => {
                        setPreviewPose((cur) => (cur === clip.id ? 'idle' : cur));
                      }, clip.duration);
                    }
                  }}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1 py-2 font-mono text-sm font-bold transition-colors whitespace-nowrap ${
                    previewPose === clip.id ? 'jrpg-btn-gold' : 'jrpg-btn-steel'
                  }`}
                >
                  {clip.id === 'celebrate' && <Award className="h-3.5 w-3.5" />}
                  {clip.id === 'interact' && <Swords className="h-3.5 w-3.5" />}
                  <span>{clip.label}</span>
                </button>
              ))}
            </div>

            <div className="jrpg-gold-rule my-4" />

            {/* Compact Vitals & EXP */}
            <div className="w-full space-y-2.5 text-sm">
              <div className="flex items-center justify-between font-mono tabular-nums">
                <span className="font-bold text-amber-300">EXP LV.{heroStats.heroLevel}</span>
                <span className="text-amber-200">
                  {heroStats.xpIntoLevel}/{heroStats.xpForNextLevel}
                </span>
              </div>
              <div className="jrpg-gauge-track h-2 w-full">
                <div
                  className="jrpg-gauge-fill bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-200"
                  style={{ width: `${heroStats.xpPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-2.5 text-center font-mono tabular-nums">
                <div>
                  <div className="text-sm text-emerald-300">HP</div>
                  <div className="mt-0.5 text-base font-bold text-white">{heroStats.maxHp}</div>
                </div>
                <div>
                  <div className="text-sm text-sky-300">SP</div>
                  <div className="mt-0.5 text-base font-bold text-white">{heroStats.maxSp}</div>
                </div>
                <div>
                  <div className="text-sm text-amber-300">ATK</div>
                  <div className="mt-0.5 text-base font-bold text-white">+{heroStats.atkBonusPercent}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: COMPACT CONSOLE INVENTORY & CUSTOMIZATION TILES */}
        <div className="lg:col-span-7">
          <div className="jrpg-frame p-4 sm:p-6">
            {/* Sharp Console Tab Controls */}
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setHoverFeed(null);
                    setActiveTab(tab.id);
                  }}
                  className={`min-h-[44px] border px-2 py-2 font-mono text-sm font-bold transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-amber-300 bg-amber-400 text-[#070D17] [text-shadow:none]'
                      : 'border-white/16 bg-[#220E5F]/62 text-slate-300 hover:border-amber-400/50 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="jrpg-gold-rule my-5" />

            {/* TAB 0: ITEM PENINGKAT HP, SP & EXP — ZERO PARAGRAPH CLUTTER */}
            {activeTab === 'item' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 font-mono text-sm tabular-nums">
                  <span className="text-slate-400">Tas Aktif</span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-emerald-300">HP ×{inv.hp_potion}</span>
                    <span className="text-white/20" aria-hidden="true">|</span>
                    <span className="text-sky-300">SP ×{inv.sp_elixir}</span>
                    <span className="text-white/20" aria-hidden="true">|</span>
                    <span className="text-amber-300">EXP ×{inv.exp_scroll}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SHOP_ITEMS.map((item) => {
                    const ownedCount =
                      item.kind === 'battle_consumable'
                        ? inv[item.id as 'hp_potion' | 'sp_elixir' | 'exp_scroll'] ?? 0
                        : null;
                    const statTextColor =
                      item.statType === 'HP'
                        ? 'text-emerald-300'
                        : item.statType === 'SP'
                        ? 'text-sky-300'
                        : 'text-amber-300';
                    const tone =
                      item.statType === 'HP' ? 'emerald' : item.statType === 'SP' ? 'sky' : 'gold';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() =>
                          setHoverFeed({ label: item.name, text: item.description, tone })
                        }
                        onFocus={() =>
                          setHoverFeed({ label: item.name, text: item.description, tone })
                        }
                        onMouseLeave={() => setHoverFeed(null)}
                        onClick={() => handleBuyShopItem(item)}
                        className="flex min-h-[64px] flex-col justify-between border border-white/16 bg-[#230E62]/60 px-4 py-3 text-left transition-colors hover:border-amber-400 hover:bg-[#2D137E]/78"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-sm font-bold text-white">{item.name}</span>
                          <span className="shrink-0 font-mono text-sm font-bold text-amber-300 tabular-nums">
                            {item.cost} Koin
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 font-mono text-sm tabular-nums">
                          <span className={`font-bold ${statTextColor}`}>{item.shortTag}</span>
                          <span className="text-slate-400">
                            {ownedCount !== null ? `×${ownedCount}` : 'Permanen'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 1: PENAMPILAN */}
            {activeTab === 'penampilan' && (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 text-sm font-semibold text-slate-300">Model Seragam</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {bodyStyles.map((bs) => {
                      const active = profile.customization.bodyStyle === bs.id;
                      return (
                        <button
                          key={bs.id}
                          type="button"
                          onMouseEnter={() => setHoverFeed({ label: bs.label, text: bs.desc, tone: 'sky' })}
                          onMouseLeave={() => setHoverFeed(null)}
                          onClick={() => updateCustom({ bodyStyle: bs.id }, bs.label, bs.desc)}
                          className={`min-h-[44px] border px-3 py-2.5 text-center font-display text-sm font-bold transition-colors ${
                            active
                              ? 'border-amber-400 bg-amber-950/55 text-amber-200'
                              : 'border-white/12 bg-[#230E62] text-slate-300 hover:border-white/30'
                          }`}
                        >
                          {bs.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-sm font-semibold text-slate-300">Warna Kulit</div>
                  <div className="flex flex-wrap gap-2">
                    {SKIN_TONES.map((tone) => {
                      const active = profile.customization.skinTone === tone.id;
                      return (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => updateCustom({ skinTone: tone.id }, 'Warna Kulit', tone.name)}
                          className={`flex min-h-[44px] items-center gap-2 border px-3 py-2 text-sm font-semibold transition-colors ${
                            active
                              ? 'border-amber-400 bg-amber-950/55 text-white'
                              : 'border-white/12 bg-[#230E62] text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 border border-white/35"
                            style={{ backgroundColor: tone.id }}
                          />
                          <span>{tone.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {profile.customization.bodyStyle !== 'hijab' && (
                  <>
                    <div>
                      <div className="mb-2 text-sm font-semibold text-slate-300">Gaya Rambut</div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {HAIR_STYLES.map((hs) => {
                          const active = profile.customization.hairStyle === hs.id;
                          return (
                            <button
                              key={hs.id}
                              type="button"
                              onClick={() => updateCustom({ hairStyle: hs.id }, 'Gaya Rambut', hs.name)}
                              className={`min-h-[44px] border px-3 py-2 text-sm font-semibold transition-colors ${
                                active
                                  ? 'border-amber-400 bg-amber-950/55 text-white'
                                  : 'border-white/12 bg-[#230E62] text-slate-300 hover:border-white/30'
                              }`}
                            >
                              {hs.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 text-sm font-semibold text-slate-300">Warna Rambut</div>
                      <div className="flex flex-wrap gap-2">
                        {HAIR_COLORS.map((hc) => {
                          const active = profile.customization.hairColor === hc.id;
                          return (
                            <button
                              key={hc.id}
                              type="button"
                              onClick={() => updateCustom({ hairColor: hc.id }, 'Warna Rambut', hc.name)}
                              className={`flex min-h-[44px] items-center gap-2 border px-3 py-2 text-sm font-semibold transition-colors ${
                                active
                                  ? 'border-amber-400 bg-amber-950/55 text-white'
                                  : 'border-white/12 bg-[#230E62] text-slate-300 hover:border-white/30'
                              }`}
                            >
                              <span
                                className="h-3.5 w-3.5 border border-white/35"
                                style={{ backgroundColor: hc.id }}
                              />
                              <span>{hc.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TAB 2: LEMARI NUSANTARA (KOLEKSI PAKAIAN ADAT DAERAH) */}
            {activeTab === 'lemari' && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-sm">
                  <div className="flex items-center gap-2 font-bold text-amber-300">
                    <Shirt className="h-4 w-4" />
                    <span>Koleksi Lemari Nusantara</span>
                  </div>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {unlockedWardrobe.length}/{ALL_TRADITIONAL_ATTIRES.length} Terbuka
                  </span>
                </div>

                {/* Option to unequip traditional attire and return to school uniform */}
                <button
                  type="button"
                  onMouseEnter={() =>
                    setHoverFeed({
                      label: 'Seragam Sekolah',
                      text: 'Lepas pakaian adat dan kembali mengenakan seragam sekolah saat menjelajah.',
                      tone: 'sky',
                    })
                  }
                  onMouseLeave={() => setHoverFeed(null)}
                  onClick={() =>
                    updateCustom(
                      { traditionalAttire: 'none' },
                      'Seragam Sekolah',
                      'Pakaian adat dilepas. Karakter kembali memakai seragam sekolah.'
                    )
                  }
                  className={`flex min-h-[56px] w-full items-center justify-between gap-3 border px-4 py-3 text-left transition-colors ${
                    equippedAttire === 'none'
                      ? 'border-amber-400 bg-amber-950/50'
                      : 'border-white/12 bg-[#230E62] hover:border-amber-400/55'
                  }`}
                >
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      Lepas Pakaian Adat (Seragam Sekolah)
                    </div>
                    <div className="mt-0.5 text-sm text-slate-300">
                      Kembali memakai seragam {profile.tier} standar
                    </div>
                  </div>
                  {equippedAttire === 'none' ? (
                    <span className="kid-pill kid-pill-sun shrink-0 px-2.5 py-0.5 text-xs">
                      <Check className="h-4 w-4" /> Dipakai
                    </span>
                  ) : (
                    <span className="kid-pill kid-pill-green shrink-0 px-2.5 py-0.5 text-xs">Pakai</span>
                  )}
                </button>

                {/* Regional Traditional Attires */}
                <div className="grid grid-cols-2 gap-4 pt-2 xl:grid-cols-3">
                  {ALL_TRADITIONAL_ATTIRES.map((entry) => {
                    const isOwned = unlockedWardrobe.includes(entry.id);
                    const isEquipped = equippedAttire === entry.id;
                    const styleName = entry.variantNames[profile.customization.bodyStyle];
                    const styleParts = getAttirePartsForStyle(
                      entry.id,
                      profile.customization.bodyStyle
                    );
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onMouseEnter={() =>
                          setHoverFeed({
                            label: styleName,
                            text: isOwned
                              ? `${entry.shortDescription} (${styleParts.map((p) => p.name).join(', ')})`
                              : `Kunjungi Sanggar Busana di Stage ${entry.stageLevel} (${entry.province}) untuk membuka koleksi ini.`,
                            tone: isOwned ? 'gold' : 'neutral',
                          })
                        }
                        onMouseLeave={() => setHoverFeed(null)}
                        onClick={() => {
                          if (!isOwned) {
                            soundFx.click();
                            setEventFeed({
                              label: entry.collectionName,
                              text: `Belum terbuka. Kunjungi Sanggar Busana di Stage ${entry.stageLevel} (${entry.province}) bersama pemandu adat ya!`,
                              tone: 'neutral',
                            });
                            return;
                          }
                          soundFx.itemSparkle('gold');
                          fireItemVfx('item_gold');
                          setPreviewPose('celebrate');
                          window.setTimeout(() => setPreviewPose('idle'), 1600);
                          onUpdateProfile((prev) => ({
                            ...prev,
                            customization: {
                              ...prev.customization,
                              traditionalAttire: entry.id,
                            },
                          }));
                          setEventFeed({
                            label: styleName,
                            text: `Pakaian adat ${entry.province} dipakai! Coba tombol Jalan atau Lari untuk melihatnya bergerak.`,
                            tone: 'gold',
                          });
                        }}
                        className={`kid-card flex flex-col items-center gap-2 px-3 pb-3.5 pt-4 text-center ${
                          isOwned ? '' : 'kid-card-locked'
                        } ${isEquipped ? '!bg-[#5634C4] outline outline-4 outline-offset-2 outline-[#FFC93C]' : ''}`}
                      >
                        <span
                          className={`absolute left-2 top-2 grid h-7 min-w-7 place-items-center rounded-full px-1.5 font-display text-xs font-bold tabular-nums ${
                            isOwned ? 'bg-[#1A1240] text-white' : 'bg-white/20 text-white'
                          }`}
                        >
                          {entry.stageLevel}
                        </span>
                        <span
                          className={`kid-stamp h-14 w-14 text-3xl ${entry.stageLevel % 2 ? '-rotate-6' : 'rotate-6'}`}
                          style={{ background: KID_STAMP_COLORS[entry.stageLevel % KID_STAMP_COLORS.length] }}
                          aria-hidden="true"
                        >
                          👘
                        </span>
                        <span className="font-display text-sm font-bold leading-tight">
                          {isOwned ? styleName : entry.province}
                        </span>
                        {isEquipped ? (
                          <span className="kid-pill kid-pill-sun px-2.5 py-0.5 text-xs">
                            <Check className="h-3.5 w-3.5" /> Dipakai
                          </span>
                        ) : isOwned ? (
                          <span className="kid-pill kid-pill-green px-2.5 py-0.5 text-xs">Pakai</span>
                        ) : (
                          <span className="kid-pill kid-pill-ghost px-2.5 py-0.5 text-xs">
                            <Lock className="h-3.5 w-3.5" /> Stage {entry.stageLevel}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2B: BUKU RASA NUSANTARA (KOLEKSI KULINER DAERAH) */}
            {activeTab === 'buku_rasa' && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-sm">
                  <div className="flex items-center gap-2 font-bold text-amber-300">
                    <BookOpen className="h-4 w-4" />
                    <span>Koleksi Buku Rasa Nusantara</span>
                  </div>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {unlockedDishes.length}/{ALL_CULINARY_DISHES.length} Hidangan
                  </span>
                </div>

                <div className="grid grid-cols-2 items-start gap-4 pt-2 xl:grid-cols-3">
                  {ALL_CULINARY_DISHES.map((dish) => {
                    const isUnlockedDish = unlockedDishes.includes(dish.id);
                    return (
                      <div
                        key={dish.id}
                        onMouseEnter={() =>
                          setHoverFeed({
                            label: `${dish.name} (${dish.originRegion})`,
                            text: isUnlockedDish
                              ? dish.shortSummary
                              : `Kunjungi Warung ${dish.name} di Stage ${dish.stageLevel} (${dish.province}) bersama ${dish.chefName} untuk membuka hidangan ini.`,
                            tone: isUnlockedDish ? 'gold' : 'neutral',
                          })
                        }
                        onMouseLeave={() => setHoverFeed(null)}
                        className={`kid-card flex flex-col items-center gap-2 px-3 pb-3.5 pt-4 text-center ${
                          isUnlockedDish ? '' : 'kid-card-locked'
                        }`}
                      >
                        <span
                          className={`absolute left-2 top-2 z-10 grid h-7 min-w-7 place-items-center rounded-full px-1.5 font-display text-xs font-bold tabular-nums ${
                            isUnlockedDish ? 'bg-[#1A1240] text-white' : 'bg-white/20 text-white'
                          }`}
                        >
                          {dish.stageLevel}
                        </span>
                        {isUnlockedDish ? (
                          <DishIllustrationSvg
                            kind={dish.cardIllustrationKind}
                            className="h-20 w-28 rounded-xl border-[3px] border-[#1A1240] bg-[#1B120B]"
                          />
                        ) : (
                          <span className="kid-stamp h-14 w-14 rotate-6 bg-[#FFC93C] text-3xl" aria-hidden="true">
                            🍲
                          </span>
                        )}
                        <span className="font-display text-sm font-bold leading-tight">{dish.name}</span>
                        {isUnlockedDish ? (
                          <div className="flex flex-wrap justify-center gap-1.5">
                            <span className="kid-pill kid-pill-green px-2.5 py-0.5 text-xs">
                              <Check className="h-3.5 w-3.5" /> Tersimpan
                            </span>
                            <button
                              type="button"
                              aria-expanded={openDish === dish.id}
                              onClick={() => {
                                soundFx.click();
                                setOpenDish((cur) => (cur === dish.id ? null : dish.id));
                              }}
                              className={`kid-pill px-2.5 py-0.5 text-xs ${openDish === dish.id ? 'kid-pill-sun' : 'kid-pill-sky'}`}
                            >
                              {openDish === dish.id ? 'Tutup' : 'Info'}
                            </button>
                          </div>
                        ) : (
                          <span className="kid-pill kid-pill-ghost px-2.5 py-0.5 text-xs">
                            <Lock className="h-3.5 w-3.5" /> Stage {dish.stageLevel}
                          </span>
                        )}
                        {isUnlockedDish && openDish === dish.id && (
                          <div className="w-full space-y-2 rounded-xl bg-white/10 p-2.5 text-left text-sm font-semibold leading-relaxed text-white">
                            <p>{dish.culturalStory}</p>
                            <p>
                              💬 &ldquo;{dish.greetingPhrase}&rdquo; = {dish.greetingMeaning}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {dish.ingredients.map((ing) => (
                                <span
                                  key={ing.id}
                                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#1A1240] bg-white px-2 py-0.5 text-xs font-bold"
                                >
                                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ing.badgeColor }} />
                                  {ing.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: TOPI & AKSESORIS KEPALA */}
            {activeTab === 'topi' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {HEADGEAR_ITEMS.map((item) => {
                  const key = `headgear:${item.id}`;
                  const owned = isUnlocked(key, item.cost);
                  const equipped = profile.customization.headgear === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() =>
                        setHoverFeed({
                          label: item.name,
                          text: `${item.description}${item.bonusLabel ? ` (${item.bonusLabel})` : ''}`,
                          tone: 'sky',
                        })
                      }
                      onFocus={() =>
                        setHoverFeed({
                          label: item.name,
                          text: `${item.description}${item.bonusLabel ? ` (${item.bonusLabel})` : ''}`,
                          tone: 'sky',
                        })
                      }
                      onMouseLeave={() => setHoverFeed(null)}
                      onClick={() =>
                        handleSelectOrBuy<HeadgearId>('headgear', item.id, item.cost, item.name)
                      }
                      className={`flex min-h-[56px] flex-col justify-between border px-4 py-3 text-left transition-colors ${
                        equipped
                          ? 'border-amber-400 bg-amber-950/50'
                          : 'border-white/12 bg-[#230E62] hover:border-amber-400/55'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-white">{item.name}</span>
                        {equipped ? (
                          <span className="kid-pill kid-pill-sun shrink-0 px-2.5 py-0.5 text-xs">
                            <Check className="h-4 w-4" /> Dipakai
                          </span>
                        ) : owned ? (
                          <span className="kid-pill kid-pill-green shrink-0 px-2.5 py-0.5 text-xs">Punya ✓</span>
                        ) : (
                          <span className="kid-pill kid-pill-sun shrink-0 px-2.5 py-0.5 text-xs tabular-nums">
                            🪙 {item.cost}
                          </span>
                        )}
                      </div>
                      {item.bonusLabel && (
                        <div className="mt-2 flex items-center gap-1.5 font-mono text-sm font-bold text-sky-300">
                          <ShieldCheck className="h-4 w-4" />
                          <span>{item.bonusLabel}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 3: JUBAH & TAS */}
            {activeTab === 'punggung' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BACK_GEAR_ITEMS.map((item) => {
                  const key = `backGear:${item.id}`;
                  const owned = isUnlocked(key, item.cost);
                  const equipped = profile.customization.backGear === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() =>
                        setHoverFeed({ label: item.name, text: item.description, tone: 'gold' })
                      }
                      onFocus={() =>
                        setHoverFeed({ label: item.name, text: item.description, tone: 'gold' })
                      }
                      onMouseLeave={() => setHoverFeed(null)}
                      onClick={() =>
                        handleSelectOrBuy<BackGearId>('backGear', item.id, item.cost, item.name)
                      }
                      className={`flex min-h-[52px] items-center justify-between gap-2 border px-4 py-3 text-left transition-colors ${
                        equipped
                          ? 'border-amber-400 bg-amber-950/50'
                          : 'border-white/12 bg-[#230E62] hover:border-amber-400/55'
                      }`}
                    >
                      <span className="font-display text-sm font-bold text-white">{item.name}</span>
                      {equipped ? (
                        <span className="kid-pill kid-pill-sun shrink-0 px-2.5 py-0.5 text-xs">
                          <Check className="h-4 w-4" /> Dipakai
                        </span>
                      ) : owned ? (
                        <span className="kid-pill kid-pill-green shrink-0 px-2.5 py-0.5 text-xs">Punya ✓</span>
                      ) : (
                        <span className="kid-pill kid-pill-sun shrink-0 px-2.5 py-0.5 text-xs tabular-nums">
                          🪙 {item.cost}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 4: SENJATA ILMU */}
            {activeTab === 'senjata' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {WEAPON_ITEMS.map((item) => {
                  const key = `weapon:${item.id}`;
                  const owned = isUnlocked(key, item.cost);
                  const equipped = profile.customization.weapon === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() =>
                        setHoverFeed({
                          label: item.name,
                          text: `${item.description}${item.bonusLabel ? ` (${item.bonusLabel})` : ''}`,
                          tone: 'gold',
                        })
                      }
                      onFocus={() =>
                        setHoverFeed({
                          label: item.name,
                          text: `${item.description}${item.bonusLabel ? ` (${item.bonusLabel})` : ''}`,
                          tone: 'gold',
                        })
                      }
                      onMouseLeave={() => setHoverFeed(null)}
                      onClick={() =>
                        handleSelectOrBuy<WeaponId>('weapon', item.id, item.cost, item.name)
                      }
                      className={`flex min-h-[56px] flex-col justify-between border px-4 py-3 text-left transition-colors ${
                        equipped
                          ? 'border-amber-400 bg-amber-950/50'
                          : 'border-white/12 bg-[#230E62] hover:border-amber-400/55'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-white">{item.name}</span>
                        {equipped ? (
                          <span className="kid-pill kid-pill-sun shrink-0 px-2.5 py-0.5 text-xs">
                            <Check className="h-4 w-4" /> Dipakai
                          </span>
                        ) : owned ? (
                          <span className="kid-pill kid-pill-green shrink-0 px-2.5 py-0.5 text-xs">Punya ✓</span>
                        ) : (
                          <span className="kid-pill kid-pill-sun shrink-0 px-2.5 py-0.5 text-xs tabular-nums">
                            🪙 {item.cost}
                          </span>
                        )}
                      </div>
                      {item.bonusLabel && (
                        <div className="mt-2 flex items-center gap-1.5 font-mono text-sm font-bold text-amber-300">
                          <Swords className="h-4 w-4" />
                          <span>{item.bonusLabel}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fixed Bottom Console Info Feed Bar — Reveals Full Item Descriptions on Hover/Focus/Action */}
      <ConsoleInfoFeed
        position="fixed"
        label={activeFeed?.label}
        message={activeFeed?.text ?? null}
        tone={activeFeed?.tone ?? 'neutral'}
        hints={[{ key: 'Klik', label: 'Beli / Pasang' }]}
      />
    </div>
  );
};
