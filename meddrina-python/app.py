import os
import csv
import uuid
from datetime import datetime
from functools import wraps
from flask import (
    Flask, render_template, request, redirect, url_for,
    flash, session, jsonify, send_from_directory
)
from werkzeug.utils import secure_filename

from models import (
    db, User, Store, MasterMedicine, StoreInventory,
    Order, OrderItem, POSBill, POSBillItem
)

app = Flask(__name__)
app.config['SECRET_KEY'] = 'medexpress-super-secret-key-blinkit-2026'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///medexpress.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.path.join(app.root_path, 'static', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB max
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0

os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
db.init_app(app)

@app.after_request
def add_header(response):
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

# Helper Decorators
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            flash('Please log in to continue.', 'warning')
            return redirect(url_for('login', next=request.url))
        return f(*args, **kwargs)
    return decorated_function

def role_required(*roles):
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if 'user_id' not in session:
                flash('Please log in to continue.', 'warning')
                return redirect(url_for('login'))
            if session.get('user_role') not in roles:
                flash('Access denied for your role.', 'danger')
                return redirect(url_for('index'))
            return f(*args, **kwargs)
        return decorated_function
    return decorator

# Context Processor for Templates
@app.context_processor
def inject_globals():
    cart = session.get('cart', {})
    cart_count = sum(item['quantity'] for item in cart.values())
    pincode = session.get('pincode', '560001')
    return dict(cart_count=cart_count, current_pincode=pincode)

# ==========================================
# PUBLIC & BUYER ROUTES
# ==========================================

@app.route('/')
def index():
    pincode = request.args.get('pincode') or session.get('pincode', '560001')
    session['pincode'] = pincode

    # Verified Stores in this pincode
    verified_stores = Store.query.filter_by(is_verified=True, pincode=pincode).all()
    if not verified_stores:
        # Fallback to all verified stores if none in pincode
        verified_stores = Store.query.filter_by(is_verified=True).all()

    # Get Master Medicines that are available in verified stores
    store_ids = [s.id for s in verified_stores]
    available_inv = StoreInventory.query.filter(
        StoreInventory.store_id.in_(store_ids),
        StoreInventory.stock_quantity > 0,
        StoreInventory.is_active == True
    ).all()

    med_ids = list(set([inv.master_medicine_id for inv in available_inv]))
    medicines = MasterMedicine.query.filter(MasterMedicine.id.in_(med_ids)).limit(16).all() if med_ids else MasterMedicine.query.limit(16).all()

    categories = [
        {"name": "Fever & Pain Relief", "icon": "💊", "count": 8},
        {"name": "Antibiotics", "icon": "🧫", "count": 5},
        {"name": "Cold & Allergy", "icon": "🧪", "count": 6},
        {"name": "Digestion & Stomach", "icon": "🧴", "count": 7},
        {"name": "Diabetes & Heart Care", "icon": "❤️", "count": 6},
        {"name": "Vitamins & Supplements", "icon": "⚡", "count": 10},
        {"name": "First Aid & Skin Care", "icon": "🩹", "count": 9}
    ]

    return render_template(
        'index.html',
        medicines=medicines,
        stores=verified_stores,
        categories=categories,
        pincode=pincode
    )

@app.route('/set-pincode', methods=['POST'])
def set_pincode():
    pincode = request.form.get('pincode', '560001')
    session['pincode'] = pincode
    flash(f'Location updated to pincode {pincode}', 'info')
    return redirect(request.referrer or url_for('index'))

