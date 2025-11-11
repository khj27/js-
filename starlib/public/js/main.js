import { initFirebaseAuthUI } from './firebase/auth.js';
import { initHome } from './pages/home.js';     // (아래에서 in-file로 간단 구현)
import { initLogin } from './pages/login.js';
import { initBook } from './pages/book.js';
import { initMy } from './pages/my.js';

// 간단: 페이지 분기 (data-page 속성 기준)
const page = document.body.dataset.page;
initFirebaseAuthUI(); // 헤더의 로그인/내서재 표시 토글

if (page === 'home') initHome();
if (page === 'login') initLogin();
if (page === 'book') initBook();
if (page === 'my') initMy();

/* --- 간단 페이지 초기화들을 이 파일에 바로 구현해 최소화 --- */
import { searchBooks } from './api/googleBooks.js';
import { renderBookCard, renderBookDetail, renderReviewItem } from './ui/templates.js';
import { StarRating } from './ui/StarRating.js';
import { AuthAPI } from './firebase/auth.js';
import { ReviewsDB, BookmarksDB } from './firebase/db.js';

// 홈
export function initHome() {
  const q = document.querySelector('#q');
  const sort = document.querySelector('#sort');
  const btn = document.querySelector('#btn-search');
  const results = document.querySelector('#results');
  async function perform() {
    const data = await searchBooks({ q: q.value.trim(), orderBy: sort.value });
    results.innerHTML = '';
    (data.items || []).forEach(v => results.appendChild(renderBookCard(v)));
  }
  btn?.addEventListener('click', perform);
}

// 로그인
export function initLogin() {
  const form = document.querySelector('#login-form');
  const msg = document.querySelector('#auth-msg');
  const btnRegister = document.querySelector('#btn-register');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await AuthAPI.login(form.email.value.trim(), form.password.value);
      location.href = './index.html';
    } catch (err) { msg.textContent = err.message; }
  });
  btnRegister?.addEventListener('click', async () => {
    try {
      await AuthAPI.register(form.email.value.trim(), form.password.value);
      location.href = './index.html';
    } catch (err) { msg.textContent = err.message; }
  });
}

// 도서 상세
export function initBook() {
  const id = new URLSearchParams(location.search).get('id');
  const $detail = document.querySelector('#book-detail');
  const $form = document.querySelector('#review-form');
  const $list = document.querySelector('#review-list');
  const $stars = document.querySelector('#stars');
  let rating = 0;

  // 책 상세
  (async () => {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes/${id}`);
    const data = await res.json();
    $detail.replaceChildren(renderBookDetail(data, {
      onBookmark: async () => {
        const user = AuthAPI.current();
        if (!user) return alert('로그인이 필요합니다.');
        await BookmarksDB.add({ bookId: id, userId: user.uid });
        alert('북마크 완료');
      }
    }));
  })();

  // 로그인 상태에 따라 리뷰 폼 표시
  AuthAPI.onChange(user => { $form.hidden = !user; });

  // 별점 위젯
  $stars.replaceChildren(StarRating({
    value: 0,
    onChange: v => rating = v
  }));

  // 리뷰 목록
  async function loadReviews() {
    const user = AuthAPI.current();
    $list.innerHTML = '';
    const items = await ReviewsDB.listByBook(id);
    items.forEach(r => {
      const isMine = user && r.userId === user.uid;
      $list.appendChild(renderReviewItem(r, { isMine,
        onEdit: async (text, newRating) => {
          await ReviewsDB.update(r.id, { text, rating: newRating });
          await loadReviews();
        },
        onDelete: async () => {
          await ReviewsDB.remove(r.id);
          await loadReviews();
        }
      }));
    });
  }
  loadReviews();

  // 리뷰 작성
  $form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = AuthAPI.current();
    if (!user) return alert('로그인이 필요합니다.');
    const text = document.querySelector('#review-text').value.trim();
    if (!rating) return alert('별점을 선택하세요.');
    await ReviewsDB.add({ bookId: id, userId: user.uid, rating, text });
    document.querySelector('#review-text').value = '';
    rating = 0; $stars.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
    await loadReviews();
  });
}

// 내 서재
export function initMy() {
  const btnLogout = document.querySelector('#btn-logout');
  const $bookmarks = document.querySelector('#bookmarks');
  const $myReviews = document.querySelector('#my-reviews');
  AuthAPI.onChange(async (user) => {
    if (!user) { location.href = './login.html'; return; }
    // 북마크
    $bookmarks.innerHTML = '';
    (await BookmarksDB.listByUser(user.uid)).forEach(b => {
      // 간단 카드(책 정보는 상세에서 불러오므로 id만 링크)
      const a = document.createElement('a');
      a.href = `./book.html?id=${b.bookId}`;
      a.className = 'card';
      a.textContent = `책 보러가기 → ${b.bookId}`;
      $bookmarks.appendChild(a);
    });
    // 내 리뷰
    $myReviews.innerHTML = '';
    // Firestore에 사용자 기준 리뷰 쿼리가 필요하면 db.js에 함수 추가해도 됨(최소화 위해 생략)
    // 여기선 책 상세 페이지에서 확인하도록 안내.
    const p = document.createElement('p');
    p.textContent = '내가 쓴 리뷰는 각 도서 상세 페이지에서 확인/수정/삭제할 수 있어요.';
    $myReviews.appendChild(p);
  });
  btnLogout?.addEventListener('click', () => AuthAPI.logout());
}
