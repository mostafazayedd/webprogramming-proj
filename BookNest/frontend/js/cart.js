// ============================================================
//  cart.js  Cart state + UI + sidebar (API Integrated)
// ============================================================
let cart = [];

function addToCart(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
    showToast(`Added another "${book.title}"`);
  } else {
    cart.push({ ...book, qty: 1 });
    showToast(`"${book.title}" added to cart`);
  }

  updateCartUI();
  bounceBadge();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById('cart-count').textContent = count;
  document.getElementById('cart-total').textContent = `L.E. ${total}`;

  const cartItemsEl = document.getElementById('cart-items');

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Nothing here yet. Go find a book!</p>';
    return;
  }

  cartItemsEl.innerHTML = cart.map(item => {
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.title}</h4>
          <p>L.E. ${item.price} &times; ${item.qty}</p>
        </div>
        <button class="remove-item" onclick="removeFromCart('${item.id}')" title="Remove">&times;</button>
      </div>
    `;
  }).join('');
}

function bounceBadge() {
  const badge = document.getElementById('cart-count');
  badge.style.transform = 'scale(1.2)';
  setTimeout(() => badge.style.transform = 'scale(1)', 200);
}

// --- Sidebar open / close ---
function openCart() {
  document.getElementById('cart-sidebar').classList.add('open');
  document.getElementById('cart-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cart-sidebar').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('cart-btn').addEventListener('click', openCart);
document.getElementById('cart-close').addEventListener('click', closeCart);
document.getElementById('cart-overlay').addEventListener('click', closeCart);

// Checkout
document.getElementById('checkout-btn').addEventListener('click', async () => {
  if (cart.length === 0) {
    showToast('Your cart is empty!');
    return;
  }

  const session = getSession();
  if (!session || !session.token) {
    closeCart();
    showPage('signin');
    showToast('Please sign in to place an order.');
    return;
  }

  if (
    !session.shippingAddress ||
    !session.shippingAddress.phone ||
    !session.shippingAddress.city ||
    !session.shippingAddress.address
  ) {
    showToast('Please complete shipping details in signup before checkout.');
    return;
  }

  try {
    const payload = {
      items: cart.map(item => ({ book: item.id, quantity: item.qty })),
      shippingAddress: {
        fullName: session.name,
        phone: session.shippingAddress.phone,
        city: session.shippingAddress.city,
        address: session.shippingAddress.address
      },
      shippingMethod: 'standard',
      paymentMethod: document.getElementById('payment-method-select').value
    };

    const response = await fetch(`${BOOKNEST_API_BASE}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.token}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to place order.');
    }

    closeCart();
    cart = [];
    updateCartUI();
    showToast('Order Placed! Thank you.');
  } catch (err) {
    showToast(err.message || 'An error occurred while placing order.');
  }
});
