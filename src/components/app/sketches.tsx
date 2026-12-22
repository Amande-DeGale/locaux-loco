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

/**
 * La pancarte validée du début, version compacte pour l'en-tête :
 * panneau blanc à cadre rouge, bande rouge, slogan en barres et piquet de bois.
 */
export function HeaderSign({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 330"
      className={className}
      role="img"
      aria-label="Pancarte LOCAUX LOCO — se loger, sans virer fou !"
    >
      <rect x="110" y="236" width="20" height="86" className="fill-wood" />
      <rect x="110" y="236" width="7" height="86" className="fill-wood-light" />
      <rect x="103" y="314" width="34" height="9" rx="4" className="fill-wood-dark" />
      <rect
        x="8"
        y="8"
        width="224"
        height="232"
        rx="8"
        className="fill-card stroke-accent"
        strokeWidth="8"
      />
      <path d="M14 20a6 6 0 0 1 6-6h200a6 6 0 0 1 6 6v54H14z" className="fill-accent" />
      <path d="M40 128h160v16H40zM58 168h124v14H58z" className="fill-ink" opacity=".85" />
      <path d="M120 206l9 7-9 7-9-7z" className="fill-accent" />
    </svg>
  );
}

/**
 * La grande pancarte du hero — le dessin validé du début : panneau blanc à cadre rouge,
 * bande rouge « LOCAUX LOCO », slogan en lettres noires, losange rouge et piquet de bois.
 */
export function HeroSign({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 330"
      className={className}
      role="img"
      aria-label="Pancarte LOCAUX LOCO — se loger, sans virer fou !"
    >
      <rect x="110" y="236" width="20" height="86" className="fill-wood" />
      <rect x="110" y="236" width="7" height="86" className="fill-wood-light" />
      <rect x="103" y="314" width="34" height="9" rx="4" className="fill-wood-dark" />
      <rect
        x="8"
        y="8"
        width="224"
        height="232"
        rx="8"
        className="fill-card stroke-accent"
        strokeWidth="6"
      />
      <path d="M14 20a6 6 0 0 1 6-6h200a6 6 0 0 1 6 6v54H14z" className="fill-accent" />
      <text
        x="120"
        y="55"
        textAnchor="middle"
        className="fill-accent-foreground font-sans"
        fontSize="25"
        fontWeight="900"
        letterSpacing="0.5"
      >
        LOCAUX LOCO
      </text>
      <text
        x="120"
        y="140"
        textAnchor="middle"
        className="fill-ink font-sans"
        fontSize="26"
        fontWeight="900"
        letterSpacing="-0.3"
      >
        SE LOGER,
      </text>
      <text
        x="120"
        y="182"
        textAnchor="middle"
        className="fill-ink font-sans"
        fontSize="23.5"
        fontWeight="900"
        letterSpacing="-0.4"
      >
        SANS VIRER FOU!
      </text>
      <path d="M120 206l9 7-9 7-9-7z" className="fill-accent" />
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
