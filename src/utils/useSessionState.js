import { useEffect, useState } from 'react';

/**
 * useState que sobrevive à troca de página: guarda o valor no sessionStorage, que vale
 * enquanto a aba estiver aberta (fechar o navegador ou a aba recomeça do zero).
 * Os valores ficam presos ao dia: no dia seguinte, volta ao valor inicial.
 */
const today = () => new Date().toLocaleDateString('sv-SE');

function read(key, initial) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (saved && saved.date === today()) return saved.value;
  } catch {
    // armazenamento indisponível ou valor corrompido
  }
  return typeof initial === 'function' ? initial() : initial;
}

export default function useSessionState(key, initial) {
  const [value, setValue] = useState(() => read(key, initial));
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify({ date: today(), value }));
    } catch {
      // sem armazenamento: vale só enquanto a página está aberta
    }
  }, [key, value]);
  return [value, setValue];
}
