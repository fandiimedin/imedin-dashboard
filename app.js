// Replace this with your deployed Apps Script Web App URL
const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbwOqby72xFOPnKdcQppGqzxajKt6ue3kgguo08i99c_uba5N8GciDsKuBrVjPSjYfCEDg/exec';

let state = { token: null, role: null };

async function apiPost(body){
  try {
    const res = await fetch(API_BASE_URL, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
    const text = await res.text();
    if(!res.ok) {
      const msg = `HTTP ${res.status}: ${res.statusText}`;
      console.error('API error', msg, text);
      return {ok:false, error: msg + ' ' + text};
    }
    try {
      return JSON.parse(text);
    } catch(err) {
      console.error('Invalid JSON response', text, err);
      return {ok:false, error: 'Invalid response from API'};
    }
  } catch(err) {
    console.error('Network/API request failed', err);
    return {ok:false, error: err.message || 'Network error'};
  }
}

const btnLogout = document.getElementById('btnLogout');
let selectedUnitId = null;

document.getElementById('loginForm').addEventListener('submit', async (ev)=>{
  ev.preventDefault();
  const email = document.getElementById('email').value;
  const pin = document.getElementById('pin').value;
  const r = await apiPost({action:'login', email, pin});
  if(r.ok){ state.token = r.token; state.role = r.role; state.email = email; showDashboard(); } else showToast(r.error || 'Login failed');
});

document.getElementById('btnSearch').addEventListener('click', ()=>loadUnits(document.getElementById('searchInput').value));
document.getElementById('btnScanQR').addEventListener('click', ()=>openQr());
document.getElementById('closeQr').addEventListener('click', ()=>closeQr());
document.getElementById('btnCreateUnit').addEventListener('click', ()=>{ toggleCreateUnitForm(true); });
document.getElementById('btnSubmitCreate').addEventListener('click', submitCreateUnit);
document.getElementById('btnSubmitService').addEventListener('click', submitService);
document.getElementById('btnExportCSV').addEventListener('click', exportCSV);
document.getElementById('btnExportXLSX').addEventListener('click', exportXLSX);
document.getElementById('btnImportFile').addEventListener('click', importFile);
document.getElementById('btnListUsers').addEventListener('click', loadUsers);
document.getElementById('btnCreateUser').addEventListener('click', createUser);
document.getElementById('btnRunAlertsNow').addEventListener('click', runAlertsNow);
document.getElementById('btnCreateAlertTrigger').addEventListener('click', createAlertsTrigger);
btnLogout.addEventListener('click', logout);

window.addEventListener('DOMContentLoaded', ()=>{
  clearUnitForm();
});

function showToast(message){
  const toast = document.getElementById('toast');
  toast.innerText = message;
  toast.classList.add('show');
  clearTimeout(toast.hideTimeout);
  toast.hideTimeout = setTimeout(()=>toast.classList.remove('show'), 2600);
}

function toggleCreateUnitForm(show){
  const el = document.getElementById('createUnitForm');
  if(show) el.classList.remove('hidden'); else el.classList.add('hidden');
}

async function logout(){
  if(!state.token) return;
  await apiPost({action:'logout', token: state.token});
  state = { token: null, role: null };
  document.getElementById('loginSection').classList.remove('hidden');
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('userInfo').innerText = '';
  btnLogout.classList.add('hidden');
}

async function showDashboard(){
  document.getElementById('loginSection').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  document.getElementById('userInfo').innerText = `${state.email} (${state.role})`;
  btnLogout.classList.remove('hidden');
  document.getElementById('adminPanel').classList.toggle('hidden', state.role !== 'Admin');
  updateRoleUI();
  await loadUnits();
}

function updateRoleUI(){
  const allowEdit = state.role === 'Admin' || state.role === 'Teknisi';
  document.getElementById('btnCreateUnit').classList.toggle('hidden', !allowEdit);
  document.getElementById('btnImportFile').classList.toggle('hidden', state.role !== 'Admin');
  document.getElementById('serviceForm').classList.toggle('hidden', !allowEdit);
}

let map, markers=[];
function initMap(){
  if(map) return;
  map = L.map('map').setView([-2.5489,118.0149], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);
}

async function loadUnits(search=''){
  const url = API_BASE_URL + '?action=getUnits' + (search? '&search='+encodeURIComponent(search):'');
  const r = await fetch(url).then(res=>res.json());
  if(!r.ok){ console.error(r); return; }
  const units = r.units || [];
  document.getElementById('totalUnits').innerText = units.length;
  // simple aggregations
  const perProv = {}; const perCat = {};
  units.forEach(u=>{ if(u.province) perProv[u.province]=(perProv[u.province]||0)+1; if(u.category) perCat[u.category]=(perCat[u.category]||0)+1; });
  document.getElementById('perProvince').innerText = Object.keys(perProv).slice(0,3).map(k=>k+':'+perProv[k]).join(', ');
  document.getElementById('perCategory').innerText = Object.keys(perCat).slice(0,3).map(k=>k+':'+perCat[k]).join(', ');

  // render list
  const list = document.getElementById('unitListContent'); list.innerHTML='';
  units.forEach(u=>{
    const el = document.createElement('div');
    el.innerHTML = `<div>
      <strong>${u.serial_number || '-'} </strong><br />
      <small>${u.model || 'No model'} | ${u.category || '-'}</small><br />
      <small>${u.customer_name || '-'} • ${u.province || '-'}</small>
    </div>`;
    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.gap = '8px';
    const view = document.createElement('button');
    view.type = 'button';
    view.className = 'btn btn-outline';
    view.innerText = 'View';
    view.addEventListener('click', ()=>loadServiceHistory(u.id, u));
    actions.appendChild(view);
    const allowEdit = state.role === 'Admin' || state.role === 'Teknisi';
    if(allowEdit){
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'btn btn-secondary';
      edit.innerText = 'Edit';
      edit.addEventListener('click', ()=>populateUnitForm(u));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn-outline';
      remove.innerText = 'Delete';
      remove.addEventListener('click', ()=>deleteUnit(u.id));
      actions.appendChild(edit);
      actions.appendChild(remove);
    }
    el.appendChild(actions);
    list.appendChild(el);
  });

  // map
  initMap();
  markers.forEach(m=>map.removeLayer(m)); markers=[];
  units.forEach(u=>{
    if(u.latitude && u.longitude){
      const m = L.marker([parseFloat(u.latitude), parseFloat(u.longitude)]).addTo(map).bindPopup((u.serial_number||'')+'<br/>'+(u.customer_name||''));
      markers.push(m);
      m.on('click', ()=>{ loadServiceHistory(u.id, u); });
    }
  });
}

async function deleteUnit(id){
  if(!confirm('Delete unit?')) return;
  const r = await apiPost({action:'deleteUnit', token: state.token, id});
  if(r.ok){
    showToast('Unit deleted');
    loadUnits();
    document.getElementById('serviceHistoryContent').innerHTML = '';
    document.getElementById('selectedUnitInfo').innerText = 'Pilih unit untuk melihat detail dan servis.';
    if(state.role !== 'Admin' && state.role !== 'Teknisi') document.getElementById('serviceForm').classList.add('hidden');
  } else showToast(r.error||'Delete failed');
}

/* Users */
async function loadUsers(){
  if(!state.token) return alert('Login required');
  const r = await apiPost({action:'listUsers', token: state.token});
  if(!r.ok) return alert(r.error||'Failed');
  const node = document.getElementById('usersList'); node.innerHTML='';
  r.users.forEach(u=>{ const el=document.createElement('div'); el.innerText = u.email + ' — ' + u.role; const del=document.createElement('button'); del.innerText='Delete'; del.addEventListener('click', ()=>deleteUser(u.email)); el.appendChild(del); node.appendChild(el); });
}

async function createUser(){
  const email = document.getElementById('nu_email').value;
  const name = document.getElementById('nu_name').value;
  const role = document.getElementById('nu_role').value;
  const pin = document.getElementById('nu_pin').value;
  if(!state.token) return showToast('Login required');
  const r = await apiPost({action:'createUser', token: state.token, email, name, role, pin});
  if(r.ok) { showToast('User created'); loadUsers(); } else showToast(r.error || 'Create failed');
}

async function deleteUser(email){
  if(!confirm('Delete '+email+'?')) return;
  const r = await apiPost({action:'deleteUser', token: state.token, email});
  if(r.ok) { showToast('User deleted'); loadUsers(); } else showToast(r.error || 'Delete failed');
}

/* Service history */
async function loadServiceHistory(unitId, unit){
  selectedUnitId = unitId;
  const header = document.getElementById('selectedUnitInfo');
  header.innerHTML = `<strong>${unit?.serial_number || '-'} | ${unit?.model || '-'} (${unit?.category || '-'})</strong><br>${unit?.customer_name || '-'} • ${unit?.province || '-'} `;
  const allowEdit = state.role === 'Admin' || state.role === 'Teknisi';
  document.getElementById('serviceForm').classList.toggle('hidden', !allowEdit);
  const r = await fetch(API_BASE_URL + '?action=getServices&unit_id=' + encodeURIComponent(unitId)).then(res=>res.json());
  if(!r.ok) return showToast(r.error||'Failed');
  const node = document.getElementById('serviceHistoryContent'); node.innerHTML = '';
  if(!r.services.length){ node.innerHTML = '<div>Tidak ada riwayat servis untuk unit ini.</div>'; return; }
  r.services.forEach(s=>{
    const el = document.createElement('div');
    el.innerHTML = `<div>
      <strong>${s.service_date || '-'} </strong><br />
      <small>${s.technician_email || '-'} | ${s.parts_replaced || 'No parts'}</small><br />
      <small>${s.work_done || '-'}</small>
    </div>`;
    if(state.role==='Admin' || state.role==='Teknisi'){
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-outline';
      del.innerText = 'Delete';
      del.addEventListener('click', ()=>deleteService(s.id));
      el.appendChild(del);
    }
    node.appendChild(el);
  });
}

async function deleteService(id){ if(!confirm('Delete service?')) return; const r = await apiPost({action:'deleteService', token: state.token, id}); if(r.ok) { showToast('Service deleted'); loadUnits(); } else showToast(r.error||'Delete failed'); }

/* Alerts */
async function submitService(){
  if(!selectedUnitId){ showToast('Pilih unit terlebih dahulu'); return; }
  const body = {
    action: 'addService',
    token: state.token,
    unit_id: selectedUnitId,
    service_date: document.getElementById('sv_service_date').value,
    technician_email: document.getElementById('sv_technician_email').value,
    work_done: document.getElementById('sv_work_done').value,
    parts_replaced: document.getElementById('sv_parts_replaced').value,
    next_due_date: document.getElementById('sv_next_due_date').value,
    notes: document.getElementById('sv_notes').value,
  };
  const r = await apiPost(body);
  if(r.ok){
    showToast('Service saved');
    loadServiceHistory(selectedUnitId);
    document.getElementById('sv_service_date').value='';
    document.getElementById('sv_technician_email').value='';
    document.getElementById('sv_work_done').value='';
    document.getElementById('sv_parts_replaced').value='';
    document.getElementById('sv_next_due_date').value='';
    document.getElementById('sv_notes').value='';
  } else showToast(r.error || 'Failed to save service');
}

async function runAlertsNow(){ if(!state.token) return showToast('Login required'); const r = await apiPost({action:'runAlertsNow', token: state.token}); document.getElementById('alertsResult').innerText = JSON.stringify(r); showToast(r.ok ? 'Alerts processed' : 'Alerts failed'); }

async function createAlertsTrigger(){ if(!state.token) return showToast('Login required'); const r = await apiPost({action:'createAlertsTrigger', token: state.token}); document.getElementById('alertsResult').innerText = JSON.stringify(r); showToast(r.ok ? 'Trigger created' : 'Trigger failed'); }

async function submitCreateUnit(){
  const body = {
    action: document.getElementById('btnSubmitCreate').dataset.mode === 'edit' ? 'updateUnit' : 'createUnit',
    id: document.getElementById('cu_serial_number').dataset.unitId || null,
    serial_number: document.getElementById('cu_serial_number').value,
    model: document.getElementById('cu_model').value,
    category: document.getElementById('cu_category').value,
    customer_name: document.getElementById('cu_customer_name').value,
    province: document.getElementById('cu_province').value,
    latitude: document.getElementById('cu_latitude').value,
    longitude: document.getElementById('cu_longitude').value,
  };
  if(state.token) body.token = state.token;
  const r = await apiPost(body);
  if(r.ok) {
    const message = body.action === 'updateUnit' ? 'Updated' : 'Created';
    showToast(`${message} unit: ${r.id || body.id}`);
    toggleCreateUnitForm(false);
    clearUnitForm();
    loadUnits();
  } else showToast(r.error || 'Create failed');
}

function populateUnitForm(unit){
  toggleCreateUnitForm(true);
  document.getElementById('cu_serial_number').value = unit.serial_number || '';
  document.getElementById('cu_model').value = unit.model || '';
  document.getElementById('cu_category').value = unit.category || '';
  document.getElementById('cu_customer_name').value = unit.customer_name || '';
  document.getElementById('cu_province').value = unit.province || '';
  document.getElementById('cu_latitude').value = unit.latitude || '';
  document.getElementById('cu_longitude').value = unit.longitude || '';
  document.getElementById('cu_serial_number').dataset.unitId = unit.id;
  const submit = document.getElementById('btnSubmitCreate');
  submit.dataset.mode = 'edit';
  submit.innerText = 'Update';
}

function clearUnitForm(){
  document.getElementById('cu_serial_number').value = '';
  document.getElementById('cu_model').value = '';
  document.getElementById('cu_category').value = '';
  document.getElementById('cu_customer_name').value = '';
  document.getElementById('cu_province').value = '';
  document.getElementById('cu_latitude').value = '';
  document.getElementById('cu_longitude').value = '';
  document.getElementById('cu_serial_number').dataset.unitId = '';
  const submit = document.getElementById('btnSubmitCreate');
  submit.dataset.mode = 'create';
  submit.innerText = 'Submit';
}

async function exportCSV(){
  const url = API_BASE_URL + '?action=exportUnitsCSV' + (state.token? '&token='+encodeURIComponent(state.token):'');
  window.open(url, '_blank');
}

async function exportXLSX(){
  const body = {action:'exportUnitsXLSX'};
  if(state.token) body.token = state.token; else { alert('Login required to export XLSX'); return; }
  const r = await apiPost(body);
  if(r.ok && r.url) window.open(r.url, '_blank'); else alert(r.error||'Export failed');
}

async function importFile(){
  const f = document.getElementById('importFile').files[0];
  if(!f) return showToast('Select a file (CSV or XLSX)');
  const name = (f.name || '').toLowerCase();
  let csv = '';
  if(name.endsWith('.csv')){
    csv = await f.text();
  } else if(name.endsWith('.xlsx') || name.endsWith('.xls')){
    try{
      const data = new Uint8Array(await f.arrayBuffer());
      const wb = XLSX.read(data, {type:'array'});
      const first = wb.SheetNames[0];
      csv = XLSX.utils.sheet_to_csv(wb.Sheets[first]);
    }catch(err){ return alert('Failed parse XLSX: '+err.message); }
  } else { return alert('Unsupported file type'); }
  const body = {action:'importCSV', csv: csv};
  if(state.token) body.token = state.token; else return alert('Login required to import');
  const r = await apiPost(body);
  if(r.ok) { alert('Imported'); loadUnits(); } else alert(r.error || 'Import failed');
}

// QR scanning
let html5QrcodeScanner;
function openQr(){
  document.getElementById('qrModal').style.display='flex';
  const qrRegion = document.getElementById('qr-reader');
  if(html5QrcodeScanner) return;
  html5QrcodeScanner = new Html5Qrcode('qr-reader');
  html5QrcodeScanner.start({facingMode:'environment'},{fps:10,qrbox:250}, (decodedText)=>{
    document.getElementById('scanResult').innerText = 'Scanned: '+decodedText;
    // lookup by serial
    fetch(API_BASE_URL + '?action=getUnitBySerial&serial='+encodeURIComponent(decodedText)).then(res=>res.json()).then(r=>{
      if(r.ok){ showToast('Found unit'); loadServiceHistory(r.unit.id, r.unit); } else showToast('Unit not found');
    }).finally(()=> closeQr());
  }, (err)=>{ /* ignore */ }).catch(err=>console.error(err));
}

function closeQr(){
  document.getElementById('qrModal').style.display='none';
  if(html5QrcodeScanner){
    html5QrcodeScanner.stop().then(()=>{ html5QrcodeScanner.clear(); html5QrcodeScanner = null; }).catch(()=>{});
  }
}
