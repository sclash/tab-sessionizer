/**
 * Resolves the real `<title>` of imported pages.
 *
 * `session.json` only stores URLs, so imported tabs arrive without titles and
 * the overlay would otherwise show the URL-derived fallback. The background
 * worker has `<all_urls>` host permissions, so it can read each page's HTML
 * (without cookies) and persist the real title.
 *
 * Resolution is deliberately bounded: a small concurrency pool, a per-request
 * timeout and an overall budget keep an import with hundreds of tabs from
 * stalling the message channel or outliving the service worker.
 */

const DEFAULT_CONCURRENCY = 6;
const DEFAULT_TIMEOUT_MS = 8_000;
const DEFAULT_BUDGET_MS = 25_000;
const MAX_BODY_BYTES = 256 * 1024;
const MAX_TITLE_LENGTH = 300;

const HTML_CONTENT_TYPE = /^(?:text\/html|application\/xhtml\+xml|text\/xhtml)\b/i;

export interface TitleResolutionOptions {
  readonly concurrency?: number;
  readonly timeoutMs?: number;
  readonly budgetMs?: number;
  /** Injectable for tests; defaults to the worker's global `fetch`. */
  readonly fetchFn?: typeof fetch;
}

/**
 * Fetches page titles for the given URLs.
 *
 * Returns a map of URL → title for every page whose title could be read;
 * failed, non-HTML, non-http(s) and timed-out URLs are simply absent. The same
 * URL is only fetched once.
 */
export async function resolvePageTitles(
  urls: readonly string[],
  options: TitleResolutionOptions = {},
): Promise<Map<string, string>> {
  const titles = new Map<string, string>();

  const fetchFn = options.fetchFn ?? (typeof fetch === 'function' ? fetch : undefined);
  if (fetchFn === undefined) return titles;

  const unique = [...new Set(urls)].filter(isHttpUrl);
  if (unique.length === 0) return titles;

  const concurrency = clamp(options.concurrency ?? DEFAULT_CONCURRENCY, 1, 12);
  const perRequestTimeout = Math.max(1, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const budgetMs = Math.max(1, options.budgetMs ?? DEFAULT_BUDGET_MS);
  const deadline = Date.now() + budgetMs;

  let next = 0;
  const worker = async (): Promise<void> => {
    while (true) {
      const index = next;
      next += 1;
      if (index >= unique.length) return;

      const remaining = deadline - Date.now();
      if (remaining <= 0) return;

      const url = unique[index] as string;
      const title = await fetchPageTitle(fetchFn, url, Math.min(perRequestTimeout, remaining));
      if (title !== '') titles.set(url, title);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(concurrency, unique.length) }, () => worker()),
  );

  return titles;
}

async function fetchPageTitle(
  fetchFn: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(url, {
      signal: controller.signal,
      redirect: 'follow',
      credentials: 'omit',
      headers: { accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8' },
    });

    if (!response.ok) return '';

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType !== '' && !HTML_CONTENT_TYPE.test(contentType)) return '';

    const html = await readHtml(response, contentType);
    return extractHtmlTitle(html);
  } catch {
    // Network errors, TLS failures, aborted requests: keep the URL fallback.
    return '';
  } finally {
    clearTimeout(timer);
  }
}

/** Reads only as much of the response as is needed to find the document head. */
async function readHtml(response: Response, contentType: string): Promise<string> {
  const body = response.body;
  if (body === null) return '';

  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let streamDone = false;

  try {
    while (total < MAX_BODY_BYTES) {
      const { done, value } = await reader.read();
      if (done) {
        streamDone = true;
        break;
      }
      if (value === undefined || value.byteLength === 0) continue;

      const remaining = MAX_BODY_BYTES - total;
      const chunk = value.byteLength > remaining ? value.subarray(0, remaining) : value;
      chunks.push(chunk);
      total += chunk.byteLength;

      // The title lives in <head>; stop once that is over instead of downloading
      // the whole page (some pages are several megabytes).
      if (hasHeadEnded(chunk)) break;
    }
  } finally {
    if (!streamDone) {
      // We stopped early or the stream errored; release the network request.
      await reader.cancel().catch(() => undefined);
    }
  }

  return decodeHtmlBytes(concatBytes(chunks, total), contentType);
}

