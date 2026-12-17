import { sanitizeSponsorData, sponsorsForStage, type SponsorData, type SponsorDef } from '../data/sponsor';

/**
 * Sponsor peta diambil sekali saat game dibuka (bareng konten tambahan).
 * Gagal ambil = peta tampil tanpa sponsor, game tetap jalan.
 */
let sponsorData: SponsorData = sanitizeSponsorData(null);

export function applySponsorData(raw: unknown): void {
  sponsorData = sanitizeSponsorData(raw);
}

export async function loadSponsor(): Promise<void> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 2500);
  try {
    const res = await fetch('/api/sponsor', { cache: 'no-store', signal: ctrl.signal });
    if (!res.ok) return;
    applySponsorData(await res.json());
  } catch {
    // Server tidak terjangkau: tanpa sponsor.
  } finally {
    window.clearTimeout(timer);
  }
}

export function getSponsorsForStage(stage: number): SponsorDef[] {
  return sponsorsForStage(sponsorData, stage);
}
