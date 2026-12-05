/* MovieHub – Theatre Ticket Booking (Vanilla JS + fetch) */
const API = '/api/v1/theatre-bookings';

const POSTER = {
  'Ramayana': 'ramayana', 'OM': 'om', 'OG': 'og', 'Jailer 2': 'jailer-2',
  'Hanuman Ansh': 'hanuman-ansh', 'Shankarabharanna': 'shankarabharanna',
  'Lakshmiputhra': 'lakshmiputhra', 'Scene': 'scene'
};
const GENRE = {
  'Ramayana': 'Epic', 'OM': 'Devotional', 'OG': 'Action', 'Jailer 2': 'Thriller',
  'Hanuman Ansh': 'Mythology', 'Shankarabharanna': 'Music', 'Lakshmiputhra': 'Family', 'Scene': 'Drama'
};
const posterUrl = m => 'img/posters/' + (POSTER[m] || 'scene') + '.svg';

const state = {
  cfg: null, city: '', theatre: '', movie: '', date: '', show: '',
  seats: new Set(), booked: new Set(), editingId: null, all: []
};
let cancelModal;
let chartRange = 7;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => Number(n).toLocaleString('en-IN');
const prettyDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' }) : '–';
const todayStr = (add = 0) => {
  const d = new Date(); d.setDate(d.getDate() + add);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
};

