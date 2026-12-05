const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Sanitização defensiva (defense-in-depth) para marcação SVG antes de injeção no DOM.
 * Remove scripts, manipuladores inline (on*=), foreignObject e URLs executáveis.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  if (typeof rawSvg !== 'string' || !rawSvg.trim()) return '';
  return rawSvg
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<foreignObject\b[^<]*(?:(?!<\/foreignObject>)<[^<]*)*<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(?:xlink:)?href\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi, '');
}

/**
 * Remove recursivamente chaves perigosas (__proto__, constructor, prototype)
 * de objetos JSON vindos de arquivos externos (ex.: restauração de backup).
 */
export function stripPrototypeKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripPrototypeKeys(item)) as T;
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = Object.create(null);
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(k)) continue;
      clean[k] = stripPrototypeKeys(v);
    }
    return { ...clean } as T;
  }
  return value;
}
