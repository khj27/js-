export function renderBookCard(item) {
  const { id, volumeInfo = {} } = item;
  const card = document.createElement('a');
  card.className = 'card';
  card.href = `./book.html?id=${id}`;
  const thumb = volumeInfo.imageLinks?.thumbnail || '';
  card.innerHTML = `
    <div class="stack">
      <img src="${thumb}" alt="" style="width:100%; max-height:280px; object-fit:cover; border-radius:8px;" />
      <strong>${escapeHTML(volumeInfo.title || '제목 없음')}</strong>
      <small>${(volumeInfo.authors||[]).join(', ')}</small>
    </div>`;
  return card;
}

export function renderBookDetail(data, { onBookmark } = {}) {
  const { id, volumeInfo = {} } = data;
  const el = document.createElement('div');
  const thumb = volumeInfo.imageLinks?.thumbnail || '';
  el.className = 'book-detail';
  el.innerHTML = `
    <img src="${thumb}" alt="" />
    <div>
      <h2>${escapeHTML(volumeInfo.title || '제목 없음')}</h2>
      <p><strong>저자:</strong> ${(volumeInfo.authors||[]).join(', ')}</p>
      <p>${escapeHTML(volumeInfo.description || '설명 없음')}</p>
      <button id="btn-bookmark">북마크</button>
    </div>
  `;
  el.querySelector('#btn-bookmark')?.addEventListener('click', onBookmark);
  return el;
}

export function renderReviewItem(r, { isMine=false, onEdit, onDelete } = {}) {
  const box = document.createElement('div');
  box.className = 'card';
  box.innerHTML = `
    <div class="row" style="justify-content:space-between;">
      <strong>${'★'.repeat(r.rating)}${'☆'.repeat(Math.max(0,5-r.rating))}</strong>
      <small>${new Date(r.createdAt?.seconds ? r.createdAt.seconds*1000 : Date.now()).toLocaleString()}</small>
    </div>
    <p>${escapeHTML(r.text || '')}</p>
    <div class="row" ${isMine ? '' : 'hidden'}>
      <button class="edit">수정</button>
      <button class="del">삭제</button>
    </div>
  `;
  if (isMine) {
    box.querySelector('.edit')?.addEventListener('click', async () => {
      const text = prompt('새 리뷰 내용', r.text);
      if (text == null) return;
      const rating = Number(prompt('새 별점(1-5)', r.rating)) || r.rating;
      await onEdit?.(text, Math.min(5, Math.max(1, rating)));
    });
    box.querySelector('.del')?.addEventListener('click', async () => {
      if (confirm('삭제할까요?')) await onDelete?.();
    });
  }
  return box;
}

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
