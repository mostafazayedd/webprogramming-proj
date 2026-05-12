// ============================================================
//  search.js  Search input + category filter
// ============================================================
let activeFilter = 'all';
let searchQuery  = '';

document.getElementById('search-input').addEventListener('input', e => {
  searchQuery = e.target.value;
  renderBooks();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderBooks();
  });
});
