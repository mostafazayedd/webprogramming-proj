// ============================================================
//  admin.js  Real-time Socket.io Dashboard + Book Management
// ============================================================

const adminOrdersBody = document.getElementById('admin-orders-body');
const adminBooksBody = document.getElementById('admin-books-body');
const adminMessagesBody = document.getElementById('admin-messages-body');
const editBookModal = document.getElementById('edit-book-modal');
const editBookForm = document.getElementById('edit-book-form');
const addBookModal = document.getElementById('add-book-modal');
const addBookForm = document.getElementById('add-book-form');
let socket = null;

// --- INITIALIZATION ---
async function initAdminDashboard() {
  const session = getSession();
  if (!session || session.role !== 'admin') {
    return;
  }

  // Initial loads
  await loadDashboardStats();
  await loadAdminOrders();
  await loadManageBooks();
  await loadAdminMessages();

  // Socket Connection
  if (!socket) {
    socket = io(BOOKNEST_API_BASE);
    
    socket.on('connect', () => {
      console.log('Admin Dashboard connected to live socket!');
    });

    socket.on('new-order', (order) => {
      showToast('🚨 New Realtime Order Received!');
      
      // Update Stat Cards
      const revenueEl = document.getElementById('stat-revenue');
      const ordersEl = document.getElementById('stat-orders');
      
      if (revenueEl && ordersEl) {
        const currentRevenue = parseFloat(revenueEl.textContent.replace('L.E. ', '')) || 0;
        const currentOrders = parseInt(ordersEl.textContent) || 0;
        
        revenueEl.textContent = `L.E. ${currentRevenue + order.totalPrice}`;
        ordersEl.textContent = currentOrders + 1;
      }

      // Prepend to table
      if (adminOrdersBody) {
        if (adminOrdersBody.querySelector('td[colspan]')) {
          adminOrdersBody.innerHTML = '';
        }
        adminOrdersBody.insertAdjacentHTML('afterbegin', buildOrderRow(order));
      }
    });
  }
}

async function loadAdminMessages() {
  const session = getSession();
  if (!adminMessagesBody) return;

  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/contact`, {
      headers: { 'Authorization': `Bearer ${session.token}` },
    });
    if (!response.ok) throw new Error('Failed to load messages');

    const messages = await response.json();
    if (messages.length === 0) {
      adminMessagesBody.innerHTML = `<tr><td colspan="4" style="padding: 16px; text-align: center;">No messages yet.</td></tr>`;
      return;
    }

    adminMessagesBody.innerHTML = messages.map((message) => {
      const date = new Date(message.createdAt).toLocaleString();
      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 16px; font-size: 0.9rem;">${date}</td>
        <td style="padding: 16px; font-weight: 500;">${message.name}</td>
        <td style="padding: 16px;"><a href="mailto:${message.email}" style="color: var(--text);">${message.email}</a></td>
        <td style="padding: 16px; color: var(--muted);">${message.message}</td>
      </tr>
      `;
    }).join('');
  } catch (err) {
    adminMessagesBody.innerHTML = `<tr><td colspan="4" style="padding: 16px; text-align: center; color: red;">Error: ${err.message}</td></tr>`;
  }
}

// --- STATISTICS ---
async function loadDashboardStats() {
  const session = getSession();
  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/orders/stats`, {
      headers: { 'Authorization': `Bearer ${session.token}` }
    });
    if (!response.ok) throw new Error('Failed to load stats');
    
    const stats = await response.json();
    
    document.getElementById('stat-revenue').textContent = `L.E. ${stats.totalRevenue}`;
    document.getElementById('stat-orders').textContent = stats.totalOrders;
  } catch (err) {
    console.error('Stats Error:', err);
  }
}

// --- ORDERS ---
async function loadAdminOrders() {
  const session = getSession();
  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/orders`, {
      headers: { 'Authorization': `Bearer ${session.token}` }
    });

    if (!response.ok) throw new Error('Failed to load global orders');
    const orders = await response.json();
    
    if (orders.length === 0) {
      adminOrdersBody.innerHTML = `<tr><td colspan="6" style="padding: 16px; text-align: center;">No orders found.</td></tr>`;
    } else {
      adminOrdersBody.innerHTML = orders.map(buildOrderRow).join('');
    }
  } catch (err) {
    adminOrdersBody.innerHTML = `<tr><td colspan="6" style="padding: 16px; text-align: center; color: red;">Error: ${err.message}</td></tr>`;
  }
}

function buildOrderRow(order) {
  const d = new Date(order.createdAt);
  const dateStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
  const customerName = order.user ? order.user.name : (order.shippingAddress ? order.shippingAddress.fullName : 'Guest');
  const itemsText = order.items.map(i => `${i.quantity}x ${i.title}`).join(', ');
  
  return `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 16px; font-family: monospace; font-size: 0.85rem; color: var(--muted);">${order._id}</td>
      <td style="padding: 16px; font-size: 0.9rem;">${dateStr}</td>
      <td style="padding: 16px; font-weight: 500;">${customerName}</td>
      <td style="padding: 16px; color: var(--accent); font-weight: 600;">L.E. ${order.totalPrice} <br> <small style="color:var(--muted); font-weight:normal;">${order.paymentMethod === 'cash' ? 'COD' : 'Card'}</small></td>
      <td style="padding: 16px; font-size: 0.9rem;">${itemsText}</td>
      <td style="padding: 16px;">
        <span style="background: rgba(225, 29, 72, 0.1); color: var(--accent); padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: 600;">
          ${order.status.toUpperCase()}
        </span>
      </td>
    </tr>
  `;
}

