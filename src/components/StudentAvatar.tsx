import React from 'react';
import type { CharacterCustomization, SchoolTier } from '../types/game';
import { getStudentCharacterMeta } from '../data/characters';

export type AvatarPose =
  | 'idle'
  | 'walk'
  | 'attack'
  | 'ultimate'
  | 'hurt'
  | 'victory'
  | 'happy'
  | 'surprised'
  | 'sad'
  | 'determined';

interface StudentAvatarProps {
  tier: SchoolTier;
  customization: CharacterCustomization;
  pose?: AvatarPose;
  facing?: 'right' | 'left';
  size?: number;
  className?: string;
}

/**
 * Renders a crisp vector anime portrait matching the 6 3D Indonesian student models
 * (SD: Bima/Laras/Alya · SMP: Raka/Kirana/Nisa) for HUD & leaderboard bezels.
 */
export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  tier,
  customization,
  pose = 'idle',
  facing = 'right',
  size = 180,
  className = '',
}) => {
  const meta = getStudentCharacterMeta(tier, customization.bodyStyle);
  const isSD = tier === 'SD';
  const isHijab = customization.bodyStyle === 'hijab';

  const isDefaultSkin = customization.skinTone.toUpperCase() === '#F5C9A6';
  const isDefaultHair = customization.hairColor.toUpperCase() === '#1E1B18';
  const skin = isDefaultSkin ? meta.skinHex : customization.skinTone;
  const hair = isDefaultHair ? meta.hairHex : customization.hairColor;
  const hairSheen = meta.hairSheenHex;
  const iris = meta.irisHex;
  const tieColor = isSD ? '#ba2b43' : '#263a6b';
  const accentColor = isSD ? '#ac2c42' : '#2a3b68';
  const isHappy = pose === 'victory' || pose === 'ultimate' || pose === 'happy';
  const isHurt = pose === 'hurt';
  const isFierce = pose === 'attack' || pose === 'determined';
  const isSurprised = pose === 'surprised';
  const isSad = pose === 'sad';

  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label={`${meta.name} (${meta.uniformLabel})`}
      role="img"
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
      >
        <defs>
          <radialGradient id={`bg-${meta.id}`} cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor={isSD ? '#3b1625' : '#13274d'} />
            <stop offset="100%" stopColor="#091324" />
          </radialGradient>
        </defs>

        <rect width="120" height="120" fill={`url(#bg-${meta.id})`} />

        {/* Back hair silhouette for female characters */}
        {meta.hairSilhouette === 'laras_bob' && (
          <path
            d="M25 46 C22 72 24 88 33 96 L87 96 C96 88 98 72 95 46 C92 22 78 14 60 14 C42 14 28 22 25 46 Z"
            fill={hair}
          />
        )}
        {meta.hairSilhouette === 'kirana_long' && (
          <path
            d="M24 44 C20 75 21 102 27 118 L93 118 C99 102 100 75 96 44 C93 20 78 12 60 12 C42 12 27 20 24 44 Z"
            fill={hair}
          />
        )}

        {/* Outer Hijab drape behind shoulders */}
        {isHijab && (
          <path
            d="M23 50 C20 76 23 98 30 116 L90 116 C97 98 100 76 97 50 C95 22 79 13 60 13 C41 13 25 22 23 50 Z"
            fill="#f7f9fc"
            stroke="#d7e0ee"
            strokeWidth="1.5"
          />
        )}

        {/* Shoulders & White School Shirt */}
        <path
          d="M22 120 C24 98 37 89 60 89 C83 89 96 98 98 120 Z"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />

        {/* Shirt Collar & School Tie */}
        <polygon points="48,90 60,104 52,107 41,94" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
        <polygon points="72,90 60,104 68,107 79,94" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
        {/* Front placket + buttons */}
        <line x1="60" y1="104" x2="60" y2="120" stroke="#d5dce6" strokeWidth="1.6" />
        {[109, 116].map((y) => (
          <circle key={y} cx="60" cy={y} r="1.1" fill="#e6ebf2" stroke="#c3ccd8" strokeWidth="0.5" />
        ))}

        {/* Left chest pocket with school badge (SD: Tut Wuri Handayani, SMP: OSIS) */}
        <rect x="68" y="104" width="15" height="14" rx="1.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="68" y1="107" x2="83" y2="107" stroke="#cbd5e1" strokeWidth="0.9" />
        <polygon
          points="75.5,108.6 79,111.1 77.7,115 73.3,115 72,111.1"
          fill={isSD ? '#2257b5' : '#f2b705'}
          stroke={isSD ? '#173f86' : '#a87c00'}
          strokeWidth="0.6"
        />
        <circle cx="75.5" cy="112.2" r="1.5" fill={isSD ? '#f5c518' : '#7a3e12'} />

        {/* Name tag on the right chest */}
        <rect x="37" y="105" width="15" height="4.5" rx="1" fill="#1c1d24" />
        <rect x="39.5" y="106.9" width="10" height="0.9" rx="0.45" fill="#ffffff" />

        {/* Short school tie (hidden under the jilbab) */}
        {!isHijab && (
          <>
            <polygon points="56,99 64,99 62,106 58,106" fill={tieColor} />
            <polygon points={isSD ? '58,106 62,106 64,116 60,119 56,116' : '58,106 62,106 64.5,118 60,120 55.5,118'} fill={tieColor} />
          </>
        )}

        {/* Hijab front chest fold + side brooch */}
        {isHijab && (
          <>
            <path
              d="M31 79 C38 97 49 103 60 103 C71 103 82 97 89 79 C84 86 73 91 60 91 C47 91 36 86 31 79 Z"
              fill="#eef3fa"
            />
            <path
              d="M33 83 C41 96 51 100 60 100 C69 100 79 96 87 83"
              fill="none"
              stroke="#d1dce9"
              strokeWidth="1.4"
            />
            {meta.pinHex && (
              <g transform="translate(80, 77)">
                <circle r="4.2" fill={meta.pinHex} stroke="#f8fafc" strokeWidth="1" />
                <circle cx="-1" cy="-1" r="1.2" fill="#ffffff" opacity="0.7" />
              </g>
            )}
          </>
        )}

        {/* Neck */}
        <rect x="52" y="77" width="16" height="16" rx="6" fill={skin} />
        <path d="M52 81 Q60 87 68 81" fill="#d9a68b" opacity="0.45" />

        {/* Ears (non-hijab) */}
        {!isHijab && (
          <>
            <ellipse cx="32" cy="59" rx="4.5" ry="6.5" fill={skin} />
            <ellipse cx="88" cy="59" rx="4.5" ry="6.5" fill={skin} />
          </>
        )}

        {/* Head / Anime Face */}
        <path
          d="M33 52 C33 32 45 24 60 24 C75 24 87 32 87 52 C87 71 75 84 60 85 C45 84 33 71 33 52 Z"
          fill={skin}
        />

        {/* Soft Anime Cheek Blush */}
        <ellipse cx="42" cy="66" rx="5.5" ry="2.8" fill="#f3a8a6" opacity={isHappy ? 0.72 : 0.48} />
        <ellipse cx="78" cy="66" rx="5.5" ry="2.8" fill="#f3a8a6" opacity={isHappy ? 0.72 : 0.48} />

        {/* Eyes */}
        {isHappy ? (
          <>
            <path d="M40 58 Q47 51 54 58" fill="none" stroke="#2c2230" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M66 58 Q73 51 80 58" fill="none" stroke="#2c2230" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : isHurt ? (
          <>
            <path d="M41 54 L52 60 M52 54 L41 60" stroke="#2c2230" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M68 54 L79 60 M79 54 L68 60" stroke="#2c2230" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Left Eye */}
            <ellipse cx="47" cy="58" rx="6.2" ry={isSurprised ? 8.1 : 7.4} fill="#ffffff" />
            <ellipse cx="47.5" cy="58.5" rx={isSurprised ? 4.0 : 4.6} ry={isSurprised ? 5.2 : 5.8} fill={iris} />
            <ellipse cx="47.5" cy="59.2" rx={isSurprised ? 2.0 : 2.5} ry={isSurprised ? 2.6 : 3.2} fill="#231c28" />
            <circle cx="45.6" cy="56" r="1.7" fill="#ffffff" />
            <circle cx="49.5" cy="61.2" r="0.9" fill="#ffffff" />
            <path d="M40 53.5 Q47 49.5 54 54" fill="none" stroke="#231c28" strokeWidth="2.4" strokeLinecap="round" />

            {/* Right Eye */}
            <ellipse cx="73" cy="58" rx="6.2" ry={isSurprised ? 8.1 : 7.4} fill="#ffffff" />
            <ellipse cx="72.5" cy="58.5" rx={isSurprised ? 4.0 : 4.6} ry={isSurprised ? 5.2 : 5.8} fill={iris} />
            <ellipse cx="72.5" cy="59.2" rx={isSurprised ? 2.0 : 2.5} ry={isSurprised ? 2.6 : 3.2} fill="#231c28" />
            <circle cx="70.6" cy="56" r="1.7" fill="#ffffff" />
            <circle cx="74.5" cy="61.2" r="0.9" fill="#ffffff" />
            <path d="M66 54 Q73 49.5 80 53.5" fill="none" stroke="#231c28" strokeWidth="2.4" strokeLinecap="round" />

            {/* Subtle worried teardrop glint */}
            {isSad && (
              <>
                <circle cx="41.5" cy="63.5" r="1.5" fill="#7dd3fc" opacity="0.85" />
                <circle cx="78.5" cy="63.5" r="1.5" fill="#7dd3fc" opacity="0.85" />
              </>
            )}
          </>
        )}

        {/* Eyebrows */}
        <path
          d={
            isFierce
              ? 'M41 47 L53 50'
              : isSad
              ? 'M41 50 Q47 47 53 46'
              : isSurprised
              ? 'M41 45 Q47 42.5 53 45'
              : 'M41 48 Q47 45.5 53 47.5'
          }
          fill="none"
          stroke={hair}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d={
            isFierce
              ? 'M79 47 L67 50'
              : isSad
              ? 'M67 46 Q73 47 79 50'
              : isSurprised
              ? 'M67 45 Q73 42.5 79 45'
              : 'M67 47.5 Q73 45.5 79 48'
          }
          fill="none"
          stroke={hair}
          strokeWidth="1.9"
          strokeLinecap="round"
        />

        {/* Nose & Mouth */}
        <circle cx="60" cy="64.5" r="0.9" fill="#d49e84" />
        {isHappy ? (
          <path d="M54 71 Q60 77 66 71 Z" fill="#d96b75" stroke="#8a3843" strokeWidth="1" />
        ) : isSurprised ? (
          <ellipse cx="60" cy="73.2" rx="3.2" ry="3.8" fill="#d96b75" stroke="#8a3843" strokeWidth="1" />
        ) : isHurt || isSad ? (
          <path d="M55 74.5 Q60 70.5 65 74.5" fill="none" stroke="#8a3843" strokeWidth="1.8" strokeLinecap="round" />
        ) : isFierce ? (
          <path d="M54.5 72.5 Q60 74.5 65.5 72" fill="none" stroke="#8a3843" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M55 72 Q60 75.5 65 72" fill="none" stroke="#994b53" strokeWidth="1.8" strokeLinecap="round" />
        )}

        {/* Front Hair Bangs or Hijab Face Frame */}
        {isHijab ? (
          <>
            <path
              d="M27 52 C27 28 41 17 60 17 C79 17 93 28 93 52 C92 38 82 28 60 28 C38 28 28 38 27 52 Z"
              fill="#f8fafc"
            />
            <path
              d="M32 45 C37 31 48 26 60 26 C72 26 83 31 88 45"
              fill="none"
              stroke="#d7e0ee"
              strokeWidth="1.5"
            />
          </>
        ) : (
          <>
            {/* Top Hair Dome + Anime Spiky / Swept Bangs */}
            {meta.hairSilhouette === 'bima_spiky' || meta.hairSilhouette === 'raka_spiky' ? (
              <path
                d="M29 54 C26 30 39 14 60 14 C81 14 94 30 91 54 C89 45 86 40 82 37 L80 48 L72 36 L66 49 L59 35 L51 49 L45 36 L38 47 L36 38 C32 42 30 47 29 54 Z"
                fill={hair}
              />
            ) : (
              <path
                d="M27 55 C26 28 40 14 60 14 C80 14 94 28 93 55 C89 44 85 38 80 35 L77 48 L69 36 L61 48 L54 36 L45 48 L40 36 C34 40 30 46 27 55 Z"
                fill={hair}
              />
            )}

            {/* Anime Hair Highlight Arc */}
            <path
              d="M42 29 Q60 23 78 29"
              fill="none"
              stroke={hairSheen}
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.72"
            />

            {/* Signature Hairpins (Laras Gold Bars / Kirana Silver Diamonds) */}
            {meta.pinStyle === 'bars' && meta.pinHex && (
              <g transform="translate(76, 38) rotate(22)">
                <rect x="0" y="0" width="9" height="2.4" rx="1.2" fill={meta.pinHex} />
                <rect x="0.8" y="4" width="8" height="2.4" rx="1.2" fill={meta.pinHex} />
              </g>
            )}
            {meta.pinStyle === 'diamonds' && meta.pinHex && (
              <g transform="translate(77, 38)">
                <polygon points="0,-3.5 3.5,0 0,3.5 -3.5,0" fill={meta.pinHex} />
                <polygon points="5,2.5 8,5.5 5,8.5 2,5.5" fill={meta.pinHex} />
              </g>
            )}
          </>
        )}

        {/* School Tier Corner Accent */}
        <rect x="0" y="116" width="120" height="4" fill={accentColor} />
      </svg>
    </div>
  );
};
