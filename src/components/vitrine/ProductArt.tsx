import type { Kind } from "./data";

/**
 * Ilustração da peça na cor escolhida. A demonstração não usa foto de banco:
 * cada tipo de produto é desenhado e a cor muda quando a cliente troca a opção.
 */
export function ProductArt({ kind, color, className }: { kind: Kind; color: string; className?: string }) {
  const line = "rgba(20, 12, 8, 0.38)";
  const shade = "rgba(20, 12, 8, 0.16)";
  const metal = "#d8a94a";
  const common = { fill: color, stroke: line, strokeWidth: 2, strokeLinejoin: "round" as const };

  let art: React.ReactNode;
  switch (kind) {
    case "crossbody":
      art = (
        <>
          <path d="M30 58 C 30 20, 90 20, 90 58" fill="none" stroke={line} strokeWidth="3" />
          <rect x="26" y="54" width="68" height="44" rx="10" {...common} />
          <path d="M26 66 H94" stroke={shade} strokeWidth="10" />
          <rect x="54" y="64" width="12" height="8" rx="2" fill={metal} />
        </>
      );
      break;
    case "box":
      art = (
        <>
          <path d="M44 46 C 44 30, 76 30, 76 46" fill="none" stroke={line} strokeWidth="4" />
          <rect x="28" y="46" width="64" height="48" rx="6" {...common} />
          <path d="M28 60 H92" stroke={line} strokeWidth="2" />
          <circle cx="60" cy="60" r="4" fill={metal} />
        </>
      );
      break;
    case "tote":
      art = (
        <>
          <path d="M42 44 C 42 22, 58 22, 58 44 M62 44 C 62 22, 78 22, 78 44" fill="none" stroke={line} strokeWidth="3" />
          <path d="M28 44 H92 L86 100 H34 Z" {...common} />
          <path d="M40 60 H80" stroke={shade} strokeWidth="2" />
        </>
      );
      break;
    case "bucket":
      art = (
        <>
          <path d="M60 30 C 40 30, 36 44, 36 44" fill="none" stroke={line} strokeWidth="3" />
          <path d="M38 44 C 30 70, 32 98, 60 100 C 88 98, 90 70, 82 44 Z" {...common} />
          <path d="M38 48 Q60 56 82 48" stroke={line} strokeWidth="2" fill="none" />
          <circle cx="60" cy="52" r="3" fill={metal} />
          <path d="M60 52 L54 66 M60 52 L66 66" stroke={line} strokeWidth="2" />
        </>
      );
      break;
    case "clutch":
      art = (
        <>
          <path d="M30 58 C 40 30, 80 30, 90 58" fill="none" stroke={metal} strokeWidth="2" strokeDasharray="3 3" />
          <rect x="22" y="56" width="76" height="36" rx="6" {...common} />
          <path d="M22 60 L60 78 L98 60" fill="none" stroke={line} strokeWidth="2" />
          <circle cx="60" cy="78" r="3.5" fill={metal} />
        </>
      );
      break;
    case "backpack":
      art = (
        <>
          <path d="M48 32 C 48 20, 72 20, 72 32" fill="none" stroke={line} strokeWidth="3" />
          <rect x="34" y="30" width="52" height="68" rx="16" {...common} />
          <rect x="42" y="66" width="36" height="24" rx="6" fill={shade} stroke={line} strokeWidth="2" />
          <path d="M42 46 H78" stroke={line} strokeWidth="2" />
        </>
      );
      break;
    case "wallet":
      art = (
        <>
          <rect x="24" y="40" width="72" height="46" rx="6" {...common} />
          <path d="M70 52 H96 V74 H70 a6 6 0 0 1 0 -22 Z" fill={shade} stroke={line} strokeWidth="2" />
          <circle cx="74" cy="63" r="3" fill={metal} />
        </>
      );
      break;
    case "card":
      art = (
        <>
          <rect x="30" y="36" width="60" height="50" rx="5" {...common} />
          <path d="M30 52 H90 M30 64 H90" stroke={line} strokeWidth="2" />
          <rect x="38" y="30" width="38" height="12" rx="2" fill="#f2eee4" stroke={line} strokeWidth="1.5" />
        </>
      );
      break;
    case "pouch":
      art = (
        <>
          <path d="M24 46 Q60 38 96 46 L90 92 Q60 98 30 92 Z" {...common} />
          <path d="M28 50 Q60 42 92 50" stroke={metal} strokeWidth="3" fill="none" />
          <rect x="84" y="44" width="6" height="12" rx="2" fill={metal} />
        </>
      );
      break;
    case "keychain":
      art = (
        <>
          <circle cx="60" cy="30" r="10" fill="none" stroke={metal} strokeWidth="3" />
          <path d="M60 40 V50" stroke={metal} strokeWidth="3" />
          <path d="M60 50 C 34 50, 34 96, 60 96 C 86 96, 86 50, 60 50 Z" {...common} />
          <path d="M52 52 Q60 44 68 52" stroke="#4c7a3a" strokeWidth="4" fill="none" />
          <path d="M60 56 V90" stroke={shade} strokeWidth="2" />
        </>
      );
      break;
    case "drop":
      art = (
        <>
          {[42, 78].map((x) => (
            <g key={x}>
              <circle cx={x} cy="34" r="4" fill={color} stroke={line} strokeWidth="1.5" />
              <path d={`M${x} 38 V48`} stroke={color} strokeWidth="2" />
              <path d={`M${x} 48 C ${x - 14} 70, ${x - 10} 90, ${x} 90 C ${x + 10} 90, ${x + 14} 70, ${x} 48 Z`} {...common} />
            </g>
          ))}
        </>
      );
      break;
    case "hoop":
      art = (
        <>
          <circle cx="42" cy="64" r="20" fill="none" stroke={color} strokeWidth="5" />
          <circle cx="78" cy="64" r="20" fill="none" stroke={color} strokeWidth="5" />
          <circle cx="42" cy="64" r="20" fill="none" stroke={line} strokeWidth="1" />
          <circle cx="78" cy="64" r="20" fill="none" stroke={line} strokeWidth="1" />
        </>
      );
      break;
    case "necklace":
      art = (
        <>
          <path d="M26 26 C 30 76, 90 76, 94 26" fill="none" stroke={color} strokeWidth="3" />
          <path d="M60 70 C 48 84, 52 100, 60 100 C 68 100, 72 84, 60 70 Z" {...common} />
          <path d="M60 76 V96" stroke={shade} strokeWidth="2" />
        </>
      );
      break;
    case "bracelet":
      art = (
        <>
          <ellipse cx="60" cy="64" rx="34" ry="24" fill="none" stroke={color} strokeWidth="10" />
          <ellipse cx="60" cy="64" rx="34" ry="24" fill="none" stroke={line} strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="94" cy="64" r="5" fill={metal} stroke={line} strokeWidth="1.5" />
        </>
      );
      break;
    case "scarf":
      art = (
        <>
          <path d="M28 28 H92 V92 H28 Z" {...common} transform="rotate(8 60 60)" />
          <g transform="rotate(8 60 60)" fill="#f2eee4" opacity="0.7">
            {[40, 60, 80].flatMap((x) => [40, 60, 80].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />))}
          </g>
        </>
      );
      break;
    case "hat":
      art = (
        <>
          <ellipse cx="60" cy="78" rx="46" ry="14" {...common} />
          <path d="M36 76 C 36 40, 84 40, 84 76 Z" {...common} />
          <path d="M37 68 H83" stroke="#d9442b" strokeWidth="6" />
        </>
      );
      break;
    case "glasses":
      art = (
        <>
          <path d="M16 54 H104" stroke={color} strokeWidth="4" />
          <rect x="20" y="50" width="34" height="26" rx="12" fill="rgba(20,12,8,0.75)" stroke={color} strokeWidth="5" />
          <rect x="66" y="50" width="34" height="26" rx="12" fill="rgba(20,12,8,0.75)" stroke={color} strokeWidth="5" />
          <path d="M54 58 Q60 52 66 58" stroke={color} strokeWidth="4" fill="none" />
        </>
      );
      break;
    case "belt":
      art = (
        <>
          <path d="M20 70 C 20 40, 100 40, 100 70 C 100 90, 20 90, 20 70 Z" fill="none" stroke={color} strokeWidth="11" />
          <path d="M20 70 C 20 40, 100 40, 100 70" fill="none" stroke={line} strokeWidth="1.5" />
          <rect x="50" y="78" width="20" height="16" rx="3" fill="none" stroke={metal} strokeWidth="4" />
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      {art}
    </svg>
  );
}
