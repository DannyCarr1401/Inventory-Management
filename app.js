// Simple inventory PWA front-end (localStorage-based)
const photoInput = document.getElementById('photoInput');
const imgWrap = document.getElementById('imgWrap');
const skuField = document.getElementById('sku');
const categoryField = document.getElementById('category');
const brandField = document.getElementById('brand');
const sizeField = document.getElementById('size');
const conditionField = document.getElementById('condition');
const locationField = document.getElementById('location');
const costField = document.getElementById('cost');
const priceField = document.getElementById('price');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const listEl = document.getElementById('list');
const searchEl = document.getElementById('search');
const exportCsvBtn = document.getElementById('exportCsv');
const autoFillBtn = document.getElementById('autoFillBtn');
const importSample = document.getElementById('importSample');

let currentImageData = null;

function genSKU(){
  const prefix = 'IT';
  const t = Date.now().toString(36).toUpperCase();
  return prefix + '-' + t.slice(-6);
}

function readImage(file){
  return new Promise((resolve,reject)=>{
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

photoInput.addEventListener('change', async (e)=>{
  const file = e.target.files && e.target.files[0];
  if(!file) return;
  const data = await readImage(file);
  currentImageData = data;
  imgWrap.innerHTML = '<img class="preview" src="'+data+'">';
  skuField.value = genSKU();
});

clearBtn.addEventListener('click', ()=>{
  skuField.value = '';
  categoryField.value = '';
  brandField.value = '';
  sizeField.value = '';
  conditionField.value = 'Like New';
  locationField.value = '';
  costField.value = '';
  priceField.value = '';
  imgWrap.innerHTML = '';
  currentImageData = null;
  photoInput.value = '';
});

function loadInventory(){
  const raw = localStorage.getItem('resale_inventory_v1');
  return raw ? JSON.parse(raw) : [];
}
function saveInventory(items){
  localStorage.setItem('resale_inventory_v1', JSON.stringify(items));
}

function renderList(filter=''){
  const items = loadInventory();
  listEl.innerHTML = '';
  const f = filter.trim().toLowerCase();
  items.filter(it => {
    if(!f) return true;
    return (it.sku+ ' '+ it.brand + ' '+ it.category + ' '+ (it.size||'') + ' ' + (it.location||'')).toLowerCase().includes(f);
  }).forEach(it => {
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `
      <div style="width:84px"><img src="${it.image||''}" class="preview"></div>
      <div style="flex:1">
        <div><strong>${it.sku}</strong> - <span class="small">${it.brand||''} / ${it.category||''}</span></div>
        <div class="small">Size: ${it.size||'-'} • ${it.condition||'-'}</div>
        <div class="small">Loc: ${it.location||'-'}</div>
        <div class="small">Cost £${it.cost||''} • Price £${it.price||''}</div>
      </div>
      <div class="actions">
        <button class="btn ghost" data-sku="${it.sku}" onclick="markSold(event)">Mark sold</button>
        <button class="btn ghost" data-sku="${it.sku}" onclick="deleteItem(event)">Delete</button>
      </div>
    `;
    listEl.appendChild(div);
  });
}

window.markSold = function(e){
  const sku = e.currentTarget.dataset.sku;
  const items = loadInventory();
  const idx = items.findIndex(i=>i.sku===sku);
  if(idx===-1) return alert('Not found');
  const soldAt = prompt('Enter sold price (£)', items[idx].price || '');
  items[idx].sold = {price: soldAt, date: new Date().toISOString()};
  saveInventory(items);
  renderList(searchEl.value);
}

window.deleteItem = function(e){
  const sku = e.currentTarget.dataset.sku;
  if(!confirm('Delete item '+sku+'?')) return;
  let items = loadInventory();
  items = items.filter(i=>i.sku!==sku);
  saveInventory(items);
  renderList(searchEl.value);
}

saveBtn.addEventListener('click', ()=>{
  const sku = skuField.value || genSKU();
  const item = {
    sku, category: categoryField.value, brand: brandField.value, size: sizeField.value,
    condition: conditionField.value, location: locationField.value, cost: costField.value, price: priceField.value,
    image: currentImageData, created: new Date().toISOString()
  };
  const items = loadInventory();
  items.unshift(item);
  saveInventory(items);
  renderList(searchEl.value);
  clearBtn.click();
  alert('Saved '+sku);
});

searchEl.addEventListener('input', ()=> renderList(searchEl.value));
exportCsvBtn.addEventListener('click', ()=>{
  const items = loadInventory();
  if(!items.length) return alert('No items');
  const keys = ['sku','brand','category','size','condition','location','cost','price','created','sold'];
  const rows = [keys.join(',')];
  for(const it of items){
    const row = keys.map(k => {
      const v = it[k]===undefined ? '' : (typeof it[k]==='object' ? JSON.stringify(it[k]).replace(/"/g,'""') : String(it[k]).replace(/"/g,'""'));
      return '"'+v+'"';
    }).join(',');
    rows.push(row);
  }
  const csv = rows.join('\n');
  const blob = new Blob([csv], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'inventory.csv';
  a.click();
  URL.revokeObjectURL(url);
});

// Placeholder auto-fill. This shows how to plug in an AI call.
// Currently it runs a simple heuristic: tries to extract text from the filename (if any)
// Replace with fetch() to your serverless function that calls OpenAI Vision or Google Vision.
autoFillBtn.addEventListener('click', async ()=>{
  if(!currentImageData) return alert('Take a photo first');
  autoFillBtn.disabled = true;
  autoFillBtn.textContent = 'Working...';
  try{
    // Example: Basic heuristic - if file name has size like "M" or "L" we could extract
    // In practice you'll send `currentImageData` to a server endpoint that calls an AI OCR/logo detector.
    // Example server contract (you must implement server): POST /api/recognize { imageBase64 }
    // Response { brand, category, size, color, confidence }
    // For now we'll simulate:
    await new Promise(r => setTimeout(r, 900));
    // simulate suggestions
    categoryField.value = categoryField.value || 'T-shirt';
    brandField.value = brandField.value || 'Unknown Brand';
    sizeField.value = sizeField.value || 'M';
    conditionField.value = conditionField.value || 'Like New';
    priceField.value = priceField.value || '';
    alert('Auto-fill simulated. To use real AI, follow README to connect an image-recognition API.');
  }catch(err){
    console.error(err);
    alert('Auto-fill failed');
  }finally{
    autoFillBtn.disabled = false;
    autoFillBtn.textContent = 'Auto-fill (AI)';
  }
});

importSample.addEventListener('click', ()=>{
  const sample = [
    {sku:genSKU(), brand:'Zara', category:'Dress', size:'M', condition:'Like New', location:'Bin A1', cost:3.00, price:18.00, image:'', created:new Date().toISOString()},
    {sku:genSKU(), brand:'Levi\'s', category:'Jeans', size:'32', condition:'Good', location:'Bin B2', cost:4.00, price:22.00, image:'', created:new Date().toISOString()}
  ];
  const items = loadInventory();
  saveInventory(sample.concat(items));
  renderList();
});

// initial render
renderList();

// Register service worker for offline (PWA)
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('service-worker.js').catch(console.error);
}
