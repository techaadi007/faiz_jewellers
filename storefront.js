/* Storefront interactions. Catalogue and prices come from store-data.js. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const revealSelector = '.section-heading,.category-card,.product-card,.feature-copy,.feature-photo,.story-copy,.story img,.journal-grid a,.review-card,.detail-layout,.detail-related';
  let revealObserver;
  if ('IntersectionObserver' in window && !motion.matches) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-revealed');
        revealObserver.unobserve(el);
        // Leave the element visible once its entrance has finished.
        setTimeout(() => {
          el.classList.remove('will-reveal','is-revealed');
          el.classList.add('has-revealed');
        }, 1000);
      });
    }, { threshold:0, rootMargin:'0px 0px -8% 0px' });
    motion.addEventListener?.('change', () => {
      if (!motion.matches) return;
      revealObserver.disconnect();
      $$('.will-reveal').forEach(el => {
        el.classList.remove('will-reveal','is-revealed');
        el.classList.add('has-revealed');
      });
    });
  }
  function prepareReveals(root = document) {
    if (!revealObserver || motion.matches) return;
    $$(revealSelector, root).forEach((el, index) => {
      if (el.classList.contains('will-reveal') || el.classList.contains('has-revealed')) return;
      if (!el.getClientRects().length) return;
      // Keep the initial viewport visible and avoid hiding content above the fold.
      if (el.getBoundingClientRect().top < innerHeight * .92) {
        el.classList.add('has-revealed');
        return;
      }
      el.style.setProperty('--reveal-delay', (index % 4) * 55 + 'ms');
      el.classList.add('will-reveal');
      revealObserver.observe(el);
    });
  }
  const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const image = (p, large = false) => escape(large ? p.img.replace(/([?&])w=\d+/, '$1w=1600') : p.img);
  const fallback = './jewelry-placeholder.svg';
  const byId = id => products.find(p => p.id === Number(id));
  const wa = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  const storage = {
    get(key, defaultValue) { try { return JSON.parse(localStorage.getItem('faiz-' + key)) ?? defaultValue; } catch { return defaultValue; } },
    set(key, value) { try { localStorage.setItem('faiz-' + key, JSON.stringify(value)); } catch {} }
  };
  let wish = storage.get('wish', []);
  let bag = storage.get('bag', []);
  let recent = storage.get('recent', []);
  let localReviews = storage.get('reviews', []);
  if (!Array.isArray(wish)) wish = [];
  if (!Array.isArray(bag)) bag = [];
  if (!Array.isArray(recent)) recent = [];
  if (!Array.isArray(localReviews)) localReviews = [];
  wish = wish.filter(id => byId(id));
  bag = bag.filter(i => i && byId(i.id) && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 99);
  recent = recent.filter(id => byId(id)).slice(0, 8);

  // Editorial selections are configurable until sales and launch data are connected.
  const selections = { new:[4, 7, 11, 12, 2, 10], best:[1, 4, 9, 5], trending:[2, 5, 7, 9] };
  const tabs = [['all','All products'],['new','New arrivals'],['best','Bestsellers'],['collections','Collections'],['trending','Trending']];
  let tab = 'new', category = 'All', query = '', expanded = false, heroIndex = 0;
  let material = 'All', priceRange = 'All', listView = false;
  const heroes = [
    {id:4, title:'Jewellery with<br><em>royal presence.</em>', description:'Discover gold, diamonds and heritage-inspired pieces from the FAIZ JEWELLERS catalogue.', caption:'Bridal edit'},
    {id:1, title:'A study in<br><em>brilliance.</em>', description:'Explore solitaire rings and the details that make each setting distinctive.', caption:'Solitaire edit'},
    {id:9, title:'The art of<br><em>gold adornment.</em>', description:'Discover sculpted bangles and bracelets from the gold collection.', caption:'Gold edit'}
  ];
  let toastTimer;
  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function setImage(el, p, large = false) {
    if (!el || !p) return;
    el.onerror = () => { el.onerror = null; el.src = fallback; };
    el.src = large ? p.img.replace(/([?&])w=\d+/, '$1w=1600') : p.img;
    el.alt = p.name;
  }
  function hero() {
    const h = heroes[heroIndex], p = byId(h.id);
    $('#hero-title').innerHTML = h.title;
    $('#hero-description').textContent = h.description;
    setImage($('#hero-photo'), p, true);
    $('#hero-caption').textContent = `0${heroIndex + 1} · ${h.caption}`;
    $('#hero-index').textContent = `0${heroIndex + 1} / 0${heroes.length}`;
    $('#hero-progress').style.transform = `translateX(${heroIndex * 100}%)`;
    $('#hero-shop').dataset.category = p.category;
  }
  function categoryImage(name) { return products.find(p => p.category === name); }
  const categoryOrder = ['Bridal Necklaces','Solitaire Rings','Diamond Earrings','Gold Bangles'];
  const categories = [...new Set(products.map(p => p.category))].sort((a,b) => {
    const rank = name => categoryOrder.includes(name) ? categoryOrder.indexOf(name) : categoryOrder.length;
    return rank(a) - rank(b);
  });
  function renderCategories() {
    const list = expanded ? categories : categories.slice(0, 4);
    $('#category-grid').innerHTML = list.map((name,index) => {
      const p = categoryImage(name);
      return `<button class="category-card" data-category="${escape(name)}"><img loading="lazy" decoding="async" src="${image(p)}" alt=""><span class="category-index">${String(index+1).padStart(2,'0')}</span><span class="category-label"><b>${escape(name)}</b><small>Explore collection</small></span><span class="category-arrow">${icon('arrow')}</span></button>`;
    }).join('');
    $('#all-categories').innerHTML = (expanded ? 'Show fewer' : 'View all categories') + ' ' + icon('arrow');
    $('#all-categories').setAttribute('aria-expanded', String(expanded));
    $('#mega-links').innerHTML = categories.map(name => `<button data-category="${escape(name)}">${escape(name)}</button>`).join('');
    setImage($('#mega-image'), byId(4));
    prepareReveals($('#category-grid'));
  }
  function card(p) {
    const saved = wish.includes(p.id), discount = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
    return `<article class="product-card">
      <div class="product-image">
        <a href="#product/${encodeURIComponent(p.sku)}" aria-label="View ${escape(p.name)}"><img loading="lazy" decoding="async" src="${image(p)}" alt="${escape(p.name)}"></a>
        ${discount ? `<span class="discount">−${discount}%</span>` : ''}
        <button class="icon-button ${saved ? 'saved' : ''}" data-wish="${p.id}" aria-label="${saved ? 'Remove from' : 'Add to'} wishlist" aria-pressed="${saved}">${icon('heart')}</button>
        <button class="quick" data-quick="${p.id}">${icon('eye')} Quick view</button>
      </div>
      <div class="product-info"><p class="product-type"><span>${escape(p.category)}</span><span>${escape(p.sku)}</span></p>
        <h3 class="product-name"><a href="#product/${encodeURIComponent(p.sku)}">${escape(p.name)}</a></h3>
        <p class="price"><strong>${money(p.price)}</strong>${p.mrp > p.price ? `<del>${money(p.mrp)}</del>` : ''}</p>
        <p class="availability"><span class="availability-dot"></span> Enquire for availability</p>
        <button class="button" data-add="${p.id}">Add to bag ${icon('bag')}</button>
      </div>
    </article>`;
  }
  function renderTabs() {
    $('#tabs').innerHTML = tabs.map(([id, label]) => `<button data-tab="${id}" aria-pressed="${tab === id && category === 'All' && !query}">${label}</button>`).join('');
  }
  function renderCatalog() {
    let list = [...products];
    if (category !== 'All') list = list.filter(p => p.category === category);
    if (query) list = list.filter(p => [p.name,p.sku,p.category,p.material].join(' ').toLowerCase().includes(query));
    if (material !== 'All') list = list.filter(p => p.material === material);
    if (priceRange === 'low') list = list.filter(p => p.price < 25000);
    if (priceRange === 'mid') list = list.filter(p => p.price >= 25000 && p.price <= 75000);
    if (priceRange === 'high') list = list.filter(p => p.price > 75000);
    if (category === 'All' && !query && selections[tab]) {
      const ids = selections[tab];
      const matching = new Set(list.map(p => p.id));
      list = ids.map(byId).filter(p => p && matching.has(p.id));
    }
    const sort = $('#sort').value;
    if (sort === 'asc') list.sort((a,b) => a.price-b.price);
    if (sort === 'desc') list.sort((a,b) => b.price-a.price);
    if (sort === 'saving') list.sort((a,b) => (b.mrp-b.price)-(a.mrp-a.price));
    renderTabs();
    $('#result-count').textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
    const summary = $('#filter-summary');
    summary.hidden = category === 'All' && !query && material === 'All' && priceRange === 'All';
    summary.innerHTML = summary.hidden ? '' : `${list.length} pieces match your filters <button data-clear>Clear filters</button>`;
    $('#product-grid').classList.toggle('list-view',listView);
    $('#product-grid').innerHTML = list.length ? list.map(card).join('') : '<p class="empty">No pieces found. Clear the filter to explore the catalogue.</p>';
    prepareReveals($('#product-grid'));
  }
  function selectTab(value, scroll = false) {
    if (!tabs.some(([id]) => id === value)) return;
    tab = value; category = 'All'; query = ''; material = 'All'; priceRange = 'All';
    $('#material-filter').value = 'All'; $('#price-filter').value = 'All';
    if (value === 'collections') {
      tab = 'all';
      if (scroll) navigate('#collections');
    }
    renderCatalog();
    if (scroll && value !== 'collections') navigate('#catalog');
  }
  function selectCategory(name) {
    category = categories.includes(name) ? name : 'All';
    material = 'All'; priceRange = 'All';
    $('#material-filter').value = 'All'; $('#price-filter').value = 'All';
    query = ''; tab = 'all';
    renderCatalog(); closeMenu(); closeMega(); navigate('#catalog');
  }
  function navigate(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }
  function closeMega() {
    $('#mega-menu').hidden = true;
    $('#shop-toggle').setAttribute('aria-expanded', 'false');
  }
  function closeMenu() {
    $('#mobile-nav').hidden = true;
    $('#menu-toggle').setAttribute('aria-expanded','false');
  }
  function updateCounts() {
    const count = bag.reduce((sum,i) => sum+i.qty,0);
    for (const [id,n] of [['#bag-count',count],['#wish-count',wish.length]]) {
      $(id).textContent = n; $(id).hidden = !n;
    }
    storage.set('bag',bag); storage.set('wish',wish); storage.set('recent',recent);
  }
  function mini(p, controls = '') {
    return `<div class="mini-item"><a href="#product/${encodeURIComponent(p.sku)}" data-detail-link><img src="${image(p)}" alt=""></a><div><a href="#product/${encodeURIComponent(p.sku)}" data-detail-link><b>${escape(p.name)}</b></a><small>${money(p.price)}</small></div>${controls}</div>`;
  }
  function renderWish() {
    $('#wish-list').innerHTML = wish.length ? wish.map(id => mini(byId(id), `<button data-wish="${id}" aria-label="Remove from wishlist">Remove</button>`)).join('') : '<p class="empty">Save a piece using the heart on any product.</p>';
  }
  function renderBag() {
    $('#bag-list').innerHTML = bag.length ? bag.map(i => mini(byId(i.id), `<span class="qty"><button data-qty="${i.id}" data-delta="-1" aria-label="Decrease quantity">−</button>${i.qty}<button data-qty="${i.id}" data-delta="1" aria-label="Increase quantity">+</button></span><button data-remove="${i.id}" aria-label="Remove item">×</button>`)).join('') : '<p class="empty">Your bag is empty. Explore the catalogue to add a piece.</p>';
    const subtotal = bag.reduce((sum,i) => sum + byId(i.id).price*i.qty,0);
    const gst = Math.round(subtotal*.03);
    $('#bag-total').innerHTML = `<div class="specs"><div><span>Subtotal</span><b>${money(subtotal)}</b></div><div><span>Estimated GST (3%)</span><b>${money(gst)}</b></div><div><span>Estimated total</span><b>${money(subtotal+gst)}</b></div></div>
      <p class="availability">Confirm availability and delivery with the concierge.</p>
      <button class="button dark-button" data-checkout ${bag.length ? '' : 'disabled'}>Inquire on WhatsApp ${icon('arrow')}</button>
      ${bag.length ? `<p class="availability">Also explore: <a href="#product/${encodeURIComponent(products.find(p => !bag.some(i => i.id === p.id))?.sku || byId(bag[0].id).sku)}" data-detail-link>another catalogue piece</a></p>` : ''}`;
  }
  function refresh() {
    updateCounts(); renderWish(); renderBag();
    renderCatalog();
    $('#best-grid').innerHTML = selections.best.map(byId).filter(Boolean).map(card).join('');
    prepareReveals($('#best-grid'));
  }
  function add(id) {
    if (!byId(id)) return;
    const existing = bag.find(i => i.id === Number(id));
    if (existing) existing.qty = Math.min(99,existing.qty+1);
    else bag.push({id:Number(id),qty:1});
    refresh();
    closeDialogs();
    openDialog('bag-dialog');
  }
  function toggleWish(id) {
    id = Number(id); if (!byId(id)) return;
    const saved = wish.includes(id);
    wish = saved ? wish.filter(n => n !== id) : [...wish,id];
    refresh();
    $$('#detail-page [data-wish]').forEach(button => {
      const active = wish.includes(Number(button.dataset.wish));
      if (button.classList.contains('icon-button')) {
        button.classList.toggle('saved',active);
        button.setAttribute('aria-pressed',String(active));
        button.setAttribute('aria-label', (active ? 'Remove from' : 'Add to') + ' wishlist');
      } else {
        button.innerHTML = (active ? 'Remove from wishlist' : 'Save to wishlist') + ' ' + icon('heart');
      }
    });
    toast(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  }
  function openDialog(id) {
    const dialog = document.getElementById(id);
    if (!dialog || dialog.open) return;
    closeDialogs();
    closeMenu(); closeMega();
    if (id === 'search-dialog') {
      $('#search-input').value = ''; renderSearch('');
    }
    if (id === 'wish-dialog') renderWish();
    if (id === 'bag-dialog') renderBag();
    if (id === 'account-dialog') $('#recent-list').innerHTML = recent.length ? '<p>Recently viewed</p>' + recent.map(byId).filter(Boolean).map(p => mini(p)).join('') : '<p>No recently viewed pieces yet.</p>';
    dialog.setAttribute('aria-label', $('h2',dialog)?.textContent || 'Storefront dialog');
    dialog.showModal();
    if (id === 'search-dialog') $('#search-input').focus();
  }
  function closeDialogs() { $$('dialog[open]').forEach(d => d.close()); }
  function renderSearch(value) {
    const q = value.trim().toLowerCase();
    const found = q ? products.filter(p => [p.name,p.sku,p.category,p.material].join(' ').toLowerCase().includes(q)) : products.slice(0,4);
    $('#search-results').innerHTML = found.length ? found.map(p => mini(p)).join('') : '<p class="empty">No matching pieces.</p>';
  }
  function quick(id) {
    const p = byId(id); if (!p) return;
    let dialog = $('#quick-dialog');
    if (!dialog) {
      dialog = document.createElement('dialog'); dialog.id = 'quick-dialog'; dialog.className = 'panel'; document.body.append(dialog);
    }
    dialog.innerHTML = `<div class="panel-head"><h2>Quick view</h2><button class="icon-button close" aria-label="Close">${icon('close')}</button></div>
      <img src="${image(p)}" alt="${escape(p.name)}" style="width:100%;max-height:280px;object-fit:contain;background:var(--ivory)">
      <h3 class="product-name">${escape(p.name)}</h3><p class="price"><strong>${money(p.price)}</strong></p>
      <button class="button dark-button" data-add="${p.id}">Add to bag</button>
      <a class="text-link" data-detail-link href="#product/${encodeURIComponent(p.sku)}">Full details ${icon('arrow')}</a>`;
    openDialog('quick-dialog');
  }
  function detail(p) {
    recent = [p.id, ...recent.filter(id => id !== p.id)].slice(0,8); updateCounts();
    const related = products.filter(x => x.id !== p.id).sort((a,b) => Number(b.category === p.category)-Number(a.category === p.category)).slice(0,4);
    const previous = recent.filter(id => id !== p.id).map(byId).filter(Boolean).slice(0,4);
    $('#detail-page').innerHTML = `<p class="breadcrumb"><a href="#catalog">Catalogue</a> / ${escape(p.category)} / ${escape(p.sku)}</p>
      <div class="detail-layout">
        <div><button class="detail-image" aria-label="Zoom product image" aria-pressed="false"><img src="${image(p,true)}" alt="${escape(p.name)}"></button>
        <button class="thumb" aria-label="Show product image"><img src="${image(p)}" alt=""></button></div>
        <div class="detail-copy"><p class="eyebrow">${escape(p.category)} · ${escape(p.sku)}</p><h1 class="detail-title">${escape(p.name)}</h1>
        <p class="price"><strong>${money(p.price)}</strong>${p.mrp > p.price ? `<del>${money(p.mrp)}</del>` : ''}</p>
        <p>${escape(p.material)} jewellery. ${escape(p.weight)}.</p><p class="availability">Enquire for availability and delivery options.</p>
        <label>Quantity <select id="detail-qty" aria-label="Quantity">${Array.from({length:10},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label><br>
        <button class="button gold" data-detail-add="${p.id}">Add to bag ${icon('bag')}</button>
        <button class="button dark-button" data-buy="${p.id}">Buy now / inquire ${icon('arrow')}</button>
        <button class="text-link" data-wish="${p.id}">${wish.includes(p.id) ? 'Remove from wishlist' : 'Save to wishlist'} ${icon('heart')}</button>
        <div class="specs"><div><span>Purity</span><b>${escape(p.purity)}</b></div><div><span>Material</span><b>${escape(p.material)}</b></div><div><span>Weight</span><b>${escape(p.weight)}</b></div><div><span>Metal value</span><b>${money(p.metalCost)}</b></div>${p.stoneCost ? `<div><span>Stone value</span><b>${money(p.stoneCost)}</b></div>` : ''}<div><span>Making charges</span><b>${money(p.makingCost)}</b></div><div><span>Estimated GST (3%)</span><b>${money(Math.round(p.price*.03))}</b></div></div>
        </div>
      </div>
      <section class="detail-related"><h2>Related pieces</h2><div class="product-grid">${related.map(card).join('')}</div></section>
      ${previous.length ? `<section class="detail-related"><h2>Recently viewed</h2><div class="product-grid">${previous.map(card).join('')}</div></section>` : ''}`;
    $('#detail-page .detail-image').addEventListener('click', e => {
      const button = e.currentTarget, zoomed = button.classList.toggle('zoomed');
      button.setAttribute('aria-pressed',String(zoomed));
    });
    $('#detail-page .thumb').addEventListener('click', () => {
      const button = $('#detail-page .detail-image'); button.classList.remove('zoomed'); button.setAttribute('aria-pressed','false');
    });
  }
  function route() {
    const hash = location.hash;
    if (hash.startsWith('#product/')) {
      let sku; try { sku = decodeURIComponent(hash.slice(9)); } catch { sku = ''; }
      const p = products.find(x => x.sku === sku);
      if (p) {
        $('#home-content').hidden = true; $('#detail-page').hidden = false;
        detail(p); window.scrollTo({top:0,behavior:'instant'});
        requestAnimationFrame(() => prepareReveals($('#detail-page')));
        document.title = p.name + ' — FAIZ JEWELLERS'; return;
      }
      navigate('#catalog'); return;
    }
    $('#home-content').hidden = false; $('#detail-page').hidden = true;
    document.title = 'FAIZ JEWELLERS — Fine Jewellery';
    requestAnimationFrame(() => prepareReveals());
    if (hash && hash !== '#home') requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({block:'start'});
    });
    else if (hash === '#home') window.scrollTo({top:0,behavior:'smooth'});
  }
  function renderReviews() {
    const list = [...localReviews, ...reviews].slice(0,6).filter(r => r && typeof r.text === 'string');
    $('#review-list').innerHTML = list.map(r => `<article class="review-card"><span class="stars">${'★'.repeat(Math.max(1,Math.min(5,Number(r.rating)||5)))}</span><p>“${escape(r.text)}”</p><small>${escape(r.name)} · ${escape(r.city)}</small></article>`).join('');
    prepareReveals($('#review-list'));
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('button,a');
    if (!el) { if (!e.target.closest('.mega-wrap')) closeMega(); return; }
    if (el.id === 'shop-toggle') {
      const open = $('#mega-menu').hidden; $('#mega-menu').hidden = !open;
      el.setAttribute('aria-expanded',String(open)); return;
    }
    if (!el.closest('.mega-wrap')) closeMega();
    if (el.id === 'menu-toggle') {
      const open = $('#mobile-nav').hidden; $('#mobile-nav').hidden = !open;
      el.setAttribute('aria-expanded',String(open)); return;
    }
    if (el.dataset.open) { openDialog(el.dataset.open); return; }
    if (el.classList.contains('close')) { el.closest('dialog').close(); return; }
    if (el.dataset.category) { e.preventDefault(); selectCategory(el.dataset.category); return; }
    if (el.dataset.tab) {
      e.preventDefault();
      selectTab(el.dataset.tab, el.tagName === 'A' || el.dataset.tab === 'collections');
      closeMenu(); return;
    }
    if (el.dataset.wish) { toggleWish(el.dataset.wish); return; }
    if (el.dataset.add) { add(el.dataset.add); return; }
    if (el.dataset.quick) { quick(el.dataset.quick); return; }
    if (el.dataset.qty) {
      const item = bag.find(i => i.id === Number(el.dataset.qty));
      if (item) item.qty = Math.min(99,item.qty + Number(el.dataset.delta));
      bag = bag.filter(i => i.qty > 0); updateCounts(); renderBag(); return;
    }
    if (el.dataset.remove) { bag = bag.filter(i => i.id !== Number(el.dataset.remove)); updateCounts(); renderBag(); return; }
    if (el.dataset.detailAdd || el.dataset.buy) {
      const id = Number(el.dataset.detailAdd || el.dataset.buy), qty = Number($('#detail-qty').value);
      for (let n=0;n<qty;n++) {
        const item=bag.find(i=>i.id===id); if(item) item.qty=Math.min(99,item.qty+1); else bag.push({id,qty:1});
      }
      refresh(); openDialog('bag-dialog'); return;
    }
    if (el.hasAttribute('data-checkout') && bag.length) {
      const subtotal=bag.reduce((sum,i)=>sum+byId(i.id).price*i.qty,0);
      const lines=bag.map(i=>`${byId(i.id).name} (${byId(i.id).sku}) × ${i.qty}`);
      window.open(wa('Hello FAIZ JEWELLERS! I would like to inquire about:\n' + lines.join('\n') + '\nEstimated total including GST: ' + money(subtotal+Math.round(subtotal*.03)) + '\nPlease confirm availability and delivery.'),'_blank','noopener,noreferrer'); return;
    }
    if (el.hasAttribute('data-clear')) { selectTab('all'); return; }
    if (el.hasAttribute('data-detail-link')) { closeDialogs(); closeMenu(); return; }
    if (el.matches('a[href^="#"]')) { closeDialogs(); closeMenu(); closeMega(); }
  });
  $('#hero-prev').addEventListener('click', () => { heroIndex=(heroIndex+heroes.length-1)%heroes.length; hero(); });
  $('#hero-next').addEventListener('click', () => { heroIndex=(heroIndex+1)%heroes.length; hero(); });
  $('#all-categories').addEventListener('click', () => { expanded=!expanded; renderCategories(); });
  $('#view-all').addEventListener('click', () => selectTab('all'));
  $('#best-view').addEventListener('click', () => selectTab('best',true));
  $('#feature-shop').addEventListener('click', () => selectCategory('Bridal Necklaces'));
  $('#sort').addEventListener('change', renderCatalog);
  $('#filter-toggle').addEventListener('click', () => {
    const filters = $('#filters'); filters.hidden = !filters.hidden;
    $('#filter-toggle').setAttribute('aria-expanded',String(!filters.hidden));
  });
  $('#material-filter').insertAdjacentHTML('beforeend',[...new Set(products.map(p=>p.material))].map(m=>`<option value="${escape(m)}">${escape(m)}</option>`).join(''));
  $('#material-filter').addEventListener('change', e => { material=e.target.value; renderCatalog(); });
  $('#price-filter').addEventListener('change', e => { priceRange=e.target.value; renderCatalog(); });
  $('#layout-toggle').addEventListener('click', () => {
    listView=!listView;
    $('#layout-toggle').textContent=listView ? 'Grid view' : 'List view';
    $('#layout-toggle').setAttribute('aria-pressed',String(listView));
    renderCatalog();
  });
  $('#search-input').addEventListener('input', e => renderSearch(e.target.value));
  $('#account-wish').addEventListener('click', () => openDialog('wish-dialog'));
  $('#review-form').addEventListener('submit', e => {
    e.preventDefault(); const data=Object.fromEntries(new FormData(e.currentTarget));
    localReviews.unshift(data); storage.set('reviews',localReviews); renderReviews();
    e.currentTarget.reset(); closeDialogs(); toast('Review saved on this device');
  });
  document.addEventListener('keydown', e => { if(e.key==='Escape') { closeMega(); closeMenu(); } });
  document.addEventListener('click', e => {
    if (e.target.tagName === 'DIALOG') {
      const r=e.target.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) e.target.close();
    }
  });
  document.addEventListener('error', e => {
    if (e.target.tagName === 'IMG' && !e.target.src.endsWith('jewelry-placeholder.svg')) e.target.src=fallback;
  }, true);
  window.addEventListener('hashchange', route);
  if (matchMedia('(min-width: 901px) and (pointer: fine)').matches && !motion.matches) {
    let scheduled = false;
    addEventListener('scroll', () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        const heroImage = $('.hero-image');
        const rect = heroImage.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          heroImage.style.setProperty('--parallax', Math.max(-10,Math.min(10,-rect.top*.025)) + 'px');
        }
      });
    }, {passive:true});
  }
  setImage($('#feature-image'),byId(6),true);
  setImage($('#story-image'),byId(9),true);
  $('#journal-grid').innerHTML = [1,7,10,11].map(byId).filter(Boolean).map(p => `<a href="#product/${encodeURIComponent(p.sku)}" aria-label="View ${escape(p.name)}"><img loading="lazy" decoding="async" src="${image(p)}" alt="${escape(p.name)}"></a>`).join('');
  $('#footer-wa').href=wa('Hello FAIZ JEWELLERS! I would like to inquire about your jewellery.');
  $('#updates-link').href=wa('Hello FAIZ JEWELLERS! I would like to request collection updates.');
  try {
    const social = new URL(SOCIAL_URL);
    if (social.protocol === 'https:' && ['instagram.com','www.instagram.com'].includes(social.hostname)) {
      $('#social-link').href=social.href; $('#social-link').hidden=false;
    }
  } catch {}
  hero(); renderCategories(); refresh(); renderReviews(); route();
  prepareReveals();
})();
