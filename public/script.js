// ==========================
// LOAD BOTH DATASETS
// ==========================
async function loadCSVs() {
  try {
    console.log('Memuat data.csv...');
    const d1 = await fetch('/data.csv').then(r => r.text());
    console.log('Data.csv dimuat:', d1.substring(0, 100)); 
    const d2 = await fetch('/industri.csv').then(r => r.text());
    console.log('Industri.csv dimuat:', d2.substring(0, 100));

    const dataDestinasi = parseCSV(d1);
    const dataIndustri = parseCSV(d2);
    console.log('Parsed dataDestinasi:', dataDestinasi.length, 'items');
    console.log('Parsed dataIndustri:', dataIndustri.length, 'items');

    initDashboard(dataDestinasi, dataIndustri);
  } catch (e) {
    console.error('Gagal memuat CSV:', e);
    alert('Error memuat data: ' + e.message); 
  }
}

// ==========================
// CSV PARSER
// ==========================
function parseCSV(text) {
  const rows = text.trim().split(/\r?\n/);
  const headers = rows[0].split(';');
  return rows.slice(1).map(row => {
    const cols = row.split(';');
    let obj = {};
    headers.forEach((h, i) => obj[h] = cols[i]);
    return obj;
  });
}

// ==========================
// INITIALIZE DASHBOARD
// ==========================
let globalDest = [];
let globalIndustri = [];

function initDashboard(dest, ind) {
  globalDest = dest;
  globalIndustri = ind;

  populateFilters();
  applyFilters();
}

// ==========================
// POPULATE FILTERS
// ==========================
function populateFilters() {
  const tahunSet = new Set(globalDest.map(d => d.Tahun));
  const pulauSet = new Set(globalDest.map(d => d['Nama Pulau']));
  const kawasanSet = new Set(globalDest.map(d => d['Kawasan Strategis']));

  fillSelect('filterTahun', tahunSet);
  fillSelect('filterPulau', pulauSet, true);
  fillSelect('filterKawasan', kawasanSet, true);

  document.getElementById('filterTahun').addEventListener('change', applyFilters);
  document.getElementById('filterPulau').addEventListener('change', applyFilters);
  document.getElementById('filterKawasan').addEventListener('change', applyFilters);
}

function fillSelect(id, set, allowAll = false) {
  const select = document.getElementById(id);
  select.innerHTML = '';

  if (allowAll) {
    const opt = document.createElement('option');
    opt.value = 'ALL'; opt.textContent = 'Semua';
    select.appendChild(opt);
  }

  [...set].sort().forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  });
}

// ==========================
// FILTER + UPDATE DASHBOARD
// ==========================
function applyFilters() {
  let tahun = document.getElementById('filterTahun').value;
  const pulau = document.getElementById('filterPulau').value;
  const kawasan = document.getElementById('filterKawasan').value;

 
  if (!tahun || tahun === '') {
    const allYears = [...new Set(globalDest.map(d => d.Tahun))].sort();
    tahun = allYears[allYears.length - 1];
    document.getElementById('filterTahun').value = tahun;
  }

  let filtered = globalDest.filter(d => d.Tahun === tahun);
  if (pulau !== 'ALL') filtered = filtered.filter(d => d['Nama Pulau'] === pulau);
  if (kawasan !== 'ALL') filtered = filtered.filter(d => d['Kawasan Strategis'] === kawasan);

  renderTable(filtered);
  updateKPI(filtered);
  drawCharts(filtered);
}

