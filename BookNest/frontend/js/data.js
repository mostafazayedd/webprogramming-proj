// ============================================================
//  data.js  Book catalogue fetcher
// ============================================================
let books = [];

async function loadBooks() {
  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/books?limit=100`);
    if (!response.ok) throw new Error('Network error');
    
    const data = await response.json();
    
    // Map database _id to local id property
    books = data.books.map(b => ({
      id: b._id,
      title: b.title,
      author: b.author,
      price: b.price,
      category: b.category,
      tag: b.tag
    }));
    
    if (typeof renderBooks === 'function') renderBooks();
    if (typeof renderPicks === 'function') renderPicks();
  } catch (err) {
    console.error('Failed to load catalog:', err);
    if (typeof showToast === 'function') {
      showToast('Failed to connect to backend server!');
    }
  }
}

// Automatically load on script evaluation
loadBooks();
