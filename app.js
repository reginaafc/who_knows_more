import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  update,
  remove,
  onValue,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

/* ==========================================================================
   Configuración base del juego
   ========================================================================== */
const PLAYERS = [
  "Mari",
  "Rafa",
  "Jime",
  "Lalo",
  "Chucho",
  "Moni",
  "Regina",
  "César",
  "Laura",
  "Fa"
];

const ROUND_DURATION = 20;
const SESSION_KEY = "familia_trivia_session_v1";
const OPTION_LETTERS = ["A", "B", "C", "D"];
const OPTION_COLORS = ["#c93b5a", "#2b6cb0", "#d6941f", "#1f8f6b"];

/* Banco de 25 preguntas divertidas y family-friendly con distractores afines */
const QUESTION_BANK = [
  {
    id: 1,
    text: "¿Cuál es la comida que podría comer todos los días sin cansarse?",
    distractors: [
      "Tacos al pastor con extra piña",
      "Chilaquiles verdes bien picosos",
      "Pizza fría recién sacada del refri",
      "Sopa instantánea a las 2 a. m.",
      "Ensalada con más aderezo que lechuga",
      "Arroz con huevo y salsa"
    ]
  },
  {
    id: 2,
    text: "¿Cuál es su peor hábito cuando nadie lo/la está viendo?",
    distractors: [
      "Dejar la ropa en «la silla» toda la semana",
      "Hablar solo/a como si estuviera en una película",
      "Abrir el refri cada 10 minutos esperando milagros",
      "Mandar audios de 5 minutos como podcast",
      "Poner 12 alarmas cada mañana y apagarlas todas",
      "Dejar el último trago de leche en el refri"
    ]
  },
  {
    id: 3,
    text: "¿Qué canción o género NO soporta escuchar ni un segundo?",
    distractors: [
      "Cumbias remix en la bocina del vecino",
      "Reguetón viejo a todo volumen a las 7 a. m.",
      "Villancicos en pleno mes de octubre",
      "Música electrónica de gimnasio",
      "Baladas súper dramáticas de desamor",
      "Jingles pegajosos de comerciales"
    ]
  },
  {
    id: 4,
    text: "¿Cuál es su destino soñado para viajar?",
    distractors: [
      "Japón en época de cerezos",
      "Una cabaña perdida en la nieve con chocolate caliente",
      "Playa paradisíaca sin señal de celular",
      "Europa en tren comiendo panadería todo el día",
      "Nueva York en plena Navidad",
      "Un pueblito mágico a 2 horas de aquí"
    ]
  },
  {
    id: 5,
    text: "¿Cuál es su miedo más tonto o irracional?",
    distractors: [
      "Las cucarachas que de pronto vuelan",
      "Que el mesero no le escuche y pedir algo al azar",
      "Los payasos que miran demasiado fijo",
      "Contestarse un «igualmente» al repartidor",
      "Los elevadores viejos que rechinan",
      "Que se apague la luz del baño en pleno momento"
    ]
  },
  {
    id: 6,
    text: "¿Qué es lo primero que hace al despertarse?",
    distractors: [
      "Revisar el celular con un ojo cerrado",
      "Posponer la alarma «5 minutitos» cuatro veces",
      "Estirarse mientras piensa en su desayuno",
      "Quejarse del frío o del calor",
      "Quedarse viendo el techo cuestionando su existencia",
      "Ir directo por agua o café sin hablarle a nadie"
    ]
  },
  {
    id: 7,
    text: "¿Qué bebida nunca rechaza en una reunión familiar?",
    distractors: [
      "Agua de horchata bien fría",
      "Café con harto hielo (aunque esté lloviendo)",
      "Un buen refresco con limón",
      "Tequilita o mezcal para «entrar en calor»",
      "Chocolate caliente espumoso",
      "Un jugo verde que dice que es sano"
    ]
  },
  {
    id: 8,
    text: "¿En qué gasta dinero aunque sepa que no lo necesita?",
    distractors: [
      "Cafés caros y postrecitos «de premio»",
      "Pedidos en línea que llegan en bolsita sorpresa",
      "Ropa deportiva para «ahora sí ir al gym»",
      "Envíos a domicilio porque dio flojera cocinar",
      "Suscripciones que olvidó cancelar hace un año",
      "Chucherías en la caja del súper"
    ]
  },
  {
    id: 9,
    text: "¿Qué tarea de la casa odia hacer más?",
    distractors: [
      "Lavar la montaña de trastes después de comer",
      "Doblar y guardar la ropa limpia",
      "Limpiar el baño a fondo",
      "Sacar la basura cuando ya está oscuro",
      "Desenredar cables y ordenar el cajón misterioso",
      "Barrer y que siempre vuelva a salir pelusa"
    ]
  },
  {
    id: 10,
    text: "¿Qué serie o película ha visto más veces?",
    distractors: [
      "Shrek (y todavía se sabe los diálogos)",
      "Alguna sitcom para poner «de fondo»",
      "Una saga épica en maratón de domingo",
      "Comedia romántica que ya predice de memoria",
      "Clásicos animados de la infancia",
      "Documentales de crímenes a medianoche"
    ]
  },
  {
    id: 11,
    text: "¿Cuál es su talento oculto o dato curioso que casi nadie sabe?",
    distractors: [
      "Puede dormir en cualquier silla, carro o ruido",
      "Imita acentos y voces rarísimas",
      "Adivina el final de las películas a los 10 minutos",
      "Hace unos chilaquiles legendarios sin receta",
      "Recuerda fechas random pero olvida dónde dejó las llaves",
      "Armar muebles sin leer el instructivo"
    ]
  },
  {
    id: 12,
    text: "Si ganara la lotería mañana, ¿qué compraría primero?",
    distractors: [
      "Boletos de avión en primera clase para toda la familia",
      "Una casa con alberca, jardín y cocina enorme",
      "Un coche del año (aunque sea para ir al súper)",
      "Saldar todas las deudas y dormir 14 horas seguidas",
      "Una colección exagerada de cosas inútiles pero bonitas",
      "Una cafetera profesional de cafetería italiana"
    ]
  },
  {
    id: 13,
    text: "¿Cuál es la excusa que más usa para llegar tarde?",
    distractors: [
      "«Ya voy saliendo» (estando en toalla)",
      "«Había un tráfico horrible en la esquina»",
      "«No encontraba las llaves / el celular»",
      "«Se me fue la onda con el reloj»",
      "«Tuve que regresar porque pensé que dejé la estufa prendida»",
      "«El Waze me mandó por otra ruta»"
    ]
  },
  {
    id: 14,
    text: "¿Qué superpoder elegiría sin pensarlo?",
    distractors: [
      "Teletransportarse para no pisar el tráfico jamás",
      "Leer la mente (pero con botón de silencio)",
      "Detener el tiempo para dormir 3 horas extra",
      "Ser invisible en reuniones incómodas",
      "Hablar con los animales y entender sus chismes",
      "Volar, aunque le diera miedo la altura"
    ]
  },
  {
    id: 15,
    text: "¿Qué comida o ingrediente NO toca ni con un palo?",
    distractors: [
      "Cebolla cruda en pedazos gigantes",
      "Cilantro (le sabe a jabón)",
      "Hígado encebollado",
      "Piña en la pizza",
      "Pasitas escondidas en el arroz o tamal",
      "Aceitunas en cualquier presentación"
    ]
  },
  {
    id: 16,
    text: "¿Cuál es su plan perfecto de domingo?",
    distractors: [
      "Comida familiar larga con sobremesa de 4 horas",
      "Pijama todo el día y maratón en el sillón",
      "Salir a caminar, desayunar rico y regresar a dormir",
      "Jugar juegos de mesa hasta que alguien se pique",
      "Limpiar con música a todo volumen desde temprano",
      "Siesta legendaria que dura hasta las 7 p. m."
    ]
  },
  {
    id: 17,
    text: "¿Qué app usa más horas al día en su celular?",
    distractors: [
      "TikTok (entró 5 minutos y pasó 2 horas)",
      "WhatsApp (entre grupos familiares y stickers)",
      "Instagram viendo reels que no manda",
      "YouTube en tutoriales rarísimos",
      "Spotify buscando la playlist perfecta",
      "Netflix solo para elegir qué ver durante 40 min"
    ]
  },
  {
    id: 18,
    text: "¿Cómo suele reaccionar cuando hay una araña o insecto cerca?",
    distractors: [
      "Grita y llama al más valiente de la casa",
      "Agarra la chancla en modo ninja profesional",
      "La saca con un vaso y una hoja «en paz»",
      "Se queda congelado/a vigilándola sin parpadear",
      "Cierra la puerta y ese cuarto ahora es del bicho",
      "Se sube a una silla en tiempo récord"
    ]
  },
  {
    id: 19,
    text: "¿Qué sabor de helado jamás pediría?",
    distractors: [
      "Menta con chispas de chocolate (sabe a pasta dental)",
      "Ron con pasas",
      "Pistache ultra artificial",
      "Chicle azul fosforescente",
      "Napolitano cuando solo sobra la parte de fresa",
      "Cajeta súper empalagosa"
    ]
  },
  {
    id: 20,
    text: "¿Cuál es la palabra o frase que más repite?",
    distractors: [
      "«Ahorita vemos…»",
      "«No manches, ¿en serio?»",
      "«Tengo sueño / tengo hambre»",
      "«Es que literal…»",
      "«Ya me voy a dormir temprano» (spoiler: no pasa)",
      "«¿Y si pedimos algo de comer?»"
    ]
  },
  {
    id: 21,
    text: "¿Qué es lo que más le hace reír sin control?",
    distractors: [
      "Los memes absurdos de madrugada",
      "Las caídas tontas (siempre que nadie se lastime)",
      "El chisme familiar bien contado con dramatización",
      "Los videos de perritos y gatitos traviesos",
      "Cuando a alguien le da un ataque de risa contagioso",
      "Chistes malísimos de papá"
    ]
  },
  {
    id: 22,
    text: "Si tuviera que sobrevivir en una isla desierta, ¿qué objeto llevaría?",
    distractors: [
      "Una almohada cómoda (prioridades)",
      "Un botiquín con protector solar y repelente",
      "Cuchillo suizo multifuncional",
      "Una bocina solar con su música favorita",
      "Café suficiente para un año",
      "Un buen libro de mil páginas"
    ]
  },
  {
    id: 23,
    text: "¿Qué manía tiene con el orden o la limpieza?",
    distractors: [
      "Acomodar las cosas por color o tamaño",
      "No poder dormir si hay un trastecito en el fregadero",
      "Tener «caos organizado» que solo él/ella entiende",
      "Voltear todas las etiquetas hacia el frente",
      "Quitarse los zapatos antes de dar dos pasos en casa",
      "Ninguna: vive en armonía con el desorden"
    ]
  },
  {
    id: 24,
    text: "¿En qué época o década le hubiera gustado vivir?",
    distractors: [
      "Los 80s por la música y el neón",
      "Los 90s sin redes sociales",
      "Los 2000s con los mejores hits de la radio",
      "El futuro con robots que limpien la casa",
      "Los años 20s con vestuarios elegantes",
      "Hoy mismo, porque no sobreviviría sin Wi-Fi"
    ]
  },
  {
    id: 25,
    text: "¿Qué hace siempre cuando se pone nervioso/a?",
    distractors: [
      "Reírse en los momentos más inoportunos",
      "Mover la pierna como batería a mil por hora",
      "Hablar rapidísimo y sin respirar",
      "Juguetear con las manos, el cabello o una pluma",
      "Quedarse en silencio total analizando todo",
      "Revisar el teléfono 20 veces aunque no tenga notificaciones"
    ]
  }
];