@app.route('/api/search')
def api_search():
    query = request.args.get('q', '').strip()
    if not query or len(query) < 2:
        return jsonify([])

    # Search in MasterMedicine by name, generic composition, category, manufacturer
    meds = MasterMedicine.query.filter(
        (MasterMedicine.name.ilike(f'%{query}%')) |
        (MasterMedicine.generic_name.ilike(f'%{query}%')) |
        (MasterMedicine.category.ilike(f'%{query}%')) |
        (MasterMedicine.manufacturer.ilike(f'%{query}%'))
    ).limit(10).all()

    pincode = session.get('pincode', '560001')
    verified_stores = Store.query.filter_by(is_verified=True).all()
    store_ids = [s.id for s in verified_stores]

    results = []
    for med in meds:
        # Find inventory for this med across verified stores
        inv_items = StoreInventory.query.filter(
            StoreInventory.master_medicine_id == med.id,
            StoreInventory.store_id.in_(store_ids),
            StoreInventory.stock_quantity > 0,
            StoreInventory.is_active == True
        ).all()

        lowest_price = min([i.selling_price for i in inv_items]) if inv_items else med.default_mrp
        total_stock = sum([i.stock_quantity for i in inv_items])

        results.append({
            'id': med.id,
            'name': med.name,
            'generic_name': med.generic_name,
            'category': med.category,
            'dosage_form': med.dosage_form,
            'mrp': med.default_mrp,
            'selling_price': lowest_price,
            'is_rx': med.is_prescription_required,
            'image_icon': med.image_icon,
            'available_stores_count': len(inv_items),
            'total_stock': total_stock
        })

    return jsonify(results)

@app.route('/search')
def search():
    query = request.args.get('q', '').strip()
    category = request.args.get('category', '').strip()
    pincode = session.get('pincode', '560001')

    q_filter = MasterMedicine.query
    if query:
        q_filter = q_filter.filter(
            (MasterMedicine.name.ilike(f'%{query}%')) |
            (MasterMedicine.generic_name.ilike(f'%{query}%')) |
            (MasterMedicine.manufacturer.ilike(f'%{query}%'))
        )
    if category:
        q_filter = q_filter.filter(MasterMedicine.category.ilike(f'%{category}%'))

    medicines = q_filter.all()

    # Map available inventory details
    verified_stores = Store.query.filter_by(is_verified=True).all()
    store_ids = [s.id for s in verified_stores]

    med_details = []
    for med in medicines:
        inv_items = StoreInventory.query.filter(
            StoreInventory.master_medicine_id == med.id,
            StoreInventory.store_id.in_(store_ids),
            StoreInventory.stock_quantity > 0,
            StoreInventory.is_active == True
        ).all()

        med_details.append({
            'med': med,
            'lowest_price': min([i.selling_price for i in inv_items]) if inv_items else med.default_mrp,
            'store_count': len(inv_items),
            'in_stock': len(inv_items) > 0
        })

    return render_template('search.html', query=query, category=category, med_details=med_details)

@app.route('/medicine/<int:med_id>')
def medicine_detail(med_id):
    med = MasterMedicine.query.get_or_404(med_id)
    pincode = session.get('pincode', '560001')

    # Get verified stores carrying this item
    stores_in_pincode = Store.query.filter_by(is_verified=True, pincode=pincode).all()
    store_ids = [s.id for s in stores_in_pincode]

    # Inventory items for this med
    inventory_items = StoreInventory.query.filter(
        StoreInventory.master_medicine_id == med.id,
        StoreInventory.stock_quantity > 0,
        StoreInventory.is_active == True
    ).all()

    return render_template('medicine_detail.html', med=med, inventory_items=inventory_items, pincode=pincode)

# ==========================================
# SHOPPING CART & CHECKOUT
# ==========================================

@app.route('/cart/add', methods=['POST'])
def cart_add():
    inventory_id = request.form.get('inventory_id', type=int)
    quantity = request.form.get('quantity', 1, type=int)

    inv = StoreInventory.query.get_or_404(inventory_id)
    if inv.stock_quantity < quantity:
        return jsonify({'success': False, 'message': f'Only {inv.stock_quantity} units available in stock!'})

    cart = session.get('cart', {})
    str_id = str(inventory_id)

    if str_id in cart:
        new_qty = cart[str_id]['quantity'] + quantity
        if new_qty > inv.stock_quantity:
            return jsonify({'success': False, 'message': f'Cannot exceed available stock of {inv.stock_quantity}.'})
        cart[str_id]['quantity'] = new_qty
    else:
        cart[str_id] = {
            'inventory_id': inv.id,
            'store_id': inv.store_id,
            'store_name': inv.store.store_name,
            'medicine_name': inv.master_medicine.name,
            'generic_name': inv.master_medicine.generic_name,
            'unit_price': inv.selling_price,
            'mrp': inv.master_medicine.default_mrp,
            'is_rx': inv.master_medicine.is_prescription_required,
            'image_icon': inv.master_medicine.image_icon,
            'quantity': quantity
        }

    session['cart'] = cart
    session.modified = True
    total_count = sum(item['quantity'] for item in cart.values())

    return jsonify({
        'success': True,
        'message': f'Added {inv.master_medicine.name} to cart!',
        'cart_count': total_count
    })

