// Reprodução de sons com WebAudioFont, carregado sob demanda.
//
// Antes os sons vinham de globais soltas no index.html (playKey/stop) e
// só o violão de nylon tocava. Agora:
// - violão  = 0240_FluidR3 (nylon, o timbre que o app já usava)
// - teclado = 0010_SBLive (piano)
// Os scripts das fontes só são baixados no primeiro uso de cada timbre.
// Se o carregamento falhar (sem rede, CDN fora), tenta o outro timbre e,
// se nada funcionar, avisa quem chamou (retorna false) sem quebrar a UI.

export const INSTRUMENTS = {
  violao: {
    label: "Violão",
    presetName: "_tone_0240_FluidR3_GM_sf2_file",
    scriptUrl:
      "https://surikov.github.io/webaudiofontdata/sound/0240_FluidR3_GM_sf2_file.js",
  },
  teclado: {
    label: "Teclado",
    presetName: "_tone_0010_SBLive_sf2",
    scriptUrl:
      "https://surikov.github.io/webaudiofontdata/sound/0010_SBLive_sf2.js",
  },
};

const PLAYER_URL =
  "https://surikov.github.io/webaudiofont/npm/dist/WebAudioFontPlayer.js";

let audioContext = null;
let player = null;
const loadPromises = {};

function getAudioContext() {
  if (!audioContext) {
    const AudioContextFunc =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextFunc) return null;
    audioContext = new AudioContextFunc();
  }
  if (audioContext.state === "suspended") {
    // Navegadores exigem gesto do usuário; playNote é chamado de clique.
    audioContext.resume();
  }
  return audioContext;
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = url;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Falha ao carregar ${url}`));
    document.head.appendChild(script);
  });
}

async function loadInstrument(instrument) {
  const config = INSTRUMENTS[instrument] || INSTRUMENTS.violao;
  if (!window.WebAudioFontPlayer) {
    await loadScript(PLAYER_URL);
  }
  if (!player) {
    player = new window.WebAudioFontPlayer();
  }
  if (!window[config.presetName]) {
    await loadScript(config.scriptUrl);
  }
  const preset = window[config.presetName];
  if (!preset) throw new Error(`Fonte ${config.presetName} não carregou`);
  const ctx = getAudioContext();
  if (!ctx) throw new Error("Web Audio não suportado neste navegador");
  player.loader.decodeAfterLoading(ctx, config.presetName);
  return { ctx, preset };
}

function ensureLoaded(instrument) {
  if (!loadPromises[instrument]) {
    loadPromises[instrument] = loadInstrument(instrument).catch((error) => {
      // Permite tentar de novo num próximo clique.
      delete loadPromises[instrument];
      throw error;
    });
  }
  return loadPromises[instrument];
}

// Toca uma nota MIDI no timbre pedido. Retorna true se tocou.
// Em falha de carregamento, tenta o outro timbre antes de desistir.
export async function playNote(midi, instrument = "violao", delaySeconds = 0) {
  const order =
    instrument === "teclado" ? ["teclado", "violao"] : ["violao", "teclado"];
  for (const candidate of order) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const { ctx, preset } = await ensureLoaded(candidate);
      player.queueWaveTable(
        ctx,
        ctx.destination,
        preset,
        ctx.currentTime + delaySeconds,
        midi,
        2.5
      );
      return true;
    } catch (error) {
      // tenta o próximo timbre
    }
  }
  return false;
}

// Toca várias notas: juntas (delayStep 0) ou arpejadas/strum.
export async function playNotes(midis, instrument = "violao", delayStep = 0) {
  const results = await Promise.all(
    midis.map((midi, i) => playNote(midi, instrument, i * delayStep))
  );
  return results.some(Boolean);
}

export function stopAll() {
  if (player && audioContext) {
    player.cancelQueue(audioContext);
  }
}