const GENERIC_DISTRACTORS = [
  "Mejor no pregunten…",
  "Un misterio sin resolver por la familia",
  "La opción que jamás admitiría en voz alta",
  "Depende de cuánta hambre tenga",
  "Todo el mundo sabe que no es esta",
  "Solo si hay comida gratis de por medio",
  "Una siesta de 4 horas seguidas",
  "Culpar al más chico de la familia",
  "Decir «ahorita lo hago» y olvidarlo",
  "Comer tacos en silencio",
  "Salir corriendo sin mirar atrás",
  "Mandar un sticker pasivo-agresivo",
  "Hacerse dormido/a para no cooperar",
  "Pedir opiniones y hacer lo opuesto",
  "Echarle la culpa al tráfico",
  "Ver el celular durante 3 horas seguidas",
  "Tomar café como si fuera agua",
  "Cambiar de opinión a último segundo",
  "Un viaje exprés improvisado",
  "Reírse para disimular",
  "Preguntar «¿y luego?» en cada chisme",
  "La vieja confiable",
  "Improvisar y rezar para que salga bien",
  "Dormir con dos cobijas aunque haga calor"
];

/* ==========================================================================
   Utilidades puras y seguras contra XSS
   ========================================================================== */
function slugifyName(name) {
  return String(name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function getInitials(name) {
  const clean = String(name || "").trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return Object.keys(val)
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => val[k]);
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatListEs(items) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} y ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

function createAvatarHTML(name, sizeClass = "avatar-md") {
  const slug = slugifyName(name);
  const initials = escapeHtml(getInitials(name));
  const safeName = escapeHtml(name);
  return `
    <div class="avatar ${sizeClass}">
      <img
        src="assets/${slug}.png"
        alt="${safeName}"
        loading="lazy"
        onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden');"
      />
      <div class="avatar-fallback hidden">${initials}</div>
    </div>
  `;
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : { role: null, playerId: null };
  } catch {
    return { role: null, playerId: null };
  }
}

function saveSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* Ignorar si el navegador bloquea storage */
  }
}

function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* Ignorar */
  }
}

function getPlayerNameById(id) {
  return PLAYERS.find((n) => slugifyName(n) === id) || id;
}

function isQuestionValid(q) {
  if (!q || !q.text || !q.text.trim()) return false;
  if (!Array.isArray(q.options) || q.options.length !== 4) return false;
  if (q.options.some((opt) => !String(opt || "").trim())) return false;
  return typeof q.correctIndex === "number" && q.correctIndex >= 0 && q.correctIndex <= 3;
}

function createEmptyDrafts() {
  return [
    { text: "", options: ["", "", "", ""], correctIndex: -1, bankId: null },
    { text: "", options: ["", "", "", ""], correctIndex: -1, bankId: null },
    { text: "", options: ["", "", "", ""], correctIndex: -1, bankId: null }
  ];
}

/* ==========================================================================
   Motor de audio (Web Audio API) — cero archivos externos
   ========================================================================== */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();
    } catch {
      /* Audio no disponible */
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  tone(freq, startOffset, duration, type = "sine", volume = 0.14, freqEnd = null) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTick(secLeft) {
    const pitch = secLeft === 1 ? 1046.5 : 740;
    this.tone(pitch, 0, 0.1, "triangle", secLeft === 1 ? 0.18 : 0.12);
  }

  playTimeUp() {
    this.tone(330, 0, 0.25, "sawtooth", 0.09, 220);
  }

  playReveal(anyCorrect) {
    if (anyCorrect) {
      // Acorde brillante de acierto
      this.tone(523.25, 0, 0.28, "triangle", 0.14);
      this.tone(659.25, 0.09, 0.3, "triangle", 0.14);
      this.tone(783.99, 0.18, 0.38, "triangle", 0.15);
      this.tone(1046.5, 0.28, 0.55, "sine", 0.14);
    } else {
      // Efecto gracioso descendente cuando nadie acertó
      this.tone(311.13, 0, 0.22, "sawtooth", 0.08, 293.66);
      this.tone(277.18, 0.22, 0.22, "sawtooth", 0.08, 261.63);
      this.tone(233.08, 0.44, 0.45, "sawtooth", 0.08, 174.61);
    }
  }

  playLobbyReady() {
    this.tone(587.33, 0, 0.16, "sine", 0.1);
    this.tone(880, 0.09, 0.24, "sine", 0.1);
  }

  playFanfare() {
    const notes = [
      [523.25, 0.0, 0.18],
      [523.25, 0.18, 0.14],
      [523.25, 0.32, 0.14],
      [659.25, 0.48, 0.24],
      [783.99, 0.72, 0.26],
      [1046.5, 0.98, 0.95]
    ];
    notes.forEach(([freq, t, dur]) => {
      this.tone(freq, t, dur, "triangle", 0.15);
      this.tone(freq * 0.5, t, dur, "sine", 0.08);
    });
    // Armonía final dorada
    this.tone(659.25, 0.98, 0.95, "triangle", 0.11);
    this.tone(783.99, 0.98, 0.95, "triangle", 0.11);
  }
}

/* ==========================================================================
   Motor de confeti festivo en Canvas
   ========================================================================== */
class ConfettiEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.running = false;
    this.rafId = null;
    this.colors = ["#f5c542", "#ffd97d", "#fff6d6", "#60a5fa", "#34d399", "#fb7185"];
    window.addEventListener("resize", () => this.resize());
    this.resize();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  spawn(count = 140, burst = false) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: burst ? this.canvas.width * (0.2 + Math.random() * 0.6) : Math.random() * this.canvas.width,
        y: burst ? this.canvas.height * 0.7 : -20 - Math.random() * this.canvas.height * 0.6,
        vx: (Math.random() - 0.5) * (burst ? 9 : 2.6),
        vy: burst ? -5 - Math.random() * 8 : 2 + Math.random() * 3.8,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.16,
        life: 0,
        maxLife: 240 + Math.random() * 180
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.spawn(160, false);
    this.loop();
  }

  burst() {
    this.spawn(95, true);
    if (!this.running) {
      this.running = true;
      this.loop();
    }
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.particles = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  loop() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life++;
      p.vy += 0.08;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed;

      if (p.y > this.canvas.height + 30 || p.life > p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rot);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = Math.min(1, (p.maxLife - p.life) / 60);
      this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      this.ctx.restore();
    }

    if (this.particles.length < 70 && state.game?.phase === "finished") {
      this.spawn(18, false);
    }

    if (this.particles.length === 0 && state.game?.phase !== "finished") {
      this.stop();
      return;
    }

    this.rafId = requestAnimationFrame(() => this.loop());
  }
}

/* ==========================================================================
   Estado global en memoria
   ========================================================================== */
const appEl = document.getElementById("app");
const toastContainer = document.getElementById("toast-container");
const modalOverlay = document.getElementById("modal-overlay");
const modalTitleEl = document.getElementById("modal-title");
const modalMsgEl = document.getElementById("modal-message");
const modalCancelBtn = document.getElementById("modal-cancel");
const modalConfirmBtn = document.getElementById("modal-confirm");

const sound = new SoundEngine();
const confetti = new ConfettiEngine(document.getElementById("confetti-canvas"));

let db = null;
let serverOffset = 0;
let timerInterval = null;
let autoRevealTimeout = null;

const state = {
  role: null, // "host" | "player" | null
  playerId: null, // slug del jugador actual
  game: null, // snapshot de /game en Firebase
  playerMode: "pick", // "pick" | "form" | "waiting"
  formStep: 0, // 0, 1, 2
  draftQuestions: createEmptyDrafts(),
  formError: "",
  submittingAnswer: false,
  // Control de renders y efectos de un solo disparo
  lastRenderKey: "",
  lastBeepSec: null,
  lastRevealedIndex: null,
  lastReadyCount: null,
  fanfarePlayed: false,
  isRevealing: false,
  prevPhase: null
};

const nowServer = () => Date.now() + serverOffset;

/* ==========================================================================
   Notificaciones Toast & Modal reutilizable
   ========================================================================== */
function showToast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 2600);
}

function showConfirm({ title, message, confirmText = "Confirmar", cancelText = "Cancelar" }) {
  return new Promise((resolve) => {
    modalTitleEl.textContent = title;
    modalMsgEl.textContent = message;
    modalConfirmBtn.textContent = confirmText;
    modalCancelBtn.textContent = cancelText;
    modalOverlay.classList.remove("hidden");

    const cleanup = (result) => {
      modalOverlay.classList.add("hidden");
      modalConfirmBtn.removeEventListener("click", onConfirm);
      modalCancelBtn.removeEventListener("click", onCancel);
      resolve(result);
    };

    const onConfirm = () => cleanup(true);
    const onCancel = () => cleanup(false);

    modalConfirmBtn.addEventListener("click", onConfirm);
    modalCancelBtn.addEventListener("click", onCancel);
  });
}

const qrZoomOverlay = document.getElementById("qr-zoom-overlay");
const qrZoomBox = document.getElementById("qr-zoom-box");
const qrZoomUrl = document.getElementById("qr-zoom-url");
const qrZoomClose = document.getElementById("qr-zoom-close");

