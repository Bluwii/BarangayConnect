/* ═══════════════════════════════════════════
   BARANGAYCONNECT — app.js
   ═══════════════════════════════════════════ */

/* ────────────────────────────────────────────
   STATE
   ──────────────────────────────────────────── */
let currentUser = null;
let selectedChips = [];  // multi-select chip labels

let reports = [
  {
    id: 'BRG-2026-0042',
    cat: 'Waste & Sanitation',
    catColor: '#00D2AA',
    title: 'Illegal dumping beside sitio road',
    desc: 'Large pile of construction waste dumped near Sitio Mabini. Has been there for over a week causing bad odor and blocking pedestrian access.',
    location: 'Sitio Mabini, near the barangay water pump',
    date: 'Mar 22, 2026',
    status: 'resolved',
    timeline: [
      { label: 'Report Submitted',    time: 'Mar 22, 9:14 AM',  done: true },
      { label: 'Received by Barangay', time: 'Mar 22, 10:30 AM', done: true },
      { label: 'Assigned to CSWD',    time: 'Mar 23, 8:00 AM',  done: true },
      { label: 'Resolved',            time: 'Mar 25, 3:45 PM',  done: true }
    ]
  },
  {
    id: 'BRG-2026-0051',
    cat: 'Noise Disturbance',
    catColor: '#4E9EFF',
    title: 'Late night karaoke disturbance',
    desc: "Every Friday and Saturday night, a nearby house plays karaoke until 2–3AM. It's been happening for three weeks and is affecting sleep and work.",
    location: 'Block 5, Lot 12, Barangay Mangga',
    date: 'Mar 24, 2026',
    status: 'progress',
    timeline: [
      { label: 'Report Submitted',    time: 'Mar 24, 8:00 PM',  done: true },
      { label: 'Received by Barangay', time: 'Mar 24, 8:30 PM',  done: true },
      { label: 'Tanod Dispatched',    time: 'Mar 25, 6:00 PM',  active: true },
      { label: 'Resolved',            time: 'Awaiting...',       done: false }
    ]
  },
  {
    id: 'BRG-2026-0055',
    cat: 'Road & Infrastructure',
    catColor: '#FFB830',
    title: 'Large pothole on main road',
    desc: 'There is a deep pothole approximately 1 meter wide on the main road near the public school. Two motorcycles have already been damaged.',
    location: 'P. Burgos St., in front of Elem. School',
    date: 'Mar 26, 2026',
    status: 'pending',
    timeline: [
      { label: 'Report Submitted',    time: 'Mar 26, 2:15 PM',  done: true },
      { label: 'Received by Barangay', time: 'Awaiting...',       done: false },
      { label: 'Assessment',          time: 'Awaiting...',       done: false },
      { label: 'Resolved',            time: 'Awaiting...',       done: false }
    ]
  }
];


/* ────────────────────────────────────────────
   PAGE NAVIGATION
   ──────────────────────────────────────────── */
function showPage(id, authTab) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('app').classList.remove('active');

  if (id === 'app') {
    document.getElementById('app').classList.add('active');
  } else {
    document.getElementById(id).classList.add('active');
  }

  if (id === 'auth' && authTab) switchAuth(authTab);
}


/* ────────────────────────────────────────────
   AUTH
   ──────────────────────────────────────────── */
function switchAuth(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('on'));
  document.querySelectorAll('.aform').forEach(f => f.classList.remove('on'));
  document.getElementById('tab-' + tab).classList.add('on');
  document.getElementById('form-' + tab).classList.add('on');
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;

  if (!email || !pass) { showToast('Please fill in all fields', 'error'); return; }
  if (!email.includes('@')) { showToast('Enter a valid email', 'error'); return; }

  const raw  = email.split('@')[0];
  const name = raw.charAt(0).toUpperCase() + raw.slice(1);
  currentUser = { name, email, initials: name.slice(0, 2).toUpperCase() };
  loginSuccess();
}

function doRegister() {
  const fname = document.getElementById('reg-fname').value.trim();
  const lname = document.getElementById('reg-lname').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const pass  = document.getElementById('reg-pass').value;

  if (!fname || !lname || !email || !phone || !pass) {
    showToast('Please complete all fields', 'error'); return;
  }
  currentUser = {
    name: `${fname} ${lname}`,
    email,
    initials: (fname[0] + lname[0]).toUpperCase()
  };
  loginSuccess();
}

function loginSuccess() {
  // Update all name / avatar placeholders
  document.getElementById('greet-name').textContent  = currentUser.name;
  document.getElementById('user-avatar').textContent = currentUser.initials;
  document.getElementById('f-name').value            = currentUser.name;

  renderHomeReports();
  renderUpdates();
  updateStats();

  showPage('app');
  switchTab('home');
  showToast('Welcome, ' + currentUser.name.split(' ')[0] + '!', 'success');
}

