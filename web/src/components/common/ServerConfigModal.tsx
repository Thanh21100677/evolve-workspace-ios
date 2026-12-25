import { CheckCircle2, Loader2, Server, Wifi, X, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  LAN_WIFI_SERVER,
  PUBLIC_HTTPS_SERVER,
  getServerBaseUrl,
  setServerBaseUrl,
  testServerConnection,
} from '@/lib/api';

export function ServerConfigModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [url, setUrl] = useState(() => getServerBaseUrl() || PUBLIC_HTTPS_SERVER);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const handleTest = async () => {
    setTesting(true);
    setResult(null);
    const res = await testServerConnection(url);
    setResult(res);
    setTesting(false);
  };

  const handleSave = () => {
    setServerBaseUrl(url);
    toast.success('Đã lưu địa chỉ máy chủ API');
    onClose();
  };

  const handleReset = () => {
    setServerBaseUrl('');
    setUrl('');
    toast.success('Đã khôi phục chế độ mặc định');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141b2b] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8B07C]/15 text-[#E8B07C]">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-white">Cấu hình Máy chủ API</h3>
              <p className="text-xs text-slate-400">Dùng cho Android APK kết nối LAN hoặc Server Cloud</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Địa chỉ API Server</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={PUBLIC_HTTPS_SERVER}
              className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#E8B07C] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setUrl(PUBLIC_HTTPS_SERVER)}
                className="rounded-lg border border-[#E8B07C]/30 bg-[#E8B07C]/10 px-2.5 py-1 text-[11px] font-medium text-[#E8B07C] hover:bg-[#E8B07C]/20"
              >
                Online 4G/HTTPS (Mặc định)
              </button>
              <button
                type="button"
                onClick={() => setUrl(LAN_WIFI_SERVER)}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10"
              >
                LAN Wi-Fi nhà (192.168.1.176)
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Mặc định Android APK trỏ sẵn về <code className="text-[#D5EFF4]">{PUBLIC_HTTPS_SERVER}</code> để dùng
              trên cả 4G và Wi-Fi ở bất kỳ đâu.
            </p>
          </div>

          {result && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                result.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {result.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
              <span>{result.message}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50"
            >
              {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wifi className="h-3.5 w-3.5" />}
              Kiểm tra kết nối
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl px-3 py-2 text-xs text-slate-400 hover:text-white"
              >
                Mặc định
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-xl bg-[#E8B07C] px-4 py-2 text-xs font-semibold text-[#0b101b] hover:bg-[#f0be8f]"
              >
                Lưu lại
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