function renderQRCode(container, text, size = 144) {
  if (!container) return;
  container.innerHTML = "";

  if (typeof window.QRCode === "function") {
    new window.QRCode(container, {
      text,
      width: size,
      height: size,
      colorDark: "#0b0e1a",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.M
    });
    return;
  }

  // Respaldo automático si algún bloqueador impidió cargar qrcodejs desde el CDN
  const img = document.createElement("img");
  img.width = size;
  img.height = size;
  img.alt = "Código QR para unirse al juego";
  img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
  img.onerror = () => {
    container.innerHTML = `<span style="color:#0b0e1a;font-size:0.8rem;font-weight:700;padding:8px;text-align:center;">No se pudo cargar el QR.<br>Usa el botón «Copiar enlace».</span>`;
  };
  container.appendChild(img);
}

function openQrZoom(url) {
  if (!qrZoomOverlay || !qrZoomBox) return;
  renderQRCode(qrZoomBox, url, 256);
  if (qrZoomUrl) qrZoomUrl.textContent = url;
  qrZoomOverlay.classList.remove("hidden");
}

function closeQrZoom() {
  if (!qrZoomOverlay) return;
  qrZoomOverlay.classList.add("hidden");
}

if (qrZoomClose) qrZoomClose.addEventListener("click", closeQrZoom);
if (qrZoomOverlay) {
  qrZoomOverlay.addEventListener("click", (e) => {
    if (e.target === qrZoomOverlay) closeQrZoom();
  });
}
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeQrZoom();
});


/* ==========================================================================
   Lógica pura de puntaje y estadísticas
   ========================================================================== */
function getEligiblePlayers(game, ownerId) {
  const participants = toArray(game?.participants);
  return participants.filter((pid) => pid !== ownerId);
}

function computeRoundResults(question, roundAnswersObj, participants) {
  const eligible = participants.filter((pid) => pid !== question.ownerId);
  const distribution = [0, 0, 0, 0];
  const correctList = [];
  let answeredCount = 0;

  eligible.forEach((pid) => {
    const ans = roundAnswersObj?.[pid];
    if (!ans || typeof ans.optionIndex !== "number") return;
    answeredCount++;
    if (ans.optionIndex >= 0 && ans.optionIndex <= 3) {
      distribution[ans.optionIndex]++;
    }
    const clampedRemaining = Math.max(0, Math.min(ROUND_DURATION, Number(ans.timeRemaining) || 0));
    const isCorrect = ans.optionIndex === question.correctIndex;
    if (isCorrect) {
      const points = 500 + Math.round((clampedRemaining / ROUND_DURATION) * 500);
      const timeTaken = Math.max(0.05, Math.min(ROUND_DURATION, Number(ans.timeTaken) || ROUND_DURATION - clampedRemaining));
      correctList.push({
        id: pid,
        name: getPlayerNameById(pid),
        points,
        timeTaken
      });
    }
  });

  // Ordenar por más rápido (y más puntos en consecuencia)
  correctList.sort((a, b) => a.timeTaken - b.timeTaken || b.points - a.points);

  let winners = [];
  if (correctList.length > 0) {
    const bestPts = correctList[0].points;
    winners = correctList.filter((item) => item.points === bestPts);
  }

  return {
    eligible,
    answeredCount,
    distribution,
    correctList,
    winners
  };
}

function computeLeaderboard(game) {
  const participants = toArray(game?.participants);
  const queue = toArray(game?.questionQueue);
  const allAnswers = game?.answers || {};

  const map = {};
  participants.forEach((pid) => {
    map[pid] = {
      id: pid,
      name: getPlayerNameById(pid),
      points: 0,
      correct: 0,
      eligibleQuestions: 0,
      totalTime: 0
    };
  });

  queue.forEach((q, idx) => {
    const roundAnswers = allAnswers[idx] || {};
    participants.forEach((pid) => {
      if (pid === q.ownerId) return;
      map[pid].eligibleQuestions++;
      const ans = roundAnswers[pid];
      if (!ans || typeof ans.optionIndex !== "number") return;
      if (ans.optionIndex === q.correctIndex) {
        const clampedRemaining = Math.max(0, Math.min(ROUND_DURATION, Number(ans.timeRemaining) || 0));
        map[pid].points += 500 + Math.round((clampedRemaining / ROUND_DURATION) * 500);
        map[pid].correct++;
        map[pid].totalTime += Math.max(0, Math.min(ROUND_DURATION, Number(ans.timeTaken) || ROUND_DURATION));
      }
    });
  });

  const sorted = Object.values(map).sort(
    (a, b) => b.points - a.points || b.correct - a.correct || a.totalTime - b.totalTime
  );

  // Asignar puesto (con empates reales)
  let currentRank = 1;
  sorted.forEach((row, idx) => {
    if (idx > 0) {
      const prev = sorted[idx - 1];
      if (row.points !== prev.points || row.correct !== prev.correct) {
        currentRank = idx + 1;
      }
    }
    row.rank = currentRank;
  });

  return sorted;
}

function computeBestKnower(ownerId, game) {
  const participants = toArray(game?.participants);
  const queue = toArray(game?.questionQueue);
  const allAnswers = game?.answers || {};

  const stats = {};
  participants.forEach((pid) => {
    if (pid === ownerId) return;
    stats[pid] = {
      id: pid,
      name: getPlayerNameById(pid),
      correct: 0,
      points: 0,
      asked: 0
    };
  });

  queue.forEach((q, idx) => {
    if (q.ownerId !== ownerId) return;
    const roundAnswers = allAnswers[idx] || {};
    Object.values(stats).forEach((entry) => {
      entry.asked++;
      const ans = roundAnswers[entry.id];
      if (!ans || typeof ans.optionIndex !== "number") return;
      if (ans.optionIndex === q.correctIndex) {
        const clampedRemaining = Math.max(0, Math.min(ROUND_DURATION, Number(ans.timeRemaining) || 0));
        entry.correct++;
        entry.points += 500 + Math.round((clampedRemaining / ROUND_DURATION) * 500);
      }
    });
  });

  const ranked = Object.values(stats).sort(
    (a, b) => b.correct - a.correct || b.points - a.points
  );

  if (ranked.length === 0 || (ranked[0].correct === 0 && ranked[0].points === 0)) {
    return { winners: [], maxCorrect: 0, maxPoints: 0, totalAsked: ranked[0]?.asked || 0 };
  }

  const top = ranked[0];
  const winners = ranked.filter((r) => r.correct === top.correct && r.points === top.points);
  return {
    winners,
    maxCorrect: top.correct,
    maxPoints: top.points,
    totalAsked: top.asked
  };
}

function getReadyPlayersList(game) {
  const playersObj = game?.players || {};
  return PLAYERS.filter((name) => {
    const id = slugifyName(name);
    const p = playersObj[id];
    return p && p.status === "ready" && toArray(p.questions).length === 3;
  });
}

/* ==========================================================================
   Acciones de Firebase
   ========================================================================== */
async function syncPlayerDraftToFirebase(status = "filling") {
  if (!state.playerId || !db) return;
  const completedCount = state.draftQuestions.filter(isQuestionValid).length;
  const payload = {
    id: state.playerId,
    name: getPlayerNameById(state.playerId),
    status,
    completedCount,
    questions: state.draftQuestions.map((q) => ({
      text: q.text.trim(),
      options: q.options.map((o) => String(o || "").trim()),
      correctIndex: q.correctIndex
    })),
    updatedAt: serverTimestamp()
  };
  await set(ref(db, `game/players/${state.playerId}`), payload);
}

async function hostStartTrivia() {
  sound.unlock();
  const readyNames = getReadyPlayersList(state.game);
  if (readyNames.length < 2) {
    showToast("Necesitas al menos 2 jugadores listos para iniciar.");
    return;
  }

  const participants = readyNames.map(slugifyName);
  const allQuestions = [];

  participants.forEach((pid) => {
    const p = state.game.players[pid];
    const pQuestions = toArray(p.questions);
    pQuestions.forEach((q, idx) => {
      allQuestions.push({
        id: `${pid}_${idx}`,
        ownerId: pid,
        ownerName: p.name || getPlayerNameById(pid),
        text: q.text,
        options: toArray(q.options),
        correctIndex: Number(q.correctIndex)
      });
    });
  });

  const shuffledQueue = shuffleArray(allQuestions);
  state.lastRevealedIndex = null;
  state.lastBeepSec = null;
  state.fanfarePlayed = false;
  state.isRevealing = false;

  await update(ref(db, "game"), {
    phase: "playing",
    participants,
    questionQueue: shuffledQueue,
    currentIndex: 0,
    roundState: "question",
    roundStartTime: serverTimestamp(),
    roundDuration: ROUND_DURATION,
    answers: null
  });
}

async function hostRevealRound() {
  if (state.isRevealing || !state.game || state.game.roundState !== "question") return;
  state.isRevealing = true;
  clearTimeout(autoRevealTimeout);
  autoRevealTimeout = null;
  try {
    await update(ref(db, "game"), { roundState: "reveal" });
  } finally {
    state.isRevealing = false;
  }
}

async function hostNextQuestion() {
  sound.unlock();
  if (!state.game) return;
  const queue = toArray(state.game.questionQueue);
  const nextIdx = (Number(state.game.currentIndex) || 0) + 1;
  state.lastBeepSec = null;

  if (nextIdx >= queue.length) {
    await update(ref(db, "game"), { phase: "finished" });
  } else {
    await update(ref(db, "game"), {
      currentIndex: nextIdx,
      roundState: "question",
      roundStartTime: serverTimestamp()
    });
  }
}

async function hostResetGame() {
  const ok = await showConfirm({
    title: "Reiniciar partida",
    message:
      "Se borrarán todas las preguntas, respuestas y puntajes de Firebase para empezar una ronda nueva desde cero.",
    confirmText: "Sí, limpiar todo",
    cancelText: "Cancelar"
  });
  if (!ok) return;

  stopTimers();
  confetti.stop();
  state.fanfarePlayed = false;
  state.lastRevealedIndex = null;
  state.lastReadyCount = 0;

  await remove(ref(db, "game"));
  await set(ref(db, "game"), {
    phase: "lobby",
    createdAt: serverTimestamp()
  });
  showToast("Partida reiniciada ✨");
}

