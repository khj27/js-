// /js/main.js
import { searchBooks } from './api/books.js';

const els = {
  q: document.getElementById('q'),
  sort: document.getElementById('sort'),
  btn: document.getElementById('btn-search'),
  grid: document.getElementById('results'),
  navLogin: document.getElementById('nav-login'),
  navMy: document.getElementById('nav-my'),
};

let state = {
  q: '',
  orderBy: 'relevance',
  startIndex: 0,
  pageSize: 12,
  totalItems: 0,
  aborter: null,
};

function setLoading(on) {
  if (on) {
    els.grid.innerHTML = `<div class="loading">검색 중…</div>`;
  }
}

function renderEmpty(message = '검색 결과가 없습니다.') {
  els.grid.innerHTML = `<div class="empty">${message}</div>`;
}

function imgSrc(volumeInfo) {
  return volumeInfo?.imageLinks?.thumbnail ||
         'https://via.placeholder.com/128x192?text=No+Image';
}
//
function cardHTML(item) {
  const v = item.volumeInfo || {};
  const title = v.title || '제목 없음';
  const authors = Array.isArray(v.authors) ? v.authors.join(', ') : '저자 정보 없음';
  const date = v.publishedDate || '';
  const rating = v.averageRating != null ? `★ ${v.averageRating} (${v.ratingsCount||0})` : '평가 없음';
  const link = v.previewLink || '#';
  return `
    <article class="card">
      <a class="thumb" href="${link}" target="_blank" rel="noopener">
        <img alt="${title}" src="${imgSrc(v)}" />
      </a>
      <div class="meta">
        <h3 class="title" title="${title}">${title}</h3>
        <p class="authors">${authors}</p>
        <p class="sub">${date} · ${rating}</p>
        <a class="btn" href="${link}" target="_blank" rel="noopener">미리보기</a>
      </div>
    </article>
  `;
}

function renderList(data) {
  state.totalItems = data.totalItems || 0;
  const items = data.items || [];
  if (!items.length) return renderEmpty('조건에 맞는 결과가 없습니다.');
  const cards = items.map(cardHTML).join('');
  const nextOk = state.startIndex + state.pageSize < state.totalItems;
  const prevOk = state.startIndex > 0;

  els.grid.innerHTML = `
    <div class="toolbar">
      <div>총 ${state.totalItems.toLocaleString()}권</div>
      <div class="pager">
        <button id="prev" ${prevOk ? '' : 'disabled'}>이전</button>
        <button id="next" ${nextOk ? '' : 'disabled'}>다음</button>
      </div>
    </div>
    <div class="cards">${cards}</div>
  `;
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  prev?.addEventListener('click', () => {
    state.startIndex = Math.max(0, state.startIndex - state.pageSize);
    executeSearch();
  });
  next?.addEventListener('click', () => {
    state.startIndex = state.startIndex + state.pageSize;
    executeSearch();
  });
}

function showError(e) {
  els.grid.innerHTML = `<div class="error">오류: ${e.message}</div>`;
}

function cancelInFlight() {
  if (state.aborter) {
    state.aborter.abort();
    state.aborter = null;
  }
}

async function executeSearch() {
  const q = els.q.value.trim();
  const orderBy = els.sort.value;
  if (!q) { renderEmpty('검색어를 입력해 주세요.'); return; }

  state.q = q;
  state.orderBy = orderBy;

  cancelInFlight();
  state.aborter = new AbortController();
  setLoading(true);

  try {
    const data = await searchBooks({
      q: state.q,
      orderBy: state.orderBy,
      startIndex: state.startIndex,
      maxResults: state.pageSize,
      langRestrict: 'ko',
      signal: state.aborter.signal,
      // apiKey: '옵션 - 도메인 제한 후 사용 권장',
    });
    renderList(data);
  } catch (e) {
    if (e.name === 'AbortError') return; // 새 검색이 이전 검색을 취소했을 때
    showError(e);
  } finally {
    state.aborter = null;
  }
}

// 초기 바인딩
els.btn.addEventListener('click', () => {
  state.startIndex = 0;
  executeSearch();
});

els.q.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') {
    state.startIndex = 0;
    executeSearch();
  }
});

els.sort.addEventListener('change', () => {
  state.startIndex = 0;
  executeSearch();
});

// 초기 라우팅/로그인 가시성 (Firebase 연동 전 임시)
(function initAuthVisibility() {
  // Firebase 연동 시 onAuthStateChanged로 교체
  const loggedIn = false; // TODO: 실제 상태로 대체
  els.navMy.hidden = !loggedIn;
  els.navLogin.hidden = loggedIn;
})();

// 첫 로드에 예시 검색(원하면 제거)
window.addEventListener('DOMContentLoaded', () => {
  els.q.value = '자바스크립트';
  executeSearch();
});
