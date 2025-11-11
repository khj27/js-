export function StarRating({ value = 0, max = 5, onChange }) {
  const wrap = document.createElement('div');
  wrap.className = 'stars';
  for (let i = 1; i <= max; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'star' + (i <= value ? ' active' : '');
    btn.setAttribute('aria-label', `${i}점`);
    btn.addEventListener('click', () => {
      wrap.querySelectorAll('.star').forEach((s, idx) => {
        s.classList.toggle('active', idx < i);
      });
      onChange?.(i);
    });
    wrap.appendChild(btn);
  }
  return wrap;
}