@app.route('/cart/update', methods=['POST'])
def cart_update():
    inventory_id = request.form.get('inventory_id', type=int)
    quantity = request.form.get('quantity', type=int)

    cart = session.get('cart', {})
    str_id = str(inventory_id)

    if str_id in cart:
        if quantity <= 0:
            del cart[str_id]
        else:
            inv = db.session.get(StoreInventory, inventory_id)
            if inv and quantity > inv.stock_quantity:
                return jsonify({'success': False, 'message': f'Stock limited to {inv.stock_quantity} units.'})
            cart[str_id]['quantity'] = quantity

        session['cart'] = cart
        session.modified = True

    return redirect(url_for('view_cart'))

@app.route('/cart/remove/<int:inventory_id>', methods=['POST'])
def cart_remove(inventory_id):
    cart = session.get('cart', {})
    str_id = str(inventory_id)
    if str_id in cart:
        del cart[str_id]
        session['cart'] = cart
        session.modified = True
    return redirect(url_for('view_cart'))

@app.route('/cart')
def view_cart():
    cart = session.get('cart', {})
    cart_items = list(cart.values())

    subtotal = sum(item['unit_price'] * item['quantity'] for item in cart_items)
    mrp_total = sum(item['mrp'] * item['quantity'] for item in cart_items)
    savings = max(0.0, mrp_total - subtotal)
    delivery_fee = 15.0 if cart_items else 0.0
    net_total = subtotal + delivery_fee

    rx_required = any(item['is_rx'] for item in cart_items)

    return render_template(
        'cart.html',
        cart_items=cart_items,
        subtotal=subtotal,
        mrp_total=mrp_total,
        savings=savings,
        delivery_fee=delivery_fee,
        net_total=net_total,
        rx_required=rx_required
    )

@app.route('/checkout', methods=['POST'])
@login_required
def checkout():
    cart = session.get('cart', {})
    if not cart:
        flash('Your cart is empty!', 'warning')
        return redirect(url_for('index'))

    delivery_address = request.form.get('delivery_address')
    pincode = request.form.get('pincode', session.get('pincode', '560001'))
    payment_mode = request.form.get('payment_mode', 'COD')

    # Prescription handling if Rx item present
    rx_required = any(item['is_rx'] for item in cart.values())
    prescription_filename = None

    if rx_required:
        if 'prescription' in request.files and request.files['prescription'].filename:
            file = request.files['prescription']
            filename = secure_filename(f"rx_{uuid.uuid4().hex[:8]}_{file.filename}")
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            prescription_filename = filename
        else:
            flash('Doctor prescription is required for one or more medicines in your cart!', 'danger')
            return redirect(url_for('view_cart'))

    # Group items by store
    store_groups = {}
    for str_id, item in cart.items():
        st_id = item['store_id']
        if st_id not in store_groups:
            store_groups[st_id] = []
        store_groups[st_id].append(item)

    created_orders = []

    for store_id, items in store_groups.items():
        subtotal = sum(i['unit_price'] * i['quantity'] for i in items)
        delivery_fee = 15.0
        net_amount = subtotal + delivery_fee
        order_num = f"MED-{uuid.uuid4().hex[:8].upper()}"

        order = Order(
            order_number=order_num,
            buyer_id=session['user_id'],
            store_id=store_id,
            total_amount=subtotal,
            delivery_fee=delivery_fee,
            net_amount=net_amount,
            delivery_address=delivery_address,
            pincode=pincode,
            prescription_file=prescription_filename,
            status='Placed',
            payment_mode=payment_mode,
            payment_status='Paid' if payment_mode in ['UPI', 'Online'] else 'Pending'
        )
        db.session.add(order)
        db.session.flush() # Get order.id

        for i in items:
            inv = db.session.get(StoreInventory, i['inventory_id'])
            if inv:
                # Deduct inventory stock
                inv.stock_quantity = max(0, inv.stock_quantity - i['quantity'])

            order_item = OrderItem(
                order_id=order.id,
                inventory_id=i['inventory_id'],
                medicine_name=i['medicine_name'],
                unit_price=i['unit_price'],
                quantity=i['quantity'],
                subtotal=i['unit_price'] * i['quantity']
            )
            db.session.add(order_item)

        created_orders.append(order_num)

    db.session.commit()
    session['cart'] = {} # Clear cart
    session.modified = True

    flash(f'Order placed successfully! Order ID: {", ".join(created_orders)}', 'success')
    return redirect(url_for('order_tracking', order_number=created_orders[0]))

