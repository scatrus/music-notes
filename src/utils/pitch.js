// Detecção de pitch por autocorrelação + conversão frequência -> nota/cents.
// Funções puras, sem dependências, para poderem ser testadas isoladamente.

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

// Faixa útil para o afinador (violão vai de ~73 Hz no D grave a ~660 Hz,
// mas deixamos margem para outros instrumentos/vozes).
export const MIN_FREQUENCY = 50;
export const MAX_FREQUENCY = 1200;

// Abaixo deste RMS consideramos silêncio/ruído de fundo e ignoramos a leitura.
export const RMS_THRESHOLD = 0.01;

/**
 * Estima a frequência fundamental de um buffer de amostras (Float32Array
 * com valores entre -1 e 1) usando autocorrelação.
 * Retorna a frequência em Hz ou -1 quando não há sinal confiável.
 */
export function autoCorrelate(buffer, sampleRate) {
  const size = buffer.length;

  // Volume (RMS): ignora silêncio e ruído muito baixo.
  let sumSquares = 0;
  for (let i = 0; i < size; i++) {
    sumSquares += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSquares / size);
  if (rms < RMS_THRESHOLD) {
    return -1;
  }

  // Recorta as bordas abaixo do limiar para reduzir ruído no início/fim.
  const threshold = 0.2;
  let r1 = 0;
  let r2 = size - 1;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buffer[i]) < threshold) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buffer[size - i]) < threshold) {
      r2 = size - i;
      break;
    }
  }
  const trimmed = buffer.slice(r1, r2);
  const trimmedSize = trimmed.length;
  if (trimmedSize < 2) {
    return -1;
  }

  // Autocorrelação para todos os deslocamentos possíveis.
  const correlations = new Array(trimmedSize).fill(0);
  for (let offset = 0; offset < trimmedSize; offset++) {
    let correlation = 0;
    for (let i = 0; i < trimmedSize - offset; i++) {
      correlation += trimmed[i] * trimmed[i + offset];
    }
    correlations[offset] = correlation;
  }

  // Pula a descida inicial e procura o maior pico depois dela: esse
  // deslocamento corresponde ao período da nota.
  let d = 0;
  while (d < trimmedSize - 1 && correlations[d] > correlations[d + 1]) {
    d++;
  }
  let maxValue = -1;
  let maxOffset = -1;
  for (let i = d; i < trimmedSize; i++) {
    if (correlations[i] > maxValue) {
      maxValue = correlations[i];
      maxOffset = i;
    }
  }
  if (maxOffset <= 0) {
    return -1;
  }

  // Interpolação parabólica em torno do pico para refinar o período
  // (sem isso a leitura "pula" de cent em cent).
  let period = maxOffset;
  if (maxOffset > 0 && maxOffset < trimmedSize - 1) {
    const x1 = correlations[maxOffset - 1];
    const x2 = correlations[maxOffset];
    const x3 = correlations[maxOffset + 1];
    const a = (x1 + x3 - 2 * x2) / 2;
    const b = (x3 - x1) / 2;
    if (a !== 0) {
      period = maxOffset - b / (2 * a);
    }
  }
  if (period <= 0) {
    return -1;
  }

  const frequency = sampleRate / period;
  if (frequency < MIN_FREQUENCY || frequency > MAX_FREQUENCY) {
    return -1;
  }
  return frequency;
}

/**
 * Converte uma frequência na nota temperada mais próxima (A4 = 440 Hz).
 * Retorna { note, octave, midi, targetFrequency, cents } ou null.
 * cents negativo = bemol (abaixo), positivo = sustenido (acima).
 */
export function frequencyToNote(frequency) {
  if (!frequency || frequency <= 0 || !isFinite(frequency)) {
    return null;
  }
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const midi = Math.round(midiFloat);
  const targetFrequency = 440 * Math.pow(2, (midi - 69) / 12);
  const cents = Math.round(1200 * Math.log2(frequency / targetFrequency));
  return {
    note: NOTE_NAMES[((midi % 12) + 12) % 12],
    octave: Math.floor(midi / 12) - 1,
    midi,
    targetFrequency,
    cents,
  };
}

/** Mediana simples, usada para suavizar as leituras do microfone. */
export function median(values) {
  if (!values || values.length === 0) {
    return null;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}
