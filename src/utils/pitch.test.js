import { autoCorrelate, frequencyToNote, median } from "./pitch";

describe("frequencyToNote", () => {
  it("reconhece o Lá 440 como A4 afinado", () => {
    const result = frequencyToNote(440);
    expect(result.note).toBe("A");
    expect(result.octave).toBe(4);
    expect(result.cents).toBe(0);
  });

  it("reconhece as cordas soltas do violão (afinação E)", () => {
    const strings = [
      [82.41, "E", 2],
      [110.0, "A", 2],
      [146.83, "D", 3],
      [196.0, "G", 3],
      [246.94, "B", 3],
      [329.63, "E", 4],
    ];
    strings.forEach(([frequency, note, octave]) => {
      const result = frequencyToNote(frequency);
      expect(result.note).toBe(note);
      expect(result.octave).toBe(octave);
      expect(Math.abs(result.cents)).toBeLessThanOrEqual(1);
    });
  });

  it("marca bemol abaixo e sustenido acima da nota", () => {
    // ~25 cents abaixo/acima do A4
    expect(frequencyToNote(440 * Math.pow(2, -25 / 1200)).cents).toBe(-25);
    expect(frequencyToNote(440 * Math.pow(2, 25 / 1200)).cents).toBe(25);
  });

  it("retorna null para frequência inválida", () => {
    expect(frequencyToNote(0)).toBeNull();
    expect(frequencyToNote(-10)).toBeNull();
    expect(frequencyToNote(null)).toBeNull();
  });
});

describe("autoCorrelate", () => {
  const sampleRate = 48000;

  function sineBuffer(frequency, size = 4096, amplitude = 0.5) {
    const buffer = new Float32Array(size);
    for (let i = 0; i < size; i++) {
      buffer[i] =
        amplitude * Math.sin((2 * Math.PI * frequency * i) / sampleRate);
    }
    return buffer;
  }

  it("detecta uma senoide de 440 Hz", () => {
    const detected = autoCorrelate(sineBuffer(440), sampleRate);
    expect(detected).toBeGreaterThan(435);
    expect(detected).toBeLessThan(445);
  });

  it("detecta o Mi grave do violão (82,41 Hz)", () => {
    const detected = autoCorrelate(sineBuffer(82.41), sampleRate);
    expect(detected).toBeGreaterThan(80);
    expect(detected).toBeLessThan(85);
  });

  it("ignora silêncio", () => {
    expect(autoCorrelate(new Float32Array(4096), sampleRate)).toBe(-1);
  });
});

describe("median", () => {
  it("calcula a mediana e ignora valores extremos", () => {
    expect(median([440, 441, 880, 439])).toBe(440.5);
    expect(median([])).toBeNull();
  });
});
