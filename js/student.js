/**
 * ============================================================================
 * MODUL HALAMAN SISWA ASRAMA — MUTABA'AH YAUMIYAH (js/student.js)
 * ============================================================================
 */

async function renderStudentDashboard(container) {
  document.getElementById('topbar-page-title').textContent = 'Beranda Siswa Asrama';
  document.getElementById('topbar-page-subtitle').textContent = 'Pantau capaian ibadah harian dan poin ketertiban Anda';

  const data = await apiCall('getDashboard');
  const p = (data.personal_profiles && data.personal_profiles[0]) || {
    full_name: STATE.user.full_name, class_name: '-', dorm_room: '-',
    filled_today: false, points: { total_tertib: 0, total_pelanggaran: 0, poin_akhir: 0 }, recent_records: []
  };

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div>
          <div class="stat-label">Status Mutaba’ah Hari Ini</div>
          <div class="stat-value" style="font-size:20px;">${p.filled_today ? 'Sudah Mengisi' : 'Belum Mengisi'}</div>
          <div class="stat-sub">${p.filled_today ? 'Capaian: ' + p.today_record.completion_rate + '%' : 'Segera isi amalan hari ini'}</div>
        </div>
        <div class="stat-icon ${p.filled_today ? '' : 'gold'}"><i class="ri-calendar-check-line"></i></div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Total Poin Tertib</div><div class="stat-value" style="color:var(--success)">+${p.points.total_tertib}</div></div>
        <div class="stat-icon"><i class="ri-medal-line"></i></div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Poin Akhir Anda</div><div class="stat-value">${p.points.poin_akhir}</div><div class="stat-sub">Pelanggaran: -${p.points.total_pelanggaran}</div></div>
        <div class="stat-icon info"><i class="ri-award-line"></i></div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title"><i class="ri-history-line"></i> Riwayat Mutaba’ah Terakhir</div>
        <button class="btn btn-primary btn-sm" onclick="navigateTo('student-mutabaah')"><i class="ri-edit-box-line"></i> Isi Mutaba’ah Hari Ini</button>
      </div>
      <div class="card-body table-responsive">
        <table>
          <thead><tr><th>Tanggal</th><th>Capaian</th><th>Status Verifikasi</th><th>Catatan Musyrif</th></tr></thead>
          <tbody>
            ${(p.recent_records || []).length === 0 ? '<tr><td colspan="4" style="text-align:center;">Belum ada riwayat mutaba’ah.</td></tr>' : p.recent_records.map(r => `
              <tr>
                <td><strong>${escapeHtml(r.record_date)}</strong></td>
                <td>${r.completion_rate}%</td>
                <td><span class="badge ${r.verification_status === 'TERVERIFIKASI' ? 'badge-success' : 'badge-warning'}">${escapeHtml(r.verification_status)}</span></td>
                <td>${escapeHtml(r.teacher_note || '-')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function renderStudentMutabaahFormPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Isi Mutaba’ah Harian';
  document.getElementById('topbar-page-subtitle').textContent = 'Centang atau isi amalan yang telah Anda laksanakan';

  const indicators = await apiCall('getIndicators');
  container.innerHTML = `
    <div class="card">
      <div class="card-header"><div class="card-title"><i class="ri-edit-box-line"></i> Lembar Mutaba’ah Yaumiyah</div></div>
      <div class="card-body">
        <form id="student-mtb-form">
          <div class="form-group" style="max-width:260px;">
            <label>Tanggal Mutaba’ah</label>
            <input type="date" id="mtb-date" value="${getTodayStr()}" max="${getTodayStr()}" required>
          </div>

          ${indicators.map(ind => `
            <div class="indicator-item">
              <div>
                <div style="font-weight:700;">${escapeHtml(ind.title)}</div>
                <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(ind.category)} • Target: ${escapeHtml(ind.target_info)}</div>
              </div>
              ${ind.input_type === 'NUMBER'
                ? `<input type="number" class="mtb-ind-input" data-id="${ind.indicator_id}" data-type="NUMBER" min="0" value="0" style="width:90px;">`
                : `<input type="checkbox" class="indicator-check mtb-ind-input" data-id="${ind.indicator_id}" data-type="BOOLEAN">`
              }
            </div>
          `).join('')}

          <div class="form-group" style="margin-top:16px;">
            <label>Catatan / Muhasabah Harian (Opsional)</label>
            <textarea id="mtb-note" rows="2" placeholder="Tuliskan catatan ibadah atau kendala hari ini..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-lg"><i class="ri-save-line"></i> Simpan Laporan Mutaba’ah</button>
        </form>
      </div>
    </div>
  `;

  document.getElementById('student-mtb-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const entries = {};
    document.querySelectorAll('.mtb-ind-input').forEach(el => {
      const id = el.getAttribute('data-id');
      const type = el.getAttribute('data-type');
      entries[id] = type === 'NUMBER' ? Number(el.value || 0) : el.checked;
    });

    showLoader(true, 'Menyimpan mutaba’ah...');
    try {
      const res = await apiCall('submitMutabaah', {
        record_date: document.getElementById('mtb-date').value,
        entries,
        student_note: document.getElementById('mtb-note').value
      });
      showToast('Alhamdulillah', res.message || 'Mutaba’ah tersimpan.');
      navigateTo('dashboard');
    } catch (err) { showToast('Gagal', err.message, 'error'); } finally { showLoader(false); }
  });
}

async function renderStudentPointsPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Lembar Input & Riwayat Poin';
  document.getElementById('topbar-page-subtitle').textContent = 'Centang poin ketertiban pada tabel di bawah ini lalu klik Submit';

  const [trxs, students] = await Promise.all([
    apiCall('getPointTransactions'),
    apiCall('getStudents').catch(() => [])
  ]);

  const myProfile = students.find(s => String(s.student_id) === String(STATE.user.ref_id));
  const myGender = myProfile && myProfile.gender ? String(myProfile.gender).toUpperCase() : 'ALL';
  const genderLabel = myGender === 'P' ? 'Akhwat (Putri)' : myGender === 'L' ? 'Ikhwan (Putra)' : 'Siswa Asrama';

  const cats = await apiCall('getPointCategories', { gender: myGender === 'ALL' ? '' : myGender });
  const tertibCats = cats.filter(c => c.type === 'TERTIB');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i class="ri-table-line"></i> Tabel Checklist Poin (${escapeHtml(genderLabel)})</div>
        <div id="live-clock-badge" class="badge badge-info" style="font-size:12px;padding:6px 12px;">
          <i class="ri-time-line"></i> <span id="live-clock-text">Memuat waktu...</span>
        </div>
      </div>
      <div class="card-body">
        <form id="student-point-sheet-form">
          <div class="form-row" style="margin-bottom:16px;background:var(--bg-muted);padding:14px;border-radius:var(--radius-sm);border:1px solid var(--border-color);">
            <div class="form-group" style="margin-bottom:0;">
              <label for="sp-date"><i class="ri-calendar-event-line"></i> Pilih Tanggal Pemasukan Poin</label>
              <input type="date" id="sp-date" value="${getTodayStr()}" max="${getTodayStr()}" required>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label for="sp-notes"><i class="ri-chat-1-line"></i> Catatan / Keterangan Tambahan (Opsional)</label>
              <input type="text" id="sp-notes" placeholder="Contoh: Shalat berjamaah & memakai ciput putih rapi">
            </div>
          </div>

          <div class="table-responsive" style="border:1px solid var(--border-strong);border-radius:var(--radius-sm);">
            <table style="margin:0;">
              <thead>
                <tr>
                  <th style="width:48px;text-align:center;">No</th>
                  <th style="width:95px;">Kode</th>
                  <th>Item Poin Ketertiban (${escapeHtml(genderLabel)})</th>
                  <th style="width:110px;text-align:center;">Poin</th>
                  <th style="width:110px;text-align:center;background:var(--primary-light);color:var(--primary);">Centang</th>
                </tr>
              </thead>
              <tbody>
                ${tertibCats.length === 0
                  ? '<tr><td colspan="5" style="text-align:center;padding:20px;">Belum ada item poin tersedia.</td></tr>'
                  : tertibCats.map((c, idx) => `
                    <tr onclick="togglePointRowCheckbox('${c.category_id}', event)" style="cursor:pointer;">
                      <td style="text-align:center;font-weight:600;color:var(--text-muted);">${idx + 1}</td>
                      <td><span class="badge badge-neutral">${escapeHtml(c.code)}</span></td>
                      <td>
                        <div style="font-weight:700;color:var(--text-main);">${escapeHtml(c.title)}</div>
                        ${c.description ? `<div style="font-size:12px;color:var(--text-muted);">${escapeHtml(c.description)}</div>` : ''}
                      </td>
                      <td style="text-align:center;"><span class="badge badge-success">+${c.default_points} Poin</span></td>
                      <td style="text-align:center;background:var(--bg-muted);">
                        <input type="checkbox" class="indicator-check sp-sheet-cb" id="cb-${c.category_id}" value="${c.category_id}" data-pts="${c.default_points}" onchange="updateSelectedPointsSummary()">
                      </td>
                    </tr>
                  `).join('')}
              </tbody>
              <tfoot>
                <tr style="background:var(--primary-light);font-weight:700;">
                  <td colspan="3" style="text-align:right;color:var(--primary);">Total Poin Dipilih:</td>
                  <td style="text-align:center;color:var(--primary);font-size:15px;" id="sp-total-selected-pts">0 Poin</td>
                  <td style="text-align:center;color:var(--primary);" id="sp-total-selected-count">0 Item</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div style="font-size:12.5px;color:var(--text-secondary);">
              <i class="ri-information-line"></i> Waktu pengisian otomatis dicatat oleh sistem saat Anda menekan tombol Submit.
            </div>
            <button type="submit" class="btn btn-primary btn-lg">
              <i class="ri-send-plane-fill"></i> Submit Poin Terpilih
            </button>
          </div>
        </form>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title"><i class="ri-history-line"></i> Riwayat Poin Saya</div></div>
      <div class="card-body table-responsive">
        <table>
          <thead><tr><th>Tanggal Poin</th><th>Jenis</th><th>Item Poin</th><th>Poin</th><th>Waktu Input & Catatan</th><th>Status</th></tr></thead>
          <tbody>
            ${trxs.length === 0 ? '<tr><td colspan="6" style="text-align:center;">Belum ada riwayat poin.</td></tr>' : trxs.map(t => `
              <tr>
                <td><strong>${escapeHtml(t.transaction_date)}</strong></td>
                <td><span class="badge ${t.point_type === 'TERTIB' ? 'badge-success' : 'badge-danger'}">${escapeHtml(t.point_type)}</span></td>
                <td>${escapeHtml(t.category_name)}</td>
                <td><strong>${t.points}</strong></td>
                <td style="font-size:12px;color:var(--text-secondary);">${escapeHtml(t.notes || '-')}</td>
                <td><span class="badge ${t.status === 'DISETUJUI' ? 'badge-success' : t.status === 'DITOLAK' ? 'badge-danger' : 'badge-warning'}">${escapeHtml(t.status)}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  startLiveClockBadge();

  document.getElementById('student-point-sheet-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const checkedBoxes = Array.from(document.querySelectorAll('.sp-sheet-cb:checked'));
    if (checkedBoxes.length === 0) {
      showToast('Peringatan', 'Silakan centang minimal 1 poin pada tabel terlebih dahulu.', 'warning');
      return;
    }

    const now = new Date();
    const hariIniStr = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const jamStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const submittedTimeLabel = `Diinput: ${hariIniStr}, Pukul ${jamStr}`;
    const selectedDate = document.getElementById('sp-date').value;
    const extraNotes = document.getElementById('sp-notes').value.trim();

    showLoader(true, 'Mengirim checklist poin...');
    try {
      let res;
      try {
        res = await apiCall('submitBatchPoints', {
          transaction_date: selectedDate,
          category_ids: checkedBoxes.map(cb => cb.value),
          notes: extraNotes,
          submitted_time_label: submittedTimeLabel
        });
      } catch (batchErr) {
        if (String(batchErr.message || '').includes('submitBatchPoints')) {
          const noteText = `[${submittedTimeLabel}]${extraNotes ? ' ' + extraNotes : ''}`;
          for (const cb of checkedBoxes) {
            await apiCall('submitPoint', {
              category_id: cb.value,
              point_type: 'TERTIB',
              points: Number(cb.getAttribute('data-pts') || 5),
              transaction_date: selectedDate,
              notes: noteText
            });
          }
          res = { message: `${checkedBoxes.length} poin berhasil dikirim (${submittedTimeLabel}).` };
        } else {
          throw batchErr;
        }
      }
      showToast('Berhasil', res.message || 'Checklist poin berhasil dikirim.');
      navigateTo('student-points');
    } catch (err) {
      showToast('Gagal', err.message, 'error');
    } finally {
      showLoader(false);
    }
  });
}

function togglePointRowCheckbox(categoryId, event) {
  if (event && event.target && event.target.type === 'checkbox') return;
  const cb = document.getElementById('cb-' + categoryId);
  if (cb) {
    cb.checked = !cb.checked;
    updateSelectedPointsSummary();
  }
}

function updateSelectedPointsSummary() {
  const checked = Array.from(document.querySelectorAll('.sp-sheet-cb:checked'));
  const totalPts = checked.reduce((sum, cb) => sum + Number(cb.getAttribute('data-pts') || 0), 0);
  const ptsEl = document.getElementById('sp-total-selected-pts');
  const cntEl = document.getElementById('sp-total-selected-count');
  if (ptsEl) ptsEl.textContent = '+' + totalPts + ' Poin';
  if (cntEl) cntEl.textContent = checked.length + ' Item';
}

function startLiveClockBadge() {
  if (window.__POINT_CLOCK_INTERVAL) clearInterval(window.__POINT_CLOCK_INTERVAL);
  const updateClock = () => {
    const el = document.getElementById('live-clock-text');
    if (!el) {
      clearInterval(window.__POINT_CLOCK_INTERVAL);
      return;
    }
    const now = new Date();
    const tgl = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    el.textContent = `Hari ini: ${tgl} • Jam ${jam}`;
  };
  updateClock();
  window.__POINT_CLOCK_INTERVAL = setInterval(updateClock, 1000);
}
