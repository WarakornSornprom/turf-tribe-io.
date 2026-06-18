import {
  AMENITY_LABELS,
  ENV_LABELS,
  SIZE_LABELS,
  TURF_LABELS,
  type Amenity,
  type Environment,
  type FieldSize,
  type TurfType,
} from "@/data/fields";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export interface FieldFilterState {
  sizes: FieldSize[];
  turfs: TurfType[];
  environments: Environment[];
  amenities: Amenity[];
}

export const emptyFilters: FieldFilterState = {
  sizes: [],
  turfs: [],
  environments: [],
  amenities: [],
};

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-medium transition-all",
        active
          ? "border-primary bg-primary/15 text-primary shadow-neon"
          : "border-border bg-secondary/40 text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function FieldFilters({
  value,
  onChange,
}: {
  value: FieldFilterState;
  onChange: (next: FieldFilterState) => void;
}) {
  const sizes: FieldSize[] = ["5", "7", "9", "11"];
  const turfs: TurfType[] = ["artificial", "natural"];
  const envs: Environment[] = ["indoor", "outdoor"];
  const amenities: Amenity[] = ["parking", "shower", "floodlight", "bibs", "ball", "cafe"];

  return (
    <div className="space-y-6 rounded-2xl border border-border/70 bg-card p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold tracking-wide">ตัวกรองสนาม</h3>
        <button
          type="button"
          onClick={() => onChange(emptyFilters)}
          className="text-xs text-muted-foreground hover:text-primary"
        >
          ล้างทั้งหมด
        </button>
      </div>

      <div>
        <Label className="mb-2 block text-sm text-muted-foreground">ประเภทสนาม</Label>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <Pill
              key={s}
              active={value.sizes.includes(s)}
              onClick={() => onChange({ ...value, sizes: toggle(value.sizes, s) })}
            >
              {SIZE_LABELS[s]}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-2 block text-sm text-muted-foreground">ประเภทหญ้า</Label>
        <div className="flex flex-wrap gap-2">
          {turfs.map((t) => (
            <Pill
              key={t}
              active={value.turfs.includes(t)}
              onClick={() => onChange({ ...value, turfs: toggle(value.turfs, t) })}
            >
              {TURF_LABELS[t]}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-2 block text-sm text-muted-foreground">สภาพแวดล้อม</Label>
        <div className="flex flex-wrap gap-2">
          {envs.map((e) => (
            <Pill
              key={e}
              active={value.environments.includes(e)}
              onClick={() =>
                onChange({ ...value, environments: toggle(value.environments, e) })
              }
            >
              {ENV_LABELS[e]}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-2 block text-sm text-muted-foreground">สิ่งอำนวยความสะดวก</Label>
        <div className="grid grid-cols-2 gap-2">
          {amenities.map((a) => (
            <label
              key={a}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-border/60 bg-secondary/30 px-3 py-2 text-sm transition-colors hover:border-primary/40"
            >
              <Checkbox
                checked={value.amenities.includes(a)}
                onCheckedChange={() =>
                  onChange({ ...value, amenities: toggle(value.amenities, a) })
                }
              />
              {AMENITY_LABELS[a]}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