/* ---------- helpers ---------- */
function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast align-items-center text-bg-${type} border-0`;
  el.setAttribute('role', 'alert');
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${esc(msg)}</div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
  $('toasts').appendChild(el);
  const t = new bootstrap.Toast(el, { delay: 5000 });
  t.show();
  el.addEventListener('hidden.bs.toast', () => el.remove());
}

async function api(url, options) {
  const res = await fetch(url, options);
  if (res.status === 204) return null;
  let body = null;
  try { body = await res.json(); } catch (e) { /* no body */ }
  if (!res.ok) {
    let msg = (body && body.message) || ('Request failed (' + res.status + ')');
    if (body && body.errors) msg += ': ' + Object.values(body.errors).join('; ');
    const err = new Error(msg); err.status = res.status; throw err;
  }
  return body;
}

function showTab(name) {
  document.querySelectorAll('.tab-pane-x').forEach(p => p.classList.add('d-none'));
  $('tab-' + name).classList.remove('d-none');
  document.querySelectorAll('.side-link').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.body.classList.remove('side-open');
  if (name === 'bookings') loadBookings();
  if (name === 'dashboard') loadDashboard();
  if (name === 'showtimes') loadShowtimes();
  if (name === 'movies') renderMoviePage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- init ---------- */
async function init() {
  cancelModal = new bootstrap.Modal($('cancelModal'));
  try {
    state.cfg = await api(API + '/config');
  } catch (e) {
    toast('Cannot reach the server: ' + e.message, 'danger'); return;
  }
  const c = state.cfg;
  document.querySelectorAll('.unit').forEach(el => el.textContent = money(c.unitPrice));

  $('city').innerHTML = '<option value="">Select city</option>' +
    Object.keys(c.cities).map(x => `<option>${esc(x)}</option>`).join('');
  $('theatre').innerHTML = '<option value="">Select a city first</option>';
  $('repMovie').innerHTML = c.movies.map(m => `<option>${esc(m)}</option>`).join('');

  renderMovies();
  renderShows();

  $('showDate').min = todayStr(0);
  $('showDate').max = todayStr(90);
  $('repDate').value = todayStr(0);

  $('city').addEventListener('change', onCity);
  $('theatre').addEventListener('change', e => { state.theatre = e.target.value; refresh(); });
  $('showDate').addEventListener('change', e => { state.date = e.target.value; refresh(); });
  $('customerName').addEventListener('input', () => {
    event.target.value = event.target.value.replace(/\s/g, '');
    validateName(); updateTicket(); });

  $('menuBtn').addEventListener('click', () => {
    document.body.classList.toggle(window.innerWidth < 992 ? 'side-open' : 'side-collapsed');
  });
  document.querySelectorAll('#rangeSeg button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#rangeSeg button').forEach(x => x.classList.toggle('active', x === b));
    chartRange = Number(b.dataset.range); drawChart();
  }));

  renderSeatMap();
  updateTicket();
  showTab('dashboard');
}

function onCity() {
  state.city = $('city').value;
  state.theatre = '';
  const list = state.cfg.cities[state.city] || [];
  $('theatre').disabled = !list.length;
  $('theatre').innerHTML = '<option value="">Select theatre</option>' + list.map(t => `<option>${esc(t)}</option>`).join('');
  refresh();
}

/* ---------- movies (booking picker, Movies page) ---------- */
function renderMovies() {
  $('movieGrid').innerHTML = state.cfg.movies.map(m => `
    <button type="button" class="poster-card${state.movie === m ? ' active' : ''}" data-movie="${esc(m)}" aria-pressed="${state.movie === m}">
      <img src="${posterUrl(m)}" alt="${esc(m)} poster">
      <span class="pc-body d-block"><span class="pc-name d-block">${esc(m)}</span><span class="pc-tag">${esc(GENRE[m] || '')}</span></span>
    </button>`).join('');
  $('movieGrid').querySelectorAll('.poster-card').forEach(b =>
    b.addEventListener('click', () => { state.movie = b.dataset.movie; renderMovies(); refresh(); }));
}

function renderMoviePage() {
  $('moviePage').innerHTML = state.cfg.movies.map(m => `
    <div class="poster-card has-btn">
      <img src="${posterUrl(m)}" alt="${esc(m)} poster">
      <div class="pc-body"><div class="pc-name">${esc(m)}</div><div class="pc-tag">${esc(GENRE[m] || '')}</div>
        <button class="btn btn-brass btn-sm" data-movie="${esc(m)}">Book tickets</button></div>
    </div>`).join('');
  $('moviePage').querySelectorAll('button[data-movie]').forEach(b =>
    b.addEventListener('click', () => { state.movie = b.dataset.movie; renderMovies(); refresh(); showTab('book'); }));
}

function renderShows() {
  $('showGrid').innerHTML = state.cfg.showTimes.map(t =>
    `<button type="button" class="show-btn${state.show === t ? ' active' : ''}" data-show="${esc(t)}" aria-pressed="${state.show === t}">${esc(t)}</button>`).join('');
  $('showGrid').querySelectorAll('.show-btn').forEach(b =>
    b.addEventListener('click', () => { state.show = b.dataset.show; renderShows(); refresh(); }));
}

async function loadShowtimes() {
  try { state.all = await api(API); } catch (e) { toast(e.message, 'danger'); }
  const counts = {};
  state.all.forEach(b => counts[b.showTime] = (counts[b.showTime] || 0) + 1);
  $('showtimePage').innerHTML = state.cfg.showTimes.map(t => `
    <div class="st-card"><div class="st-time">${esc(t)}</div>
      <div class="st-meta">${counts[t] || 0} booking${(counts[t] || 0) === 1 ? '' : 's'} · ₹${money(state.cfg.unitPrice)} per seat</div>
      <button class="btn btn-brass btn-sm" data-show="${esc(t)}">Book this show</button></div>`).join('');
  $('showtimePage').querySelectorAll('button[data-show]').forEach(b =>
    b.addEventListener('click', () => { state.show = b.dataset.show; renderShows(); refresh(); showTab('book'); }));
}

/* ---------- seats ---------- */
const showReady = () => state.city && state.theatre && state.movie && state.date && state.show;

async function refresh() {
  state.seats.clear();
  state.booked = new Set();
  if (showReady()) await loadBooked();
  renderSeatMap();
  updateTicket();
}

async function loadBooked() {
  const q = new URLSearchParams({
    city: state.city, theatreName: state.theatre, movieName: state.movie,
    showDate: state.date, showTime: state.show
  });
  if (state.editingId) q.set('excludeId', state.editingId);
  try {
    state.booked = new Set(await api(API + '/seats?' + q));
  } catch (e) { toast(e.message, 'danger'); }
}

function renderSeatMap() {
  const map = $('seatMap');
  if (!showReady()) {
    map.innerHTML = '<div class="seat-hint">Choose the city, theatre, movie, date and show time to see the seats.</div>';
    return;
  }
  const { rows, seatsPerRow } = state.cfg;
  let html = '';
  rows.forEach(r => {
    html += `<div class="seat-row"><span class="row-label">${r}</span>`;
    for (let n = 1; n <= seatsPerRow; n++) {
      const id = r + n;
      const taken = state.booked.has(id);
      const sel = state.seats.has(id);
      html += `<button type="button" class="seat${taken ? ' taken' : ''}${sel ? ' sel' : ''}" data-seat="${id}"
                 ${taken ? 'disabled' : ''} aria-label="Seat ${id}${taken ? ', taken' : ''}" aria-pressed="${sel}">${n}</button>`;
      if (n === seatsPerRow / 2) html += '<span class="aisle"></span>';
    }
    html += `<span class="row-label">${r}</span></div>`;
  });
  map.innerHTML = html;
  map.querySelectorAll('.seat:not(:disabled)').forEach(b => b.addEventListener('click', () => toggleSeat(b.dataset.seat, b)));
}

function toggleSeat(id, btn) {
  if (state.seats.has(id)) {
    state.seats.delete(id);
  } else {
    if (state.seats.size >= state.cfg.maxSeatsPerBooking) {
      toast('You can book at most ' + state.cfg.maxSeatsPerBooking + ' seats at a time.', 'warning'); return;
    }
    state.seats.add(id);
  }
  btn.classList.toggle('sel', state.seats.has(id));
  btn.setAttribute('aria-pressed', state.seats.has(id));
  updateTicket();
}

const sortSeats = arr => [...arr].sort((a, b) => a[0].localeCompare(b[0]) || parseInt(a.slice(1)) - parseInt(b.slice(1)));
const NAME_RE = /^[A-Za-z][A-Za-z .'-]{1,99}$/;

/* ---------- ticket stub (live price) ---------- */
function validateName() {
  const v = $('customerName').value.trim();
  $('customerName').classList.toggle('is-invalid', v.length > 0 && !NAME_RE.test(v));
  $('nameErr').textContent = 'Use letters only, at least 2 characters.';
  return NAME_RE.test(v);
}

function updateTicket() {
  const n = state.seats.size;
  $('sMovie').textContent = state.movie || 'Pick a movie';
  $('sCity').textContent = state.city || '–';
  $('sTheatre').textContent = state.theatre || '–';
  $('sDate').textContent = prettyDate(state.date);
  $('sShow').textContent = state.show || '–';
  $('sSeats').textContent = n ? sortSeats(state.seats).join(', ') : '–';
  $('sCount').textContent = n;
  // price comes from the server's fixed unit price – the user cannot edit it
  $('sTotal').textContent = money(n * Number(state.cfg ? state.cfg.unitPrice : 0));
  $('confirmBtn').disabled = !(showReady() && n > 0 && NAME_RE.test($('customerName').value.trim()));
  $('confirmBtn').textContent = state.editingId ? 'Save changes' : 'Confirm booking';
}

/* ---------- create / update ---------- */
async function submitBooking() {
  const payload = {
    customerName: $('customerName').value.trim(),
    city: state.city, theatreName: state.theatre, movieName: state.movie,
    showDate: state.date, showTime: state.show, seats: sortSeats(state.seats)
  };
  const editing = state.editingId;
  $('confirmBtn').disabled = true;
  try {
    const saved = await api(editing ? `${API}/${editing}` : API, {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    toast(editing
      ? `Booking #${saved.bookingId} updated. Seats ${saved.seats.join(', ')}.`
      : `Booked! Booking #${saved.bookingId}: ${saved.seats.join(', ')} for ₹${money(saved.totalAmount)}.`);
    resetForm();
    showTab('bookings');
  } catch (e) {
    toast(e.message, 'danger');
    if (e.status === 409) { await refresh(); }
    updateTicket();
  }
}

