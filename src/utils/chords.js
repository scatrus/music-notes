// Teoria de acordes + digitações de violão com exatidão verificável.
//
// Regra de exatidão: a digitação exibida só pode conter notas do acorde
// (nenhuma nota estranha) e precisa conter TODAS as notas do acorde.
// Isso é garantido por construção (dicionário validado + busca restrita
// às notas do acorde) e coberto por testes nas 132 combinações
// (12 tônicas × 11 qualidades) em chords.test.js.

export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

// Qualidades na mesma ordem/semântica dos botões da aba ACORDES.
// "9" e "m9" seguem a definição que o app já usava: tríade + 9ª (sem 7ª).
export const CHORD_QUALITIES = {
  M: { intervals: [0, 4, 7], suffix: "", degrees: ["T", "3M", "5J"] },
  "+": { intervals: [0, 4, 8], suffix: "+", degrees: ["T", "3M", "5#"] },
  m: { intervals: [0, 3, 7], suffix: "m", degrees: ["T", "3m", "5J"] },
  "7M": {
    intervals: [0, 4, 7, 11],
    suffix: "7M",
    degrees: ["T", "3M", "5J", "7M"],
  },
  7: { intervals: [0, 4, 7, 10], suffix: "7", degrees: ["T", "3M", "5J", "7m"] },
  m7: {
    intervals: [0, 3, 7, 10],
    suffix: "m7",
    degrees: ["T", "3m", "5J", "7m"],
  },
  m7M: {
    intervals: [0, 3, 7, 11],
    suffix: "m7M",
    degrees: ["T", "3m", "5J", "7M"],
  },
  9: { intervals: [0, 4, 7, 14], suffix: "9", degrees: ["T", "3M", "5J", "9"] },
  m9: {
    intervals: [0, 3, 7, 14],
    suffix: "m9",
    degrees: ["T", "3m", "5J", "9"],
  },
  "°": {
    intervals: [0, 3, 6, 9],
    suffix: "°",
    degrees: ["T", "3m", "5b", "7bb"],
  },
  "m7(b5)": {
    intervals: [0, 3, 6, 10],
    suffix: "m7(b5)",
    degrees: ["T", "3m", "5b", "7m"],
  },
};

export const QUALITY_KEYS = Object.keys(CHORD_QUALITIES);

export function rootPitchClass(rootName) {
  const pc = NOTE_NAMES.indexOf(rootName);
  if (pc === -1) throw new Error(`Nota desconhecida: ${rootName}`);
  return pc;
}

// Classes de altura (0-11) do acorde, sem repetição, na ordem dos graus.
export function chordPitchClasses(rootName, quality) {
  const root = rootPitchClass(rootName);
  return CHORD_QUALITIES[quality].intervals.map((i) => (root + i) % 12);
}

export function chordName(rootName, quality) {
  return rootName + CHORD_QUALITIES[quality].suffix;
}

// Notas do acorde em posição fundamental (para o teclado e para tocar).
// Tônica em C3=48 + classe, como os botões de notas do app (oitava 3).
export function chordMidisRootPosition(rootName, quality) {
  const rootMidi = 48 + rootPitchClass(rootName);
  return CHORD_QUALITIES[quality].intervals.map((i) => rootMidi + i);
}

// Cordas do violão da 6ª para a 1ª (grave → agudo), afinação padrão E.
export const GUITAR_STRINGS = [
  { name: "E", midi: 40 }, // 6ª
  { name: "A", midi: 45 }, // 5ª
  { name: "D", midi: 50 }, // 4ª
  { name: "G", midi: 55 }, // 3ª
  { name: "B", midi: 59 }, // 2ª
  { name: "E", midi: 64 }, // 1ª
];

