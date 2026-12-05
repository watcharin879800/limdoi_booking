import { cache } from 'react';
import { API_URL } from './api';
import type { Campsite, Post, SiteInfo } from './types';

// ข้อมูลที่หน้าเว็บดึงจาก API ฝั่ง server (ได้ข้อมูลล่าสุดทุกครั้ง)
// ถ้า API ล่ม หน้าเว็บยังเปิดได้ โดยใช้ค่าเริ่มต้นแทน

export const DEFAULT_SITE: SiteInfo = {
  name: 'Limdoi Camping',
  tagline: 'ลานกางเต็นท์ท่ามกลางธรรมชาติ',
  heroImageUrl: '',
  about: '',
  aboutImageUrl: '',
  highlights: [],
  checkInTime: '',
  checkOutTime: '',
  address: '',
  mapUrl: '',
  phone: '',
  lineId: '',
  lineUrl: '',
  facebookUrl: '',
};

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// cache: หลายส่วนของหน้าเดียวกันเรียกซ้ำได้ แต่ยิง API ครั้งเดียวต่อ request
export const getSite = cache(async (): Promise<SiteInfo> => {
  return { ...DEFAULT_SITE, ...(await get<SiteInfo>('/settings/site')) };
});

export async function getCampsites(): Promise<Campsite[]> {
  return (await get<Campsite[]>('/campsites')) ?? [];
}

export async function getPosts(limit = 12): Promise<Post[]> {
  return (await get<Post[]>(`/posts?limit=${limit}`)) ?? [];
}

export function getPost(id: string): Promise<Post | null> {
  return get<Post>(`/posts/${encodeURIComponent(id)}`);
}
