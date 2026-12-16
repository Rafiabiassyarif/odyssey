import React from 'react';
import { motion } from 'motion/react';
import { Pause, Play, Sparkles, Utensils } from 'lucide-react';
import type { IndonesiaRegionId } from '../types/game';
import type {
  IconicMonumentArchetype,
  TraditionalHouseArchetype,
} from '../data/indonesiaLandmarks';

export type HistoricalSceneVisual =
  | 'history_origin'
  | 'architecture_attire'
  | 'culinary_language';

export interface HistoricalTheaterScene {
  id: string;
  chapterLabel: string;
  eraStamp: string;
  title: string;
  visual: HistoricalSceneVisual;
  narration: string;
  highlightFact: string;
}

interface HistoricalTheaterStageProps {
  regionId: IndonesiaRegionId;
  archetype: TraditionalHouseArchetype | IconicMonumentArchetype;
  siteName: string;
  province: string;
  tribeName: string;
  greetingPhrase: string;
  traditionalClothing: string;
  traditionalFood: string;
  scenes: HistoricalTheaterScene[];
  activeSceneIndex: number;
  isPlaying: boolean;
  isSpeaking: boolean;
  onTogglePlay: () => void;
  onSelectScene: (index: number) => void;
}

const REGION_THEMES: Record<
  IndonesiaRegionId,
  { skyTop: string; skyMid: string; skyLow: string; hillBack: string; hillFront: string; accent: string; glow: string }
> = {
  sumatra: {
    skyTop: '#0B1D2C',
    skyMid: '#184A4B',
    skyLow: '#C97B3A',
    hillBack: '#123836',
    hillFront: '#0E2922',
    accent: '#34D399',
    glow: '#FBBF24',
  },
  jawa: {
    skyTop: '#191224',
    skyMid: '#562939',
    skyLow: '#DF8B42',
    hillBack: '#311D2B',
    hillFront: '#1B141F',
    accent: '#F59E0B',
    glow: '#FDE68A',
  },
  bali_nusra: {
    skyTop: '#16142A',
    skyMid: '#662845',
    skyLow: '#EC6E4C',
    hillBack: '#371C34',
    hillFront: '#1E1426',
    accent: '#FB923C',
    glow: '#FDBA74',
  },
  kalimantan: {
    skyTop: '#091E23',
    skyMid: '#154B3E',
    skyLow: '#6BA262',
    hillBack: '#0F362C',
    hillFront: '#0A221B',
    accent: '#4ADE80',
    glow: '#BEF264',
  },
  sulawesi: {
    skyTop: '#0B1A33',
    skyMid: '#15476B',
    skyLow: '#44A1B5',
    hillBack: '#0E2E4A',
    hillFront: '#0A1E33',
    accent: '#38BDF8',
    glow: '#7DD3FC',
  },
  maluku_papua: {
    skyTop: '#0A1C2A',
    skyMid: '#12505A',
    skyLow: '#3BA99C',
    hillBack: '#0E3540',
    hillFront: '#09222B',
    accent: '#2DD4BF',
    glow: '#FDE047',
  },
};

/**
 * Renders an authentic, animated SVG architectural silhouette for the visited Indonesian
 * traditional house or iconic monument inside the Historical Theater.
 */