function doLogout() {
  if (!confirm('Sign out of BarangayConnect?')) return;
  currentUser = null;
  showPage('landing');
  showToast('You have been signed out.', '');
}


/* ────────────────────────────────────────────
   TAB NAVIGATION
   ──────────────────────────────────────────── */
function switchTab(tab) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tnav-btn').forEach(b => b.classList.remove('on'));

  document.getElementById('tab-' + tab).classList.add('active');
  document.getElementById('nav-' + tab).classList.add('on');

  if (tab === 'updates') renderUpdates();
  if (tab === 'home')    renderHomeReports();
}


/* ────────────────────────────────────────────
   SERVICES — CHIP MULTI-SELECT
   ──────────────────────────────────────────── */
function toggleChip(el, label) {
  const idx = selectedChips.indexOf(label);

  if (idx === -1) {
    selectedChips.push(label);
    el.classList.add('selected');
  } else {
    selectedChips.splice(idx, 1);
    el.classList.remove('selected');
  }

  refreshSelectionBar();
}

function refreshSelectionBar() {
  const bar   = document.getElementById('selection-bar');
  const count = document.getElementById('selection-count');
  const tags  = document.getElementById('selection-tags');

  if (selectedChips.length === 0) {
    bar.style.display = 'none';
    return;
  }

  bar.style.display = 'flex';
  count.textContent  = selectedChips.length + ' selected';
  tags.innerHTML     = selectedChips
    .map(s => `<span class="sel-tag">${s}</span>`)
    .join('');
}

function proceedToForm() {
  if (selectedChips.length === 0) {
    showToast('Please select at least one category', 'error');
    return;
  }

  // Build badge row in form header
  const badgeContainer = document.getElementById('form-cat-label');
  badgeContainer.innerHTML = selectedChips
    .map(s => `<span class="form-cat-badge-item">${s}</span>`)
    .join('');

  document.getElementById('cat-view').style.display    = 'none';
  document.getElementById('form-view').style.display   = 'block';
  document.getElementById('success-view').classList.remove('show');
  document.getElementById('success-view').style.display = 'none';

  // Pre-fill datetime
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('f-datetime').value = now.toISOString().slice(0, 16);

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showCatView() {
  document.getElementById('cat-view').style.display    = 'block';
  document.getElementById('form-view').style.display   = 'none';
  document.getElementById('success-view').classList.remove('show');
  document.getElementById('success-view').style.display = 'none';
  resetForm();
}

function resetForm() {
  document.getElementById('f-location').value       = '';
  document.getElementById('f-desc').value            = '';
  document.getElementById('char-count').textContent  = '0 / 500';

  // Clear chip selections
  selectedChips = [];
  document.querySelectorAll('.cat-chip.selected').forEach(c => c.classList.remove('selected'));
  document.getElementById('selection-bar').style.display = 'none';

  removeImage(null);

  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('f-datetime').value = now.toISOString().slice(0, 16);
}


/* ────────────────────────────────────────────
   SUBMIT REPORT
   ──────────────────────────────────────────── */
function submitReport() {
  const loc  = document.getElementById('f-location').value.trim();
  const desc = document.getElementById('f-desc').value.trim();

  if (!loc)             { showToast('Please enter the location', 'error'); return; }
  if (!desc)            { showToast('Please describe the issue', 'error'); return; }
  if (desc.length < 20) { showToast('Description too short (min 20 chars)', 'error'); return; }

  const btn = document.getElementById('submit-btn');
  btn.innerHTML = '<span class="loader"></span> Submitting...';
  btn.disabled  = true;

  setTimeout(() => {
    btn.innerHTML = 'Submit Report';
    btn.disabled  = false;

    const newId    = 'BRG-2026-0' + String(Math.floor(Math.random() * 900) + 100);
    const catLabel = selectedChips.join(', ');

    reports.unshift({
      id: newId,
      cat: catLabel,
      catColor: '#00D2AA',
      title: catLabel.split(',')[0] + ' Issue — ' + loc.split(',')[0],
      desc,
      location: loc,
      date: new Date().toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'pending',
      timeline: [
        { label: 'Report Submitted',    time: new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }), done: true },
        { label: 'Received by Barangay', time: 'Awaiting...', done: false },
        { label: 'Assessment',          time: 'Awaiting...', done: false },
        { label: 'Resolved',            time: 'Awaiting...', done: false }
      ]
    });

    updateStats();
    renderHomeReports();

    document.getElementById('ticket-id').textContent    = newId;
    document.getElementById('form-view').style.display  = 'none';
    document.getElementById('success-view').style.display = 'block';
    document.getElementById('success-view').classList.add('show');

    showToast('Report submitted successfully!', 'success');
  }, 1400);
}


