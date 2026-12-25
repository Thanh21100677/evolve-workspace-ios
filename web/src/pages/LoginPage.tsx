import { ArrowRight, Lock, Mail, Server, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ServerConfigModal } from '@/components/common/ServerConfigModal';
import { getServerBaseUrl, isNativePlatform } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const DEMO_ACCOUNTS = [
  { email: 'an@evolve.dev', label: 'An (Owner)', desc: 'Toàn quyền quản trị' },
  { email: 'binh@evolve.dev', label: 'Bình (Member)', desc: 'Thành viên chính' },
  { email: 'nam@evolve.dev', label: 'Nam (Viewer)', desc: 'Chỉ xem & bình luận' },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { login, loading } = useAuthStore();
  const [email, setEmail] = useState('an@evolve.dev');
  const [password, setPassword] = useState('password123');
  const [serverModal, setServerModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Đăng nhập thành công!');
      navigate('/');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0e131f] p-4 pt-safe pb-safe">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141b2b] p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8B07C]/30 bg-[#E8B07C]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E8B07C]">
              <Sparkles className="h-3 w-3" /> Linear × Notion × Monday
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold text-brand-gradient">EVOLVE</h1>
            <p className="mt-1 text-xs text-slate-400">Đăng nhập vào không gian làm việc nhóm của bạn</p>
          </div>

          <button
            type="button"
            onClick={() => setServerModal(true)}
            title="Cấu hình địa chỉ máy chủ API (cho Mobile APK)"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-[#0b101b] text-slate-300 hover:border-[#E8B07C]/50 hover:text-[#E8B07C]"
          >
            <Server className="h-4 w-4" />
          </button>
        </div>

        {(isNativePlatform() || getServerBaseUrl()) && (
          <button
            type="button"
            onClick={() => setServerModal(true)}
            className="mb-4 flex w-full items-center justify-between rounded-xl border border-[#7CC6E8]/25 bg-[#7CC6E8]/10 px-3 py-2 text-left text-[11px] text-[#D5EFF4]"
          >
            <span className="truncate">Server API: {getServerBaseUrl() || 'Mặc định'}</span>
            <span className="shrink-0 font-semibold text-[#E8B07C]">Đổi</span>
          </button>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
                placeholder="name@evolve.dev"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Mật khẩu</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E8B07C] py-2.5 text-sm font-bold text-[#0b101b] transition hover:bg-[#f0be8f] disabled:opacity-50"
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick demo account switcher */}
        <div className="mt-6 border-t border-white/8 pt-4">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Chọn nhanh tài khoản demo (pass: password123)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('password123');
                }}
                className={`rounded-xl border p-2 text-left transition ${
                  email === acc.email
                    ? 'border-[#E8B07C]/60 bg-[#E8B07C]/10'
                    : 'border-white/8 bg-[#0b101b] hover:border-white/20'
                }`}
              >
                <div className="text-[11px] font-semibold text-white">{acc.label}</div>
                <div className="truncate text-[10px] text-slate-400">{acc.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-semibold text-[#E8B07C] hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>

      <ServerConfigModal open={serverModal} onClose={() => setServerModal(false)} />
    </div>
  );
}
