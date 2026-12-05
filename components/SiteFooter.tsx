import Link from "next/link";
import type { SiteInfo } from "@/lib/types";
import { FacebookIcon, LineIcon, PhoneIcon, PinIcon, TentIcon } from "./Icons";
import { Ridge } from "./Landscape";

export function SiteFooter({ site }: { site: SiteInfo }) {
  const hasContact =
    site.address || site.phone || site.lineUrl || site.facebookUrl;
  return (
    <footer className="relative bg-pine text-white/80">
      <Ridge className="absolute inset-x-0 -top-[59px] h-[60px] w-full text-pine" />
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div className="space-y-3">
          <p className="flex items-center gap-2 font-display text-xl font-semibold text-white">
            <TentIcon className="h-6 w-6" />
            {site.name}
          </p>
          <p className="text-sm">{site.tagline}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold text-white">เมนู</p>
          <Link href="/campsites" className="block hover:text-white">
            ลานกางเต็นท์และจอง
          </Link>
          <Link href="/activities" className="block hover:text-white">
            กิจกรรมและข่าวสาร
          </Link>
          <Link href="/bookings" className="block hover:text-white">
            การจองของฉัน
          </Link>
        </div>
        {hasContact && (
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-white">ติดต่อ</p>
            {site.address && (
              <p className="flex gap-2">
                <PinIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="whitespace-pre-line">{site.address}</span>
              </p>
            )}
            {site.phone && (
              <a
                href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 hover:text-white"
              >
                <PhoneIcon className="h-4 w-4" />
                {site.phone}
              </a>
            )}
            <div className="flex gap-2 pt-1">
              {site.lineUrl && (
                <a
                  href={site.lineUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LINE"
                  className="rounded-full bg-white/10 p-2 hover:bg-white/20"
                >
                  <LineIcon />
                </a>
              )}
              {site.facebookUrl && (
                <a
                  href={site.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="rounded-full bg-white/10 p-2 hover:bg-white/20"
                >
                  <FacebookIcon />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {site.name}
      </p>
    </footer>
  );
}
