// const BASE = 'https://www.googleapis.com/books/v1/volumes';

// export async function searchBooks({ q, orderBy = 'relevance', startIndex = 0, maxResults = 12 }) {
//   const params = new URLSearchParams({ q, orderBy, startIndex, maxResults });
//   const res = await fetch(`${BASE}?${params}`);
//   if (!res.ok) throw new Error('검색 실패');
//   return res.json();
// }

// export async function getBook(id) {
//   const res = await fetch(`${BASE}/${id}`);
//   if (!res.ok) throw new Error('상세 조회 실패');
//   return res.json();
// }

// api/books.js
// /js/api/books.js

const BASE = 'https://www.googleapis.com/books/v1/volumes';
const DEFAULT_FIELDS =
  'totalItems,items(id,volumeInfo(title,authors,publishedDate,averageRating,ratingsCount,imageLinks/thumbnail,previewLink))';

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
async function handleResponse(res) {
  if (res.ok) return res.json();
  let msg = `Books API 오류 ${res.status}`;
  try {
    const j = await res.json();
    if (j?.error?.message) msg += ` (${j.error.message})`;
  } catch {}
  throw new Error(msg);
}

export async function searchBooks({
  q, orderBy = 'relevance', startIndex = 0, maxResults = 12,
  langRestrict = 'ko', fields = DEFAULT_FIELDS, apiKey, signal
} = {}) {
  if (typeof q !== 'string' || !q.trim()) throw new Error('검색어(q)는 필수입니다.');
  const params = new URLSearchParams({
    q: q.trim(),
    orderBy,
    startIndex: String(Math.max(0, +startIndex || 0)),
    maxResults: String(clamp(+maxResults || 12, 1, 40)),
    fields,
    langRestrict,
  });
  if (apiKey) params.set('key', apiKey);

  const res = await fetch(`${BASE}?${params}`, { signal });
  return handleResponse(res);
}

export async function getBook(id, { fields = DEFAULT_FIELDS, apiKey, signal } = {}) {
  if (typeof id !== 'string' || !id.trim()) throw new Error('도서 ID는 필수입니다.');
  const params = new URLSearchParams({ fields });
  if (apiKey) params.set('key', apiKey);
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}?${params}`, { signal });
  return handleResponse(res);
}
