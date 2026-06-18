import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { th } from "date-fns/locale";
import {
  ArrowLeft,
  Check,
  MapPin,
  Minus,
  Plus,
  Star,
  Users,
} from "lucide-react";
import {
  ADDONS,
  AMENITY_LABELS,
  ENV_LABELS,
  getField,
  SIZE_LABELS,
  TURF_LABELS,
} from "@/data/fields";
import {
  allHours,
  createBookingId,
  formatHour,
  formatSlot,
  formatTHB,
  getOccupiedHours,
  hourPrice,
  isPeakHour,
  PAYMENT_WINDOW_MS,
  toDateKey,
  type Booking,
  type SelectedAddon,
} from "@/lib/booking";
import { useBookings } from "@/store/booking-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SiteFooter } from "@/components/SiteFooter";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/fields/$fieldId")({
  component: FieldDetail,
  notFoundComponent: () => (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground">ไม่พบสนามนี้</p>
      <Button asChild variant="neon">
        <Link to="/fields">กลับไปค้นหาสนาม</Link>
      </Button>
    </div>
  ),
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">เกิดข้อผิดพลาดในการโหลดสนาม</p>
        <Button variant="neon" onClick={() => { router.invalidate(); reset(); }}>
          ลองใหม่
        </Button>
      </div>
    );
  },
});

