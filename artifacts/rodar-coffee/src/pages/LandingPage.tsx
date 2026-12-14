import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Coffee,
  Flame,
  Instagram,
  Mail,
  Check,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Sprout,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import songSrc from "@assets/song_1.wmv.mp3";
import logoImg from "@assets/logo-rodar-negro.png";
import empaqueBenjamin from "@assets/empaque_benjamin.jpg";
import empaqueChiroso from "@assets/empaque_chiroso.jpg";
import caficultorImg from "@assets/caficultor_1775060423209.jpeg";
import procesoImg from "@assets/proceso_1775060423206.jpeg";
import ilustracionImg from "@assets/ilustracion_acuarela_1775060423210.jpeg";
import opinion1 from "@assets/opinion_1.png";
import opinion2 from "@assets/opinion_2.png";
import opinion3 from "@assets/opinion_3.png";
import opinion4 from "@assets/opinion_4.png";
import opinion5 from "@assets/opinion_5.png";
import opinion6 from "@assets/opinion_6.png";
import opinion7 from "@assets/opinion_7.png";
import fondoPrensa from "@assets/fondo_3.jpg";
import fondoCerezas from "@assets/cerezas.jpg";
import fondoTractor from "@assets/cafetal_tractor.jpg";
import fondoCafetal from "@assets/cafetal_aereo.jpg";

import ScrollStory from "@/components/ScrollStory";
import "@/styles/redesign.css";

const whatsappHref = `https://wa.me/573178874905?text=${encodeURIComponent(
  "Hola!! Estoy viendo su café y me llamó mucho la atención la historia detrás. Se siente muy auténtico todo lo que transmiten!\n\nQuería preguntarles qué cafés o referencias tienen disponibles y cuál me recomendarían para empezar.\n¡Gracias de antemano!",
)}`;

const whatsappHrefBenjamin = `https://wa.me/573178874905?text=${encodeURIComponent(
  "Hola! 👋 Vi su página y me llamó mucho la atención el *Café Clásico de Don Benjamín* ☕\n\nMe atrajeron las notas de chocolate, cítrico y panela — suena a una taza muy especial.\n\n¿Qué presentaciones tienen disponibles (250g / 340g) y cuáles son los precios?\n\n¡Gracias de antemano!",
)}`;

const whatsappHrefNelson = `https://wa.me/573178874905?text=${encodeURIComponent(
  "Hola! 👋 Vi su página y me llamó mucho la atención el *Café Chiroso de Don Nelson* ☕\n\nMe atrajeron las notas de limoncillo, guarapo y naranja — ¡suena muy diferente y refrescante!\n\n¿Qué presentaciones tienen disponibles (250g / 340g) y cuáles son los precios?\n\n¡Gracias de antemano!",
)}`;

const instagramUrl =
  "https://www.instagram.com/rodar.coffee?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";

const navItems = [
  { name: "Historia", href: "#story" },
  { name: "Nuestro Café", href: "#product" },
  { name: "Proceso", href: "#process" },
  { name: "Clientes", href: "#clientes" },
  { name: "Tu café ideal", href: "#quiz" },
  { name: "Contacto", href: "#contact" },
];

const products = [
  {
    title: "Café Clásico de Don Benjamín",
    tab: "Clásico de Don Benjamín",
    img: empaqueBenjamin,
    href: whatsappHrefBenjamin,
    specs: [
      ["Origen", "Caicedo, Antioquia"],
      ["Finca", "Peña Blanca"],
      ["Caficultor", "Benjamín Graciano"],
      ["Altura", "1883 m.s.n.m."],
      ["Proceso & Variedad", "Lavado / Blend"],
      ["Contenido", "250 g / 340 g"],
    ],
    notes: ["Chocolate", "Cítrico", "Panela"],
    prices: { 250: 30000, 340: 40000 },
  },
  {
    title: "Café Chiroso de Don Nelson",
    tab: "Chiroso de Don Nelson",
    img: empaqueChiroso,
    href: whatsappHrefNelson,
    specs: [
      ["Región", "Caicedo, Antioquia"],
      ["Finca", "La Soledad"],
      ["Caficultor", "Nelson Gómez"],
      ["Altura", "1.910 m.s.n.m."],
      ["Proceso & Variedad", "Lavado / Chiroso"],
      ["Contenido", "250 g /340 g"],
    ],
    notes: ["Limoncillo", "Guarapo", "Naranja"],
    prices: { 250: 40000, 340: 54000 },
  },
];

