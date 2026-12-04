/**
 * Normaliza texto para busca tolerante a acentos, caixa e espaçamento excessivo.
 * Ex.: "Puxada  Fróntal!" -> "puxada frontal"
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Distância de edição simplificada para tolerar pequenos erros de digitação (1-2 letras)
 * em palavras com 4+ caracteres (ex.: "agachamnto" -> "agachamento").
 */
export function isFuzzyTokenMatch(queryToken: string, targetWord: string): boolean {
  if (targetWord.includes(queryToken)) return true;
  if (queryToken.length < 4 || targetWord.length < 4) return false;
  if (Math.abs(queryToken.length - targetWord.length) > 2) return false;

  let prev = Array.from({ length: targetWord.length + 1 }, (_, i) => i);
  for (let i = 1; i <= queryToken.length; i++) {
    const curr = [i];
    for (let j = 1; j <= targetWord.length; j++) {
      const cost = queryToken[i - 1] === targetWord[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }

  const maxEdits = queryToken.length >= 7 ? 2 : 1;
  return prev[targetWord.length] <= maxEdits;
}
