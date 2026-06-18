import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { FIELDS } from "@/data/fields";
import { FieldCard } from "@/components/FieldCard";
import { SiteFooter } from "@/components/SiteFooter";
import {
  emptyFilters,
  FieldFilters,
  type FieldFilterState,
} from "@/components/FieldFilters";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/fields/")({
  head: () => ({
    meta: [
      { title: "ค้นหาสนามฟุตบอล — PitchUp" },
      {
        name: "description",
        content:
          "กรองสนามฟุตบอลตามประเภท (5/7/9/11 คน) ประเภทหญ้า และสิ่งอำนวยความสะดวก เช็คเวลาว่างและจองออนไลน์ได้ทันที",
      },
      { property: "og:title", content: "ค้นหาสนามฟุตบอล — PitchUp" },
      {
        property: "og:description",
        content: "กรองและค้นหาสนามฟุตบอลที่ใช่สำหรับทีมของคุณ",
      },
    ],
  }),
  component: FieldsPage,
});

function FieldsPage() {
  const [filters, setFilters] = useState<FieldFilterState>(emptyFilters);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    return FIELDS.filter((f) => {
      if (query && !`${f.name} ${f.location}`.toLowerCase().includes(query.toLowerCase()))
        return false;
      if (filters.sizes.length && !filters.sizes.includes(f.size)) return false;
      if (filters.turfs.length && !filters.turfs.includes(f.turf)) return false;
      if (filters.environments.length && !filters.environments.includes(f.environment))
        return false;
      if (filters.amenities.length && !filters.amenities.every((a) => f.amenities.includes(a)))
        return false;
      return true;
    });
  }, [filters, query]);

  return (
    <main className="min-h-screen">
      <div className="pitch-grid border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <h1 className="font-display text-4xl font-bold tracking-tight">ค้นหาสนาม</h1>
          <p className="mt-1 text-muted-foreground">
            พบ {results.length} สนามที่ตรงกับเงื่อนไขของคุณ
          </p>
          <div className="mt-5 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาชื่อสนาม หรือทำเล..."
                className="h-11 pl-9"
              />
            </div>
            <Button
              variant="neon"
              size="lg"
              className="lg:hidden"
              onClick={() => setShowFilters((v) => !v)}
            >
              {showFilters ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
              ตัวกรอง
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[300px_1fr]">
        <aside className={showFilters ? "block" : "hidden lg:block"}>
          <div className="lg:sticky lg:top-20">
            <FieldFilters value={filters} onChange={setFilters} />
          </div>
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
              ไม่พบสนามที่ตรงกับเงื่อนไข ลองปรับตัวกรองดูนะ
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((field, i) => (
                <FieldCard key={field.id} field={field} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
