import {
  CLOSE_HOUR,
  OPEN_HOUR,
  PEAK_END,
  PEAK_START,
  type Field,
} from "@/data/fields";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "expired";

export interface SelectedAddon {
  id: string;
  label: string;
  price: number;
  qty: number;
}

export interface Booking {
  id: string;
  fieldId: string;
  fieldName: string;
  date: string; // yyyy-mm-dd
  hours: number[]; // start hours, e.g. [18, 19]
  customerName: string;
  fieldTotal: number;
  addons: SelectedAddon[];
  addonTotal: number;
  total: number;
  status: BookingStatus;
  openForSplit: boolean;
  playersNeeded: number;
  createdAt: number;
  expiresAt: number; // pending payment deadline (ms)
}

export const PAYMENT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function isPeakHour(hour: number): boolean {
  return hour >= PEAK_START && hour < PEAK_END;
}

export function hourPrice(field: Field, hour: number): number {
  return isPeakHour(hour) ? field.peakPrice : field.basePrice;
}

export function allHours(): number[] {
  const hours: number[] = [];
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) hours.push(h);
  return hours;
}

export function formatHour(h: number): string {
  return `${String(h).padStart(2, "0")}:00`;
}

export function formatSlot(h: number): string {
  return `${formatHour(h)} - ${formatHour(h + 1)}`;
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatTHB(n: number): string {
  return new Intl.NumberFormat("th-TH").format(n);
}

// Deterministic pseudo-random "already booked" slots so the demo feels alive.
export function getOccupiedHours(fieldId: string, dateKey: string): number[] {
  let seed = 0;
  const str = fieldId + dateKey;
  for (let i = 0; i < str.length; i++) seed = (seed * 31 + str.charCodeAt(i)) % 100000;
  const occupied = new Set<number>();
  const count = (seed % 5) + 2;
  for (let i = 0; i < count; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const h = OPEN_HOUR + (seed % (CLOSE_HOUR - OPEN_HOUR));
    occupied.add(h);
  }
  return [...occupied];
}

export function createBookingId(): string {
  return "BK" + Math.random().toString(36).slice(2, 8).toUpperCase();
}
