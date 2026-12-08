/* ==========================================================================
   REHMA TRADERS - Complete & Final app.js (Restore Default, HD JPG & Voice Billing)
   ========================================================================== */

const defaultRateList = [
  { code: '2017594941000', nameEn: '3 Pcs Chab', nameUr: '3 پیس چھاب', rate: 300, stock: 50 },
  { code: '2011476521000', nameEn: 'Single Chab', nameUr: 'سنگل چھاب', rate: 190, stock: 40 },
  { code: '2011476521000', nameEn: 'Naan Chab', nameUr: 'نان چھاب', rate: 200, stock: 35 },
  { code: '2017598841000', nameEn: 'Small Box Round', nameUr: 'سمال باکس راؤنڈ', rate: 220, stock: 25 },
  { code: '2019580141000', nameEn: 'Medium Box Round', nameUr: 'میڈیم باکس راؤنڈ', rate: 280, stock: 30 },
  { code: '2013147621000', nameEn: 'Large Box Round', nameUr: 'لارج باکس راؤنڈ', rate: 380, stock: 20 },
  { code: '2019580141000', nameEn: 'Square Small', nameUr: 'اسکوائر سمال', rate: 280, stock: 25 },
  { code: '2013147621000', nameEn: 'Square Large', nameUr: 'اسکوائر لارج', rate: 380, stock: 15 },
  { code: '2011476821000', nameEn: 'Oven Gloves Pair', nameUr: 'اوون گلوز پیئر', rate: 155, stock: 60 },
  { code: '2017447641000', nameEn: 'Fridge Handle Cover', nameUr: 'فریج ہینڈل کور', rate: 90, stock: 45 },
  { code: '2017447657000', nameEn: 'Iron Board Cover Small', nameUr: 'آئرن بورڈ کور سمال', rate: 250, stock: 30 },
  { code: '2017447658000', nameEn: 'Iron Board Cover Large', nameUr: 'آئرن بورڈ کور لارج', rate: 350, stock: 25 },
  { code: '2017447653000', nameEn: 'Tea Cozy Small', nameUr: 'ٹی کوزی سمال', rate: 150, stock: 40 },
  { code: '2017447659000', nameEn: 'Tea Cozy Large', nameUr: 'ٹی کوزی لارج', rate: 220, stock: 30 },
  { code: '2017447652000', nameEn: 'Pot Holders / Direct', nameUr: 'پاٹ ہولڈر / ڈائریکٹ', rate: 120, stock: 50 }
];

let storedList = JSON.parse(localStorage.getItem('rehma_ratelist'));
if (!storedList || !Array.isArray(storedList) || storedList.length === 0) {
  storedList = JSON.parse(JSON.stringify(defaultRateList));
  localStorage.setItem('rehma_ratelist', JSON.stringify(storedList));
}

let rateList = storedList;
let billsHistory = JSON.parse(localStorage.getItem('rehma_bills')) || [];
let billItems = [];
let currentLang = 'en';
let activeViewingBillIndex = null;

let undoStack = [];
let redoStack = [];

window.addEventListener('DOMContentLoaded', () => {
  initApp();
  const savedTheme = localStorage.getItem('rehma_theme') || 'navy';
  changeAppTheme(savedTheme, false);
  saveStateToHistory();
});

function initApp() {
  renderRateList();
  renderMultiItemSelector();
  renderStockTable();
  renderLedger();
  updateDashboardStats();
  generateNextBillNumber();
}

/* ✨ اپڈیٹ شدہ ریستور ڈیفالٹ فنکشن (جو اب بالکل نئی 15 آئٹمز والی لسٹ بحال کرے گا) */
function confirmResetToDefaultApp() {
  const confirmation = confirm("⚠️ کیا آپ واقعی ریٹ لسٹ اور ایپ کا اسٹرکچر ڈیفالٹ پر ریستور کرنا چاہتے ہیں؟\n\n(نوٹ: آپ کے پرانے کسٹمر بلز اور لیجر کا ڈیٹا 100% محفوظ رہے گا)");
  
  if (confirmation) {
    rateList = JSON.parse(JSON.stringify(defaultRateList));
    localStorage.setItem('rehma_ratelist', JSON.stringify(rateList));
    
    if ('caches' in window) {
      caches.keys().then(names => {
        for (let name of names) caches.delete(name);
      });
    }

    initApp();
    alert('ریٹ لسٹ کامیابی سے ڈیفالٹ (15 اصل آئٹمز) پر ریستور ہو گئی ہے!');
  }
}

function saveStateToHistory() {
  const currentState = {
    custName: document.getElementById('custName') ? document.getElementById('custName').value : '',
    custPhone: document.getElementById('custPhone') ? document.getElementById('custPhone').value : '',
    prevBalance: document.getElementById('prevBalanceInput') ? document.getElementById('prevBalanceInput').value : '',
    discount: document.getElementById('discountInput') ? document.getElementById('discountInput').value : '',
    billItems: JSON.parse(JSON.stringify(billItems)),
    rateList: JSON.parse(JSON.stringify(rateList))
  };

  if (undoStack.length === 0 || JSON.stringify(undoStack[undoStack.length - 1]) !== JSON.stringify(currentState)) {
    undoStack.push(currentState);
    if (undoStack.length > 25) undoStack.shift();
    redoStack = [];
  }
}