const SIZES = [250, 340] as const;
type Size = (typeof SIZES)[number];
/** Cart lines keyed by "<product index>-<grams>", holding the quantity. */
type Cart = Record<string, number>;
const CART_KEY = "rodar-cart";

const cop = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

function loadCart(): Cart {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) ?? "{}");
    const cart: Cart = {};
    for (const [k, v] of Object.entries(raw)) {
      const [pi, g] = k.split("-").map(Number);
      if (products[pi] && (SIZES as readonly number[]).includes(g) && Number(v) > 0) {
        cart[k] = Math.min(99, Math.floor(Number(v)));
      }
    }
    return cart;
  } catch {
    return {};
  }
}

const opinions = [opinion1, opinion2, opinion3, opinion4, opinion5, opinion6, opinion7];

const quiz = [
  {
    q: "¿Qué sabores disfrutas más en tu taza?",
    o: [
      ["Dulces, a chocolate y panela", 0],
      ["Frutales y cítricos, como limoncillo y naranja", 1],
    ],
  },
  {
    q: "¿Cómo te gusta tu café?",
    o: [
      ["Balanceado y fácil de disfrutar todos los días", 0],
      ["Aromático y diferente, para descubrir algo nuevo", 1],
    ],
  },
] as const;

const SLIDE_MS = 6000;
/** How fast the opinions glide, in pixels per millisecond (about 40 px a second). */
const OPINION_SPEED = 0.04;
/** After the visitor touches a carousel, autoplay waits this long before resuming. */
const RESUME_MS = 8000;

/** Fades and lifts its content in the first time it scrolls into view. */
function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.9, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

