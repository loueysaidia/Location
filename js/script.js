/* ============================================================
   L&A LOCATION — script.js
   Global JavaScript: navbar, hero, filters, forms, admin
   ============================================================ */

/* ── Page Loader ── */
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 1400);
  }
});

/* ── Navbar scroll effect ── */
const navbar = document.querySelector('.navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });
}

/* ── Mobile menu ── */
const hamburger = document.querySelector('.hamburger');
const navMobile = document.querySelector('.nav-mobile');
if (hamburger && navMobile) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navMobile.classList.toggle('open');
    document.body.style.overflow = navMobile.classList.contains('open') ? 'hidden' : '';
  });
  navMobile.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navMobile.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ── Hero Slideshow ── */
(function initSlideshow() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots   = document.querySelectorAll('.hero-dot');
  if (!slides.length) return;

  let current = 0;
  let timer;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); startTimer(); }));

  // Init
  slides[0]?.classList.add('active');
  dots[0]?.classList.add('active');
  startTimer();
})();

/* ── Active nav link ── */
(function markActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

/* ── Intersection Observer (fade in on scroll) ── */
(function initScrollReveal() {
  const els = document.querySelectorAll('.car-card, .feature-item, .testimonial-card, .stat-card, .info-step');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.animationDelay = `${i * 0.06}s`;
    io.observe(el);
  });
})();

/* ============================================================
   CARS PAGE — Filtering & Rendering
   ============================================================ */
let allCars = [];

async function loadCars(containerSelector, limit = null) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  container.innerHTML = buildSkeletons(limit || 6);

  try {
    const res  = await fetch('backend/get_cars.php');
    const cars = await res.json();
    allCars = cars;
    renderCars(cars.slice(0, limit || cars.length), container);
  } catch (err) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="icon">🚗</div>
        <p>Impossible de charger les voitures. Vérifiez la connexion à la base de données.</p>
      </div>`;
  }
}

function buildSkeletons(n) {
  return Array(n).fill('').map(() => `
    <div class="car-card">
      <div class="skeleton" style="height:220px;border-radius:0"></div>
      <div style="padding:1.5rem;display:flex;flex-direction:column;gap:.8rem">
        <div class="skeleton" style="height:12px;width:40%;border-radius:6px"></div>
        <div class="skeleton" style="height:20px;width:70%;border-radius:6px"></div>
        <div class="skeleton" style="height:12px;width:60%;border-radius:6px"></div>
        <div class="skeleton" style="height:38px;border-radius:8px;margin-top:.5rem"></div>
      </div>
    </div>`).join('');
}

function renderCars(cars, container) {
  if (!cars.length) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="icon">🔍</div>
        <p>Aucune voiture trouvée avec ces filtres.</p>
      </div>`;
    return;
  }

  container.innerHTML = cars.map(car => `
    <div class="car-card" data-id="${car.id}" data-brand="${car.brand}" data-price="${car.price_per_day}">
      <div class="car-card-img">
        ${car.image_url
          ? `<img src="${car.image_url}" loading="lazy" alt="${car.brand} ${car.name}">`
          : `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,#1a1a2e,#16213e);gap:.5rem">
               <span style="font-size:3rem">🚗</span>
               <span style="font-size:.75rem;color:var(--white-dim);letter-spacing:.05em">Aucune photo</span>
             </div>`
        }
        <div class="car-card-img-overlay"></div>
        <span class="car-badge ${car.available ? 'available' : 'rented'}">
          ${car.available ? '● Disponible' : '● Louée'}
        </span>
        <div class="car-price-tag">${Number(car.price_per_day).toLocaleString('fr-FR')} DA<span>/jour</span></div>
      </div>
      <div class="car-card-body">
        <div class="car-brand">${car.brand}</div>
        <div class="car-name">${car.name}</div>
        <div class="car-specs">
          <div class="car-spec"><span class="car-spec-icon">⛽</span>${car.fuel}</div>
          <div class="car-spec"><span class="car-spec-icon">⚙️</span>${car.transmission}</div>
          <div class="car-spec"><span class="car-spec-icon">📅</span>${car.year || '2024'}</div>
        </div>
      </div>
      <div class="car-card-footer">
        <a href="reservation.html?car=${car.id}" class="btn btn-gold btn-sm ${!car.available ? 'disabled-btn' : ''}">
          ${car.available ? '🔑 Réserver' : '⏳ Indisponible'}
        </a>
      </div>
    </div>
  `).join('');
}

