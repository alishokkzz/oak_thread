-- Oak & Thread | PostgreSQL
-- Run ONCE after schema.sql in a new database.
-- IDs are generated automatically. Do not run this at server startup.

INSERT INTO products (name, category, price, image, description)
VALUES
    (
        'Everyday Cotton Tee', 'women', 28,
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
        '100% organic cotton. Relaxed fit, crew neck, available in 6 colours.'
    ),
    (
        'Relaxed Linen Shirt', 'women', 54,
        'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=600&q=80',
        'Breathable washed linen. Oversized silhouette, chest pocket, dropped shoulders.'
    ),
    (
        'The Classic Trench', 'outerwear', 118,
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80',
        'Double-breasted cotton gabardine. Belt, storm flap, lined.'
    ),
    (
        'Straight-Leg Denim', 'men', 72,
        'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80',
        'Heavyweight 12 oz denim. Straight fit, mid-rise, five-pocket.'
    ),
    (
        'Wool Blend Coat', 'outerwear', 160,
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80',
        '70% wool, 30% polyamide. Single-breasted, notch lapel, two side pockets.'
    ),
    (
        'Canvas Tote Bag', 'accessories', 35,
        'https://images.unsplash.com/photo-1544816565-aa8c1166648f?w=600&q=80',
        'Heavy-duty 16 oz canvas. Interior zip pocket, 65 cm shoulder straps.'
    ),
    (
        'Merino Crewneck', 'men', 88,
        'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&q=80',
        'Extra-fine 17.5 micron merino. Classic fit, ribbed cuffs and hem.'
    ),
    (
        'Wide-Leg Trousers', 'women', 76,
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80',
        'Cotton-linen blend. High waist, wide leg, side seam pockets.'
    ),
    (
        'Leather Card Wallet', 'accessories', 42,
        'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80',
        'Full-grain vegetable-tanned leather. 4 card slots, slim profile.'
    ),
    (
        'Quilted Puffer Jacket', 'outerwear', 135,
        'https://images.unsplash.com/photo-1548883354-94bcfe321cbb?w=600&q=80',
        'Recycled fill, water-resistant shell. Stand collar, two zip pockets.'
    );
