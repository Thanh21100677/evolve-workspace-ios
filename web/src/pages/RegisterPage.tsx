import { ArrowRight, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, loading } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      toast.success('Đăng ký thành công! Đã tạo sẵn Workspace cá nhân.');
      navigate('/');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Đăng ký thất bại');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0e131f] p-4 pt-safe pb-safe">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141b2b] p-6 shadow-2xl sm:p-8">
        <h1 className="font-display text-3xl font-bold text-brand-gradient">EVOLVE</h1>
        <p className="mt-1 text-xs text-slate-400">Tạo tài khoản mới để quản lý công việc & tài liệu nhóm</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Họ và tên</label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Đình Thanh"
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@evolve.dev"
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Mật khẩu (tối thiểu 6 ký tự)</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E8B07C] py-2.5 text-sm font-bold text-[#0b101b] hover:bg-[#f0be8f] disabled:opacity-50"
          >
            {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-[#E8B07C] hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
