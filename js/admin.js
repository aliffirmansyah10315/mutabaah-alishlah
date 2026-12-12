/**
 * ============================================================================
 * MODUL HALAMAN ADMIN — MUTABA'AH YAUMIYAH (js/admin.js)
 * ============================================================================
 */

async function renderAdminDashboard(container) {
  document.getElementById('topbar-page-title').textContent = 'Dashboard Utama Admin';
  document.getElementById('topbar-page-subtitle').textContent = 'Ringkasan Aktivitas Ibadah & Kedisiplinan Siswa Asrama';

  const data = await apiCall('getDashboard');
  const s = data.summary || {};
  const boardIkhwan = data.leaderboard_ikhwan || [];
  const boardAkhwat = data.leaderboard_akhwat || [];

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Siswa Asrama</div>
          <div class="stat-value">${s.total_students || 0}</div>
          <div class="stat-sub">Tahun Ajaran 2026/2027</div>
        </div>
        <div class="stat-icon"><i class="ri-group-line"></i></div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Sudah Isi Mutaba’ah Hari Ini</div>
          <div class="stat-value">${s.filled_today_count || 0}</div>
          <div class="stat-sub">Belum mengisi: ${s.unfilled_today_count || 0} siswa</div>
        </div>
        <div class="stat-icon info"><i class="ri-checkbox-circle-line"></i></div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Pengajuan Poin Menunggu</div>
          <div class="stat-value">${s.pending_points_count || 0}</div>
          <div class="stat-sub">Perlu persetujuan Admin/Musyrif</div>
        </div>
        <div class="stat-icon gold"><i class="ri-time-line"></i></div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Indikator Mutaba’ah Aktif</div>
          <div class="stat-value">${s.active_indicators_count || 0}</div>
          <div class="stat-sub">Target ibadah harian</div>
        </div>
        <div class="stat-icon"><i class="ri-list-check-2"></i></div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header" style="background:linear-gradient(90deg, #e0f2fe 0%, #ffffff 100%);">
          <div class="card-title" style="color:#0369a1;"><i class="ri-trophy-line" style="color:#0284c7;"></i> Papan Peringkat Ikhwan (Putra)</div>
          <span class="badge badge-info">${boardIkhwan.length} Santri</span>
        </div>
        <div class="card-body table-responsive" style="max-height:380px;overflow-y:auto;">
          <table>
            <thead><tr><th style="width:55px;">Rank</th><th>Nama Santri Ikhwan</th><th>Kelas</th><th>Tertib</th><th>Pelanggaran</th><th>Poin Akhir</th></tr></thead>
            <tbody>
              ${boardIkhwan.length === 0 ? '<tr><td colspan="6" style="text-align:center;">Belum ada data santri ikhwan.</td></tr>' : boardIkhwan.map((st, idx) => `
                <tr>
                  <td><strong>#${idx + 1}</strong> ${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : ''}</td>
                  <td><strong>${escapeHtml(st.full_name)}</strong></td>
                  <td>${escapeHtml(st.class_name)}</td>
                  <td style="color:var(--success)">+${st.total_tertib}</td>
                  <td style="color:var(--danger)">-${st.total_pelanggaran}</td>
                  <td><span class="badge badge-info">${st.poin_akhir}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header" style="background:linear-gradient(90deg, #fce7f3 0%, #ffffff 100%);">
          <div class="card-title" style="color:#be185d;"><i class="ri-trophy-line" style="color:#db2777;"></i> Papan Peringkat Akhwat (Putri)</div>
          <span class="badge" style="background:#fce7f3;color:#be185d;">${boardAkhwat.length} Santri</span>
        </div>
        <div class="card-body table-responsive" style="max-height:380px;overflow-y:auto;">
          <table>
            <thead><tr><th style="width:55px;">Rank</th><th>Nama Santri Akhwat</th><th>Kelas</th><th>Tertib</th><th>Pelanggaran</th><th>Poin Akhir</th></tr></thead>
            <tbody>
              ${boardAkhwat.length === 0 ? '<tr><td colspan="6" style="text-align:center;">Belum ada data santri akhwat.</td></tr>' : boardAkhwat.map((st, idx) => `
                <tr>
                  <td><strong>#${idx + 1}</strong> ${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : ''}</td>
                  <td><strong>${escapeHtml(st.full_name)}</strong></td>
                  <td>${escapeHtml(st.class_name)}</td>
                  <td style="color:var(--success)">+${st.total_tertib}</td>
                  <td style="color:var(--danger)">-${st.total_pelanggaran}</td>
                  <td><span class="badge" style="background:#fce7f3;color:#be185d;">${st.poin_akhir}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title"><i class="ri-line-chart-line"></i> Tren Kepatuhan Mutaba’ah 7 Hari Terakhir (%)</div>
        <button type="button" class="btn btn-primary btn-sm" onclick="navigateTo('biweekly-point-recap')">
          <i class="ri-calendar-2-line"></i> Rekap Poin 2 Minggu & Kirim
        </button>
      </div>
      <div class="card-body">
        <canvas id="adminTrendChart" height="95"></canvas>
      </div>
    </div>
  `;

  renderTrendChart('adminTrendChart', data.trend_7_days || []);
}

function getTwoWeeksAgoStr(endDateStr) {
  const d = new Date(endDateStr + 'T00:00:00');
  d.setDate(d.getDate() - 13);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

async function renderBiweeklyPointRecapPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Rekapitulasi Poin 2 Minggu';
  document.getElementById('topbar-page-subtitle').textContent = 'Rekap otomatis poin tertib & pelanggaran selama 14 hari per siswa dan kirim langsung';

  const defaultEnd = getTodayStr();
  const defaultStart = getTwoWeeksAgoStr(defaultEnd);

  container.innerHTML = `
    <div class="card">
      <div class="card-header" style="background:linear-gradient(90deg, var(--primary-light) 0%, #ffffff 100%);">
        <div class="card-title"><i class="ri-calendar-2-line"></i> Filter Periode Rekap Poin (2 Minggu / 14 Hari)</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="exportBiweeklyRecapCSV()">
            <i class="ri-file-excel-2-line"></i> Unduh Excel (CSV)
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="sendBiweeklyRecapAction()">
            <i class="ri-send-plane-fill"></i> Kirim Rekap 2 Minggu Sekarang
          </button>
        </div>
      </div>
      <div class="card-body">
        <div class="form-row" style="align-items:end;margin-bottom:16px;">
          <div class="form-group" style="margin-bottom:0;">
            <label>Tanggal Mulai (Awal 2 Minggu)</label>
            <input type="date" id="bw-start-date" value="${defaultStart}">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Tanggal Selesai (Akhir Periode)</label>
            <input type="date" id="bw-end-date" value="${defaultEnd}">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Filter Kelas / Gender</label>
            <select id="bw-filter-group" onchange="renderBiweeklyTableBody()">
              <option value="ALL">Semua Siswa Asrama</option>
              <option value="L">Khusus Ikhwan (Putra)</option>
              <option value="P">Khusus Akhwat (Putri)</option>
              <option value="Kelas X">Kelas X</option>
              <option value="Kelas XI">Kelas XI</option>
              <option value="Kelas XII">Kelas XII</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <button type="button" class="btn btn-primary btn-block" onclick="loadBiweeklyRecapData()">
              <i class="ri-refresh-line"></i> Hitung Ulang 2 Minggu
            </button>
          </div>
        </div>

        <div id="bw-summary-bar" class="alert alert-info" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <span>Memuat ringkasan periode...</span>
        </div>

        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th style="width:42px;text-align:center;">
                  <input type="checkbox" id="bw-check-all" checked onchange="toggleAllBiweeklyCheckboxes(this.checked)" style="width:16px;height:16px;accent-color:var(--primary);">
                </th>
                <th style="width:50px;">Rank</th>
                <th>Nama Siswa Asrama</th>
                <th>L/P</th>
                <th>Kelas</th>
                <th>Poin Tertib</th>
                <th>Pelanggaran</th>
                <th>Poin Akhir (2 Minggu)</th>
                <th>Orang Tua Terhubung</th>
                <th>Aksi Cepat</th>
              </tr>
            </thead>
            <tbody id="bw-table-body">
              <tr><td colspan="10" style="text-align:center;padding:24px;">Memuat data rekap 2 minggu...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  await loadBiweeklyRecapData();
}

async function loadBiweeklyRecapData() {
  const startInput = document.getElementById('bw-start-date');
  const endInput = document.getElementById('bw-end-date');
  if (!startInput || !endInput) return;

  showLoader(true, 'Menghitung rekap poin 2 minggu...');
  try {
    const data = await apiCall('getBiweeklyPointRecap', {
      start_date: startInput.value,
      end_date: endInput.value
    });
    window.__BIWEEKLY_RECAP_DATA = data;
    renderBiweeklyTableBody();
  } catch (err) {
    showToast('Gagal', err.message, 'error');
  } finally {
    showLoader(false);
  }
}

function renderBiweeklyTableBody() {
  const data = window.__BIWEEKLY_RECAP_DATA;
  const tbody = document.getElementById('bw-table-body');
  const sumBar = document.getElementById('bw-summary-bar');
  if (!data || !tbody) return;

  const filterVal = (document.getElementById('bw-filter-group') || {}).value || 'ALL';
  const filtered = (data.rows || []).filter(r => {
    if (filterVal === 'ALL') return true;
    if (filterVal === 'L' || filterVal === 'P') return r.gender === filterVal;
    return r.class_name === filterVal;
  });

  if (sumBar) {
    sumBar.innerHTML = `
      <div><strong>Periode Aktif:</strong> ${escapeHtml(data.start_date)} s.d. ${escapeHtml(data.end_date)} (14 Hari) • <strong>${filtered.length} Siswa</strong> ditampilkan</div>
      <div style="font-size:12px;">Centang siswa lalu klik <strong>Kirim Rekap 2 Minggu Sekarang</strong> untuk mengirim laporan ke Portal Siswa & Orang Tua.</div>
    `;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px;">Tidak ada data siswa pada filter ini.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map((r, idx) => {
    const waText = encodeURIComponent(
      `Assalamu'alaikum Wr. Wb.\nBerikut Rekap Poin 2 Minggu (${data.start_date} s.d. ${data.end_date}) SMAIT Al Ishlah Gorontalo:\n` +
      `Nama: ${r.full_name} (${r.class_name})\n` +
      `• Poin Tertib: +${r.total_tertib}\n` +
      `• Poin Pelanggaran: -${r.total_pelanggaran}\n` +
      `• Poin Akhir 2 Minggu: ${r.poin_akhir} Poin\n` +
      `Terima kasih atas kerja sama pembinaan ananda.`
    );

    return `
      <tr>
        <td style="text-align:center;">
          <input type="checkbox" class="bw-row-cb" value="${escapeHtml(r.student_id)}" checked style="width:16px;height:16px;accent-color:var(--primary);">
        </td>
        <td><strong>#${idx + 1}</strong></td>
        <td>
          <strong>${escapeHtml(r.full_name)}</strong>
          ${r.details_preview ? `<br><small style="color:var(--text-muted)">${escapeHtml(r.details_preview)}</small>` : ''}
        </td>
        <td>${escapeHtml(r.gender)}</td>
        <td>${escapeHtml(r.class_name)}</td>
        <td style="color:var(--success);font-weight:700;">+${r.total_tertib}</td>
        <td style="color:var(--danger);font-weight:700;">-${r.total_pelanggaran}</td>
        <td><span class="badge ${r.poin_akhir >= 0 ? 'badge-success' : 'badge-danger'}">${r.poin_akhir} Poin</span></td>
        <td>
          ${r.has_parent_account
            ? `<span class="badge badge-success">${escapeHtml(r.parent_names)}</span>`
            : `<span class="badge badge-neutral">Belum terhubung</span>`}
        </td>
        <td>
          <a href="https://wa.me/?text=${waText}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" title="Kirim via WhatsApp">
            <i class="ri-whatsapp-line" style="color:#16a34a;"></i> WA
          </a>
        </td>
      </tr>
    `;
  }).join('');
}

function toggleAllBiweeklyCheckboxes(checked) {
  document.querySelectorAll('.bw-row-cb').forEach(cb => { cb.checked = checked; });
}

async function sendBiweeklyRecapAction() {
  const data = window.__BIWEEKLY_RECAP_DATA;
  if (!data) return;
  const selectedIds = Array.from(document.querySelectorAll('.bw-row-cb:checked')).map(cb => cb.value);
  if (selectedIds.length === 0) {
    showToast('Peringatan', 'Centang minimal 1 siswa yang akan dikirimkan rekap poin 2 minggunya.', 'warning');
    return;
  }

  showLoader(true, 'Mengirim rekap poin 2 minggu ke portal Siswa & Orang Tua...');
  try {
    const res = await apiCall('sendBiweeklyPointRecap', {
      start_date: data.start_date,
      end_date: data.end_date,
      student_ids: selectedIds
    });
    showToast('Rekap Terkirim', res.message || 'Rekap poin 2 minggu berhasil dikirim.');
  } catch (err) {
    showToast('Gagal', err.message, 'error');
  } finally {
    showLoader(false);
  }
}

function exportBiweeklyRecapCSV() {
  const data = window.__BIWEEKLY_RECAP_DATA;
  if (!data || !data.rows || data.rows.length === 0) {
    showToast('Peringatan', 'Belum ada data rekap untuk diunduh.', 'warning');
    return;
  }

  const headers = ['No', 'NIS', 'Nama Siswa', 'Gender', 'Kelas', 'Periode Mulai', 'Periode Selesai', 'Poin Tertib', 'Pelanggaran', 'Poin Akhir', 'Orang Tua'];
  const csvLines = [headers.join(',')];

  data.rows.forEach((r, idx) => {
    const line = [
      idx + 1,
      `"${String(r.nis || '').replace(/"/g, '""')}"`,
      `"${String(r.full_name || '').replace(/"/g, '""')}"`,
      r.gender,
      `"${String(r.class_name || '').replace(/"/g, '""')}"`,
      data.start_date,
      data.end_date,
      r.total_tertib,
      r.total_pelanggaran,
      r.poin_akhir,
      `"${String(r.parent_names || '').replace(/"/g, '""')}"`
    ];
    csvLines.push(line.join(','));
  });

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Rekap_Poin_2_Minggu_${data.start_date}_sd_${data.end_date}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Berhasil', 'File Excel (CSV) rekap poin 2 minggu berhasil diunduh.');
}

function renderTrendChart(canvasId, trendData) {
  const ctx = document.getElementById(canvasId);
  if (!ctx || typeof Chart === 'undefined') return;
  if (STATE.chartInstance) STATE.chartInstance.destroy();
  STATE.chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: trendData.map(d => d.date),
      datasets: [{
        label: 'Rata-rata Capaian Ibadah (%)',
        data: trendData.map(d => d.avg_completion),
        borderColor: '#0f5132',
        backgroundColor: 'rgba(15, 81, 50, 0.12)',
        fill: true,
        tension: 0.35
      }]
    },
    options: { responsive: true, scales: { y: { min: 0, max: 100 } } }
  });
}

