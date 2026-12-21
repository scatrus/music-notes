import React from "react";
import {
  CHORD_QUALITIES,
  GUITAR_STRINGS,
  NOTE_NAMES,
  chordMidisRootPosition,
  chordName,
  fingeringText,
  guitarVoicing,
  voicingMidis,
} from "../utils/chords";
import { playNotes, stopAll } from "../utils/sound";

// Diagrama do acorde conforme o instrumento escolhido:
// - violão: braço do violão (SVG) com a digitação exata de chords.js
// - teclado: teclado (SVG) com as teclas do acorde em posição fundamental

const HIGHLIGHT = "#ff6f01";
const ROOT_HIGHLIGHT = "#0191ff";

function GuitarDiagram({ root, quality }) {
  const voicing = guitarVoicing(root, quality);
  const name = chordName(root, quality);
  if (!voicing) {
    return (
      <p className="chord-diagram-empty">
        Não encontrei uma digitação tocável com exatamente as notas de {name}{" "}
        no violão — prefiro não mostrar um diagrama errado.
      </p>
    );
  }
  const { frets, fingers, barre } = voicing;
  const fretted = frets.filter((f) => f > 0);
  const maxFret = fretted.length ? Math.max(...fretted) : 0;
  const minFret = fretted.length ? Math.min(...fretted) : 1;
  const startFret = minFret > 1 ? minFret : 1;
  const rows = Math.max(4, maxFret - startFret + 1);

  const width = 264;
  const left = 36;
  const stringGap = 38;
  const top = 44;
  const rowGap = 44;
  const height = top + rows * rowGap + 34;
  const x = (i) => left + i * stringGap;
  const y = (row) => top + row * rowGap;

  const barreIndexes = barre
    ? frets.map((f, i) => (f === barre ? i : -1)).filter((i) => i >= 0)
    : [];

  return (
    <svg
      className="chord-diagram-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Diagrama de violão do acorde ${name}, digitação ${fingeringText(frets)}`}
    >
      {/* X / O acima das cordas */}
      {frets.map((fret, i) => (
        <text
          key={`mark-${i}`}
          x={x(i)}
          y={26}
          textAnchor="middle"
          className="diagram-mark"
        >
          {fret < 0 ? "✕" : fret === 0 ? "○" : ""}
        </text>
      ))}
      {/* pestana superior (nut) ou indicação da casa inicial */}
      {startFret === 1 ? (
        <rect x={x(0) - 3} y={top - 6} width={stringGap * 5 + 6} height={7} fill="#302f2f" />
      ) : (
        <text x={x(0) - 10} y={y(0) + rowGap / 2 + 5} textAnchor="end" className="diagram-fret-label">
          {startFret}ª
        </text>
      )}
      {/* casas */}
      {Array.from({ length: rows + 1 }, (_, row) => (
        <line
          key={`fret-${row}`}
          x1={x(0)}
          x2={x(5)}
          y1={y(row)}
          y2={y(row)}
          stroke="#888"
          strokeWidth={row === 0 && startFret === 1 ? 0 : 2}
        />
      ))}
      {/* cordas */}
      {GUITAR_STRINGS.map((string, i) => (
        <line
          key={`string-${i}`}
          x1={x(i)}
          x2={x(i)}
          y1={top}
          y2={y(rows)}
          stroke="#555"
          strokeWidth={3.4 - i * 0.4}
        />
      ))}
      {/* pestana */}
      {barre && barreIndexes.length >= 2 && (
        <rect
          x={x(Math.min(...barreIndexes)) - 13}
          y={y(barre - startFret) + rowGap / 2 - 11}
          width={stringGap * (Math.max(...barreIndexes) - Math.min(...barreIndexes)) + 26}
          height={22}
          rx={11}
          fill={HIGHLIGHT}
          opacity={0.85}
        />
      )}
      {/* dedos */}
      {frets.map((fret, i) => {
        if (fret <= 0) return null;
        const cy = y(fret - startFret) + rowGap / 2;
        const isRoot =
          (GUITAR_STRINGS[i].midi + fret) % 12 ===
          NOTE_NAMES.indexOf(root);
        return (
          <g key={`dot-${i}`}>
            <circle
              cx={x(i)}
              cy={cy}
              r={13}
              fill={isRoot ? ROOT_HIGHLIGHT : HIGHLIGHT}
            />
            {fingers && fingers[i] > 0 && (
              <text x={x(i)} y={cy + 5} textAnchor="middle" className="diagram-finger">
                {fingers[i]}
              </text>
            )}
          </g>
        );
      })}
      {/* nomes das cordas */}
      {GUITAR_STRINGS.map((string, i) => (
        <text
          key={`name-${i}`}
          x={x(i)}
          y={y(rows) + 24}
          textAnchor="middle"
          className="diagram-string-name"
        >
          {string.name}
        </text>
      ))}
    </svg>
  );
}

const KEYBOARD_LOW = 48; // C3
const KEYBOARD_HIGH = 74; // D5 — cobre tônica + 9ª em qualquer tonalidade
const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

