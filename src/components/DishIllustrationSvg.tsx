import React from 'react';
import type { DishCardSvgKind } from '../data/culinaryBook';

export type CookingIllustrationKind =
  | 'ulekan'
  | 'tumis'
  | 'rebus_mi'
  | 'sajikan'
  | DishCardSvgKind;

interface DishIllustrationSvgProps {
  kind: CookingIllustrationKind;
  className?: string;
}

/**
 * Procedural SVG illustrations for cooking steps and Buku Rasa Nusantara recipe cards
 * across Stage 1 (Mie Aceh), Stage 2 (Arsik Ikan Mas), Stage 3 (Rendang), and Stage 4 (Pempek).
 * Zero external image URLs -> instant render, zero 404s, crisp on mobile & desktop.
 */
export const DishIllustrationSvg: React.FC<DishIllustrationSvgProps> = ({
  kind,
  className = 'h-16 w-24',
}) => {
  if (kind === 'ulekan') {
    return (
      <svg viewBox="0 0 120 80" className={className} role="img" aria-label="Ilustrasi menghaluskan bumbu rempah">
        <rect width="120" height="80" rx="10" fill="#2A1910" />
        <ellipse cx="60" cy="56" rx="40" ry="15" fill="#57534E" />
        <ellipse cx="60" cy="52" rx="34" ry="11" fill="#78716C" />
        <ellipse cx="60" cy="53" rx="28" ry="8" fill="#EA580C" />
        <circle cx="48" cy="52" r="5" fill="#DC2626" />
        <circle cx="62" cy="54" r="4.5" fill="#FACC15" />
        <circle cx="74" cy="51" r="4" fill="#F97316" />
        <path d="M74 18 L92 26 L70 54 L58 48 Z" fill="#A8A29E" stroke="#44403C" strokeWidth="2" />
        <path d="M32 30 Q36 22 44 24" fill="none" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M26 39 Q31 34 37 36" fill="none" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'tumis') {
    return (
      <svg viewBox="0 0 120 80" className={className} role="img" aria-label="Ilustrasi memasak di wajan panas">
        <rect width="120" height="80" rx="10" fill="#2B1410" />
        <path d="M46 72 Q52 58 58 68 Q62 55 68 68 Q73 60 76 72 Z" fill="#F97316" />
        <path d="M52 72 Q58 62 63 70 Q67 62 71 72 Z" fill="#FDE047" />
        <path d="M20 44 Q60 74 100 44 Z" fill="#1F2937" stroke="#4B5563" strokeWidth="2" />
        <ellipse cx="60" cy="44" rx="38" ry="10" fill="#B91C1C" />
        <rect x="42" y="40" width="11" height="7" rx="2" fill="#7C2D12" />
        <rect x="57" y="42" width="12" height="7" rx="2" fill="#7C2D12" />
        <rect x="72" y="39" width="10" height="7" rx="2" fill="#7C2D12" />
        <path d="M42 28 Q38 20 44 13" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M60 26 Q56 17 62 10" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M78 28 Q74 20 80 13" fill="none" stroke="#FDBA74" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'rebus_mi') {
    return (
      <svg viewBox="0 0 120 80" className={className} role="img" aria-label="Ilustrasi memasak hingga bumbu meresap">
        <rect width="120" height="80" rx="10" fill="#23160E" />
        <path d="M18 46 Q60 76 102 46 Z" fill="#1F2937" stroke="#4B5563" strokeWidth="2" />
        <ellipse cx="60" cy="45" rx="40" ry="11" fill="#C2410C" />
        <path d="M32 45 Q44 37 56 46 Q68 38 86 45" fill="none" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M36 50 Q50 42 64 50 Q76 44 84 49" fill="none" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="48" cy="42" rx="6" ry="3" fill="#4ADE80" />
        <ellipse cx="73" cy="43" rx="6" ry="3" fill="#4ADE80" />
        <circle cx="42" cy="30" r="3.5" fill="none" stroke="#FEF08A" strokeWidth="2" />
        <circle cx="62" cy="24" r="4.5" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="79" cy="29" r="3" fill="none" stroke="#FDBA74" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'arsik_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Arsik Ikan Mas khas Batak berbumbu kuning andaliman">
        <defs>
          <linearGradient id="arsikBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B2508" />
            <stop offset="100%" stopColor="#1A171C" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#arsikBg)" />
        {/* Woven Ulos accent mat */}
        <rect x="14" y="68" width="132" height="22" rx="8" fill="#7F1D1D" opacity="0.6" />
        <line x1="18" y1="74" x2="142" y2="74" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="6 4" />
        {/* Oval serving platter */}
        <ellipse cx="80" cy="64" rx="58" ry="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="80" cy="63" rx="50" ry="17" fill="#EAB308" />
        {/* Green long beans & lemongrass stalks */}
        <path d="M36 66 Q68 56 118 68" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M44 71 Q80 61 114 72" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        {/* Whole golden Arsik Carp (Ikan Mas) */}
        <path d="M44 60 Q74 41 112 58 Q78 74 44 60 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        <polygon points="108,58 124,49 122,68" fill="#D97706" stroke="#92400E" strokeWidth="1.5" />
        {/* Decorative bumbu & torch ginger petals */}
        <circle cx="56" cy="57" r="2.2" fill="#1C1917" />
        <path d="M66 53 Q74 58 66 64" fill="none" stroke="#B45309" strokeWidth="1.8" />
        <path d="M78 52 Q86 58 78 64" fill="none" stroke="#B45309" strokeWidth="1.8" />
        <path d="M90 53 Q97 58 90 63" fill="none" stroke="#B45309" strokeWidth="1.8" />
        <circle cx="54" cy="69" r="4" fill="#EC4899" />
        <circle cx="98" cy="70" r="3.5" fill="#16A34A" />
        {/* Warm steam */}
        <path d="M62 34 Q58 24 64 14" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M84 31 Q80 20 86 10" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'rendang_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Rendang Minangkabau cokelat tua kaya rempah">
        <defs>
          <linearGradient id="rendangBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#321409" />
            <stop offset="100%" stopColor="#141118" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#rendangBg)" />
        {/* Gold Songket Minang mat */}
        <ellipse cx="80" cy="71" rx="64" ry="21" fill="#78350F" opacity="0.55" />
        {/* Ceramic dish */}
        <ellipse cx="80" cy="64" rx="56" ry="21" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
        <ellipse cx="80" cy="63" rx="46" ry="15" fill="#78350F" />
        {/* Rich dark-brown cokelat tua Rendang beef chunks */}
        <rect x="44" y="52" width="24" height="15" rx="6" fill="#451A03" stroke="#92400E" strokeWidth="1.4" />
        <rect x="70" y="48" width="28" height="17" rx="6" fill="#3B1606" stroke="#92400E" strokeWidth="1.4" />
        <rect x="94" y="55" width="22" height="14" rx="5" fill="#451A03" stroke="#92400E" strokeWidth="1.4" />
        <rect x="58" y="61" width="26" height="14" rx="6" fill="#2D1004" stroke="#B45309" strokeWidth="1.4" />
        {/* Roasted spiced coconut flakes (dedak rendang) & lime leaf */}
        <circle cx="52" cy="60" r="2" fill="#D97706" />
        <circle cx="82" cy="56" r="2.2" fill="#B45309" />
        <circle cx="102" cy="62" r="2" fill="#D97706" />
        <ellipse cx="112" cy="51" rx="8" ry="4" transform="rotate(-24 112 51)" fill="#16A34A" />
        {/* Steam */}
        <path d="M64 35 Q60 24 66 14" fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        <path d="M84 31 Q80 20 86 10" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'pempek_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Pempek Palembang dengan kuah cuko dan mentimun segar">
        <defs>
          <linearGradient id="pempekBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B0D14" />
            <stop offset="100%" stopColor="#161422" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#pempekBg)" />
        {/* Plate of golden fried Pempek */}
        <ellipse cx="68" cy="66" rx="48" ry="19" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        {/* Pempek Kapal Selam */}
        <path d="M36 63 Q56 43 76 62 Q56 75 36 63 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="56" cy="59" rx="7" ry="4" fill="#F59E0B" />
        {/* Pempek Lenjer slices */}
        <ellipse cx="86" cy="58" rx="14" ry="7" transform="rotate(-15 86 58)" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
        <ellipse cx="82" cy="69" rx="13" ry="6.5" transform="rotate(10 82 69)" fill="#FDE68A" stroke="#D97706" strokeWidth="1.8" />
        {/* Fresh cucumber cubes */}
        <rect x="44" y="68" width="7" height="7" rx="1.5" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
        <rect x="54" y="70" width="7" height="7" rx="1.5" fill="#86EFAC" stroke="#15803D" strokeWidth="1" />
        <rect x="64" y="67" width="6" height="6" rx="1.5" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
        {/* Small bowl of dark sweet-tangy Cuko Palembang */}
        <ellipse cx="128" cy="66" rx="20" ry="11" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.6" />
        <ellipse cx="128" cy="64" rx="16" ry="8" fill="#3B1606" />
        <ellipse cx="124" cy="62" rx="5" ry="2" fill="#78350F" opacity="0.7" />
        {/* Steam */}
        <path d="M56 36 Q52 25 58 15" fill="none" stroke="#FEF9C3" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M80 34 Q76 23 82 13" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'kerak_telor_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Kerak Telor khas Betawi dengan serundeng dan bawang goreng">
        <defs>
          <linearGradient id="kerakBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B1F09" />
            <stop offset="100%" stopColor="#1B1218" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#kerakBg)" />
        {/* Ember glow under pan */}
        <ellipse cx="80" cy="82" rx="44" ry="8" fill="#DC2626" opacity="0.45" />
        <ellipse cx="80" cy="81" rx="28" ry="5" fill="#F97316" opacity="0.65" />
        {/* Banana leaf lined serving plate */}
        <ellipse cx="80" cy="64" rx="58" ry="21" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="80" cy="63" rx="50" ry="17" fill="#15803D" />
        {/* Golden toasted Kerak Telor omelette crust */}
        <ellipse cx="80" cy="61" rx="44" ry="14" fill="#F59E0B" stroke="#92400E" strokeWidth="2.2" />
        <ellipse cx="80" cy="60" rx="35" ry="10" fill="#FBBF24" />
        {/* Toasted coconut serundeng, ebi & crispy shallots */}
        <circle cx="56" cy="59" r="3" fill="#B45309" />
        <circle cx="70" cy="56" r="3.4" fill="#92400E" />
        <circle cx="86" cy="62" r="3.2" fill="#B45309" />
        <circle cx="101" cy="58" r="2.8" fill="#78350F" />
        <circle cx="78" cy="65" r="2.6" fill="#EA580C" />
        <circle cx="64" cy="64" r="2.4" fill="#FDE047" />
        <circle cx="94" cy="55" r="2.5" fill="#EA580C" />
        {/* Steam */}
        <path d="M62 36 Q58 24 64 14" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M84 32 Q80 20 86 10" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'nasi_timbel_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Nasi Timbel khas Sunda berbungkus daun pisang dengan lauk dan lalapan segar">
        <defs>
          <linearGradient id="timbelBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#12301C" />
            <stop offset="100%" stopColor="#14181E" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#timbelBg)" />
        {/* Woven bamboo platter (tampah/piring anyaman) */}
        <ellipse cx="80" cy="66" rx="60" ry="22" fill="#B45309" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="80" cy="65" rx="52" ry="18" fill="#166534" />
        {/* Banana-leaf wrapped rice roll (Nasi Timbel) */}
        <rect x="34" y="50" width="44" height="22" rx="10" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
        <ellipse cx="38" cy="61" rx="5" ry="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="46" y1="51" x2="46" y2="71" stroke="#15803D" strokeWidth="1.5" />
        <line x1="62" y1="51" x2="62" y2="71" stroke="#15803D" strokeWidth="1.5" />
        {/* Golden fried chicken / tahu tempe */}
        <ellipse cx="98" cy="58" rx="16" ry="9" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
        <rect x="84" y="66" width="14" height="9" rx="2.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" />
        {/* Fresh lalapan & sambal dish */}
        <circle cx="114" cy="68" r="8" fill="#4ADE80" stroke="#15803D" strokeWidth="1.4" />
        <circle cx="122" cy="62" r="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.2" />
        {/* Steam */}
        <path d="M52 36 Q48 25 54 15" fill="none" stroke="#DCFCE7" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M74 33 Q70 22 76 12" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'gudeg_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Gudeg Yogyakarta dengan nangka muda manis, krecek, dan telur pindang">
        <defs>
          <linearGradient id="gudegBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B1A0D" />
            <stop offset="100%" stopColor="#1B1316" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#gudegBg)" />
        {/* Batik mat accent */}
        <rect x="14" y="70" width="132" height="20" rx="8" fill="#78350F" opacity="0.5" />
        {/* Clay-pot/banana-leaf plate */}
        <ellipse cx="80" cy="64" rx="58" ry="22" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="80" cy="63" rx="50" ry="17" fill="#166534" />
        {/* Warm rice scoop */}
        <ellipse cx="52" cy="62" rx="18" ry="11" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
        {/* Sweet reddish-brown young jackfruit Gudeg */}
        <ellipse cx="88" cy="58" rx="22" ry="11" fill="#9A3412" stroke="#7C2D12" strokeWidth="1.6" />
        <path d="M74 56 Q86 51 102 57" fill="none" stroke="#C2410C" strokeWidth="3" strokeLinecap="round" />
        {/* Telur pindang & creamy areh sauce */}
        <ellipse cx="114" cy="65" rx="11" ry="8" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
        <ellipse cx="112" cy="63" rx="5" ry="3.5" fill="#FEF08A" />
        <ellipse cx="78" cy="69" rx="14" ry="5.5" fill="#FEF9C3" opacity="0.9" />
        {/* Krecek orange accent */}
        <circle cx="96" cy="70" r="4.5" fill="#EA580C" />
        <circle cx="104" cy="71" r="4" fill="#DC2626" />
        {/* Steam */}
        <path d="M68 35 Q64 24 70 14" fill="none" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M90 32 Q86 21 92 11" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'rawon_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Rawon Jawa Timur berkuah hitam kluwek dengan daging sapi, tauge pendek, dan telur asin">
        <defs>
          <linearGradient id="rawonBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1F1715" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#rawonBg)" />
        {/* Ceramic bowl of dark black Rawon broth */}
        <path d="M26 56 Q80 96 134 56 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="80" cy="56" rx="54" ry="18" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
        {/* Deep black Kluwek broth */}
        <ellipse cx="80" cy="56" rx="46" ry="14" fill="#18120F" />
        <ellipse cx="74" cy="53" rx="18" ry="4.5" fill="#3B251B" opacity="0.55" />
        {/* Tender beef cubes */}
        <rect x="48" y="50" width="15" height="9" rx="3" fill="#57311E" stroke="#92400E" strokeWidth="1.2" />
        <rect x="76" y="48" width="16" height="10" rx="3" fill="#4A2716" stroke="#92400E" strokeWidth="1.2" />
        <rect x="64" y="57" width="14" height="8" rx="3" fill="#57311E" stroke="#92400E" strokeWidth="1.2" />
        {/* Short bean sprouts (tauge pendek) & green onion */}
        <path d="M94 54 Q100 50 106 55" fill="none" stroke="#FEF9C3" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M96 59 Q103 55 109 60" fill="none" stroke="#FEF08A" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="62" cy="51" r="2.2" fill="#4ADE80" />
        <circle cx="91" cy="60" r="2.2" fill="#4ADE80" />
        {/* Side halved salted egg (telur asin) */}
        <ellipse cx="132" cy="74" rx="13" ry="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <circle cx="132" cy="74" r="5" fill="#F97316" />
        {/* Steam */}
        <path d="M62 32 Q58 21 64 11" fill="none" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M84 29 Q80 18 86 8" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'sate_lilit_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Sate Lilit Bali berbumbu base genep pada batang serai">
        <defs>
          <linearGradient id="sateLilitBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B1F0A" />
            <stop offset="100%" stopColor="#1B1316" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#sateLilitBg)" />
        {/* Warm banana-leaf serving plate */}
        <ellipse cx="80" cy="66" rx="60" ry="22" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="80" cy="65" rx="52" ry="17" fill="#166534" />
        {/* 3 Sate Lilit skewers on lemongrass stalks */}
        {[0, 1, 2].map((i) => {
          const y = 52 + i * 11;
          return (
            <g key={i}>
              <line x1="34" y1={y + 4} x2="128" y2={y - 3} stroke="#BEF264" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="76" cy={y} rx="27" ry="6.2" transform={`rotate(-4 76 ${y})`} fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
              <line x1="58" y1={y - 3} x2="63" y2={y + 3} stroke="#78350F" strokeWidth="1.5" />
              <line x1="72" y1={y - 4} x2="77" y2={y + 3} stroke="#78350F" strokeWidth="1.5" />
              <line x1="86" y1={y - 4} x2="91" y2={y + 2} stroke="#78350F" strokeWidth="1.5" />
            </g>
          );
        })}
        {/* Lime & sambal matah garnish */}
        <circle cx="116" cy="70" r="6" fill="#84CC16" stroke="#365314" strokeWidth="1.4" />
        <circle cx="44" cy="72" r="4.5" fill="#F97316" />
        {/* Steam */}
        <path d="M64 34 Q60 23 66 13" fill="none" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M88 31 Q84 20 90 10" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'plecing_kangkung_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Plecing Kangkung Lombok hijau segar dengan sambal tomat, kacang goreng, dan jeruk limau">
        <defs>
          <linearGradient id="plecingBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10301E" />
            <stop offset="100%" stopColor="#141820" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#plecingBg)" />
        {/* Plate */}
        <ellipse cx="80" cy="65" rx="58" ry="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        {/* Fresh crisp Lombok water spinach (kangkung) */}
        <path d="M36 66 Q66 46 118 65" fill="none" stroke="#15803D" strokeWidth="7" strokeLinecap="round" />
        <path d="M44 72 Q82 54 116 70" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="52" cy="56" rx="11" ry="5" transform="rotate(-18 52 56)" fill="#4ADE80" />
        <ellipse cx="104" cy="57" rx="11" ry="5" transform="rotate(16 104 57)" fill="#22C55E" />
        {/* Bright red fresh tomato-chili plecing sambal */}
        <ellipse cx="80" cy="62" rx="22" ry="10" fill="#DC2626" stroke="#991B1B" strokeWidth="1.4" />
        <ellipse cx="77" cy="60" rx="11" ry="4.5" fill="#F97316" opacity="0.7" />
        {/* Roasted peanuts & bean sprouts */}
        <circle cx="66" cy="59" r="3" fill="#D97706" />
        <circle cx="82" cy="56" r="3.2" fill="#B45309" />
        <circle cx="92" cy="63" r="3" fill="#D97706" />
        <circle cx="74" cy="66" r="2.8" fill="#FDE68A" />
        {/* Kaffir lime (jeruk limau) */}
        <circle cx="118" cy="68" r="7" fill="#65A30D" stroke="#365314" strokeWidth="1.5" />
        <circle cx="118" cy="68" r="4" fill="#BEF264" />
        {/* Fresh aroma arcs */}
        <path d="M64 34 Q60 24 66 15" fill="none" stroke="#BBF7D0" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        <path d="M88 31 Q84 21 90 12" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'jagung_bose_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Jagung Bose khas NTT dengan jagung lembut, kacang merah, labu kuning, dan santan gurih">
        <defs>
          <linearGradient id="jagungBoseBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B210B" />
            <stop offset="100%" stopColor="#1C1414" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#jagungBoseBg)" />
        {/* Woven NTT ikat coaster */}
        <rect x="16" y="72" width="128" height="18" rx="6" fill="#9A3412" opacity="0.55" />
        <line x1="22" y1="78" x2="138" y2="78" stroke="#FDE68A" strokeWidth="1.6" strokeDasharray="6 4" />
        {/* Warm bowl of creamy Jagung Bose */}
        <path d="M28 56 Q80 94 132 56 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="80" cy="56" rx="52" ry="17" fill="#FEF9C3" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="80" cy="56" rx="45" ry="13" fill="#FDE68A" />
        {/* Soft pounded corn kernels, red kidney beans & yellow pumpkin */}
        <circle cx="54" cy="54" r="4.2" fill="#FACC15" stroke="#CA8A04" strokeWidth="1" />
        <circle cx="70" cy="51" r="4.2" fill="#FDE047" stroke="#CA8A04" strokeWidth="1" />
        <circle cx="88" cy="53" r="4.2" fill="#FACC15" stroke="#CA8A04" strokeWidth="1" />
        <circle cx="102" cy="56" r="4" fill="#FDE047" stroke="#CA8A04" strokeWidth="1" />
        <ellipse cx="64" cy="59" rx="5.5" ry="3.5" transform="rotate(-15 64 59)" fill="#991B1B" />
        <ellipse cx="82" cy="60" rx="5.5" ry="3.5" transform="rotate(12 82 60)" fill="#B91C1C" />
        <ellipse cx="96" cy="52" rx="5" ry="3.2" transform="rotate(-10 96 52)" fill="#991B1B" />
        <rect x="73" y="54" width="9" height="7" rx="2" fill="#F97316" />
        <circle cx="78" cy="50" r="2.2" fill="#22C55E" />
        <circle cx="90" cy="58" r="2.2" fill="#22C55E" />
        {/* Steam */}
        <path d="M62 32 Q58 21 64 11" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M84 29 Q80 18 86 8" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'bubur_pedas_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Bubur Pedas khas Kalimantan Barat dengan sayuran segar, daun kesum, kacang tanah goreng, dan teri">
        <defs>
          <linearGradient id="buburPedasBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#261C12" />
            <stop offset="100%" stopColor="#132219" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#buburPedasBg)" />
        {/* Woven Dayak mat */}
        <rect x="16" y="72" width="128" height="18" rx="6" fill="#7C2D12" opacity="0.55" />
        <line x1="22" y1="78" x2="138" y2="78" stroke="#FACC15" strokeWidth="1.6" strokeDasharray="5 4" />
        {/* Bowl of warm Bubur Pedas */}
        <path d="M28 56 Q80 94 132 56 Z" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2" />
        <ellipse cx="80" cy="56" rx="52" ry="17" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
        <ellipse cx="80" cy="56" rx="45" ry="13" fill="#92400E" />
        {/* Green vegetables, daun kesum, corn & crunchy peanuts/anchovies */}
        <path d="M46 56 Q56 48 66 56" fill="none" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
        <path d="M74 52 Q86 45 98 53" fill="none" stroke="#15803D" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M92 58 Q104 51 114 58" fill="none" stroke="#4ADE80" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="62" cy="59" r="3.4" fill="#FACC15" />
        <circle cx="80" cy="58" r="3.6" fill="#D97706" />
        <circle cx="88" cy="55" r="3.2" fill="#F59E0B" />
        <circle cx="72" cy="54" r="3" fill="#FDE68A" />
        <ellipse cx="102" cy="55" rx="5" ry="2.2" fill="#E2E8F0" />
        {/* Lime wedge */}
        <path d="M116 49 A8 8 0 0 1 124 58 L116 58 Z" fill="#84CC16" stroke="#365314" strokeWidth="1.2" />
        {/* Steam */}
        <path d="M64 33 Q60 22 66 12" fill="none" stroke="#DCFCE7" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        <path d="M88 30 Q84 19 90 10" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'soto_banjar_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Soto Banjar hangat dengan ayam suwir, ketupat, perkedel kentang, telur rebus, dan jeruk nipis">
        <defs>
          <linearGradient id="sotoBanjarBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#2B1E10" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#sotoBanjarBg)" />
        {/* Golden Banjar table mat */}
        <rect x="18" y="72" width="124" height="18" rx="6" fill="#CA8A04" opacity="0.45" />
        {/* Bowl */}
        <path d="M26 56 Q80 94 134 56 Z" fill="#FEFCE8" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="80" cy="56" rx="54" ry="17" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
        {/* Golden aromatic spiced broth */}
        <ellipse cx="80" cy="56" rx="46" ry="13" fill="#FDE047" opacity="0.85" />
        {/* Ketupat cubes */}
        <rect x="46" y="51" width="12" height="9" rx="2.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
        <rect x="54" y="57" width="11" height="8" rx="2.5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.2" />
        {/* Shredded chicken & glass noodles */}
        <path d="M68 53 Q78 48 90 54" fill="none" stroke="#FEF9C3" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M72 59 Q84 55 96 60" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
        {/* Perkedel & boiled egg half */}
        <ellipse cx="104" cy="55" rx="9" ry="6" fill="#B45309" stroke="#78350F" strokeWidth="1.2" />
        <ellipse cx="84" cy="52" rx="7.5" ry="5.2" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        <circle cx="84" cy="52" r="3.4" fill="#F59E0B" />
        {/* Lime wedge */}
        <path d="M116 58 A8 8 0 0 1 124 66 L116 66 Z" fill="#84CC16" stroke="#365314" strokeWidth="1.2" />
        {/* Steam */}
        <path d="M62 32 Q58 21 64 11" fill="none" stroke="#FEF08A" strokeWidth="2.3" strokeLinecap="round" opacity="0.85" />
        <path d="M84 29 Q80 18 86 8" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'nasi_bekepor_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Nasi Bekepor khas Kutai dengan nasi hangat, daun kemangi, ikan asin gabus, dan Sambal Raja">
        <defs>
          <linearGradient id="bekeporBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B2418" />
            <stop offset="100%" stopColor="#2A1D12" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#bekeporBg)" />
        {/* Banana leaf liner on plate */}
        <ellipse cx="80" cy="64" rx="58" ry="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="80" cy="64" rx="49" ry="17" fill="#15803D" />
        {/* Mound of fragrant Nasi Bekepor mixed with kemangi & salted fish */}
        <ellipse cx="72" cy="61" rx="28" ry="15" fill="#FEFCE8" stroke="#EAB308" strokeWidth="1.4" />
        <circle cx="62" cy="57" r="3.2" fill="#22C55E" />
        <circle cx="76" cy="55" r="3.4" fill="#16A34A" />
        <circle cx="84" cy="62" r="3" fill="#22C55E" />
        <rect x="66" y="61" width="9" height="4.5" rx="2" fill="#B45309" />
        <rect x="74" y="57" width="8" height="4" rx="2" fill="#92400E" />
        {/* Sambal Raja side dish with quail egg & yardlong bean */}
        <ellipse cx="110" cy="65" rx="14" ry="9" fill="#DC2626" stroke="#991B1B" strokeWidth="1.3" />
        <circle cx="107" cy="63" r="4.2" fill="#FFFFFF" />
        <circle cx="107" cy="63" r="2" fill="#F59E0B" />
        <rect x="112" y="65" width="7" height="3.2" rx="1.5" fill="#4ADE80" />
        {/* Steam */}
        <path d="M62 34 Q58 23 64 13" fill="none" stroke="#DCFCE7" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        <path d="M80 31 Q76 20 82 10" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'coto_makassar_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Coto Makassar berkuah kacang sangrai kental dengan daging sapi, ketupat buras, dan jeruk nipis">
        <defs>
          <linearGradient id="cotoBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B1626" />
            <stop offset="100%" stopColor="#2E1A10" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#cotoBg)" />
        {/* Coastal woven mat */}
        <rect x="18" y="72" width="124" height="18" rx="6" fill="#0284C7" opacity="0.35" />
        {/* Buras / Ketupat plate on left */}
        <rect x="20" y="54" width="24" height="15" rx="4" fill="#FDE68A" stroke="#15803D" strokeWidth="1.5" />
        <line x1="25" y1="56" x2="39" y2="56" stroke="#15803D" strokeWidth="1.3" />
        {/* Bowl of rich Coto Makassar */}
        <path d="M44 55 Q92 92 140 55 Z" fill="#F8FAFC" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="92" cy="55" rx="48" ry="15" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
        {/* Thick spiced peanut-broth */}
        <ellipse cx="92" cy="55" rx="41" ry="11.5" fill="#78350F" />
        <rect x="70" y="51" width="11" height="7" rx="2.5" fill="#451A03" />
        <rect x="86" y="49" width="12" height="7" rx="2.5" fill="#5C2D16" />
        <rect x="98" y="54" width="10" height="6" rx="2.5" fill="#451A03" />
        {/* Fried shallots & green scallions */}
        <circle cx="80" cy="57" r="2.2" fill="#FBBF24" />
        <circle cx="94" cy="57" r="2.2" fill="#4ADE80" />
        <circle cx="108" cy="52" r="2.2" fill="#22C55E" />
        {/* Lime wedge */}
        <path d="M120 49 A7 7 0 0 1 127 57 L120 57 Z" fill="#84CC16" stroke="#365314" strokeWidth="1.2" />
        {/* Steam */}
        <path d="M78 33 Q74 22 80 12" fill="none" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        <path d="M98 30 Q94 19 100 9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'papiong_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Pa'piong khas Toraja di dalam ruas bambu bersama daun miana dan rempah">
        <defs>
          <linearGradient id="papiongBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#16221D" />
            <stop offset="100%" stopColor="#261914" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#papiongBg)" />
        {/* Warm embers below */}
        <ellipse cx="80" cy="78" rx="46" ry="8" fill="#7C2D12" />
        <circle cx="62" cy="77" r="4" fill="#F97316" />
        <circle cx="80" cy="79" r="5" fill="#FB923C" />
        <circle cx="98" cy="77" r="4" fill="#EF4444" />
        {/* Banana leaf serving platter */}
        <ellipse cx="80" cy="64" rx="54" ry="16" fill="#15803D" stroke="#4ADE80" strokeWidth="1.4" />
        {/* Green bamboo cooking cylinder (ruas bambu) */}
        <rect x="34" y="42" width="70" height="22" rx="6" fill="#22C55E" stroke="#14532D" strokeWidth="1.8" />
        <line x1="56" y1="42" x2="56" y2="64" stroke="#14532D" strokeWidth="2" />
        {/* Delicious spiced meat & purple miana herbs spilling onto banana leaf */}
        <ellipse cx="108" cy="56" rx="18" ry="11" fill="#F59E0B" stroke="#92400E" strokeWidth="1.3" />
        <circle cx="104" cy="54" r="4" fill="#7E22CE" />
        <circle cx="114" cy="57" r="4" fill="#9333EA" />
        <circle cx="109" cy="60" r="3.5" fill="#FDE047" />
        {/* Steam */}
        <path d="M68 32 Q64 21 70 11" fill="none" stroke="#DCFCE7" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        <path d="M104 34 Q100 23 106 13" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'tinutuan_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Tinutuan Bubur Manado kuning cerah dengan jagung manis, bayam, kemangi, dan ikan cakalang">
        <defs>
          <linearGradient id="tinutuanBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E2235" />
            <stop offset="100%" stopColor="#162A1B" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#tinutuanBg)" />
        {/* Bentenan mat */}
        <rect x="18" y="72" width="124" height="18" rx="6" fill="#0EA5E9" opacity="0.32" />
        {/* Warm bowl */}
        <path d="M26 56 Q80 94 134 56 Z" fill="#F8FAFC" stroke="#F59E0B" strokeWidth="2" />
        <ellipse cx="80" cy="56" rx="54" ry="17" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
        {/* Bright golden pumpkin porridge */}
        <ellipse cx="80" cy="56" rx="46" ry="13" fill="#F59E0B" />
        {/* Spinach, kangkung & kemangi leaves */}
        <path d="M48 56 Q58 49 68 56" fill="none" stroke="#15803D" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M84 52 Q96 46 108 54" fill="none" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
        {/* Sweet corn kernels */}
        <circle cx="64" cy="59" r="3" fill="#FEF08A" />
        <circle cx="72" cy="55" r="3" fill="#FDE047" />
        <circle cx="78" cy="60" r="3" fill="#FEF08A" />
        {/* Cakalang fish side */}
        <ellipse cx="104" cy="58" rx="12" ry="6" fill="#B45309" stroke="#78350F" strokeWidth="1.2" />
        {/* Steam */}
        <path d="M64 33 Q60 22 66 12" fill="none" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        <path d="M88 30 Q84 19 90 10" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'papeda_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Papeda bening kenyal dan Ikan Kuah Kuning Maluku dengan dua garpu penggulung">
        <defs>
          <linearGradient id="papedaBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E1B2E" />
            <stop offset="100%" stopColor="#2B1810" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#papedaBg)" />
        {/* Wooden bowl of clear glossy Papeda */}
        <path d="M22 54 Q60 92 98 54 Z" fill="#78350F" stroke="#D97706" strokeWidth="1.6" />
        <ellipse cx="60" cy="54" rx="38" ry="13" fill="#F1F5F9" opacity="0.88" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M36 53 Q60 47 84 53 Q60 61 36 53 Z" fill="#FFFFFF" opacity="0.7" />
        {/* Two gata-gata rolling utensils */}
        <line x1="40" y1="22" x2="54" y2="54" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="78" y1="22" x2="62" y2="54" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Side bowl of bright Ikan Kuah Kuning */}
        <path d="M96 58 Q122 86 148 58 Z" fill="#F8FAFC" stroke="#FACC15" strokeWidth="1.5" />
        <ellipse cx="122" cy="58" rx="26" ry="9" fill="#FACC15" />
        <ellipse cx="122" cy="58" rx="12" ry="5" fill="#475569" />
        <circle cx="110" cy="56" r="3" fill="#16A34A" />
        <path d="M120 34 Q116 23 122 14" fill="none" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'ikan_bakar_raja_ampat_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Ikan Bakar Pesisir Raja Ampat dengan Sagu Bakar dan irisan tomat segar">
        <defs>
          <linearGradient id="rajaAmpatDishBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0C2A3A" />
            <stop offset="100%" stopColor="#1B1E28" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#rajaAmpatDishBg)" />
        {/* Banana leaf platter */}
        <ellipse cx="80" cy="64" rx="62" ry="22" fill="#15803D" stroke="#4ADE80" strokeWidth="1.5" />
        {/* Grilled fish */}
        <path d="M40 60 Q75 40 112 60 Q75 78 40 60 Z" fill="#B45309" stroke="#FDE047" strokeWidth="1.5" />
        <polygon points="110,60 126,50 126,70" fill="#92400E" />
        {/* Char grill marks */}
        <line x1="60" y1="53" x2="64" y2="66" stroke="#451A03" strokeWidth="2" />
        <line x1="76" y1="51" x2="80" y2="68" stroke="#451A03" strokeWidth="2" />
        <line x1="92" y1="53" x2="96" y2="66" stroke="#451A03" strokeWidth="2" />
        {/* Sagu bakar squares */}
        <rect x="34" y="68" width="18" height="10" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
        <rect x="55" y="70" width="18" height="10" rx="3" fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" />
        {/* Fresh tomato slices */}
        <circle cx="106" cy="70" r="4.5" fill="#EF4444" />
        <circle cx="116" cy="66" r="4" fill="#84CC16" />
        <path d="M74 34 Q70 22 76 12" fill="none" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" opacity="0.88" />
      </svg>
    );
  }

  if (kind === 'bakar_batu_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Bakar Batu Lembah Baliem berisi ubi hipere, jagung manis, dan sayuran daun">
        <defs>
          <linearGradient id="bakarBatuBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E2922" />
            <stop offset="100%" stopColor="#2B1A12" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#bakarBatuBg)" />
        {/* Banana leaves lining stone pit */}
        <ellipse cx="80" cy="66" rx="64" ry="22" fill="#166534" stroke="#4ADE80" strokeWidth="1.6" />
        {/* Warm river stones rim */}
        <circle cx="32" cy="68" r="8" fill="#57534E" stroke="#F97316" strokeWidth="1.2" />
        <circle cx="128" cy="68" r="8" fill="#57534E" stroke="#F97316" strokeWidth="1.2" />
        <circle cx="46" cy="76" r="7" fill="#78716C" />
        <circle cx="114" cy="76" r="7" fill="#78716C" />
        {/* Sweet potatoes (Hipere) */}
        <ellipse cx="66" cy="60" rx="16" ry="8" fill="#9333EA" stroke="#E9D5FF" strokeWidth="1.2" />
        <ellipse cx="92" cy="64" rx="15" ry="7.5" fill="#EA580C" stroke="#FED7AA" strokeWidth="1.2" />
        {/* Corn cob & leafy greens */}
        <ellipse cx="84" cy="52" rx="14" ry="6" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.2" />
        <path d="M48 56 Q62 46 74 54" fill="none" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
        <path d="M98 54 Q112 46 120 56" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
        {/* Steam */}
        <path d="M68 32 Q64 21 70 11" fill="none" stroke="#FEF9C3" strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
        <path d="M92 32 Q88 21 94 11" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
      </svg>
    );
  }

  if (kind === 'sagu_lempeng_card') {
    return (
      <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Sagu Lempeng panggang Papua Selatan disajikan bersama kuah ikan segar">
        <defs>
          <linearGradient id="saguLempengBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2A1610" />
            <stop offset="100%" stopColor="#14232E" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="12" fill="url(#saguLempengBg)" />
        {/* Woven mat platter */}
        <ellipse cx="80" cy="68" rx="60" ry="20" fill="#78350F" stroke="#F59E0B" strokeWidth="1.5" />
        {/* Stacked baked Sagu Lempeng slabs */}
        <rect x="34" y="54" width="46" height="16" rx="4" fill="#E7E5E4" stroke="#B45309" strokeWidth="1.6" />
        <rect x="42" y="42" width="46" height="15" rx="4" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.6" />
        <line x1="56" y1="42" x2="56" y2="57" stroke="#B45309" strokeWidth="1.5" />
        <line x1="72" y1="42" x2="72" y2="57" stroke="#B45309" strokeWidth="1.5" />
        {/* Bowl of fish broth */}
        <path d="M96 58 Q118 82 140 58 Z" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="1.5" />
        <ellipse cx="118" cy="58" rx="22" ry="8" fill="#0EA5E9" />
        <ellipse cx="118" cy="58" rx="10" ry="4" fill="#E2E8F0" />
        <path d="M64 30 Q60 20 66 10" fill="none" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" opacity="0.88" />
        <path d="M118 34 Q114 23 120 13" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.88" />
      </svg>
    );
  }

  // 'sajikan' or 'mie_aceh_card' — rich steaming plate of authentic Mie Aceh
  return (
    <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Hidangan Mie Aceh hangat dengan daging sapi, emping, acar, dan jeruk nipis">
      <defs>
        <linearGradient id="mieBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B1D0E" />
          <stop offset="100%" stopColor="#1B1320" />
        </linearGradient>
      </defs>
      <rect width="160" height="100" rx="12" fill="url(#mieBg)" />
      <ellipse cx="80" cy="70" rx="64" ry="22" fill="#92400E" opacity="0.45" />
      <ellipse cx="80" cy="65" rx="56" ry="21" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
      <ellipse cx="80" cy="64" rx="46" ry="16" fill="#B91C1C" />
      <path d="M40 62 Q58 42 82 58 Q102 44 118 61" fill="none" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
      <path d="M46 68 Q66 49 86 64 Q104 52 114 66" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
      <path d="M54 56 Q72 44 92 55 Q106 49 112 58" fill="none" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" />
      <rect x="60" y="51" width="11" height="7" rx="2.5" fill="#7C2D12" />
      <rect x="82" y="55" width="12" height="7" rx="2.5" fill="#7C2D12" />
      <rect x="70" y="62" width="10" height="6" rx="2.5" fill="#7C2D12" />
      <ellipse cx="44" cy="62" rx="10" ry="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
      <ellipse cx="50" cy="68" rx="8" ry="5" fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" />
      <circle cx="110" cy="63" r="6" fill="#86EFAC" stroke="#15803D" strokeWidth="1.5" />
      <circle cx="102" cy="70" r="4" fill="#F43F5E" />
      <circle cx="109" cy="72" r="3.5" fill="#FB7185" />
      <path d="M114 54 A9 9 0 0 1 124 62 L114 62 Z" fill="#84CC16" stroke="#365314" strokeWidth="1.2" />
      <path d="M62 36 Q57 25 63 14" fill="none" stroke="#FEF9C3" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
      <path d="M80 32 Q75 20 82 10" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
      <path d="M98 36 Q93 25 99 14" fill="none" stroke="#FED7AA" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
};
