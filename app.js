// Add an image here and map its mood below; files live in assets/azure/.
const artwork = Object.freeze({
  idle: "assets/azure/idle.jpg",
  happy: "assets/azure/happy.png",
  curious: "assets/azure/surprised.jpg",
  thinking: "assets/azure/thinking.jpg",
  surprised: "assets/azure/distressed.jpg",
  sleepy: "assets/azure/idle.jpg",
  annoyed: "assets/azure/annoyed.png",
  sad: "assets/azure/sad.jpg",
  worried: "assets/azure/worried.jpg"
});

const moods = {
  idle: { label: "TRANQUILO", image: artwork.idle },
  happy: { label: "FELIZ", image: artwork.happy },
  curious: { label: "CURIOSO", image: artwork.curious },
  thinking: { label: "PENSANDO", image: artwork.thinking },
  surprised: { label: "SORPRENDIDO", image: artwork.surprised },
  sleepy: { label: "CON SUEÑO", image: artwork.sleepy },
  annoyed: { label: "UN POCO MOLESTO", image: artwork.annoyed },
  sad: { label: "TRISTE", image: artwork.sad },
  worried: { label: "PREOCUPADO", image: artwork.worried }
};

const dialogue = {
  greeting: [
    "Oh... hola. Me alegra que hayas llegado. Puedes quedarte un ratito.",
    "Hola, hola. Estaba pensando en nada en particular. ¿Y tú?",
    "Qué bueno verte por aquí. Este rincón se siente menos silencioso ahora."
  ],
  click: [
    "¡Eh! Sí, aquí estoy. Me gusta que me saludes.",
    "Je, me has encontrado. ¿Qué te apetece hacer?",
    "¿Mm? Oh, hola otra vez. No me molesta, de verdad."
  ],
  annoyed: [
    "¡Eh, cosquillas! Dame un segundo para recomponerme.",
    "Vale, vale, ya te vi. No hace falta hacerme cosquillas tantas veces.",
    "¡Oye! Una más y voy a tener que mirarte así."
  ],
  worried: [
    "¿Todo bien? Te noto un poquito distraído.",
    "¿Necesitas un momento? Podemos ir despacio."
  ],
  sad: [
    "Oh, el lienzo quedó en blanco. Podemos empezar otra vez cuando quieras.",
    "No pasa nada; a veces empezar de nuevo también es parte de crear."
  ],
  talk: [
    "A veces no hace falta tener un plan. Podemos simplemente estar aquí.",
    "¿Sabías que el azul cambia un poquito según la luz? Me gusta eso.",
    "Me da curiosidad saber qué cosas te hacen sentir en casa.",
    "Si necesitas un descanso, puedes tomarte todo el tiempo del mundo.",
    "Este lugar es más bonito cuando compartimos el silencio."
  ],
  draw: [
    "¿Vamos a dibujar? Me quedaré aquí cerquita, mirando con curiosidad.",
    "¡Oh, un lienzo! Me pregunto qué colores vas a elegir.",
    "Tómate tu tiempo. A veces una sola línea ya cuenta una historia."
  ],
  return: [
    "¡Volviste! ¿Qué tal te fue con el dibujo?",
    "Ya te extrañaba un poquito. ¿Seguimos por aquí?",
    "¿Te gustó crear? Me encantaría ver lo que hiciste."
  ],
  long: [
    "Llevas un ratito aquí conmigo. Espero que estés a gusto.",
    "El tiempo pasa más tranquilo cuando no hay prisa, ¿verdad?",
    "Solo pasaba a decirte que puedes tomarte un descanso cuando quieras."
  ],
  finished: [
    "¡Qué bonito es ver aparecer algo desde cero!",
    "Me encanta que hayas hecho un espacio para crear.",
    "Ese dibujo ya tiene un poquito de ti. Gracias por compartir el rato."
  ]
};