function resetForm() {
  state.editingId = null;
  state.seats.clear(); state.booked = new Set();
  state.city = state.theatre = state.movie = state.date = state.show = '';
  $('city').value = '';
  $('theatre').disabled = true;
  $('theatre').innerHTML = '<option value="">Select a city first</option>';
  $('showDate').value = ''; $('customerName').value = '';
  $('customerName').classList.remove('is-invalid');
  $('editBanner').classList.add('d-none');
  renderMovies(); renderShows(); renderSeatMap(); updateTicket();
}
function cancelEdit() { resetForm(); }

/* ---------- list / edit / cancel ---------- */
const row = (b, withActions) => `<tr>
  <td>#${b.bookingId}</td>
  <td>${esc(b.customerName)}</td>
  <td><img class="mini-poster" src="${posterUrl(b.movieName)}" alt="">${esc(b.movieName)}</td>
  <td>${esc(b.theatreName)}<div class="small text-secondary">${esc(b.city)}</div></td>
  <td>${prettyDate(b.showDate)}</td>
  <td>${esc(b.showTime)}</td>
  <td>${b.seats.map(s => `<span class="seat-chip">${esc(s)}</span>`).join('')}</td>
  <td class="text-end">₹${money(b.totalAmount)}</td>
  ${withActions ? `<td class="text-nowrap text-end">
    <button class="btn btn-sm btn-outline-brass" onclick="editBooking(${b.bookingId})">Edit</button>
    <button class="btn btn-sm btn-outline-danger" onclick="askCancel(${b.bookingId})">Cancel</button></td>` : ''}
</tr>`;

