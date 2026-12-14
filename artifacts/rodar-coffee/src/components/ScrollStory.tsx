import { useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDown, ArrowRight, MessageCircle } from "lucide-react";

type Chapter = {
  title: string[];
  text: string;
  extra?: ReactNode;
};

/**
 * "Del grano a la taza": a pinned stage that tells the coffee's journey while the visitor scrolls.
 * The illustration in the middle changes with the scroll: raw beans, roasting, grinding into a
 * glass, brewing and the finished cup. Each chapter has its own stacked serif headline.
 */
export default function ScrollStory({ whatsappHref }: { whatsappHref: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);

  const chapters: Chapter[] = [
    {
      title: ["Despierta", "el", "grano."],
      text: "Café artesanal colombiano, cultivado con paciencia y tradición en las montañas de Antioquia.",
      extra: (
        <div className="tags">
          <span>Caicedo, Antioquia</span>
          <span>Finca La Peña</span>
          <span>Vereda El Encanto</span>
        </div>
      ),
    },
    {
      title: ["Tostado", "sin", "prisa."],
      text: "Tostamos en pequeños lotes para preservar cada nota del origen: chocolate, panela, limoncillo y naranja.",
    },
    {
      title: ["Molido", "al", "momento."],
      text: "Muele justo antes de preparar y el aroma de la finca llega completo a tu taza.",
    },
    {
      title: ["Gota", "a", "gota."],
      text: "Prensa francesa, Chemex o greca: cada método saca una cara distinta del mismo grano.",
      extra: (
        <Link href="/guia" className="btn ghost">
          Guía de preparación
          <ArrowRight />
        </Link>
      ),
    },
    {
      title: ["Tu taza,", "tu", "ritual."],
      text: "El resultado: una taza excepcional que cuenta su historia en cada sorbo.",
      extra: (
        <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <MessageCircle />
          Pedir mi café ya!
        </a>
      ),
    },
  ];
  const n = chapters.length;

  useMotionValueEvent(p, "change", (v) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    setActive((a) => (a === i ? a : i));
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const room = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (room * (i + 0.5)) / n, behavior: "smooth" });
  };

  // Lets a visitor in a hurry jump straight past the story.
  const skip = () => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + el.offsetHeight;
    window.scrollTo({ top: top - 64, behavior: "smooth" });
  };

  const bar = useTransform(p, [0, 1], ["0%", "100%"]);

  return (
    <section className="sstory" id="intro" ref={ref} aria-label="Del grano a la taza">
      <div className="stage">
        <motion.div className="sbar" style={{ width: bar }} />
        <div className="sgrid">
          <div className="stitle" aria-live="polite">
            {chapters.map((c, i) => (
              <h2 key={c.title.join(" ")} className={i === active ? "on" : ""} aria-hidden={i !== active}>
                {c.title.map((w, k) => (
                  <span key={w} style={{ transitionDelay: `${k * 70}ms` }}>
                    {w}
                  </span>
                ))}
              </h2>
            ))}
          </div>

          <div className="sart">
            <Journey p={p} />
          </div>

          <div className="scopy">
            {chapters.map((c, i) => (
              <div key={c.text} className={`schap ${i === active ? "on" : ""}`} aria-hidden={i !== active}>
                <p>{c.text}</p>
                {c.extra}
              </div>
            ))}
          </div>
        </div>

        <div className="snum" aria-hidden>
          <span key={active}>0{active + 1}</span>
        </div>

        <nav className="sdots" aria-label="Capítulos">
          {chapters.map((c, i) => (
            <button
              key={c.text}
              className={i === active ? "on" : ""}
              aria-label={`Capítulo ${i + 1}: ${c.title.join(" ")}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
            >
              <i />
              <span>0{i + 1}</span>
            </button>
          ))}
        </nav>

        <button className="sskip" onClick={skip}>
          Saltar historia
          <ArrowDown />
        </button>
      </div>
    </section>
  );
}

const RAW = "#A3B09A";
const ROAST = "#4a2f22";
const COFFEE = "#3a2418";

/** Two beans that roast, grind into a glass, brew and end as a cup, all driven by `p` (0 to 1). */
function Journey({ p }: { p: MotionValue<number> }) {
  // Beans: float in chapter 1, roast in 2, shrink away while grinding in 3.
  const beanColor = useTransform(p, [0.18, 0.38], [RAW, ROAST]);
  const creaseColor = useTransform(p, [0.18, 0.38], ["#7d8c73", "#1f130d"]);
  const beanScale = useTransform(p, [0, 0.2, 0.42, 0.52], [1, 1.08, 1, 0.2]);
  const beanOpacity = useTransform(p, [0.44, 0.53], [1, 0]);
  const beanY = useTransform(p, [0, 0.2, 0.42], [10, -6, -30]);
  const leftRot = useTransform(p, [0, 0.5], [-28, 40]);
  const rightRot = useTransform(p, [0, 0.5], [22, -50]);
  const leftX = useTransform(p, [0, 0.42], [-62, -38]);
  const rightX = useTransform(p, [0, 0.42], [62, 38]);

  // Heat while roasting.
  const heat = useTransform(p, [0.2, 0.27, 0.36, 0.42], [0, 1, 1, 0]);
  const heatY = useTransform(p, [0.2, 0.42], [20, -10]);

  // Glass appears for grinding and brewing, then gives way to the cup.
  const glass = useTransform(p, [0.4, 0.47, 0.8, 0.86], [0, 1, 1, 0]);
  const pile = useTransform(p, [0.46, 0.58], [0, 1]);
  const liquid = useTransform(p, [0.62, 0.78], [0, 1]);
  const stream = useTransform(p, [0.6, 0.64, 0.76, 0.8], [0, 1, 1, 0]);

  // Finished cup.
  const cup = useTransform(p, [0.82, 0.9], [0, 1]);
  const cupY = useTransform(p, [0.82, 0.9], [30, 0]);

  return (
    <svg viewBox="0 0 400 420" role="img" aria-label="Del grano a la taza">
      <defs>
        <clipPath id="glass-in">
          <path d="M138 196 L262 196 L250 368 Q249 380 236 380 L164 380 Q151 380 150 368 Z" />
        </clipPath>
      </defs>

      {/* heat waves */}
      <motion.g style={{ opacity: heat, y: heatY }} stroke="#c9a27e" strokeWidth="4" fill="none" strokeLinecap="round">
        <path className="wave" d="M150 330 q10 -14 0 -28 q-10 -14 0 -28" />
        <path className="wave w2" d="M200 340 q10 -14 0 -28 q-10 -14 0 -28 q10 -14 0 -28" />
        <path className="wave w3" d="M250 330 q10 -14 0 -28 q-10 -14 0 -28" />
      </motion.g>

      {/* glass with grounds and coffee */}
      <motion.g style={{ opacity: glass }}>
        <g clipPath="url(#glass-in)">
          <motion.rect
            x="130"
            width="140"
            y="200"
            height="190"
            fill={COFFEE}
            style={{ scaleY: liquid, originY: 1, transformBox: "fill-box" }}
          />
          <motion.path
            d="M140 380 Q170 330 200 338 Q232 330 260 380 Z"
            fill="#5a3a28"
            style={{ scaleY: pile, originY: 1, transformBox: "fill-box" }}
          />
        </g>
        <path
          d="M134 190 L266 190 L253 370 Q251 386 235 386 L165 386 Q149 386 147 370 Z"
          fill="none"
          stroke="#202521"
          strokeOpacity=".55"
          strokeWidth="3"
        />
        <path d="M150 206 L146 330" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity=".7" />
        <motion.rect x="196" y="60" width="8" height="250" rx="4" fill={COFFEE} style={{ opacity: stream }} />
      </motion.g>

      {/* falling grounds */}
      {GRAINS.map((g, i) => (
        <Grain key={i} p={p} {...g} />
      ))}

      {/* beans */}
      <motion.g style={{ y: beanY, scale: beanScale, opacity: beanOpacity }}>
        <motion.g style={{ x: leftX, rotate: leftRot }}>
          <Bean fill={beanColor} crease={creaseColor} />
        </motion.g>
        <motion.g style={{ x: rightX, rotate: rightRot }}>
          <Bean fill={beanColor} crease={creaseColor} />
        </motion.g>
      </motion.g>

      {/* the cup */}
      <motion.g style={{ opacity: cup, y: cupY }}>
        <ellipse cx="200" cy="356" rx="132" ry="20" fill="#E5E7E3" />
        <ellipse cx="200" cy="350" rx="118" ry="14" fill="#FFFFFF" stroke="#d6d9d3" strokeWidth="2" />
        <path d="M282 250 q46 0 42 38 q-4 34 -54 36" fill="none" stroke="#FFFFFF" strokeWidth="16" />
        <path d="M282 250 q46 0 42 38 q-4 34 -54 36" fill="none" stroke="#d6d9d3" strokeWidth="2" />
        <path d="M112 222 L288 222 Q288 330 230 346 L170 346 Q112 330 112 222 Z" fill="#FFFFFF" stroke="#d6d9d3" strokeWidth="2" />
        <ellipse cx="200" cy="224" rx="86" ry="14" fill={COFFEE} />
        <ellipse cx="186" cy="221" rx="30" ry="4" fill="#6b4a36" opacity=".6" />
        <path d="M120 262 Q200 286 280 262" stroke="#354B3B" strokeWidth="6" fill="none" opacity=".85" />
        <g stroke="#A3B09A" strokeWidth="5" fill="none" strokeLinecap="round">
          <path className="steam" d="M170 200 q-12 -22 0 -44 q12 -22 0 -44" />
          <path className="steam s2" d="M200 196 q-12 -22 0 -44 q12 -22 0 -44" />
          <path className="steam s3" d="M230 200 q-12 -22 0 -44 q12 -22 0 -44" />
        </g>
      </motion.g>
    </svg>
  );
}

function Bean({ fill, crease }: { fill: MotionValue<string>; crease: MotionValue<string> }) {
  return (
    <g transform="translate(200 150)">
      <motion.ellipse cx="0" cy="0" rx="56" ry="78" style={{ fill }} />
      <ellipse cx="-14" cy="-22" rx="14" ry="26" fill="#FFFFFF" opacity=".18" />
      <motion.path
        d="M5 -70 C-26 -28 30 16 -5 70"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        style={{ stroke: crease }}
      />
    </g>
  );
}

// Deterministic spread of ground coffee particles.
const GRAINS = Array.from({ length: 26 }, (_, i) => {
  const r = (k: number) => {
    const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    x: 200 + (r(1) - 0.5) * 70,
    endX: 200 + (r(2) - 0.5) * 100,
    endY: 340 + r(3) * 30,
    size: 3 + r(4) * 4,
    delay: r(5) * 0.07,
  };
});

function Grain({
  p,
  x,
  endX,
  endY,
  size,
  delay,
}: {
  p: MotionValue<number>;
  x: number;
  endX: number;
  endY: number;
  size: number;
  delay: number;
}) {
  const start = 0.43 + delay;
  const end = start + 0.09;
  const cx = useTransform(p, [start, end], [x, endX]);
  const cy = useTransform(p, [start, end], [130, endY]);
  const opacity = useTransform(p, [start - 0.01, start + 0.01, end, end + 0.03], [0, 1, 1, 0]);
  return <motion.circle r={size} fill="#5a3a28" style={{ opacity }} cx={cx} cy={cy} />;
}