@app.route('/order/<order_number>')
@login_required
def order_tracking(order_number):
    order = Order.query.filter_by(order_number=order_number).first_or_404()
    if order.buyer_id != session['user_id'] and session.get('user_role') not in ['seller', 'admin']:
        flash('Unauthorized to view this order.', 'danger')
        return redirect(url_for('index'))

    statuses = ['Placed', 'Accepted', 'Packing', 'Out for Delivery', 'Delivered']
    current_step = statuses.index(order.status) if order.status in statuses else 0

    return render_template('order_tracking.html', order=order, statuses=statuses, current_step=current_step)

@app.route('/orders')
@login_required
def order_history():
    orders = Order.query.filter_by(buyer_id=session['user_id']).order_by(Order.created_at.desc()).all()
    return render_template('order_history.html', orders=orders)

@app.route('/order/<order_number>/receipt')
@login_required
def view_order_receipt(order_number):
    order = Order.query.filter_by(order_number=order_number).first_or_404()
    return render_template('receipt.html', order=order)

# ==========================================
# AUTHENTICATION ROUTES
# ==========================================

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email').strip()
        password = request.form.get('password')

        user = User.query.filter_by(email=email).first()
        if user and user.check_password(password):
            session['user_id'] = user.id
            session['user_name'] = user.name
            session['user_email'] = user.email
            session['user_role'] = user.role

            if user.role == 'seller' and user.store:
                session['store_id'] = user.store.id
                session['store_name'] = user.store.store_name

            flash(f'Welcome back, {user.name}!', 'success')
            next_url = request.args.get('next')
            if user.role == 'seller':
                return redirect(next_url or url_for('seller_dashboard'))
            elif user.role == 'admin':
                return redirect(next_url or url_for('admin_dashboard'))
            return redirect(next_url or url_for('index'))
        else:
            flash('Invalid email or password.', 'danger')

    return render_template('login.html')

@app.route('/signup', methods=['GET', 'POST'])
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        name = (request.form.get('name') or '').strip()
        email = (request.form.get('email') or '').strip()
        phone = (request.form.get('phone') or '').strip()
        password = request.form.get('password') or ''
        address = (request.form.get('address') or '').strip()
        pincode = (request.form.get('pincode') or '560001').strip()

        if not email or not password:
            flash('Email and password are required!', 'danger')
            return redirect(url_for('register'))

        if User.query.filter_by(email=email).first():
            flash('Email already registered! Please login instead.', 'warning')
            return redirect(url_for('login'))

        user = User(
            name=name or 'Customer',
            email=email,
            phone=phone or '0000000000',
            role='buyer',
            address=address,
            pincode=pincode
        )
        user.set_password(password)
        db.session.add(user)
        db.session.commit()

        flash('Account created successfully! Please sign in.', 'success')
        return redirect(url_for('login'))

    return render_template('register_buyer.html')

