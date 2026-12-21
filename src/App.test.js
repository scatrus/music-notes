import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

test("seletor de timbre aparece em ACORDES/ESCALAS, não no afinador", () => {
  render(<App />);
  // Abre no afinador: sem seletor (afinador é só violão).
  expect(screen.queryByLabelText("Timbre do instrumento")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "ACORDES" }));
  expect(screen.getByLabelText("Timbre do instrumento")).toBeTruthy();
  // Diagrama de violão do acorde padrão (C) com a digitação clássica.
  expect(screen.getByLabelText(/Diagrama de violão do acorde C/)).toBeTruthy();
  expect(screen.getByText(/x32010/)).toBeTruthy();

  // Trocar para teclado muda o diagrama para o teclado.
  fireEvent.click(screen.getByRole("button", { name: /Teclado/ }));
  expect(
    screen.getByLabelText(/Teclado com as notas do acorde C destacadas/)
  ).toBeTruthy();
  expect(window.localStorage.getItem("music-notes-instrument")).toBe(
    "teclado"
  );

  fireEvent.click(screen.getByRole("button", { name: "ESCALAS" }));
  expect(screen.getByLabelText("Timbre do instrumento")).toBeTruthy();
});
