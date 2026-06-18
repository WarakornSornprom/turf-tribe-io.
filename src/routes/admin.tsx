import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  CalendarDays,
  CloudRain,
  Pencil,
  Power,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { FIELDS } from "@/data/fields";
import {
  allHours,
  formatHour,
  formatTHB,
  getOccupiedHours,
  hourPrice,
  isPeakHour,
  toDateKey,
} from "@/lib/booking";
import { useBookings } from "@/store/booking-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — PitchUp" },
      { name: "description", content: "แดชบอร์ดจัดการสนามฟุตบอลสำหรับเจ้าของสนาม" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const today = toDateKey(new Date());
  const { bookings } = useBookings();
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [prices, setPrices] = useState<Record<string, number>>(
    Object.fromEntries(FIELDS.map((f) => [f.id, f.basePrice])),
  );
  const [editing, setEditing] = useState<string | null>(null);

  const hours = allHours();

  // Booked hours per field for today: demo occupancy + user confirmed bookings
  const timeline = useMemo(() => {
    return FIELDS.map((field) => {
      const demo = new Set(getOccupiedHours(field.id, today));
      const mine = new Set<number>();
      bookings
        .filter((b) => b.fieldId === field.id && b.date === today && b.status === "confirmed")
        .forEach((b) => b.hours.forEach((h) => mine.add(h)));
      return { field, demo, mine };
    });
  }, [bookings, today]);

  const totalSlots = FIELDS.length * hours.length;
  const bookedSlots = timeline.reduce(
    (sum, t) => sum + new Set([...t.demo, ...t.mine]).size,
    0,
  );
  const occupancy = Math.round((bookedSlots / totalSlots) * 100);

  const confirmedToday = bookings.filter(
    (b) => b.date === today && b.status === "confirmed",
  );
  const realRevenue = confirmedToday.reduce((s, b) => s + b.total, 0);
  // estimated revenue from demo occupancy for a lively dashboard
  const demoRevenue = timeline.reduce(
    (sum, t) => sum + [...t.demo].reduce((s, h) => s + hourPrice(t.field, h), 0),
    0,
  );
  const revenueToday = realRevenue + demoRevenue;
  const bookingsToday = confirmedToday.length + timeline.reduce((s, t) => s + t.demo.size, 0);

  const weekData = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const key = toDateKey(d);
        const rev = FIELDS.reduce(
          (sum, f) =>
            sum + getOccupiedHours(f.id, key).reduce((s, h) => s + hourPrice(f, h), 0),
          0,
        );
        return { day: format(d, "EEE", { locale: th }), revenue: rev };
      }),
    [],
  );

  const stats = [
    {
      icon: Wallet,
      label: "รายได้วันนี้",
      value: `฿${formatTHB(revenueToday)}`,
      sub: "+12% จากเมื่อวาน",
    },
    {
      icon: CalendarDays,
      label: "ยอดจองวันนี้",
      value: `${bookingsToday} รายการ`,
      sub: `${confirmedToday.length} จากระบบจริง`,
    },
    {
      icon: Activity,
      label: "อัตราการใช้สนาม",
      value: `${occupancy}%`,
      sub: `${bookedSlots}/${totalSlots} ช่อง`,
    },
  ];

  function toggleClosed(id: string, name: string) {
    setClosed((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      toast[next[id] ? "warning" : "success"](
        next[id] ? `ปิดสนาม ${name} ชั่วคราวแล้ว` : `เปิดสนาม ${name} อีกครั้งแล้ว`,
      );
      return next;
    });
  }

  function savePrice(id: string, name: string) {
    setEditing(null);
    toast.success(`อัปเดตราคาสนาม ${name} เป็น ฿${formatTHB(prices[id])}/ชม. แล้ว`);
  }

  return (
    <main className="min-h-screen pb-16">
      <div className="border-b border-border/60 bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <Badge className="bg-primary/15 text-primary">เจ้าของสนาม</Badge>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            ภาพรวมวันที่ {format(new Date(), "EEEE d MMMM yyyy", { locale: th })}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-border/70 bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <s.icon className="h-5 w-5" />
                </span>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-4 font-display text-3xl font-bold">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="mt-1 text-xs text-primary">{s.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Revenue chart */}
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <h2 className="font-display text-lg font-semibold">รายได้ย้อนหลัง 7 วัน</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.31 0.025 165)" vertical={false} />
                <XAxis dataKey="day" stroke="oklch(0.72 0.02 155)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="oklch(0.72 0.02 155)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `฿${v / 1000}k`} />
                <Tooltip
                  cursor={{ fill: "oklch(0.85 0.23 142 / 0.08)" }}
                  contentStyle={{
                    background: "oklch(0.21 0.025 165)",
                    border: "1px solid oklch(0.31 0.025 165)",
                    borderRadius: 12,
                    color: "oklch(0.97 0.01 150)",
                  }}
                  formatter={(v: number) => [`฿${formatTHB(v)}`, "รายได้"]}
                />
                <Bar dataKey="revenue" fill="oklch(0.85 0.23 142)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live timeline (gantt) */}
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">ตารางเวลาการจองวันนี้</h2>
            <div className="flex gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded bg-secondary" /> ว่าง</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded bg-peak" /> จองแล้ว</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded bg-primary" /> จองผ่านระบบ</span>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[760px]">
              {/* hour header */}
              <div className="flex border-b border-border/60 pb-1 pl-36">
                {hours.map((h) => (
                  <div key={h} className="flex-1 text-center text-[10px] text-muted-foreground">
                    {formatHour(h)}
                  </div>
                ))}
              </div>
              {timeline.map(({ field, demo, mine }) => (
                <div key={field.id} className="flex items-center border-b border-border/40 py-2">
                  <div className="flex w-36 shrink-0 items-center gap-2 pr-2">
                    <span className="truncate text-sm font-medium">{field.name}</span>
                    {closed[field.id] && (
                      <Badge variant="destructive" className="px-1 py-0 text-[9px]">ปิด</Badge>
                    )}
                  </div>
                  <div className="flex flex-1 gap-0.5">
                    {hours.map((h) => {
                      const isMine = mine.has(h);
                      const isBooked = demo.has(h) || isMine;
                      return (
                        <div
                          key={h}
                          title={`${field.name} ${formatHour(h)} — ${isBooked ? "จองแล้ว" : "ว่าง"}`}
                          className={cn(
                            "h-7 flex-1 rounded-sm transition-colors",
                            closed[field.id] && "opacity-30",
                            isMine && "bg-primary",
                            !isMine && demo.has(h) && "bg-peak/70",
                            !isBooked && (isPeakHour(h) ? "bg-secondary/80 ring-1 ring-peak/20" : "bg-secondary/50"),
                          )}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <h2 className="font-display text-lg font-semibold">จัดการสนามด่วน</h2>
          <p className="text-sm text-muted-foreground">
            ปิดสนามชั่วคราว (ฝนตก/ปรับปรุง) หรือปรับราคาได้ทันที
          </p>
          <div className="mt-4 space-y-2">
            {FIELDS.map((field) => (
              <div
                key={field.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-secondary/20 p-3"
              >
                <div className="min-w-40">
                  <p className="font-medium">{field.name}</p>
                  <p className="text-xs text-muted-foreground">{field.location}</p>
                </div>

                <div className="flex items-center gap-2">
                  {editing === field.id ? (
                    <>
                      <span className="text-sm text-muted-foreground">฿</span>
                      <Input
                        type="number"
                        value={prices[field.id]}
                        onChange={(e) =>
                          setPrices((p) => ({ ...p, [field.id]: Number(e.target.value) }))
                        }
                        className="h-8 w-24"
                      />
                      <Button size="sm" variant="hero" onClick={() => savePrice(field.id, field.name)}>
                        บันทึก
                      </Button>
                    </>
                  ) : (
                    <Badge variant="outline" className="gap-1">
                      ฿{formatTHB(prices[field.id])}/ชม.
                      <button onClick={() => setEditing(field.id)} aria-label="แก้ราคา">
                        <Pencil className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    {closed[field.id] ? (
                      <CloudRain className="h-4 w-4 text-destructive" />
                    ) : (
                      <Power className="h-4 w-4 text-primary" />
                    )}
                    {closed[field.id] ? "ปิดอยู่" : "เปิดอยู่"}
                    <Switch
                      checked={!closed[field.id]}
                      onCheckedChange={() => toggleClosed(field.id, field.name)}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