async function submitPlayerAnswer(optionIndex) {
  if (state.submittingAnswer || !state.game || !state.playerId) return;
  const g = state.game;
  if (g.phase !== "playing" || g.roundState !== "question") return;

  const roundIdx = Number(g.currentIndex) || 0;
  const queue = toArray(g.questionQueue);
  const currentQ = queue[roundIdx];
  if (!currentQ || currentQ.ownerId === state.playerId) return;

  const existing = g.answers?.[roundIdx]?.[state.playerId];
  if (existing) return;

  state.submittingAnswer = true;
  const start = Number(g.roundStartTime) || nowServer();
  const elapsed = Math.max(0.05, Math.min(ROUND_DURATION, (nowServer() - start) / 1000));
  const remaining = Math.max(0, Math.min(ROUND_DURATION, ROUND_DURATION - elapsed));

  try {
    await set(ref(db, `game/answers/${roundIdx}/${state.playerId}`), {
      optionIndex,
      timeTaken: Number(elapsed.toFixed(2)),
      timeRemaining: Number(remaining.toFixed(2)),
      answeredAt: serverTimestamp()
    });
  } finally {
    state.submittingAnswer = false;
  }
}

/* ==========================================================================
   Timers sincronizados con el servidor
   ========================================================================== */
function stopTimers() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (autoRevealTimeout) {
    clearTimeout(autoRevealTimeout);
    autoRevealTimeout = null;
  }
}

function startRoundTimer() {
  stopTimers();
  const tick = () => {
    const g = state.game;
    if (!g || g.phase !== "playing" || g.roundState !== "question") {
      stopTimers();
      return;
    }

    const startTime = Number(g.roundStartTime);
    const duration = Number(g.roundDuration) || ROUND_DURATION;
    if (!startTime) return;

    const elapsed = Math.max(0, (nowServer() - startTime) / 1000);
    const remaining = Math.max(0, Math.min(duration, duration - elapsed));
    const displaySec = Math.ceil(remaining);

    // Actualizar reloj TV si existe en el DOM
    const numEl = document.getElementById("tv-timer-number");
    const progEl = document.getElementById("tv-timer-progress");
    const wrapEl = document.getElementById("tv-timer-wrap");
    if (numEl && progEl && wrapEl) {
      numEl.textContent = String(displaySec);
      const circumference = 2 * Math.PI * 40; // r = 40
      progEl.style.strokeDasharray = `${circumference}`;
      progEl.style.strokeDashoffset = `${circumference * (1 - remaining / duration)}`;
      wrapEl.classList.toggle("is-urgent", displaySec <= 5 && displaySec > 0);
    }

    // Actualizar barra móvil si existe
    const mobBar = document.getElementById("mobile-timer-bar");
    const mobSec = document.getElementById("mobile-timer-sec");
    if (mobBar) {
      mobBar.style.width = `${(remaining / duration) * 100}%`;
      mobBar.classList.toggle("is-urgent", displaySec <= 5);
    }
    if (mobSec) mobSec.textContent = `${displaySec}s`;

    // Sonidos de cuenta regresiva últimos 5 segundos (solo en Host)
    if (state.role === "host" && displaySec <= 5 && displaySec >= 1 && state.lastBeepSec !== displaySec) {
      state.lastBeepSec = displaySec;
      sound.playTick(displaySec);
    }

    // Cerrar ronda automáticamente al llegar a 0 (solo Host)
    if (state.role === "host" && remaining <= 0) {
      sound.playTimeUp();
      stopTimers();
      hostRevealRound();
    }
  };

  tick();
  timerInterval = setInterval(tick, 100);
}

/* ==========================================================================
   Actualización ligera del contador de respuestas sin re-renderizar todo
   ========================================================================== */
function updateLiveAnswerIndicators() {
  const g = state.game;
  if (!g || g.phase !== "playing" || g.roundState !== "question") return;
  const roundIdx = Number(g.currentIndex) || 0;
  const queue = toArray(g.questionQueue);
  const currentQ = queue[roundIdx];
  if (!currentQ) return;

  const eligible = getEligiblePlayers(g, currentQ.ownerId);
  const roundAnswers = g.answers?.[roundIdx] || {};
  const answeredCount = eligible.filter((pid) => roundAnswers[pid]).length;

  const tvCounter = document.getElementById("tv-answered-counter");
  const tvDots = document.getElementById("tv-answered-dots");
  if (tvCounter) {
    tvCounter.textContent = `Respuestas: ${answeredCount} / ${eligible.length}`;
  }
  if (tvDots) {
    tvDots.innerHTML = eligible
      .map((pid) => `<span class="ans-dot ${roundAnswers[pid] ? "done" : ""}" title="${escapeHtml(getPlayerNameById(pid))}"></span>`)
      .join("");
  }

  const ownerCounter = document.getElementById("owner-live-counter");
  if (ownerCounter) {
    ownerCounter.textContent = `Ya respondieron ${answeredCount} de ${eligible.length} familiares`;
  }

  // En el Host, cerrar automáticamente si todos los elegibles respondieron
  if (
    state.role === "host" &&
    eligible.length > 0 &&
    answeredCount >= eligible.length &&
    !autoRevealTimeout &&
    !state.isRevealing
  ) {
    autoRevealTimeout = setTimeout(() => {
      autoRevealTimeout = null;
      hostRevealRound();
    }, 450);
  }
}

/* ==========================================================================
   Renderizado de pantallas
   ========================================================================== */
function renderSetupRequired() {
  appEl.innerHTML = `
    <section class="glass-card setup-card">
      <span class="eyebrow">⚙️ Configuración requerida</span>
      <h1 class="display-title gold-text" style="font-size: 2rem;">Conecta tu Firebase</h1>
      <p style="color: var(--text-muted); line-height: 1.55;">
        Antes de jugar en tiempo real, abre <code>firebase-config.js</code> y reemplaza los
        placeholders por las credenciales de tu proyecto de Firebase Realtime Database.
      </p>
      <ol>
        <li>Crea un proyecto gratuito en Firebase Console y activa <strong>Realtime Database</strong>.</li>
        <li>Registra una <strong>App Web</strong> y copia el objeto <code>firebaseConfig</code>.</li>
        <li>Pega tus claves en <code>firebase-config.js</code> (incluyendo <code>databaseURL</code>).</li>
        <li>Sube la carpeta a GitHub Pages y abre el mismo enlace en la tele y en los celulares.</li>
      </ol>
      <p class="form-hint">
        Nota: Como usa módulos ES (<code>type="module"</code>), pruébalo desde GitHub Pages o un servidor local (ej. Live Server), no con doble clic directo (<code>file://</code>).
      </p>
    </section>
  `;
}

function renderRolePicker() {
  stopTimers();
  confetti.stop();
  state.lastRenderKey = "role-picker";

  appEl.innerHTML = `
    <section class="glass-card role-screen">
      <span class="eyebrow">✨ Edición Especial Año Nuevo</span>
      <h1 class="display-title role-title">
        ¿Quién sabe más de <span class="gold-text">la familia</span>?
      </h1>
      <p class="role-subtitle">
        Tres preguntas secretas por persona, 20 segundos por ronda y un solo podio glorioso.
        Elige si esta pantalla será la tele del juego o tu celular para jugar.
      </p>

      <div class="role-cards">
        <button type="button" class="role-card" id="choose-host">
          <span class="role-icon">📺</span>
          <h2>Pantalla Host (TV / Compu)</h2>
          <p>Muestra el lobby en vivo, las preguntas con foto dorada, el reloj y el podio final.</p>
        </button>

        <button type="button" class="role-card" id="choose-player">
          <span class="role-icon">📱</span>
          <h2>Soy Jugador (Celular)</h2>
          <p>Elige tu nombre, escribe tus 3 preguntas sobre ti y responde rápido para ganar puntos.</p>
        </button>
      </div>
    </section>
  `;

  document.getElementById("choose-host").addEventListener("click", () => {
    sound.unlock();
    state.role = "host";
    state.playerId = null;
    saveSession({ role: "host", playerId: null });
    state.lastRenderKey = "";
    render();
  });

  document.getElementById("choose-player").addEventListener("click", () => {
    sound.unlock();
    state.role = "player";
    state.playerMode = "pick";
    saveSession({ role: "player", playerId: null });
    state.lastRenderKey = "";
    render();
  });
}

function renderHostTopBar(extraRightHtml = "") {
  return `
    <header class="top-bar">
      <div class="top-bar-left">
        <span class="brand-mini">✨ ¿Quién sabe más de la familia?</span>
      </div>
      <div class="top-bar-right">
        ${extraRightHtml}
        <button type="button" id="toggle-sound-btn" class="btn btn-ghost btn-sm">
          ${sound.muted ? "🔇 Silenciado" : "🔊 Sonido"}
        </button>
        <button type="button" id="host-change-role" class="btn btn-ghost btn-sm" title="Volver al inicio">
          Cambiar vista
        </button>
      </div>
    </header>
  `;
}

function bindHostTopBarEvents() {
  const soundBtn = document.getElementById("toggle-sound-btn");
  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      sound.unlock();
      sound.setMuted(!sound.muted);
      soundBtn.textContent = sound.muted ? "🔇 Silenciado" : "🔊 Sonido";
    });
  }
  const roleBtn = document.getElementById("host-change-role");
  if (roleBtn) {
    roleBtn.addEventListener("click", () => {
      stopTimers();
      confetti.stop();
      clearSession();
      state.role = null;
      state.lastRenderKey = "";
      render();
    });
  }
}

