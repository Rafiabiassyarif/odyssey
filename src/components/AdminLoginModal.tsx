import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

interface AdminLoginModalProps {
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  onClose,
  onLoginSuccess,
}) => {
  const [checkingConfig, setCheckingConfig] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [configReason, setConfigReason] = useState<string>('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/login', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!active) return;
        const data = (await res.json().catch(() => null)) as {
          configured?: boolean;
          authenticated?: boolean;
          error?: string;
        } | null;

        if (data?.authenticated) {
          onLoginSuccess();
          return;
        }
        if (data && data.configured === false) {
          setConfigured(false);
          setConfigReason(data.error || 'Admin belum diatur');
        } else {
          setConfigured(true);
          setConfigReason('');
        }
      } catch {
        if (!active) return;
        setConfigured(false);
        setConfigReason('Tidak dapat memeriksa layanan admin saat ini.');
      } finally {
        if (active) setCheckingConfig(false);
      }
    })();

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, onLoginSuccess]);

  const isEmbeddedFrame = () => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return true;
    }
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!configured || submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, embedded: isEmbeddedFrame() }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (res.ok && data?.ok) {
        const verifyRes = await fetch('/api/admin/session', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!verifyRes.ok) {
          setErrorMsg(
            'Cookie sesi admin diblokir oleh browser. Izinkan cookie untuk situs ini atau buka aplikasi di tab baru.'
          );
          return;
        }
        setPassword('');
        onLoginSuccess();
        return;
      }

      if (res.status === 503 && data?.error) {
        setConfigured(false);
        setConfigReason(data.error);
      }
      setErrorMsg(data?.error || 'Username atau password salah');
    } catch {
      setErrorMsg('Gagal menghubungi server. Coba lagi sebentar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12063A]/80 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-[32px] border-4 border-[#1A1240] bg-[#34198C] text-white shadow-[0_10px_0_#1A1240] p-6 pt-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 shrink-0 -rotate-6 rounded-2xl bg-[#FFC93C] border-[3px] border-[#1A1240] shadow-[0_4px_0_#1A1240] flex items-center justify-center text-[#1A1240]">
              <Lock className="w-7 h-7" strokeWidth={2.75} />
            </div>
            <div>
              <h2 id="admin-login-title" className="font-display text-2xl font-bold text-[#FFC93C]">
                Mode Admin
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-white/75">
                Khusus guru & pengelola 🔑
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir masuk admin"
            className="jrpg-btn-crimson inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {checkingConfig ? (
          <div className="py-8 text-center text-base font-bold text-white/80">
            ⏳ Sebentar...
          </div>
        ) : !configured ? (
          <div className="space-y-4">
            <div
              role="alert"
              className="rounded-2xl border-[3px] border-[#1A1240] bg-[#FF9F43] px-4 py-3 text-sm text-[#1A1240] font-extrabold"
            >
              {configReason || 'Admin belum diatur'}
            </div>
            <p className="text-sm font-semibold text-white/80 leading-relaxed">
              Atur environment variable <span className="font-mono text-[#FFC93C]">ADMIN_USERNAME</span> dan{' '}
              <span className="font-mono text-[#FFC93C]">ADMIN_PASSWORD</span> di server untuk mengaktifkan Mode Admin.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] rounded-2xl border-[3px] border-[#1A1240] bg-[#5634C4] px-5 py-2 text-base font-extrabold text-white shadow-[0_4px_0_#1A1240] transition hover:-translate-y-0.5 hover:bg-[#6542D6] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC93C]"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username-input"
                className="block font-display text-base font-bold text-white mb-1.5"
              >
                👤 Username
              </label>
              <input
                id="admin-username-input"
                type="text"
                autoComplete="username"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={submitting}
                className="min-h-[48px] w-full rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] px-4 py-2 text-base font-bold text-white placeholder-white/45 shadow-[inset_0_3px_0_rgba(0,0,0,0.25)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC93C]"
                placeholder="Ketik username"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password-input"
                className="block font-display text-base font-bold text-white mb-1.5"
              >
                🔒 Password
              </label>
              <div className="relative">
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  className="min-h-[48px] w-full rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] pl-4 pr-14 py-2 text-base font-bold text-white placeholder-white/45 shadow-[inset_0_3px_0_rgba(0,0,0,0.25)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC93C]"
                  placeholder="Ketik password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A1240] bg-[#5634C4] text-white hover:bg-[#6542D6] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC93C]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-2xl border-[3px] border-[#1A1240] bg-[#E0245A] px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#1A1240]"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="min-h-[48px] rounded-2xl border-[3px] border-[#1A1240] bg-[#5634C4] px-5 py-2 text-base font-extrabold text-white shadow-[0_4px_0_#1A1240] transition hover:-translate-y-0.5 hover:bg-[#6542D6] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC93C]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting || !username.trim() || !password}
                title={
                  !username.trim() || !password
                    ? 'Isi username dan password dulu'
                    : undefined
                }
                className="min-h-[48px] rounded-2xl border-[3px] border-[#1A1240] bg-[#FFC93C] px-5 py-2 text-base font-extrabold text-[#1A1240] shadow-[0_4px_0_#1A1240] transition hover:-translate-y-0.5 hover:bg-[#FFD866] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240] disabled:translate-y-0 disabled:bg-[#2A1373] disabled:text-white/45 disabled:shadow-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC93C]"
              >
                {submitting ? '⏳ Cek...' : '🚀 Masuk'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
