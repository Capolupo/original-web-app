/**
 * Garante URL absoluta para a API. Sem esquema (https/http), o browser trata como caminho
 * no mesmo domínio do Angular → 405 no deploy estático.
 */
export function resolveApiBaseUrl(raw: string): string {
  const u = raw.trim().replace(/\/$/, '');
  if (!u) {
    return u;
  }
  if (/^https?:\/\//i.test(u)) {
    return u;
  }
  if (/^localhost(\:|$)/i.test(u) || /^127\.0\.0\.1(\:|$)/.test(u)) {
    return `http://${u}`;
  }
  return `https://${u}`;
}