function triggerUndo() {
  if (undoStack.length <= 1) {
    alert('Nothing more to undo!');
    return;
  }
  const currentState = undoStack.pop();
  redoStack.push(currentState);
  
  const prevState = undoStack[undoStack.length - 1];
  applyState(prevState);
}

function triggerRedo() {
  if (redoStack.length === 0) {
    alert('Nothing to redo!');
    return;
  }
  const nextState = redoStack.pop();
  undoStack.push(nextState);
  
  applyState(nextState);
}

function applyState(state) {
  if (!state) return;
  if (document.getElementById('custName')) document.getElementById('custName').value = state.custName || '';
  if (document.getElementById('custPhone')) document.getElementById('custPhone').value = state.custPhone || '';
  if (document.getElementById('prevBalanceInput')) document.getElementById('prevBalanceInput').value = state.prevBalance || '';
  if (document.getElementById('discountInput')) document.getElementById('discountInput').value = state.discount || '';
  
  billItems = JSON.parse(JSON.stringify(state.billItems || []));
  rateList = JSON.parse(JSON.stringify(state.rateList || rateList));

  renderBillItemsTable();
  renderRateList();
  renderMultiItemSelector();
  renderStockTable();
}

function getItemName(item) {
  if (!item) return '-';
  if (typeof item === 'string') return item;
  if (currentLang === 'ur') {
    return item.nameUr || item.name || item.itemName || item.nameEn || '-';
  } else {
    return item.nameEn || item.name || item.itemName || item.nameUr || '-';
  }
}

function getItemRate(item) {
  if (!item) return 0;
  return parseFloat(item.rate || item.itemRate || item.price || 0);
}

function getItemQty(item) {
  if (!item) return 0;
  return parseFloat(item.qty || item.quantity || item.itemQty || 0);
}

function getItemCode(item) {
  if (!item) return '-';
  return item.code || item.itemCode || '-';
}

function generateNextBillNumber() {
  const nextNo = 'INV-' + (1001 + billsHistory.length);
  const el = document.getElementById('nextBillNo');
  if (el) el.innerText = nextNo;
}

function renderMultiItemSelector() {
  const container = document.getElementById('multiItemBox');
  if (!container) return;
  container.innerHTML = '';
  rateList.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'multi-item-row';
    const stockQty = item.stock !== undefined ? item.stock : 50;
    const name = getItemName(item);
    const rate = getItemRate(item);
    const code = getItemCode(item);
    div.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; flex:1;">
        <input type="checkbox" id="chk_item_${idx}" value="${code}" style="width:16px; height:16px; accent-color:var(--accent-main);">
        <label for="chk_item_${idx}" style="font-size:11px; cursor:pointer;">
          <strong>${name}</strong> ${code !== '-' ? '(' + code + ')' : ''} 
          <span style="color:var(--accent-main);">(Rate: ${rate} | Stock: ${stockQty})</span>
        </label>
      </div>
      <input type="number" id="qty_item_${idx}" value="1" min="1" inputmode="numeric" style="width:50px; padding:2px; text-align:center; font-size:11px;" onkeydown="handleInputKeydown(event)">
    `;
    container.appendChild(div);
  });
}

function addSelectedMultipleItems() {
  rateList.forEach((item, idx) => {
    const chk = document.getElementById(`chk_item_${idx}`);
    const qtyInput = document.getElementById(`qty_item_${idx}`);
    if (chk && chk.checked) {
      const qty = parseFloat(qtyInput.value) || 1;
      const itemName = getItemName(item);
      const rate = getItemRate(item);
      const code = getItemCode(item);
      const existing = billItems.find(i => i.name === itemName);
      if (existing) {
        existing.qty += qty;
      } else {
        billItems.push({
          code: code,
          name: itemName,
          rate: rate,
          qty: qty
        });
      }
      chk.checked = false;
      qtyInput.value = '1';
    }
  });
  renderBillItemsTable();
  saveStateToHistory();
}

function renderBillItemsTable() {
  const tbody = document.querySelector('#billItemsTable tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  billItems.forEach((item, index) => {
    const itemName = getItemName(item);
    const itemRate = getItemRate(item);
    const itemQty = getItemQty(item);
    const itemCode = getItemCode(item);
    const total = itemRate * itemQty;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${itemName}</td>
      <td>${itemCode}</td>
      <td><input type="number" value="${itemQty}" min="1" inputmode="numeric" oninput="updateBillItemQty(${index}, this.value)" onkeydown="handleInputKeydown(event)" style="width:50px; text-align:center; padding:2px;"></td>
      <td><input type="number" value="${itemRate}" inputmode="numeric" oninput="updateBillItemRate(${index}, this.value)" onkeydown="handleInputKeydown(event)" style="width:60px; text-align:center; padding:2px;"></td>
      <td>Rs. ${total}</td>
      <td><button class="btn-danger" onclick="removeBillItem(${index})" style="padding:2px 5px; font-size:10px;">❌</button></td>
    `;
    tbody.appendChild(tr);
  });
  calculateBillTotals();
}

function handleInputKeydown(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    event.target.blur();
  }
}

