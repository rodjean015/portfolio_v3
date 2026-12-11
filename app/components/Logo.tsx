/**
 * "RV." monogram: the R's leg runs straight into the V as one stroke,
 * finished with an emerald full stop. No background tile.
 *
 * Strokes use `currentColor`, so the mark follows the surrounding text colour:
 * black on light surfaces, white on dark ones.
 *
 * The `.logo-stroke` and `.logo-dot` classes are animation hooks.
 */
export function LogoMark({ className }: { className?: string }) {
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg viewBox="6.5 6 29 28" aria-hidden className={className}>
      {/* R: stem and bowl */}
      <path className="logo-stroke" d="M8.5 32V8h8a6 6 0 0 1 0 12h-8" style={stroke} />
      {/* The R's leg, continuing into the V */}
      <path className="logo-stroke" d="M13 20l7.6 12L29.2 8" style={stroke} />
      <circle className="logo-dot" cx="32.5" cy="30.5" r="2.3" fill="#10b981" />
    </svg>
  );
}
