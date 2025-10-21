// DOM references
const cartCount = document.getElementById('cart');
const offcanvasBody = document.getElementById('offcanvas-body');
const container = document.getElementById('product-container');

let cart = [];

// 1️⃣ Fetch product data and render product cards
fetch('./products.json')
  .then(res => {
    if (!res.ok) throw new Error('Failed to fetch products.json');
    return res.json();
  })
  .then(data => {
    const products = data.products;

    // Render cards dynamically using map()
    container.innerHTML = products.map(product => `
      <div class="col-md-4">
        <div class="card h-100">
          <img src="${product.image}" class="card-img-top" alt="${product.name}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${product.name}</h5>
            <p class="price">$${product.price}</p>
            <p class="card-text">${product.description}</p>
            <button class="btn btn-primary mt-auto add-to-cart"
              data-product="${product.name}"
              data-price="${product.price}"
              data-image="${product.image}">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    `).join('');

    // Initialize Add to Cart functionality
    initCartLogic();
  })
  .catch(err => {
    console.error('Error fetching products.json:', err);
    container.innerHTML = '<p class="text-danger">Failed to load products.</p>';
  });

// 2️⃣ Add to Cart logic
function initCartLogic() {
  const addToCartButtons = document.querySelectorAll('.add-to-cart');

  addToCartButtons.forEach(button => {
    button.addEventListener('click', () => {
      const name = button.dataset.product;
      const price = parseFloat(button.dataset.price);
      const image = button.dataset.image;

      // Check if product already in cart
      const existing = cart.find(item => item.name === name);
      if (existing) {
        existing.quantity++;
      } else {
        cart.push({ name, price, image, quantity: 1 });
        updateButtonState(name, true);
      }

      renderCart();
    });
  });
}

// 3️⃣ Render cart in offcanvas
function renderCart() {
  offcanvasBody.innerHTML = '';

  if (cart.length === 0) {
    offcanvasBody.innerHTML = '<p>Your cart is empty.</p>';
    cartCount.textContent = 0;
    return;
  }

  cart.forEach((item, index) => {
    const itemDiv = document.createElement('div');
    itemDiv.classList.add('d-flex', 'align-items-center', 'justify-content-between', 'border-bottom', 'pb-2', 'mb-2');
    itemDiv.innerHTML = `
      <div class="d-flex align-items-center">
        <img src="${item.image}" alt="${item.name}" width="50" height="50" class="rounded me-3">
        <div>
          <strong>${item.name}</strong><br>
          <span class="text-success">$${item.price}</span>
        </div>
      </div>
      <div class="d-flex align-items-center">
        <button class="btn btn-sm btn-outline-secondary decrease" data-index="${index}">-</button>
        <span class="mx-2 fw-bold">${item.quantity}</span>
        <button class="btn btn-sm btn-outline-secondary increase" data-index="${index}">+</button>
        <button class="btn btn-sm btn-danger ms-2 remove-item" data-index="${index}">🗑</button>
      </div>
    `;
    offcanvasBody.appendChild(itemDiv);
  });

  // Update total and badge
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);

  const totalDiv = document.createElement('div');
  totalDiv.classList.add('mt-3', 'fw-bold', 'text-end');
  totalDiv.textContent = `Total: $${total.toFixed(2)}`;
  offcanvasBody.appendChild(totalDiv);

  // Event listeners for +, -, and remove buttons
  document.querySelectorAll('.increase').forEach(btn =>
    btn.addEventListener('click', e => {
      const index = e.target.dataset.index;
      cart[index].quantity++;
      renderCart();
    })
  );

  document.querySelectorAll('.decrease').forEach(btn =>
    btn.addEventListener('click', e => {
      const index = e.target.dataset.index;
      if (cart[index].quantity > 1) {
        cart[index].quantity--;
      } else {
        updateButtonState(cart[index].name, false);
        cart.splice(index, 1);
      }
      renderCart();
    })
  );

  document.querySelectorAll('.remove-item').forEach(btn =>
    btn.addEventListener('click', e => {
      const index = e.target.dataset.index;
      updateButtonState(cart[index].name, false);
      cart.splice(index, 1);
      renderCart();
    })
  );
}

// 4️⃣ Update Add to Cart button state
function updateButtonState(productName, inCart) {
  const buttons = document.querySelectorAll('.add-to-cart');
  buttons.forEach(btn => {
    if (btn.dataset.product === productName) {
      if (inCart) {
        btn.textContent = 'In Cart';
        btn.classList.replace('btn-primary', 'btn-success');
        btn.disabled = true;
      } else {
        btn.textContent = 'Add to Cart';
        btn.classList.replace('btn-success', 'btn-primary');
        btn.disabled = false;
      }
    }
  });
}
