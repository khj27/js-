const BASE = 'https://www.googleapis.com/books/v1/volumes';

export async function searchBooks({ q, orderBy = 'relevance', startIndex = 0, maxResults = 12 }) {
  const params = new URLSearchParams({ q, orderBy, startIndex, maxResults });
  const res = await fetch(`${BASE}?${params}`);
  if (!res.ok) throw new Error('검색 실패');
  return res.json();
}

export async function getBook(id) {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error('상세 조회 실패');
  return res.json();
}