// --- BOOK MANAGEMENT ---
async function loadManageBooks() {
  try {
    // adminView=true allows fetching inactive/hidden books
    const response = await fetch(`${BOOKNEST_API_BASE}/api/books?adminView=true&limit=100`);
    if (!response.ok) throw new Error('Failed to load books');
    
    const data = await response.json();
    const allBooks = data.books;
    
    document.getElementById('stat-books').textContent = allBooks.filter(b => b.isActive).length;

    if (allBooks.length === 0) {
      adminBooksBody.innerHTML = `<tr><td colspan="6" style="padding: 16px; text-align: center;">No books in catalog.</td></tr>`;
    } else {
      adminBooksBody.innerHTML = allBooks.map(buildBookRow).join('');
    }
  } catch (err) {
    adminBooksBody.innerHTML = `<tr><td colspan="6" style="padding: 16px; text-align: center; color: red;">Error: ${err.message}</td></tr>`;
  }
}

function buildBookRow(book) {
  const statusText = book.isActive ? 'Active' : 'Hidden';
  const statusStyle = book.isActive ? 'background: #dcfce7; color: #15803d;' : 'background: #fee2e2; color: #b91c1c;';

  return `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 16px; font-weight: 500;">${book.title}</td>
      <td style="padding: 16px; font-size: 0.9rem;">${book.author}</td>
      <td style="padding: 16px; font-weight: 600;">L.E. ${book.price}</td>
      <td style="padding: 16px;">
        <span style="padding: 4px 8px; background: var(--border); border-radius: 4px; font-size: 0.85rem;">
          ${book.stock} units
        </span>
      </td>
      <td style="padding: 16px;">
        <span style="padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 600; ${statusStyle}">
          ${statusText}
        </span>
      </td>
      <td style="padding: 16px; display: flex; gap: 8px;">
        <button class="btn btn-sm" onclick="openEditBookModal('${book._id}')" style="padding: 6px 12px; font-size: 0.8rem;">Edit</button>
        <button class="btn btn-sm btn-outline" onclick="confirmDeleteBook('${book._id}')" style="padding: 6px 12px; font-size: 0.8rem; color: #ef4444; border-color: #fecaca;">Delete</button>
      </td>
    </tr>
  `;
}

// --- ADD BOOK MODAL ---
window.openAddBookModal = () => {
    addBookModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    document.getElementById('add-book-title').focus();
};

document.getElementById('add-book-close').onclick = () => {
    addBookModal.classList.add('hidden');
    document.body.style.overflow = '';
};

addBookForm.onsubmit = async (e) => {
  e.preventDefault();
  const session = getSession();

  const payload = {
    title: document.getElementById('add-book-title').value,
    author: document.getElementById('add-book-author').value,
    price: parseFloat(document.getElementById('add-book-price').value),
    stock: parseInt(document.getElementById('add-book-stock').value),
    category: document.getElementById('add-book-category').value
  };

  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/books`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.token}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error('Failed to add book');
    
    showToast('Book successfully added to catalog!');
    addBookModal.classList.add('hidden');
    document.body.style.overflow = '';
    addBookForm.reset();
    
    // Sync UI
    loadManageBooks();
    if (typeof loadBooks === 'function') loadBooks(); // Update the main catalog too!
    
  } catch (err) {
    showToast('Error: ' + err.message);
  }
};

// --- EDIT BOOK MODAL ---
window.openEditBookModal = async (id) => {
  const session = getSession();
  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/books/${id}`);
    if (!response.ok) throw new Error('Failed to fetch book details');
    const book = await response.json();

    document.getElementById('edit-book-id').value = book._id;
    document.getElementById('edit-book-title').value = book.title;
    document.getElementById('edit-book-price').value = book.price;
    document.getElementById('edit-book-stock').value = book.stock;
    document.getElementById('edit-book-active').checked = book.isActive;

    editBookModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    document.getElementById('edit-book-price').focus();
  } catch (err) {
    showToast('Error: ' + err.message);
  }
};

document.getElementById('edit-book-close').onclick = () => {
    editBookModal.classList.add('hidden');
    document.body.style.overflow = '';
};

editBookForm.onsubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById('edit-book-id').value;
  const session = getSession();

  const data = {
    price: parseFloat(document.getElementById('edit-book-price').value),
    stock: parseInt(document.getElementById('edit-book-stock').value),
    isActive: document.getElementById('edit-book-active').checked
  };

  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/books/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) throw new Error('Update failed');
    
    showToast('Book updated successfully!');
    editBookModal.classList.add('hidden');
    document.body.style.overflow = '';
    
    loadManageBooks();
    if (typeof loadBooks === 'function') loadBooks(); 
  } catch (err) {
    showToast('Error: ' + err.message);
  }
};

// --- DELETE BOOK ---
window.confirmDeleteBook = async (id) => {
  if (!confirm('Are you sure you want to PERMANENTLY delete this book from the database? This cannot be undone.')) return;

  const session = getSession();
  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/books/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${session.token}` }
    });

    if (!response.ok) throw new Error('Delete failed');
    
    showToast('Book wiped from database successfully!');
    loadManageBooks();
    if (typeof loadBooks === 'function') loadBooks();
  } catch (err) {
    showToast('Error: ' + err.message);
  }
};

// --- DATA LISTENER ---
document.addEventListener('click', e => {
  const link = e.target.closest('a[data-page]');
  if (!link) return;

  const page = link.getAttribute('data-page');
  if (page === 'admin') {
    initAdminDashboard();
  }
});