async function renderIndicatorsPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Indikator Mutaba’ah Harian';
  document.getElementById('topbar-page-subtitle').textContent = 'Kelola daftar amalan harian siswa asrama';

  const list = await apiCall('getIndicators', { includeInactive: true });
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i class="ri-list-check-2"></i> Daftar Indikator Mutaba’ah</div>
        <button class="btn btn-primary btn-sm" onclick="openIndicatorFormModal()"><i class="ri-add-line"></i> Tambah Indikator</button>
      </div>
      <div class="card-body table-responsive">
        <table>
          <thead>
            <tr><th>Kode</th><th>Judul Amalan</th><th>Kategori</th><th>Tipe Input</th><th>Bobot</th><th>Status</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            ${list.map(ind => `
              <tr>
                <td><strong>${escapeHtml(ind.code)}</strong></td>
                <td>${escapeHtml(ind.title)}<br><small style="color:var(--text-muted)">${escapeHtml(ind.target_info)}</small></td>
                <td>${escapeHtml(ind.category)}</td>
                <td><span class="badge badge-neutral">${escapeHtml(ind.input_type)}</span></td>
                <td>${ind.weight}%</td>
                <td>${ind.is_active ? '<span class="badge badge-success">Aktif</span>' : '<span class="badge badge-danger">Nonaktif</span>'}</td>
                <td><button class="btn btn-outline btn-sm" onclick='openIndicatorFormModal(${JSON.stringify(ind)})'>Edit</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openIndicatorFormModal(ind = null) {
  openModal(ind ? 'Edit Indikator Mutaba’ah' : 'Tambah Indikator Mutaba’ah', `
    <form onsubmit="submitIndicatorForm(event, '${ind ? ind.indicator_id : ''}')">
      <div class="form-row">
        <div class="form-group"><label>Kode</label><input type="text" id="ind-code" value="${escapeHtml(ind ? ind.code : '')}" placeholder="SHL-04" required></div>
        <div class="form-group"><label>Kategori</label><input type="text" id="ind-cat" value="${escapeHtml(ind ? ind.category : 'Shalat Sunnah')}" required></div>
      </div>
      <div class="form-group"><label>Judul Indikator</label><input type="text" id="ind-title" value="${escapeHtml(ind ? ind.title : '')}" required></div>
      <div class="form-row">
        <div class="form-group">
          <label>Tipe Input</label>
          <select id="ind-type">
            <option value="BOOLEAN" ${ind && ind.input_type === 'BOOLEAN' ? 'selected' : ''}>Ya / Tidak (Checklist)</option>
            <option value="NUMBER" ${ind && ind.input_type === 'NUMBER' ? 'selected' : ''}>Angka (Halaman/Rakaat)</option>
          </select>
        </div>
        <div class="form-group"><label>Bobot (%)</label><input type="number" id="ind-weight" value="${ind ? ind.weight : 10}" min="1" max="100" required></div>
      </div>
      <div class="form-group"><label>Keterangan Target</label><input type="text" id="ind-target" value="${escapeHtml(ind ? ind.target_info : '')}"></div>
      <button type="submit" class="btn btn-primary btn-block">Simpan Indikator</button>
    </form>
  `);
}

async function submitIndicatorForm(e, indicatorId) {
  e.preventDefault();
  showLoader(true);
  try {
    const res = await apiCall('saveIndicator', {
      indicator_id: indicatorId || undefined,
      code: document.getElementById('ind-code').value,
      category: document.getElementById('ind-cat').value,
      title: document.getElementById('ind-title').value,
      input_type: document.getElementById('ind-type').value,
      weight: document.getElementById('ind-weight').value,
      target_info: document.getElementById('ind-target').value
    });
    showToast('Berhasil', res.message || 'Indikator tersimpan.');
    closeModal();
    navigateTo('mutabaah-indicators');
  } catch (err) { showToast('Gagal', err.message, 'error'); } finally { showLoader(false); }
}

async function renderPointCategoriesPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Kategori Poin Tertib & Pelanggaran';
  document.getElementById('topbar-page-subtitle').textContent = 'Atur jenis poin pembinaan khusus Ikhwan, Akhwat, maupun Umum';

  const list = await apiCall('getPointCategories', { includeInactive: true });
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i class="ri-price-tag-3-line"></i> Daftar Kategori Poin</div>
        <button class="btn btn-primary btn-sm" onclick="openPointCatModal()"><i class="ri-add-line"></i> Tambah Kategori Poin</button>
      </div>
      <div class="card-body table-responsive">
        <table>
          <thead><tr><th>Kode</th><th>Jenis</th><th>Sasaran</th><th>Judul Kategori</th><th>Poin Default</th><th>Keterangan</th><th>Aksi</th></tr></thead>
          <tbody>
            ${list.map(c => {
              const tg = String(c.target_gender || 'ALL').toUpperCase();
              const tgBadge = tg === 'L'
                ? '<span class="badge badge-info">Ikhwan (L)</span>'
                : tg === 'P'
                  ? '<span class="badge" style="background:#fce7f3;color:#be185d;">Akhwat (P)</span>'
                  : '<span class="badge badge-neutral">Semua (Umum)</span>';
              return `
                <tr>
                  <td><strong>${escapeHtml(c.code)}</strong></td>
                  <td><span class="badge ${c.type === 'TERTIB' ? 'badge-success' : 'badge-danger'}">${escapeHtml(c.type)}</span></td>
                  <td>${tgBadge}</td>
                  <td>${escapeHtml(c.title)}</td>
                  <td><strong>${c.default_points}</strong></td>
                  <td>${escapeHtml(c.description)}</td>
                  <td><button class="btn btn-outline btn-sm" onclick='openPointCatModal(${JSON.stringify(c)})'>Edit</button></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openPointCatModal(cat = null) {
  const tg = cat && cat.target_gender ? String(cat.target_gender).toUpperCase() : 'ALL';
  openModal(cat ? 'Edit Kategori Poin' : 'Tambah Kategori Poin', `
    <form onsubmit="submitPointCatForm(event, '${cat ? cat.category_id : ''}')">
      <div class="form-row">
        <div class="form-group">
          <label>Jenis Poin</label>
          <select id="pcat-type">
            <option value="TERTIB" ${cat && cat.type === 'TERTIB' ? 'selected' : ''}>TERTIB (Penambah)</option>
            <option value="PELANGGARAN" ${cat && cat.type === 'PELANGGARAN' ? 'selected' : ''}>PELANGGARAN (Pengurang)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Sasaran Santri</label>
          <select id="pcat-gender">
            <option value="ALL" ${tg === 'ALL' ? 'selected' : ''}>Semua Santri (Ikhwan & Akhwat)</option>
            <option value="L" ${tg === 'L' ? 'selected' : ''}>Khusus Ikhwan (Putra)</option>
            <option value="P" ${tg === 'P' ? 'selected' : ''}>Khusus Akhwat (Putri)</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Kode</label><input type="text" id="pcat-code" value="${escapeHtml(cat ? cat.code : '')}" placeholder="TRB-AKH-03" required></div>
        <div class="form-group"><label>Jumlah Poin Default</label><input type="number" id="pcat-pts" value="${cat ? cat.default_points : 10}" min="1" required></div>
      </div>
      <div class="form-group"><label>Nama Kategori Poin</label><input type="text" id="pcat-title" value="${escapeHtml(cat ? cat.title : '')}" placeholder="Contoh: Menggunakan Ciput Putih" required></div>
      <div class="form-group"><label>Deskripsi</label><input type="text" id="pcat-desc" value="${escapeHtml(cat ? cat.description : '')}"></div>
      <button type="submit" class="btn btn-primary btn-block">Simpan Kategori Poin</button>
    </form>
  `);
}

async function submitPointCatForm(e, categoryId) {
  e.preventDefault();
  showLoader(true);
  try {
    const res = await apiCall('savePointCategory', {
      category_id: categoryId || undefined,
      type: document.getElementById('pcat-type').value,
      target_gender: document.getElementById('pcat-gender').value,
      code: document.getElementById('pcat-code').value,
      title: document.getElementById('pcat-title').value,
      default_points: document.getElementById('pcat-pts').value,
      description: document.getElementById('pcat-desc').value
    });
    showToast('Berhasil', res.message || 'Kategori poin disimpan.');
    closeModal();
    navigateTo('point-categories');
  } catch (err) { showToast('Gagal', err.message, 'error'); } finally { showLoader(false); }
}

async function renderStudentsPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Data Siswa Asrama';
  document.getElementById('topbar-page-subtitle').textContent = 'Daftar siswa asrama aktif SMAIT Al Ishlah Gorontalo';

  const students = await apiCall('getStudents');
  const isAdmin = STATE.user.role === 'ADMIN';

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i class="ri-group-line"></i> Daftar Siswa Asrama (${students.length})</div>
        ${isAdmin ? `<button class="btn btn-primary btn-sm" onclick="openStudentModal()"><i class="ri-user-add-line"></i> Tambah Siswa Asrama</button>` : ''}
      </div>
      <div class="card-body table-responsive">
        <table>
          <thead><tr><th>ID / NIS</th><th>Nama Lengkap</th><th>L/P</th><th>Kelas</th><th>Kamar</th><th>Poin Akhir</th>${isAdmin ? '<th>Aksi</th>' : ''}</tr></thead>
          <tbody>
            ${students.map(st => `
              <tr>
                <td><strong>${escapeHtml(st.student_id)}</strong><br><small>${escapeHtml(st.nis || '-')}</small></td>
                <td>${escapeHtml(st.full_name)}</td>
                <td>${escapeHtml(st.gender)}</td>
                <td>${escapeHtml(st.class_name)}</td>
                <td>${escapeHtml(st.dorm_room || '-')}</td>
                <td><span class="badge ${st.poin_akhir >= 0 ? 'badge-success' : 'badge-danger'}">${st.poin_akhir} Poin</span></td>
                ${isAdmin ? `<td><button class="btn btn-outline btn-sm" onclick='openStudentModal(${JSON.stringify(st)})'>Edit</button></td>` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openStudentModal(st = null) {
  openModal(st ? 'Edit Data Siswa Asrama' : 'Tambah Siswa Asrama', `
    <form onsubmit="submitStudentForm(event, '${st ? st.student_id : ''}')">
      <div class="form-group"><label>Nama Lengkap</label><input type="text" id="st-name" value="${escapeHtml(st ? st.full_name : '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>NIS</label><input type="text" id="st-nis" value="${escapeHtml(st ? st.nis : '')}"></div>
        <div class="form-group">
          <label>Jenis Kelamin</label>
          <select id="st-gender">
            <option value="L" ${st && st.gender === 'L' ? 'selected' : ''}>Laki-laki (Ikhwan)</option>
            <option value="P" ${st && st.gender === 'P' ? 'selected' : ''}>Perempuan (Akhwat)</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Kelas</label>
          <select id="st-class">
            <option value="CLS-X-2026" ${st && st.class_id === 'CLS-X-2026' ? 'selected' : ''}>Kelas X</option>
            <option value="CLS-XI-2026" ${st && st.class_id === 'CLS-XI-2026' ? 'selected' : ''}>Kelas XI</option>
            <option value="CLS-XII-2026" ${st && st.class_id === 'CLS-XII-2026' ? 'selected' : ''}>Kelas XII</option>
          </select>
        </div>
        <div class="form-group"><label>Kamar Asrama</label><input type="text" id="st-room" value="${escapeHtml(st ? st.dorm_room : '')}"></div>
      </div>
      <button type="submit" class="btn btn-primary btn-block">Simpan Data Siswa Asrama</button>
    </form>
  `);
}

async function submitStudentForm(e, studentId) {
  e.preventDefault();
  showLoader(true);
  try {
    const res = await apiCall('saveStudent', {
      student_id: studentId || undefined,
      full_name: document.getElementById('st-name').value,
      nis: document.getElementById('st-nis').value,
      gender: document.getElementById('st-gender').value,
      class_id: document.getElementById('st-class').value,
      dorm_room: document.getElementById('st-room').value
    });
    showToast('Berhasil', res.message || 'Data tersimpan.');
    closeModal();
    navigateTo('students');
  } catch (err) { showToast('Gagal', err.message, 'error'); } finally { showLoader(false); }
}

async function renderClassesTeachersPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Kelas & Musyrif/Guru';
  document.getElementById('topbar-page-subtitle').textContent = 'Pengaturan rombongan belajar dan pembina asrama';

  const data = await apiCall('getClassesAndTeachers');
  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title"><i class="ri-building-2-line"></i> Daftar Kelas</div></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Kelas</th><th>Tahun Ajaran</th><th>Musyrif / Wali</th></tr></thead>
            <tbody>
              ${(data.classes || []).map(c => `
                <tr><td><strong>${escapeHtml(c.class_name)}</strong></td><td>${escapeHtml(c.academic_year)}</td><td>${escapeHtml(c.teacher_name)}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title"><i class="ri-user-star-line"></i> Daftar Musyrif / Guru</div></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Nama Lengkap</th><th>Jabatan</th><th>No. HP</th></tr></thead>
            <tbody>
              ${(data.teachers || []).map(t => `
                <tr><td><strong>${escapeHtml(t.full_name)}</strong></td><td>${escapeHtml(t.position)}</td><td>${escapeHtml(t.phone || '-')}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

async function renderUsersPage(container) {
  document.getElementById('topbar-page-title').textContent = 'Manajemen Akun Pengguna';
  document.getElementById('topbar-page-subtitle').textContent = 'Kelola akun login Admin, Musyrif/Guru, Siswa Asrama, dan Orang Tua (termasuk relasi 1 Orang Tua dengan banyak anak)';

  const [users, students, relations] = await Promise.all([
    apiCall('getUsers'),
    apiCall('getStudents'),
    apiCall('getParentRelations').catch(() => [])
  ]);

  const relByParent = {};
  relations.forEach(r => {
    const pid = r.parent_id;
    if (!relByParent[pid]) relByParent[pid] = [];
    relByParent[pid].push(r);
  });

  window.__ADMIN_USER_CACHE = { users, students, relByParent };

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i class="ri-shield-user-line"></i> Daftar Akun Terdaftar (${users.length})</div>
        <button type="button" class="btn btn-primary btn-sm" onclick="openUserModalById('')">
          <i class="ri-user-add-line"></i> Buat Akun Baru
        </button>
      </div>
      <div class="card-body table-responsive">
        <table>
          <thead><tr><th>Username</th><th>Nama Lengkap</th><th>Peran</th><th>ID Referensi / Anak Terhubung</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${users.map(u => {
              const parentKey = u.ref_id || u.user_id;
              const linkedKids = u.role === 'ORANG_TUA' ? (relByParent[parentKey] || []) : [];
              const refDisplay = u.role === 'ORANG_TUA'
                ? (linkedKids.length > 0
                    ? linkedKids.map(k => `<span class="badge badge-success" style="margin:2px 2px 2px 0;">${escapeHtml(k.student_name)}</span>`).join('')
                    : `<span class="badge badge-warning">Belum terhubung ke anak</span>`)
                : escapeHtml(u.ref_id || '-');

              return `
                <tr>
                  <td><strong>${escapeHtml(u.username)}</strong></td>
                  <td>${escapeHtml(u.full_name)}</td>
                  <td><span class="badge badge-info">${escapeHtml(u.role)}</span></td>
                  <td>${refDisplay}</td>
                  <td>${u.is_active ? '<span class="badge badge-success">Aktif</span>' : '<span class="badge badge-danger">Nonaktif</span>'}</td>
                  <td>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openUserModalById('${escapeHtml(u.user_id)}')">
                      Edit / Atur Anak
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openUserModalById(userId) {
  const cache = window.__ADMIN_USER_CACHE || { users: [], students: [], relByParent: {} };
  const u = userId ? cache.users.find(item => String(item.user_id) === String(userId)) : null;
  openUserModal(u, cache.students, cache.relByParent);
}

function toggleParentChildrenSection() {
  const role = document.getElementById('usr-role').value;
  const parentBox = document.getElementById('parent-children-box');
  const refBox = document.getElementById('usr-ref-box');
  if (parentBox) parentBox.classList.toggle('hidden', role !== 'ORANG_TUA');
  if (refBox) refBox.classList.toggle('hidden', role === 'ORANG_TUA');
}

function filterParentStudentCheckboxes() {
  const q = (document.getElementById('parent-child-search').value || '').toLowerCase();
  document.querySelectorAll('.parent-child-option').forEach(el => {
    const name = el.getAttribute('data-name') || '';
    el.style.display = name.includes(q) ? 'flex' : 'none';
  });
}

function openUserModal(u = null, students = [], relByParent = {}) {
  const isParent = u && u.role === 'ORANG_TUA';
  const parentKey = u ? (u.ref_id || u.user_id) : '';
  const selectedIds = new Set((relByParent[parentKey] || []).map(r => String(r.student_id)));

  openModal(u ? 'Edit Akun & Pengaturan Relasi' : 'Buat Akun Pengguna Baru', `
    <form onsubmit="submitUserForm(event, '${u ? u.user_id : ''}', '${escapeHtml(parentKey)}')">
      <div class="form-row">
        <div class="form-group"><label>Username</label><input type="text" id="usr-username" value="${escapeHtml(u ? u.username : '')}" required></div>
        <div class="form-group">
          <label>Peran (Role)</label>
          <select id="usr-role" onchange="toggleParentChildrenSection()">
            <option value="ADMIN" ${u && u.role === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
            <option value="GURU" ${u && u.role === 'GURU' ? 'selected' : ''}>GURU / MUSYRIF</option>
            <option value="SISWA" ${u && u.role === 'SISWA' ? 'selected' : ''}>SISWA ASRAMA</option>
            <option value="ORANG_TUA" ${isParent ? 'selected' : ''}>ORANG TUA</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label>Nama Lengkap</label><input type="text" id="usr-fullname" value="${escapeHtml(u ? u.full_name : '')}" required></div>
      <div class="form-row">
        <div class="form-group ${isParent ? 'hidden' : ''}" id="usr-ref-box">
          <label>ID Referensi (Misal: STD-2026-001)</label>
          <input type="text" id="usr-ref" value="${escapeHtml(u ? u.ref_id : '')}">
        </div>
        <div class="form-group">
          <label>${u ? 'Password Baru (Kosongkan jika tetap)' : 'Password (Min 6 karakter)'}</label>
          <div class="input-icon-wrap">
            <input type="password" id="usr-pw" ${u ? '' : 'required minlength="6"'} style="padding-left:12px;">
            <button type="button" class="btn-icon-suffix" onclick="const i=document.getElementById('usr-pw');i.type=i.type==='password'?'text':'password';this.innerHTML=i.type==='text'?'<i class=\\'ri-eye-line\\'></i>':'<i class=\\'ri-eye-off-line\\'></i>';">
              <i class="ri-eye-off-line"></i>
            </button>
          </div>
        </div>
      </div>

      <div id="parent-children-box" class="form-group ${isParent ? '' : 'hidden'}" style="border:1px solid var(--border-strong);border-radius:var(--radius-sm);padding:12px;background:var(--bg-muted);">
        <label style="margin-bottom:4px;">Pilih Putra / Putri yang Terhubung (Bisa pilih 1, 2, atau lebih):</label>
        <input type="text" id="parent-child-search" placeholder="Ketik nama siswa untuk mencari..." onkeyup="filterParentStudentCheckboxes()" style="margin-bottom:10px;padding:7px 10px;font-size:12.5px;">
        <div style="max-height:190px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
          ${students.map(st => `
            <label class="parent-child-option" data-name="${escapeHtml(st.full_name.toLowerCase())}" style="display:flex;align-items:center;gap:8px;font-weight:500;margin:0;padding:6px 8px;background:#fff;border:1px solid var(--border-color);border-radius:6px;cursor:pointer;">
              <input type="checkbox" class="parent-child-cb" value="${escapeHtml(st.student_id)}" ${selectedIds.has(String(st.student_id)) ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--primary);">
              <span>${escapeHtml(st.full_name)} <small style="color:var(--text-muted)">(${escapeHtml(st.class_name)})</small></span>
            </label>
          `).join('')}
        </div>
      </div>

      <button type="submit" class="btn btn-primary btn-block">Simpan Akun</button>
    </form>
  `);
}

async function submitUserForm(e, userId, existingParentRef) {
  e.preventDefault();
  const role = document.getElementById('usr-role').value;
  const username = document.getElementById('usr-username').value.trim();
  const parentRefId = role === 'ORANG_TUA'
    ? (existingParentRef || ('PRT-' + username.toUpperCase()))
    : document.getElementById('usr-ref').value.trim();

  const selectedStudentIds = role === 'ORANG_TUA'
    ? Array.from(document.querySelectorAll('.parent-child-cb:checked')).map(cb => cb.value)
    : [];

  if (role === 'ORANG_TUA' && selectedStudentIds.length === 0) {
    showToast('Peringatan', 'Pilih minimal 1 siswa asrama untuk dihubungkan dengan akun Orang Tua.', 'warning');
    return;
  }

  showLoader(true, 'Menyimpan akun & relasi...');
  try {
    const res = await apiCall('saveUser', {
      user_id: userId || undefined,
      username,
      role,
      full_name: document.getElementById('usr-fullname').value,
      ref_id: parentRefId,
      password: document.getElementById('usr-pw').value.trim()
    });

    if (role === 'ORANG_TUA') {
      await apiCall('saveParentRelations', {
        parent_id: parentRefId,
        student_ids: selectedStudentIds
      });
    }

    showToast('Berhasil', res.message || 'Akun berhasil disimpan.');
    closeModal();
    navigateTo('users');
  } catch (err) { showToast('Gagal', err.message, 'error'); } finally { showLoader(false); }
}