// Digitações abertas/comuns conhecidas. Formato: casas da 6ª→1ª corda
// (-1 = não tocar, 0 = solta) e dedos correspondentes (0 = sem dedo).
// Todas são validadas contra as notas do acorde nos testes; se alguma
// não for exata, ela simplesmente não é usada (cai para o algoritmo).
const OPEN_VOICINGS = {
  "C|M": { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  "C|7": { frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] },
  "C|7M": { frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] },
  "C|9": { frets: [-1, 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0] },
  "D|M": { frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
  "D|m": { frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },
  "D|7": { frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
  "D|7M": { frets: [-1, -1, 0, 2, 2, 2], fingers: [0, 0, 0, 1, 1, 1] },
  "D|m7": { frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1] },
  "D|9": { frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 2, 0] },
  "E|M": { frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  "E|m": { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  "E|7": { frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  "E|7M": { frets: [0, 2, 1, 1, 0, 0], fingers: [0, 3, 1, 2, 0, 0] },
  "E|m7": { frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0] },
  "E|m7M": { frets: [0, 2, 1, 0, 0, 0], fingers: [0, 2, 1, 0, 0, 0] },
  "E|9": { frets: [0, 2, 2, 1, 0, 2], fingers: [0, 2, 3, 1, 0, 4] },
  "G|M": { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
  "G|7": { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  "G|7M": { frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, 0, 0, 0, 1] },
  "G|9": { frets: [3, 0, 0, 0, 0, 1], fingers: [2, 0, 0, 0, 0, 1] },
  "A|M": { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  "A|m": { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  "A|7": { frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 1, 0, 2, 0] },
  "A|7M": { frets: [-1, 0, 2, 1, 2, 0], fingers: [0, 0, 2, 1, 3, 0] },
  "A|m7": { frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0] },
  "A|9": { frets: [-1, 0, 2, 4, 2, 0], fingers: [0, 0, 1, 3, 2, 0] },
  "B|7": { frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] },
  "B|m7": { frets: [-1, 2, 0, 2, 0, 2], fingers: [0, 2, 0, 3, 0, 4] },
  "F|7M": { frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0] },
  "F|m7": { frets: [1, 3, 1, 1, 1, 1], fingers: [1, 3, 1, 1, 1, 1], barre: 1 },
};

export function voicingPitchClasses(frets) {
  const pcs = [];
  frets.forEach((fret, i) => {
    if (fret >= 0) pcs.push((GUITAR_STRINGS[i].midi + fret) % 12);
  });
  return pcs;
}

// Uma digitação é exata se: toda nota tocada pertence ao acorde e
// todas as notas do acorde aparecem pelo menos uma vez.
export function isExactVoicing(frets, rootName, quality) {
  const wanted = new Set(chordPitchClasses(rootName, quality));
  const played = voicingPitchClasses(frets);
  if (played.length === 0) return false;
  if (!played.every((pc) => wanted.has(pc))) return false;
  const present = new Set(played);
  return [...wanted].every((pc) => present.has(pc));
}

function frettedSpan(frets) {
  const fretted = frets.filter((f) => f > 0);
  if (fretted.length === 0) return 0;
  return Math.max(...fretted) - Math.min(...fretted);
}

// Estimativa de dedos necessários: cordas na casa mais baixa podem ser
// pestana (1 dedo); as demais contam 1 dedo cada. Precisa caber em 4.
function fingersNeeded(frets) {
  const fretted = frets.filter((f) => f > 0);
  if (fretted.length === 0) return 0;
  const lowest = Math.min(...fretted);
  const atLowest = fretted.filter((f) => f === lowest).length;
  const others = fretted.length - atLowest;
  return (atLowest >= 2 ? 1 : atLowest) + others;
}

function scoreVoicing(frets, rootPc) {
  const sounding = frets.filter((f) => f >= 0);
  const fretted = frets.filter((f) => f > 0);
  const lowestFret = fretted.length ? Math.min(...fretted) : 0;
  const firstSounding = frets.findIndex((f) => f >= 0);
  const bassPc =
    (GUITAR_STRINGS[firstSounding].midi + frets[firstSounding]) % 12;
  // Cordas abafadas no meio (entre cordas que soam) atrapalham a palhetada.
  const lastSounding = 5 - [...frets].reverse().findIndex((f) => f >= 0);
  let mutedInside = 0;
  for (let i = firstSounding; i <= lastSounding; i += 1) {
    if (frets[i] < 0) mutedInside += 1;
  }
  // Corda solta no meio de uma digitação com pestana é difícil de manter
  // soando (o dedo da pestana tende a abafá-la).
  let openInside = 0;
  for (let i = firstSounding; i < lastSounding; i += 1) {
    if (frets[i] === 0 && lowestFret > 0) openInside += 1;
  }
  let score = 0;
  score += lowestFret * 10; // prefere posição baixa no braço
  score += frettedSpan(frets) * 4; // prefere digitação compacta
  score += mutedInside * 12;
  score += openInside * 6;
  score -= sounding.length * 3; // prefere mais cordas soando
  score -= frets.filter((f) => f === 0).length * 2; // cordas soltas ajudam
  if (bassPc !== rootPc) score += 35; // baixo na tônica
  score += fingersNeeded(frets) * 2;
  return score;
}

