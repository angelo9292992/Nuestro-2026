// ✏️ Cambia esta fecha por el día en que empezaron (año-mes-día)
const INICIO = new Date("2026-01-10T00:00:00");

const $ = (id) => document.getElementById(id);

function actualizar() {
  const ahora = new Date();
  let meses = (ahora.getFullYear() - INICIO.getFullYear()) * 12 + (ahora.getMonth() - INICIO.getMonth());
  let ref = new Date(INICIO);
  ref.setMonth(ref.getMonth() + meses);
  if (ref > ahora) { meses--; ref = new Date(INICIO); ref.setMonth(ref.getMonth() + meses); }

  const resto = ahora - ref;
  $("c-meses").textContent = meses;
  $("c-horas").textContent = Math.floor(resto / 36e5) % 24;
  $("c-min").textContent = Math.floor(resto / 6e4) % 60;
  $("c-seg").textContent = Math.floor(resto / 1e3) % 60;
  $("c-total").textContent = Math.floor((ahora - INICIO) / 864e5);
}
actualizar();
setInterval(actualizar, 1000);

$("fecha-inicio").textContent = INICIO.toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

// ===== Tarjetas "Ábrelo cuando…" =====
document.querySelectorAll(".voltear").forEach((t) => {
  t.addEventListener("click", () => {
    const abierta = t.classList.toggle("abierta");
    t.setAttribute("aria-pressed", abierta);
  });
});

// ===== Galería: orden de caída y foto en grande =====
const fotos = document.querySelectorAll(".foto");
fotos.forEach((f, i) => f.style.setProperty("--i", i));

const zoom = document.createElement("div");
zoom.className = "zoom";
zoom.setAttribute("role", "dialog");
zoom.innerHTML = "<img alt=''>";
document.body.appendChild(zoom);
const cerrarZoom = () => zoom.classList.remove("abierto");
zoom.addEventListener("click", cerrarZoom);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarZoom(); });

fotos.forEach((f) => {
  f.addEventListener("click", () => {
    const img = f.querySelector("img");
    if (!img) return;
    zoom.querySelector("img").src = img.src;
    zoom.classList.add("abierto");
  });
});

// ===== Música de fondo =====
// ✏️ Carpetas donde se buscan las canciones (prueba en orden)
const CARPETAS = ["canciones", "musica"];
// ✏️ Nombres EXACTOS de tus archivos .mp3 (mejor sin espacios ni tildes) y el título que se ve
const canciones = [
  { archivo: "te-volvi.mp3", titulo: "Te volví" },
  { archivo: "demorado.mp3", titulo: "Demorado" },
  { archivo: "enigmatica.mp3", titulo: "Enigmática · Maldito Antisocial" },
  { archivo: "piel-canela.mp3", titulo: "Piel canela · Cuco" },
  { archivo: "mai.mp3", titulo: "M A I · Milo J" },
  { archivo: "chachacha.mp3", titulo: "Chachachá · Jósean Log" },
  { archivo: "reina-pepiada.mp3", titulo: "Reina Pepiada · Álvaro Díaz" },
  { archivo: "perdido-en-el-abismo.mp3", titulo: "Perdido en el abismo de tus ojos · Usted Solitario" },
  { archivo: "te-estoy-correteando.mp3", titulo: "Te estoy correteando · LATIN MAFIA" },
];

const audio = new Audio();
audio.volume = 0.6;
let cancionActual = 0;
let fallos = 0;      // canciones seguidas que no se pudieron cargar
let intentos = 0;    // carpetas probadas para la canción actual
let carpeta = 0;     // carpeta que se está probando
let carpetaOk = 0;   // última carpeta donde sí se encontró música

const rutaCancion = () => CARPETAS[carpeta] + "/" + encodeURIComponent(canciones[cancionActual].archivo);

function cargarCancion(i) {
  cancionActual = (i + canciones.length) % canciones.length;
  carpeta = carpetaOk;
  intentos = 0;
  audio.src = rutaCancion();
  $("musica-titulo").textContent = canciones[cancionActual].titulo;
}
function siguienteCancion() {
  cargarCancion(cancionActual + 1);
  audio.play().catch(() => {});
}
function iniciarMusica() {
  if (!canciones.length) return;
  $("musica").hidden = false;
  cargarCancion(0);
  audio.play().catch(() => {});
}

audio.addEventListener("loadeddata", () => { carpetaOk = carpeta; fallos = 0; });
audio.addEventListener("play", () => {
  $("musica").classList.add("sonando");
  $("m-play").textContent = "⏸";
  $("m-play").setAttribute("aria-label", "Pausar música");
});
audio.addEventListener("pause", () => {
  $("musica").classList.remove("sonando");
  $("m-play").textContent = "▶";
  $("m-play").setAttribute("aria-label", "Reproducir música");
});
audio.addEventListener("ended", siguienteCancion);
audio.addEventListener("error", () => {
  intentos++;
  if (intentos < CARPETAS.length) {            // probar la otra carpeta con el mismo archivo
    carpeta = (carpeta + 1) % CARPETAS.length;
    audio.src = rutaCancion();
    audio.play().catch(() => {});
    return;
  }
  console.error("No se pudo cargar la canción:", canciones[cancionActual].archivo, "en", CARPETAS);
  fallos++;
  if (fallos >= canciones.length) {            // ninguna canción se encontró
    $("musica-titulo").textContent = "Sin música: revisa la carpeta";
    $("musica").classList.remove("sonando");
    return;
  }
  siguienteCancion();
});