/* ---------- HOST FASE 1: Lobby ---------- */
/* ---------- HOST FASE 1: Lobby ---------- */
function renderHostLobby() {
  const g = state.game || {};
  const playersObj = g.players || {};
  const readyNames = getReadyPlayersList(g);
  const readyCount = readyNames.length;
  const allReady = readyCount === PLAYERS.length;
  const joinUrl = `${window.location.origin}${window.location.pathname}?role=player`;

  // Sonido discreto cuando alguien nuevo termina sus 3 preguntas
  if (state.lastReadyCount !== null && readyCount > state.lastReadyCount) {
    sound.playLobbyReady();
  }
  state.lastReadyCount = readyCount;

  const cardsHtml = PLAYERS.map((name) => {
    const id = slugifyName(name);
    const p = playersObj[id];
    let cardClass = "";
    let badgeClass = "badge-pending";
    let badgeText = "Pendiente";

    if (p?.status === "ready" && toArray(p.questions).length === 3) {
      cardClass = "is-ready";
      badgeClass = "badge-ready";
      badgeText = "Listo ✅ (3/3)";
    } else if (p?.status === "filling") {
      const cnt = Number(p.completedCount) || 0;
      cardClass = "is-filling";
      badgeClass = "badge-filling";
      badgeText = cnt > 0 ? `Llenando… (${cnt}/3)` : "Llenando…";
    }

    return `
      <div class="player-status-card ${cardClass}">
        ${createAvatarHTML(name, "avatar-lg")}
        <div class="player-status-name">${escapeHtml(name)}</div>
        <span class="status-badge ${badgeClass}">${badgeText}</span>
      </div>
    `;
  }).join("");

  appEl.innerHTML = `
    <div class="host-lobby">
      ${renderHostTopBar(
        `<span class="pill pill-gold">Listos: ${readyCount} / ${PLAYERS.length}</span>`
      )}

      <section class="glass-card lobby-hero-grid">
        <div class="lobby-hero-copy">
          <span class="eyebrow">Fase 1 · Sala de espera en vivo</span>
          <h1 class="display-title">Preparen sus <span class="gold-text">3 preguntas</span></h1>
          <p>Escaneen el código QR con la cámara del celular (o copien el enlace), elijan su nombre y reten a la familia.</p>
          <div class="join-link-bar">
            <span class="join-link-text" title="${escapeHtml(joinUrl)}">${escapeHtml(joinUrl)}</span>
            <button type="button" id="copy-link-btn" class="btn btn-outline-gold btn-sm">Copiar enlace</button>
          </div>
        </div>

        <button type="button" id="lobby-qr-btn" class="qr-panel" title="Toca para ampliar el QR">
          <div id="lobby-qr-box" class="qr-box"></div>
          <span class="qr-caption">📱 Escanea (toca para ampliar)</span>
        </button>
      </section>

      <section class="lobby-grid">${cardsHtml}</section>

      <footer class="lobby-footer">
        <button
          type="button"
          id="start-trivia-btn"
          class="btn btn-gold btn-lg ${allReady ? "all-ready" : ""}"
          ${readyCount < 2 ? "disabled" : ""}
        >
          ${
            allReady
              ? "🎉 ¡Todos listos! Iniciar Trivia"
              : `Iniciar Trivia (${readyCount * 3} preguntas)`
          }
        </button>
        <p class="lobby-ready-hint">
          ${
            readyCount < 2
              ? "Se habilita cuando al menos 2 jugadores hayan enviado sus preguntas."
              : allReady
                ? "¡La familia completa está lista para competir!"
                : "Ya puedes iniciar, o esperar a que terminen los demás."
          }
        </p>
        <button type="button" id="lobby-reset-btn" class="btn btn-danger-ghost btn-sm" style="margin-top: 6px;">
          Reiniciar sala
        </button>
      </footer>
    </div>
  `;

  renderQRCode(document.getElementById("lobby-qr-box"), joinUrl, 144);
  document.getElementById("lobby-qr-btn").addEventListener("click", () => openQrZoom(joinUrl));

  bindHostTopBarEvents();
  document.getElementById("copy-link-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      showToast("Enlace copiado para compartir por WhatsApp 📋");
    } catch {
      showToast("Copia manualmente la dirección del navegador.");
    }
  });
  document.getElementById("start-trivia-btn").addEventListener("click", hostStartTrivia);
  document.getElementById("lobby-reset-btn").addEventListener("click", hostResetGame);
}


/* ---------- HOST FASE 2: Trivia (Pregunta o Revelación) ---------- */
function renderHostPlaying() {
  const g = state.game;
  const queue = toArray(g.questionQueue);
  const idx = Number(g.currentIndex) || 0;
  const currentQ = queue[idx];
  if (!currentQ) return;

  const isReveal = g.roundState === "reveal";
  const roundAnswers = g.answers?.[idx] || {};
  const participants = toArray(g.participants);
  const results = computeRoundResults(currentQ, roundAnswers, participants);
  const isLast = idx >= queue.length - 1;

  // Sonido de revelación una sola vez por ronda
  if (isReveal && state.lastRevealedIndex !== idx) {
    state.lastRevealedIndex = idx;
    sound.playReveal(results.correctList.length > 0);
  }

  const optionsHtml = toArray(currentQ.options)
    .map((optText, i) => {
      const count = results.distribution[i] || 0;
      const pct = results.answeredCount > 0 ? Math.round((count / results.answeredCount) * 100) : 0;
      let stateClass = "";
      if (isReveal) {
        stateClass = i === currentQ.correctIndex ? "is-correct" : "is-dimmed";
      }

      return `
        <div class="option-tile-tv opt-color-${i} ${stateClass}">
          ${isReveal ? `<div class="opt-fill-bar" style="width:${pct}%"></div>` : ""}
          <span class="option-badge">${OPTION_LETTERS[i]}</span>
          <span class="option-text-tv">${escapeHtml(optText)}</span>
          ${
            isReveal
              ? `<span class="option-count-badge">${i === currentQ.correctIndex ? "✅ " : ""}${count}</span>`
              : ""
          }
        </div>
      `;
    })
    .join("");

  let revealBannerHtml = "";
  if (isReveal) {
    const winnerText =
      results.winners.length === 0
        ? "¡Nadie acertó! Ni su propia familia lo conoce 😅"
        : results.winners.length === 1
          ? `Más rápido: ${results.winners[0].name} (+${results.winners[0].points} pts en ${results.winners[0].timeTaken.toFixed(1)}s)`
          : `Empate más rápido: ${formatListEs(results.winners.map((w) => w.name))} (+${results.winners[0].points} pts)`;

    const winnerAvatars = results.winners
      .slice(0, 3)
      .map((w) => createAvatarHTML(w.name, "avatar-md"))
      .join("");

    revealBannerHtml = `
      <section class="glass-card reveal-banner">
        <div class="reveal-summary">
          ${results.winners.length > 0 ? winnerAvatars : `<span style="font-size:2.4rem;">🙈</span>`}
          <div class="reveal-stats-text">
            <h3>${escapeHtml(winnerText)}</h3>
            <p>${results.correctList.length} de ${results.eligible.length} familiares acertaron esta pregunta.</p>
          </div>
        </div>
        <button type="button" id="next-question-btn" class="btn btn-gold btn-lg">
          ${isLast ? "Ver Resultados Finales 🏆" : "Siguiente Pregunta →"}
        </button>
      </section>
    `;
  }

  appEl.innerHTML = `
    <div class="host-stage">
      ${renderHostTopBar(`
        <span class="pill pill-gold">Pregunta ${idx + 1} de ${queue.length}</span>
      `)}

      <section class="glass-card host-question-header">
        <div class="owner-showcase">
          <div class="owner-frame">
            ${createAvatarHTML(currentQ.ownerName, "avatar-xl")}
          </div>
          <div class="owner-meta">
            <span class="owner-label">Ronda personal</span>
            <h2 class="owner-title">Pregunta sobre <span class="gold-text">${escapeHtml(currentQ.ownerName)}</span></h2>
          </div>
        </div>

        <div></div>

        ${
          isReveal
            ? `<div class="pill pill-gold" style="font-size: 1rem; padding: 10px 18px;">⏰ Ronda cerrada</div>`
            : `
              <div class="timer-wrap" id="tv-timer-wrap">
                <svg class="timer-svg" viewBox="0 0 96 96">
                  <circle class="timer-track" cx="48" cy="48" r="40"></circle>
                  <circle class="timer-progress" id="tv-timer-progress" cx="48" cy="48" r="40"></circle>
                </svg>
                <span class="timer-number" id="tv-timer-number">${ROUND_DURATION}</span>
              </div>
            `
        }
      </section>

      <section class="glass-card question-statement-card">
        <h1 class="question-statement">${escapeHtml(currentQ.text)}</h1>
      </section>

      <section class="options-grid-tv">${optionsHtml}</section>

      ${
        isReveal
          ? revealBannerHtml
          : `
            <footer class="glass-card host-live-footer">
              <div class="answered-progress">
                <span class="answered-counter" id="tv-answered-counter">
                  Respuestas: ${results.answeredCount} / ${results.eligible.length}
                </span>
                <div class="answered-dots" id="tv-answered-dots">
                  ${results.eligible
                    .map(
                      (pid) =>
                        `<span class="ans-dot ${roundAnswers[pid] ? "done" : ""}" title="${escapeHtml(getPlayerNameById(pid))}"></span>`
                    )
                    .join("")}
                </div>
              </div>
              <button
                type="button"
                id="manual-skip-btn"
                class="btn btn-ghost btn-sm subtle-skip-btn"
                title="Cierra la ronda si algún celular se desconectó"
              >
                Avanzar manualmente →
              </button>
            </footer>
          `
      }
    </div>
  `;

  bindHostTopBarEvents();

  if (isReveal) {
    stopTimers();
    document.getElementById("next-question-btn").addEventListener("click", hostNextQuestion);
  } else {
    document.getElementById("manual-skip-btn").addEventListener("click", hostRevealRound);
    startRoundTimer();
  }
}