/* ────────────────────────────────────────────
   IMAGE UPLOAD
   ──────────────────────────────────────────── */
function triggerUpload() {
  if (!document.getElementById('upload-area').classList.contains('has-img')) {
    document.getElementById('file-input').click();
  }
}

function handleImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { showToast('Image must be under 5MB', 'error'); return; }

  const reader = new FileReader();
  reader.onload = ev => {
    document.getElementById('img-preview').src = ev.target.result;
    document.getElementById('upload-area').classList.add('has-img');
  };
  reader.readAsDataURL(file);
}

function removeImage(e) {
  if (e) e.stopPropagation();
  document.getElementById('img-preview').src = '';
  document.getElementById('upload-area').classList.remove('has-img');
  document.getElementById('file-input').value = '';
}

function updateCharCount(el) {
  document.getElementById('char-count').textContent = el.value.length + ' / 500';
}


/* ────────────────────────────────────────────
   RENDER: HOME RECENT REPORTS
   ──────────────────────────────────────────── */
function renderHomeReports() {
  const el = document.getElementById('recent-reports');
  if (!reports.length) {
    el.innerHTML = `
      <div class="empty-state">
        <h3>No reports yet</h3>
        <p>Tap "File Complaint" above to submit your first report.</p>
      </div>`;
    return;
  }

  el.innerHTML = reports.slice(0, 3).map(r => {
    const lbl = { pending: 'Pending', progress: 'In Progress', resolved: 'Resolved' }[r.status];
    const cls = { pending: 'status-pending', progress: 'status-progress', resolved: 'status-resolved' }[r.status];
    return `
      <div class="report-card" onclick="switchTab('updates')">
        <div class="report-card-top">
          <div class="rc-cat">
            <div class="rc-cat-dot" style="background:${r.catColor}"></div>
            ${r.cat}
          </div>
          <div class="status-badge ${cls}">
            <div class="status-dot"></div>${lbl}
          </div>
        </div>
        <div class="rc-title">${r.title}</div>
        <div class="rc-meta">
          <span class="rc-date">${r.date}</span>
          <span class="rc-id">${r.id}</span>
        </div>
      </div>`;
  }).join('');
}


/* ────────────────────────────────────────────
   RENDER: UPDATES / ACCORDION
   ──────────────────────────────────────────── */
function renderUpdates(filter = 'all') {
  const el   = document.getElementById('updates-list');
  const list = filter === 'all' ? reports : reports.filter(r => r.status === filter);

  if (!list.length) {
    el.innerHTML = `
      <div class="empty-state">
        <h3>No reports found</h3>
        <p>No ${filter === 'all' ? '' : filter} reports at the moment.</p>
      </div>`;
    return;
  }

  el.innerHTML = list.map(r => {
    const lbl = { pending: 'Pending', progress: 'In Progress', resolved: 'Resolved' }[r.status];
    const cls = { pending: 'status-pending', progress: 'status-progress', resolved: 'status-resolved' }[r.status];

    const tl = r.timeline.map(t => `
      <div class="tl-item">
        <div class="tl-dot ${t.done ? 'done' : ''} ${t.active ? 'active' : ''}"></div>
        <div class="tl-label">${t.label}</div>
        <div class="tl-time">${t.time}</div>
      </div>`).join('');

    return `
      <div class="acc-card" id="acc-${r.id}">
        <div class="acc-header" onclick="toggleAcc('${r.id}')">
          <div class="acc-header-left">
            <div class="acc-cat">
              <div class="rc-cat-dot" style="background:${r.catColor};width:8px;height:8px;border-radius:50%"></div>
              ${r.cat}
            </div>
            <div class="acc-title">${r.title}</div>
            <div class="acc-meta">
              <span class="acc-date">${r.date}</span>
              <span class="acc-id">${r.id}</span>
            </div>
          </div>
          <div class="acc-right">
            <div class="status-badge ${cls}">
              <div class="status-dot"></div>${lbl}
            </div>
            <span class="acc-chevron">&#9660;</span>
          </div>
        </div>
        <div class="acc-body">
          <p class="acc-desc">${r.desc}</p>
          <div class="timeline">${tl}</div>
          <div class="acc-footer">
            <div>
              <div class="meta-item">Location: ${r.location}</div>
              <div class="meta-item" style="margin-top:4px">Filed: ${r.date}</div>
            </div>
            <span class="acc-id">${r.id}</span>
          </div>
        </div>
      </div>`;
  }).join('');
}

