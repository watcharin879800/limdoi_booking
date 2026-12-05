export type BookingStatus =
  | 'PENDING_PAYMENT'
  | 'AWAITING_VERIFICATION'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface CampsiteImage {
  id: string;
  url: string;
}

export interface Campsite {
  id: string;
  name: string;
  description: string;
  pricePerNight: number;
  weekendPrice: number | null;
  maxGuests: number;
  images: CampsiteImage[];
}

export interface Equipment {
  id: string;
  name: string;
  description: string;
  pricePerNight: number;
  stock: number;
  imageUrl: string | null;
}

export interface DayAvailability {
  date: string;
  booked: boolean;
  available: boolean;
  price: number;
  closed: boolean;
  note: string;
  past: boolean;
}

export interface Quote {
  nights: number;
  perNight: { date: string; price: number; note: string }[];
  campsiteAmount: number;
  items: { equipmentId: string; name: string; quantity: number; pricePerNight: number; amount: number }[];
  equipmentAmount: number;
  totalAmount: number;
  available: boolean;
  problems: string[];
}

export interface Payment {
  id: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewNote: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  code: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  contactName: string;
  phone: string;
  email: string;
  note: string;
  campsiteAmount: number;
  equipmentAmount: number;
  totalAmount: number;
  status: BookingStatus;
  expiresAt: string | null;
  createdAt: string;
  campsite: { id: string; name: string; images: CampsiteImage[] };
  items: { id: string; name: string; quantity: number; pricePerNight: number; amount: number }[];
  payments: Payment[];
}

export interface Customer {
  id: string;
  displayName: string;
  pictureUrl: string | null;
  email: string | null;
  phone: string | null;
}

export interface PaymentInfo {
  bankName: string;
  accountName: string;
  accountNumber: string;
  promptPay: string;
  note: string;
}

export interface Highlight {
  icon: string;
  title: string;
  detail: string;
}

export interface SiteInfo {
  name: string;
  tagline: string;
  heroImageUrl: string;
  about: string;
  aboutImageUrl: string;
  highlights: Highlight[];
  checkInTime: string;
  checkOutTime: string;
  address: string;
  mapUrl: string;
  phone: string;
  lineId: string;
  lineUrl: string;
  facebookUrl: string;
}

export interface Post {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  coverUrl: string | null;
  eventStart: string | null;
  eventEnd: string | null;
  pinned: boolean;
  publishedAt: string | null;
  createdAt: string;
}