export default function LandingPage() {
  const reduceMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [product, setProduct] = useState(-1);
  const [picks, setPicks] = useState(() => products.map(() => ({ size: 250 as Size, qty: 1 })));
  const [cart, setCart] = useState<Cart>(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [added, setAdded] = useState(-1);
  const [opinion, setOpinion] = useState(0);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: parallaxRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "¡Buenos días!" : hour < 19 ? "¡Buenas tardes!" : "¡Buenas noches!";

  // Header shrinks after the first scroll.
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hero slides advance on their own on every device and browser. A plain interval
  // keeps going in Safari too; it only skips ticks while the tab is hidden.
  const [heroTick, setHeroTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setSlide((s) => (s + 1) % 3);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [heroTick]);
  const goSlide = (i: number) => {
    setSlide((i + 3) % 3);
    setHeroTick((t) => t + 1); // restart the timer so a manual choice gets a full turn
  };

  // Background music: start right away or on the first interaction.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;
    audio.muted = false;
    const events = ["click", "scroll", "touchstart", "keydown"] as const;
    const startOnInteraction = () => {
      audio.play().catch(() => {});
      events.forEach((e) => window.removeEventListener(e, startOnInteraction));
    };
    audio.play().catch(() => {
      events.forEach((e) => window.addEventListener(e, startOnInteraction));
    });
    return () => events.forEach((e) => window.removeEventListener(e, startOnInteraction));
  }, []);


  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  };

  // Opinions glide on their own, without stopping. The list is rendered twice so the loop
  // never runs out: once the first copy has scrolled past, the rail jumps back by one copy,
  // which looks identical. Hovering with a mouse holds it; a touch or an arrow pauses it briefly.
  const pausedUntil = useRef(0);
  const hovering = useRef(false);
  const pauseOpinions = (ms = RESUME_MS) => {
    pausedUntil.current = Date.now() + ms;
  };
  const railGeometry = () => {
    const rail = railRef.current;
    const first = rail?.children[0] as HTMLElement | undefined;
    const copy = rail?.children[opinions.length] as HTMLElement | undefined;
    if (!rail || !first || !copy) return null;
    const loop = copy.offsetLeft - first.offsetLeft;
    return { rail, first, loop, step: loop / opinions.length };
  };
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let pos = railRef.current?.scrollLeft ?? 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const g = railGeometry();
      if (g) {
        const { rail, first, loop, step } = g;
        const moving =
          !hovering.current &&
          Date.now() >= pausedUntil.current &&
          document.visibilityState === "visible";
        if (Math.abs(rail.scrollLeft - pos) > 2 || !moving) pos = rail.scrollLeft;
        if (moving) {
          pos += dt * OPINION_SPEED;
          if (pos >= loop) pos -= loop;
          rail.scrollLeft = pos;
        }
        const center = rail.scrollLeft + rail.clientWidth / 2 - first.offsetLeft - first.offsetWidth / 2;
        const n = opinions.length;
        const i = ((Math.round(center / step) % n) + n) % n;
        setOpinion((o) => (o === i ? o : i));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const stepOpinion = (dir: number) => {
    const g = railGeometry();
    if (!g) return;
    pauseOpinions(2500);
    if (dir < 0 && g.rail.scrollLeft < g.step) g.rail.scrollLeft += g.loop;
    g.rail.scrollBy({ left: dir * g.step, behavior: "smooth" });
  };
  const goOpinion = (i: number) => {
    const g = railGeometry();
    if (!g) return;
    pauseOpinions(2500);
    let left = g.first.offsetLeft + i * g.step - (g.rail.clientWidth - g.first.offsetWidth) / 2;
    if (left < 0) left += g.loop;
    g.rail.scrollTo({ left, behavior: "smooth" });
  };

  // A hero button points at one product: highlight its card for a moment.
  const showProduct = (i: number) => {
    setProduct(i);
    window.setTimeout(() => setProduct(-1), 2200);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* private mode: the cart just won't survive a reload */
    }
  }, [cart]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen]);

  const setPick = (i: number, change: Partial<{ size: Size; qty: number }>) =>
    setPicks((ps) => ps.map((p, k) => (k === i ? { ...p, ...change } : p)));

  const addToCart = (i: number) => {
    const { size, qty } = picks[i];
    const key = `${i}-${size}`;
    setCart((c) => ({ ...c, [key]: Math.min(99, (c[key] ?? 0) + qty) }));
    setPick(i, { qty: 1 });
    setAdded(i);
    window.setTimeout(() => setAdded((a) => (a === i ? -1 : a)), 1600);
  };

  const setLine = (key: string, qty: number) =>
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[key];
      else next[key] = Math.min(99, qty);
      return next;
    });

  const lines = Object.entries(cart).map(([key, qty]) => {
    const [pi, g] = key.split("-").map(Number);
    const p = products[pi];
    const price = p.prices[g as Size];
    return { key, qty, p, g, price, sub: price * qty };
  });
  const cartCount = lines.reduce((n, l) => n + l.qty, 0);
  const cartTotal = lines.reduce((n, l) => n + l.sub, 0);
  const orderHref = `https://wa.me/573178874905?text=${encodeURIComponent(
    `¡Hola! Quiero hacer este pedido de Rodar Coffee:\n\n${lines
      .map((l) => `• ${l.qty} x ${l.p.title} (${l.g} g): ${cop.format(l.sub)}`)
      .join("\n")}\n\nTotal: ${cop.format(cartTotal)}\n\n¿Me confirman disponibilidad y el costo del envío? ¡Gracias!`,
  )}`;
  const pick = (v: number) => {
    setScore((s) => s + v);
    setStep((s) => s + 1);
  };
  const recommended = products[score >= 1 ? 1 : 0];

  const heroSlides = [
    {
      bg: fondoCafetal,
      tab: "Historias que ruedan",
      content: (
        <>
          <span className="pill">
            <i />
            Origen Único
          </span>
          <h1>
            Historias que ruedan <em>hasta tu taza</em>
          </h1>
          <p>
            Café artesanal colombiano, cultivado con paciencia y tradición en las montañas de
            Antioquia.
          </p>
          <div className="ctas">
            <a className="btn" href="#product">
              Descubre nuestro café <ArrowRight />
            </a>
            <a className="btn ghost" href="#story">
              Nuestra Historia
            </a>
          </div>
        </>
      ),
    },
    {
      bg: fondoTractor,
      tab: "Don Benjamín",
      content: (
        <>
          <span className="pill">
            <i />
            Lavado / Blend · 1883 m.s.n.m.
          </span>
          <div className="h1">
            Café Clásico <em>de Don Benjamín</em>
          </div>
          <p>Chocolate · Cítrico · Panela</p>
          <div className="ctas">
            <a className="btn" href="#product" onClick={() => showProduct(0)}>
              Ver ficha
            </a>
            <a className="btn ghost" href="#quiz">
              Guía de productos
            </a>
          </div>
        </>
      ),
    },
    {
      bg: fondoCerezas,
      tab: "Don Nelson",
      content: (
        <>
          <span className="pill">
            <i />
            Lavado / Chiroso · 1.910 m.s.n.m.
          </span>
          <div className="h1">
            Café Chiroso <em>de Don Nelson</em>
          </div>
          <p>Limoncillo · Guarapo · Naranja</p>
          <div className="ctas">
            <a className="btn" href="#product" onClick={() => showProduct(1)}>
              Ver ficha
            </a>
            <a className="btn ghost" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Pedir mi café ya!
            </a>
          </div>
        </>
      ),
    },
  ];

  return (
    <div className="rc">
      <audio ref={audioRef} src={songSrc} loop preload="auto" />


      <header className={`${isScrolled ? "sc" : ""} ${menuOpen ? "open" : ""}`}>
        <div className="wrap">
          <a className="brand" href="#top" aria-label="Rodar Coffee">
            <img src={logoImg} alt="Logo Rodar Coffee" />
            Rodar Coffee
          </a>
          <nav>
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {item.name}
              </a>
            ))}
            <Link href="/guia">Guía de Preparación</Link>
          </nav>
          <div className="hbtns">
            <a className="btn ghost" href="#product">
              Comprar
            </a>
            <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Pedir mi café ya!
            </a>
          </div>
          <button
            className="cartb"
            aria-label={`Ver carrito (${cartCount} ${cartCount === 1 ? "producto" : "productos"})`}
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag />
            {cartCount > 0 && <span key={cartCount}>{cartCount}</span>}
          </button>
          <button
            className="menu"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <button
        onClick={toggleMute}
        aria-label={muted ? "Activar sonido" : "Silenciar"}
        className="mute"
      >
        {muted ? <VolumeX /> : <Volume2 />}
      </button>

      {menuOpen && (
        <div className="mpanel" onClick={() => setMenuOpen(false)}>
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.name}
            </a>
          ))}
          <Link href="/guia">Guía de Preparación</Link>
          <div className="mbtns">
            <a className="btn ghost" href="#product">
              Comprar
            </a>
            <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Pedir mi café ya!
            </a>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="cart" role="dialog" aria-modal="true" aria-label="Tu carrito">
          <div className="cshade" onClick={() => setCartOpen(false)} />
          <aside>
            <div className="ctop">
              <h3>Tu carrito</h3>
              <button aria-label="Cerrar carrito" onClick={() => setCartOpen(false)}>
                <X />
              </button>
            </div>
            {lines.length === 0 ? (
              <div className="cempty">
                <ShoppingBag />
                <p>Tu carrito está vacío.</p>
                <a className="btn" href="#product" onClick={() => setCartOpen(false)}>
                  Ver nuestros cafés
                </a>
              </div>
            ) : (
              <>
                <ul>
                  {lines.map((l) => (
                    <li key={l.key}>
                      <img src={l.p.img} alt="" />
                      <div>
                        <b>{l.p.title}</b>
                        <span>
                          {l.g} g · {cop.format(l.price)} c/u
                        </span>
                        <div className="qty sm">
                          <button aria-label="Quitar uno" onClick={() => setLine(l.key, l.qty - 1)}>
                            <Minus />
                          </button>
                          <output>{l.qty}</output>
                          <button
                            aria-label="Agregar uno"
                            disabled={l.qty >= 99}
                            onClick={() => setLine(l.key, l.qty + 1)}
                          >
                            <Plus />
                          </button>
                        </div>
                      </div>
                      <div className="cr">
                        <b>{cop.format(l.sub)}</b>
                        <button aria-label={`Eliminar ${l.p.title} ${l.g} g`} onClick={() => setLine(l.key, 0)}>
                          <Trash2 />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="cfoot">
                  <div className="ctotal">
                    <span>Total</span>
                    <b>{cop.format(cartTotal)}</b>
                  </div>
                  <p>El envío se confirma por WhatsApp según tu ciudad.</p>
                  <a className="btn" href={orderHref} target="_blank" rel="noopener noreferrer">
                    <MessageCircle />
                    Finalizar pedido por WhatsApp
                  </a>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      <main>
        <section className="hero" id="top" aria-roledescription="carrusel">
          {heroSlides.map((s, i) => (
            <div key={s.tab} className={`hs ${i === slide ? "on" : ""}`} aria-hidden={i !== slide}>
              <div className="bgi" style={{ backgroundImage: `url(${s.bg})` }} />
              <div className="wrap">
                <div className="txt">{s.content}</div>
              </div>
            </div>
          ))}
          <div className="hnav">
            <div className="wrap">
              {heroSlides.map((s, i) => (
                <button
                  // A new key restarts the progress animation on every change.
                  key={`${s.tab}-${i === slide ? slide : "x"}`}
                  className={`tab ${i === slide ? "on" : ""} ${i < slide ? "done" : ""}`}
                  aria-label={`Diapositiva ${i + 1}`}
                  onClick={() => goSlide(i)}
                >
                  <span>{s.tab}</span>
                </button>
              ))}
              <button className="ar" aria-label="Siguiente" onClick={() => goSlide(slide + 1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>

        <ScrollStory whatsappHref={whatsappHref} />

        <section className="story" id="story">
          <div className="wrap">
            <Reveal>
              <figure>
                <img src={caficultorImg} alt="Benjamín Graciano, Caficultor" />
                <figcaption>Benjamín Graciano, Caficultor</figcaption>
              </figure>
            </Reveal>
            <div>
              <Reveal>
                <h2>Nuestra Historia</h2>
              </Reveal>
              <Reveal delay={0.12}>
                <div className="tags">
                  <span>Caicedo, Antioquia</span>
                  <span>Finca La Peña</span>
                  <span>Vereda El Encanto</span>
                </div>
              </Reveal>
              <p>
                Benjamín Graciano ha vivido toda su vida en Caicedo, Antioquia. A sus 74 años, aún
                madruga cada día con la misma disciplina de siempre, como si la tierra lo llamara
                por su nombre al amanecer. Es caficultor por oficio, pero sobre todo por amor: amor
                a su pueblo, a sus raíces, a esa vida sencilla que ha construido entre montañas.
              </p>
              <p>
                Nuestra historia está sembrada en la vereda El Encanto, finca La Peña, donde el
                tiempo parece moverse más despacio. Allí Benjamin disfruta del silencio del campo,
                del canto de las aves que acompañan las jornadas y de la calma que se respira en
                cada rincón. Le gusta contemplar el jardín que con tanto cuidado ha cultivado su
                amada Edilia Caro, como quien mira florecer los recuerdos compartidos.
              </p>
              <p>
                Un hombre amoroso, de sonrisa fácil, de esos que alegran el día sin proponérselo. En
                mi última visita, con la sencillez que lo caracteriza, me preguntó:
              </p>
              <p className="q">—Ahijado, ¿usted cómo hace para vivir en la ciudad?</p>
              <p>Y enseguida, casi como un consejo envuelto en cariño, añadió:</p>
              <p className="q">—Venga más seguido, que aquí se desestresa del ruido de Medellín.</p>
              <p>
                Benjamín es de los que aman lo simple: el trabajo honesto, la conversación sin
                prisa, la vida sin artificios. Entre sus días de cosecha también hay espacio para
                la música. Le gusta cantar mientras recoge café, reunirse con los amigos a tocar
                guitarra y dejar que la risa fluya entre acordes y anécdotas.
              </p>
              <p>
                Y cuando cae la tarde, el plan puede ser tan sencillo como sentarse a "pelar el
                siete" — ese juego de cartas que se vuelve excusa perfecta para compartir, reír y
                sentirse en casa. Así es él: un hombre hecho de tierra, de calma y de historias. Un
                recordatorio vivo de que, a veces, la verdadera riqueza está en saber disfrutar lo
                esencial.
              </p>
            </div>
          </div>
        </section>

        <section className="products" id="product">
          <div className="wrap">
            <Reveal className="head">
              <h2>Cafe de Nuestros Caficultores</h2>
              <p className="lead">Elige la presentación y la cantidad, y arma tu pedido.</p>
            </Reveal>
            <div className="pgrid">
              {products.map((p, i) => {
                const pick = picks[i];
                return (
                  <Reveal key={p.title} delay={i * 0.12} className={`pcard ${i === product ? "hl" : ""}`}>
                    <div className="ph">
                      <img src={p.img} alt={p.title} loading="lazy" />
                      <span className="num">
                        0{i + 1} / 0{products.length}
                      </span>
                    </div>
                    <div className="bd">
                      <h3>{p.title}</h3>
                      <dl>
                        {p.specs.map(([k, v]) => (
                          <div key={k}>
                            <dt>{k}</dt>
                            <dd>{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="notes">Notas de cata</div>
                      <div className="chips">
                        {p.notes.map((n) => (
                          <span key={n}>{n}</span>
                        ))}
                      </div>

                      <div className="buy">
                        <div className="sizes" role="radiogroup" aria-label="Presentación">
                          {SIZES.map((g) => (
                            <button
                              key={g}
                              role="radio"
                              aria-checked={pick.size === g}
                              className={pick.size === g ? "on" : ""}
                              onClick={() => setPick(i, { size: g })}
                            >
                              <b>{g} g</b>
                              <span>{cop.format(p.prices[g])}</span>
                            </button>
                          ))}
                        </div>
                        <div className="row">
                          <div className="qty" aria-label="Cantidad">
                            <button
                              aria-label="Quitar uno"
                              disabled={pick.qty <= 1}
                              onClick={() => setPick(i, { qty: Math.max(1, pick.qty - 1) })}
                            >
                              <Minus />
                            </button>
                            <output aria-live="polite">{pick.qty}</output>
                            <button
                              aria-label="Agregar uno"
                              disabled={pick.qty >= 99}
                              onClick={() => setPick(i, { qty: Math.min(99, pick.qty + 1) })}
                            >
                              <Plus />
                            </button>
                          </div>
                          <button
                            className={`btn add ${added === i ? "ok" : ""}`}
                            onClick={() => addToCart(i)}
                          >
                            {added === i ? <Check /> : <ShoppingBag />}
                            {added === i ? "Agregado" : "Agregar al carrito"}
                          </button>
                        </div>
                        <div className="sum">
                          Subtotal <b>{cop.format(p.prices[pick.size] * pick.qty)}</b>
                        </div>
                        <a className="wa" href={p.href} target="_blank" rel="noopener noreferrer">
                          <MessageCircle />
                          Preguntar por WhatsApp
                        </a>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section
          className="clients"
          id="clientes"
          style={{ ["--bg-photo" as string]: `url(${fondoCerezas})` }}
        >
          <Reveal className="wrap head">
            <h2>Lo que opinan nuestros clientes</h2>
            <p className="lead">Experiencias reales de quienes ya prueban nuestro café.</p>
          </Reveal>
          <div
            className="rail"
            ref={railRef}
            tabIndex={0}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") hovering.current = true;
            }}
            onPointerLeave={() => {
              hovering.current = false;
            }}
            onPointerDown={() => pauseOpinions()}
            onWheel={() => pauseOpinions()}
            onTouchStart={() => pauseOpinions(4000)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                stepOpinion(1);
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                stepOpinion(-1);
              }
            }}
          >
            {[...opinions, ...opinions].map((src, i) => (
              <figure key={i} aria-hidden={i >= opinions.length}>
                <img
                  src={src}
                  alt={i < opinions.length ? `Opinión de cliente ${i + 1}` : ""}
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
          <div className="ctrl">
            <button className="ar" aria-label="Opinión anterior" onClick={() => stepOpinion(-1)}>
              ←
            </button>
            <div className="cdots">
              {opinions.map((src, i) => (
                <button
                  key={src}
                  aria-label={`Ver opinión ${i + 1}`}
                  className={i === opinion ? "on" : ""}
                  onClick={() => goOpinion(i)}
                />
              ))}
            </div>
            <button className="ar" aria-label="Opinión siguiente" onClick={() => stepOpinion(1)}>
              →
            </button>
          </div>
        </section>

        <section className="process" id="process">
          <div className="wrap">
            <Reveal className="top">
              <div>
                <h2>Nuestro Proceso</h2>
                <p className="lead" style={{ marginTop: 16 }}>
                  Del campo a la taza, cuidamos cada detalle para ofrecerte la mejor expresión de
                  nuestra tierra.
                </p>
              </div>
            </Reveal>
            <div className="pillars">
              {[
                {
                  img: procesoImg,
                  icon: <Sprout />,
                  t: "Cosecha",
                  d: "Seleccionamos los mejores granos en su punto exacto de madurez.",
                },
                {
                  img: fondoTractor,
                  icon: <Flame />,
                  t: "Tostión",
                  d: "Tostamos en pequeños lotes para preservar cada nota del origen.",
                },
                {
                  img: fondoPrensa,
                  icon: <Coffee />,
                  t: "Brew",
                  d: "El resultado: una taza excepcional que cuenta su historia en cada sorbo.",
                },
              ].map((s, i) => (
                <Reveal key={s.t} delay={i * 0.12} className="pl">
                  <div className="bgi" style={{ backgroundImage: `url(${s.img})` }} />
                  <span className="ic">{s.icon}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section
          className="quiz"
          id="quiz"
          style={{ ["--bg-photo" as string]: `url(${fondoTractor})` }}
        >
          <div className="wrap">
            <Reveal>
              <h2>¿Cuál café es para ti?</h2>
              <div className="hi">{greeting}</div>
              <p className="lead">
                Responde 2 preguntas y te decimos cuál de nuestros cafés va mejor con tu gusto.
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="qbox" aria-live="polite">
                {step < quiz.length ? (
                  <>
                    <div className="qstep">
                      Pregunta {step + 1} de {quiz.length}
                    </div>
                    <div className="qbar">
                      <i style={{ width: `${(step / quiz.length) * 100}%` }} />
                    </div>
                    <h3>{quiz[step].q}</h3>
                    <div className="opts">
                      {quiz[step].o.map(([label, value]) => (
                        <button key={label} onClick={() => pick(value)}>
                          {label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="qstep">Tu café ideal</div>
                    <div className="qbar">
                      <i style={{ width: "100%" }} />
                    </div>
                    <div className="res">
                      <img src={recommended.img} alt={recommended.title} />
                      <div>
                        <h3>{recommended.title}</h3>
                        <div className="chips">
                          {recommended.notes.map((n) => (
                            <span key={n}>{n}</span>
                          ))}
                        </div>
                        <a
                          className="btn"
                          href={recommended.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MessageCircle />
                          Pedir por WhatsApp
                        </a>
                      </div>
                    </div>
                    <button
                      className="qagain"
                      onClick={() => {
                        setStep(0);
                        setScore(0);
                      }}
                    >
                      Volver a empezar
                    </button>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="exp">
          <div className="wrap">
            <Reveal>
              <h2>Más que café, una experiencia</h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p>Un tributo al arte, la tierra y las manos que lo hacen posible.</p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="frame" ref={parallaxRef}>
                <motion.img
                  src={ilustracionImg}
                  alt="Ilustración acuarela de Rodar Coffee"
                  style={reduceMotion ? undefined : { y: parallaxY }}
                />
              </div>
            </Reveal>
          </div>
        </section>

        <section
          className="contact"
          id="contact"
          style={{ ["--bg-photo" as string]: `url(${fondoCafetal})` }}
        >
          <div className="wrap">
            <Reveal>
              <h2>¿Listo para probar nuestro origen?</h2>
            </Reveal>
            <a className="btn inv" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Pedir por WhatsApp
            </a>
            <Reveal delay={0.12} className="cinfo">
              <a className="ci" href="https://wa.me/573178874905" target="_blank" rel="noopener noreferrer">
                <span className="ic">
                  <MessageCircle />
                </span>
                <h4>WhatsApp</h4>
                <p>+57 317 887 4905</p>
              </a>
              <a className="ci" href={instagramUrl} target="_blank" rel="noopener noreferrer">
                <span className="ic">
                  <Instagram />
                </span>
                <h4>Instagram</h4>
                <p>@rodar.coffee</p>
              </a>
              <a className="ci" href="mailto:rodarcoffee@gmail.com">
                <span className="ic">
                  <Mail />
                </span>
                <h4>Email</h4>
                <p>rodarcoffee@gmail.com</p>
              </a>
            </Reveal>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <img src={logoImg} alt="Rodar Coffee" />
          <p>
            © {new Date().getFullYear()} Rodar Coffee. De Antioquia para el mundo.
            <small>
              Foto de la prensa francesa: Izzy Rivi en
              Unsplash.
            </small>
          </p>
        </div>
      </footer>
    </div>
  );
}