const LandmarkSilhouetteSvg: React.FC<{
  archetype: TraditionalHouseArchetype | IconicMonumentArchetype;
  accent: string;
}> = ({ archetype, accent }) => {
  switch (archetype) {
    case 'rumoh_aceh':
      return (
        <g>
          {/* Straight steep gable rumbia thatch roof (atap pelana lurus Rumoh Aceh) */}
          <motion.polygon
            points="168,152 214,76 426,76 472,152"
            fill="#4B341C"
            stroke={accent}
            strokeWidth="2.4"
            initial={{ opacity: 0.4, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          <line x1="214" y1="76" x2="426" y2="76" stroke="#FBBF24" strokeWidth="3" />
          {/* Elongated carved wooden body */}
          <rect x="200" y="152" width="240" height="54" fill="#3D2214" stroke="#D97706" strokeWidth="1.8" />
          {/* Round wooden stilt pillars (tiang bulat & kolong) */}
          {[214, 256, 298, 342, 384, 426].map((x) => (
            <rect key={x} x={x - 4} y="206" width="8" height="48" rx="3" fill="#2A170D" />
          ))}
          {/* Front stairs (tangga depan) */}
          <polygon points="306,206 334,206 346,254 294,254" fill="#6B3A1E" stroke="#FBBF24" strokeWidth="1.4" />
          {[216, 224, 232, 240, 248].map((y) => (
            <line key={y} x1="302" y1={y} x2="338" y2={y} stroke="#FDE68A" strokeWidth="2" />
          ))}
        </g>
      );

    case 'rumah_gadang':
      return (
        <g>
          {/* Tiered curving Gonjong buffalo-horn roof */}
          <motion.path
            d="M 160 155 Q 205 110 180 65 Q 235 125 275 110 Q 320 65 320 52 Q 320 65 365 110 Q 405 125 460 65 Q 435 110 480 155 Z"
            fill="#1D192B"
            stroke={accent}
            strokeWidth="2.4"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
          <rect x="202" y="155" width="236" height="62" fill="#2A1C19" stroke="#F59E0B" strokeWidth="1.8" />
          {/* Stilts (Kolong Rumah Panggung) */}
          {[220, 260, 300, 340, 380, 420].map((x) => (
            <rect key={x} x={x} y="217" width="8" height="36" fill="#171014" />
          ))}
          {/* Carved golden windows */}
          {[242, 290, 338, 386].map((x) => (
            <rect key={x} x={x} y="172" width="18" height="24" rx="2" fill="#FDE68A" fillOpacity="0.88" />
          ))}
        </g>
      );

    case 'rumah_joglo':
      return (
        <g>
          <motion.path
            d="M 170 162 L 262 115 L 296 68 L 344 68 L 378 115 L 470 162 Z"
            fill="#2B1813"
            stroke={accent}
            strokeWidth="2.4"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
          {/* Pendopo Soko Guru pillars */}
          {[215, 278, 362, 425].map((x) => (
            <rect key={x} x={x} y="162" width="11" height="82" fill="#522B1A" stroke="#F59E0B" strokeWidth="1" />
          ))}
          <rect x="180" y="242" width="280" height="14" fill="#3B2318" />
          <circle cx="320" cy="186" r="10" fill="#FDE68A" fillOpacity="0.9" />
        </g>
      );

    case 'monas':
      return (
        <g>
          {/* Base museum pedestal */}
          <rect x="242" y="212" width="156" height="42" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.6" />
          <rect x="266" y="198" width="108" height="16" fill="#CBD5E1" />
          {/* Tall tapering marble obelisk */}
          <motion.polygon
            points="304,198 336,198 327,76 313,76"
            fill="#F8FAFC"
            stroke={accent}
            strokeWidth="2"
            initial={{ scaleY: 0.2, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            style={{ transformOrigin: '320px 198px' }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          {/* Cup & Golden Flame of Independence */}
          <polygon points="304,78 336,78 330,86 310,86" fill="#F59E0B" />
          <motion.path
            d="M 320 40 C 330 52 332 68 320 78 C 308 68 310 52 320 40 Z"
            fill="#FACC15"
            animate={{ scale: [1, 1.12, 1], opacity: [0.9, 1, 0.9] }}
            style={{ transformOrigin: '320px 62px' }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'candi_borobudur':
      return (
        <g>
          {[
            { y: 218, w: 290, h: 32 },
            { y: 188, w: 230, h: 30 },
            { y: 160, w: 170, h: 28 },
            { y: 134, w: 112, h: 26 },
          ].map((tier, idx) => (
            <motion.rect
              key={tier.y}
              x={320 - tier.w / 2}
              y={tier.y}
              width={tier.w}
              height={tier.h}
              fill={idx % 2 === 0 ? '#334155' : '#475569'}
              stroke={accent}
              strokeWidth="1.5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: idx * 0.16 }}
            />
          ))}
          {/* Main Stupa & flanking bell stupas */}
          {[250, 286, 354, 390].map((cx) => (
            <path key={cx} d={`M ${cx - 11} 160 Q ${cx} 135 ${cx + 11} 160 Z`} fill="#64748B" stroke="#FDE68A" strokeWidth="1" />
          ))}
          <motion.path
            d="M 294 134 Q 320 74 346 134 Z"
            fill="#475569"
            stroke="#FBBF24"
            strokeWidth="2.2"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ transformOrigin: '320px 134px' }}
            transition={{ duration: 1.0, delay: 0.55 }}
          />
          <rect x="317" y="64" width="6" height="22" fill="#FBBF24" />
        </g>
      );

    case 'jam_gadang':
      return (
        <g>
          <rect x="278" y="108" width="84" height="146" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          {/* Minangkabau Gonjong roof cap */}
          <path d="M 262 110 Q 282 72 268 54 Q 305 88 320 84 Q 335 88 372 54 Q 358 72 378 110 Z" fill="#1E293B" stroke={accent} strokeWidth="2" />
          {/* Clock face with iconic rotating hands */}
          <circle cx="320" cy="144" r="24" fill="#FEFCE8" stroke="#0F172A" strokeWidth="3" />
          <motion.line
            x1="320"
            y1="144"
            x2="320"
            y2="127"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={{ rotate: 360 }}
            style={{ transformOrigin: '320px 144px' }}
            transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          />
          <line x1="320" y1="144" x2="333" y2="144" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'jembatan_ampera':
      return (
        <g>
          {/* Twin iconic red Ampera bridge towers */}
          <rect x="218" y="88" width="24" height="156" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.6" />
          <rect x="398" y="88" width="24" height="156" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.6" />
          <rect x="214" y="102" width="212" height="12" fill="#B91C1C" />
          <rect x="132" y="198" width="376" height="16" fill="#991B1B" stroke="#FDE68A" strokeWidth="1.4" />
          {/* Suspension cables */}
          {[160, 185, 270, 320, 370, 455, 480].map((x) => (
            <line key={x} x1={x < 320 ? 230 : 410} y1="98" x2={x} y2="198" stroke="#FDE68A" strokeOpacity="0.65" strokeWidth="1.5" />
          ))}
        </g>
      );

    case 'baiturrahman_dome':
      return (
        <g>
          <rect x="190" y="170" width="260" height="82" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          {/* Classic dark domes */}
          <path d="M 272 170 Q 320 96 368 170 Z" fill="#1E293B" stroke={accent} strokeWidth="2.2" />
          <path d="M 212 170 Q 242 124 272 170 Z" fill="#0F172A" stroke="#FDE68A" strokeWidth="1.4" />
          <path d="M 368 170 Q 398 124 428 170 Z" fill="#0F172A" stroke="#FDE68A" strokeWidth="1.4" />
          {/* Arches */}
          {[225, 270, 315, 360, 405].map((cx) => (
            <path key={cx} d={`M ${cx - 12} 252 L ${cx - 12} 214 Q ${cx} 198 ${cx + 12} 214 L ${cx + 12} 252 Z`} fill="#0F172A" />
          ))}
        </g>
      );

    case 'gapura_bali':
    case 'pura_meru':
      return (
        <g>
          {/* Multi-tiered Balinese Meru shrine & Candi Bentar split gate */}
          {[0, 1, 2, 3, 4].map((t) => {
            const w = 136 - t * 20;
            const y = 196 - t * 26;
            return (
              <motion.polygon
                key={t}
                points={`${320 - w / 2},${y} ${320 + w / 2},${y} ${320 + w * 0.36},${y - 20} ${320 - w * 0.36},${y - 20}`}
                fill="#1E1B2E"
                stroke={accent}
                strokeWidth="1.8"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: t * 0.14 }}
              />
            );
          })}
          <rect x="274" y="196" width="92" height="56" fill="#7C2D12" stroke="#FDBA74" strokeWidth="1.5" />
          <polygon points="184,252 240,252 232,148 202,148" fill="#57261A" stroke="#F59E0B" strokeWidth="1.4" />
          <polygon points="456,252 400,252 408,148 438,148" fill="#57261A" stroke="#F59E0B" strokeWidth="1.4" />
        </g>
      );

    case 'tugu_khatulistiwa':
      return (
        <g>
          {[282, 304, 336, 358].map((x) => (
            <rect key={x} x={x - 5} y="128" width="10" height="124" fill="#334155" stroke="#94A3B8" strokeWidth="1.2" />
          ))}
          <motion.circle
            cx="320"
            cy="112"
            r="34"
            fill="none"
            stroke="#FACC15"
            strokeWidth="3.5"
            animate={{ rotate: 360 }}
            style={{ transformOrigin: '320px 112px' }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          />
          <line x1="254" y1="112" x2="386" y2="112" stroke={accent} strokeWidth="4" />
          <polygon points="386,104 402,112 386,120" fill={accent} />
        </g>
      );

    case 'monumen_phinisi':
    case 'phinisi_rotterdam':
      return (
        <g>
          {/* Coastal Fort Rotterdam wall bastion silhouette behind Phinisi */}
          {archetype === 'phinisi_rotterdam' && (
            <g opacity="0.65">
              <rect x="166" y="166" width="84" height="80" fill="#475569" stroke="#CBD5E1" strokeWidth="1.5" />
              <polygon points="162,166 208,138 254,166" fill="#991B1B" />
              <rect x="196" y="198" width="24" height="48" rx="10" fill="#1E293B" />
            </g>
          )}
          <path d="M 210 218 Q 320 256 430 218 L 412 246 L 228 246 Z" fill="#5C3A21" stroke="#F59E0B" strokeWidth="2" />
          <line x1="286" y1="220" x2="286" y2="74" stroke="#E2E8F0" strokeWidth="4" />
          <line x1="352" y1="220" x2="352" y2="92" stroke="#E2E8F0" strokeWidth="4" />
          <motion.path
            d="M 288 78 Q 238 145 286 205 Z"
            fill="#F8FAFC"
            fillOpacity="0.9"
            stroke={accent}
            strokeWidth="1.8"
            animate={{ x: [0, 3, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M 354 96 Q 408 152 354 206 Z"
            fill="#FEF3C7"
            fillOpacity="0.92"
            stroke={accent}
            strokeWidth="1.8"
            animate={{ x: [0, 4, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'balla_lompoa':
      return (
        <g>
          {/* Layered Timpa Laja triangular gable crest */}
          <polygon points="274,108 320,76 366,108" fill="#B91C1C" stroke="#FACC15" strokeWidth="1.8" />
          <polygon points="256,124 320,92 384,124" fill="#991B1B" stroke="#FACC15" strokeWidth="1.8" />
          <polygon points="184,166 320,108 456,166" fill="#451A03" stroke={accent} strokeWidth="2" />
          <rect x="206" y="166" width="228" height="48" fill="#78350F" stroke="#F59E0B" strokeWidth="1.8" />
          {[222, 268, 364, 410].map((x) => (
            <rect key={x} x={x} y="214" width="10" height="38" fill="#291A12" />
          ))}
          <polygon points="296,252 344,252 332,214 308,214" fill="#92400E" stroke="#FBBF24" strokeWidth="1.4" />
        </g>
      );

    case 'rumah_tongkonan':
    case 'kete_kesu_tongkonan':
      return (
        <g>
          <motion.path
            d="M 164 110 Q 320 184 476 110 L 444 176 L 196 176 Z"
            fill="#271713"
            stroke={accent}
            strokeWidth="2.4"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5 }}
          />
          <rect x="234" y="176" width="172" height="44" fill="#7F1D1D" stroke="#FBBF24" strokeWidth="1.8" />
          {[248, 286, 354, 392].map((x) => (
            <rect key={x} x={x} y="220" width="9" height="34" fill="#1C1917" />
          ))}
          {archetype === 'kete_kesu_tongkonan' && (
            <g>
              <path d="M 426 150 Q 465 182 504 150 L 492 184 L 438 184 Z" fill="#271713" stroke="#FACC15" strokeWidth="1.6" />
              <rect x="444" y="184" width="42" height="24" fill="#7F1D1D" stroke="#FBBF24" strokeWidth="1.4" />
              <rect x="450" y="208" width="6" height="44" fill="#44403C" />
              <rect x="474" y="208" width="6" height="44" fill="#44403C" />
            </g>
          )}
        </g>
      );

    case 'rumah_walewangko':
      return (
        <g>
          <polygon points="186,162 320,104 454,162" fill="#3B2314" stroke={accent} strokeWidth="2.2" />
          <rect x="208" y="162" width="224" height="46" fill="#7C2D12" stroke="#F59E0B" strokeWidth="1.6" />
          {[226, 272, 360, 406].map((x) => (
            <rect key={x} x={x} y="208" width="10" height="44" fill="#1C1917" />
          ))}
          {/* Twin symmetrical staircases */}
          <polygon points="212,252 250,252 260,208 224,208" fill="#92400E" stroke="#FDE047" strokeWidth="1.5" />
          <polygon points="390,252 428,252 416,208 380,208" fill="#92400E" stroke="#FDE047" strokeWidth="1.5" />
        </g>
      );

    case 'taman_laut_bunaken':
      return (
        <g>
          <ellipse cx="320" cy="236" rx="146" ry="20" fill="#0E7490" stroke="#38BDF8" strokeWidth="2" />
          <path d="M 226 232 Q 242 174 262 232 Z" fill="#F43F5E" opacity="0.85" />
          <path d="M 294 232 Q 320 156 346 232 Z" fill="#F59E0B" opacity="0.88" />
          <path d="M 374 232 Q 396 180 416 232 Z" fill="#A855F7" opacity="0.85" />
          <motion.ellipse
            cx="320"
            cy="148"
            rx="22"
            ry="12"
            fill="#22C55E"
            stroke="#FEF08A"
            strokeWidth="1.8"
            animate={{ x: [-14, 14, -14], y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'rumah_honai':
      return (
        <g>
          <motion.path
            d="M 224 186 Q 320 72 416 186 Z"
            fill="#784E24"
            stroke={accent}
            strokeWidth="2.4"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ transformOrigin: '320px 186px' }}
            transition={{ duration: 1.1 }}
          />
          <rect x="242" y="186" width="156" height="66" fill="#4B2E17" stroke="#D97706" strokeWidth="1.6" />
          <path d="M 304 252 L 304 214 Q 320 202 336 214 L 336 252 Z" fill="#1C120A" />
        </g>
      );

    case 'rumah_betang':
      return (
        <g>
          <polygon points="154,164 320,104 486,164" fill="#3B2416" stroke={accent} strokeWidth="2.2" />
          <rect x="172" y="164" width="296" height="46" fill="#5C351E" stroke="#F59E0B" strokeWidth="1.6" />
          {[192, 240, 288, 336, 384, 432].map((x) => (
            <rect key={x} x={x} y="210" width="9" height="44" fill="#23140B" />
          ))}
          {[214, 268, 322, 376, 412].map((x) => (
            <rect key={x} x={x} y="178" width="14" height="18" fill="#FDE68A" fillOpacity="0.88" />
          ))}
        </g>
      );

    case 'rumah_baileo':
      return (
        <g>
          {/* Open-air Maluku Baileo stilt hall without enclosing walls */}
          <polygon points="154,154 320,84 486,154" fill="#4B341C" stroke={accent} strokeWidth="2.2" />
          <rect x="190" y="154" width="260" height="10" fill="#991B1B" />
          {[206, 250, 294, 346, 390, 434].map((x) => (
            <rect key={x} x={x - 4} y="164" width="8" height="44" fill="#78350F" stroke="#FBBF24" strokeWidth="0.9" />
          ))}
          <rect x="186" y="206" width="268" height="12" fill="#5C351E" stroke="#F59E0B" strokeWidth="1.4" />
          {[206, 260, 320, 380, 434].map((x) => (
            <rect key={x} x={x - 4} y="218" width="8" height="36" fill="#2A170D" />
          ))}
          {/* Batu Pamali */}
          <ellipse cx="166" cy="246" rx="16" ry="8" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.2" />
        </g>
      );

    case 'gong_perdamaian_maluku':
      return (
        <g>
          <rect x="210" y="232" width="220" height="22" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.4" />
          <path d="M 244 232 L 266 102 L 284 102 L 264 232 Z" fill="#CBD5E1" stroke="#FACC15" strokeWidth="1.5" />
          <path d="M 396 232 L 374 102 L 356 102 L 376 232 Z" fill="#CBD5E1" stroke="#FACC15" strokeWidth="1.5" />
          <rect x="256" y="96" width="128" height="12" fill="#F59E0B" />
          <motion.circle
            cx="320"
            cy="160"
            r="38"
            fill="#D97706"
            stroke="#FEF08A"
            strokeWidth="3"
            animate={{ scale: [1, 1.03, 1] }}
            style={{ transformOrigin: '320px 160px' }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <circle cx="320" cy="160" r="14" fill="#FDE047" />
        </g>
      );

    case 'puncak_jayawijaya':
      return (
        <g>
          {/* Baliem valley foothills */}
          <path d="M 124 252 Q 204 180 286 252 Z" fill="#15803D" />
          <path d="M 354 252 Q 436 184 516 252 Z" fill="#166534" />
          {/* Tall Carstensz limestone massif */}
          <polygon points="184,252 288,92 332,126 376,78 468,252" fill="#475569" stroke={accent} strokeWidth="2" />
          {/* Eternal glacier snow cap */}
          <polygon points="256,142 288,92 332,126 376,78 408,136 372,148 332,140 294,152" fill="#F8FAFC" />
        </g>
      );

    case 'rumah_jew_asmat':
      return (
        <g>
          {/* Elevated long riverside Jew roof and pillars */}
          <polygon points="134,158 320,88 506,158" fill="#5C3A1E" stroke={accent} strokeWidth="2.2" />
          <rect x="164" y="158" width="312" height="44" fill="#452714" stroke="#EA580C" strokeWidth="1.5" />
          {[184, 238, 292, 348, 402, 456].map((x) => (
            <rect key={x} x={x - 4} y="202" width="8" height="50" fill="#29170D" />
          ))}
          {/* Asmat shield & tifa silhouettes */}
          <ellipse cx="268" cy="180" rx="8" ry="15" fill="#DC2626" stroke="#F8FAFC" strokeWidth="1.5" />
          <ellipse cx="372" cy="180" rx="8" ry="15" fill="#DC2626" stroke="#F8FAFC" strokeWidth="1.5" />
        </g>
      );

    case 'tugu_merauke_kapsul':
      return (
        <g>
          <rect x="208" y="230" width="224" height="22" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          {/* Monumental A-frame Kapsul Waktu Merauke */}
          <polygon points="232,230 304,84 336,84 408,230 378,230 320,114 262,230" fill="#475569" stroke="#FACC15" strokeWidth="2" />
          <rect x="272" y="168" width="96" height="12" fill="#E2E8F0" />
          {/* Glowing golden Time Capsule */}
          <motion.ellipse
            cx="320"
            cy="126"
            rx="16"
            ry="22"
            fill="#FACC15"
            stroke="#FEF08A"
            strokeWidth="2.5"
            animate={{ scale: [1, 1.07, 1] }}
            style={{ transformOrigin: '320px 126px' }}
            transition={{ duration: 2.6, repeat: Infinity }}
          />
        </g>
      );

    case 'karst_cenderawasih':
    default:
      return (
        <g>
          {/* Iconic Raja Ampat emerald karst islands + gliding Bird of Paradise */}
          <path d="M 164 236 Q 212 138 266 236 Z" fill="#115E59" stroke="#2DD4BF" strokeWidth="1.8" />
          <path d="M 248 236 Q 324 106 392 236 Z" fill="#0F766E" stroke="#5EEAD4" strokeWidth="2" />
          <path d="M 366 236 Q 422 146 476 236 Z" fill="#115E59" stroke="#2DD4BF" strokeWidth="1.8" />
          <motion.path
            d="M 276 92 Q 302 74 322 88 Q 344 74 366 90"
            fill="none"
            stroke="#FDE047"
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={{ y: [0, -8, 0], x: [0, 14, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );
  }
};

/**
 * Animated Historical Theater Stage ("Animasi Tontonan Sejarah Nusantara").
 * Synchronizes multi-layered motion scenes (Historical Origin, Animated Architectural Blueprint &
 * Regional Attire Motif, and Steaming Culinary + Regional Greeting Showcase) with the Guide's live voice.
 */
export const HistoricalTheaterStage: React.FC<HistoricalTheaterStageProps> = ({
  regionId,
  archetype,
  siteName,
  province,
  tribeName,
  greetingPhrase,
  traditionalClothing,
  traditionalFood,
  scenes,
  activeSceneIndex,
  isPlaying,
  isSpeaking,
  onTogglePlay,
  onSelectScene,
}) => {
  const theme = REGION_THEMES[regionId] ?? REGION_THEMES.jawa;
  const scene = scenes[activeSceneIndex] ?? scenes[0];

  return (
    <div className="relative overflow-hidden border border-amber-400/40 bg-[#1D0C52]">
      {/* Animated 16:9 Panoramic Historical Stage */}
      <div className="relative aspect-[21/9] min-h-[190px] w-full overflow-hidden sm:min-h-[225px]">
        <svg
          viewBox="0 0 640 280"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-label={`Animasi sejarah ${siteName}`}
        >
          <defs>
            <linearGradient id={`sky-${regionId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.skyTop} />
              <stop offset="56%" stopColor={theme.skyMid} />
              <stop offset="100%" stopColor={theme.skyLow} />
            </linearGradient>
            <radialGradient id={`sun-${regionId}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={theme.glow} stopOpacity="0.95" />
              <stop offset="55%" stopColor={theme.glow} stopOpacity="0.28" />
              <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="oceanShimmer" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0C2D48" />
              <stop offset="50%" stopColor="#175278" />
              <stop offset="100%" stopColor="#0C2D48" />
            </linearGradient>
          </defs>

          {/* Sky Gradient */}
          <rect x="0" y="0" width="640" height="280" fill={`url(#sky-${regionId})`} />

          {/* Glowing Nusantara Sun / Golden Moon with Slow Breathing Motion */}
          <motion.circle
            cx={scene.visual === 'history_origin' ? 470 : scene.visual === 'architecture_attire' ? 320 : 170}
            cy={92}
            r={78}
            fill={`url(#sun-${regionId})`}
            animate={{ scale: [1, 1.09, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle
            cx={scene.visual === 'history_origin' ? 470 : scene.visual === 'architecture_attire' ? 320 : 170}
            cy={92}
            r={24}
            fill={theme.glow}
            fillOpacity="0.88"
          />

          {/* Drifting Layered Clouds */}
          <motion.g
            animate={{ x: [0, 34, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            opacity="0.28"
          >
            <ellipse cx="120" cy="64" rx="68" ry="14" fill="#F8FAFC" />
            <ellipse cx="164" cy="58" rx="44" ry="12" fill="#F8FAFC" />
            <ellipse cx="510" cy="76" rx="76" ry="15" fill="#F8FAFC" />
          </motion.g>

          {/* Distant Nusantara Volcanic Mountains / Archipelago Horizon */}
          <motion.path
            d="M -20 228 Q 95 142 200 205 Q 325 130 455 198 Q 555 148 660 220 L 660 280 L -20 280 Z"
            fill={theme.hillBack}
            animate={{ x: [-6, 6, -6] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path
            d="M -20 245 Q 140 198 310 236 Q 480 194 660 242 L 660 280 L -20 280 Z"
            fill={theme.hillFront}
          />

          {/* Animated Sea / River Reflection Band */}
          <rect x="0" y="246" width="640" height="34" fill="url(#oceanShimmer)" opacity="0.86" />
          <motion.g
            animate={{ x: [-18, 18, -18] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            opacity="0.55"
          >
            <line x1="60" y1="256" x2="180" y2="256" stroke={theme.glow} strokeWidth="1.6" />
            <line x1="250" y1="264" x2="410" y2="264" stroke={theme.glow} strokeWidth="2" />
            <line x1="460" y1="258" x2="575" y2="258" stroke={theme.glow} strokeWidth="1.5" />
          </motion.g>

          {/* SCENE-SPECIFIC ANIMATED CENTERPIECE */}
          {scene.visual === 'history_origin' && (
            <motion.g
              key="scene-origin"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
            >
              {/* Landmark silhouette rising on the archipelago horizon */}
              <g opacity="0.92">
                <LandmarkSilhouetteSvg archetype={archetype} accent={theme.accent} />
              </g>
              {/* Gliding Nusantara heritage boat crossing the horizon */}
              <motion.g
                animate={{ x: [-70, 95] }}
                transition={{ duration: 12, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
              >
                <path d="M 88 248 Q 112 258 138 248 L 132 254 L 94 254 Z" fill="#F59E0B" />
                <path d="M 112 248 L 112 224 L 130 244 Z" fill="#FEF3C7" />
                <path d="M 108 248 L 108 228 L 94 244 Z" fill="#FDE68A" />
              </motion.g>
            </motion.g>
          )}

          {scene.visual === 'architecture_attire' && (
            <motion.g
              key="scene-arch"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              {/* Golden Blueprint Halo Ring */}
              <motion.circle
                cx="320"
                cy="168"
                r="102"
                fill="none"
                stroke={theme.accent}
                strokeWidth="1.4"
                strokeDasharray="6 6"
                animate={{ rotate: 360 }}
                style={{ transformOrigin: '320px 168px' }}
                transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                opacity="0.65"
              />
              <LandmarkSilhouetteSvg archetype={archetype} accent={theme.accent} />

              {/* Decorative Woven Nusantara Songket/Batik Left & Right Side Columns */}
              {[32, 608].map((x) => (
                <g key={x} opacity="0.72">
                  {[62, 102, 142, 182].map((y) => (
                    <polygon
                      key={y}
                      points={`${x},${y - 11} ${x + 11},${y} ${x},${y + 11} ${x - 11},${y}`}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="1.8"
                    />
                  ))}
                </g>
              ))}
            </motion.g>
          )}

          {scene.visual === 'culinary_language' && (
            <motion.g
              key="scene-food"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
            >
              {/* Festive Nusantara Hanging Lanterns */}
              {[136, 504].map((x, idx) => (
                <motion.g
                  key={x}
                  animate={{ rotate: [-4, 4, -4] }}
                  style={{ transformOrigin: `${x}px 0px` }}
                  transition={{ duration: 3.2 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <line x1={x} y1="0" x2={x} y2="62" stroke="#FBBF24" strokeWidth="2" />
                  <ellipse cx={x} cy="78" rx="18" ry="22" fill="#DC2626" stroke="#FDE047" strokeWidth="2" />
                  <ellipse cx={x} cy="78" rx="9" ry="14" fill="#FDE68A" fillOpacity="0.65" />
                </motion.g>
              ))}

              {/* Steaming Traditional Nusantara Platter & Banana Leaf */}
              <ellipse cx="320" cy="222" rx="116" ry="26" fill="#14532D" stroke="#4ADE80" strokeWidth="2" />
              <ellipse cx="320" cy="214" rx="92" ry="22" fill="#78350F" stroke="#FBBF24" strokeWidth="2.5" />
              {/* Savory dish mound & golden spice garnish */}
              <path d="M 244 212 Q 320 156 396 212 Z" fill="#B45309" stroke="#FDE68A" strokeWidth="1.8" />
              <circle cx="292" cy="198" r="10" fill="#DC2626" />
              <circle cx="324" cy="192" r="12" fill="#F59E0B" />
              <circle cx="354" cy="200" r="9" fill="#16A34A" />

              {/* Animated Rising Culinary Aroma Steam */}
              {[286, 320, 354].map((sx, idx) => (
                <motion.path
                  key={sx}
                  d={`M ${sx} 174 Q ${sx - 12} 148 ${sx} 124 Q ${sx + 12} 102 ${sx} 82`}
                  fill="none"
                  stroke="#FEF3C7"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  animate={{ y: [8, -16], opacity: [0, 0.8, 0] }}
                  transition={{
                    duration: 2.6,
                    delay: idx * 0.55,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                />
              ))}

              {/* Floating Illuminated Regional Greeting Calligraphy Plaque */}
              <motion.g
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <rect
                  x="198"
                  y="36"
                  width="244"
                  height="42"
                  rx="4"
                  fill="#091529"
                  fillOpacity="0.86"
                  stroke="#FBBF24"
                  strokeWidth="1.8"
                />
                <text
                  x="320"
                  y="62"
                  textAnchor="middle"
                  fill="#FDE68A"
                  fontSize="16"
                  fontWeight="800"
                  fontFamily="Exo 2, sans-serif"
                >
                  “{greetingPhrase}”
                </text>
              </motion.g>
            </motion.g>
          )}

          {/* Floating Golden Heritage Fireflies / Sparks */}
          {[96, 198, 304, 412, 524, 578].map((fx, idx) => (
            <motion.circle
              key={fx}
              cx={fx}
              cy={195 - (idx % 3) * 34}
              r={2.4}
              fill={theme.glow}
              animate={{
                y: [0, -28, 0],
                opacity: [0.25, 0.95, 0.25],
              }}
              transition={{
                duration: 3.2 + idx * 0.45,
                delay: idx * 0.35,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </svg>

        {/* Top Theater Overlay Bar (wraps cleanly on narrow mobile without overlapping) */}
        <div className="pointer-events-none absolute inset-x-3 top-2.5 flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 border border-amber-400/35 bg-[#1B0B4B]/78 px-3 py-1.5">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
            <span className="font-mono text-sm font-bold uppercase tracking-wider text-amber-300">
              Teater Sejarah · {scene.eraStamp}
            </span>
            <span className="text-sm text-slate-500">·</span>
            <span className="font-mono text-sm text-slate-200 tabular-nums">
              Adegan {activeSceneIndex + 1}/{scenes.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onTogglePlay}
            className="jrpg-btn-steel pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 font-mono text-sm font-bold text-amber-200"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? 'Jeda Tontonan' : 'Putar Tontonan'}</span>
          </button>
        </div>

        {/* Bottom Highlight Ribbon inside Stage */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1B0B4B] via-[#1B0B4B]/82 to-transparent px-4 pb-2.5 pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-2">
              {scene.visual === 'culinary_language' && (
                <Utensils className="h-4 w-4 shrink-0 text-emerald-300" />
              )}
              <span className="font-display text-sm font-extrabold text-white sm:text-base">
                {scene.title}
              </span>
            </div>
            <span className="font-mono text-sm text-amber-200/95">
              {scene.visual === 'culinary_language'
                ? `Kuliner Khas: ${traditionalFood} · Suku ${tribeName}`
                : scene.visual === 'architecture_attire'
                ? `Pakaian Adat: ${traditionalClothing}`
                : `${province} · ${siteName}`}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-300 line-clamp-1">{scene.highlightFact}</p>
        </div>
      </div>

      {/* Interactive Theater Scene Timeline Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#200D59] px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {scenes.map((sc, idx) => {
            const isActive = idx === activeSceneIndex;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScene(idx)}
                className={`min-h-[44px] border px-3 py-2 font-mono text-sm font-bold transition-colors ${
                  isActive
                    ? 'border-amber-300 bg-amber-400 text-[#070D17]'
                    : 'border-white/15 bg-[#27106E] text-slate-300 hover:border-amber-400/50 hover:text-white'
                }`}
              >
                {idx + 1}. {sc.chapterLabel}
              </button>
            );
          })}
        </div>

        {/* Live Audio Waveform Indicator (only moves while speaking) */}
        <div className="flex items-center gap-2 font-mono text-sm text-sky-300">
          <div className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
            {[0.4, 0.9, 0.65, 1.0].map((h, i) => (
              <motion.span
                key={i}
                className="w-0.5 bg-amber-300"
                animate={
                  isSpeaking
                    ? { height: [`${h * 4}px`, `${h * 13}px`, `${h * 5}px`] }
                    : { height: '3px' }
                }
                transition={{
                  duration: 0.55 + i * 0.1,
                  repeat: isSpeaking ? Infinity : 0,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>
          <span>{isSpeaking ? 'Pemandu Bercerita...' : isPlaying ? 'Siap Lanjut' : 'Tontonan Dijeda'}</span>
        </div>
      </div>
    </div>
  );
};
