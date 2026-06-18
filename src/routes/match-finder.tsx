import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { toast } from "sonner";
import { MapPin, Users } from "lucide-react";
import { FIELDS } from "@/data/fields";
import { formatSlot, formatTHB } from "@/lib/booking";
import { useBookings } from "@/store/booking-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/match-finder")({
  head: () => ({
    meta: [
      { title: "หาทีมหารค่าสนาม — PitchUp" },
      {
        name: "description",
        content:
          "เข้าร่วมแมตช์ที่เปิดหาคนช่วยหารค่าสนาม จ่ายถูกลง ได้เพื่อนใหม่ และไม่ต้องรอทีมครบ",
      },
      { property: "og:title", content: "หาทีมหารค่าสนาม — PitchUp" },
      { property: "og:description", content: "เข้าร่วมแมตช์เปิดและช่วยกันหารค่าสนาม" },
    ],
  }),
  component: MatchFinder,
});

interface OpenMatch {
  id: string;
  fieldId: string;
  fieldName: string;
  location: string;
  date: string;
  hours: number[];
  total: number;
  playersNeeded: number;
  host: string;
}

const DEMO_MATCHES: OpenMatch[] = [
  {
    id: "DEMO1",
    fieldId: "neon-arena",
    fieldName: "Neon Arena",
    location: "ลาดพร้าว, กรุงเทพฯ",
    date: new Date().toISOString().slice(0, 10),
    hours: [19, 20],
    total: 2200,
    playersNeeded: 5,
    host: "ทีมเสือลาดพร้าว",
  },
  {
    id: "DEMO2",
    fieldId: "indoor-dome",
    fieldName: "Indoor Dome",
    location: "รัชดา, กรุงเทพฯ",
    date: new Date().toISOString().slice(0, 10),
    hours: [21],
    total: 900,
    playersNeeded: 3,
    host: "Rachada FC",
  },
  {
    id: "DEMO3",
    fieldId: "sky-court",
    fieldName: "Sky Court",
    location: "พระราม 9, กรุงเทพฯ",
    date: new Date().toISOString().slice(0, 10),
    hours: [18, 19],
    total: 1900,
    playersNeeded: 4,
    host: "After Work United",
  },
];

function MatchFinder() {
  const { bookings } = useBookings();
  const userMatches: OpenMatch[] = bookings
    .filter((b) => b.openForSplit && b.status !== "expired" && b.status !== "cancelled")
    .map((b) => {
      const field = FIELDS.find((f) => f.id === b.fieldId);
      return {
        id: b.id,
        fieldId: b.fieldId,
        fieldName: b.fieldName,
        location: field?.location ?? "",
        date: b.date,
        hours: b.hours,
        total: b.total,
        playersNeeded: b.playersNeeded,
        host: b.customerName,
      };
    });

  const matches = [...userMatches, ...DEMO_MATCHES];

  return (
    <main className="min-h-screen">
      <div className="pitch-grid border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <Badge className="bg-primary/15 text-primary">
            <Users className="mr-1 h-3.5 w-3.5" /> หาทีมหาร
          </Badge>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            แมตช์ที่เปิดหาคน
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            เข้าร่วมแมตช์ที่คนยังไม่ครบทีม ช่วยกันหารค่าสนามให้ถูกลง แล้วมาเตะด้วยกัน
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m, i) => {
            const perPerson = Math.ceil(m.total / (m.playersNeeded + 1));
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 transition-colors hover:border-primary/50"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{m.fieldName}</h3>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" /> {m.location}
                    </p>
                  </div>
                  <Badge className="bg-primary/15 text-primary">หา {m.playersNeeded} คน</Badge>
                </div>

                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  <p>โดย {m.host}</p>
                  <p>{format(new Date(m.date), "EEEE d MMM", { locale: th })}</p>
                  <p>{m.hours.map((h) => formatSlot(h)).join(", ")}</p>
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-border/60 pt-4">
                  <div>
                    <span className="text-xs text-muted-foreground">หารแล้วคนละ</span>
                    <p className="font-display text-2xl font-bold text-primary">
                      ฿{formatTHB(perPerson)}
                    </p>
                  </div>
                  <Button
                    variant="hero"
                    size="sm"
                    onClick={() => toast.success(`ส่งคำขอเข้าร่วมแมตช์ที่ ${m.fieldName} แล้ว!`)}
                  >
                    ขอเข้าร่วม
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center">
          <h2 className="font-display text-xl font-semibold">อยากเปิดแมตช์ของคุณเอง?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            ตอนจองสนาม เปิดสวิตช์ "เปิดตารางหาทีมหาร" แล้วแมตช์ของคุณจะมาแสดงที่นี่ทันที
          </p>
          <Button asChild variant="hero" className="mt-4">
            <Link to="/fields">เริ่มจองและเปิดแมตช์</Link>
          </Button>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
