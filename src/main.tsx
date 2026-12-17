import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {loadKontenTambahan} from './utils/kontenTambahanRuntime';
import {loadSponsor} from './utils/sponsorRuntime';

// Setelah deploy, chunk lama hilang: Vite memicu event ini. Muat ulang sekali (maks 1x per menit).
window.addEventListener('vite:preloadError', (event) => {
  try {
    const key = 'odyssey:chunk-reload';
    const last = Number(sessionStorage.getItem(key) || 0);
    if (!last || Date.now() - last > 60_000) {
      sessionStorage.setItem(key, String(Date.now()));
      event.preventDefault();
      window.location.reload();
    }
  } catch {
    // sessionStorage tidak tersedia: biarkan error ditangani ErrorBoundary.
  }
});

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error) {
    console.error('Terjadi gangguan saat menampilkan aplikasi:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#070D17] px-6 text-center text-slate-100">
          <div className="max-w-md rounded-xl border border-amber-400/40 bg-[#0D1A2D] p-6 shadow-2xl">
            <h1 className="text-xl font-extrabold text-amber-300">
              Tampilan Sedang Mengalami Gangguan
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              Progres belajarmu tetap aman. Silakan muat ulang halaman untuk melanjutkan petualangan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300"
            >
              Muat Ulang Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

if (import.meta.env.DEV && location.hash.startsWith('#chibi')) {
  // Dev-only character lineup for tuning the procedural chibi students
  import('./dev/chibiPreview').then(({mountChibiPreview}) =>
    mountChibiPreview(document.getElementById('root')!)
  );
} else {
  // Stage & karakter buatan admin serta sponsor peta dipasang dulu, baru game digambar.
  void Promise.allSettled([loadKontenTambahan(), loadSponsor()]).finally(() => {
    createRoot(document.getElementById('root')!).render(
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    );
  });
}