const moodForMessage = {
  greeting: "curious", click: "surprised", worried: "worried", annoyed: "annoyed",
  sad: "sad", talk: "thinking", draw: "curious", return: "happy",
  long: "sleepy", finished: "happy"
};

const stage = document.querySelector("#character-stage");
const character = document.querySelector("#character");
const characterImage = document.querySelector("#character-image");
const dialogueText = document.querySelector("#dialogue");
const moodName = document.querySelector("#mood-name");
const messageCount = document.querySelector("#message-count");
const drawComment = document.querySelector("#draw-comment");
const homeView = document.querySelector("#home");
const drawView = document.querySelector("#draw");
let interactions = Number(sessionStorage.getItem("azure-interactions") || 0);
let messages = 1;
let lastMood = "idle";
let lastMessage = "";
let lastSection = "home";
let idleTimer;
let longTimer;
let lastCharacterClick = 0;
let repeatCharacterClicks = 0;
let artRequestId = 0;
const availableArtwork = new Map();

function choose(items) {
  const options = items.filter(item => item !== lastMessage);
  const result = options[Math.floor(Math.random() * options.length)] || items[0];
  lastMessage = result;
  return result;
}

function setMood(mood, message) {
  const selected = moods[mood] || moods.idle;
  lastMood = mood;
  stage.dataset.mood = mood;
  moodName.textContent = selected.label;
  if (message) {
    dialogueText.textContent = message;
    messages += 1;
    messageCount.textContent = String(messages).padStart(2, "0");
    document.querySelector("#dialogue-caption").textContent = "AZURE · ahora";
  }
  const requestedSource = artworkUrl(selected.image);
  const idleSource = artworkUrl(artwork.idle);
  const requestId = ++artRequestId;
  characterImage.classList.remove("ready");
  stage.classList.remove("has-art");
  artworkExists(requestedSource).then(async isAvailable => {
    if (requestId !== artRequestId) return;
    let source = requestedSource;
    if (!isAvailable) {
      if (requestedSource === idleSource || !(await artworkExists(idleSource))) {
        console.error(`No se encontró una imagen válida para el estado "${mood}".`);
        return;
      }
      source = idleSource;
    }
    if (requestId !== artRequestId) return;
    let fallbackAttempted = source === idleSource;
    characterImage.onload = () => {
      if (requestId !== artRequestId) return;
      characterImage.classList.add("ready");
      stage.classList.add("has-art");
    };
    characterImage.onerror = () => {
      if (requestId !== artRequestId) return;
      if (!fallbackAttempted) {
        fallbackAttempted = true;
        characterImage.src = idleSource;
      } else {
        console.error(`No se pudo cargar la imagen principal de AZURE (${source}).`);
      }
      characterImage.classList.remove("ready");
      stage.classList.remove("has-art");
    };
    if (characterImage.src !== source) {
      characterImage.src = source;
    } else if (characterImage.complete && characterImage.naturalWidth > 0) {
      characterImage.classList.add("ready");
      stage.classList.add("has-art");
    } else {
      characterImage.src = source;
    }
  });
  window.clearTimeout(idleTimer);
  if (mood !== "idle") {
    idleTimer = window.setTimeout(() => {
      if (lastSection === "home") setMood("idle");
    }, 9000);
  }
}

function rememberInteraction() {
  interactions += 1;
  sessionStorage.setItem("azure-interactions", String(interactions));
}

function speak(kind) {
  rememberInteraction();
  setMood(moodForMessage[kind] || "idle", choose(dialogue[kind] || dialogue.talk));
}

function artworkUrl(path) {
  return new URL(path, document.baseURI).href;
}

function artworkExists(url) {
  if (!availableArtwork.has(url)) {
    availableArtwork.set(url, fetch(url, { method: "HEAD" })
      .then(response => {
        if (response.status === 405 || response.status === 501) {
          return fetch(url).then(fallbackResponse => fallbackResponse.ok);
        }
        return response.ok;
      })
      .catch(error => {
        console.warn(`No se pudo comprobar el arte de AZURE (${url}).`, error);
        return false;
      }));
  }
  return availableArtwork.get(url);
}