// ==========================
// RENDER TABLE
// ==========================
function renderTable(data) {
  const tbody = document.querySelector('#tabelData tbody');
  tbody.innerHTML = '';
  data.forEach(row => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${row.No}</td>
      <td>${row['Nama Pulau']}</td>
      <td>${row['Kawasan Strategis']}</td>
      <td>${row['Destinasi Wisata']}</td>
      <td>${row.Tahun}</td>`;
    tbody.appendChild(tr);
  });
}

// ==========================
// KPI
// ==========================
function updateKPI(data) {
  document.getElementById('totalDestinasi').textContent = data.length;

  if (data.length === 0) return;

  // Pulau terbanyak
  const countPulau = {};
  data.forEach(d => {
    countPulau[d['Nama Pulau']] = (countPulau[d['Nama Pulau']] || 0) + 1;
  });
  const topPulau = Object.entries(countPulau).sort((a,b)=>b[1]-a[1])[0][0];
  document.getElementById('pulauTerbanyak').textContent = topPulau;

  // Kawasan terbanyak
  const countKawasan = {};
  data.forEach(d => {
    countKawasan[d['Kawasan Strategis']] = (countKawasan[d['Kawasan Strategis']] || 0) + 1;
  });
  const topKawasan = Object.entries(countKawasan).sort((a,b)=>b[1]-a[1])[0][0];
  document.getElementById('kawasanTerbanyak').textContent = topKawasan;

  // Tahun terakhir
  const lastYear = Math.max(...data.map(d => parseInt(d.Tahun)));
  document.getElementById('tahunTerakhir').textContent = lastYear;

  // Total Industri tahun 2024
  const ind2024 = globalIndustri.filter(i => i.Tahun === '2024');
  document.getElementById('totalIndustri').textContent = ind2024.length;
}

// ==========================
// CHARTS
// ==========================
let chartInstances = [];
function destroyCharts() {
  chartInstances.forEach(c => c.destroy());
  chartInstances = [];
}

function drawCharts(data) {
  destroyCharts();

  if (globalDest.length === 0) {
    console.warn('Tidak ada data untuk membuat grafik.');
    return; // Hindari error jika data kosong
  }

  // === 1. BAR: Jumlah Destinasi per Tahun ===
  const tahunCount = {};
  globalDest.forEach(d=>{
    tahunCount[d.Tahun]=(tahunCount[d.Tahun]||0)+1;
  });
  chartInstances.push(new Chart(document.getElementById('chartBarTahun'),{
    type:'bar',
    data:{labels:Object.keys(tahunCount), datasets:[{label:'Destinasi', data:Object.values(tahunCount)}]}
  }));

  // === 2. LINE: Tren ===
  chartInstances.push(new Chart(document.getElementById('chartLineTren'),{
    type:'line',
    data:{labels:Object.keys(tahunCount), datasets:[{label:'Tren', data:Object.values(tahunCount)}]}
  }));

  // === 3. PIE: Pulau ===
  const countPulau={};
  globalDest.forEach(d=>{countPulau[d['Nama Pulau']] = (countPulau[d['Nama Pulau']]||0)+1;});
  chartInstances.push(new Chart(document.getElementById('chartPiePulau'),{
    type:'pie',
    data:{labels:Object.keys(countPulau), datasets:[{data:Object.values(countPulau)}]}
  }));

  // === 4. Bar per Kawasan ===
  const countK = {};
  globalDest.forEach(d=>{countK[d['Kawasan Strategis']] = (countK[d['Kawasan Strategis']]||0)+1;});
  chartInstances.push(new Chart(document.getElementById('chartBarKawasan'),{
    type:'bar',
    data:{labels:Object.keys(countK), datasets:[{label:'Kawasan', data:Object.values(countK)}]}
  }));

  // === 5. Stacked: Pulau per Kawasan ===
  const kartu = {};
  globalDest.forEach(d=>{
    if (!kartu[d['Kawasan Strategis']]) kartu[d['Kawasan Strategis']]={};
    kartu[d['Kawasan Strategis']][d['Nama Pulau']] = (kartu[d['Kawasan Strategis']][d['Nama Pulau']]||0)+1;
  });
  const kawasanKeys = Object.keys(kartu);
  const pulauKeys = [...new Set(globalDest.map(d=>d['Nama Pulau']))];
  chartInstances.push(new Chart(document.getElementById('chartStackedPulau'),{
    type:'bar',
    data:{
      labels:kawasanKeys,
      datasets:pulauKeys.map(p=>({label:p, data:kawasanKeys.map(k=>kartu[k][p]||0)}))
    },
    options:{responsive:true, scales:{x:{stacked:true}, y:{stacked:true}}}
  }));

  // === 6. Industri: Jenis Pariwisata ===
  const jenisCount={};
  globalIndustri.forEach(i=>{jenisCount[i['Jenis Industri Pariwisata']] = (jenisCount[i['Jenis Industri Pariwisata']]||0)+1;});
  chartInstances.push(new Chart(document.getElementById('chartDonutKawasan'),{
    type:'doughnut',
    data:{labels:Object.keys(jenisCount), datasets:[{data:Object.values(jenisCount)}]}
  }));
}

// Panggil loadCSVs setelah DOM loaded
document.addEventListener('DOMContentLoaded', loadCSVs);
