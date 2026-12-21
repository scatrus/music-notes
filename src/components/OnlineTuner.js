import React, { useCallback, useEffect, useRef, useState } from "react";
import { autoCorrelate, frequencyToNote, median } from "../utils/pitch";

// Afinador por microfone: getUserMedia + Web Audio API + autocorrelação.
// O áudio é analisado localmente no navegador; nada é gravado nem enviado.

const HISTORY_SIZE = 7; // leituras usadas na mediana (suavização)
const SILENCE_TIMEOUT_MS = 1200; // tempo sem sinal até limpar a leitura
const IN_TUNE_CENTS = 5; // tolerância para considerar "afinado"

function errorMessage(error) {
  if (!error) return "Não foi possível acessar o microfone.";
  if (error.name === "NotAllowedError" || error.name === "SecurityError") {
    return "Permissão do microfone negada. Libere o microfone nas configurações do navegador e tente de novo.";
  }
  if (error.name === "NotFoundError" || error.name === "OverconstrainedError") {
    return "Nenhum microfone encontrado neste aparelho.";
  }
  if (error.name === "NotReadableError") {
    return "O microfone está em uso por outro aplicativo.";
  }
  return "Não foi possível acessar o microfone.";
}

const OnlineTuner = () => {
  const [status, setStatus] = useState("idle"); // idle | starting | listening | error
  const [reading, setReading] = useState(null); // { note, octave, frequency, cents }
  const [error, setError] = useState("");

  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);
  const historyRef = useRef([]);
  const lastSignalRef = useRef(0);
  const readingRef = useRef(null);

  const stop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    historyRef.current = [];
    readingRef.current = null;
    setReading(null);
    setStatus("idle");
  }, []);

  // Garante que o microfone é desligado ao sair da aba/desmontar.
  useEffect(() => stop, [stop]);

  const analyse = useCallback(() => {
    const analyser = analyserRef.current;
    const audioContext = audioContextRef.current;
    if (!analyser || !audioContext) return;

    const buffer = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buffer);
    const frequency = autoCorrelate(buffer, audioContext.sampleRate);

    if (frequency > 0) {
      lastSignalRef.current = Date.now();
      const history = historyRef.current;
      history.push(frequency);
      if (history.length > HISTORY_SIZE) history.shift();

      const smoothed = median(history);
      const note = frequencyToNote(smoothed);
      if (note) {
        const next = {
          note: note.note,
          octave: note.octave,
          frequency: smoothed,
          cents: note.cents,
        };
        const previous = readingRef.current;
        // Só atualiza a tela quando muda algo visível, para não tremer.
        if (
          !previous ||
          previous.note !== next.note ||
          previous.octave !== next.octave ||
          Math.abs(previous.cents - next.cents) >= 1
        ) {
          readingRef.current = next;
          setReading(next);
        }
      }
    } else if (
      readingRef.current &&
      Date.now() - lastSignalRef.current > SILENCE_TIMEOUT_MS
    ) {
      historyRef.current = [];
      readingRef.current = null;
      setReading(null);
    }

    rafRef.current = requestAnimationFrame(analyse);
  }, []);

  const start = useCallback(async () => {
    setError("");

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;
    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      !AudioContextClass
    ) {
      setStatus("error");
      setError(
        "Este navegador não suporta o afinador por microfone. Tente um navegador atualizado, em uma página HTTPS (ou localhost)."
      );
      return;
    }

    setStatus("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const audioContext = new AudioContextClass();
      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);

      streamRef.current = stream;
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      historyRef.current = [];
      lastSignalRef.current = Date.now();
      setStatus("listening");
      rafRef.current = requestAnimationFrame(analyse);
    } catch (err) {
      stop();
      setStatus("error");
      setError(errorMessage(err));
    }
  }, [analyse, stop]);

  const listening = status === "listening" || status === "starting";
  const inTune = reading && Math.abs(reading.cents) <= IN_TUNE_CENTS;
  // Posição da agulha no medidor: -50 cents = 0%, 0 = 50%, +50 = 100%.
  const needlePosition = reading
    ? Math.min(100, Math.max(0, ((reading.cents + 50) / 100) * 100))
    : 50;

  let hint = "Toque uma corda solta perto do microfone.";
  if (reading) {
    if (inTune) hint = "Afinado ✓";
    else if (reading.cents < 0) hint = "Bemol — aperte a tarraxa (suba o tom).";
    else hint = "Sustenido — afrouxe a tarraxa (baixe o tom).";
  }

  return (
    <section className="online-tuner" aria-label="Afinador por microfone">
      <h2>Afinador por microfone</h2>

      <div
        className={`online-tuner-display${inTune ? " in-tune" : ""}`}
        aria-live="off"
      >
        <div className="online-tuner-note">
          {reading ? (
            <>
              {reading.note}
              <span className="online-tuner-octave">{reading.octave}</span>
            </>
          ) : (
            "—"
          )}
        </div>
        <div className="online-tuner-frequency">
          {reading
            ? `${reading.frequency.toFixed(1)} Hz · ${
                reading.cents > 0 ? "+" : ""
              }${reading.cents} cents`
            : listening
            ? "ouvindo…"
            : "microfone desligado"}
        </div>

        <div className="online-tuner-meter" aria-hidden="true">
          <div className="online-tuner-meter-center" />
          <div
            className="online-tuner-needle"
            style={{ left: `${needlePosition}%` }}
          />
        </div>
        <div className="online-tuner-meter-labels" aria-hidden="true">
          <span>♭ bemol</span>
          <span>afinado</span>
          <span>sustenido ♯</span>
        </div>

        <p className="online-tuner-hint" aria-live="polite">
          {listening ? hint : "Use o microfone do celular para afinar."}
        </p>
      </div>

      {status === "error" && (
        <p className="online-tuner-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        className="online-tuner-toggle"
        aria-pressed={listening}
        onClick={listening ? stop : start}
        disabled={status === "starting"}
      >
        {status === "starting"
          ? "Ligando microfone…"
          : listening
          ? "Parar microfone"
          : "🎤 Iniciar afinador"}
      </button>
    </section>
  );
};

export default OnlineTuner;
