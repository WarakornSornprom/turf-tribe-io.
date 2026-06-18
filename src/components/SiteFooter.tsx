import { Link } from "@tanstack/react-router";
import { CircleDot } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-pitch text-primary-foreground">
              <CircleDot className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold">
              PITCH<span className="text-primary">UP</span>
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            แพลตฟอร์มจองสนามฟุตบอลอัจฉริยะ เช็คเวลาว่างเรียลไทม์ หาทีมหารค่าสนาม
            และจ่ายเงินออนไลน์ได้ในที่เดียว
          </p>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            เมนู
          </h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/fields" className="text-muted-foreground hover:text-foreground">ค้นหาสนาม</Link></li>
            <li><Link to="/match-finder" className="text-muted-foreground hover:text-foreground">หาทีมหาร</Link></li>
            <li><Link to="/admin" className="text-muted-foreground hover:text-foreground">สำหรับเจ้าของสนาม</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            ติดต่อ
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>support@pitchup.app</li>
            <li>02-123-4567</li>
            <li>กรุงเทพมหานคร</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PitchUp. ระบบจองสนามฟุตบอลอัจฉริยะ
      </div>
    </footer>
  );
}
