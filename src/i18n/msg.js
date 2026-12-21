// Sem dependências do Vite: os dados (src/data) também rodam nos scripts de Node.
/**
 * Marca um texto para tradução sem traduzir agora (listas fora do componente):
 * const LINKS = [msg('Início'), ...]; depois, no componente, t(label).
 * O scripts/check-i18n.mjs conta esses textos na área do arquivo.
 */
export const msg = (text) => text;
