// ══════════════════════════════════════════
// FitPulse — Frontend Application
// ══════════════════════════════════════════

const API = '';  // same origin

let users = [];
let charts = {};
let activeUser = '';

// ── INIT ──────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  setToday();
  await loadUsers();
  loadDashboard();

  // Nav
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(item.dataset.page);
    });
  });

  // Global user filter
  document.getElementById('globalUserFilter').addEventListener('change', e => {
    activeUser = e.target.value;
    const activePage = document.querySelector('.page.active').id.replace('page-', '');
    if (activePage === 'dashboard') loadDashboard();
    else if (activePage === 'workouts') loadWorkouts();
    else if (activePage === 'health') loadHealth();
    else if (activePage === 'diet') loadDiet();
  });

  // Hamburger
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  // Set default dates in modals
  const today = new Date().toISOString().split('T')[0];
  ['w-date','h-date','d-date'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = today;
  });
});

function setToday() {
  const el = document.getElementById('todayDate');
  const d = new Date();
  el.textContent = d.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector(`[data-page="${page}"]`).classList.add('active');

  if (page === 'dashboard') loadDashboard();
  else if (page === 'users') loadUsersTable();
  else if (page === 'workouts') loadWorkouts();
  else if (page === 'health') loadHealth();
  else if (page === 'diet') loadDiet();
}

// ── USERS ─────────────────────────────────
async function loadUsers() {
  const res = await fetch(`${API}/api/users`);
  users = await res.json();
  populateUserSelects();
  const filter = document.getElementById('globalUserFilter');
  filter.innerHTML = '<option value="">All Users</option>';
  users.forEach(u => {
    const opt = new Option(u.name, u._id);
    filter.appendChild(opt);
  });
}

function populateUserSelects() {
  ['w-user','h-user','d-user'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    sel.innerHTML = '';
    users.forEach(u => sel.appendChild(new Option(u.name, u._id)));
  });
}

