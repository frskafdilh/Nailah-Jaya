INSERT INTO packages (code, name, duration_days, price, description) VALUES
  ('A', 'Paket A', 3,  450000,  '3 hari, 1 jam per hari'),
  ('B', 'Paket B', 5,  650000,  '5 hari, 1 jam per hari'),
  ('C', 'Paket C', 6,  700000,  '6 hari, 1 jam per hari'),
  ('D', 'Paket D', 7,  800000,  '7 hari, 1 jam per hari'),
  ('E', 'Paket E', 9,  900000,  '9 hari, 1 jam per hari'),
  ('F', 'Paket F', 11, 1100000, '11 hari, 1 jam per hari'),
  ('G', 'Paket G', 15, 1450000, '15 hari, 1 jam per hari'),
  ('H', 'Paket H', 20, 1900000, '20 hari, 1 jam per hari'),
  ('P', 'Layanan Privat', 1, 150000, 'Kursus privat, per 1 jam')
ON CONFLICT (code) DO NOTHING;

INSERT INTO branches (name, address, maps_url, phone, is_main) VALUES
  ('Martubung (Pusat)',
   'MMPR+G39, Jl. Pancing I, Besar, Kec. Medan Labuhan, Kota Medan, Sumatera Utara 20252',
   'https://maps.app.goo.gl/1e9C7Si6qoPBhmHZ9', '0815-3399-639', TRUE),
  ('Tanah Enam Ratus',
   'Jl. Tanah Enam Ratus, depan JNE, Medan, Sumatera Utara',
   NULL, '0815-3399-639', FALSE),
  ('Marelan Pasar 3',
   'Jl. Marelan Raya Ps. III No.170 A, Rengas Pulau, Kec. Medan Marelan, Kota Medan, Sumatera Utara 20255',
   'https://maps.app.goo.gl/sCSjnpKnsmuf44bv8', '0815-3399-639', FALSE)
ON CONFLICT (name) DO NOTHING;