/* ---------- HOST FASE 3: Podio y estadísticas finales ---------- */
function renderHostFinished() {
  stopTimers();
  const board = computeLeaderboard(state.game);

  if (!state.fanfarePlayed) {
    state.fanfarePlayed = true;
    sound.playFanfare();
    confetti.start();
  }

  const top3 = board.slice(0, 3);
  const medals = ["🥇", "🥈", "🥉"];
  const placeLabels = ["1.º lugar", "2.º lugar", "3.º lugar"];

  const podiumHtml = top3
    .map(
      (p, i) => `
      <div class="glass-card podium-spot podium-place-${i + 1}">
        <span class="podium-medal">${medals[i]}</span>
        ${createAvatarHTML(p.name, i === 0 ? "avatar-xl" : "avatar-lg")}
        <div class="podium-name">${escapeHtml(p.name)}</div>
        <div class="podium-pts">${p.points.toLocaleString("es-MX")} pts</div>
        <div class="podium-acc">${p.correct} / ${p.eligibleQuestions} aciertos · ${placeLabels[i]}</div>
      </div>
    `
    )
    .join("");

  const lastEntry = board[board.length - 1];
  const lastTied = lastEntry
    ? board.filter((p) => p.points === lastEntry.points && p.correct === lastEntry.correct)
    : [];

  const lastHtml = lastEntry
    ? `
      <section class="last-place-card">
        <div class="last-place-info">
          <div style="display:flex; gap:6px;">
            ${lastTied.map((p) => createAvatarHTML(p.name, "avatar-lg")).join("")}
          </div>
          <div>
            <div class="last-place-tag">🎊 Premio a la despistada / al despistado</div>
            <div class="last-place-title">
              ¡Quién sabe menos de la familia!: ${escapeHtml(formatListEs(lastTied.map((p) => p.name)))}
            </div>
            <div class="last-place-sub">
              ${lastEntry.points.toLocaleString("es-MX")} pts · ${lastEntry.correct} / ${lastEntry.eligibleQuestions} aciertos.
              ¡Urge convivir más en la sobremesa!
            </div>
          </div>
        </div>
        <button type="button" id="last-place-confetti-btn" class="btn btn-outline-gold btn-sm">
          🎉 ¡Más confeti!
        </button>
      </section>
    `
    : "";

  const rest = board.slice(3);
  const restHtml =
    rest.length > 0
      ? `
        <section class="ranking-list">
          ${rest
            .map(
              (p) => `
            <div class="ranking-row">
              <div class="ranking-row-left">
                <span class="ranking-pos">#${p.rank}</span>
                ${createAvatarHTML(p.name, "avatar-xs")}
                <span>${escapeHtml(p.name)}</span>
              </div>
              <span style="color: var(--gold-light); font-weight: 700;">
                ${p.points.toLocaleString("es-MX")} pts · ${p.correct} aciertos
              </span>
            </div>
          `
            )
            .join("")}
        </section>
      `
      : "";

  appEl.innerHTML = `
    <div class="host-final">
      ${renderHostTopBar()}

      <header class="final-header">
        <span class="eyebrow">🥂 Gran Final · Resultados</span>
        <h1 class="display-title">¡Quién sabe más de <span class="gold-text">la familia</span>!</h1>
        <p>¡Revisen sus celulares para descubrir quién los conoce mejor!</p>
      </header>

      <section class="podium-grid">${podiumHtml}</section>

      ${lastHtml}
      ${restHtml}

      <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; padding-bottom: 16px;">
        <button type="button" id="final-reset-btn" class="btn btn-gold btn-lg">
          🔄 Reiniciar partida y limpiar Firebase
        </button>
      </div>
    </div>
  `;

  bindHostTopBarEvents();
  document.getElementById("final-reset-btn").addEventListener("click", hostResetGame);
  const burstBtn = document.getElementById("last-place-confetti-btn");
  if (burstBtn) {
    burstBtn.addEventListener("click", () => {
      sound.unlock();
      confetti.burst();
    });
  }
}

/* ==========================================================================
   JUGADOR (Celular)
   ========================================================================== */
function renderPlayerTopBar(showSwitch = true) {
  const name = state.playerId ? getPlayerNameById(state.playerId) : null;
  return `
    <header class="top-bar">
      <div class="top-bar-left">
        ${name ? createAvatarHTML(name, "avatar-xs") : ""}
        <span class="brand-mini">${name ? escapeHtml(name) : "Trivia Familiar"}</span>
      </div>
      <div class="top-bar-right">
        ${
          showSwitch
            ? `<button type="button" id="player-switch-btn" class="btn btn-ghost btn-sm">Cambiar</button>`
            : ""
        }
      </div>
    </header>
  `;
}

function bindPlayerSwitch() {
  const btn = document.getElementById("player-switch-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    stopTimers();
    clearSession();
    state.role = null;
    state.playerId = null;
    state.playerMode = "pick";
    state.lastRenderKey = "";
    render();
  });
}

/* ---------- JUGADOR Paso 1: Elegir quién eres ---------- */
function renderPlayerPicker() {
  const playersObj = state.game?.players || {};

  const buttonsHtml = PLAYERS.map((name) => {
    const id = slugifyName(name);
    const p = playersObj[id];
    let cls = "";
    let statusTxt = "Disponible";
    if (p?.status === "ready") {
      cls = "is-ready";
      statusTxt = "Listo ✅";
    } else if (p?.status === "filling") {
      cls = "is-filling";
      statusTxt = "Llenando…";
    }

    return `
      <button type="button" class="player-pick-btn ${cls}" data-pick-id="${id}">
        ${createAvatarHTML(name, "avatar-md")}
        <span class="player-pick-name">${escapeHtml(name)}</span>
        <span class="player-pick-status">${statusTxt}</span>
      </button>
    `;
  }).join("");

  appEl.innerHTML = `
    <div class="player-shell">
      ${renderPlayerTopBar(true)}
      <section class="glass-card player-card">
        <div style="text-align:center;">
          <span class="eyebrow">Paso 1</span>
          <h1 class="display-title gold-text" style="font-size:1.75rem; margin-top:10px;">¿Quién eres?</h1>
          <p style="color: var(--text-muted); font-size:0.94rem; margin-top:6px;">
            Toca tu nombre para crear tus 3 preguntas secretas.
          </p>
        </div>
        <div class="player-pick-grid">${buttonsHtml}</div>
      </section>
    </div>
  `;

  bindPlayerSwitch();
  document.querySelectorAll("[data-pick-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      sound.unlock();
      const id = btn.getAttribute("data-pick-id");
      const name = getPlayerNameById(id);
      const existing = state.game?.players?.[id];

      if (existing?.status === "ready") {
        const ok = await showConfirm({
          title: `¿Eres ${name}?`,
          message: `${name} ya envió sus 3 preguntas. ¿Quieres entrar a su pantalla de espera o editarlas?`,
          confirmText: `Sí, soy ${name}`,
          cancelText: "Elegir otro"
        });
        if (!ok) return;
        state.playerId = id;
        saveSession({ role: "player", playerId: id });
        state.draftQuestions = hydrateDraftsFromExisting(existing);
        state.playerMode = "waiting";
        state.lastRenderKey = "";
        render();
        return;
      }

      if (existing?.status === "filling") {
        const ok = await showConfirm({
          title: `¿Continuar como ${name}?`,
          message: "Alguien ya empezó a llenar las preguntas de este perfil. ¿Eres tú?",
          confirmText: "Sí, continuar",
          cancelText: "Cancelar"
        });
        if (!ok) return;
      }

      state.playerId = id;
      saveSession({ role: "player", playerId: id });
      state.draftQuestions = hydrateDraftsFromExisting(existing);
      state.formStep = 0;
      state.formError = "";
      state.playerMode = "form";
      await syncPlayerDraftToFirebase("filling");
      state.lastRenderKey = "";
      render();
    });
  });
}

function hydrateDraftsFromExisting(existing) {
  const drafts = createEmptyDrafts();
  const saved = toArray(existing?.questions);
  for (let i = 0; i < 3; i++) {
    if (saved[i]) {
      const opts = toArray(saved[i].options);
      drafts[i] = {
        text: String(saved[i].text || ""),
        options: [opts[0] || "", opts[1] || "", opts[2] || "", opts[3] || ""],
        correctIndex:
          typeof saved[i].correctIndex === "number" ? saved[i].correctIndex : -1,
        bankId: null
      };
    }
  }
  return drafts;
}

