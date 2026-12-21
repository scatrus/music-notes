import {
  CHORD_QUALITIES,
  GUITAR_STRINGS,
  NOTE_NAMES,
  QUALITY_KEYS,
  chordMidisRootPosition,
  chordName,
  chordPitchClasses,
  fingeringText,
  guitarVoicing,
  isExactVoicing,
  rootPitchClass,
  voicingMidis,
  voicingPitchClasses,
} from "./chords";

const ALL_CHORDS = [];
NOTE_NAMES.forEach((root) => {
  QUALITY_KEYS.forEach((quality) => ALL_CHORDS.push([root, quality]));
});

describe("definições de acordes", () => {
  test("são 12 tônicas × 11 qualidades = 132 combinações", () => {
    expect(NOTE_NAMES).toHaveLength(12);
    expect(QUALITY_KEYS).toHaveLength(11);
    expect(ALL_CHORDS).toHaveLength(132);
  });

  test("intervalos batem com o que a aba ACORDES já mostrava", () => {
    expect(CHORD_QUALITIES.M.intervals).toEqual([0, 4, 7]);
    expect(CHORD_QUALITIES["+"].intervals).toEqual([0, 4, 8]);
    expect(CHORD_QUALITIES.m.intervals).toEqual([0, 3, 7]);
    expect(CHORD_QUALITIES["7M"].intervals).toEqual([0, 4, 7, 11]);
    expect(CHORD_QUALITIES["7"].intervals).toEqual([0, 4, 7, 10]);
    expect(CHORD_QUALITIES.m7.intervals).toEqual([0, 3, 7, 10]);
    expect(CHORD_QUALITIES.m7M.intervals).toEqual([0, 3, 7, 11]);
    expect(CHORD_QUALITIES["9"].intervals).toEqual([0, 4, 7, 14]);
    expect(CHORD_QUALITIES.m9.intervals).toEqual([0, 3, 7, 14]);
    expect(CHORD_QUALITIES["°"].intervals).toEqual([0, 3, 6, 9]);
    expect(CHORD_QUALITIES["m7(b5)"].intervals).toEqual([0, 3, 6, 10]);
  });
});

describe("digitação de violão — exatidão nas 132 combinações", () => {
  test.each(ALL_CHORDS)(
    "%s %s: diagrama contém exatamente as notas do acorde",
    (root, quality) => {
      const voicing = guitarVoicing(root, quality);
      expect(voicing).not.toBeNull();
      const wanted = new Set(chordPitchClasses(root, quality));
      const played = voicingPitchClasses(voicing.frets);
      // Nenhuma nota estranha ao acorde.
      played.forEach((pc) => expect(wanted.has(pc)).toBe(true));
      // Todas as notas do acorde presentes.
      wanted.forEach((pc) => expect(played).toContain(pc));
      expect(isExactVoicing(voicing.frets, root, quality)).toBe(true);
    }
  );

  test.each(ALL_CHORDS)(
    "%s %s: digitação é tocável (span, cordas, casas)",
    (root, quality) => {
      const { frets } = guitarVoicing(root, quality);
      expect(frets).toHaveLength(6);
      const sounding = frets.filter((f) => f >= 0);
      expect(sounding.length).toBeGreaterThanOrEqual(4);
      const fretted = frets.filter((f) => f > 0);
      if (fretted.length > 0) {
        // Janela de no máximo 4 casas.
        expect(Math.max(...fretted) - Math.min(...fretted)).toBeLessThanOrEqual(3);
        expect(Math.max(...fretted)).toBeLessThanOrEqual(15);
      }
      // Notas MIDI do diagrama conferem com corda + casa.
      voicingMidis(frets).forEach((midi) => {
        expect(chordPitchClasses(root, quality)).toContain(midi % 12);
      });
    }
  );

  test("digitações abertas conhecidas são as clássicas", () => {
    expect(fingeringText(guitarVoicing("C", "M").frets)).toBe("x32010");
    expect(fingeringText(guitarVoicing("G", "M").frets)).toBe("320003");
    expect(fingeringText(guitarVoicing("D", "M").frets)).toBe("xx0232");
    expect(fingeringText(guitarVoicing("A", "m").frets)).toBe("x02210");
    expect(fingeringText(guitarVoicing("E", "m").frets)).toBe("022000");
    expect(guitarVoicing("C", "M").source).toBe("dicionario");
    expect(guitarVoicing("C", "M").fingers).toEqual([0, 3, 2, 0, 1, 0]);
  });

  test("baixo fica na tônica em praticamente todas (≥130/132)", () => {
    let rootBass = 0;
    ALL_CHORDS.forEach(([root, quality]) => {
      const { frets } = guitarVoicing(root, quality);
      const first = frets.findIndex((f) => f >= 0);
      const bassPc = (GUITAR_STRINGS[first].midi + frets[first]) % 12;
      if (bassPc === rootPitchClass(root)) rootBass += 1;
    });
    expect(rootBass).toBeGreaterThanOrEqual(130);
  });

  test("cobertura: dicionário + algoritmo cobrem as 132", () => {
    const sources = { dicionario: 0, algoritmo: 0 };
    ALL_CHORDS.forEach(([root, quality]) => {
      sources[guitarVoicing(root, quality).source] += 1;
    });
    expect(sources.dicionario + sources.algoritmo).toBe(132);
    expect(sources.dicionario).toBeGreaterThanOrEqual(25);
  });
});

describe("teclado — notas destacadas nas 132 combinações", () => {
  test.each(ALL_CHORDS)(
    "%s %s: teclas destacadas são exatamente as notas do acorde",
    (root, quality) => {
      const midis = chordMidisRootPosition(root, quality);
      const wanted = chordPitchClasses(root, quality);
      // Mesmas classes de altura, na ordem dos graus, sem repetição.
      expect(midis.map((m) => m % 12)).toEqual(wanted);
      expect(new Set(midis).size).toBe(midis.length);
      // Posição fundamental: tônica é a nota mais grave.
      expect(midis[0] % 12).toBe(rootPitchClass(root));
      expect(Math.min(...midis)).toBe(midis[0]);
      // Cabem no teclado desenhado (C3=48 até D5=74).
      midis.forEach((midi) => {
        expect(midi).toBeGreaterThanOrEqual(48);
        expect(midi).toBeLessThanOrEqual(74);
      });
    }
  );

  test("exemplos conhecidos", () => {
    expect(chordMidisRootPosition("C", "M")).toEqual([48, 52, 55]);
    expect(chordMidisRootPosition("A", "m7")).toEqual([57, 60, 64, 67]);
    expect(chordName("F#", "m7(b5)")).toBe("F#m7(b5)");
    expect(chordName("C", "M")).toBe("C");
  });
});
