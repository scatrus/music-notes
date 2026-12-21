import React from "react";

const tuner = (props) => (
  <div className="tuner">
    {["E", "D"].map((value) => (
      <button
        key={value}
        type="button"
        className={props.tuner === value ? "active" : ""}
        aria-pressed={props.tuner === value}
        onClick={(e) => props.setTuner(e.target.value)}
        value={value}
      >
        Violão - {value}
      </button>
    ))}
  </div>
);
export default tuner;
