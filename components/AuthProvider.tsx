'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '@/lib/api';
import type { Customer } from '@/lib/types';

const LIFF_ID = process.env.NEXT_PUBLIC_LIFF_ID ?? '';

interface AuthState {
  status: 'loading' | 'ready' | 'error';
  customer: Customer | null;
  error: string | null;
  inLine: boolean;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

// เปิดผ่าน LINE: ใช้ LIFF login อัตโนมัติ
// ไม่มี NEXT_PUBLIC_LIFF_ID (ทดสอบบนคอม): ใช้ login จำลองของ API
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthState['status']>('loading');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inLine, setInLine] = useState(false);

  const refresh = useCallback(async () => {
    setCustomer(await api<Customer>('/me'));
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function login() {
      try {
        // ใช้ token เดิมถ้ายังใช้ได้
        if (tokenStore.get()) {
          try {
            const me = await api<Customer>('/me');
            if (!cancelled) {
              setCustomer(me);
              setStatus('ready');
            }
            if (!LIFF_ID) return;
          } catch {
            tokenStore.clear();
          }
        }

        let token: string;
        if (LIFF_ID) {
          const liff = (await import('@line/liff')).default;
          await liff.init({ liffId: LIFF_ID });
          if (!cancelled) setInLine(liff.isInClient());
          if (!liff.isLoggedIn()) {
            liff.login({ redirectUri: window.location.href });
            return;
          }
          if (tokenStore.get()) return;
          const idToken = liff.getIDToken();
          if (!idToken) throw new Error('ไม่ได้รับ ID token จาก LINE (ตรวจว่าเปิด scope openid แล้ว)');
          ({ token } = await api<{ token: string }>('/auth/line', { method: 'POST', json: { idToken } }));
        } else {
          ({ token } = await api<{ token: string }>('/auth/dev', { method: 'POST', json: { name: 'ทดสอบ' } }));
        }
        tokenStore.set(token);
        const me = await api<Customer>('/me');
        if (!cancelled) {
          setCustomer(me);
          setStatus('ready');
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e));
          setStatus('error');
        }
      }
    }
    void login();
    return () => {
      cancelled = true;
    };
  }, []);

  return <AuthContext value={{ status, customer, error, inLine, refresh }}>{children}</AuthContext>;
}

export function RequireLogin({ children }: { children: React.ReactNode }) {
  const { status, error } = useAuth();
  if (status === 'loading') return <p className="p-6 text-center text-stone-500">กำลังเข้าสู่ระบบด้วย LINE…</p>;
  if (status === 'error')
    return (
      <div className="m-4 rounded-xl bg-rose-50 p-4 text-rose-700">
        <p className="font-semibold">เข้าสู่ระบบไม่สำเร็จ</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  return <>{children}</>;
}