async function loadBookings() {
  try {
    state.all = await api(API);
    $('bookingRows').innerHTML = state.all.length
      ? state.all.map(b => row(b, true)).join('')
      : '<tr><td colspan="9" class="empty">No bookings yet. Pick a movie and choose your seats.</td></tr>';
  } catch (e) { toast(e.message, 'danger'); }
}

async function editBooking(id) {
  try {
    const b = await api(`${API}/${id}`);
    resetForm();
    state.editingId = id;
    state.city = b.city; $('city').value = b.city;
    $('theatre').disabled = false;
    $('theatre').innerHTML = '<option value="">Select theatre</option>' +
      state.cfg.cities[b.city].map(t => `<option>${esc(t)}</option>`).join('');
    state.theatre = b.theatreName; $('theatre').value = b.theatreName;
    state.movie = b.movieName; state.date = b.showDate; state.show = b.showTime;
    $('showDate').value = b.showDate;
    $('customerName').value = b.customerName;
    renderMovies(); renderShows();
    await loadBooked();
    state.seats = new Set(b.seats);
    renderSeatMap(); updateTicket();
    $('editId').textContent = '#' + id;
    $('editBanner').classList.remove('d-none');
    showTab('book');
  } catch (e) { toast(e.message, 'danger'); }
}

function askCancel(id) {
  const b = state.all.find(x => x.bookingId === id);
  $('cancelText').textContent = b
    ? `Booking #${id} for ${b.movieName} (${b.seats.join(', ')}) will be cancelled and the seats released.`
    : `Booking #${id} will be cancelled.`;
  $('cancelConfirm').onclick = async () => {
    try {
      await api(`${API}/${id}`, { method: 'DELETE' });
      cancelModal.hide();
      toast(`Booking #${id} cancelled.`);
      loadBookings();
    } catch (e) { cancelModal.hide(); toast(e.message, 'danger'); }
  };
  cancelModal.show();
}

/* ---------- dashboard ---------- */
function sparkline(vals, color) {
  const W = 100, H = 40, max = Math.max(1, ...vals);
  const x = i => (i * W) / (vals.length - 1);
  const y = v => H - 4 - (H - 10) * (v / max);
  const pts = vals.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="0,${H} ${pts} ${W},${H}" fill="${color}" opacity=".18"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}

async function loadDashboard() {
  try {
    state.all = await api(API);
  } catch (e) { toast(e.message, 'danger'); return; }
  const all = state.all, today = todayStr(0);
  const todays = all.filter(b => b.showDate === today).length;

  $('stBookings').textContent = money(all.length);
  $('stRevenue').textContent = '₹' + money(all.reduce((s, b) => s + Number(b.totalAmount), 0));
  $('stSeats').textContent = money(all.reduce((s, b) => s + b.seatsBooked, 0));
  $('stToday').textContent = money(todays);
  $('bellBadge').textContent = todays;
  $('bellBadge').classList.toggle('d-none', todays === 0);

  // sparklines for the next 7 show dates
  const days = Array.from({ length: 7 }, (_, i) => todayStr(i));
  const byDay = d => all.filter(b => b.showDate === d);
  $('sp1').innerHTML = sparkline(days.map(d => byDay(d).length), '#5b82ff');
  $('sp2').innerHTML = sparkline(days.map(d => byDay(d).reduce((s, b) => s + Number(b.totalAmount), 0)), '#22c485');
  $('sp3').innerHTML = sparkline(days.map(d => byDay(d).reduce((s, b) => s + b.seatsBooked, 0)), '#9a7dff');
  $('sp4').innerHTML = sparkline(days.map(d => byDay(d).length), '#f0a030');

  // popular movies: top 3 by number of bookings
  const counts = {};
  state.cfg.movies.forEach(m => counts[m] = 0);
  all.forEach(b => counts[b.movieName] = (counts[b.movieName] || 0) + 1);
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  $('popularBox').innerHTML = top.map(([m, n]) => `
    <div class="pop"><img src="${posterUrl(m)}" alt="${esc(m)} poster">
      <div class="p-name">${esc(m)}</div><div class="p-n">${n} booking${n === 1 ? '' : 's'}</div></div>`).join('');

  // recent bookings
  $('recentRows').innerHTML = all.length ? all.slice(0, 5).map(b => {
    const up = b.showDate >= today;
    return `<tr><td>#${b.bookingId}</td>
      <td><img class="mini-poster" src="${posterUrl(b.movieName)}" alt="">${esc(b.movieName)}</td>
      <td>${b.showDate === today ? 'Today' : prettyDate(b.showDate)}, ${esc(b.showTime)}</td>
      <td>${b.seats.map(x => `<span class="seat-chip">${esc(x)}</span>`).join('')}</td>
      <td>₹${money(b.totalAmount)}</td>
      <td><span class="badge-s ${up ? 'badge-up' : 'badge-past'}">${up ? 'Confirmed' : 'Completed'}</span></td></tr>`;
  }).join('') : '<tr><td colspan="6" class="empty">No bookings yet. Use Book Now to create the first one.</td></tr>';

  drawChart();
}

