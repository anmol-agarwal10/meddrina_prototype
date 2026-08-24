from models import db, User, Store, MasterMedicine, StoreInventory, Order, OrderItem, POSBill, POSBillItem

def seed_database():
    db.drop_all()
    db.create_all()

    # 1. Create Default Users
    # Admin
    admin_user = User(
        name="MedExpress System Admin",
        email="admin@medexpress.com",
        phone="9900000000",
        role="admin"
    )
    admin_user.set_password("admin123")
    db.session.add(admin_user)

    # Demo Seller 1 (Apollo Pharmacy - Mg Road)
    seller_user_1 = User(
        name="Rajesh Sharma (Apollo)",
        email="apollo@medexpress.com",
        phone="9876543210",
        role="seller"
    )
    seller_user_1.set_password("seller123")
    db.session.add(seller_user_1)

    # Demo Seller 2 (MedPlus Chemist - Indiranagar)
    seller_user_2 = User(
        name="Anita Varma (MedPlus)",
        email="medplus@medexpress.com",
        phone="9876543211",
        role="seller"
    )
    seller_user_2.set_password("seller123")
    db.session.add(seller_user_2)

    # Demo Seller 3 (Wellness Chemist - Pending Verification)
    seller_user_3 = User(
        name="Vikram Rao (Wellness)",
        email="wellness@medexpress.com",
        phone="9876543212",
        role="seller"
    )
    seller_user_3.set_password("seller123")
    db.session.add(seller_user_3)

    # Demo Buyer
    buyer_user = User(
        name="Rahul Kumar",
        email="buyer@gmail.com",
        phone="9123456789",
        role="buyer",
        address="Flat 402, Sunshine Apartments, MG Road, Bengaluru",
        pincode="560001"
    )
    buyer_user.set_password("buyer123")
    db.session.add(buyer_user)

    db.session.commit()

    # 2. Create Stores
    store_1 = Store(
        user_id=seller_user_1.id,
        store_name="Apollo Pharmacy - MG Road",
        license_number="DL-KA-2024-00123",
        address="12 MG Road, Near Metro Station, Bengaluru",
        pincode="560001",
        phone="080-22345678",
        is_verified=True,
        rating=4.9
    )
    db.session.add(store_1)

    store_2 = Store(
        user_id=seller_user_2.id,
        store_name="MedPlus Chemists - Indiranagar",
        license_number="DL-KA-2024-00456",
        address="84 10th Main, 100ft Road, Indiranagar, Bengaluru",
        pincode="560001",
        phone="080-22987654",
        is_verified=True,
        rating=4.8
    )
    db.session.add(store_2)

    store_3 = Store(
        user_id=seller_user_3.id,
        store_name="Wellness Pharmacy - Whitefield (New)",
        license_number="DL-KA-2024-00789",
        address="Shop 4, Main Market, Whitefield, Bengaluru",
        pincode="560066",
        phone="080-22112233",
        is_verified=False, # Needs admin approval
        rating=4.5
    )
    db.session.add(store_3)

    db.session.commit()

    # 3. Master Medicine Database (25 Realistic Medicines)
    medicines = [
        # Fever & Pain Relief
        MasterMedicine(
            name="Dolo 650 Tablet",
            generic_name="Paracetamol 650mg",
            manufacturer="Micro Labs Ltd",
            category="Fever & Pain Relief",
            dosage_form="Tablet",
            description="Effective for fast relief from high fever, mild to moderate body pain, headache, and toothache.",
            is_prescription_required=False,
            default_mrp=30.0,
            image_icon="💊"
        ),
        MasterMedicine(
            name="Crocin Advance 500mg",
            generic_name="Paracetamol 500mg",
            manufacturer="GlaxoSmithKline",
            category="Fever & Pain Relief",
            dosage_form="Tablet",
            description="Fast-acting paracetamol formula for quick relief from headache and fever symptoms.",
            is_prescription_required=False,
            default_mrp=25.0,
            image_icon="💊"
        ),
        MasterMedicine(
            name="Combiflam Tablet",
            generic_name="Ibuprofen 400mg + Paracetamol 325mg",
            manufacturer="Sanofi India Ltd",
            category="Fever & Pain Relief",
            dosage_form="Tablet",
            description="Dual action anti-inflammatory and analgesic tablet for muscular pain, joint ache, and toothache.",
            is_prescription_required=False,
            default_mrp=45.0,
            image_icon="🔴"
        ),
        MasterMedicine(
            name="Volini Spray 100g",
            generic_name="Diclofenac Diethylamine + Methyl Salicylate",
            manufacturer="Sun Pharma",
            category="Fever & Pain Relief",
            dosage_form="Spray",
            description="Instant pain relief spray for lower back ache, joint pain, neck pain, and muscle sprains.",
            is_prescription_required=False,
            default_mrp=249.0,
            image_icon="🧴"
        ),

        # Antibiotics & Infections (Prescription Required)
        MasterMedicine(
            name="Amoxyclav 625 Tablet",
            generic_name="Amoxicillin 500mg + Clavulanic Acid 125mg",
            manufacturer="Abbott Healthcare",
            category="Antibiotics",
            dosage_form="Tablet",
            description="Broad-spectrum penicillin antibiotic used for bacterial infections of respiratory tract, lungs, ears, and throat.",
            is_prescription_required=True,
            default_mrp=210.0,
            image_icon="💊"
        ),
        MasterMedicine(
            name="Azithral 500 Tablet",
            generic_name="Azithromycin 500mg",
            manufacturer="Alembic Pharmaceuticals",
            category="Antibiotics",
            dosage_form="Tablet",
            description="Used to treat bacterial infections of throat, tonsils, lungs, and skin.",
            is_prescription_required=True,
            default_mrp=130.0,
            image_icon="💊"
        ),

        # Cough, Cold & Allergy
        MasterMedicine(
            name="Benadryl Cough Syrup 100ml",
            generic_name="Diphenhydramine + Ammonium Chloride",
            manufacturer="Johnson & Johnson",
            category="Cold & Allergy",
            dosage_form="Syrup",
            description="Provides effective relief from dry cough, throat irritation, and chest congestion.",
            is_prescription_required=False,
            default_mrp=140.0,
            image_icon="🧪"
        ),
        MasterMedicine(
            name="Allegra 120mg Tablet",
            generic_name="Fexofenadine Hydrochloride 120mg",
            manufacturer="Sanofi India Ltd",
            category="Cold & Allergy",
            dosage_form="Tablet",
            description="Non-drowsy antihistamine for seasonal allergy, sneezing, runny nose, and allergic skin hives.",
            is_prescription_required=False,
            default_mrp=195.0,
            image_icon="💊"
        ),
        MasterMedicine(
            name="Cetriz 10mg Tablet",
            generic_name="Cetirizine Hydrochloride 10mg",
            manufacturer="Cipla Ltd",
            category="Cold & Allergy",
            dosage_form="Tablet",
            description="Relieves runny nose, watery eyes, sneezing, and skin allergies.",
            is_prescription_required=False,
            default_mrp=22.0,
            image_icon="⚪"
        ),

        # Digestion & Stomach Care
        MasterMedicine(
            name="Pantocid 40mg Tablet",
            generic_name="Pantoprazole Sodium 40mg",
            manufacturer="Sun Pharma",
            category="Digestion & Stomach",
            dosage_form="Tablet",
            description="Reduces excess stomach acid production; treats GERD, acidity, and heartburn.",
            is_prescription_required=True,
            default_mrp=155.0,
            image_icon="💊"
        ),
        MasterMedicine(
            name="Digene Antacid Gel 200ml (Mint)",
            generic_name="Magnesium Hydroxide + Aluminium Hydroxide + Simethicone",
            manufacturer="Abbott Healthcare",
            category="Digestion & Stomach",
            dosage_form="Syrup",
            description="Quick relief from acidity, heartburn, bloating, and stomach gas.",
            is_prescription_required=False,
            default_mrp=160.0,
            image_icon="🧴"
        ),
        MasterMedicine(
            name="Eno Regular Sachet 5g",
            generic_name="Sweekar Sodium Bicarbonate + Citric Acid",
            manufacturer="GSK Consumer Healthcare",
            category="Digestion & Stomach",
            dosage_form="Powder",
            description="Instant relief from acidity in 6 seconds.",
            is_prescription_required=False,
            default_mrp=10.0,
            image_icon="✨"
        ),

        # Diabetes & Heart Care
        MasterMedicine(
            name="Glycomet SR 500mg",
            generic_name="Metformin Hydrochloride 500mg SR",
            manufacturer="USV Pvt Ltd",
            category="Diabetes & Heart Care",
            dosage_form="Tablet",
            description="First-line oral blood sugar-lowering medication for Type-2 Diabetes.",
            is_prescription_required=True,
            default_mrp=48.0,
            image_icon="💊"
        ),
        MasterMedicine(
            name="Telma 40 Tablet",
            generic_name="Telmisartan 40mg",
            manufacturer="Glenmark Pharmaceuticals",
            category="Diabetes & Heart Care",
            dosage_form="Tablet",
            description="Antihypertensive medication used to manage high blood pressure and prevent stroke.",
            is_prescription_required=True,
            default_mrp=110.0,
            image_icon="💊"
        ),

        # Vitamins, Supplements & Immunity
        MasterMedicine(
            name="Becosules Z Capsules",
            generic_name="Vitamin B-Complex + Vitamin C + Zinc",
            manufacturer="Pfizer Ltd",
            category="Vitamins & Supplements",
            dosage_form="Capsule",
            description="Essential multi-vitamin supplement for energy boost, immunity, and mouth ulcers.",
            is_prescription_required=False,
            default_mrp=55.0,
            image_icon="🟡"
        ),
        MasterMedicine(
            name="Shelcal 500 Tablet",
            generic_name="Elemental Calcium 500mg + Vitamin D3 250 IU",
            manufacturer="Torrent Pharmaceuticals",
            category="Vitamins & Supplements",
            dosage_form="Tablet",
            description="Helps maintain strong bones, joint health, and calcium levels in adults.",
            is_prescription_required=False,
            default_mrp=132.0,
            image_icon="🦴"
        ),
        MasterMedicine(
            name="Evion 400 Capsule",
            generic_name="Vitamin E 400mg",
            manufacturer="Procter & Gamble",
            category="Vitamins & Supplements",
            dosage_form="Capsule",
            description="Potent antioxidant capsule for skin nourishment, hair growth, and cell protection.",
            is_prescription_required=False,
            default_mrp=38.0,
            image_icon="🟢"
        ),
        MasterMedicine(
            name="Revital H Daily Health Supplement",
            generic_name="Ginseng + Vitamins + Minerals",
            manufacturer="Sun Pharma",
            category="Vitamins & Supplements",
            dosage_form="Capsule",
            description="Daily health capsule for stamina, mental alertness, and physical endurance.",
            is_prescription_required=False,
            default_mrp=330.0,
            image_icon="⚡"
        ),

        # First Aid & Personal Care
        MasterMedicine(
            name="Betadine Ointment 20g",
            generic_name="Povidone-Iodine 5%",
            manufacturer="Win-Medicare",
            category="First Aid & Skin Care",
            dosage_form="Ointment",
            description="Topical antiseptic ointment for minor cuts, wounds, burns, and skin infections.",
            is_prescription_required=False,
            default_mrp=72.0,
            image_icon="🩹"
        ),
        MasterMedicine(
            name="Band-Aid Washproof Strips (10 Pack)",
            generic_name="Adhesive Bandage",
            manufacturer="Johnson & Johnson",
            category="First Aid & Skin Care",
            dosage_form="Strip",
            description="Waterproof protective dressing for minor cuts and scratches.",
            is_prescription_required=False,
            default_mrp=25.0,
            image_icon="🩹"
        ),
        MasterMedicine(
            name="Dettol Antiseptic Liquid 250ml",
            generic_name="Chloroxylenol",
            manufacturer="Reckitt Benckiser",
            category="First Aid & Skin Care",
            dosage_form="Liquid",
            description="First aid antiseptic liquid for wound cleansing and personal hygiene.",
            is_prescription_required=False,
            default_mrp=145.0,
            image_icon="🧴"
        ),
        MasterMedicine(
            name="Moov Pain Relief Ointment 50g",
            generic_name="Turpentine Oil + Nilgiri Oil + Wintergreen Oil",
            manufacturer="Reckitt Benckiser",
            category="Fever & Pain Relief",
            dosage_form="Ointment",
            description="Ayurvedic fast pain relief ointment for backache, joint pains, and muscle stiffness.",
            is_prescription_required=False,
            default_mrp=175.0,
            image_icon="🧴"
        )
    ]

    db.session.add_all(medicines)
    db.session.commit()

    # 4. Seed Inventory for Apollo Pharmacy (Store 1) & MedPlus (Store 2)
    master_meds = MasterMedicine.query.all()
    
    # Store 1 Inventory (Apollo Pharmacy)
    for idx, med in enumerate(master_meds):
        # Discounted price (5-10% off default MRP)
        selling_p = round(med.default_mrp * 0.92, 2)
        stock_qty = 50 + (idx * 5)
        
        inv1 = StoreInventory(
            store_id=store_1.id,
            master_medicine_id=med.id,
            batch_number=f"AP-2024-{100+idx}",
            expiry_date="2027-10",
            cost_price=round(med.default_mrp * 0.7, 2),
            selling_price=selling_p,
            stock_quantity=stock_qty,
            shelf_location=f"Rack-{chr(65 + (idx % 5))}{(idx % 4) + 1}",
            is_active=True
        )
        db.session.add(inv1)

    # Store 2 Inventory (MedPlus - slightly different stock/prices)
    for idx, med in enumerate(master_meds[::2]): # Every second med
        selling_p = round(med.default_mrp * 0.90, 2)
        stock_qty = 30 + (idx * 8)
        
        inv2 = StoreInventory(
            store_id=store_2.id,
            master_medicine_id=med.id,
            batch_number=f"MP-2024-{200+idx}",
            expiry_date="2026-11",
            cost_price=round(med.default_mrp * 0.68, 2),
            selling_price=selling_p,
            stock_quantity=stock_qty,
            shelf_location=f"Bay-{idx+1}",
            is_active=True
        )
        db.session.add(inv2)

    db.session.commit()
    print("Database successfully seeded with Master Catalog, Stores, Inventory & Accounts!")

if __name__ == '__main__':
    from app import app
    with app.app_context():
        seed_database()
