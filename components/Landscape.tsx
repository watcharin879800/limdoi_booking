// ภาพวาดภูเขาตอนเย็น ใช้แทนรูปปกเมื่อ admin ยังไม่ได้อัปโหลดรูป

const STARS = [
  [120, 90, 1.6], [260, 160, 1.1], [410, 70, 1.4], [560, 140, 1], [700, 60, 1.8], [860, 120, 1.2],
  [980, 50, 1], [1080, 150, 1.5], [1240, 80, 1.1], [1380, 130, 1.6], [1500, 60, 1.2], [330, 240, 1],
  [640, 220, 1.3], [1320, 230, 1], [180, 300, 1.2], [1460, 280, 1.1],
] as const;

// ต้นสน: x, ฐาน y, ความสูง
const PINES = [
  [40, 760, 150], [95, 775, 110], [150, 765, 170], [215, 780, 120], [1240, 770, 130], [1300, 760, 180],
  [1365, 775, 125], [1420, 765, 160], [1480, 780, 115], [1545, 770, 175], [1590, 785, 120],
] as const;

function pine(x: number, y: number, h: number) {
  const w = h * 0.32;
  const tiers = [0, 0.3, 0.55].map((t) => {
    const top = y - h + h * t;
    const base = top + h * 0.5;
    const half = w * (0.6 + t * 0.7);
    return `M${x} ${top} L${x + half} ${base} L${x - half} ${base} Z`;
  });
  return `${tiers.join(' ')} M${x - 4} ${y - h * 0.08} h8 v${h * 0.12} h-8 Z`;
}

export function Landscape({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d2419" />
          <stop offset="0.45" stopColor="#2c5040" />
          <stop offset="0.75" stopColor="#c98a5c" />
          <stop offset="1" stopColor="#f3c891" />
        </linearGradient>
        <radialGradient id="ls-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff1cf" />
          <stop offset="0.5" stopColor="#f7d49c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f7d49c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ls-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffb866" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffb866" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#ls-sky)" />
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity="0.8" />
      ))}
      <circle cx="1120" cy="470" r="180" fill="url(#ls-sun)" />
      <circle cx="1120" cy="470" r="52" fill="#fbe3b6" />

      {/* ภูเขาไกล -> ใกล้ */}
      <path
        d="M0 560 L140 470 L260 520 L420 400 L560 500 L700 430 L860 520 L1000 410 L1160 500 L1300 430 L1460 510 L1600 450 V900 H0 Z"
        fill="#7d9a7c"
        opacity="0.55"
      />
      <path
        d="M0 640 L180 540 L330 610 L520 500 L680 600 L820 540 L980 620 L1150 520 L1320 610 L1460 560 L1600 620 V900 H0 Z"
        fill="#3f6a4b"
      />
      <path d="M0 740 Q220 650 460 700 T940 690 T1380 680 T1600 700 V900 H0 Z" fill="#24462f" />

      {PINES.map(([x, y, h]) => (
        <path key={x} d={pine(x, y, h)} fill="#14301b" />
      ))}

      {/* เต็นท์กับแสงไฟ */}
      <ellipse cx="700" cy="790" rx="190" ry="70" fill="url(#ls-glow)" />
      <path d="M610 805 L700 690 L790 805 Z" fill="#e07b39" />
      <path d="M700 690 L790 805 L760 805 Z" fill="#b85d24" />
      <path d="M682 805 L700 742 L718 805 Z" fill="#ffd28f" />
      <path d="M0 800 Q400 770 800 800 T1600 795 V900 H0 Z" fill="#14301b" />
    </svg>
  );
}

// เส้นขอบภูเขา ใช้คั่นระหว่างส่วนของหน้า (สีตาม currentColor)
export function Ridge({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 120" preserveAspectRatio="none" className={className} aria-hidden>
      <path
        d="M0 120 V70 L120 30 L230 65 L360 15 L480 60 L600 35 L740 80 L880 25 L1010 70 L1140 40 L1270 75 L1400 30 L1520 60 L1600 45 V120 Z"
        fill="currentColor"
      />
    </svg>
  );
}