function FieldDetail() {
  const { fieldId } = Route.useParams();
  const field = getField(fieldId);
  const navigate = useNavigate();
  const { addBooking } = useBookings();

  const dates = useMemo(
    () => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)),
    [],
  );
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [selectedHours, setSelectedHours] = useState<number[]>([]);
  const [addonQty, setAddonQty] = useState<Record<string, number>>({});
  const [openForSplit, setOpenForSplit] = useState(false);
  const [playersNeeded, setPlayersNeeded] = useState(4);
  const [customerName, setCustomerName] = useState("");

  if (!field) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">ไม่พบสนามนี้</p>
        <Button asChild variant="neon"><Link to="/fields">กลับไปค้นหาสนาม</Link></Button>
      </div>
    );
  }

  const occupied = getOccupiedHours(field.id, selectedDate);

  function toggleHour(h: number) {
    if (occupied.includes(h)) return;
    setSelectedHours((prev) =>
      prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h].sort((a, b) => a - b),
    );
  }

  const fieldTotal = selectedHours.reduce((sum, h) => sum + hourPrice(field, h), 0);
  const addons: SelectedAddon[] = ADDONS.filter((a) => (addonQty[a.id] ?? 0) > 0).map((a) => ({
    id: a.id,
    label: a.label,
    price: a.price,
    qty: addonQty[a.id],
  }));
  const addonTotal = addons.reduce((s, a) => s + a.price * a.qty, 0);
  const total = fieldTotal + addonTotal;
  const splitPerPerson = openForSplit && playersNeeded > 0 ? Math.ceil(total / (playersNeeded + 1)) : 0;

  function changeAddon(id: string, delta: number) {
    setAddonQty((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  }

  function handleBook() {
    if (!field) return;
    const now = Date.now();
    const booking: Booking = {
      id: createBookingId(),
      fieldId: field.id,
      fieldName: field.name,
      date: selectedDate,
      hours: selectedHours,
      customerName: customerName.trim() || "ผู้เล่นรับเชิญ",
      fieldTotal,
      addons,
      addonTotal,
      total,
      status: "pending",
      openForSplit,
      playersNeeded: openForSplit ? playersNeeded : 0,
      createdAt: now,
      expiresAt: now + PAYMENT_WINDOW_MS,
    };
    addBooking(booking);
    navigate({ to: "/checkout/$bookingId", params: { bookingId: booking.id } });
  }

  return (
    <main className="min-h-screen">
      {/* hero */}
      <section className="relative isolate">
        <img
          src={field.image}
          alt={`สนาม ${field.name}`}
          width={1600}
          height={900}
          className="h-[42vh] min-h-72 w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/20" />
        <div className="absolute inset-x-0 top-4">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Button asChild variant="secondary" size="sm" className="bg-background/70 backdrop-blur">
              <Link to="/fields"><ArrowLeft className="h-4 w-4" /> กลับ</Link>
            </Button>
          </div>
        </div>
        <div className="absolute bottom-0 inset-x-0">
          <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-primary text-primary-foreground">{SIZE_LABELS[field.size]}</Badge>
              <Badge variant="secondary">{ENV_LABELS[field.environment]}</Badge>
              <Badge variant="secondary">{TURF_LABELS[field.turf]}</Badge>
            </div>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              {field.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {field.location}</span>
              <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-peak text-peak" /> {field.rating} ({field.reviews} รีวิว)</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px]">
        {/* left: booking flow */}
        <div className="space-y-8">
          <p className="text-muted-foreground">{field.description}</p>

          <div className="flex flex-wrap gap-2">
            {field.amenities.map((a) => (
              <Badge key={a} variant="outline" className="gap-1">
                <Check className="h-3 w-3 text-primary" /> {AMENITY_LABELS[a]}
              </Badge>
            ))}
          </div>

          {/* Date picker */}
          <div>
            <h2 className="font-display text-xl font-semibold">1. เลือกวันที่</h2>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
              {dates.map((d) => {
                const key = toDateKey(d);
                const active = key === selectedDate;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      setSelectedDate(key);
                      setSelectedHours([]);
                    }}
                    className={cn(
                      "flex min-w-16 flex-col items-center rounded-xl border px-3 py-2 transition-all",
                      active
                        ? "border-primary bg-primary/15 text-primary shadow-neon"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    <span className="text-xs">{format(d, "EEE", { locale: th })}</span>
                    <span className="font-display text-lg font-bold">{format(d, "d")}</span>
                    <span className="text-xs">{format(d, "MMM", { locale: th })}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time slots */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">2. เลือกช่วงเวลา</h2>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-primary" /> ว่าง</span>
                <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-peak" /> Peak</span>
                <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-booked" /> เต็มแล้ว</span>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {allHours().map((h) => {
                const isBooked = occupied.includes(h);
                const isSelected = selectedHours.includes(h);
                const peak = isPeakHour(h);
                return (
                  <motion.button
                    key={h}
                    disabled={isBooked}
                    onClick={() => toggleHour(h)}
                    whileTap={isBooked ? undefined : { scale: 0.95 }}
                    animate={isSelected ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className={cn(
                      "relative rounded-xl border p-3 text-left transition-colors",
                      isBooked &&
                        "cursor-not-allowed border-booked/30 bg-booked/10 text-muted-foreground line-through opacity-60",
                      !isBooked && isSelected &&
                        "border-primary bg-primary text-primary-foreground shadow-neon",
                      !isBooked && !isSelected && peak &&
                        "border-peak/40 bg-peak/10 text-foreground hover:border-peak",
                      !isBooked && !isSelected && !peak &&
                        "border-border bg-card hover:border-primary/60",
                    )}
                  >
                    <span className="block font-display text-base font-semibold">{formatSlot(h)}</span>
                    <span className="mt-0.5 block text-sm">
                      ฿{formatTHB(hourPrice(field, h))}
                    </span>
                    {peak && !isSelected && !isBooked && (
                      <span className="absolute right-2 top-2 rounded bg-peak/20 px-1 text-[10px] font-semibold text-peak">
                        PEAK
                      </span>
                    )}
                    {isBooked && (
                      <span className="absolute right-2 top-2 text-[10px] font-semibold text-booked">
                        เต็ม
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              * ช่วง Peak ลีก {formatHour(18)} - {formatHour(22)} น. ราคาจะสูงกว่าช่วงกลางวันโดยอัตโนมัติ
            </p>
          </div>

          {/* Add-ons */}
          <div>
            <h2 className="font-display text-xl font-semibold">3. บริการเสริม (เลือกได้)</h2>
            <div className="mt-3 space-y-2">
              {ADDONS.map((a) => {
                const qty = addonQty[a.id] ?? 0;
                return (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-card p-3"
                  >
                    <div>
                      <p className="font-medium">{a.label}</p>
                      <p className="text-sm text-muted-foreground">
                        ฿{formatTHB(a.price)} /{a.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeAddon(a.id, -1)} disabled={qty === 0}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-6 text-center font-semibold">{qty}</span>
                      <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeAddon(a.id, 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Match finder */}
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                  <Users className="h-5 w-5 text-primary" /> เปิดตารางหาทีมหาร
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  คนไม่ครบทีม? เปิดสาธารณะให้คนอื่นมาช่วยหารค่าสนามได้
                </p>
              </div>
              <Switch checked={openForSplit} onCheckedChange={setOpenForSplit} />
            </div>
            <AnimatePresence>
              {openForSplit && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm">ต้องการคนเพิ่ม</Label>
                      <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPlayersNeeded((v) => Math.max(1, v - 1))}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-6 text-center font-semibold">{playersNeeded}</span>
                      <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPlayersNeeded((v) => v + 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <span className="text-sm text-muted-foreground">คน</span>
                    </div>
                    {total > 0 && (
                      <Badge className="bg-primary/20 text-primary">
                        หารแล้วคนละ ฿{formatTHB(splitPerPerson)}
                      </Badge>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* right: summary */}
        <aside>
          <div className="lg:sticky lg:top-20">
            <div className="rounded-2xl border border-border/70 bg-card p-5">
              <h3 className="font-display text-lg font-semibold">สรุปการจอง</h3>
              <div className="mt-3">
                <Label htmlFor="name" className="text-sm text-muted-foreground">ชื่อผู้จอง</Label>
                <Input
                  id="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="กรอกชื่อของคุณ"
                  className="mt-1"
                />
              </div>

              <div className="mt-4 space-y-2 border-t border-border/60 pt-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>วันที่</span>
                  <span className="text-foreground">
                    {format(new Date(selectedDate), "d MMM yyyy", { locale: th })}
                  </span>
                </div>
                {selectedHours.length === 0 ? (
                  <p className="text-muted-foreground">ยังไม่ได้เลือกช่วงเวลา</p>
                ) : (
                  selectedHours.map((h) => (
                    <div key={h} className="flex justify-between">
                      <span className="flex items-center gap-1.5">
                        {formatSlot(h)}
                        {isPeakHour(h) && <span className="text-[10px] font-semibold text-peak">PEAK</span>}
                      </span>
                      <span>฿{formatTHB(hourPrice(field, h))}</span>
                    </div>
                  ))
                )}
                {addons.map((a) => (
                  <div key={a.id} className="flex justify-between text-muted-foreground">
                    <span>{a.label} ×{a.qty}</span>
                    <span>฿{formatTHB(a.price * a.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-border/60 pt-4">
                <span className="text-muted-foreground">ยอดรวม</span>
                <span className="font-display text-3xl font-bold text-primary">
                  ฿{formatTHB(total)}
                </span>
              </div>

              <Button
                variant="hero"
                size="lg"
                className="mt-4 w-full"
                disabled={selectedHours.length === 0}
                onClick={handleBook}
              >
                ดำเนินการชำระเงิน
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                กดจองแล้วต้องชำระเงินภายใน 10 นาที ไม่งั้นคิวจะถูกปล่อยอัตโนมัติ
              </p>
            </div>
          </div>
        </aside>
      </div>

      <SiteFooter />
    </main>
  );
}
