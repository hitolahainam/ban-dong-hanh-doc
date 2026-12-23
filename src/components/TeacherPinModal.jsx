import { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';

const TEACHER_PIN = '1234';

export default function TeacherPinModal({ open, onSuccess, onClose }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === TEACHER_PIN) {
      setPin('');
      setError('');
      onSuccess();
    } else {
      setError('Mã PIN chưa đúng. Thử lại nhé!');
      setPin('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm rounded-3xl p-6 shadow-2xl border-2 space-y-5"
        style={{
          backgroundColor: 'var(--bg-card)',
          color: 'var(--text-main)',
          borderColor: 'var(--accent)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-extrabold text-lg">Khu vực Giáo viên</h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Nhập mã PIN 4 số để mở khóa
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-black/10 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            value={pin}
            onChange={(e) => {
              setError('');
              setPin(e.target.value.replace(/\D/g, ''));
            }}
            placeholder="••••"
            className="w-full text-center text-3xl tracking-[0.6em] font-extrabold py-3.5 rounded-2xl border-2 focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: error ? '#dc2626' : 'var(--accent)',
            }}
          />

          {error && <p className="text-xs font-bold text-red-600 text-center">{error}</p>}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-white cursor-pointer transition active:scale-[0.98]"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <ShieldCheck className="w-5 h-5" />
            <span>Mở khóa trang Giáo viên</span>
          </button>

          <p className="text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
            Mã PIN mặc định để demo: <strong>1234</strong>
          </p>
        </form>
      </div>
    </div>
  );
}