/* ── Filters ── */
function initFilters() {
  const brandFilter = document.getElementById('filter-brand');
  const priceFilter = document.getElementById('filter-price');
  const fuelFilter  = document.getElementById('filter-fuel');
  const searchInput = document.getElementById('filter-search');
  const filterBtns  = document.querySelectorAll('.filter-btn[data-filter]');
  const carsGrid    = document.getElementById('cars-grid');
  if (!carsGrid) return;

  function applyFilters() {
    let filtered = [...allCars];

    const brand  = brandFilter?.value;
    const price  = priceFilter?.value;
    const fuel   = fuelFilter?.value;
    const search = searchInput?.value.toLowerCase().trim();

    if (brand)  filtered = filtered.filter(c => c.brand === brand);
    if (fuel)   filtered = filtered.filter(c => c.fuel  === fuel);
    if (search) filtered = filtered.filter(c =>
      c.name.toLowerCase().includes(search) || c.brand.toLowerCase().includes(search)
    );

    if (price === 'asc')  filtered.sort((a,b) => a.price_per_day - b.price_per_day);
    if (price === 'desc') filtered.sort((a,b) => b.price_per_day - a.price_per_day);

    // Availability filter
    const activeBtn = document.querySelector('.filter-btn.active[data-filter]');
    if (activeBtn?.dataset.filter === 'available')
      filtered = filtered.filter(c => c.available);
    if (activeBtn?.dataset.filter === 'rented')
      filtered = filtered.filter(c => !c.available);

    renderCars(filtered, carsGrid);
  }

  brandFilter?.addEventListener('change', applyFilters);
  priceFilter?.addEventListener('change', applyFilters);
  fuelFilter?.addEventListener('change',  applyFilters);
  searchInput?.addEventListener('input',  applyFilters);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters();
    });
  });

  // Populate brand dropdown dynamically after cars load
  function populateBrandFilter() {
    if (!brandFilter || !allCars.length) return;
    const brands = [...new Set(allCars.map(c => c.brand))].sort();
    brands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b; opt.textContent = b;
      brandFilter.appendChild(opt);
    });
  }

  // Watch for allCars to be populated
  const waitForCars = setInterval(() => {
    if (allCars.length) { populateBrandFilter(); clearInterval(waitForCars); }
  }, 300);
}

/* ============================================================
   RESERVATION FORM
   ============================================================ */
async function loadCarsForSelect(selectEl) {
  if (!selectEl) return;
  try {
    const res  = await fetch('backend/get_cars.php');
    const cars = await res.json();
    selectEl.innerHTML = '<option value="">— Choisir une voiture —</option>' +
          cars.map(c => `<option value="${c.id}">${c.brand} ${c.name} — ${Number(c.price_per_day).toLocaleString('fr-FR')} DA/jr</option>`)
          .join('');

    // Pre-select from URL param
    const params = new URLSearchParams(window.location.search);
    const carId  = params.get('car');
    if (carId) selectEl.value = carId;
  } catch {}
}