@app.route('/pharmacy-signup', methods=['GET', 'POST'])
@app.route('/register-pharmacy', methods=['GET', 'POST'])
def register_pharmacy():
    if request.method == 'POST':
        name = (request.form.get('name') or '').strip()
        email = (request.form.get('email') or '').strip()
        phone = (request.form.get('phone') or '').strip()
        password = request.form.get('password') or ''
        store_name = (request.form.get('store_name') or f"{name}'s Pharmacy").strip()
        license_number = (request.form.get('license_number') or f"DL-KA-2026-{uuid.uuid4().hex[:6].upper()}").strip()
        store_address = (request.form.get('store_address') or '').strip()
        store_pincode = (request.form.get('store_pincode') or '560001').strip()

        if not email or not password or not store_name:
            flash('Email, password, and pharmacy store name are required!', 'danger')
            return redirect(url_for('register_pharmacy'))

        if User.query.filter_by(email=email).first():
            flash('Email already registered! Please login instead.', 'warning')
            return redirect(url_for('login'))

        user = User(
            name=name or 'Pharmacist',
            email=email,
            phone=phone or '0000000000',
            role='seller',
            address=store_address,
            pincode=store_pincode
        )
        user.set_password(password)
        db.session.add(user)
        db.session.flush()

        store = Store(
            user_id=user.id,
            store_name=store_name,
            license_number=license_number,
            address=store_address,
            pincode=store_pincode,
            phone=phone,
            is_verified=False
        )
        db.session.add(store)
        db.session.commit()

        flash('Pharmacy registration submitted! Please sign in to access your store portal & cloud POS.', 'success')
        return redirect(url_for('login'))

    return render_template('register_pharmacy.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('You have been logged out.', 'info')
    return redirect(url_for('index'))

# ==========================================
# SELLER STORE & REAL-TIME POS ROUTES
# ==========================================

@app.route('/seller/dashboard')
@role_required('seller')
def seller_dashboard():
    store = Store.query.filter_by(user_id=session['user_id']).first_or_404()
    
    total_items = StoreInventory.query.filter_by(store_id=store.id).count()
    low_stock = StoreInventory.query.filter_by(store_id=store.id).filter(StoreInventory.stock_quantity <= 10).count()
    
    online_orders = Order.query.filter_by(store_id=store.id).order_by(Order.created_at.desc()).limit(5).all()
    pos_bills = POSBill.query.filter_by(store_id=store.id).order_by(POSBill.created_at.desc()).limit(5).all()

    total_online_sales = sum(o.net_amount for o in Order.query.filter_by(store_id=store.id, status='Delivered').all())
    total_pos_sales = sum(b.total_amount for b in POSBill.query.filter_by(store_id=store.id).all())

    return render_template(
        'seller/dashboard.html',
        store=store,
        total_items=total_items,
        low_stock=low_stock,
        online_orders=online_orders,
        pos_bills=pos_bills,
        total_online_sales=total_online_sales,
        total_pos_sales=total_pos_sales
    )

@app.route('/seller/inventory', methods=['GET', 'POST'])
@role_required('seller')
def seller_inventory():
    store = Store.query.filter_by(user_id=session['user_id']).first_or_404()

    if request.method == 'POST':
        master_med_id = request.form.get('master_medicine_id', type=int)
        batch_number = request.form.get('batch_number', 'BATCH-001')
        expiry_date = request.form.get('expiry_date', '2027-12')
        cost_price = request.form.get('cost_price', 0.0, type=float)
        selling_price = request.form.get('selling_price', type=float)
        stock_quantity = request.form.get('stock_quantity', type=int)
        shelf_location = request.form.get('shelf_location', 'Rack A1')

        # Check if already exists in store inventory
        existing = StoreInventory.query.filter_by(store_id=store.id, master_medicine_id=master_med_id).first()
        if existing:
            existing.batch_number = batch_number
            existing.expiry_date = expiry_date
            existing.cost_price = cost_price
            existing.selling_price = selling_price
            existing.stock_quantity = stock_quantity
            existing.shelf_location = shelf_location
            flash('Updated existing medicine inventory stock!', 'success')
        else:
            new_inv = StoreInventory(
                store_id=store.id,
                master_medicine_id=master_med_id,
                batch_number=batch_number,
                expiry_date=expiry_date,
                cost_price=cost_price,
                selling_price=selling_price,
                stock_quantity=stock_quantity,
                shelf_location=shelf_location
            )
            db.session.add(new_inv)
            flash('Added new medicine to store inventory!', 'success')

        db.session.commit()
        return redirect(url_for('seller_inventory'))

    inventory_list = StoreInventory.query.filter_by(store_id=store.id).all()
    master_medicines = MasterMedicine.query.order_by(MasterMedicine.name.asc()).all()

    return render_template(
        'seller/inventory.html',
        store=store,
        inventory_list=inventory_list,
        master_medicines=master_medicines
    )

@app.route('/seller/import-csv', methods=['GET', 'POST'])
@role_required('seller')
def seller_import_csv():
    store = Store.query.filter_by(user_id=session['user_id']).first_or_404()

    if request.method == 'POST':
        if 'csv_file' not in request.files or not request.files['csv_file'].filename:
            flash('Please upload a valid CSV file.', 'danger')
            return redirect(url_for('seller_import_csv'))

        file = request.files['csv_file']
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        imported_count = 0
        skipped_count = 0

        with open(filepath, mode='r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for row in reader:
                med_name = row.get('Medicine Name', '').strip()
                if not med_name:
                    continue

                # Match medicine against Master DB (case-insensitive)
                master_med = MasterMedicine.query.filter(MasterMedicine.name.ilike(med_name)).first()
                if not master_med:
                    # Match by generic salt
                    master_med = MasterMedicine.query.filter(MasterMedicine.generic_name.ilike(f'%{med_name}%')).first()

                if not master_med:
                    # Create custom master record if not found
                    master_med = MasterMedicine(
                        name=med_name,
                        generic_name=med_name,
                        manufacturer="Custom Import",
                        category="General Health",
                        dosage_form="Tablet",
                        default_mrp=float(row.get('Selling Price', 100.0)),
                        is_prescription_required=False
                    )
                    db.session.add(master_med)
                    db.session.flush()

                batch_no = row.get('Batch Number', 'BATCH-IMP')
                expiry = row.get('Expiry Date', '2027-12')
                cost_p = float(row.get('Cost Price', 0.0))
                sell_p = float(row.get('Selling Price', master_med.default_mrp))
                stock_q = int(row.get('Stock Quantity', 10))
                shelf = row.get('Shelf Location', 'Rack 1')

                inv = StoreInventory.query.filter_by(store_id=store.id, master_medicine_id=master_med.id).first()
                if inv:
                    inv.stock_quantity += stock_q
                    inv.selling_price = sell_p
                    inv.batch_number = batch_no
                    inv.expiry_date = expiry
                else:
                    inv = StoreInventory(
                        store_id=store.id,
                        master_medicine_id=master_med.id,
                        batch_number=batch_no,
                        expiry_date=expiry,
                        cost_price=cost_p,
                        selling_price=sell_p,
                        stock_quantity=stock_q,
                        shelf_location=shelf
                    )
                    db.session.add(inv)

                imported_count += 1

        db.session.commit()
        flash(f'Successfully imported {imported_count} medicine records into your real-time inventory!', 'success')
        return redirect(url_for('seller_inventory'))

    return render_template('seller/import_csv.html', store=store)

@app.route('/seller/pos', methods=['GET', 'POST'])
@role_required('seller')
def seller_pos():
    store = Store.query.filter_by(user_id=session['user_id']).first_or_404()

    if request.method == 'POST':
        # Generate POS Bill & Deduct Stock in Real Time
        customer_name = request.form.get('customer_name', 'Walk-in Customer')
        customer_phone = request.form.get('customer_phone', '')
        payment_mode = request.form.get('payment_mode', 'Cash')

        inventory_ids = request.form.getlist('inventory_id[]', type=int)
        quantities = request.form.getlist('quantity[]', type=int)
        unit_prices = request.form.getlist('unit_price[]', type=float)

        if not inventory_ids:
            flash('Cannot generate empty bill!', 'danger')
            return redirect(url_for('seller_pos'))

        total_amount = 0.0
        bill_num = f"POS-{uuid.uuid4().hex[:8].upper()}"

        pos_bill = POSBill(
            bill_number=bill_num,
            store_id=store.id,
            customer_name=customer_name,
            customer_phone=customer_phone,
            total_amount=0.0,
            payment_mode=payment_mode
        )
        db.session.add(pos_bill)
        db.session.flush()

        for inv_id, qty, price in zip(inventory_ids, quantities, unit_prices):
            inv = db.session.get(StoreInventory, inv_id)
            if inv:
                # Real-Time Inventory Stock Deduction!
                inv.stock_quantity = max(0, inv.stock_quantity - qty)
                med_name = inv.master_medicine.name
            else:
                med_name = "Medicine Item"

            subtotal = qty * price
            total_amount += subtotal

            item = POSBillItem(
                # pyright: ignore [reportUnexpectedKeyword]
                pos_bill_id=pos_bill.id,
                inventory_id=inv_id,
                medicine_name=med_name,
                unit_price=price,
                quantity=qty,
                subtotal=subtotal
            )
            db.session.add(item)

        pos_bill.total_amount = total_amount
        db.session.commit()

        flash(f'Invoice {bill_num} generated! Stock deducted in real-time.', 'success')
        return redirect(url_for('seller_pos_bill_view', bill_number=bill_num))

    inventory_items = StoreInventory.query.filter_by(store_id=store.id).all()
    return render_template('seller/pos.html', store=store, inventory_items=inventory_items)

@app.route('/seller/pos/bill/<bill_number>')
@role_required('seller')
def seller_pos_bill_view(bill_number):
    bill = POSBill.query.filter_by(bill_number=bill_number).first_or_404()
    return render_template('seller/pos_bill_receipt.html', bill=bill)

@app.route('/seller/order/update-status', methods=['POST'])
@role_required('seller')
def update_order_status():
    order_id = request.form.get('order_id', type=int)
    new_status = request.form.get('status')

    order = Order.query.get_or_404(order_id)
    order.status = new_status
    db.session.commit()

    flash(f'Order {order.order_number} status updated to "{new_status}"', 'info')
    return redirect(url_for('seller_dashboard'))

# ==========================================
# ADMIN VERIFICATION & CATALOG ROUTES
# ==========================================

@app.route('/admin/dashboard')
@role_required('admin')
def admin_dashboard():
    pending_stores = Store.query.filter_by(is_verified=False).all()
    verified_stores = Store.query.filter_by(is_verified=True).all()
    total_master_meds = MasterMedicine.query.count()
    total_orders = Order.query.count()

    return render_template(
        'admin/dashboard.html',
        pending_stores=pending_stores,
        verified_stores=verified_stores,
        total_master_meds=total_master_meds,
        total_orders=total_orders
    )

@app.route('/admin/verify-store/<int:store_id>', methods=['POST'])
@role_required('admin')
def verify_store(store_id):
    store = Store.query.get_or_404(store_id)
    store.is_verified = True
    db.session.commit()

    flash(f'Pharmacy "{store.store_name}" is now VERIFIED!', 'success')
    return redirect(url_for('admin_dashboard'))

@app.route('/admin/master-catalog', methods=['GET', 'POST'])
@role_required('admin')
def admin_master_catalog():
    if request.method == 'POST':
        name = request.form.get('name').strip()
        generic_name = request.form.get('generic_name').strip()
        manufacturer = request.form.get('manufacturer').strip()
        category = request.form.get('category').strip()
        dosage_form = request.form.get('dosage_form').strip()
        description = request.form.get('description').strip()
        default_mrp = request.form.get('default_mrp', type=float)
        is_rx = True if request.form.get('is_prescription_required') else False

        med = MasterMedicine(
            name=name,
            generic_name=generic_name,
            manufacturer=manufacturer,
            category=category,
            dosage_form=dosage_form,
            description=description,
            default_mrp=default_mrp,
            is_prescription_required=is_rx
        )
        db.session.add(med)
        db.session.commit()

        flash(f'Added {name} to Master Database!', 'success')
        return redirect(url_for('admin_master_catalog'))

    medicines = MasterMedicine.query.order_by(MasterMedicine.id.desc()).all()
    return render_template('admin/master_catalog.html', medicines=medicines)

# Run initialization block
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
