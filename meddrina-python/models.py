from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    phone = db.Column(db.String(15), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='buyer') # 'buyer', 'seller', 'admin'
    address = db.Column(db.Text, nullable=True)
    pincode = db.Column(db.String(10), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    store = db.relationship('Store', backref='owner', uselist=False, lazy=True)
    orders = db.relationship('Order', backref='buyer', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
        
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Store(db.Model):
    __tablename__ = 'stores'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    store_name = db.Column(db.String(150), nullable=False)
    license_number = db.Column(db.String(50), nullable=False, unique=True)
    address = db.Column(db.Text, nullable=False)
    city = db.Column(db.String(50), nullable=False, default='Bengaluru')
    pincode = db.Column(db.String(10), nullable=False)
    phone = db.Column(db.String(15), nullable=False)
    is_verified = db.Column(db.Boolean, default=False)
    rating = db.Column(db.Float, default=4.8)
    banner_url = db.Column(db.String(255), default='/static/images/store_default.jpg')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    inventory = db.relationship('StoreInventory', backref='store', lazy=True, cascade='all, delete-orphan')
    orders = db.relationship('Order', backref='store', lazy=True)
    pos_bills = db.relationship('POSBill', backref='store', lazy=True)


class MasterMedicine(db.Model):
    __tablename__ = 'master_medicines'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False, index=True)
    generic_name = db.Column(db.String(150), nullable=False, index=True) # Salt composition e.g. Paracetamol 650mg
    manufacturer = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False) # e.g. Pain Relief, Antibiotics, Diabetes, Fever, Skin Care
    dosage_form = db.Column(db.String(50), nullable=False) # Tablet, Syrup, Capsule, Ointment, Injection
    description = db.Column(db.Text, nullable=True)
    is_prescription_required = db.Column(db.Boolean, default=False)
    default_mrp = db.Column(db.Float, nullable=False)
    image_icon = db.Column(db.String(100), default='💊') # Icon emoji or symbol
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    inventory_items = db.relationship('StoreInventory', backref='master_medicine', lazy=True)


class StoreInventory(db.Model):
    __tablename__ = 'store_inventories'
    
    id = db.Column(db.Integer, primary_key=True)
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=False)
    master_medicine_id = db.Column(db.Integer, db.ForeignKey('master_medicines.id'), nullable=False)
    batch_number = db.Column(db.String(50), default='BATCH-001')
    expiry_date = db.Column(db.String(20), default='2027-12')
    cost_price = db.Column(db.Float, nullable=False, default=0.0)
    selling_price = db.Column(db.Float, nullable=False)
    stock_quantity = db.Column(db.Integer, nullable=False, default=0)
    shelf_location = db.Column(db.String(50), default='Rack A1')
    is_active = db.Column(db.Boolean, default=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(30), unique=True, nullable=False)
    buyer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    delivery_fee = db.Column(db.Float, default=15.0)
    net_amount = db.Column(db.Float, nullable=False)
    delivery_address = db.Column(db.Text, nullable=False)
    pincode = db.Column(db.String(10), nullable=False)
    prescription_file = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(30), default='Placed') # Placed, Accepted, Packing, Out for Delivery, Delivered, Cancelled
    payment_mode = db.Column(db.String(30), default='COD') # COD, Online, UPI
    payment_status = db.Column(db.String(20), default='Pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')


class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    inventory_id = db.Column(db.Integer, db.ForeignKey('store_inventories.id'), nullable=False)
    medicine_name = db.Column(db.String(150), nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    subtotal = db.Column(db.Float, nullable=False)


class POSBill(db.Model):
    __tablename__ = 'pos_bills'
    
    id = db.Column(db.Integer, primary_key=True)
    bill_number = db.Column(db.String(30), unique=True, nullable=False)
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=False)
    customer_name = db.Column(db.String(100), default='Walk-in Customer')
    customer_phone = db.Column(db.String(15), nullable=True)
    total_amount = db.Column(db.Float, nullable=False)
    payment_mode = db.Column(db.String(30), default='Cash') # Cash, Card, UPI
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    items = db.relationship('POSBillItem', backref='pos_bill', lazy=True, cascade='all, delete-orphan')


class POSBillItem(db.Model):
    __tablename__ = 'pos_bill_items'
    
    id = db.Column(db.Integer, primary_key=True)
    pos_bill_id = db.Column(db.Integer, db.ForeignKey('pos_bills.id'), nullable=False)
    inventory_id = db.Column(db.Integer, db.ForeignKey('store_inventories.id'), nullable=False)
    medicine_name = db.Column(db.String(150), nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    subtotal = db.Column(db.Float, nullable=False)
