// Shared script for products and cart pages
const PRODUCTS = [
  { id: 'p1', name: 'ZZ Plant', price: 24.99, category: 'Low Light', img: 'https://images.unsplash.com/photo-1524594154902-1c3a1d3d1c11?auto=format&fit=crop&w=800&q=60' },
  { id: 'p2', name: 'Snake Plant', price: 19.99, category: 'Air Purifying', img: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=60' },
  { id: 'p3', name: 'Peace Lily', price: 22.50, category: 'Air Purifying', img: 'https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=60' },
  { id: 'p4', name: 'Jade Plant', price: 15.00, category: 'Succulents', img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=60' },
  { id: 'p5', name: 'Aloe Vera', price: 12.75, category: 'Succulents', img: 'https://images.unsplash.com/photo-1453227588063-bb302b62f50b?auto=format&fit=crop&w=800&q=60' },
  { id: 'p6', name: 'Pothos', price: 14.25, category: 'Low Light', img: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=60' }
];

function readCart(){
  try{ return JSON.parse(localStorage.getItem('gh_cart')||'{}') }catch(e){return {}}
}
function writeCart(cart){ localStorage.setItem('gh_cart', JSON.stringify(cart)); updateCartCount(); }

function updateCartCount(){
  const cart = readCart();
  const total = Object.values(cart).reduce((s,v)=>s+v,0);
  const els = document.querySelectorAll('#cart-count');
  els.forEach(el=>el.textContent = total);
}

function renderProducts(){
  // place products into their category containers
  const containers = {
    'Low Light': document.getElementById('cat-low-light'),
    'Air Purifying': document.getElementById('cat-air'),
    'Succulents': document.getElementById('cat-succulents')
  };

  PRODUCTS.forEach(p=>{
    const card = document.createElement('div'); card.className='product';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <div class="name">${p.name}</div>
      <div class="price">$${p.price.toFixed(2)}</div>
    `;

    const btn = document.createElement('button'); btn.textContent='Add to Cart';
    btn.addEventListener('click', ()=>{
      const cart = readCart();
      cart[p.id] = (cart[p.id]||0) + 1;
      writeCart(cart);
      btn.disabled = true;
    });

    // disable if already in cart
    const cartNow = readCart();
    if(cartNow[p.id]) btn.disabled = true;

    card.appendChild(btn);
    const container = containers[p.category];
    if(container) container.appendChild(card);
  });
}

function setupProductPage(){
  renderProducts();
  updateCartCount();
}

function renderCartPage(){
  const cart = readCart();
  const itemsEl = document.getElementById('cart-items');
  itemsEl.innerHTML='';

  const rows = Object.keys(cart).map(id=>{
    const product = PRODUCTS.find(p=>p.id===id);
    return { product, qty: cart[id] };
  });

  if(rows.length===0){ itemsEl.innerHTML='<p>Your cart is empty.</p>'; }

  rows.forEach(row=>{
    const el = document.createElement('div'); el.className='cart-item';
    el.innerHTML = `
      <img src="${row.product.img}" alt="${row.product.name}">
      <div class="info">
        <div class="name">${row.product.name}</div>
        <div class="price">$${row.product.price.toFixed(2)}</div>
      </div>
    `;

    const controls = document.createElement('div'); controls.className='qty-controls';

    const dec = document.createElement('button'); dec.className='small-btn'; dec.textContent='-';
    dec.addEventListener('click', ()=>{
      const c = readCart();
      c[row.product.id] = Math.max(0, (c[row.product.id]||0) - 1);
      if(c[row.product.id]===0) delete c[row.product.id];
      writeCart(c); renderCartPage();
    });

    const qty = document.createElement('span'); qty.textContent = row.qty;

    const inc = document.createElement('button'); inc.className='small-btn'; inc.textContent='+';
    inc.addEventListener('click', ()=>{
      const c = readCart(); c[row.product.id] = (c[row.product.id]||0)+1; writeCart(c); renderCartPage();
    });

    const del = document.createElement('button'); del.className='small-btn'; del.textContent='Delete';
    del.addEventListener('click', ()=>{
      const c = readCart(); delete c[row.product.id]; writeCart(c); renderCartPage();
    });

    controls.appendChild(dec); controls.appendChild(qty); controls.appendChild(inc); controls.appendChild(del);
    el.appendChild(controls);

    itemsEl.appendChild(el);
  });

  // totals
  const totalItems = rows.reduce((s,r)=>s+r.qty,0);
  const totalCost = rows.reduce((s,r)=>s + r.qty * r.product.price,0);
  const elItems = document.getElementById('total-items');
  const elCost = document.getElementById('total-cost');
  if(elItems) elItems.textContent = totalItems;
  if(elCost) elCost.textContent = totalCost.toFixed(2);

  updateCartCount();

  const checkout = document.getElementById('checkout');
  if(checkout) checkout.onclick = ()=>alert('Checkout Coming Soon');
}

// initialize depending on page
document.addEventListener('DOMContentLoaded', ()=>{
  updateCartCount();
  if(document.getElementById('cat-low-light')) setupProductPage();
  if(document.getElementById('cart-items')) renderCartPage();
});