function updateBillItemQty(index, val) {
  billItems[index].qty = parseFloat(val) || 0;
  calculateBillTotals();
  saveStateToHistory();
}

function updateBillItemRate(index, val) {
  billItems[index].rate = parseFloat(val) || 0;
  calculateBillTotals();
  saveStateToHistory();
}

function removeBillItem(index) {
  billItems.splice(index, 1);
  renderBillItemsTable();
  saveStateToHistory();
}

function calculateBillTotals() {
  const subTotal = billItems.reduce((acc, item) => acc + (getItemRate(item) * getItemQty(item)), 0);
  const prevBalanceInput = document.getElementById('prevBalanceInput');
  const discountInput = document.getElementById('discountInput');
  const prevBalance = prevBalanceInput ? (parseFloat(prevBalanceInput.value) || 0) : 0;
  const discount = discountInput ? (parseFloat(discountInput.value) || 0) : 0;
  const netTotal = subTotal + prevBalance - discount;

  const grandTotalTxt = document.getElementById('grandTotalTxt');
  if (grandTotalTxt) grandTotalTxt.innerText = `Rs. ${netTotal}`;
}

function renderRateList() {
  const tbody = document.querySelector('#rateListTable tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  rateList.forEach((item, index) => {
    const nameEn = item.nameEn || item.name || '';
    const nameUr = item.nameUr || '';
    const rate = getItemRate(item);
    const code = getItemCode(item);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="border:1px solid #000; color:#000;">
        <div style="display:flex; gap:2px;">
          <input type="text" value="${nameEn}" oninput="updateRateField(${index}, 'nameEn', this.value)" placeholder="English" style="width:50%; background:transparent; border:none; text-align:center; color:#000; font-size:11px;">
          <input type="text" value="${nameUr}" oninput="updateRateField(${index}, 'nameUr', this.value)" placeholder="اردو" style="width:50%; background:transparent; border:none; text-align:center; color:#000; font-size:11px;">
        </div>
      </td>
      <td style="border:1px solid #000; color:#000;"><input type="text" value="${code !== '-' ? code : ''}" oninput="updateRateField(${index}, 'code', this.value)" style="width:90%; background:transparent; border:none; text-align:center; color:#000; font-weight:bold;"></td>
      <td style="border:1px solid #000; color:#000;"><input type="number" inputmode="numeric" value="${rate}" oninput="updateRateField(${index}, 'rate', this.value)" style="width:90%; background:transparent; border:none; text-align:center; color:#000; font-weight:bold;"></td>
      <td class="no-print-col" style="border:1px solid #000; color:#000;"><button class="btn-danger" onclick="deleteRateItem(${index})" style="padding:2px 6px;">🗑️</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function updateRateField(index, field, value) {
  if (field === 'rate') {
    rateList[index][field] = parseFloat(value) || 0;
  } else {
    rateList[index][field] = value;
  }
  localStorage.setItem('rehma_ratelist', JSON.stringify(rateList));
  saveStateToHistory();
}

function addNewItem() {
  const nameEn = document.getElementById('newItemNameEn').value.trim();
  const nameUr = document.getElementById('newItemNameUr').value.trim();
  const code = document.getElementById('newItemCode').value.trim();
  const rate = parseFloat(document.getElementById('newItemRate').value);

  if (!nameEn && !nameUr) {
    alert('Please enter item name (English or Urdu)!');
    return;
  }

  rateList.push({ code, nameEn: nameEn || nameUr, nameUr: nameUr || nameEn, rate: rate || 0, stock: 50 });
  savePermanentRatesList();
  
  document.getElementById('newItemNameEn').value = '';
  document.getElementById('newItemNameUr').value = '';
  document.getElementById('newItemCode').value = '';
  document.getElementById('newItemRate').value = '';
  saveStateToHistory();
}

function deleteRateItem(index) {
  rateList.splice(index, 1);
  savePermanentRatesList();
  saveStateToHistory();
}

function savePermanentRatesList() {
  localStorage.setItem('rehma_ratelist', JSON.stringify(rateList));
  renderRateList();
  renderMultiItemSelector();
  renderStockTable();
  alert('All Rates and Stock successfully saved!');
}

function renderStockTable() {
  const tbody = document.querySelector('#stockReportTable tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  rateList.forEach((item, index) => {
    const stockQty = item.stock !== undefined ? item.stock : 50;
    const name = getItemName(item);
    const code = getItemCode(item);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${name}</td>
      <td>${code}</td>
      <td><input type="number" inputmode="numeric" value="${stockQty}" oninput="updateStockQty(${index}, this.value)" style="width:70px; text-align:center; padding:2px;"></td>
    `;
    tbody.appendChild(tr);
  });
}

function updateStockQty(index, val) {
  rateList[index].stock = parseFloat(val) || 0;
  localStorage.setItem('rehma_ratelist', JSON.stringify(rateList));
  saveStateToHistory();
}

function getBillTotal(bill) {
  if (!bill) return 0;
  if (bill.netTotal !== undefined && bill.netTotal !== null && bill.netTotal !== "") return parseFloat(bill.netTotal);
  if (bill.grandTotal !== undefined && bill.grandTotal !== null) return parseFloat(bill.grandTotal);
  if (bill.total !== undefined && bill.total !== null) return parseFloat(bill.total);
  if (bill.subTotal !== undefined && bill.subTotal !== null) return parseFloat(bill.subTotal);

  const items = bill.items || bill.billItems || [];
  if (Array.isArray(items) && items.length > 0) {
    return items.reduce((acc, i) => acc + (getItemRate(i) * getItemQty(i)), 0);
  }
  return 0;
}

function renderLedger() {
  const tbody = document.querySelector('#ledgerTable tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  billsHistory.forEach((bill, idx) => {
    const customer = bill.custName || bill.customerName || bill.customer || 'Cash Customer';
    const totalAmount = getBillTotal(bill);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="checkbox" class="bill-select-chk" data-index="${idx}"></td>
      <td>${bill.billNo || 'INV-' + (1001 + idx)}</td>
      <td>${customer}</td>
      <td>${bill.date || '-'}</td>
      <td>Rs. ${totalAmount}</td>
      <td><button class="btn-silver" onclick="viewBillDetails(${idx})" style="padding:2px 6px;">👁️</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function saveAllLedgerData() {
  localStorage.setItem('rehma_bills', JSON.stringify(billsHistory));
  alert('All Ledger bills successfully saved!');
}

function viewBillDetails(index) {
  const bill = billsHistory[index];
  if (!bill) return;

  activeViewingBillIndex = index;

  const contentDiv = document.getElementById('billPrintContent');
  if (!contentDiv) return;

  const customerName = bill.custName || bill.customerName || bill.customer || 'Cash Customer';
  const phone = bill.custPhone || bill.phone || bill.customerPhone || '';
  const totalAmount = getBillTotal(bill);
  const exactBillNo = bill.billNo || ('INV-' + (1001 + index));

  let itemsHtml = `
    <div style="text-align:left; border-bottom:0.5px solid #000; padding-bottom:4px; margin-bottom:4px; font-size:10px;">
      <div><strong>Customer:</strong> ${customerName} ${phone ? '(' + phone + ')' : ''}</div>
      <div style="display:flex; justify-content:space-between; margin-top:2px;">
        <span><strong>Bill #:</strong> ${exactBillNo}</span>
        <span><strong>Date:</strong> ${bill.date || '-'}</span>
      </div>
    </div>
    <table>
      <thead>
        <tr><th>Sr</th><th>Item</th><th>Code</th><th>Qty</th><th>Rate</th><th>Total</th></tr>
      </thead>
      <tbody>
  `;

  let calculatedSubTotal = 0;
  const itemsList = bill.items || bill.billItems || [];
  if (Array.isArray(itemsList) && itemsList.length > 0) {
    itemsList.forEach((item, idx) => {
      const name = getItemName(item);
      const code = getItemCode(item);
      const rate = getItemRate(item);
      const qty = getItemQty(item);
      const rowTotal = rate * qty;
      calculatedSubTotal += rowTotal;
      itemsHtml += `<tr><td>${idx+1}</td><td>${name}</td><td>${code}</td><td>${qty}</td><td>${rate}</td><td>${rowTotal}</td></tr>`;
    });
  }

  const finalNet = totalAmount > 0 ? totalAmount : calculatedSubTotal;

  itemsHtml += `
      </tbody>
    </table>
    <div style="margin-top:6px; text-align:right; font-size:9.5px; line-height:1.2;">
      <div>SubTotal: Rs. ${calculatedSubTotal || finalNet}</div>
      <div><strong>Net Total: Rs. ${finalNet}</strong></div>
    </div>
  `;

  contentDiv.innerHTML = itemsHtml;
  const modal = document.getElementById('previewModal');
  if (modal) modal.style.display = 'block';
}

function repeatCurrentBill() {
  if (activeViewingBillIndex === null || !billsHistory[activeViewingBillIndex]) {
    alert('No bill selected for repeat!');
    return;
  }

  const oldBill = billsHistory[activeViewingBillIndex];

  const custNameVal = oldBill.custName || oldBill.customerName || oldBill.customer || '';
  const custPhoneVal = oldBill.custPhone || oldBill.phone || oldBill.customerPhone || '';

  if (document.getElementById('custName')) document.getElementById('custName').value = custNameVal;
  if (document.getElementById('custPhone')) document.getElementById('custPhone').value = custPhoneVal;
  
  const oldItems = oldBill.items || oldBill.billItems || [];
  billItems = [];

  if (Array.isArray(oldItems) && oldItems.length > 0) {
    oldItems.forEach(item => {
      billItems.push({
        code: getItemCode(item),
        name: getItemName(item),
        rate: getItemRate(item),
        qty: getItemQty(item)
      });
    });
  }

  generateNextBillNumber();
  closeBillPreview();
  switchView('sectionBill');
  
  renderBillItemsTable();
  saveStateToHistory();
  
  alert('Bill & All Items successfully loaded as a Repeat Bill!');
}

function filterLedger() {
  const query = document.getElementById('searchCust').value.toLowerCase();
  const rows = document.querySelectorAll('#ledgerTable tbody tr');
  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(query) ? '' : 'none';
  });
}

function toggleSelectAllBills(chk) {
  document.querySelectorAll('.bill-select-chk').forEach(c => c.checked = chk.checked);
}

function deleteSelectedMarkedBills() {
  const chks = document.querySelectorAll('.bill-select-chk:checked');
  if (chks.length === 0) {
    alert('Please select bills to delete.');
    return;
  }
  if (confirm('Are you sure to delete selected bills?')) {
    const indices = Array.from(chks).map(c => parseInt(c.getAttribute('data-index'))).sort((a,b) => b - a);
    indices.forEach(idx => billsHistory.splice(idx, 1));
    localStorage.setItem('rehma_bills', JSON.stringify(billsHistory));
    renderLedger();
    updateDashboardStats();
  }
}

function updateDashboardStats() {
  const total = billsHistory.reduce((acc, b) => acc + getBillTotal(b), 0);
  const dashSales = document.getElementById('dashSales');
  if (dashSales) dashSales.innerText = `Rs. ${total}`;

  const todayStr = new Date().toLocaleDateString();
  const todaySales = billsHistory
    .filter(b => b.date === todayStr)
    .reduce((acc, b) => acc + getBillTotal(b), 0);
  
  const dashToday = document.getElementById('dashTodaySales');
  if (dashToday) dashToday.innerText = `Rs. ${todaySales}`;

  const dashWeekly = document.getElementById('dashWeeklySales');
  if (dashWeekly) dashWeekly.innerText = `Rs. ${total}`;

  const dashMonthly = document.getElementById('dashMonthlySales');
  if (dashMonthly) dashMonthly.innerText = `Rs. ${total}`;
}

function openBillPreview() {
  if (billItems.length === 0) {
    alert('Please add items to bill first!');
    return;
  }
  const custNameInput = document.getElementById('custName');
  const custName = (custNameInput && custNameInput.value.trim() !== '') ? custNameInput.value.trim() : 'Cash Customer';
  
  const custPhoneInput = document.getElementById('custPhone');
  const custPhone = custPhoneInput ? custPhoneInput.value : '';

  const prevBalanceInput = document.getElementById('prevBalanceInput');
  const discountInput = document.getElementById('discountInput');
  const prevBalance = prevBalanceInput ? (parseFloat(prevBalanceInput.value) || 0) : 0;
  const discount = discountInput ? (parseFloat(discountInput.value) || 0) : 0;
  const subTotal = billItems.reduce((acc, item) => acc + (getItemRate(item) * getItemQty(item)), 0);
  const netTotal = subTotal + prevBalance - discount;

  const currentBillNo = document.getElementById('nextBillNo') ? document.getElementById('nextBillNo').innerText : 'INV-1001';

  const contentDiv = document.getElementById('billPrintContent');
  let itemsHtml = `
    <div style="text-align:left; border-bottom:0.5px solid #000; padding-bottom:4px; margin-bottom:4px; font-size:10px;">
      <div><strong>Customer:</strong> ${custName} ${custPhone ? '(' + custPhone + ')' : ''}</div>
      <div style="display:flex; justify-content:space-between; margin-top:2px;">
        <span><strong>Bill #:</strong> ${currentBillNo}</span>
        <span><strong>Date:</strong> ${new Date().toLocaleDateString()}</span>
      </div>
    </div>
    <table>
      <thead>
        <tr><th>Sr</th><th>Item</th><th>Code</th><th>Qty</th><th>Rate</th><th>Total</th></tr>
      </thead>
      <tbody>
  `;

  billItems.forEach((item, idx) => {
    itemsHtml += `<tr><td>${idx+1}</td><td>${getItemName(item)}</td><td>${getItemCode(item)}</td><td>${getItemQty(item)}</td><td>${getItemRate(item)}</td><td>${getItemRate(item) * getItemQty(item)}</td></tr>`;
  });

  itemsHtml += `
      </tbody>
    </table>
    <div style="margin-top:6px; text-align:right; font-size:9.5px; line-height:1.2;">
      <div>SubTotal: Rs. ${subTotal}</div>
      ${prevBalance ? `<div>Prev Balance: Rs. ${prevBalance}</div>` : ''}
      ${discount ? `<div>Discount: Rs. ${discount}</div>` : ''}
      <div><strong>Net Total: Rs. ${netTotal}</strong></div>
    </div>
  `;

  if (contentDiv) contentDiv.innerHTML = itemsHtml;
  const modal = document.getElementById('previewModal');
  if (modal) modal.style.display = 'block';

  const billRecord = {
    billNo: currentBillNo,
    custName: custName,
    custPhone: custPhone,
    date: new Date().toLocaleDateString(),
    netTotal: netTotal,
    items: JSON.parse(JSON.stringify(billItems))
  };
  billsHistory.push(billRecord);
  localStorage.setItem('rehma_bills', JSON.stringify(billsHistory));
  
  billItems.forEach(bi => {
    const match = rateList.find(r => getItemName(r) === getItemName(bi));
    if (match) {
      match.stock = Math.max(0, (match.stock !== undefined ? match.stock : 50) - getItemQty(bi));
    }
  });
  localStorage.setItem('rehma_ratelist', JSON.stringify(rateList));
  updateDashboardStats();
  generateNextBillNumber();
}

function closeBillPreview() {
  const modal = document.getElementById('previewModal');
  if (modal) modal.style.display = 'none';
}

function changePaperSize(sizeClass) {
  const container = document.getElementById('printableBillContainer');
  if (container) container.className = sizeClass;
}

function downloadBillPdf() {
  const container = document.getElementById('printableBillContainer');
  if (!container) return;

  if (window.html2canvas) {
    html2canvas(container, { scale: 2 }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('Rehma_Traders_Bill.pdf');
    });
  }
}

function printBillPdf() {
  const container = document.getElementById('printableBillContainer');
  if (!container) return;

  if (window.html2canvas && window.jspdf) {
    html2canvas(container, { scale: 2 }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      const pdfBlobUrl = pdf.output('bloburl');
      const printWindow = window.open(pdfBlobUrl, '_blank');
      if (printWindow) {
        printWindow.print();
      } else {
        window.print();
      }
    });
  } else {
    window.print();
  }
}

function shareBillJpgWhatsApp() {
  const container = document.getElementById('printableBillContainer');
  if (window.html2canvas && container) {
    html2canvas(container, { scale: 2 }).then(canvas => {
      canvas.toBlob(blob => {
        const file = new File([blob], 'rehma-bill.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({
            files: [file],
            title: 'Rehma Traders Bill',
            text: 'Here is your bill from Rehma Traders.'
          }).catch(err => console.log('Sharing failed', err));
        } else {
          const link = document.createElement('a');
          link.download = 'rehma-bill.jpg';
          link.href = URL.createObjectURL(blob);
          link.click();
        }
      }, 'image/jpeg', 0.9);
    });
  }
}

function exportRateListJpg() {
  const hiddenCard = document.createElement('div');
  hiddenCard.style.position = 'fixed';
  hiddenCard.style.left = '-9999px';
  hiddenCard.style.top = '0';
  hiddenCard.style.width = '600px';
  hiddenCard.style.backgroundColor = '#ffffff';
  hiddenCard.style.color = '#000000';
  hiddenCard.style.padding = '20px';
  hiddenCard.style.boxSizing = 'border-box';
  hiddenCard.style.fontFamily = 'Arial, sans-serif';

  let tableRowsHtml = '';
  rateList.forEach((item, index) => {
    const nameEn = item.nameEn || item.name || '';
    const nameUr = item.nameUr || '';
    const rate = getItemRate(item);
    const code = getItemCode(item);
    const bgCol = index % 2 === 0 ? '#f9f9f9' : '#ffffff';

    tableRowsHtml += `
      <tr style="background-color: ${bgCol};">
        <td style="padding: 6px 8px; border: 1px solid #ccc; text-align: center; font-size: 11px;">${index + 1}</td>
        <td style="padding: 6px 8px; border: 1px solid #ccc; font-size: 11px;"><strong>${nameEn}</strong> / ${nameUr}</td>
        <td style="padding: 6px 8px; border: 1px solid #ccc; text-align: center; font-size: 10px;">${code !== '-' ? code : ''}</td>
        <td style="padding: 6px 8px; border: 1px solid #ccc; text-align: right; font-size: 12px; font-weight: bold; color: #002147;">Rs. ${rate}</td>
      </tr>
    `;
  });

  hiddenCard.innerHTML = `
    <div style="text-align: center; border-bottom: 2px solid #d4af37; padding-bottom: 10px; margin-bottom: 12px;">
      <h2 style="margin: 0; color: #002147; font-size: 20px; text-transform: uppercase;">REHMA TRADERS</h2>
      <p style="margin: 2px 0; font-size: 11px; color: #555;">Proprietor: Muhammad Javed | 📱 0307-4015100</p>
      <p style="margin: 4px 0 0 0; font-size: 12px; font-weight: bold; color: #d4af37;">OFFICIAL RATE LIST / آفیشل ریٹ لسٹ</p>
    </div>
    <table style="width: 100%; border-collapse: collapse;">
      <thead>
        <tr style="background-color: #002147; color: #ffffff;">
          <th style="padding: 8px; border: 1px solid #002147; text-align: center; font-size: 11px;">#</th>
          <th style="padding: 8px; border: 1px solid #002147; text-align: left; font-size: 11px;">Item Description</th>
          <th style="padding: 8px; border: 1px solid #002147; text-align: center; font-size: 11px;">Code</th>
          <th style="padding: 8px; border: 1px solid #002147; text-align: right; font-size: 11px;">Rate</th>
        </tr>
      </thead>
      <tbody>
        ${tableRowsHtml}
      </tbody>
    </table>
    <div style="margin-top: 15px; border-top: 1px solid #d4af37; padding-top: 8px; text-align: center; font-size: 10px; color: #666;">
      <p style="margin: 0; font-weight: bold;">رہما ٹریڈر - معیاری فیبرک مصنوعات</p>
    </div>
  `;

  document.body.appendChild(hiddenCard);

  if (window.html2canvas) {
    html2canvas(hiddenCard, { scale: 2, useCORS: true }).then(canvas => {
      document.body.removeChild(hiddenCard);
      canvas.toBlob(blob => {
        const file = new File([blob], 'rehma-ratelist.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({
            files: [file],
            title: 'Rehma Traders Rate List',
            text: 'Official Rate List from Rehma Traders'
          }).catch(err => console.log('Sharing failed', err));
        } else {
          const link = document.createElement('a');
          link.download = 'rehma-ratelist.jpg';
          link.href = URL.createObjectURL(blob);
          link.click();
        }
      }, 'image/jpeg', 0.95);
    }).catch(err => {
      document.body.removeChild(hiddenCard);
      alert('Failed to generate rate list image.');
    });
  } else {
    document.body.removeChild(hiddenCard);
    alert('html2canvas library not loaded.');
  }
}

function toggleLanguage() {
  currentLang = currentLang === 'en' ? 'ur' : 'en';
  const body = document.body;
  const langBtn = document.getElementById('langToggleBtn');

  if (currentLang === 'ur') {
    body.classList.add('lang-ur');
    body.classList.remove('lang-en');
    if (langBtn) langBtn.innerText = '🌐 اردو';
  } else {
    body.classList.add('lang-en');
    body.classList.remove('lang-ur');
    if (langBtn) langBtn.innerText = '🌐 English';
  }
  renderMultiItemSelector();
  renderRateList();
}

function changeAppTheme(themeName, save = true) {
  const body = document.body;
  body.classList.remove('theme-navy', 'theme-slate', 'theme-sage', 'theme-mocha', 'theme-indigo');
  body.classList.add('theme-' + themeName);
  
  if (save) {
    localStorage.setItem('rehma_theme', themeName);
  }
  
  const selectEl = document.getElementById('themeSelector');
  if (selectEl) selectEl.value = themeName;
}

function exportDataBackup() {
  const data = { ratelist: rateList, bills: billsHistory };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'rehma-traders-backup.json';
  link.click();
}

function importDataBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const rawData = JSON.parse(e.target.result);

      if (rawData.ratelist && Array.isArray(rawData.ratelist)) {
        rateList = rawData.ratelist;
        localStorage.setItem('rehma_ratelist', JSON.stringify(rateList));
      } else if (rawData.rateList && Array.isArray(rawData.rateList)) {
        rateList = rawData.rateList;
        localStorage.setItem('rehma_ratelist', JSON.stringify(rateList));
      }

      if (rawData.bills && Array.isArray(rawData.bills)) {
        billsHistory = rawData.bills;
        localStorage.setItem('rehma_bills', JSON.stringify(billsHistory));
      } else if (rawData.billsHistory && Array.isArray(rawData.billsHistory)) {
        billsHistory = rawData.billsHistory;
        localStorage.setItem('rehma_bills', JSON.stringify(billsHistory));
      } else if (Array.isArray(rawData)) {
        billsHistory = rawData;
        localStorage.setItem('rehma_bills', JSON.stringify(billsHistory));
      }

      initApp();

      if (typeof switchView === 'function') {
        switchView('mainDashboardMenu');
      }

      alert('مبارک ہو! بیک اپ کامیابی سے ریسٹور ہو گیا ہے۔');
    } catch (err) {
      alert('فائل پڑھنے میں مسئلہ آیا ہے۔ براہ کرم درست JSON بیک اپ فائل منتخب کریں۔');
    }
  };
  reader.readAsText(file);
}

function pickContact() {
  if ('contacts' in navigator && 'select' in navigator.contacts) {
    navigator.contacts.select(['name', 'tel'], {multiple: false}).then(contacts => {
      if (contacts && contacts.length > 0) {
        const contact = contacts[0];
        if (contact.name && document.getElementById('custName')) document.getElementById('custName').value = contact.name[0];
        if (contact.tel && document.getElementById('custPhone')) document.getElementById('custPhone').value = contact.tel[0];
      }
    }).catch(err => alert('Contact selection failed or cancelled.'));
  } else {
    alert('Contact Picker API is not supported on this browser/device.');
  }
}

/* ==========================================================================
   REHMA TRADERS - Voice Command Billing Module
   ========================================================================== */

let voiceRecognition = null;
let isVoiceListening = false;

const urduNumberMap = {
  'ایک': 1, 'ek': 1, 'one': 1,
  'دو': 2, 'do': 2, 'two': 2,
  'تین': 3, 'teen': 3, 'three': 3,
  'چار': 4, 'char': 4, 'four': 4,
  'پانچ': 5, 'panch': 5, 'five': 5,
  'چھ': 6, 'che': 6, 'chay': 6, 'six': 6,
  'سات': 7, 'sat': 7, 'seven': 7,
  'آٹھ': 8, 'aath': 8, 'eight': 8,
  'نو': 9, 'nau': 9, 'nine': 9,
  'دس': 10, 'das': 10, 'ten': 10,
  'درجن': 12, 'dozen': 12
};

function setVoiceStatus(msg, isError = false) {
  const el = document.getElementById('voiceStatusTxt');
  if (el) {
    el.innerText = msg;
    el.style.color = isError ? '#f87171' : 'var(--accent-main)';
  }
}

function updateVoiceButtonUI(listening) {
  const btn = document.getElementById('voiceBillBtn');
  if (!btn) return;
  if (listening) {
    btn.innerText = '⏹️ سننا بند کریں';
    btn.style.backgroundColor = '#dc2626';
    btn.style.color = '#ffffff';
  } else {
    btn.innerText = '🎤 وائس بلنگ';
    btn.style.backgroundColor = '';
    btn.style.color = '';
  }
}

function toggleVoiceBilling() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert('اس براؤزر میں وائس ریکگنیشن دستیاب نہیں ہے۔ براہ کرم Google Chrome استعمال کریں۔');
    return;
  }

  if (isVoiceListening && voiceRecognition) {
    voiceRecognition.stop();
    return;
  }

  voiceRecognition = new SpeechRecognition();
  voiceRecognition.lang = currentLang === 'ur' ? 'ur-PK' : 'en-US';
  voiceRecognition.interimResults = false;
  voiceRecognition.maxAlternatives = 1;

  voiceRecognition.onstart = () => {
    isVoiceListening = true;
    updateVoiceButtonUI(true);
    setVoiceStatus('🎙️ سن رہا ہوں... آئٹم اور تعداد بولیں');
  };

  voiceRecognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript || '';
    setVoiceStatus(`سنا گیا: "${transcript}"`);
    processVoiceBillingCommand(transcript);
  };

  voiceRecognition.onerror = (event) => {
    setVoiceStatus(`وائس ایرر: ${event.error}`, true);
  };

  voiceRecognition.onend = () => {
    isVoiceListening = false;
    updateVoiceButtonUI(false);
  };

  voiceRecognition.start();
}

function normalizeSpokenText(text) {
  let cleaned = (text || '').toLowerCase();

  const easternDigits = '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩';
  cleaned = cleaned.replace(/[۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩]/g, ch => {
    const idx = easternDigits.indexOf(ch);
    return idx >= 0 ? String(idx % 10) : ch;
  });

  Object.keys(urduNumberMap).forEach(word => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, 'giu');
    cleaned = cleaned.replace(regex, ` ${urduNumberMap[word]} `);
  });

  cleaned = cleaned
    .replace(/\b(add|karo|kardo|daldo|daal|do|piece|pieces|pcs|پی|پیس|عدد|اور|aur|and|,)\b/giu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned;
}

function findMatchingRateItem(phrase) {
  const cleanPhrase = (phrase || '').toLowerCase().trim();
  if (!cleanPhrase) return null;

  let bestMatch = null;
  let bestScore = 0;

  rateList.forEach(item => {
    const en = (item.nameEn || '').toLowerCase().trim();
    const ur = (item.nameUr || '').toLowerCase().trim();
    const code = (item.code || '').toLowerCase().trim();

    let score = 0;
    if (code && cleanPhrase.includes(code)) score += 100;
    if (en && cleanPhrase === en) score += 80;
    if (ur && cleanPhrase === ur) score += 80;
    if (en && cleanPhrase.includes(en)) score += 50 + en.length;
    if (ur && cleanPhrase.includes(ur)) score += 50 + ur.length;

    const words = cleanPhrase.split(/\s+/).filter(w => w.length > 1);
    words.forEach(w => {
      if (en.includes(w)) score += 10;
      if (ur.includes(w)) score += 10;
    });

    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  });

  return bestScore >= 10 ? bestMatch : null;
}

function addMatchedItemToBill(matchedItem, qty) {
  const safeQty = qty > 0 ? qty : 1;
  const itemName = getItemName(matchedItem);
  const rate = getItemRate(matchedItem);
  const code = getItemCode(matchedItem);

  const existing = billItems.find(i => i.name === itemName);
  if (existing) {
    existing.qty += safeQty;
  } else {
    billItems.push({
      code: code,
      name: itemName,
      rate: rate,
      qty: safeQty
    });
  }
}

function processVoiceBillingCommand(rawTranscript) {
  const normalized = normalizeSpokenText(rawTranscript);
  if (!normalized) {
    setVoiceStatus('کوئی واضح آئٹم یا تعداد نہیں ملی۔', true);
    return;
  }

  const tokens = normalized.split(/\s+/);
  let currentWords = [];
  let addedCount = 0;
  let unmatchedParts = [];

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (/^\d+(\.\d+)?$/.test(token)) {
      const qty = parseFloat(token);
      const phrase = currentWords.join(' ').trim();
      const matched = findMatchingRateItem(phrase);

      if (matched) {
        addMatchedItemToBill(matched, qty);
        addedCount++;
      } else if (phrase) {
        unmatchedParts.push(`${phrase} (${qty})`);
      }
      currentWords = [];
    } else {
      currentWords.push(token);
    }
  }

  const trailingPhrase = currentWords.join(' ').trim();
  if (trailingPhrase) {
    const matched = findMatchingRateItem(trailingPhrase);
    if (matched) {
      addMatchedItemToBill(matched, 1);
      addedCount++;
    } else {
      unmatchedParts.push(trailingPhrase);
    }
  }

  if (addedCount > 0) {
    renderBillItemsTable();
    saveStateToHistory();
  }

  if (addedCount > 0 && unmatchedParts.length === 0) {
    setVoiceStatus(`✅ ${addedCount} آئٹم بل میں شامل ہو گئے۔`);
  } else if (addedCount > 0 && unmatchedParts.length > 0) {
    setVoiceStatus(`✅ ${addedCount} شامل ہوئے، لیکن یہ نہیں ملا: ${unmatchedParts.join(', ')}`, true);
  } else {
    setVoiceStatus(`❌ آئٹم نہیں ملا: "${rawTranscript}"`, true);
  }
}