function makeSparkles(event) {
  const bounds = stage.getBoundingClientRect();
  const x = event ? event.clientX - bounds.left : bounds.width / 2;
  const y = event ? event.clientY - bounds.top : bounds.height / 2;
  const sparkles = document.querySelector("#sparkles");
  for (let i = 0; i < 5; i += 1) {
    const spark = document.createElement("span");
    spark.className = "sparkle";
    spark.textContent = i % 2 ? "·" : "✦";
    spark.style.left = `${x + (Math.random() - .5) * 70}px`;
    spark.style.top = `${y + (Math.random() - .5) * 38}px`;
    spark.style.animationDelay = `${Math.random() * .12}s`;
    sparkles.append(spark);
    window.setTimeout(() => spark.remove(), 1100);
  }
}

character.addEventListener("click", event => {
  const now = Date.now();
  repeatCharacterClicks = now - lastCharacterClick < 1400 ? repeatCharacterClicks + 1 : 0;
  lastCharacterClick = now;
  const reaction = repeatCharacterClicks >= 3
    ? "annoyed"
    : repeatCharacterClicks === 2 ? "worried" : "click";
  speak(reaction);
  makeSparkles(event);
});
document.querySelector("#talk-button").addEventListener("click", () => {
  speak("talk");
});

stage.addEventListener("pointermove", event => {
  if (event.pointerType === "touch") return;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  stage.style.setProperty("--pointer-x", `${x * 12}px`);
  stage.style.setProperty("--pointer-y", `${y * 9}px`);
});
stage.addEventListener("pointerleave", () => {
  stage.style.setProperty("--pointer-x", "0px");
  stage.style.setProperty("--pointer-y", "0px");
});

function setSection(section, initial = false) {
  const wasDraw = lastSection === "draw";
  lastSection = section;
  homeView.hidden = section !== "home";
  drawView.hidden = section !== "draw";
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.section === section);
  });
  if (initial) return;
  if (section === "draw") {
    speak("draw");
    drawComment.textContent = "Qué ganas de ver qué vas a crear.";
    if (!canvasInitialized) restoreCanvas();
  } else if (wasDraw) {
    speak("return");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function routeFromHash() {
  setSection(location.hash === "#draw" ? "draw" : "home", true);
}
window.addEventListener("hashchange", () => setSection(location.hash === "#draw" ? "draw" : "home"));
routeFromHash();

// Occasional idle mood changes keep AZURE present without interrupting the visitor.
window.setInterval(() => {
  if (lastSection !== "home") return;
  if (lastMood === "idle") setMood(Math.random() < .5 ? "curious" : "thinking");
}, 22000);
longTimer = window.setTimeout(() => {
  if (lastSection === "home") speak("long");
}, 90000);

// Drawing tools use a persistent canvas; hiding the section never clears the artwork.
const canvas = document.querySelector("#drawing-canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const canvasWrap = document.querySelector(".canvas-wrap");
const brushType = document.querySelector("#brush-type");
const brushSize = document.querySelector("#brush-size");
const brushOpacity = document.querySelector("#brush-opacity");
const colorInput = document.querySelector("#custom-color");
const colorPreview = document.querySelector("#color-preview");
const colorValue = document.querySelector("#color-value");
const emptyMessage = document.querySelector("#canvas-empty");
const CANVAS_KEY = "azure-drawing-v1";
const canvasPaper = getComputedStyle(document.documentElement).getPropertyValue("--canvas-paper").trim();
let color = "#342d2a";
let drawing = false;
let lastPoint = null;
let strokes = 0;
let undoStack = [];
let redoStack = [];
let saveTimer;
let canvasInitialized = false;
let canvasRenderId = 0;

function resizeCanvas() {
  const saved = canvasInitialized ? canvas.toDataURL("image/png") : "";
  const bounds = canvasWrap.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  canvasInitialized = true;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = canvasPaper;
  ctx.fillRect(0, 0, bounds.width, bounds.height);
  if (saved) restoreSnapshot(saved);
}

function snapshot() {
  undoStack.push({ image: canvas.toDataURL("image/png"), strokes });
  if (undoStack.length > 30) undoStack.shift();
  redoStack = [];
  updateHistoryButtons();
}

function restoreSnapshot(data) {
  const bounds = canvasWrap.getBoundingClientRect();
  const imageSource = typeof data === "string" ? data : data?.image;
  const renderId = ++canvasRenderId;
  ctx.fillStyle = canvasPaper;
  ctx.fillRect(0, 0, bounds.width, bounds.height);
  if (!imageSource) return;
  const image = new Image();
  image.onload = () => {
    if (renderId === canvasRenderId) ctx.drawImage(image, 0, 0, bounds.width, bounds.height);
  };
  image.onerror = () => console.error("No se pudo restaurar la imagen guardada del lienzo.");
  image.src = imageSource;
}

function updateHistoryButtons() {
  document.querySelector("#undo-button").disabled = undoStack.length === 0;
  document.querySelector("#redo-button").disabled = redoStack.length === 0;
}

function updateCanvasStatus() {
  emptyMessage.hidden = strokes > 0;
  document.querySelector("#stroke-count").textContent = `${strokes} ${strokes === 1 ? "trazo" : "trazos"}`;
  document.querySelector("#canvas-status").textContent = strokes ? "CREANDO ALGO BONITO" : "LISTO PARA CREAR";
}

function persistCanvas() {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      sessionStorage.setItem(CANVAS_KEY, canvas.toDataURL("image/png"));
      sessionStorage.setItem(`${CANVAS_KEY}-strokes`, String(strokes));
    } catch (error) {
      console.warn("No se pudo guardar el dibujo en esta sesión.", error);
    }
  }, 250);
}