const MAX_FRET = 15;

// Busca a melhor digitação tocável e exata para o acorde.
// Restrições: só notas do acorde, todas presentes, span de casas ≤ 3
// (janela de 4 casas), no máximo 4 dedos, pelo menos 4 cordas soando
// (3 se o acorde tiver só 3 notas e não houver opção com 4).
export function searchVoicing(rootName, quality) {
  const rootPc = rootPitchClass(rootName);
  const wanted = new Set(chordPitchClasses(rootName, quality));

  const optionsPerString = GUITAR_STRINGS.map((string) => {
    const options = [-1];
    for (let fret = 0; fret <= MAX_FRET; fret += 1) {
      if (wanted.has((string.midi + fret) % 12)) options.push(fret);
    }
    return options;
  });

  let best = null;
  let bestScore = Infinity;
  const current = new Array(6).fill(-1);

  const visit = (stringIndex) => {
    if (stringIndex === 6) {
      const sounding = current.filter((f) => f >= 0).length;
      if (sounding < 4) return;
      if (frettedSpan(current) > 3) return;
      if (fingersNeeded(current) > 4) return;
      if (!isExactVoicing(current, rootName, quality)) return;
      const score = scoreVoicing(current, rootPc);
      if (score < bestScore) {
        bestScore = score;
        best = [...current];
      }
      return;
    }
    // Poda: mesmo tocando todas as cordas restantes, precisa dar 4 soando.
    const soundingSoFar = current
      .slice(0, stringIndex)
      .filter((f) => f >= 0).length;
    if (soundingSoFar + (6 - stringIndex) < 4) return;
    for (const fret of optionsPerString[stringIndex]) {
      current[stringIndex] = fret;
      visit(stringIndex + 1);
    }
    current[stringIndex] = -1;
  };
  visit(0);
  return best;
}

// Digitação final para exibição: dicionário (se exato) ou algoritmo.
// Retorna null se não houver voicing exato tocável — a UI mostra isso
// honestamente em vez de um diagrama errado.
export function guitarVoicing(rootName, quality) {
  const known = OPEN_VOICINGS[`${rootName}|${quality}`];
  if (known && isExactVoicing(known.frets, rootName, quality)) {
    return {
      frets: known.frets,
      fingers: known.fingers,
      barre: known.barre || null,
      source: "dicionario",
    };
  }
  const frets = searchVoicing(rootName, quality);
  if (!frets) return null;
  // Pestana provável: 3+ cordas na casa mais baixa, sem corda solta ou
  // abafada entre elas (senão a linha da pestana mentiria no diagrama).
  const fretted = frets.filter((f) => f > 0);
  const lowest = fretted.length ? Math.min(...fretted) : 0;
  const barreIndexes = frets
    .map((f, i) => (f === lowest && lowest > 0 ? i : -1))
    .filter((i) => i >= 0);
  let barre = null;
  if (barreIndexes.length >= 3) {
    const from = Math.min(...barreIndexes);
    const to = Math.max(...barreIndexes);
    const clean = frets
      .slice(from, to + 1)
      .every((f) => f >= lowest);
    if (clean) barre = lowest;
  }
  return {
    frets,
    fingers: null, // dedos só quando conhecidos (dicionário)
    barre,
    source: "algoritmo",
  };
}

export function fingeringText(frets) {
  return frets.map((f) => (f < 0 ? "x" : String(f))).join("");
}

export function voicingMidis(frets) {
  const midis = [];
  frets.forEach((fret, i) => {
    if (fret >= 0) midis.push(GUITAR_STRINGS[i].midi + fret);
  });
  return midis;
}
