import React from "react";
import { playNote, stopAll } from "../utils/sound";

// Botão de nota: toca no timbre escolhido (padrão violão, que é o que
// o afinador usa sempre). idNote + octave*12 é o número MIDI da nota.
const Button = (props) => {
  const instrument = props.instrument || "violao";
  const handleClick = async () => {
    stopAll();
    const ok = await playNote(props.idNote + props.octave * 12, instrument);
    if (!ok) {
      window.dispatchEvent(new CustomEvent("music-notes-sound-error"));
    }
  };
  return (
    <button type="button" onClick={handleClick}>
      {props.Note}
    </button>
  );
};

export default Button;