function pointFromEvent(event) {
  const bounds = canvas.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}

function configureBrush() {
  const brush = brushType.value;
  ctx.lineWidth = Number(brushSize.value);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.globalAlpha = Number(brushOpacity.value) / 100;
  ctx.globalCompositeOperation = brush === "eraser" ? "destination-out" : "source-over";
  if (brush === "pencil") {
    ctx.lineWidth = Math.max(1, Number(brushSize.value) * .55);
    ctx.globalAlpha *= .72;
  } else if (brush === "soft") {
    ctx.shadowColor = color;
    ctx.shadowBlur = Number(brushSize.value) * .8;
    ctx.globalAlpha *= .45;
  } else if (brush === "watercolor") {
    ctx.globalAlpha *= .18;
    ctx.lineWidth = Number(brushSize.value) * 1.7;
  } else if (brush === "marker") {
    ctx.globalAlpha *= .68;
    ctx.lineWidth = Number(brushSize.value) * 1.35;
  } else {
    ctx.shadowBlur = 0;
  }
  if (brush !== "soft") ctx.shadowBlur = 0;
}

function beginStroke(event) {
  if (event.button !== undefined && event.button !== 0) return;
  drawing = true;
  canvas.setPointerCapture(event.pointerId);
  snapshot();
  lastPoint = pointFromEvent(event);
  configureBrush();
  ctx.beginPath();
  ctx.moveTo(lastPoint.x, lastPoint.y);
  ctx.lineTo(lastPoint.x + .01, lastPoint.y + .01);
  ctx.stroke();
  strokes += 1;
  updateCanvasStatus();
}

function continueStroke(event) {
  if (!drawing) return;
  const point = pointFromEvent(event);
  configureBrush();
  ctx.beginPath();
  ctx.moveTo(lastPoint.x, lastPoint.y);
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
  lastPoint = point;
}