function concatBytes(chunks: readonly Uint8Array[], total: number): Uint8Array {
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function hasHeadEnded(chunk: Uint8Array): boolean {
  for (let i = 0; i < chunk.length; i++) {
    if (chunk[i] !== 0x3c) continue; // '<'
    if (
      asciiEqualsAt(chunk, i, '</title') ||
      asciiEqualsAt(chunk, i, '</head') ||
      asciiEqualsAt(chunk, i, '<body')
    ) {
      return true;
    }
  }
  return false;
}

function asciiEqualsAt(bytes: Uint8Array, index: number, token: string): boolean {
  if (index + token.length > bytes.length) return false;
  for (let i = 0; i < token.length; i++) {
    let byte = bytes[index + i] as number;
    if (byte >= 0x41 && byte <= 0x5a) byte += 0x20; // ASCII lowercase
    if (byte !== token.charCodeAt(i)) return false;
  }
  return true;
}

function decodeHtmlBytes(bytes: Uint8Array, contentType: string): string {
  const charset = charsetFromContentType(contentType) ?? sniffCharset(bytes);
  const encodings = charset === null ? ['utf-8'] : [charset, 'utf-8'];

  for (const encoding of encodings) {
    try {
      return new TextDecoder(encoding).decode(bytes);
    } catch {
      // Unsupported label; try the next encoding.
    }
  }
  return new TextDecoder('utf-8').decode(bytes);
}

function charsetFromContentType(contentType: string): string | null {
  const match = /charset\s*=\s*["']?([^;"'\s]+)/i.exec(contentType);
  return match?.[1] ?? null;
}

/** Reads `<meta charset>` from the start of the document when the header omits it. */
function sniffCharset(bytes: Uint8Array): string | null {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 4096));
  const metaCharset = /<meta\s+charset\s*=\s*["']?\s*([^"'\s/>;]+)/i.exec(head);
  if (metaCharset?.[1] !== undefined) return metaCharset[1];

  const httpEquiv = /<meta[^>]+content\s*=\s*["'][^"']*charset\s*=\s*([^"'\s;]+)/i.exec(head);
  return httpEquiv?.[1] ?? null;
}

/** Extracts and normalizes the first `<title>` element in an HTML document. */
export function extractHtmlTitle(html: string): string {
  const match = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(html);
  if (match === null) return '';

  const title = normalizeTitle(decodeHtmlEntities(match[1] ?? ''));
  return title;
}

function normalizeTitle(raw: string): string {
  const title = raw.replace(/\s+/g, ' ').trim();
  if (title.length <= MAX_TITLE_LENGTH) return title;
  return `${title.slice(0, MAX_TITLE_LENGTH - 1)}\u2026`;
}

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  ensp: '\u2002',
  emsp: '\u2003',
  thinsp: '\u2009',
  ndash: '\u2013',
  mdash: '\u2014',
  hellip: '\u2026',
  lsquo: '\u2018',
  rsquo: '\u2019',
  sbquo: '\u201a',
  ldquo: '\u201c',
  rdquo: '\u201d',
  bdquo: '\u201e',
  laquo: '\u00ab',
  raquo: '\u00bb',
  lsaquo: '\u2039',
  rsaquo: '\u203a',
  copy: '\u00a9',
  reg: '\u00ae',
  trade: '\u2122',
  deg: '\u00b0',
  plusmn: '\u00b1',
  times: '\u00d7',
  divide: '\u00f7',
  frac12: '\u00bd',
  frac14: '\u00bc',
  frac34: '\u00be',
  sup2: '\u00b2',
  sup3: '\u00b3',
  micro: '\u00b5',
  para: '\u00b6',
  sect: '\u00a7',
  middot: '\u00b7',
  bull: '\u2022',
  dagger: '\u2020',
  Dagger: '\u2021',
  permil: '\u2030',
  euro: '\u20ac',
  pound: '\u00a3',
  yen: '\u00a5',
  cent: '\u00a2',
  curren: '\u00a4',
  brvbar: '\u00a6',
  uml: '\u00a8',
  ordf: '\u00aa',
  ordm: '\u00ba',
  not: '\u00ac',
  shy: '\u00ad',
  macr: '\u00af',
  acute: '\u00b4',
  cedil: '\u00b8',
  iexcl: '\u00a1',
  iquest: '\u00bf',
  agrave: '\u00e0',
  aacute: '\u00e1',
  acirc: '\u00e2',
  atilde: '\u00e3',
  auml: '\u00e4',
  aring: '\u00e5',
  aelig: '\u00e6',
  ccedil: '\u00e7',
  egrave: '\u00e8',
  eacute: '\u00e9',
  ecirc: '\u00ea',
  euml: '\u00eb',
  igrave: '\u00ec',
  iacute: '\u00ed',
  icirc: '\u00ee',
  iuml: '\u00ef',
  ntilde: '\u00f1',
  ograve: '\u00f2',
  oacute: '\u00f3',
  ocirc: '\u00f4',
  otilde: '\u00f5',
  ouml: '\u00f6',
  oslash: '\u00f8',
  ugrave: '\u00f9',
  uacute: '\u00fa',
  ucirc: '\u00fb',
  uuml: '\u00fc',
  yacute: '\u00fd',
  yuml: '\u00ff',
  szlig: '\u00df',
};

function decodeHtmlEntities(text: string): string {
  if (!text.includes('&')) return text;

  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]+);?/gi, (match, entity: string) => {
    if (entity.startsWith('#')) {
      const hex = entity[1]?.toLowerCase() === 'x';
      const digits = hex ? entity.slice(2) : entity.slice(1);
      const codePoint = Number.parseInt(digits, hex ? 16 : 10);
      if (codePoint > 0 && codePoint <= 0x10ffff && (codePoint < 0xd800 || codePoint > 0xdfff)) {
        return String.fromCodePoint(codePoint);
      }
      return match;
    }

    return NAMED_ENTITIES[entity] ?? match;
  });
}

function isHttpUrl(url: string): boolean {
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}