/* ---------- JUGADOR Paso 2: Formulario 3 preguntas ---------- */
function renderPlayerForm() {
  const step = state.formStep;
  const q = state.draftQuestions[step];

  const tabsHtml = [0, 1, 2]
    .map((idx) => {
      const complete = isQuestionValid(state.draftQuestions[idx]);
      const cls = `${idx === step ? "active" : ""} ${complete && idx !== step ? "complete" : ""}`;
      return `
        <button type="button" class="step-tab ${cls}" data-step="${idx}">
          ${complete ? "✅ " : ""}Pregunta ${idx + 1}/3
        </button>
      `;
    })
    .join("");

  const optionsHtml = [0, 1, 2, 3]
    .map(
      (i) => `
      <div class="option-editor-row">
        <span class="opt-letter-tag" style="background:${OPTION_COLORS[i]}">${OPTION_LETTERS[i]}</span>
        <input
          type="text"
          class="text-input option-input"
          data-opt-idx="${i}"
          maxlength="80"
          placeholder="Opción ${OPTION_LETTERS[i]}"
          value="${escapeHtml(q.options[i])}"
        />
        <button
          type="button"
          class="correct-radio-btn ${q.correctIndex === i ? "selected" : ""}"
          data-correct-idx="${i}"
          title="Marcar ${OPTION_LETTERS[i]} como la respuesta correcta"
          aria-label="Marcar opción ${OPTION_LETTERS[i]} como correcta"
        >
          ${q.correctIndex === i ? "✓" : "○"}
        </button>
      </div>
    `
    )
    .join("");

  appEl.innerHTML = `
    <div class="player-shell">
      ${renderPlayerTopBar(true)}

      <section class="glass-card player-card">
        <div class="stepper">${tabsHtml}</div>

        <div>
          <span class="eyebrow">Pregunta ${step + 1} de 3</span>
          <h2 class="display-title gold-text" style="font-size:1.35rem; margin-top:8px;">
            Cuéntanos algo sobre ti
          </h2>
        </div>

        <div class="field-group">
          <div class="field-header">
            <label class="field-label" for="q-text-input">Tu pregunta</label>
            <button type="button" id="random-question-btn" class="btn btn-outline-gold btn-sm">
              🎲 Elegir una al azar
            </button>
          </div>
          <textarea
            id="q-text-input"
            class="text-input"
            maxlength="140"
            placeholder="Ej. ¿Cuál es mi peor hábito cuando nadie me ve?"
          >${escapeHtml(q.text)}</textarea>
        </div>

        <div class="field-group">
          <div class="field-header">
            <span class="field-label">4 opciones (marca la ✓ correcta)</span>
            <button type="button" id="fill-missing-btn" class="btn btn-ghost btn-sm">
              ✨ Rellenar faltantes al azar
            </button>
          </div>
          <div class="options-editor">${optionsHtml}</div>
          <p class="form-hint">Escribe tu respuesta real, marca su ✓ y rellena las demás (o pulsa «Rellenar faltantes al azar»).</p>
        </div>

        ${state.formError ? `<div class="form-error">${escapeHtml(state.formError)}</div>` : ""}

        <div class="form-nav">
          ${
            step > 0
              ? `<button type="button" id="form-prev-btn" class="btn btn-ghost">← Anterior</button>`
              : ""
          }
          ${
            step < 2
              ? `<button type="button" id="form-next-btn" class="btn btn-gold">Siguiente pregunta →</button>`
              : `<button type="button" id="form-submit-btn" class="btn btn-gold">Enviar mis 3 preguntas ✨</button>`
          }
        </div>
      </section>
    </div>
  `;

  bindPlayerSwitch();

  const qInput = document.getElementById("q-text-input");
  qInput.addEventListener("input", (e) => {
    state.draftQuestions[step].text = e.target.value;
    state.draftQuestions[step].bankId = null;
  });

  document.querySelectorAll(".option-input").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const i = Number(e.target.getAttribute("data-opt-idx"));
      state.draftQuestions[step].options[i] = e.target.value;
    });
  });

  document.querySelectorAll("[data-correct-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-correct-idx"));
      state.draftQuestions[step].correctIndex = i;
      document.querySelectorAll("[data-correct-idx]").forEach((b) => {
        const bIdx = Number(b.getAttribute("data-correct-idx"));
        const sel = bIdx === i;
        b.classList.toggle("selected", sel);
        b.textContent = sel ? "✓" : "○";
      });
    });
  });

  document.querySelectorAll("[data-step]").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.formError = "";
      state.formStep = Number(tab.getAttribute("data-step"));
      syncPlayerDraftToFirebase("filling").catch(() => {});
      renderPlayerForm();
    });
  });

  document.getElementById("random-question-btn").addEventListener("click", () => {
    const usedTexts = state.draftQuestions
      .filter((_, idx) => idx !== step)
      .map((dq) => dq.text.trim().toLowerCase());
    const available = QUESTION_BANK.filter(
      (b) => !usedTexts.includes(b.text.toLowerCase()) && b.text !== state.draftQuestions[step].text
    );
    const pool = available.length > 0 ? available : QUESTION_BANK;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    state.draftQuestions[step].text = picked.text;
    state.draftQuestions[step].bankId = picked.id;
    state.formError = "";
    qInput.value = picked.text;
    qInput.classList.remove("flash-fill");
    void qInput.offsetWidth;
    qInput.classList.add("flash-fill");
  });

  document.getElementById("fill-missing-btn").addEventListener("click", () => {
    const current = state.draftQuestions[step];
    const bankMatch =
      QUESTION_BANK.find((b) => b.id === current.bankId) ||
      QUESTION_BANK.find((b) => b.text.trim().toLowerCase() === current.text.trim().toLowerCase());

    const sourcePool = bankMatch
      ? [...shuffleArray(bankMatch.distractors), ...shuffleArray(GENERIC_DISTRACTORS)]
      : shuffleArray(GENERIC_DISTRACTORS);

    const usedLower = new Set(
      current.options.map((o) => String(o || "").trim().toLowerCase()).filter(Boolean)
    );

    let filled = 0;
    document.querySelectorAll(".option-input").forEach((inp) => {
      const i = Number(inp.getAttribute("data-opt-idx"));
      if (String(current.options[i] || "").trim().length > 0) return;

      const candidate = sourcePool.find((d) => !usedLower.has(d.toLowerCase())) || GENERIC_DISTRACTORS[i];
      current.options[i] = candidate;
      usedLower.add(candidate.toLowerCase());
      inp.value = candidate;
      inp.classList.remove("flash-fill");
      void inp.offsetWidth;
      inp.classList.add("flash-fill");
      filled++;
    });

    if (filled === 0) {
      showToast("Las 4 opciones ya están llenas 😉");
    } else {
      state.formError = "";
      showToast(`Se rellenaron ${filled} opciones al azar ✨`);
    }
  });

  const prevBtn = document.getElementById("form-prev-btn");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      state.formError = "";
      state.formStep = Math.max(0, step - 1);
      syncPlayerDraftToFirebase("filling").catch(() => {});
      renderPlayerForm();
    });
  }

  const nextBtn = document.getElementById("form-next-btn");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const err = validateStep(step);
      if (err) {
        state.formError = err;
        renderPlayerForm();
        return;
      }
      state.formError = "";
      state.formStep = step + 1;
      syncPlayerDraftToFirebase("filling").catch(() => {});
      renderPlayerForm();
    });
  }

  const submitBtn = document.getElementById("form-submit-btn");
  if (submitBtn) {
    submitBtn.addEventListener("click", async () => {
      for (let i = 0; i < 3; i++) {
        const err = validateStep(i);
        if (err) {
          state.formStep = i;
          state.formError = `En la Pregunta ${i + 1}: ${err}`;
          renderPlayerForm();
          return;
        }
      }
      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando…";
      try {
        await syncPlayerDraftToFirebase("ready");
        state.formError = "";
        state.playerMode = "waiting";
        state.lastRenderKey = "";
        showToast("¡Listo! Tus 3 preguntas ya están en la sala 🎉");
        render();
      } catch {
        submitBtn.disabled = false;
        submitBtn.textContent = "Enviar mis 3 preguntas ✨";
        showToast("Error al guardar. Revisa tu conexión.");
      }
    });
  }
}

function validateStep(stepIdx) {
  const q = state.draftQuestions[stepIdx];
  if (!q.text.trim()) return "Escribe una pregunta o pulsa «Elegir una al azar».";
  if (q.options.some((opt) => !String(opt || "").trim())) {
    return "Completa las 4 opciones (A, B, C y D) o pulsa «Rellenar faltantes al azar».";
  }
  const normalized = q.options.map((o) => o.trim().toLowerCase());
  if (new Set(normalized).size < 4) {
    return "Asegúrate de que las 4 opciones sean diferentes.";
  }
  if (q.correctIndex < 0 || q.correctIndex > 3) {
    return "Marca el círculo ✓ de la opción correcta.";
  }
  return "";
}

/* ---------- JUGADOR Paso 3: Espera ---------- */
function renderPlayerWaiting() {
  const name = getPlayerNameById(state.playerId);
  const readyCount = getReadyPlayersList(state.game).length;

  appEl.innerHTML = `
    <div class="player-shell">
      ${renderPlayerTopBar(true)}
      <section class="glass-card waiting-tv-card">
        ${createAvatarHTML(name, "avatar-xl")}
        <span class="eyebrow">✅ 3 de 3 enviadas</span>
        <h2>Listo, mira la tele</h2>
        <p>
          Tus respuestas están bien guardadas en secreto. En cuanto el Host inicie la trivia,
          aquí aparecerán los botones para responder.
        </p>
        <div class="pill pill-gold">Jugadores listos: ${readyCount} / ${PLAYERS.length}</div>
        <button type="button" id="edit-my-questions-btn" class="btn btn-ghost btn-sm" style="margin-top:8px;">
          Editar mis preguntas
        </button>
      </section>
    </div>
  `;

  bindPlayerSwitch();
  document.getElementById("edit-my-questions-btn").addEventListener("click", () => {
    const existing = state.game?.players?.[state.playerId];
    state.draftQuestions = hydrateDraftsFromExisting(existing);
    state.formStep = 0;
    state.formError = "";
    state.playerMode = "form";
    state.lastRenderKey = "";
    render();
  });
}

/* ---------- JUGADOR FASE 2: En vivo ---------- */
function renderPlayerPlaying() {
  const g = state.game;
  const participants = toArray(g.participants);
  const isParticipant = state.playerId && participants.includes(state.playerId);

  if (!isParticipant) {
    appEl.innerHTML = `
      <div class="player-shell">
        ${renderPlayerTopBar(true)}
        <section class="glass-card waiting-tv-card">
          <span style="font-size:2.8rem;">🍿</span>
          <h2>La partida ya comenzó</h2>
          <p>Disfruta esta ronda mirando la tele y únete en la siguiente partida.</p>
        </section>
      </div>
    `;
    bindPlayerSwitch();
    return;
  }

  const queue = toArray(g.questionQueue);
  const idx = Number(g.currentIndex) || 0;
  const currentQ = queue[idx];
  if (!currentQ) return;

  const isOwner = currentQ.ownerId === state.playerId;
  const isReveal = g.roundState === "reveal";
  const roundAnswers = g.answers?.[idx] || {};
  const myAnswer = roundAnswers[state.playerId];
  const eligible = getEligiblePlayers(g, currentQ.ownerId);
  const answeredCount = eligible.filter((pid) => roundAnswers[pid]).length;

  // Caso 1: ES el dueño de la pregunta
  if (isOwner) {
    const results = isReveal ? computeRoundResults(currentQ, roundAnswers, participants) : null;
    appEl.innerHTML = `
      <div class="player-shell">
        ${renderPlayerTopBar(false)}
        <section class="glass-card locked-owner-card">
          <div class="owner-frame">
            ${createAvatarHTML(currentQ.ownerName, "avatar-lg")}
          </div>
          <span class="eyebrow">🔒 Ronda ${idx + 1} de ${queue.length}</span>
          <h2>¡Es tu pregunta!</h2>
          <p>
            No puedes sumar puntos aquí, ve cómo sufrirá tu familia en la tele.
          </p>
          ${
            isReveal
              ? `
                <div class="pill pill-gold" style="font-size:0.95rem; padding:10px 16px;">
                  ${
                    results.winners.length > 0
                      ? `${results.correctList.length}/${results.eligible.length} acertaron · Más rápido: ${escapeHtml(formatListEs(results.winners.map((w) => w.name)))}`
                      : `¡Nadie le atinó! (0/${results.eligible.length})`
                  }
                </div>
              `
              : `<div class="pill pill-gold" id="owner-live-counter">Ya respondieron ${answeredCount} de ${eligible.length} familiares</div>`
          }
        </section>
      </div>
    `;
    return;
  }

  // Caso 2: Ya se reveló la ronda
  if (isReveal) {
    const board = computeLeaderboard(g);
    const me = board.find((p) => p.id === state.playerId);
    const correctText = currentQ.options[currentQ.correctIndex];
    const hasAns = myAnswer && typeof myAnswer.optionIndex === "number";
    const isCorrect = hasAns && myAnswer.optionIndex === currentQ.correctIndex;
    const pts = isCorrect
      ? 500 + Math.round((Math.max(0, Math.min(ROUND_DURATION, Number(myAnswer.timeRemaining) || 0)) / ROUND_DURATION) * 500)
      : 0;

    appEl.innerHTML = `
      <div class="player-shell">
        ${renderPlayerTopBar(false)}
        <section class="glass-card feedback-card ${isCorrect ? "correct" : "wrong"}">
          <span class="eyebrow">Sobre ${escapeHtml(currentQ.ownerName)}</span>
          <span class="feedback-emoji">${isCorrect ? "🎉" : hasAns ? "😅" : "⏰"}</span>
          <h2 class="display-title" style="font-size:1.55rem;">
            ${isCorrect ? "¡Acertaste!" : hasAns ? "¡Ups, fallaste!" : "¡Se acabó el tiempo!"}
          </h2>
          <div class="feedback-pts">+${pts} pts</div>
          ${
            hasAns
              ? `<p style="color:var(--text-muted); font-size:0.9rem;">Respondiste en ${Number(myAnswer.timeTaken).toFixed(1)} s</p>`
              : ""
          }
          <div class="stat-box" style="width:100%; margin-top:6px;">
            <span>Respuesta correcta</span>
            <strong style="font-size:1.05rem; margin-top:4px; color:#fff;">
              ${OPTION_LETTERS[currentQ.correctIndex]} · ${escapeHtml(correctText)}
            </strong>
          </div>
          ${
            me
              ? `<div class="pill pill-gold" style="margin-top:6px;">Vas en ${me.rank}.º lugar · ${me.points.toLocaleString("es-MX")} pts</div>`
              : ""
          }
          <p class="form-hint" style="margin-top:8px;">Mira la tele para la siguiente pregunta…</p>
        </section>
      </div>
    `;
    return;
  }

  // Caso 3: Ya envió su respuesta y espera el cierre de la ronda
  if (myAnswer && typeof myAnswer.optionIndex === "number") {
    appEl.innerHTML = `
      <div class="player-shell">
        ${renderPlayerTopBar(false)}
        <section class="glass-card waiting-tv-card">
          <span style="font-size:3rem;">⚡</span>
          <h2>Respuesta enviada</h2>
          <p>
            Elegiste la opción <strong style="color:var(--gold-light);">${OPTION_LETTERS[myAnswer.optionIndex]}</strong>
            en <strong>${Number(myAnswer.timeTaken).toFixed(1)} s</strong>.
          </p>
          <p class="form-hint">Cruza los dedos y mira la tele…</p>
          <div class="spinner-gold" style="width:32px; height:32px; margin-top:8px;"></div>
        </section>
      </div>
    `;
    return;
  }

  // Caso 4: Pregunta activa — botones grandes para responder
  const optsHtml = toArray(currentQ.options)
    .map(
      (optText, i) => `
      <button type="button" class="mobile-opt-btn opt-color-${i}" data-answer-idx="${i}">
        <span class="option-badge">${OPTION_LETTERS[i]}</span>
        <span>${escapeHtml(optText)}</span>
      </button>
    `
    )
    .join("");

  appEl.innerHTML = `
    <div class="player-shell">
      ${renderPlayerTopBar(false)}
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span class="pill pill-gold">Sobre ${escapeHtml(currentQ.ownerName)}</span>
        <span class="pill" id="mobile-timer-sec">${ROUND_DURATION}s</span>
      </div>
      <div class="mobile-timer-bar-wrap">
        <div class="mobile-timer-bar" id="mobile-timer-bar"></div>
      </div>

      <section class="glass-card player-card" style="gap:14px;">
        <h2 style="font-size:1.18rem; line-height:1.35; text-align:center;">
          ${escapeHtml(currentQ.text)}
        </h2>
        <div class="mobile-options-list">${optsHtml}</div>
      </section>
    </div>
  `;

  document.querySelectorAll("[data-answer-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-answer-idx"));
      document.querySelectorAll("[data-answer-idx]").forEach((b) => (b.disabled = true));
      submitPlayerAnswer(i);
    });
  });

  startRoundTimer();
}

