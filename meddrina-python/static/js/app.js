// MedExpress - Blinkit Style Interactive Frontend Engine

document.addEventListener('DOMContentLoaded', () => {
    // 1. Live Autocomplete Search with Product Thumbnails
    const searchInput = document.getElementById('globalSearchInput');
    const dropdown = document.getElementById('autocompleteDropdown');

    if (searchInput && dropdown) {
        let debounceTimer;

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            clearTimeout(debounceTimer);

            if (query.length < 2) {
                dropdown.style.display = 'none';
                return;
            }

            debounceTimer = setTimeout(() => {
                fetch(`/api/search?q=${encodeURIComponent(query)}`)
                    .then(res => res.json())
                    .then(data => {
                        dropdown.innerHTML = '';
                        if (data.length === 0) {
                            dropdown.innerHTML = `
                                <div class="ac-row">
                                    <span style="color: #6b7280; font-size: 13px;">No medicines matching "${query}"</span>
                                </div>
                            `;
                        } else {
                            data.forEach(item => {
                                const row = document.createElement('div');
                                row.className = 'ac-row';
                                
                                const imgSrc = item.image_icon && item.image_icon.startsWith('/') ? item.image_icon : '/static/images/dolo650.jpg';
                                
                                row.innerHTML = `
                                    <div style="display: flex; align-items: center;">
                                        <img src="${imgSrc}" class="ac-thumb" alt="${item.name}">
                                        <div>
                                            <div class="ac-name">
                                                ${item.name} 
                                                ${item.is_rx ? '<span style="color: #ef4444; font-size: 10px; font-weight: 800; background: #fee2e2; padding: 2px 4px; border-radius: 3px;">Rx</span>' : ''}
                                            </div>
                                            <div class="ac-meta">${item.generic_name} • ${item.dosage_form}</div>
                                        </div>
                                    </div>
                                    <div class="ac-price">₹${item.selling_price}</div>
                                `;
                                row.addEventListener('click', () => {
                                    window.location.href = `/medicine/${item.id}`;
                                });
                                dropdown.appendChild(row);
                            });
                        }
                        dropdown.style.display = 'block';
                    })
                    .catch(err => console.error(err));
            }, 200);
        });

        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        });
    }
});

// 2. Quick Add To Cart with Micro-animation
function quickAddToCart(inventoryId, btnElement) {
    const originalText = btnElement.innerHTML;
    btnElement.innerHTML = 'Adding...';
    btnElement.style.opacity = '0.7';

    const formData = new FormData();
    formData.append('inventory_id', inventoryId);
    formData.append('quantity', 1);

    fetch('/cart/add', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            btnElement.innerHTML = '✓ ADDED';
            btnElement.style.background = '#0c831f';
            btnElement.style.color = '#ffffff';
            btnElement.style.borderColor = '#0c831f';
            btnElement.style.opacity = '1';

            const badge = document.getElementById('navCartBadge');
            if (badge) badge.textContent = data.cart_count;

            setTimeout(() => {
                btnElement.innerHTML = '+ ADD';
                btnElement.style.background = '#ffffff';
                btnElement.style.color = '#0c831f';
                btnElement.style.borderColor = '#0c831f';
            }, 1400);
        } else {
            alert(data.message);
            btnElement.innerHTML = originalText;
            btnElement.style.opacity = '1';
        }
    })
    .catch(err => {
        alert('Could not add to cart. Please try again.');
        btnElement.innerHTML = originalText;
        btnElement.style.opacity = '1';
    });
}

// 3. Location Prompt Modal
function promptLocationChange(currentPincode) {
    const code = prompt('Enter your 6-digit Delivery Pincode (e.g. 560001):', currentPincode);
    if (code && code.trim().length === 6) {
        const form = document.getElementById('pincodeForm');
        if (form) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = 'pincode';
            input.value = code.trim();
            form.appendChild(input);
            form.submit();
        }
    }
}