function initReservationForm() {
  const form = document.getElementById('reservation-form');
  if (!form) return;

  const carSelect = form.querySelector('#car-select');
  loadCarsForSelect(carSelect);

  // Date min = today
  const today = new Date().toISOString().split('T')[0];
  form.querySelector('#start-date')?.setAttribute('min', today);
  form.querySelector('#end-date')?.setAttribute('min', today);

  form.querySelector('#start-date')?.addEventListener('change', function() {
    const endDate = form.querySelector('#end-date');
    if (endDate && this.value) endDate.setAttribute('min', this.value);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('.form-submit');
    const alertOk  = document.getElementById('alert-success');
    const alertErr = document.getElementById('alert-error');

    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Envoi en cours...';
    alertOk?.classList.remove('show');
    alertErr?.classList.remove('show');

    const data = new FormData(form);

    try {
      const res  = await fetch('backend/add_reservation.php', { method: 'POST', body: data });
      const json = await res.json();

      if (json.success) {
        alertOk?.classList.add('show');
        form.reset();
        loadCarsForSelect(carSelect);
      } else {
        if (alertErr) alertErr.textContent = '❌ ' + (json.message || 'Erreur lors de la réservation.');
        alertErr?.classList.add('show');
      }
    } catch (err) {
      if (alertErr) alertErr.textContent = '❌ Impossible de contacter le serveur.';
      alertErr?.classList.add('show');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = '🔑 Confirmer la réservation';
    }
  });
}

/* ============================================================
   ADMIN DASHBOARD
   ============================================================ */
function initAdmin() {
  const adminMain = document.querySelector('.admin-main');
  if (!adminMain) return;

  // Section switching
  const navLinks = document.querySelectorAll('.admin-nav-link[data-section]');
  const sections = document.querySelectorAll('.admin-section');

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active'));
      link.classList.add('active');
      document.getElementById(link.dataset.section)?.classList.add('active');
    });
  });

  loadStats();
  loadReservationsTable();
  loadCarsTable();
  initAddCarForm();
}

async function loadStats() {
  try {
    const [carsRes, reservRes] = await Promise.all([
      fetch('backend/get_cars.php'),
      fetch('backend/get_reservations.php')
    ]);
    const cars   = await carsRes.json();
    const reservs = await reservRes.json();

    const total       = cars.length;
    const available   = cars.filter(c => c.available).length;
    const rented      = total - available;
    const totalReserv = reservs.length;

    document.getElementById('stat-total-cars')?.setAttribute('data-target', total);
    document.getElementById('stat-available')?.setAttribute('data-target', available);
    document.getElementById('stat-rented')?.setAttribute('data-target', rented);
    document.getElementById('stat-reservations')?.setAttribute('data-target', totalReserv);

    // Animate counters
    document.querySelectorAll('[data-target]').forEach(el => {
      animateCounter(el, parseInt(el.dataset.target));
    });
  } catch {}
}

function animateCounter(el, target) {
  let start = 0;
  const duration = 1000;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start);
    if (start >= target) clearInterval(timer);
  }, 16);
}

async function loadReservationsTable() {
  const tbody = document.getElementById('reservations-tbody');
  if (!tbody) return;

  try {
    const res    = await fetch('backend/get_reservations.php');
    const reservs = await res.json();

    if (!reservs.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--white-dim);padding:2rem">Aucune réservation</td></tr>`;
      return;
    }

    tbody.innerHTML = reservs.map((r, i) => `
      <tr>
        <td><strong>#${String(i+1).padStart(3,'0')}</strong></td>
        <td><strong>${r.client_name}</strong><br><span style="font-size:.78rem">${r.phone}</span></td>
        <td>${r.car_brand ? r.car_brand + ' ' + r.car_name : 'Voiture #' + r.car_id}</td>
        <td>${formatDate(r.start_date)}</td>
        <td>${formatDate(r.end_date)}</td>
        <td><span class="car-badge available" style="position:static;display:inline-block">✓ Confirmée</span></td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--white-dim);padding:2rem">Erreur de chargement</td></tr>`;
  }
}