function toggleAcc(id) {
  const card = document.getElementById('acc-' + id);
  if (!card) return;
  const wasOpen = card.classList.contains('open');
  document.querySelectorAll('.acc-card.open').forEach(c => c.classList.remove('open'));
  if (!wasOpen) card.classList.add('open');
}

function filterReports(filter, btn) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('on'));
  btn.classList.add('on');
  renderUpdates(filter);
}


/* ────────────────────────────────────────────
   STATS
   ──────────────────────────────────────────── */
function updateStats() {
  const total    = reports.length;
  const pending  = reports.filter(r => r.status === 'pending').length;
  const resolved = reports.filter(r => r.status === 'resolved').length;
  const rate     = total ? Math.round((resolved / total) * 100) : 0;

  document.getElementById('stat-total').textContent    = total;
  document.getElementById('stat-pending').textContent  = pending;
  document.getElementById('stat-resolved').textContent = resolved;
  document.getElementById('count-all').textContent     = total;

  const rateEl = document.getElementById('stat-rate');
  const barEl  = document.getElementById('stat-bar');
  if (rateEl) rateEl.textContent = rate + '%';
  if (barEl)  barEl.style.width  = rate + '%';
}


/* ────────────────────────────────────────────
   TOAST
   ──────────────────────────────────────────── */
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className   = 'toast show ' + type;
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}


/* ────────────────────────────────────────────
   INIT
   ──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Pre-fill datetime on load
  const dt = document.getElementById('f-datetime');
  if (dt) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    dt.value = now.toISOString().slice(0, 16);
  }
});


/* ────────────────────────────────────────────
   ACCOUNT PANEL
   ──────────────────────────────────────────── */

/** Open the account slide-up panel and populate fields */
function openAccount() {
  const overlay = document.getElementById('account-overlay');
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Populate profile card from currentUser
  if (currentUser) {
    const nameEl   = document.getElementById('acct-name');
    const avatarEl = document.getElementById('acct-avatar-img');
    const piName   = document.getElementById('pi-name');
    const piEmail  = document.getElementById('pi-email');

    if (nameEl)   nameEl.textContent   = currentUser.name;
    if (avatarEl) avatarEl.textContent = currentUser.initials;
    if (piName)   piName.value         = currentUser.name;
    if (piEmail)  piEmail.value        = currentUser.email || '';
  }

  // Set join date
  const joinedEl = document.getElementById('acct-joined');
  if (joinedEl) {
    joinedEl.textContent = new Date().toLocaleDateString('en-PH', {
      month: 'long', day: 'numeric', year: 'numeric'
    });
  }
}

/** Close the account panel (call from overlay click or explicit close) */
function closeAccount(e) {
  // Only close when clicking the backdrop itself, not the panel
  if (e && e.target !== document.getElementById('account-overlay')) return;
  const overlay = document.getElementById('account-overlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

/** Open a sub-modal (personal | about | help) */
function openAccountModal(name) {
  const modal = document.getElementById('modal-' + name);
  if (modal) modal.classList.add('open');
}

/** Close a sub-modal — called from back button or backdrop click */
function closeModal(name, e) {
  if (e) {
    const modal = document.getElementById('modal-' + name);
    if (e.target !== modal) return;
  }
  const modal = document.getElementById('modal-' + name);
  if (modal) modal.classList.remove('open');
}

/** Save personal info (mock — updates currentUser in memory) */
function savePersonalInfo() {
  const name  = (document.getElementById('pi-name')  || {}).value || '';
  const email = (document.getElementById('pi-email') || {}).value || '';
  const phone = (document.getElementById('pi-phone') || {}).value || '';

  if (name && currentUser) {
    currentUser.name     = name;
    currentUser.email    = email;
    currentUser.phone    = phone;
    currentUser.initials = name.split(' ')
      .map(w => w[0]).join('').toUpperCase().slice(0, 2);

    // Reflect changes across the UI
    document.getElementById('greet-name').textContent  = currentUser.name;
    document.getElementById('user-avatar').textContent = currentUser.initials;
    const acctName   = document.getElementById('acct-name');
    const acctAvatar = document.getElementById('acct-avatar-img');
    if (acctName)   acctName.textContent   = currentUser.name;
    if (acctAvatar) acctAvatar.textContent = currentUser.initials;
  }

  closeModal('personal');
  showToast('Personal info updated', 'success');
}

/** Toggle a FAQ accordion item */
function toggleFaq(el) {
  const item = el.closest('.faq-item');
  if (!item) return;
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}