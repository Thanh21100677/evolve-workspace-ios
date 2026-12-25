import { Capacitor } from '@capacitor/core';

const TOKEN_KEY = 'evolve_jwt_token';
const WORKSPACE_KEY = 'evolve_workspace_id';
const SERVER_URL_KEY = 'evolve_server_url';

// Default public HTTPS URL (Tailscale Funnel) for Android APK so it works on 4G/Wi-Fi anywhere!
export const PUBLIC_HTTPS_SERVER = 'https://desktop-99g4oqt.tail958814.ts.net';
export const LAN_WIFI_SERVER = 'http://192.168.1.176:4000';
const DEFAULT_NATIVE_SERVER = import.meta.env.VITE_API_URL || PUBLIC_HTTPS_SERVER;

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getServerBaseUrl(): string {
  const saved = localStorage.getItem(SERVER_URL_KEY)?.trim();
  if (saved) return saved.replace(/\/+$/, '');
  if (isNativePlatform()) return DEFAULT_NATIVE_SERVER.replace(/\/+$/, '');
  if (import.meta.env.VITE_API_URL) return String(import.meta.env.VITE_API_URL).replace(/\/+$/, '');
  return '';
}

export function setServerBaseUrl(url: string) {
  const clean = url.trim().replace(/\/+$/, '');
  if (!clean) localStorage.removeItem(SERVER_URL_KEY);
  else localStorage.setItem(SERVER_URL_KEY, clean);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getSavedWorkspaceId(): string | null {
  return localStorage.getItem(WORKSPACE_KEY);
}

export function setSavedWorkspaceId(id: string | null) {
  if (id) localStorage.setItem(WORKSPACE_KEY, id);
  else localStorage.removeItem(WORKSPACE_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { workspaceId?: string | null } = {},
): Promise<T> {
  const base = getServerBaseUrl();
  const url = `${base}/api${path.startsWith('/') ? path : `/${path}`}`;
  const token = getToken();
  const workspaceId = options.workspaceId !== undefined ? options.workspaceId : getSavedWorkspaceId();

  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (workspaceId) {
    headers.set('X-Workspace-Id', workspaceId);
  }

  let res: Response;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    throw new ApiError(
      `Không thể kết nối tới máy chủ API (${base || window.location.origin}). Hãy kiểm tra server đã bật hoặc cấu hình Server URL.`,
      0,
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data?.error || `Lỗi máy chủ (${res.status})`, res.status);
  }
  return data as T;
}

export async function testServerConnection(baseUrl: string): Promise<{ ok: boolean; latencyMs: number; message: string }> {
  const clean = baseUrl.trim().replace(/\/+$/, '');
  const url = `${clean}/api/health`;
  const start = performance.now();
  try {
    const res = await fetch(url, { method: 'GET' });
    const latencyMs = Math.round(performance.now() - start);
    if (!res.ok) return { ok: false, latencyMs, message: `HTTP ${res.status}` };
    const data = await res.json();
    if (data.status === 'ok') return { ok: true, latencyMs, message: `Kết nối thành công (${latencyMs}ms)` };
    return { ok: false, latencyMs, message: 'Server phản hồi không hợp lệ' };
  } catch {
    return { ok: false, latencyMs: 0, message: 'Không thể kết nối tới địa chỉ này' };
  }
}
