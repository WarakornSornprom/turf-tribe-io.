import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  CalendarClock,
  CircleDot,
  Clock,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import heroImg from "@/assets/hero-field.jpg";
import { FIELDS } from "@/data/fields";
import { FieldCard } from "@/components/FieldCard";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PitchUp — จองสนามฟุตบอลออนไลน์ เช็คเวลาว่างเรียลไทม์" },
      {
        name: "description",
        content:
          "จองสนามฟุตบอล 5/7/9/11 คน ออนไลน์ได้ทันที เช็คคิวว่างเรียลไทม์ ราคา Peak/Off-peak อัตโนมัติ เปิดหาทีมหารค่าสนาม จ่ายผ่าน PromptPay",
      },
      { property: "og:title", content: "PitchUp — จองสนามฟุตบอลอัจฉริยะ" },
      {
        property: "og:description",
        content: "ค้นหาและจองสนามฟุตบอลใกล้คุณได้ทันที พร้อมหาทีมหารและบริการเสริม",
      },
      { property: "og:image", content: heroImg },
      { name: "twitter:image", content: heroImg },
    ],
  }),
  component: Home,
});

const FEATURES = [
  {
    icon: CalendarClock,
    title: "ปฏิทินเรียลไทม์",
    desc: "เลือกวันแล้วเห็นช่องเวลาว่างทันที ราคาช่วง Peak ปรับอัตโนมัติ",
  },
  {
    icon: Users,
    title: "เปิดหาทีมหาร",
    desc: "คนไม่ครบทีม? เปิดสาธารณะให้คนอื่นมาช่วยหารค่าสนามได้",
  },
  {
    icon: Sparkles,
    title: "บริการเสริมครบ",
    desc: "เช่าเอี๊ยม จ้างกรรมการ สั่งน้ำดื่ม เพิ่มได้ในขั้นตอนจอง",
  },
  {
    icon: Wallet,
    title: "จ่ายง่าย ปลอดภัย",
    desc: "ชำระผ่าน PromptPay QR หรือบัตรเครดิต ยืนยันคิวอัตโนมัติ",
  },
];

function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImg}
          alt="สนามฟุตบอลกลางคืนพร้อมไฟสปอตไลท์"
          width={1600}
          height={1024}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/80 to-background" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:py-40">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <CircleDot className="h-3.5 w-3.5" /> จองสนามได้ใน 60 วินาที
            </span>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              จองสนามบอล
              <br />
              <span className="text-primary text-glow">ง่ายเหมือนยิงประตู</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              เช็คเวลาว่างเรียลไทม์ ราคาช่วง Peak/Off-peak อัตโนมัติ
              เปิดหาทีมหารค่าสนาม และจ่ายเงินออนไลน์ครบจบในที่เดียว
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="lg">
                <Link to="/fields">
                  <CalendarClock className="h-5 w-5" /> ค้นหาสนามว่าง
                </Link>
              </Button>
              <Button asChild variant="neon" size="lg">
                <Link to="/match-finder">
                  <Users className="h-5 w-5" /> หาทีมหารค่าสนาม
                </Link>
              </Button>
            </div>

            <div className="mt-12 flex gap-8">
              {[
                { n: "120+", l: "สนามพันธมิตร" },
                { n: "8,500+", l: "การจองสำเร็จ" },
                { n: "4.8★", l: "คะแนนเฉลี่ย" },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-3xl font-bold text-primary">{s.n}</p>
                  <p className="text-sm text-muted-foreground">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-2xl border border-border/70 bg-card p-6 transition-colors hover:border-primary/50"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured fields */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              สนามแนะนำ
            </h2>
            <p className="mt-1 text-muted-foreground">สนามยอดนิยมที่คนจองมากที่สุด</p>
          </div>
          <Button asChild variant="ghost">
            <Link to="/fields">ดูทั้งหมด →</Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FIELDS.slice(0, 6).map((field, i) => (
            <FieldCard key={field.id} field={field} index={i} />
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-border/60 bg-card/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-4 py-8 text-sm text-muted-foreground sm:px-6">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> ยืนยันการจองทันที</span>
          <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> เปิดให้บริการทุกวัน 09:00 - 23:00</span>
          <span className="flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" /> รองรับ PromptPay & บัตรเครดิต</span>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
