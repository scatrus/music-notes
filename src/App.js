import React, { useState } from "react";
import "./App.css";
import Tone from "./components/Tone";
import Note from "./data/notes";
import Selected from "./components/Selected";
import Chord from "./components/Chord";
import Tuner from "./components/Tuner";
import Scale from "./components/Scale";
import ResultChord from "./components/ResultChord";
import ResultScale from "./components/ResultScale";
import ResultTuner from "./components/ResultTuner";
import OnlineTuner from "./components/OnlineTuner";

function App() {
  const [note, setNote] = useState("C");
  const [selectedNote, setSelectedNote] = useState("");
  const [scale, setScale] = useState("JÔNICO");
  const [chord, setChord] = useState("M");
  const [tuner, setTuner] = useState("E");
  const [option, setOption] = useState("AFINADOR");

  var sub = Note.slice(0, 12);

  const tabClass = (name, base) =>
    option === name ? `${base} active` : base;

  return (
    <div className="App">
      <header>
        <nav className="option" aria-label="Ferramentas">
          <button
            type="button"
            className={tabClass("AFINADOR", "tuner-tab")}
            aria-pressed={option === "AFINADOR"}
            onClick={() => setOption("AFINADOR")}
          >
            AFINADOR
          </button>
          <button
            type="button"
            className={tabClass("ESCALAS", "scale")}
            aria-pressed={option === "ESCALAS"}
            onClick={() => {
              setOption("ESCALAS");
              setNote("C");
              setScale("JÔNICO");
              setSelectedNote("C JÔNICO");
            }}
          >
            ESCALAS
          </button>
          <button
            type="button"
            className={tabClass("ACORDES", "chord")}
            aria-pressed={option === "ACORDES"}
            onClick={() => {
              setOption("ACORDES");
              setNote("C");
              setChord("M");
              setSelectedNote("C");
            }}
          >
            ACORDES
          </button>
        </nav>
      </header>
      <hr />

      {option === "ESCALAS" && (
        <>
          <div className="tones">
            {sub.map((v) => (
              <Tone
                key={v.note}
                note={v.note}
                setNote={setNote}
                setSelectedNote={setSelectedNote}
                setScale={setScale}
                setChord={setChord}
              />
            ))}
          </div>
          <hr />

          <Scale
            key={note}
            setScale={setScale}
            setSelectedNote={setSelectedNote}
            note={note}
          />

          <hr />
          <Selected note={selectedNote} Tonica={note} Scale={scale} />
          <ResultScale Tonica={note} Scale={scale} />
        </>
      )}

      {option === "ACORDES" && (
        <>
          <div className="tones">
            {sub.map((v) => (
              <Tone
                key={v.note}
                note={v.note}
                setNote={setNote}
                setSelectedNote={setSelectedNote}
                setChord={setChord}
                setScale={setScale}
              />
            ))}
          </div>
          <hr />

          <Chord
            setChord={setChord}
            setSelectedNote={setSelectedNote}
            note={note}
          />
          <hr />
          <Selected Tonica={note} note={selectedNote} chord={chord} />
          <ResultChord Tonica={note} chord={chord} />
        </>
      )}

      {option === "AFINADOR" && (
        <>
          <OnlineTuner />
          <hr />
          <h2 className="section-title">Notas de referência</h2>
          <Tuner setTuner={setTuner} tuner={tuner} />
          <Selected Tonica={note} note={selectedNote} tuner={tuner} />
          <ResultTuner tuner={tuner} note={sub} />
        </>
      )}
      <hr />
      <footer className="app-footer">Version 2.1</footer>
    </div>
  );
}

export default App;
