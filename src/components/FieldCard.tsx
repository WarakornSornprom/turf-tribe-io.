import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MapPin, Star, Users } from "lucide-react";
import {
  AMENITY_LABELS,
  ENV_LABELS,
  SIZE_LABELS,
  TURF_LABELS,
  type Field,
} from "@/data/fields";
import { formatTHB } from "@/lib/booking";
import { Badge } from "@/components/ui/badge";

export function FieldCard({ field, index = 0 }: { field: Field; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.4) }}
    >
      <Link
        to="/fields/$fieldId"
        params={{ fieldId: field.id }}
        className="group block overflow-hidden rounded-2xl border border-border/70 bg-card transition-all hover:border-primary/60 hover:shadow-neon"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={field.image}
            alt={`สนาม ${field.name}`}
            loading="lazy"
            width={1024}
            height={768}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
          <div className="absolute left-3 top-3 flex gap-2">
            <Badge className="bg-primary/90 text-primary-foreground hover:bg-primary">
              {SIZE_LABELS[field.size]}
            </Badge>
            <Badge variant="secondary" className="bg-background/80">
              {ENV_LABELS[field.environment]}
            </Badge>
          </div>
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-1 text-sm font-semibold backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-peak text-peak" />
            {field.rating}
          </div>
        </div>

        <div className="space-y-3 p-4">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-wide">{field.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> {field.location}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline" className="gap-1 text-xs">
              <Users className="h-3 w-3" /> {TURF_LABELS[field.turf]}
            </Badge>
            {field.amenities.slice(0, 2).map((a) => (
              <Badge key={a} variant="outline" className="text-xs">
                {AMENITY_LABELS[a]}
              </Badge>
            ))}
          </div>

          <div className="flex items-end justify-between border-t border-border/60 pt-3">
            <div>
              <span className="text-xs text-muted-foreground">เริ่มต้น</span>
              <p className="font-display text-xl font-bold text-primary">
                ฿{formatTHB(field.basePrice)}
                <span className="text-sm font-normal text-muted-foreground"> /ชม.</span>
              </p>
            </div>
            <span className="rounded-md bg-secondary px-3 py-1.5 text-sm font-medium transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              ดูสนาม →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
