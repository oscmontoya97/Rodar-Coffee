import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Instagram, Thermometer, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import logoImg from "@assets/logo-rodar-negro.png";
import caficultorImg from "@assets/caficultor_1775060423209.jpeg";
import fondoPrensa from "@assets/fondo_3.jpg";
import songSrc from "@assets/song_1.wmv.mp3";

import "@/styles/redesign.css";

const instagramUrl =
  "https://www.instagram.com/rodar.coffee?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";

const whatsappHref = `https://wa.me/573178874905?text=${encodeURIComponent(
  "¡Me encantó su café! Quiero pedir más. ¿Qué referencias tienen disponibles?",
)}`;

const coffees = [
  {
    t: "Café de Don Benjamín",
    d: "Un Café Blend con notas de chocolate blanco y panela, acidez media, sutiles especias y sensación jugosa en boca.",
  },
  {
    t: "Café de Don Nelson",
    d: "Un Café Chiroso aromático con notas de limoncillo, dulce guarapo y miel de caña, cítrico como la naranja, delicado residual jugoso, expertos lo puntúan con 86 puntos SCA.",
  },
  {
    t: "Café de Don Alejandro",
    d: "Un Café Caturro con con un pefil más fuerte con notas a caramelo y cacao, acidez media, y sensación jugosa en boca.",
  },
];

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.8, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

export default function GuiaPreparacion() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(false);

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

  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  return (
    <div className="rc">
      <audio ref={audioRef} src={songSrc} loop preload="auto" />
      <button onClick={toggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"} className="mute">
        {muted ? <VolumeX /> : <Volume2 />}
      </button>

      <div className="gtop">
        <div className="wrap">
          <Link href="/" onClick={toTop}>
            <ArrowLeft />
            Inicio
          </Link>
          <span>|</span>
          <Link href="/" onClick={toTop}>
            Rodar Coffee
          </Link>
        </div>
      </div>

      <main className="wrap">
        <Reveal className="ghero">
          <img src={logoImg} alt="Rodar Coffee" />
          <h1>Bienvenidos a RODAR COFFEE</h1>
          <div className="sub">Historias que ruedan hasta tu taza</div>
          <p>
            <strong>¡Gracias por confiar en este proyecto!</strong>
          </p>
          <p>
            Cada bolsa que llega a tus manos, es el resultado de muchas historias: de la tierra, de
            manos campesinas que la trabajan con dedicación, y de nosotros, que creemos en hacer del
            café algo más que una bebida… una experiencia con sentido.
          </p>
        </Reveal>

        <div className="gsec">
          <Reveal>
            <div className="label">Tienes en tus manos uno de nuestros cafés</div>
          </Reveal>
          <div className="grid3">
            {coffees.map((c, i) => (
              <Reveal key={c.t} delay={i * 0.12} className="gcard">
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="gsec">
          <Reveal>
            <div className="brew" style={{ ["--bg-photo" as string]: `url(${fondoPrensa})` }}>
              <h2>Guía de Preparación</h2>
              <div className="ratio">
                <div>
                  <div className="k">Fórmula general</div>
                  <div className="f">
                    15 ml agua <i>×</i> 1 gr café
                  </div>
                </div>
                <div>
                  <div className="k">Taza ideal</div>
                  <div className="f">
                    210 ml agua <i>×</i> 14 gr café
                  </div>
                </div>
              </div>
              <p className="tip">
                <Thermometer />
                Recuerda <b>no superar los 93°C</b> en tu agua, así evitas quemar el café y su sabor
                será el ideal.
              </p>
              <p className="tip">
                Probarás una taza con sabor balanceado. Después de disfrutarla, cuéntanos tu
                apreciación… tu experiencia también hace parte de esta historia.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="gsec hands">
          <Reveal>
            <img src={caficultorImg} alt="Caficultor Rodar Coffee" />
          </Reveal>
          <Reveal delay={0.12}>
            <h2>Las manos detrás de tu taza</h2>
            <p className="lead">
              Campesinos colombianos que cultivan con dedicación cada grano que llega a tu taza.
            </p>
            <p className="thanks">¡Gracias por rodar con nosotros!</p>
            <p className="team">Equipo Rodar Coffee</p>
            <div className="ctas">
              <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
                ¡Me encantó! Quiero más de su Café
              </a>
              <Link className="btn ghost" href="/" onClick={toTop}>
                Conoce más de nosotros 👋🏼☺️
              </Link>
              <a className="ig" href={instagramUrl} target="_blank" rel="noopener noreferrer">
                <span className="ic">
                  <Instagram />
                </span>
                <span>
                  <b>¡Síguenos en Instagram!</b>
                  <small>@rodar.coffee</small>
                </span>
              </a>
            </div>
          </Reveal>
        </div>
      </main>

      <footer>
        <div className="wrap">
          <img src={logoImg} alt="Rodar Coffee" />
          <p>
            © {new Date().getFullYear()} Rodar Coffee. De Antioquia para el mundo.
            <small>
              Fotos de fondo: Kevin Schmid, Karl Fredrickson, Izzy Rivi y Kristaps Ungurs en
              Unsplash.
            </small>
          </p>
        </div>
      </footer>
    </div>
  );
}