async function loadUsersTable() {
  await loadUsers();
  const tbody = document.getElementById('usersBody');
  tbody.innerHTML = '';
  users.forEach(u => {
    const bmi = (u.weight / ((u.height/100)**2)).toFixed(1);
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><b>${u.name}</b></td>
      <td>${u.age}</td>
      <td>${u.gender}</td>
      <td>${u.height} cm</td>
      <td>${u.weight} kg</td>
      <td><span class="badge badge-default">${u.goal}</span></td>
      <td style="color:var(--muted)">${u.email}</td>
      <td style="color:var(--muted)">${fmtDate(u.joinDate)}</td>
      <td><button class="btn-danger" onclick="deleteUser('${u._id}')">Delete</button></td>
    `;
    tbody.appendChild(row);
  });
}

async function saveUser() {
  const payload = {
    name:   document.getElementById('u-name').value,
    age:    +document.getElementById('u-age').value,
    gender: document.getElementById('u-gender').value,
    email:  document.getElementById('u-email').value,
    height: +document.getElementById('u-height').value,
    weight: +document.getElementById('u-weight').value,
    goal:   document.getElementById('u-goal').value
  };
  if (!payload.name) return showToast('Name is required', true);
  await fetch(`${API}/api/users`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
  closeModal('userModal');
  showToast('User added!');
  loadUsersTable();
  loadUsers();
}

async function deleteUser(id) {
  if (!confirm('Delete user and all their data?')) return;
  await fetch(`${API}/api/users/${id}`, { method:'DELETE' });
  showToast('User deleted');
  loadUsersTable();
  loadUsers();
}

// ── WORKOUTS ──────────────────────────────
async function loadWorkouts() {
  let url = `${API}/api/workouts?`;
  if (activeUser) url += `userId=${activeUser}&`;
  const type = document.getElementById('workoutTypeFilter')?.value;
  if (type) url += `type=${type}`;

  const res = await fetch(url);
  const data = await res.json();
  const tbody = document.getElementById('workoutsBody');
  tbody.innerHTML = '';

  data.forEach(w => {
    const user = users.find(u => u._id === w.userId);
    const exCount = w.exercises?.length || 0;
    const row = document.createElement('tr');
    row.innerHTML = `
      <td style="font-family:var(--font-mono);font-size:.8rem">${fmtDate(w.date)}</td>
      <td>${user?.name || '—'}</td>
      <td><span class="badge badge-${w.type?.toLowerCase()}">${w.type}</span></td>
      <td>${w.duration} min</td>
      <td style="color:var(--lime);font-family:var(--font-mono)">${w.caloriesBurned} kcal</td>
      <td><span class="badge badge-${w.intensity}">${w.intensity}</span></td>
      <td style="color:var(--muted)">${exCount} exercise${exCount !== 1 ? 's' : ''}</td>
      <td><button class="btn-danger" onclick="deleteWorkout('${w._id}')">Delete</button></td>
    `;
    tbody.appendChild(row);
  });

  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--muted)">No workouts found</td></tr>';
  }
}

async function saveWorkout() {
  const payload = {
    userId:         document.getElementById('w-user').value,
    date:           document.getElementById('w-date').value,
    type:           document.getElementById('w-type').value,
    name:           document.getElementById('w-type').value + ' Session',
    duration:       +document.getElementById('w-duration').value,
    caloriesBurned: +document.getElementById('w-calories').value,
    intensity:      document.getElementById('w-intensity').value,
    notes:          document.getElementById('w-notes').value
  };
  if (!payload.userId || !payload.duration) return showToast('Fill required fields', true);
  await fetch(`${API}/api/workouts`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
  closeModal('workoutModal');
  showToast('Workout logged!');
  loadWorkouts();
}

async function deleteWorkout(id) {
  await fetch(`${API}/api/workouts/${id}`, { method:'DELETE' });
  showToast('Deleted');
  loadWorkouts();
}

// ── HEALTH ────────────────────────────────
async function loadHealth() {
  let url = `${API}/api/health?`;
  if (activeUser) url += `userId=${activeUser}`;
  const res = await fetch(url);
  const data = await res.json();
  const tbody = document.getElementById('healthBody');
  tbody.innerHTML = '';

  data.forEach(h => {
    const user = users.find(u => u._id === h.userId);
    const row = document.createElement('tr');
    row.innerHTML = `
      <td style="font-family:var(--font-mono);font-size:.8rem">${fmtDate(h.date)}</td>
      <td>${user?.name || '—'}</td>
      <td>${h.weight} kg</td>
      <td style="font-family:var(--font-mono)">${h.bmi?.toFixed(1)}</td>
      <td style="font-family:var(--font-mono)">${h.bloodPressureSystolic}/${h.bloodPressureDiastolic}</td>
      <td>${h.heartRate} bpm</td>
      <td>${h.stepsCount?.toLocaleString()}</td>
      <td>${h.sleepHours}h</td>
      <td>${h.waterIntake}L</td>
      <td><span class="badge badge-${h.mood}">${h.mood}</span></td>
    `;
    tbody.appendChild(row);
  });

  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:32px;color:var(--muted)">No health records found</td></tr>';
  }
}

async function saveHealth() {
  const payload = {
    userId:                  document.getElementById('h-user').value,
    date:                    document.getElementById('h-date').value,
    weight:                  +document.getElementById('h-weight').value,
    bmi:                     +document.getElementById('h-bmi').value,
    bloodPressureSystolic:   +document.getElementById('h-sys').value,
    bloodPressureDiastolic:  +document.getElementById('h-dia').value,
    heartRate:               +document.getElementById('h-hr').value,
    stepsCount:              +document.getElementById('h-steps').value,
    sleepHours:              +document.getElementById('h-sleep').value,
    waterIntake:             +document.getElementById('h-water').value,
    mood:                    document.getElementById('h-mood').value
  };
  if (!payload.userId) return showToast('Select a user', true);
  await fetch(`${API}/api/health`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
  closeModal('healthModal');
  showToast('Health record saved!');
  loadHealth();
}

// ── DIET ──────────────────────────────────
async function loadDiet() {
  let url = `${API}/api/diet?`;
  if (activeUser) url += `userId=${activeUser}`;
  const res = await fetch(url);
  const data = await res.json();
  const tbody = document.getElementById('dietBody');
  tbody.innerHTML = '';

  data.forEach(d => {
    const user = users.find(u => u._id === d.userId);
    const row = document.createElement('tr');
    row.innerHTML = `
      <td style="font-family:var(--font-mono);font-size:.8rem">${fmtDate(d.date)}</td>
      <td>${user?.name || '—'}</td>
      <td><span class="badge badge-${d.mealType}">${d.mealType}</span></td>
      <td>${d.foodItem}</td>
      <td style="color:var(--orange);font-family:var(--font-mono)">${d.calories}</td>
      <td style="color:var(--cyan)">${d.protein}g</td>
      <td>${d.carbs}g</td>
      <td style="color:var(--pink)">${d.fat}g</td>
      <td style="color:var(--muted)">${d.quantity}</td>
      <td><button class="btn-danger" onclick="deleteDiet('${d._id}')">Delete</button></td>
    `;
    tbody.appendChild(row);
  });

  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:32px;color:var(--muted)">No diet records found</td></tr>';
  }
}

async function saveDiet() {
  const payload = {
    userId:   document.getElementById('d-user').value,
    date:     document.getElementById('d-date').value,
    mealType: document.getElementById('d-meal').value,
    foodItem: document.getElementById('d-food').value,
    calories: +document.getElementById('d-cal').value,
    protein:  +document.getElementById('d-protein').value,
    carbs:    +document.getElementById('d-carbs').value,
    fat:      +document.getElementById('d-fat').value,
    quantity: document.getElementById('d-qty').value
  };
  if (!payload.userId || !payload.foodItem) return showToast('Fill required fields', true);
  await fetch(`${API}/api/diet`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
  closeModal('dietModal');
  showToast('Meal added!');
  loadDiet();
}

async function deleteDiet(id) {
  await fetch(`${API}/api/diet/${id}`, { method:'DELETE' });
  showToast('Deleted');
  loadDiet();
}

// ── DASHBOARD ─────────────────────────────
async function loadDashboard() {
  let url = `${API}/api/analytics/summary`;
  if (activeUser) url += `?userId=${activeUser}`;
  const res = await fetch(url);
  const d = await res.json();

  document.getElementById('st-workouts').textContent = d.totals.totalWorkouts.toLocaleString();
  document.getElementById('st-calories').textContent = (d.calories.total / 1000).toFixed(1) + 'K';
  document.getElementById('st-steps').textContent    = Math.round(d.avgStats.avg || 0).toLocaleString();
  document.getElementById('st-sleep').textContent    = (d.avgStats.avgSleep || 0).toFixed(1) + 'h';

  renderVitals(d.latestHealth);
  renderWeeklyChart(d.weeklyActivity);
  renderTypeChart(d.workoutTypes);
  renderNutritionChart(d.dietCalories);

  let wtUrl = `${API}/api/analytics/weight-trend`;
  if (activeUser) wtUrl += `?userId=${activeUser}`;
  const wtRes = await fetch(wtUrl);
  const wtData = await wtRes.json();
  renderWeightChart(wtData);
}

function renderVitals(h) {
  const el = document.getElementById('vitalsGrid');
  if (!h) { el.innerHTML = '<p style="color:var(--muted);grid-column:span 2;text-align:center;padding:20px">No health data</p>'; return; }
  el.innerHTML = `
    <div class="vital-item"><span class="vital-label">HEART RATE</span><span class="vital-val">${h.heartRate} bpm</span></div>
    <div class="vital-item"><span class="vital-label">BLOOD PRESSURE</span><span class="vital-val">${h.bloodPressureSystolic}/${h.bloodPressureDiastolic}</span></div>
    <div class="vital-item"><span class="vital-label">WEIGHT</span><span class="vital-val">${h.weight} kg</span></div>
    <div class="vital-item"><span class="vital-label">BMI</span><span class="vital-val">${h.bmi?.toFixed(1)}</span></div>
    <div class="vital-item"><span class="vital-label">WATER</span><span class="vital-val">${h.waterIntake}L</span></div>
    <div class="vital-item"><span class="vital-label">BLOOD SUGAR</span><span class="vital-val">${h.bloodSugar} mg</span></div>
  `;
}

function renderWeeklyChart(data) {
  destroyChart('weeklyChart');
  const labels = data.map((w, i) => `Week ${i + 1}`);
  const ctx = document.getElementById('weeklyChart').getContext('2d');
  charts.weekly = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Workouts',
          data: data.map(w => w.workouts),
          backgroundColor: 'rgba(200,241,53,.7)',
          borderRadius: 4,
          yAxisID: 'y'
        },
        {
          label: 'Calories',
          data: data.map(w => w.calories),
          type: 'line',
          borderColor: 'rgba(46,252,223,.8)',
          backgroundColor: 'rgba(46,252,223,.1)',
          borderWidth: 2,
          pointBackgroundColor: 'var(--cyan)',
          fill: true,
          tension: .4,
          yAxisID: 'y1'
        }
      ]
    },
    options: chartDefaults({
      scales: {
        y: { position:'left', grid:{color:'rgba(255,255,255,.04)'}, ticks:{color:'#6b6b85'} },
        y1: { position:'right', grid:{display:false}, ticks:{color:'#6b6b85'} }
      }
    })
  });
}

function renderTypeChart(data) {
  destroyChart('typeChart');
  const colors = ['rgba(200,241,53,.8)','rgba(46,252,223,.8)','rgba(255,107,53,.8)','rgba(245,53,200,.8)','rgba(77,124,254,.8)','rgba(100,200,150,.8)','rgba(255,200,50,.8)','rgba(150,100,255,.8)'];
  const ctx = document.getElementById('typeChart').getContext('2d');
  charts.type = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.map(d => d._id),
      datasets: [{ data: data.map(d => d.count), backgroundColor: colors, borderColor: '#111118', borderWidth: 3 }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: '#6b6b85', boxWidth: 12, font: { size: 11 } } }
      }
    }
  });
}

function renderWeightChart(data) {
  destroyChart('weightChart');
  const ctx = document.getElementById('weightChart').getContext('2d');
  const grouped = {};
  data.forEach(d => {
    const uid = d.userId?.toString() || 'all';
    if (!grouped[uid]) grouped[uid] = [];
    grouped[uid].push({ x: fmtDateShort(d.date), y: d.weight });
  });

  const palette = ['rgba(200,241,53,.8)','rgba(46,252,223,.8)','rgba(255,107,53,.8)','rgba(245,53,200,.8)','rgba(77,124,254,.8)'];
  const datasets = Object.keys(grouped).map((uid, i) => {
    const user = users.find(u => u._id === uid);
    return {
      label: user?.name || `User ${i+1}`,
      data: grouped[uid],
      borderColor: palette[i % palette.length],
      backgroundColor: 'transparent',
      borderWidth: 2,
      pointRadius: 2,
      tension: .4
    };
  });

  charts.weight = new Chart(ctx, {
    type: 'line',
    data: { datasets },
    options: chartDefaults({
      scales: {
        x: { grid:{color:'rgba(255,255,255,.04)'}, ticks:{color:'#6b6b85',maxTicksLimit:6} },
        y: { grid:{color:'rgba(255,255,255,.04)'}, ticks:{color:'#6b6b85'} }
      }
    })
  });
}

function renderNutritionChart(data) {
  destroyChart('nutritionChart');
  const ctx = document.getElementById('nutritionChart').getContext('2d');
  charts.nutrition = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(d => d._id.slice(5)),
      datasets: [
        { label:'Calories', data:data.map(d=>d.totalCals), borderColor:'rgba(255,107,53,.9)', borderWidth:2, pointRadius:2, tension:.4, fill:false },
        { label:'Protein',  data:data.map(d=>d.totalProtein), borderColor:'rgba(46,252,223,.9)', borderWidth:2, pointRadius:2, tension:.4, fill:false },
        { label:'Carbs',    data:data.map(d=>d.totalCarbs), borderColor:'rgba(200,241,53,.7)', borderWidth:2, pointRadius:2, tension:.4, fill:false }
      ]
    },
    options: chartDefaults({
      scales: {
        x: { grid:{color:'rgba(255,255,255,.04)'}, ticks:{color:'#6b6b85',maxTicksLimit:7} },
        y: { grid:{color:'rgba(255,255,255,.04)'}, ticks:{color:'#6b6b85'} }
      }
    })
  });
}

function chartDefaults(extra = {}) {
  return {
    responsive: true,
    plugins: {
      legend: { labels: { color: '#6b6b85', boxWidth: 12, font: { size: 11 } } }
    },
    ...extra
  };
}

function destroyChart(id) {
  if (charts[id]) { charts[id].destroy(); delete charts[id]; }
}

// ── MODALS ────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// ── TOAST ─────────────────────────────────
function showToast(msg, error = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = error ? 'var(--orange)' : 'var(--lime)';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ── HELPERS ───────────────────────────────
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}
function fmtDateShort(d) {
  if (!d) return '';
  const dt = new Date(d);
  return `${dt.getDate()}/${dt.getMonth()+1}`;
}