function endStroke() {
  if (!drawing) return;
  drawing = false;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
  lastPoint = null;
  updateCanvasStatus();
  persistCanvas();
  if (strokes === 1 || strokes % 8 === 0) {
    drawComment.textContent = choose(dialogue.finished);
    if (lastSection === "draw") setMood("happy");
  }
}

canvas.addEventListener("pointerdown", beginStroke);
canvas.addEventListener("pointermove", continueStroke);
canvas.addEventListener("pointerup", endStroke);
canvas.addEventListener("pointercancel", endStroke);

document.querySelectorAll(".swatch").forEach(swatch => {
  swatch.style.backgroundColor = swatch.dataset.color;
  swatch.addEventListener("click", () => {
    color = swatch.dataset.color;
    colorInput.value = color;
    document.querySelectorAll(".swatch").forEach(item => item.classList.toggle("selected", item === swatch));
    updateColorReadout();
  });
});

function updateColorReadout() {
  colorPreview.style.backgroundColor = color;
  colorValue.textContent = color.toUpperCase();
}
colorInput.addEventListener("input", () => {
  color = colorInput.value;
  document.querySelectorAll(".swatch").forEach(item => item.classList.remove("selected"));
  updateColorReadout();
});
brushSize.addEventListener("input", () => {
  document.querySelector("#size-output").textContent = `${brushSize.value} px`;
});
brushOpacity.addEventListener("input", () => {
  document.querySelector("#opacity-output").textContent = `${brushOpacity.value}%`;
});

document.querySelector("#undo-button").addEventListener("click", () => {
  if (!undoStack.length) return;
  redoStack.push({ image: canvas.toDataURL("image/png"), strokes });
  const previous = undoStack.pop();
  restoreSnapshot(previous);
  strokes = previous.strokes;
  updateCanvasStatus();
  updateHistoryButtons();
  persistCanvas();
});
document.querySelector("#redo-button").addEventListener("click", () => {
  if (!redoStack.length) return;
  undoStack.push({ image: canvas.toDataURL("image/png"), strokes });
  const next = redoStack.pop();
  restoreSnapshot(next);
  strokes = next.strokes;
  updateCanvasStatus();
  updateHistoryButtons();
  persistCanvas();
});
document.querySelector("#clear-button").addEventListener("click", () => {
  if (!strokes) return;
  snapshot();
  const bounds = canvasWrap.getBoundingClientRect();
  ctx.clearRect(0, 0, bounds.width, bounds.height);
  ctx.fillStyle = canvasPaper;
  ctx.fillRect(0, 0, bounds.width, bounds.height);
  strokes = 0;
  updateCanvasStatus();
  persistCanvas();
  speak("sad");
});
document.querySelector("#download-button").addEventListener("click", () => {
  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = canvas.width;
  exportCanvas.height = canvas.height;
  const exportCtx = exportCanvas.getContext("2d");
  exportCtx.fillStyle = canvasPaper;
  exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  exportCtx.drawImage(canvas, 0, 0);
  const link = document.createElement("a");
  link.download = "azure-dibujo.png";
  link.href = exportCanvas.toDataURL("image/png");
  link.click();
});

function restoreCanvas() {
  if (!canvasWrap.getBoundingClientRect().width) return;
  resizeCanvas();
  const saved = sessionStorage.getItem(CANVAS_KEY);
  strokes = Number(sessionStorage.getItem(`${CANVAS_KEY}-strokes`) || 0);
  if (saved) restoreSnapshot(saved);
  updateCanvasStatus();
  updateHistoryButtons();
}

new ResizeObserver(() => {
  if (!drawView.hidden) resizeCanvas();
}).observe(canvasWrap);
window.addEventListener("resize", () => {
  if (!drawView.hidden) resizeCanvas();
});
restoreCanvas();
setMood("idle", dialogue.greeting[0]);
window.addEventListener("beforeunload", () => window.clearTimeout(longTimer));
