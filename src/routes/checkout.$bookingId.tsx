import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { toast } from "sonner";
import {
  CalendarCheck,
  CreditCard,
  QrCode as QrIcon,
  ShieldCheck,
  Timer,
  XCircle,
} from "lucide-react";
import { useBookings } from "@/store/booking-store";
import { formatSlot, formatTHB, isPeakHour } from "@/lib/booking";
import { QrCode } from "@/components/QrCode";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteFooter } from "@/components/SiteFooter";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout/$bookingId")({
  component: Checkout,
});

function CountdownRing({ remaining, total }: { remaining: number; total: number }) {
  const pct = Math.max(0, Math.min(1, remaining / total));
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);
  const danger = remaining < 60000;
  return (
    <div className="relative h-28 w-28">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" className="stroke-secondary" />
        <motion.circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className={danger ? "stroke-destructive" : "stroke-primary"}
          strokeDasharray={2 * Math.PI * 44}
          strokeDashoffset={2 * Math.PI * 44 * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-display text-2xl font-bold", danger && "text-destructive")}>
          {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
        </span>
        <span className="text-[10px] text-muted-foreground">เหลือเวลา</span>
      </div>
    </div>
  );
}

function Checkout() {
  const { bookingId } = Route.useParams();
  const router = useRouter();
  const { getBooking, updateBooking, now } = useBookings();
  const booking = getBooking(bookingId);
  const [paying, setPaying] = useState(false);

  if (!booking) {
    return (
      <Centered
        icon={<XCircle className="h-12 w-12 text-muted-foreground" />}
        title="ไม่พบรายการจอง"
        desc="รายการนี้อาจหมดอายุหรือถูกล้างออกจากระบบแล้ว"
      />
    );
  }

  const remaining = booking.expiresAt - now;

  function confirmPayment() {
    setPaying(true);
    setTimeout(() => {
      updateBooking(booking!.id, { status: "confirmed" });
      setPaying(false);
      toast.success("ชำระเงินสำเร็จ! ยืนยันการจองเรียบร้อย");
    }, 1400);
  }

  // ---- Confirmed: show booking QR ----
  if (booking.status === "confirmed") {
    return (
      <main className="min-h-screen">
        <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl border border-primary/40 bg-card p-8 text-center shadow-neon"
          >
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-primary">
              <CalendarCheck className="h-8 w-8" />
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold">ยืนยันการจองแล้ว</h1>
            <p className="mt-1 text-muted-foreground">
              แสดง QR Code นี้ที่หน้าสนามเพื่อเช็คอิน
            </p>
            <div className="mt-6 flex justify-center">
              <QrCode value={`PITCHUP|${booking.id}|${booking.fieldId}`} size={200} />
            </div>
            <Badge className="mt-4 bg-primary/20 text-primary">รหัสจอง {booking.id}</Badge>

            <div className="mt-6 space-y-1 rounded-xl bg-secondary/40 p-4 text-left text-sm">
              <Row label="สนาม" value={booking.fieldName} />
              <Row label="วันที่" value={format(new Date(booking.date), "d MMM yyyy", { locale: th })} />
              <Row
                label="เวลา"
                value={booking.hours.map((h) => formatSlot(h)).join(", ")}
              />
              <Row label="ยอดชำระ" value={`฿${formatTHB(booking.total)}`} />
            </div>

            <div className="mt-6 flex gap-2">
              <Button asChild variant="neon" className="flex-1">
                <Link to="/fields">จองสนามอื่น</Link>
              </Button>
              <Button asChild variant="hero" className="flex-1">
                <Link to="/">กลับหน้าแรก</Link>
              </Button>
            </div>
          </motion.div>
        </div>
        <SiteFooter />
      </main>
    );
  }

  // ---- Expired / cancelled ----
  if (booking.status === "expired" || booking.status === "cancelled" || remaining <= 0) {
    return (
      <Centered
        icon={<Timer className="h-12 w-12 text-destructive" />}
        title="คิวจองหมดเวลาแล้ว"
        desc="ไม่ได้ชำระเงินภายใน 10 นาที ระบบจึงปล่อยช่วงเวลานี้ให้ผู้อื่นโดยอัตโนมัติ"
        action={
          <Button asChild variant="hero">
            <Link to="/fields/$fieldId" params={{ fieldId: booking.fieldId }}>
              จองใหม่อีกครั้ง
            </Link>
          </Button>
        }
      />
    );
  }

  // ---- Pending payment ----
  return (
    <main className="min-h-screen">
      <div className="mx-auto grid max-w-4xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-border/70 bg-card p-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-bold">ชำระเงิน</h1>
            <CountdownRing remaining={remaining} total={10 * 60 * 1000} />
          </div>
          <p className="text-sm text-muted-foreground">
            กรุณาชำระเงินภายในเวลาที่กำหนด มิฉะนั้นคิวจองจะถูกยกเลิกอัตโนมัติ
          </p>

          <Tabs defaultValue="promptpay" className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="promptpay"><QrIcon className="mr-1 h-4 w-4" /> PromptPay</TabsTrigger>
              <TabsTrigger value="card"><CreditCard className="mr-1 h-4 w-4" /> บัตรเครดิต</TabsTrigger>
            </TabsList>

            <TabsContent value="promptpay" className="mt-4">
              <div className="flex flex-col items-center rounded-xl border border-border bg-secondary/30 p-6 text-center">
                <QrCode value={`PROMPTPAY|${booking.id}|${booking.total}`} size={180} />
                <p className="mt-3 text-sm text-muted-foreground">
                  สแกนด้วยแอปธนาคารเพื่อชำระ ฿{formatTHB(booking.total)}
                </p>
                <p className="text-xs text-muted-foreground">PitchUp Co., Ltd. — Ref {booking.id}</p>
              </div>
            </TabsContent>

            <TabsContent value="card" className="mt-4 space-y-3">
              <div>
                <Label className="text-sm">หมายเลขบัตร</Label>
                <Input placeholder="4242 4242 4242 4242" className="mt-1" inputMode="numeric" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm">วันหมดอายุ</Label>
                  <Input placeholder="MM/YY" className="mt-1" />
                </div>
                <div>
                  <Label className="text-sm">CVC</Label>
                  <Input placeholder="123" className="mt-1" inputMode="numeric" />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Button
            variant="hero"
            size="lg"
            className="mt-6 w-full"
            disabled={paying}
            onClick={confirmPayment}
          >
            {paying ? "กำลังตรวจสอบการชำระเงิน..." : `ยืนยันการชำระเงิน ฿${formatTHB(booking.total)}`}
          </Button>
          <p className="mt-2 flex items-center justify-center gap-1 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" /> ระบบจำลองการชำระเงินเพื่อการสาธิต
          </p>
        </div>

        {/* summary */}
        <aside className="h-fit rounded-2xl border border-border/70 bg-card p-5">
          <h3 className="font-display text-lg font-semibold">{booking.fieldName}</h3>
          <p className="text-sm text-muted-foreground">
            {format(new Date(booking.date), "EEEE d MMM yyyy", { locale: th })}
          </p>
          <div className="mt-4 space-y-2 border-t border-border/60 pt-4 text-sm">
            {booking.hours.map((h) => (
              <div key={h} className="flex justify-between">
                <span className="flex items-center gap-1.5">
                  {formatSlot(h)}
                  {isPeakHour(h) && <span className="text-[10px] font-semibold text-peak">PEAK</span>}
                </span>
              </div>
            ))}
            <div className="flex justify-between text-muted-foreground">
              <span>ค่าสนาม</span>
              <span>฿{formatTHB(booking.fieldTotal)}</span>
            </div>
            {booking.addons.map((a) => (
              <div key={a.id} className="flex justify-between text-muted-foreground">
                <span>{a.label} ×{a.qty}</span>
                <span>฿{formatTHB(a.price * a.qty)}</span>
              </div>
            ))}
          </div>
          {booking.openForSplit && (
            <Badge className="mt-3 bg-primary/15 text-primary">เปิดหาทีมหาร +{booking.playersNeeded} คน</Badge>
          )}
          <div className="mt-4 flex justify-between border-t border-border/60 pt-4">
            <span className="text-muted-foreground">รวมทั้งหมด</span>
            <span className="font-display text-2xl font-bold text-primary">฿{formatTHB(booking.total)}</span>
          </div>
        </aside>
      </div>
      <SiteFooter />
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function Centered({
  icon,
  title,
  desc,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  action?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      {icon}
      <h1 className="mt-4 font-display text-2xl font-bold">{title}</h1>
      <p className="mt-1 max-w-sm text-muted-foreground">{desc}</p>
      <div className="mt-6 flex gap-2">
        {action ?? (
          <Button asChild variant="hero">
            <Link to="/fields">กลับไปจองสนาม</Link>
          </Button>
        )}
      </div>
    </main>
  );
}
