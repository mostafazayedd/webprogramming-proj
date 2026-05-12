// ============================================================
//  render.js  Book card HTML + grid rendering
// ============================================================

function bookCardHTML(book) {
  return `
    <article class="book-card" data-id="${book.id}">
      <div class="book-cover">
        <img src="assets/book-cover.png" alt="${book.title}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src='assets/logo.png.jpg'">
        <span class="book-tag">${book.tag}</span>
      </div>
      <div class="book-info">
        <h3>${book.title}</h3>
        <p class="book-author">${book.author}</p>
        <p class="book-price">L.E. ${book.price}</p>
        <button class="add-to-cart" onclick="addToCart('${book.id}')">Add to cart</button>
      </div>
    </article>
  `;
}

// Catalog grid (respects active search + filter state)
function renderBooks() {
  const grid      = document.getElementById('books-grid');
  const noResults = document.getElementById('no-results');

  const filtered = books.filter(book => {
    const matchFilter = activeFilter === 'all' || book.category === activeFilter;
    const q           = searchQuery.toLowerCase();
    const matchSearch = book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    noResults.classList.remove('hidden');
  } else {
    noResults.classList.add('hidden');
    grid.innerHTML = filtered.map(bookCardHTML).join('');
  }
}

// Popular picks shown on the Home page
function renderPicks() {
  const grid = document.getElementById('picks-grid');
  if (!grid) return;
  // Ensure we don't error out if books array hasn't loaded yet
  const picks = books.slice(0, 4);
  grid.innerHTML = picks.map(bookCardHTML).join('');
}
