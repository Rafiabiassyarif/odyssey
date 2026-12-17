import React, { useCallback, useEffect, useState } from 'react';
import { Award, RefreshCw, Star, Trophy } from 'lucide-react';
import type { LeaderboardEntry, PlayerProfile, SchoolTier, SubjectId } from '../types/game';
import { getSubjectById, SUBJECTS } from '../data/curriculum';
import { StudentAvatar } from './StudentAvatar';
import { soundFx } from '../utils/sound';
import { getTotalStages } from '../data/stageContent';

// Server hanya mengirim hash id (bukan id asli); hitung hash yang sama untuk menandai "KAMU".
async function leaderboardPublicKey(id: string): Promise<string | null> {
  try {
    if (!globalThis.crypto?.subtle) return null;
    const data = new TextEncoder().encode(`odyssey-lb:${id}`);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 24);
  } catch {
    return null;
  }
}

interface LeaderboardScreenProps {
  profile: PlayerProfile;
  onBack: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ profile, onBack }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [tierFilter, setTierFilter] = useState<'ALL' | SchoolTier>('ALL');
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectId>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [myKey, setMyKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void leaderboardPublicKey(profile.id).then((key) => {
      if (!cancelled) setMyKey(key);
    });
    return () => {
      cancelled = true;
    };
  }, [profile.id]);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (tierFilter !== 'ALL') params.set('tier', tierFilter);
      if (subjectFilter !== 'ALL') params.set('subject', subjectFilter);
      const res = await fetch(`/api/leaderboard?${params.toString()}`);
      if (!res.ok) throw new Error('Gagal memuat data leaderboard');
      const data = await res.json();
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setError('Tidak dapat terhubung ke server peringkat global saat ini.');
    } finally {
      setLoading(false);
    }
  }, [tierFilter, subjectFilter]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const topThree = entries.slice(0, 3);
  const myRankIndex = myKey ? entries.findIndex((e) => e.id === myKey) : -1;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Papan Peringkat
        </h1>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              fetchLeaderboard();
            }}
            className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 font-mono text-sm font-bold uppercase tracking-wider whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              onBack();
            }}
            className="jrpg-btn-gold inline-flex min-h-[44px] items-center px-4 py-2 font-mono text-sm font-extrabold uppercase tracking-wider whitespace-nowrap"
          >
            Kembali ke Peta
          </button>
        </div>
      </div>

      <div className="jrpg-gold-rule mb-6" />

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: 'Semua Jenjang' },
              { id: 'SD', label: 'SD · 4–6' },
              { id: 'SMP', label: 'SMP · 7–9' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundFx.click();
                setTierFilter(tab.id);
              }}
              className={`min-h-[44px] border px-3.5 py-2 font-mono text-sm font-bold uppercase tracking-wide transition-colors whitespace-nowrap ${
                tierFilter === tab.id
                  ? 'border-amber-300 bg-amber-400 text-[#070D17] [text-shadow:none]'
                  : 'border-white/16 bg-[#230E62]/60 text-slate-300 hover:border-amber-400/50 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="subject-filter" className="font-mono text-sm font-bold uppercase tracking-wider text-slate-400">
            Mapel
          </label>
          <select
            id="subject-filter"
            value={subjectFilter}
            onChange={(e) => {
              soundFx.click();
              setSubjectFilter(e.target.value as 'ALL' | SubjectId);
            }}
            className="min-h-[44px] max-w-full border border-white/18 bg-[#230E62]/68 px-3 py-2 font-mono text-sm font-semibold text-white outline-none focus:border-amber-400"
          >
            <option value="ALL">Semua Mata Pelajaran</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TOP 3 HALL OF CHAMPIONS PLAQUES */}
      {!loading && topThree.length > 0 && (
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {topThree.map((entry, index) => {
            const rank = index + 1;
            const rankLabelColor =
              rank === 1 ? 'text-amber-300' : rank === 2 ? 'text-slate-200' : 'text-orange-300';
            const subInfo = getSubjectById(entry.subject);
            const isMe = myKey !== null && entry.id === myKey;

            return (
              <div
                key={entry.id}
                className="jrpg-frame flex flex-col items-center p-5 text-center"
              >
                <div className={`flex items-center gap-1.5 font-mono text-sm font-bold uppercase tracking-[0.14em] ${rankLabelColor}`}>
                  {rank === 1 ? <Trophy className="h-4 w-4" /> : <Award className="h-4 w-4" />}
                  <span>PERINGKAT #{rank}</span>
                </div>

                <div className="jrpg-portrait-bezel my-3 flex h-[116px] w-[108px] items-end justify-center overflow-hidden">
                  <StudentAvatar tier={entry.tier} customization={entry.customization} size={108} />
                </div>

                <div className="font-display text-lg font-extrabold tracking-tight text-white">
                  {entry.name} {isMe && <span className="font-mono text-sm text-amber-300">· KAMU</span>}
                </div>
                <div className="mt-0.5 text-sm text-slate-400">
                  {entry.schoolName} · {entry.tier} Kelas {entry.grade} ·{' '}
                  <span className="text-sky-300">{subInfo.shortName}</span>
                </div>

                <div className="mt-4 grid w-full grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-3 font-mono text-sm tabular-nums">
                  <div>
                    <div className="text-sm uppercase tracking-wider text-slate-400">Skor</div>
                    <div className="font-bold text-amber-300">{entry.score.toLocaleString('id-ID')}</div>
                  </div>
                  <div>
                    <div className="text-sm uppercase tracking-wider text-slate-400">Stage</div>
                    <div className="font-bold text-white">{entry.highestLevel}/{getTotalStages()}</div>
                  </div>
                  <div>
                    <div className="text-sm uppercase tracking-wider text-slate-400">Akurasi</div>
                    <div className="font-bold text-emerald-300">{entry.accuracy}%</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL TABULAR LEADERBOARD */}
      <div className="jrpg-frame overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 font-mono text-sm text-slate-300">
          <span className="font-bold text-white">Pelajar ({entries.length})</span>
          {myRankIndex >= 0 && (
            <span className="font-bold text-amber-300 tabular-nums">
              Peringkatmu #{myRankIndex + 1}
            </span>
          )}
        </div>

        {error && <div className="p-6 text-center text-sm text-red-300">{error}</div>}

        {loading && !error && (
          <div className="p-8 text-center font-mono text-sm uppercase tracking-wider text-slate-400">
            Memuat peringkat global...
          </div>
        )}

        {!loading && !error && entries.length === 0 && (
          <div className="p-8 text-center text-sm text-slate-400">
            Belum ada pelajar pada filter ini. Jadilah yang pertama menaklukkan pulau.
          </div>
        )}

        {!loading && !error && entries.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/12 bg-[#1D0C4F]/60 font-mono text-sm uppercase tracking-wider text-slate-300">
                  <th className="px-5 py-3 font-bold">#</th>
                  <th className="px-4 py-3 font-bold">Pelajar</th>
                  <th className="px-4 py-3 font-bold">Jenjang</th>
                  <th className="px-4 py-3 font-bold">Mapel</th>
                  <th className="px-4 py-3 text-right font-bold">Stage</th>
                  <th className="px-4 py-3 text-right font-bold">Bintang</th>
                  <th className="px-4 py-3 text-right font-bold">Akurasi</th>
                  <th className="px-5 py-3 text-right font-bold">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {entries.map((entry, idx) => {
                  const isMe = myKey !== null && entry.id === myKey;
                  const sub = getSubjectById(entry.subject);
                  return (
                    <tr
                      key={entry.id}
                      className={`transition-colors ${
                        isMe ? 'bg-amber-500/12' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="px-5 py-3 font-mono text-sm font-bold text-slate-300 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="jrpg-portrait-bezel flex h-10 w-10 shrink-0 items-end justify-center overflow-hidden">
                            <StudentAvatar tier={entry.tier} customization={entry.customization} size={40} />
                          </div>
                          <div>
                            <div className="font-display font-bold text-white">
                              {entry.name}{' '}
                              {isMe && <span className="font-mono text-sm text-amber-300">· KAMU</span>}
                            </div>
                            <div className="text-sm text-slate-400">{entry.schoolName}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-slate-200 whitespace-nowrap">
                        {entry.tier} {entry.grade}
                      </td>
                      <td className="px-4 py-3 text-sm text-sky-300 whitespace-nowrap">{sub.shortName}</td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-bold text-white tabular-nums">
                        {entry.highestLevel}/{getTotalStages()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-amber-300 tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {entry.totalStars}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                        {entry.accuracy}%
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-sm font-bold text-amber-300 tabular-nums">
                        {entry.score.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