/* ---------- JUGADOR FASE 3: Estadística personalizada ---------- */
function renderPlayerFinished() {
  stopTimers();
  const board = computeLeaderboard(state.game);
  const me = board.find((p) => p.id === state.playerId);

  if (!me) {
    renderPlayerWaiting();
    return;
  }

  const best = computeBestKnower(state.playerId, state.game);
  const soulmateTitle =
    best.winners.length === 0
      ? "¡Nadie acertó ninguna! 😅"
      : formatListEs(best.winners.map((w) => w.name));

  const soulmateSub =
    best.winners.length === 0
      ? "Será mejor contar más anécdotas familiares en la cena."
      : `${best.maxCorrect} de ${best.totalAsked} aciertos en tus preguntas · ${best.maxPoints.toLocaleString("es-MX")} pts`;

  appEl.innerHTML = `
    <div class="player-shell">
      ${renderPlayerTopBar(true)}

      <section class="glass-card waiting-tv-card" style="gap:14px;">
        <span class="eyebrow">🏁 Fin del juego</span>
        ${createAvatarHTML(me.name, "avatar-lg")}
        <h2 style="font-size:1.9rem;">${me.rank}.º lugar</h2>
        <div class="stat-grid-mini">
          <div class="stat-box">
            <strong>${me.points.toLocaleString("es-MX")}</strong>
            <span>Puntos totales</span>
          </div>
          <div class="stat-box">
            <strong>${me.correct}/${me.eligibleQuestions}</strong>
            <span>Aciertos</span>
          </div>
        </div>
      </section>

      <section class="glass-card soulmate-card">
        <span class="soulmate-label">
          ${best.winners.length > 1 ? "Los que más saben de ti son:" : "El que más sabe de ti es:"}
        </span>
        ${
          best.winners.length > 0
            ? `<div class="soulmate-avatars">${best.winners.map((w) => createAvatarHTML(w.name, "avatar-md")).join("")}</div>`
            : `<span style="font-size:2.6rem;">🕵️</span>`
        }
        <div class="soulmate-name">${escapeHtml(soulmateTitle)}</div>
        <p style="color:var(--text-muted); font-size:0.9rem;">${escapeHtml(soulmateSub)}</p>
      </section>
    </div>
  `;

  bindPlayerSwitch();
}

/* ==========================================================================
   Enrutador principal reactivo (evita re-renders destructivos al escribir)
   ========================================================================== */
function render() {
  if (!isFirebaseConfigured()) {
    renderSetupRequired();
    return;
  }

  if (!state.role) {
    renderRolePicker();
    return;
  }

  const g = state.game || { phase: "lobby" };
  const phase = g.phase || "lobby";

  if (state.role === "host") {
    if (phase === "lobby") {
      confetti.stop();
      stopTimers();
      renderHostLobby();
    } else if (phase === "playing") {
      confetti.stop();
      renderHostPlaying();
    } else if (phase === "finished") {
      renderHostFinished();
    }
    return;
  }

  // Rol: jugador (celular)
  if (phase === "lobby") {
    confetti.stop();
    stopTimers();
    if (!state.playerId || state.playerMode === "pick") {
      renderPlayerPicker();
    } else if (state.playerMode === "form") {
      // No interrumpir el teclado mientras alguien escribe su formulario
      if (state.lastRenderKey !== "player-form") {
        state.lastRenderKey = "player-form";
        renderPlayerForm();
      }
    } else {
      renderPlayerWaiting();
    }
    return;
  }

  state.lastRenderKey = "";
  if (phase === "playing") {
    renderPlayerPlaying();
  } else if (phase === "finished") {
    renderPlayerFinished();
  }
}

/* ==========================================================================
   Inicialización y suscripción en tiempo real a Firebase
   ========================================================================== */
function init() {
  if (!isFirebaseConfigured()) {
    renderSetupRequired();
    return;
  }

  // Desbloqueo automático de Web Audio API con el primer toque
  const unlockOnce = () => {
    sound.unlock();
    window.removeEventListener("pointerdown", unlockOnce);
    window.removeEventListener("keydown", unlockOnce);
  };
  window.addEventListener("pointerdown", unlockOnce);
  window.addEventListener("keydown", unlockOnce);

  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);

  // Recuperar sesión o parámetro ?role=player|host
  const params = new URLSearchParams(window.location.search);
  const urlRole = params.get("role");
  const saved = loadSession();

  if (urlRole === "host" || urlRole === "player") {
    state.role = urlRole;
    state.playerId = urlRole === "player" ? saved.playerId : null;
  } else if (saved.role) {
    state.role = saved.role;
    state.playerId = saved.playerId;
  }

  // Sincronización de reloj del servidor de Firebase
  onValue(ref(db, ".info/serverTimeOffset"), (snap) => {
    serverOffset = Number(snap.val()) || 0;
  });

  // Escucha principal del nodo /game
  onValue(
    ref(db, "game"),
    (snapshot) => {
      const incoming = snapshot.val() || { phase: "lobby" };
      const prevPhase = state.prevPhase;
      const nextPhase = incoming.phase || "lobby";

      // Detectar si el Host reinició la partida mientras un celular estaba dentro
      if (
        state.role === "player" &&
        prevPhase &&
        prevPhase !== "lobby" &&
        nextPhase === "lobby" &&
        !incoming.players?.[state.playerId]
      ) {
        state.playerId = null;
        state.playerMode = "pick";
        state.draftQuestions = createEmptyDrafts();
        state.lastRenderKey = "";
        saveSession({ role: "player", playerId: null });
        showToast("¡El Host reinició la partida! Elige tu nombre de nuevo ✨");
      }

      // Al recargar celular en lobby, recuperar el estado real del jugador
      if (
        state.role === "player" &&
        nextPhase === "lobby" &&
        state.playerId &&
        prevPhase === null
      ) {
        const myRecord = incoming.players?.[state.playerId];
        if (myRecord?.status === "ready") {
          state.playerMode = "waiting";
        } else if (myRecord?.status === "filling") {
          state.draftQuestions = hydrateDraftsFromExisting(myRecord);
          state.playerMode = "form";
        } else {
          state.playerId = null;
          state.playerMode = "pick";
        }
      }

      const prevRoundKey = state.game
        ? `${state.game.phase}|${state.game.currentIndex}|${state.game.roundState}`
        : "";
      const nextRoundKey = `${nextPhase}|${incoming.currentIndex}|${incoming.roundState}`;

      state.game = incoming;
      state.prevPhase = nextPhase;

      // Optimización: durante pregunta activa, si solo llegó una respuesta nueva,
      // actualizar únicamente el contador/puntos en el Host y dueño para no cortar animaciones
      if (
        nextPhase === "playing" &&
        incoming.roundState === "question" &&
        prevRoundKey === nextRoundKey
      ) {
        if (state.role === "host") {
          updateLiveAnswerIndicators();
          return;
        }
        const queue = toArray(incoming.questionQueue);
        const currentQ = queue[Number(incoming.currentIndex) || 0];
        if (currentQ && currentQ.ownerId === state.playerId) {
          updateLiveAnswerIndicators();
          return;
        }
      }

      render();
    },
    (error) => {
      console.error("Error de Firebase Realtime Database:", error);
      showToast("Sin conexión con Firebase. Revisa las reglas y credenciales.");
    }
  );
}

init();