function drawChart() {
  // bucket size: 7D/30D daily, 3M weekly, 1Y monthly (30 days)
  const cfg = { 7: [7, 1], 30: [30, 1], 90: [13, 7], 365: [12, 30] }[chartRange];
  const [n, step] = cfg;
  const buckets = Array.from({ length: n }, (_, i) => ({ from: todayStr(i * step), to: todayStr((i + 1) * step) }));
  const vals = buckets.map(b => (state.all || []).filter(x => x.showDate >= b.from && x.showDate < b.to).length);

  const W = 640, H = 230, L = 34, R = 12, T = 14, B = 30;
  const ymax = Math.max(4, Math.ceil(Math.max(...vals) / 4) * 4);
  const x = i => L + i * (W - L - R) / (n - 1);
  const y = v => T + (H - T - B) * (1 - v / ymax);
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = ymax * g / 4, yy = y(v);
    grid += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="rgba(255,255,255,.08)"/>
             <text x="${L - 6}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#9aa0c8">${v}</text>`;
  }
  let labels = '';
  buckets.forEach((b, i) => {
    const dt = new Date(b.from + 'T00:00:00');
    let t = null;
    if (chartRange === 7) t = dt.toLocaleDateString('en-IN', { weekday: 'short' });
    else if (chartRange === 30 && i % 5 === 0) t = dt.getDate() + '/' + (dt.getMonth() + 1);
    else if (chartRange === 90 && i % 2 === 0) t = dt.getDate() + '/' + (dt.getMonth() + 1);
    else if (chartRange === 365) t = dt.toLocaleDateString('en-IN', { month: 'short' });
    if (t) labels += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#9aa0c8">${t}</text>`;
  });
  const pts = vals.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const dots = n <= 13 ? vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#0b0e20" stroke="#8a6dff" stroke-width="2"><title>${v} booking(s)</title></circle>`).join('') : '';
  $('chartBox').innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Bookings by show date">
    <defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d4aff" stop-opacity=".45"/><stop offset="1" stop-color="#6d4aff" stop-opacity="0"/></linearGradient></defs>
    ${grid}${labels}<polygon points="${x(0)},${y(0)} ${pts} ${x(n - 1)},${y(0)}" fill="url(#ar)"/>
    <polyline points="${pts}" fill="none" stroke="#8a6dff" stroke-width="2.5" stroke-linejoin="round"/>${dots}</svg>`;
}

/* ---------- reports ---------- */
async function runReport(type) {
  let url, title;
  if (type === 'date') {
    const v = $('repDate').value;
    if (!v) return toast('Choose a show date first.', 'warning');
    url = `${API}/reports/date?showDate=${encodeURIComponent(v)}`; title = 'Shows on ' + prettyDate(v);
  } else if (type === 'movie') {
    const v = $('repMovie').value;
    url = `${API}/reports/movie?movieName=${encodeURIComponent(v)}`; title = 'Bookings for ' + v;
  } else {
    const v = $('repCustomer').value.trim();
    if (!v) return toast('Type a customer name first.', 'warning');
    url = `${API}/reports/customer?customerName=${encodeURIComponent(v)}`; title = 'Bookings by ' + v;
  }
  try {
    const list = await api(url);
    $('repTitle').textContent = title;
    const seats = list.reduce((s, b) => s + b.seatsBooked, 0);
    const amount = list.reduce((s, b) => s + Number(b.totalAmount), 0);
    $('repStats').innerHTML = `<b>${list.length}</b> bookings - <b>${seats}</b> seats - <b>₹${money(amount)}</b>`;
    $('reportRows').innerHTML = list.length ? list.map(b => row(b, false)).join('')
      : '<tr><td colspan="8" class="empty">No bookings match this search.</td></tr>';
  } catch (e) { toast(e.message, 'danger'); }
}

document.addEventListener('DOMContentLoaded', init);
