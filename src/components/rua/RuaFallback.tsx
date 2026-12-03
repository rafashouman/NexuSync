import s from "./rua.module.css";

const lojas = [[0, 118, 74], [122, 96, 88], [222, 108, 70], [334, 130, 80], [468, 96, 92], [568, 104, 76], [676, 110, 86]] as const;

/** A rua em desenho, para quando o navegador não tem WebGL (o CSS só mostra nesse caso). */
export function RuaFallback() {
  return (
    <svg className={s.fallback} viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <rect y="196" width="800" height="64" fill="#0b1326" />
      <rect y="196" width="800" height="3" fill="#33415f" />
      {lojas.map(([x, w, h], i) => {
        const aceso = i !== 5;
        const y = 196 - h;
        return (
          <g key={x}>
            <rect x={x} y={y - 40} width={w} height={h + 40} fill="#16213c" />
            {[0.2, 0.55].map((k) => <rect key={k} x={x + w * k} y={y - 28} width={w * 0.22} height="18" fill={aceso ? "#3a3f55" : "#1d2945"} />)}
            <rect x={x} y={y} width={w} height="16" fill={aceso ? "#ffb547" : "#33415f"} />
            <rect x={x + 8} y={y + 22} width={w * 0.56} height={h - 30} fill={aceso ? "#ffd48f" : "#1a2440"} />
            <rect x={x + w * 0.72} y={y + 22} width={w * 0.2} height={h - 22} fill={aceso ? "#c98a3a" : "#131c34"} />
            {aceso && <ellipse cx={x + w / 2} cy="206" rx={w * 0.5} ry="10" fill="#ffb547" opacity=".22" />}
          </g>
        );
      })}
      {[[190, "#5b97ff"], [452, "#ffb547"], [640, "#5b97ff"]].map(([x, cor]) => (
        <g key={x} transform={`translate(${x} 182)`}>
          <path d="M0 34C-4 24-13 18-13 6a13 13 0 1 1 26 0c0 12-9 18-13 28z" fill={cor as string} stroke="#fff" strokeWidth="1.5" />
          <circle cy="6" r="6" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}
