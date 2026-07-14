import { createHash } from 'crypto';

/**
 * Creates a canonical SHA-256 hash from a payload.
 * - Keys are sorted alphabetically.
 * - Undefined values are removed.
 * - Arrays preserve semantic order.
 * - UUIDs are converted to lowercase.
 */
export function generateCanonicalHash(payload: any): string {
  if (payload === undefined) {
    return '';
  }
  
  if (payload === null || typeof payload !== 'object') {
    if (typeof payload === 'string') {
      // Basic UUID normalization (heuristic: check if it matches uuid format)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(payload)) {
        return payload.toLowerCase();
      }
    }
    return String(payload);
  }

  if (Array.isArray(payload)) {
    const arrayElements = payload.map(item => generateCanonicalHash(item));
    return `[${arrayElements.join(',')}]`;
  }

  const sortedKeys = Object.keys(payload).sort();
  const pairs: string[] = [];
  
  for (const key of sortedKeys) {
    const value = payload[key];
    if (value !== undefined) {
      pairs.push(`${key}:${generateCanonicalHash(value)}`);
    }
  }

  const canonicalString = `{${pairs.join(',')}}`;
  return createHash('sha256').update(canonicalString).digest('hex');
}