$("m-play").addEventListener("click", () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
$("m-sig").addEventListener("click", siguienteCancion);
$("m-vol").addEventListener("input", (e) => { audio.volume = e.target.value; });

// ===== Pantalla de bienvenida =====
const portada = $("portada");
const capa = $("corazones");
const simbolos = ["❤", "💗", "💖", "💕", "✨", "🌸", "⭐"]; // ✏️ Cambia los emojis si quieres

const azar = (a, b) => a + Math.random() * (b - a);

// Corazones que suben sin parar
const cantidad = window.innerWidth < 600 ? 18 : 32;
for (let n = 0; n < cantidad; n++) {
  const el = document.createElement("span");
  el.className = "flotante";
  el.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
  el.style.setProperty("--x", azar(0, 100) + "%");
  el.style.setProperty("--y0", azar(5, 90) + "%");
  el.style.setProperty("--s", azar(1, 2.4) + "rem");
  el.style.setProperty("--d", azar(6, 12) + "s");
  el.style.setProperty("--r", "-" + azar(0, 12) + "s");
  el.style.setProperty("--v", azar(-60, 60) + "px");
  capa.appendChild(el);
}

// Al mantener presionada la huella: explosión de corazones y se abre la página
const TIEMPO_HUELLA = 1400; // ✏️ milisegundos que hay que mantener presionada la huella
const btnHuella = $("btn-huella");
const barra = $("huella-progreso");
const ayuda = $("huella-ayuda");
const LARGO = 289;
let progreso = 0, ultimo = 0, presionando = false, desbloqueado = false, raf = 0;

function pintar() { barra.style.strokeDashoffset = LARGO * (1 - progreso); }

function paso(t) {
  const dt = t - ultimo; ultimo = t;
  progreso += (presionando ? dt : -dt * 2) / TIEMPO_HUELLA; // si sueltas, se vacía
  progreso = Math.min(1, Math.max(0, progreso));
  pintar();
  if (progreso >= 1) return desbloquear();
  if (presionando || progreso > 0) raf = requestAnimationFrame(paso);
}
function empezar() {
  if (desbloqueado) return;
  presionando = true;
  btnHuella.classList.add("presionando");
  ayuda.textContent = "Escaneando…";
  cancelAnimationFrame(raf);
  ultimo = performance.now();
  raf = requestAnimationFrame(paso);
}
function soltar() {
  if (desbloqueado || !presionando) return;
  presionando = false;
  btnHuella.classList.remove("presionando");
  ayuda.textContent = "Mantén presionada la huella";
}
function desbloquear() {
  desbloqueado = true;
  presionando = false;
  btnHuella.classList.remove("presionando");
  btnHuella.classList.add("ok");
  ayuda.textContent = "¡Desbloqueado! ❤";
  if (navigator.vibrate) navigator.vibrate(60);
  setTimeout(entrar, 450);
}

btnHuella.addEventListener("pointerdown", (e) => { e.preventDefault(); empezar(); });
["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btnHuella.addEventListener(ev, soltar));
btnHuella.addEventListener("contextmenu", (e) => e.preventDefault());
btnHuella.addEventListener("keydown", (e) => {
  if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); empezar(); }
});
btnHuella.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") soltar(); });

