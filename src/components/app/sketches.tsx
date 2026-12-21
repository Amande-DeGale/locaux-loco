import { useId } from "react";

/**
 * Dessins maison (SVG en ligne, aucune image ni dépendance) :
 * - la pancarte LOCAUX LOCO (version en-tête et version hero, avec crochets et fils) ;
 * - le triplex montréalais au crayon (fond du hero, blocs « Sans photo », pages internes) ;
 * - un trait de crayon pour souligner les titres.
 * Toutes les couleurs passent par les tokens (currentColor / fill-* / stroke-*).
 */

/** Triplex au crayon — repris du croquis validé (façade, escaliers en colimaçon, arbustes). */
export function TriplexSketch({
  className = "",
  viewBox = "0 70 820 340",
}: {
  className?: string;
  viewBox?: string;
}) {
  const filterId = `crayon-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox={viewBox}
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.018"
            numOctaves="3"
            seed="7"
            result="b"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="b"
            scale="1.7"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>
        <path d="M18 390 C 180 385 380 394 800 388" strokeWidth="2.6" />

        <path d="M84 388 L84 106 L716 106 L716 388" />
        <path
          d="M68 100 L732 101 M68 100 L68 112 M732 101 L732 113 M68 112 L732 113"
          strokeWidth="2.6"
        />

        <path d="M84 204 L716 207" opacity=".55" />
        <path d="M84 308 L716 305" opacity=".55" />

        <rect x="104" y="124" width="68" height="62" rx="3" />
        <path d="M138 124v62M104 155h68" opacity=".7" />
        <rect x="232" y="124" width="68" height="62" rx="3" />
        <path d="M266 124v62M232 155h68" opacity=".7" />
        <rect x="452" y="124" width="68" height="62" rx="3" />
        <path d="M486 124v62M452 155h68" opacity=".7" />
        <rect x="580" y="124" width="68" height="62" rx="3" />
        <path d="M614 124v62M580 155h68" opacity=".7" />

        <rect x="104" y="222" width="68" height="62" rx="3" />
        <path d="M138 222v62M104 253h68" opacity=".7" />
        <rect x="232" y="222" width="68" height="62" rx="3" />
        <path d="M266 222v62M232 253h68" opacity=".7" />
        <rect x="580" y="222" width="68" height="62" rx="3" />
        <path d="M614 222v62M580 253h68" opacity=".7" />

        <rect x="104" y="320" width="68" height="62" rx="3" />
        <path d="M138 320v62M104 351h68" opacity=".7" />
        <rect x="232" y="320" width="68" height="62" rx="3" />
        <path d="M266 320v62M232 351h68" opacity=".7" />
        <rect x="580" y="320" width="68" height="62" rx="3" />
        <path d="M614 320v62M580 351h68" opacity=".7" />

        <rect x="452" y="222" width="68" height="62" rx="2" />
        <path d="M462 230v46h48v-46" opacity=".5" />
        <circle cx="511" cy="256" r="2.6" fill="currentColor" stroke="none" />

        <rect x="452" y="320" width="68" height="68" rx="2" />
        <path d="M462 328v52h48v-52" opacity=".5" />
        <circle cx="511" cy="356" r="2.6" fill="currentColor" stroke="none" />

        <path d="M420 258 H566" strokeWidth="2.4" />
        <path d="M420 300 H566" />
        <path d="M424 258v42M459 258v42M494 258v42M529 258v42M564 258v42" strokeWidth="1.8" />

        <path d="M312 388 L424 300" strokeWidth="2.4" />
        <path d="M348 388 L460 300" strokeWidth="2.4" />
        <path
          d="M327 376h36M343 364h36M358 352h36M373 340h36M388 328h36M404 316h36M419 304h36"
          strokeWidth="2"
        />

        <path d="M28 368 L55 352 L82 368" />
        <path d="M55 352 L50 330" />
        <path d="M50 330 L80 334" />
        <path d="M80 334 L82 368" />
        <circle cx="28" cy="368" r="20" />
        <circle cx="82" cy="368" r="20" />
        <path d="M42 328 L56 329" />
        <path d="M76 330 L88 328" />

        <path d="M242 186 C 241 178 244 173 250 172 C 256 171 259 177 259 186" />
        <path d="M246 172 C 244 167 246 163 250 163 C 254 163 256 167 254 172" />
        <path d="M247 164 l-2 -5 l5 3" />
        <path d="M253 164 l2 -5 l-5 3" />
        <circle cx="248.5" cy="168" r="1" fill="currentColor" stroke="none" />
        <circle cx="251.5" cy="168" r="1" fill="currentColor" stroke="none" />
        <path d="M259 185 c 6 -1 8 -6 6 -10" />

        <path d="M428 300 l2 -9 h8 l2 9" />
        <path d="M434 291 c -4 -6 -1 -13 3 -15 M434 291 c 4 -5 6 -11 3 -15" />
        <path d="M542 300 l2 -9 h8 l2 9" />
        <path d="M548 291 c -4 -6 -1 -13 3 -15 M548 291 c 4 -5 6 -11 3 -15" />

        <path d="M190 388 c -2 -8 2 -13 6 -15 M200 388 c 0 -9 4 -13 8 -14 M208 388 c 2 -7 -1 -11 -4 -13" />

        <path d="M752 388 C 750 364 754 350 752 334" />
        <path d="M752 334 c -20 0 -28 -16 -18 -26 c -8 -14 6 -28 20 -24 c 6 -12 26 -10 28 4 c 14 2 18 20 6 28 c 4 14 -14 22 -24 18 c -4 4 -8 4 -12 0 z" />
      </g>
    </svg>
  );
}

/** Pancarte compacte pour l'en-tête : crochet, deux fils, bande rouge et slogan au crayon. */
export function HeaderSign({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 140"
      className={className}
      role="img"
      aria-label="LOCAUX LOCO — se loger, sans virer fou !"
      fill="none"
    >
      <circle cx="150" cy="4" r="2.8" className="fill-ink" />
      <path d="M141 4h18" className="stroke-ink" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M150 8 24 33M150 8 276 33"
        className="stroke-ink"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g transform="rotate(-1.4 150 90)">
        <path
          d="M22 34 C 90 31 214 35 280 30 L283 128 C 210 131 96 127 19 131 Z"
          className="fill-card stroke-ink"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M30 42 C 100 39 204 43 271 38 L273 89 C 200 92 102 88 28 92 Z"
          className="fill-accent"
        />
        <path
          d="M29 88 C 102 86 202 90 272 86 L273 121 C 206 124 98 120 28 123 Z"
          className="fill-card"
        />
        <path d="M29 89 C 102 87 202 91 272 87" className="stroke-ink" strokeWidth="1.8" />
        <text
          x="150"
          y="73"
          textAnchor="middle"
          className="fill-accent-foreground font-display"
          fontSize="31"
          fontWeight="900"
          letterSpacing="0.4"
        >
          LOCAUX LOCO
        </text>
        <text
          x="150"
          y="115"
          textAnchor="middle"
          className="fill-ink font-script"
          fontSize="30"
          fontWeight="700"
        >
          sans virer fou !
        </text>
      </g>
    </svg>
  );
}

/** Grande pancarte du hero : bordure blanche, bande rouge, crochets/fils, légère rotation. */
export function HeroSign({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 330"
      className={className}
      role="img"
      aria-label="Pancarte LOCAUX LOCO — À louer — se loger, sans virer fou !"
      fill="none"
    >
      <circle cx="150" cy="5" r="3" className="fill-ink" />
      <path
        d="M139 7 C 141 20 159 20 161 7"
        className="stroke-ink"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M150 18 L46 64 M150 18 L254 64"
        className="stroke-ink"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <g transform="rotate(-2 150 185)">
        <path
          d="M20 62 C 90 58 214 63 280 56 L284 300 C 208 304 94 299 18 303 Z"
          className="fill-card stroke-ink"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M29 71 C 100 67 204 72 271 65 L274 291 C 204 295 98 291 27 294 Z"
          className="fill-accent"
        />
        <path
          d="M29 186 C 100 182 204 187 271 180 L274 291 C 204 295 98 291 27 294 Z"
          className="fill-card"
        />
        <path d="M29 186 C 100 182 204 187 271 180" className="stroke-ink" strokeWidth="2.2" />
        <text
          x="150"
          y="116"
          textAnchor="middle"
          className="fill-accent-foreground font-display"
          fontSize="31"
          fontWeight="900"
          letterSpacing="0.4"
        >
          LOCAUX LOCO
        </text>
        <text
          x="150"
          y="145"
          textAnchor="middle"
          className="fill-accent-foreground font-display"
          fontSize="13"
          fontWeight="800"
          letterSpacing="5.5"
        >
          À LOUER
        </text>
        <text
          x="150"
          y="228"
          textAnchor="middle"
          className="fill-ink font-script"
          fontSize="40"
          fontWeight="700"
        >
          se loger,
        </text>
        <text
          x="150"
          y="272"
          textAnchor="middle"
          className="fill-ink font-script"
          fontSize="36"
          fontWeight="700"
        >
          sans virer fou !
        </text>
      </g>
    </svg>
  );
}

/** Trait de crayon irrégulier pour souligner un titre. */
export function SketchUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M3 6 C 45 2 90 9 130 5 C 160 2 190 7 217 4"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
