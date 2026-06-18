import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { type Booking } from "@/lib/booking";

const STORAGE_KEY = "pitchup_bookings";

interface BookingStore {
  bookings: Booking[];
  addBooking: (b: Booking) => void;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  getBooking: (id: string) => Booking | undefined;
  now: number;
}

const BookingContext = createContext<BookingStore | null>(null);

function load(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [now, setNow] = useState(() => Date.now());

  // hydrate from storage on mount (client only)
  useEffect(() => {
    setBookings(load());
  }, []);

  // persist
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  // global ticker — drives countdowns and auto-expiry (the booking timeout logic)
  useEffect(() => {
    const interval = setInterval(() => {
      const ts = Date.now();
      setNow(ts);
      setBookings((prev) => {
        let changed = false;
        const next = prev.map((b) => {
          if (b.status === "pending" && ts >= b.expiresAt) {
            changed = true;
            return { ...b, status: "expired" as const };
          }
          return b;
        });
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addBooking = useCallback((b: Booking) => {
    setBookings((prev) => [b, ...prev]);
  }, []);

  const updateBooking = useCallback((id: string, patch: Partial<Booking>) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }, []);

  const getBooking = useCallback(
    (id: string) => bookings.find((b) => b.id === id),
    [bookings],
  );

  const value = useMemo(
    () => ({ bookings, addBooking, updateBooking, getBooking, now }),
    [bookings, addBooking, updateBooking, getBooking, now],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookings(): BookingStore {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBookings must be used within BookingProvider");
  return ctx;
}
