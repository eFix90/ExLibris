import type { Book, Language } from '../types/models';
import { extractColorFromCover, generateProceduralSpine } from '../utils/spineGenerator';

export interface BookLookupResult {
  isbn: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedYear?: string;
  pageCount: number;
  description?: string;
  descriptionSource?: string;
  categories: string[];
  coverUrl?: string;
  language?: string;
}

export function normalizeIsbn(raw: string): string {
  return raw.replace(/[^0-9Xx]/g, '').toUpperCase();
}

export function isLikelyIsbn(raw: string): boolean {
  const clean = normalizeIsbn(raw);
  return clean.length === 10 || clean.length === 13;
}

/**
 * Detects unhelpful volume-only or placeholder titles like "(1)", "Bd. 1", "Bd.2",
 * "Buch: Doppelband", "Band 3", "Teil 2", "Vol. 1" so we never let them override
 * the real book title from another API.
 */
export function isWeakOrVolumeTitle(raw?: string): boolean {
  if (!raw) return true;
  const s = raw.trim();
  if (s.length < 3) return true;

  // Only digits, punctuation, roman numerals, or parentheses: "(1)", "2", "[3]", "III"
  if (/^[\s()[\].,;:\-/#0-9ivxIVX]+$/.test(s)) return true;

  // Generic volume / omnibus labels without the actual book name
  const stripped = s
    .replace(/\b(bd\.?|band|teil|buch|vol\.?|volume|nr\.?|no\.?|heft|doppelband|sammelband|gesamtband|ausgabe|edition|roman|taschenbuch)\b/gi, '')
    .replace(/[\s()[\].,;:\-/#0-9ivxIVX]+/g, '')
    .trim();

  return stripped.length < 3;
}

function cleanTitleText(raw: string): string {
  return raw
    .replace(/\s*\/\s*$/, '')
    .replace(/\s*:\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Picks the clearest, most descriptive book title across Google Books, Open Library, and DNB.
 */
function pickBestTitle(candidates: Array<{ title?: string; subtitle?: string; series?: string }>): {
  title: string;
  subtitle?: string;
} {
  const valid = candidates
    .map((c) => ({
      title: c.title ? cleanTitleText(c.title) : '',
      subtitle: c.subtitle ? cleanTitleText(c.subtitle) : undefined,
      series: c.series ? cleanTitleText(c.series) : undefined,
    }))
    .filter((c) => c.title.length > 0);

  // 1. Prefer the first strong (non-volume-only) title
  const strong = valid.find((c) => !isWeakOrVolumeTitle(c.title));
  if (strong) {
    return { title: strong.title, subtitle: strong.subtitle };
  }

  // 2. If all main titles are volume-only (e.g. "Bd. 1"), try combining with series or subtitle
  for (const c of valid) {
    if (c.series && !isWeakOrVolumeTitle(c.series)) {
      return {
        title: `${c.series} – ${c.title}`,
        subtitle: c.subtitle,
      };
    }
    if (c.subtitle && !isWeakOrVolumeTitle(c.subtitle)) {
      return {
        title: `${c.subtitle} (${c.title})`,
      };
    }
  }

  return {
    title: valid[0]?.title || 'Unbekannter Titel',
    subtitle: valid[0]?.subtitle,
  };
}

/**
 * 1) Deutsche Nationalbibliothek (DNB) SRU API – CC0 1.0 Public Domain
 * Uses MARC21-xml so we get full main title (245$a/$p), subtitle (245$b),
 * and series title (490$a / 830$a) instead of truncated volume labels.
 */
async function queryDnbByIsbn(
  isbn: string
): Promise<(Partial<BookLookupResult> & { series?: string }) | null> {
  try {
    const url = `https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&query=isbn%3D${encodeURIComponent(
      isbn
    )}&recordSchema=MARC21-xml&maximumRecords=1`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const xmlText = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');

    const datafields = Array.from(doc.getElementsByTagNameNS('*', 'datafield'));
    if (datafields.length === 0) return null;

    const getSubfields = (tag: string, code: string): string[] =>
      datafields
        .filter((df) => df.getAttribute('tag') === tag)
        .flatMap((df) =>
          Array.from(df.getElementsByTagNameNS('*', 'subfield'))
            .filter((sf) => sf.getAttribute('code') === code)
            .map((sf) => sf.textContent?.trim() ?? '')
            .filter(Boolean)
        );

    const t245a = getSubfields('245', 'a')[0];
    const t245b = getSubfields('245', 'b')[0];
    const t245n = getSubfields('245', 'n')[0];
    const t245p = getSubfields('245', 'p')[0];
    const series = getSubfields('490', 'a')[0] || getSubfields('830', 'a')[0];
    const seriesVol = getSubfields('490', 'v')[0];

    let title = t245a ? cleanTitleText(t245a) : '';
    if (t245p && !isWeakOrVolumeTitle(t245p)) {
      title = title && !isWeakOrVolumeTitle(title) ? `${title}: ${cleanTitleText(t245p)}` : cleanTitleText(t245p);
    }
    if (isWeakOrVolumeTitle(title) && series && !isWeakOrVolumeTitle(series)) {
      const vol = t245n || seriesVol || title;
      title = vol ? `${cleanTitleText(series)} – ${cleanTitleText(vol)}` : cleanTitleText(series);
    }

    const authors = [
      ...getSubfields('100', 'a'),
      ...getSubfields('700', 'a'),
    ].map((a) => {
      // Convert "Nachname, Vorname" -> "Vorname Nachname"
      const parts = a.replace(/,$/, '').split(',').map((p) => p.trim());
      return parts.length === 2 ? `${parts[1]} ${parts[0]}` : a;
    });

    const publisher = getSubfields('264', 'b')[0] || getSubfields('260', 'b')[0];
    const dateRaw = getSubfields('264', 'c')[0] || getSubfields('260', 'c')[0];
    const extent = getSubfields('300', 'a')[0];
    const pageMatch = extent?.match(/(\d{2,4})\s*(S\.|Seiten|p\.|pages)/i);

    if (!title && !series) return null;

    return {
      isbn,
      title: title || undefined,
      subtitle: t245b ? cleanTitleText(t245b) : undefined,
      series: series ? cleanTitleText(series) : undefined,
      authors: authors.length > 0 ? Array.from(new Set(authors)) : undefined,
      publisher: publisher ? publisher.replace(/[,;:\s]+$/, '') : undefined,
      publishedYear: dateRaw?.match(/\d{4}/)?.[0],
      pageCount: pageMatch ? parseInt(pageMatch[1], 10) : undefined,
      descriptionSource: 'Deutsche Nationalbibliothek (CC0)',
    };
  } catch {
    return null;
  }
}

/**
 * 2) Google Books API (free, no key needed for standard client lookups)
 */
async function queryGoogleBooks(q: string): Promise<BookLookupResult[]> {
  try {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
      q
    )}&maxResults=8`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data.items)) return [];

    return data.items
      .map((item: { volumeInfo?: Record<string, unknown> }) => {
        const v = item.volumeInfo ?? {};
        const identifiers = (v.industryIdentifiers as Array<{ type: string; identifier: string }>) ?? [];
        const isbn13 = identifiers.find((id) => id.type === 'ISBN_13')?.identifier;
        const isbn10 = identifiers.find((id) => id.type === 'ISBN_10')?.identifier;
        const imageLinks = (v.imageLinks as { thumbnail?: string; smallThumbnail?: string }) ?? {};
        const rawThumb = imageLinks.thumbnail ?? imageLinks.smallThumbnail;
        const coverUrl = rawThumb ? rawThumb.replace(/^http:\/\//i, 'https://') : undefined;

        const title = typeof v.title === 'string' ? v.title : '';
        if (!title) return null;

        return {
          isbn: isbn13 ?? isbn10 ?? '',
          title,
          subtitle: typeof v.subtitle === 'string' ? v.subtitle : undefined,
          authors: Array.isArray(v.authors) ? (v.authors as string[]) : ['Unbekannt'],
          publisher: typeof v.publisher === 'string' ? v.publisher : undefined,
          publishedYear:
            typeof v.publishedDate === 'string'
              ? v.publishedDate.match(/\d{4}/)?.[0]
              : undefined,
          pageCount: typeof v.pageCount === 'number' && v.pageCount > 0 ? v.pageCount : 280,
          description: typeof v.description === 'string' ? v.description : undefined,
          descriptionSource: typeof v.description === 'string' ? 'Google Books' : undefined,
          categories: Array.isArray(v.categories) ? (v.categories as string[]) : [],
          coverUrl,
          language: typeof v.language === 'string' ? v.language : undefined,
        } satisfies BookLookupResult;
      })
      .filter((x: BookLookupResult | null): x is BookLookupResult => x !== null);
  } catch {
    return [];
  }
}

/**
 * 3) Open Library API (free, no key)
 */
async function queryOpenLibraryByIsbn(isbn: string): Promise<BookLookupResult | null> {
  try {
    const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${encodeURIComponent(
      isbn
    )}&format=json&jscmd=data`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const entry = data[`ISBN:${isbn}`];
    if (!entry) return null;

    const authors = Array.isArray(entry.authors)
      ? entry.authors.map((a: { name?: string }) => a.name).filter(Boolean)
      : ['Unbekannt'];

    const subjects = Array.isArray(entry.subjects)
      ? entry.subjects.slice(0, 3).map((s: { name?: string }) => s.name).filter(Boolean)
      : [];

    return {
      isbn,
      title: entry.title ?? '',
      subtitle: entry.subtitle,
      authors: authors.length > 0 ? authors : ['Unbekannt'],
      publisher: entry.publishers?.[0]?.name,
      publishedYear: String(entry.publish_date ?? '').match(/\d{4}/)?.[0],
      pageCount: typeof entry.number_of_pages === 'number' && entry.number_of_pages > 0 ? entry.number_of_pages : 280,
      description: typeof entry.notes === 'string' ? entry.notes : undefined,
      descriptionSource: typeof entry.notes === 'string' ? 'Open Library' : undefined,
      categories: subjects,
      coverUrl: entry.cover?.medium ?? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
    };
  } catch {
    return null;
  }
}

/**
 * Combined lookup: merges DNB (CC0) + Google Books + Open Library
 */
export async function lookupBooks(query: string): Promise<BookLookupResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  if (isLikelyIsbn(trimmed)) {
    const isbn = normalizeIsbn(trimmed);
    const [googleRes, openLibRes, dnbRes] = await Promise.all([
      queryGoogleBooks(`isbn:${isbn}`),
      queryOpenLibraryByIsbn(isbn),
      isbn.startsWith('9783') || isbn.startsWith('3') ? queryDnbByIsbn(isbn) : Promise.resolve(null),
    ]);

    const primary = googleRes[0] ?? openLibRes;
    if (!primary && !dnbRes) return [];

    // Pick the strongest real title (never let "(1)", "Bd. 1", or "Doppelband" win over the real book title!)
    const bestTitle = pickBestTitle([
      { title: googleRes[0]?.title, subtitle: googleRes[0]?.subtitle },
      { title: openLibRes?.title, subtitle: openLibRes?.subtitle },
      { title: dnbRes?.title, subtitle: dnbRes?.subtitle, series: dnbRes?.series },
    ]);

    const merged: BookLookupResult = {
      isbn,
      title: bestTitle.title,
      subtitle: bestTitle.subtitle || primary?.subtitle || dnbRes?.subtitle,
      authors: primary?.authors?.length ? primary.authors : dnbRes?.authors ?? ['Unbekannt'],
      publisher: dnbRes?.publisher || primary?.publisher,
      publishedYear: dnbRes?.publishedYear || primary?.publishedYear,
      pageCount: primary?.pageCount || dnbRes?.pageCount || openLibRes?.pageCount || 280,
      description: primary?.description || openLibRes?.description,
      descriptionSource: primary?.description
        ? primary.descriptionSource
        : openLibRes?.descriptionSource,
      categories: primary?.categories?.length ? primary.categories : openLibRes?.categories ?? [],
      coverUrl:
        primary?.coverUrl ||
        openLibRes?.coverUrl ||
        `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
      language: primary?.language,
    };

    return [merged];
  }

  return queryGoogleBooks(trimmed);
}

/**
 * Turns a lookup result into a full Book with procedural (+ optional cover-extracted) spine
 */
export async function buildBookFromLookup(
  res: BookLookupResult,
  shelfName = 'Mein Regal'
): Promise<Book> {
  const seed = `${res.isbn || res.title}-${res.authors.join(',')}`;
  const spine = generateProceduralSpine(seed, res.pageCount, res.categories);

  const extracted = await extractColorFromCover(res.coverUrl);
  if (extracted) {
    spine.backgroundColor = extracted.bg;
    spine.textColor = extracted.text;
    spine.accentColor = extracted.accent;
  }

  return {
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    isbn: res.isbn || `LOCAL-${Date.now().toString().slice(-6)}`,
    title: res.title,
    subtitle: res.subtitle,
    authors: res.authors,
    publisher: res.publisher,
    publishedYear: res.publishedYear,
    pageCount: res.pageCount || 280,
    description: res.description,
    descriptionSource: res.descriptionSource,
    categories: res.categories,
    coverUrl: res.coverUrl,
    language: res.language,
    readingStatus: 'unread',
    readingProgress: 0,
    rating: 0,
    notes: '',
    shelfName,
    isPrivate: false,
    addedAt: new Date().toISOString(),
    spine,
  };
}

/**
 * Cleans MediaWiki plaintext extract (removes section headings like "== Leben ==")
 * and trims cleanly to the last complete sentence.
 */
function cleanWikiExtract(raw: string, maxChars = 540): string {
  const withoutHeadings = raw
    .replace(/={2,}[^=\n]+={2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (withoutHeadings.length <= maxChars) return withoutHeadings;

  const sliced = withoutHeadings.slice(0, maxChars);
  const lastSentenceEnd = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? ')
  );
  if (lastSentenceEnd > 140) {
    return sliced.slice(0, lastSentenceEnd + 1).trim();
  }
  return `${sliced.trim()}…`;
}

/**
 * Fetches a rich, multi-sentence author biography from Wikipedia (CC BY-SA).
 * Uses the full plaintext Extracts API (not just the 1-sentence lead summary)
 * and searches in the requested language before falling back.
 */
export async function fetchAuthorBio(
  authorName: string,
  lang: Language
): Promise<{ bio: string; source: string; lang: Language } | null> {
  if (!authorName || authorName === 'Unbekannt') return null;

  const fetchExtractByTitle = async (wikiLang: Language, pageTitle: string) => {
    try {
      const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=true&exchars=650&redirects=1&titles=${encodeURIComponent(
        pageTitle
      )}&format=json&origin=*`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const pages = data?.query?.pages as
        | Record<string, { missing?: string; extract?: string; title?: string }>
        | undefined;
      if (!pages) return null;

      const page = Object.values(pages)[0];
      if (!page || page.missing !== undefined || !page.extract) return null;

      const cleaned = cleanWikiExtract(page.extract, 520);
      if (!cleaned || cleaned.length < 30) return null;
      if (/begriffsklärung|may refer to/i.test(cleaned)) return null;

      return {
        bio: cleaned,
        source: `Wikipedia (${wikiLang.toUpperCase()}, CC BY-SA)`,
        lang: wikiLang,
      };
    } catch {
      return null;
    }
  };

  const searchWikiTitle = async (wikiLang: Language, query: string): Promise<string | null> => {
    try {
      const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query
      )}&srlimit=3&format=json&origin=*`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const hits = data?.query?.search as Array<{ title?: string }> | undefined;
      if (!Array.isArray(hits) || hits.length === 0) return null;

      const lastName = query.trim().split(/\s+/).slice(-1)[0]?.toLowerCase() ?? '';
      const best =
        hits.find((h) => h.title && lastName && h.title.toLowerCase().includes(lastName)) ??
        hits[0];
      return best?.title ?? null;
    } catch {
      return null;
    }
  };

  const tryLanguage = async (wikiLang: Language) => {
    const direct = await fetchExtractByTitle(wikiLang, authorName);
    if (direct) return direct;

    const foundTitle = await searchWikiTitle(wikiLang, authorName);
    if (foundTitle) {
      const bySearch = await fetchExtractByTitle(wikiLang, foundTitle);
      if (bySearch) return bySearch;
    }
    return null;
  };

  const primary = await tryLanguage(lang);
  if (primary) return primary;
  return tryLanguage(lang === 'de' ? 'en' : 'de');
}
