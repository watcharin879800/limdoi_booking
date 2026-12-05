'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '@/lib/api';
import type { Customer } from '@/lib/types';

const LIFF_ID = process.env.NEXT_PUBLIC_LIFF_ID ?? '';

interface AuthState {
  // guest = ยังไม่ได้ login (ดูหน้าเว็บได้ แต่จองไม่ได้)
  status: 'loading' | 'guest' | 'ready' | 'error';
  customer: Customer | null;
  error: string | null;
  inLine: boolean;
  login: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

async function loadLiff() {
  const liff = (await import('@line/liff')).default;
  await liff.init({ liffId: LIFF_ID });
  return liff;
}

// หน้าเว็บเปิดดูได้โดยไม่ต้อง login
// - เปิดในแอป LINE: login ให้อัตโนมัติ
// - เปิดในเบราว์เซอร์: login เมื่อกดปุ่ม (ตอนจอง / ดูการจองของฉัน)
// - ไม่มี NEXT_PUBLIC_LIFF_ID (ทดสอบบนคอม): ใช้ login จำลองของ API
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthState['status']>('loading');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inLine, setInLine] = useState(false);

  const finish = useCallback(async (token: string) => {
    tokenStore.set(token);
    setCustomer(await api<Customer>('/me'));
    setStatus('ready');
  }, []);

  const fail = useCallback((e: unknown) => {
    setError(e instanceof Error ? e.message : String(e));
    setStatus('error');
  }, []);

  const refresh = useCallback(async () => {
    setCustomer(await api<Customer>('/me'));
  }, []);

  const login = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      if (LIFF_ID) {
        const liff = await loadLiff();
        if (!liff.isLoggedIn()) {
          liff.login({ redirectUri: window.location.href });
          return;
        }
        const idToken = liff.getIDToken();
        if (!idToken) throw new Error('ไม่ได้รับ ID token จาก LINE (ตรวจว่าเปิด scope openid แล้ว)');
        await finish((await api<{ token: string }>('/auth/line', { method: 'POST', json: { idToken } })).token);
      } else {
        await finish((await api<{ token: string }>('/auth/dev', { method: 'POST', json: { name: 'ทดสอบ' } })).token);
      }
    } catch (e) {
      fail(e);
    }
  }, [finish, fail]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      // token เดิมยังใช้ได้
      if (tokenStore.get()) {
        try {
          const me = await api<Customer>('/me');
          if (cancelled) return;
          setCustomer(me);
          setStatus('ready');
          if (LIFF_ID) setInLine((await loadLiff()).isInClient());
          return;
        } catch {
          tokenStore.clear();
        }
      }
      if (!LIFF_ID) {
        if (!cancelled) setStatus('guest');
        return;
      }
      const liff = await loadLiff();
      if (cancelled) return;
      setInLine(liff.isInClient());
      // กลับมาจากหน้า login ของ LINE หรือเปิดในแอป LINE
      if (liff.isLoggedIn() || liff.isInClient()) await login();
      else setStatus('guest');
    }
    init().catch((e) => !cancelled && fail(e));
    return () => {
      cancelled = true;
    };
  }, [login, fail]);

  return <AuthContext value={{ status, customer, error, inLine, login, refresh }}>{children}</AuthContext>;
}

export function RequireLogin({ children, message }: { children: React.ReactNode; message?: string }) {
  const { status, error, login } = useAuth();
  if (status === 'ready') return <>{children}</>;
  if (status === 'loading')
    return <p className="rounded-2xl bg-white p-6 text-center text-stone-500">กำลังเข้าสู่ระบบ…</p>;
  return (
    <div className="space-y-3 rounded-2xl bg-white p-6 text-center shadow-sm">
      {status === 'error' && (
        <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">เข้าสู่ระบบไม่สำเร็จ: {error}</p>
      )}
      <p className="text-stone-600">{message ?? 'เข้าสู่ระบบด้วย LINE เพื่อดำเนินการต่อ'}</p>
      <button
        type="button"
        onClick={() => void login()}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#06c755] px-6 py-3 font-semibold text-white hover:bg-[#05b34c]"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
          <path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.6 1.1-.5 6-3.5 8.1-6 1.5-1.6 1.9-3.2 1.9-4.9 0-4.4-4.5-8-10-8Z" />
        </svg>
        {LIFF_ID ? 'เข้าสู่ระบบด้วย LINE' : 'เข้าสู่ระบบ (โหมดทดสอบ)'}
      </button>
    </div>
  );
}