function entrar() {
  const caja = btnHuella.getBoundingClientRect();
  const x = caja.left + caja.width / 2;
  const y = caja.top + caja.height / 2;

  for (let n = 0; n < 36; n++) {
    const el = document.createElement("span");
    el.className = "explosion";
    el.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
    const ang = azar(0, Math.PI * 2), dist = azar(90, 320);
    el.style.setProperty("--x", x + "px");
    el.style.setProperty("--y", y + "px");
    el.style.setProperty("--s", azar(1.2, 2.6) + "rem");
    el.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    el.style.setProperty("--dy", Math.sin(ang) * dist + "px");
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  iniciarMusica(); // la música empieza al desbloquear
  // si el navegador bloquea el audio (no hubo un toque justo ahora), arranca en el siguiente toque
  const reintentar = () => { if (audio.paused) audio.play().catch(() => {}); };
  ["pointerup", "keydown", "click"].forEach((ev) => document.addEventListener(ev, reintentar, { once: true }));

  portada.classList.add("salir");
  document.body.classList.remove("bloqueado");
  window.scrollTo(0, 0);
  setTimeout(() => portada.remove(), 1000);
}

// ===== Carta que se escribe sola =====
const parrafos = [...document.querySelectorAll("#carta-cuerpo p")];
const textosCarta = parrafos.map((p) => p.textContent.trim());
parrafos.forEach((p) => (p.textContent = ""));

$("sobre").addEventListener("click", async () => {
  $("sobre").hidden = true;
  $("carta-papel").hidden = false;
  for (let k = 0; k < parrafos.length; k++) {
    parrafos[k].classList.add("escribiendo");
    for (const letra of textosCarta[k]) {
      parrafos[k].textContent += letra;
      await new Promise((r) => setTimeout(r, 28)); // ✏️ velocidad: más bajo = más rápido
    }
    parrafos[k].classList.remove("escribiendo");
  }
  document.querySelector(".carta-firma").classList.add("visible");
});

// ===== Navegación por pantallas (Siguiente / Atrás) =====
const pantallas = [
  document.querySelector(".hero"),
  ...document.querySelectorAll("main > section"),
  document.querySelector("footer"),
];
let actual = 0;

function ir(n) {
  document.querySelectorAll(".clip video").forEach((v) => v.pause()); // al cambiar de pantalla se pausan los videos
  pantallas[actual].classList.remove("activa");
  actual = n;
  pantallas[actual].classList.add("activa");
  window.scrollTo(0, 0);
}

pantallas.forEach((p, i) => {
  p.classList.add("pantalla");
  const nav = document.createElement("div");
  nav.className = "nav";

  const puntos = document.createElement("div");
  puntos.className = "puntos";
  pantallas.forEach((_, j) => {
    const d = document.createElement("span");
    if (j === i) d.className = "on";
    puntos.appendChild(d);
  });

  const botones = document.createElement("div");
  botones.className = "botones";
  if (i > 0) {
    const atras = document.createElement("button");
    atras.type = "button"; atras.className = "atras"; atras.textContent = "Atrás";
    atras.addEventListener("click", () => ir(i - 1));
    botones.appendChild(atras);
  }
  const sig = document.createElement("button");
  sig.type = "button";
  sig.textContent = i === pantallas.length - 1 ? "Volver a empezar" : "Siguiente";
  sig.addEventListener("click", () => ir(i === pantallas.length - 1 ? 0 : i + 1));
  botones.appendChild(sig);

  nav.append(puntos, botones);
  p.appendChild(nav);
});
pantallas[0].classList.add("activa");

// ===== Efecto al tocar / hacer clic (PC y celular) =====
const EFECTO_TOQUE = ["❤", "💗", "💖", "✨", "🌸"]; // ✏️ emojis que salen al tocar
const CHISPAS = 6;                                   // ✏️ cuántos salen en cada toque
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

function mostrarEfectoToque(x, y) {
  if (sinMovimiento.matches) {
    const el = document.createElement("span");
    el.className = "toque-reducido";
    el.textContent = "❤";
    el.style.left = x + "px";
    el.style.top = y + "px";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 500);
    return;
  }

  const onda = document.createElement("span");
  onda.className = "toque-onda";
  onda.style.left = x + "px";
  onda.style.top = y + "px";
  document.body.appendChild(onda);
  setTimeout(() => onda.remove(), 700);

  for (let n = 0; n < CHISPAS; n++) {
    const el = document.createElement("span");
    el.className = "toque-chispa";
    el.textContent = EFECTO_TOQUE[Math.floor(Math.random() * EFECTO_TOQUE.length)];
    const ang = azar(0, Math.PI * 2), dist = azar(30, 80);
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.setProperty("--s", azar(.8, 1.4) + "rem");
    el.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    el.style.setProperty("--dy", Math.sin(ang) * dist - 20 + "px");
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

document.addEventListener("pointerdown", (e) => mostrarEfectoToque(e.clientX, e.clientY));

if (!("PointerEvent" in window)) {
  let ultimoToque = 0;
  document.addEventListener("touchstart", (e) => {
    const toque = e.changedTouches[0];
    if (!toque) return;
    ultimoToque = Date.now();
    mostrarEfectoToque(toque.clientX, toque.clientY);
  }, { passive: true });
  document.addEventListener("mousedown", (e) => {
    if (Date.now() - ultimoToque > 800) mostrarEfectoToque(e.clientX, e.clientY);
  });
}

// ===== Videos: la música se pausa mientras se ve un video =====
const clips = [...document.querySelectorAll(".clip video")];
let musicaPausadaPorVideo = false;

clips.forEach((v) => {
  v.addEventListener("play", () => {
    clips.forEach((otro) => { if (otro !== v) otro.pause(); }); // solo uno a la vez
    if (!audio.paused) { audio.pause(); musicaPausadaPorVideo = true; }
  });
  const reanudar = () => {
    if (musicaPausadaPorVideo && clips.every((o) => o.paused)) {
      musicaPausadaPorVideo = false;
      audio.play().catch(() => {});
    }
  };
  v.addEventListener("pause", reanudar);
  v.addEventListener("ended", reanudar);
});