function KeyboardDiagram({ root, quality }) {
  const name = chordName(root, quality);
  const highlighted = chordMidisRootPosition(root, quality);
  const rootMidi = highlighted[0];
  const degrees = CHORD_QUALITIES[quality].degrees;

  const whites = [];
  for (let midi = KEYBOARD_LOW; midi <= KEYBOARD_HIGH; midi += 1) {
    if (!BLACK_PCS.has(midi % 12)) whites.push(midi);
  }
  const whiteWidth = 40;
  const width = whites.length * whiteWidth;
  const height = 190;
  const whiteX = (midi) => whites.indexOf(midi) * whiteWidth;
  // Posição x de uma tecla preta: fronteira entre as brancas vizinhas.
  const blackX = (midi) => whiteX(midi - 1) + whiteWidth - 13;

  const labelFor = (midi) => {
    const index = highlighted.indexOf(midi);
    if (index === -1) return null;
    return { note: NOTE_NAMES[midi % 12], degree: degrees[index] };
  };

  return (
    <svg
      className="chord-diagram-svg chord-diagram-keyboard"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Teclado com as notas do acorde ${name} destacadas`}
    >
      {whites.map((midi) => {
        const label = labelFor(midi);
        return (
          <g key={`white-${midi}`}>
            <rect
              x={whiteX(midi)}
              y={0}
              width={whiteWidth}
              height={height}
              fill={
                label
                  ? midi === rootMidi
                    ? ROOT_HIGHLIGHT
                    : HIGHLIGHT
                  : "#ffffff"
              }
              stroke="#999"
              strokeWidth={1.5}
            />
            {label && (
              <>
                <text
                  x={whiteX(midi) + whiteWidth / 2}
                  y={height - 34}
                  textAnchor="middle"
                  className="diagram-key-note"
                >
                  {label.note}
                </text>
                <text
                  x={whiteX(midi) + whiteWidth / 2}
                  y={height - 14}
                  textAnchor="middle"
                  className="diagram-key-degree"
                >
                  {label.degree}
                </text>
              </>
            )}
          </g>
        );
      })}
      {Array.from(
        { length: KEYBOARD_HIGH - KEYBOARD_LOW + 1 },
        (_, i) => KEYBOARD_LOW + i
      )
        .filter((midi) => BLACK_PCS.has(midi % 12))
        .map((midi) => {
          const label = labelFor(midi);
          return (
            <g key={`black-${midi}`}>
              <rect
                x={blackX(midi)}
                y={0}
                width={26}
                height={118}
                fill={
                  label
                    ? midi === rootMidi
                      ? ROOT_HIGHLIGHT
                      : HIGHLIGHT
                    : "#222222"
                }
                stroke="#000"
                strokeWidth={1}
              />
              {label && (
                <>
                  <text
                    x={blackX(midi) + 13}
                    y={92}
                    textAnchor="middle"
                    className="diagram-key-note diagram-key-note-black"
                  >
                    {label.note}
                  </text>
                  <text
                    x={blackX(midi) + 13}
                    y={110}
                    textAnchor="middle"
                    className="diagram-key-degree diagram-key-degree-black"
                  >
                    {label.degree}
                  </text>
                </>
              )}
            </g>
          );
        })}
    </svg>
  );
}

const ChordDiagram = ({ root, quality, instrument }) => {
  const name = chordName(root, quality);
  const voicing = instrument === "violao" ? guitarVoicing(root, quality) : null;

  const handlePlay = async () => {
    stopAll();
    let ok;
    if (instrument === "violao" && voicing) {
      // Strum da 6ª para a 1ª corda, como palhetar o acorde do diagrama.
      ok = await playNotes(voicingMidis(voicing.frets), "violao", 0.07);
    } else {
      ok = await playNotes(
        chordMidisRootPosition(root, quality),
        instrument,
        0.04
      );
    }
    if (!ok) {
      window.dispatchEvent(new CustomEvent("music-notes-sound-error"));
    }
  };

  return (
    <section className="chord-diagram" aria-label={`Diagrama do acorde ${name}`}>
      <h2 className="section-title">
        {name}{" "}
        <span className="chord-diagram-instrument">
          no {instrument === "violao" ? "violão" : "teclado"}
        </span>
      </h2>
      {instrument === "violao" ? (
        <GuitarDiagram root={root} quality={quality} />
      ) : (
        <KeyboardDiagram root={root} quality={quality} />
      )}
      {instrument === "violao" && voicing && (
        <p className="chord-diagram-caption">
          Digitação <strong>{fingeringText(voicing.frets)}</strong>
          {voicing.barre ? ` · pestana na ${voicing.barre}ª casa` : ""} ·
          ponto azul = tônica
        </p>
      )}
      {instrument === "teclado" && (
        <p className="chord-diagram-caption">
          Posição fundamental · tecla azul = tônica
        </p>
      )}
      <button type="button" className="chord-play" onClick={handlePlay}>
        ▶ Tocar acorde
      </button>
    </section>
  );
};

export default ChordDiagram;
