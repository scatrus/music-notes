import React from "react";

// Seletor de timbre das abas ESCALAS e ACORDES (o afinador é só violão).
const InstrumentSelector = ({ instrument, setInstrument }) => (
  <div className="instrument-selector" role="group" aria-label="Timbre do instrumento">
    <span className="instrument-selector-label">Timbre:</span>
    <button
      type="button"
      className={instrument === "violao" ? "active" : ""}
      aria-pressed={instrument === "violao"}
      onClick={() => setInstrument("violao")}
    >
      🎸 Violão
    </button>
    <button
      type="button"
      className={instrument === "teclado" ? "active" : ""}
      aria-pressed={instrument === "teclado"}
      onClick={() => setInstrument("teclado")}
    >
      🎹 Teclado
    </button>
  </div>
);

export default InstrumentSelector;
