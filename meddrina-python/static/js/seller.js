// Seller POS Billing Counter JavaScript
const posCart = [];

function addToPOSBill(invId, medName, price, stock) {
    if (stock <= 0) {
        alert('Item is OUT OF STOCK!');
        return;
    }

    const existing = posCart.find(item => item.invId === invId);
    if (existing) {
        if (existing.qty + 1 > stock) {
            alert(`Cannot exceed current stock of ${stock} units.`);
            return;
        }
        existing.qty += 1;
    } else {
        posCart.push({
            invId: invId,
            medName: medName,
            price: price,
            qty: 1,
            stock: stock
        });
    }

    renderPOSBill();
}

function updatePOSQty(invId, newQty) {
    const item = posCart.find(i => i.invId === invId);
    if (item) {
        if (newQty <= 0) {
            const index = posCart.indexOf(item);
            posCart.splice(index, 1);
        } else if (newQty > item.stock) {
            alert(`Maximum stock available: ${item.stock}`);
            item.qty = item.stock;
        } else {
            item.qty = newQty;
        }
    }
    renderPOSBill();
}

function renderPOSBill() {
    const listContainer = document.getElementById('posBillList');
    const totalAmountElement = document.getElementById('posTotalAmount');
    const formItemsContainer = document.getElementById('posFormHiddenInputs');

    if (!listContainer || !totalAmountElement || !formItemsContainer) return;

    listContainer.innerHTML = '';
    formItemsContainer.innerHTML = '';
    let total = 0.0;

    posCart.forEach(item => {
        const itemSubtotal = item.price * item.qty;
        total += itemSubtotal;

        const row = document.createElement('div');
        row.className = 'pos-item-row';
        row.innerHTML = `
            <div>
                <strong>${item.medName}</strong>
                <br>
                <small>₹${item.price.toFixed(2)} × ${item.qty}</small>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
                <input type="number" min="1" max="${item.stock}" value="${item.qty}" 
                       style="width:50px; text-align:center;" 
                       onchange="updatePOSQty(${item.invId}, parseInt(this.value))">
                <span style="font-weight:bold;">₹${itemSubtotal.toFixed(2)}</span>
                <button type="button" style="color:red; background:none; border:none; cursor:pointer;" 
                        onclick="updatePOSQty(${item.invId}, 0)">✕</button>
            </div>
        `;
        listContainer.appendChild(row);

        // Hidden input fields for POST submission
        formItemsContainer.innerHTML += `
            <input type="hidden" name="inventory_id[]" value="${item.invId}">
            <input type="hidden" name="quantity[]" value="${item.qty}">
            <input type="hidden" name="unit_price[]" value="${item.price}">
        `;
    });

    totalAmountElement.textContent = `₹${total.toFixed(2)}`;
}

// Filter POS Table Products
function filterPOSTable() {
    const input = document.getElementById('posSearchInput');
    if (!input) return;
    const filter = input.value.toLowerCase();
    const rows = document.querySelectorAll('#posProductTable tbody tr');

    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(filter) ? '' : 'none';
    });
}