async function loadCarsTable() {
  const tbody = document.getElementById('cars-manage-tbody');
  if (!tbody) return;

  try {
    const res  = await fetch('backend/get_cars.php');
    const cars = await res.json();

    if (!cars.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--white-dim);padding:2rem">Aucune voiture</td></tr>`;
      return;
    }

    tbody.innerHTML = cars.map(car => `
      <tr>
        <td><strong>${car.brand}</strong></td>
        <td>${car.name}</td>
        <td>${Number(car.price_per_day).toLocaleString('fr-FR')} DA</td>
        <td>${car.fuel} / ${car.transmission}</td>
        <td><span class="car-badge ${car.available ? 'available' : 'rented'}" style="position:static;display:inline-block">
          ${car.available ? '● Dispo' : '● Louée'}</span></td>
        <td><button class="btn-delete" onclick="deleteCar(${car.id})">🗑 Supprimer</button></td>
      </tr>
    `).join('');
  } catch {}
}

async function deleteCar(id) {
  if (!confirm('Êtes-vous sûr de vouloir supprimer cette voiture ?')) return;

  const data = new FormData();
  data.append('id', id);

  try {
    const res  = await fetch('backend/delete_car.php', { method: 'POST', body: data });
    const json = await res.json();
    if (json.success) {
      loadCarsTable();
      loadStats();
      showAdminAlert('✅ Voiture supprimée avec succès.');
    } else {
      showAdminAlert('❌ Erreur lors de la suppression.', 'error');
    }
  } catch {
    showAdminAlert('❌ Impossible de contacter le serveur.', 'error');
  }
}

function initAddCarForm() {
  const form = document.getElementById('add-car-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn  = form.querySelector('button[type="submit"]');
    const data = new FormData(form);

    btn.disabled    = true;
    btn.textContent = '⏳ Ajout en cours...';

    try {
      const res  = await fetch('backend/add_car.php', { method: 'POST', body: data });
      const json = await res.json();

      if (json.success) {
        form.reset();
        // Reset file upload preview if function exists
        if (typeof resetUploadArea === 'function') resetUploadArea();
        loadCarsTable();
        loadStats();
        showAdminAlert('✅ Voiture ajoutée avec succès !');
        // Switch to cars table to see the new car
        document.querySelector('[data-section="sec-cars"]')?.click();
      } else {
        showAdminAlert('❌ ' + (json.message || 'Erreur lors de l\'ajout.'), 'error');
      }
    } catch {
      showAdminAlert('❌ Impossible de contacter le serveur.', 'error');
    } finally {
      btn.disabled    = false;
      btn.textContent = '➕ Ajouter la voiture';
    }
  });
}

function showAdminAlert(msg, type = 'success') {
  const existing = document.getElementById('admin-alert');
  if (existing) existing.remove();

  const div = document.createElement('div');
  div.id = 'admin-alert';
  div.style.cssText = `
    position:fixed; bottom:2rem; right:2rem; z-index:9999;
    padding: 1rem 1.5rem;
    background: ${type === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'};
    border: 1px solid ${type === 'success' ? 'rgba(74,222,128,0.4)' : 'rgba(248,113,113,0.4)'};
    color: ${type === 'success' ? '#4ade80' : '#f87171'};
    border-radius: 8px; font-size: 0.9rem; font-weight: 500;
    backdrop-filter: blur(10px);
    animation: fadeInUp 0.3s ease;
    font-family: var(--font-body);
  `;
  div.textContent = msg;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 4000);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day:'2-digit', month:'short', year:'numeric' });
}

/* ── Disabled button style ── */
document.addEventListener('click', e => {
  if (e.target.classList.contains('disabled-btn')) {
    e.preventDefault();
    alert('Cette voiture n\'est pas disponible actuellement.');
  }
});

/* ============================================================
   INIT on DOM ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Hero carousel on index
  if (document.querySelector('.hero')) {} // already runs via IIFE

  // Cars preview on index (show 3)
  if (document.getElementById('home-cars-grid')) {
    loadCars('#home-cars-grid', 3);
  }

  // Cars page
  if (document.getElementById('cars-grid')) {
    loadCars('#cars-grid');
    initFilters();
  }

  // Reservation page
  initReservationForm();

  // Admin page
  initAdmin();
});