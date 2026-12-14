const limit = 10;
const prev_btn = document.querySelector('#prev')
const next_btn = document.querySelector('#next')
const products = document.querySelector('#products');
const status = document.querySelector('#status');

const loginSectionEl = document.getElementById('login-section');
const catalogSectionEl = document.getElementById('catalog-section');
const userBoxEl = document.getElementById('user-box');
const userNameEl = document.getElementById('user-name');
const loginForm = document.getElementById('login-form');
const loginInput = document.getElementById('login-input');
const passwordInput = document.getElementById('password-input');
const loginErrorEl = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');

let page = 1;

function showData(product) {
  return `
    <li class="product">
    <div class="product-thumb"></div>
    <div class="product-info">
      <div class="product-top">
        <h2 class="product-title">${product.name}</h2>
      </div>
      <p class="product-desc">${product.description}</p>
      <dl class="product-specs">
        <div><dt>SKU</dt><dd>${product.sku}</dd></div>
        <div><dt>Rating</dt><dd>${product.rating_average} / 5 (${product.rating_count})</dd></div>
        <div><dt>Weight</dt><dd>${product.weight} kg</dd></div>
      </dl>
    </div>
    <div class="product-side">
      <p class="price">$${product.sale_price ?? product.price}</p>
      <p class="stock in-stock">In stock · ${product.stock_quantity} pcs</p>
      <button type="button" class="btn btn-primary">Add to wishlist</button>
    </div>
  </li>
  `
;};


async function fetchData() {
  const response = await fetch(`/api/products?page=${page}&limit=${limit}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  if (response.status === 401) {
    logout();
    return;
  }
  if (!response.ok) {
    status.textContent = 'failed load items';
    return;
  }

  const {data, pagination} = await response.json()

  let html = ''
  for (const product of data) {
    html = html + showData(product);
  }

  products.innerHTML = html;
  status.textContent = `Showing ${data.length} of ${pagination.total} products`;
  document.querySelector('.page-info').textContent = `${pagination.page} / ${pagination.totalPages}`
  prev_btn.disabled = !pagination.hasPrev
  next_btn.disabled = !pagination.hasNext
}

function getLoginFromToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.login;
  } catch (error) {
    return null;
  }
}

function showLogin() {
  loginSectionEl.hidden = false;
  catalogSectionEl.hidden = true;
  userBoxEl.hidden = true;
}

function showCatalog() {
  const login = getLoginFromToken(localStorage.getItem('token'));
  if (!login) {
    logout();
    return;
  }

  loginSectionEl.hidden = true;
  catalogSectionEl.hidden = false;
  userBoxEl.hidden = false;
  userNameEl.textContent = login;

  fetchData();
}

function logout() {
  localStorage.removeItem('token');
  showLogin();
}

async function onLoginFormSubmitted(event) {
  event.preventDefault();

  const response = await fetch('/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: loginInput.value, password: passwordInput.value })
  });

  if (!response.ok) {
    loginErrorEl.textContent = 'wrong login or password';
    return;
  }
  const { token } = await response.json();
  localStorage.setItem('token', token);
  showCatalog();
}

prev_btn.addEventListener('click', () => {
  page--;
  fetchData();
});

next_btn.addEventListener('click', () => {
  page++;
  fetchData();
});

loginForm.addEventListener('submit', onLoginFormSubmitted);
logoutBtn.addEventListener('click', logout);

if (localStorage.getItem('token')) {
  showCatalog();
} else {
  showLogin();
}
