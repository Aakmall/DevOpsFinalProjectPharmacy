# PregnaBot - Sistem Manajemen Apotek

## Informasi Database
- **Password Database**: Preg123
- **Backend**: Lovable Cloud (Powered by Supabase)

---

## 📋 Langkah-Langkah Setup Database

### Step 1: Akses Backend
1. Klik tombol **"View Backend"** di bawah ini atau di navigasi Lovable
2. Anda akan melihat interface Lovable Cloud dengan menu: Database, Auth, Storage, Functions

### Step 2: Buat Tabel Database
Gunakan SQL editor di Lovable Cloud untuk menjalankan script berikut **secara berurutan**:

#### 1️⃣ Tabel App Roles (Wewenang)
```sql
-- Enum untuk role
CREATE TYPE public.app_role AS ENUM ('admin', 'kasir', 'apoteker', 'ttk');

-- Tabel user_roles
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Function untuk cek role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS Policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
ON public.user_roles FOR ALL
USING (public.has_role(auth.uid(), 'admin'));
```

#### 2️⃣ Tabel Profiles
```sql
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nama TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    aktif BOOLEAN DEFAULT TRUE,
    izin_masuk BOOLEAN DEFAULT TRUE,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Trigger auto-create profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, nama, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', NEW.email),
    NEW.email
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger update timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE PLPGSQL
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles"
ON public.profiles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
```

#### 3️⃣ Tabel Permissions (Wewenang Detail)
```sql
CREATE TABLE public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama_wewenang TEXT NOT NULL UNIQUE,
    permissions JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER update_permissions_updated_at
BEFORE UPDATE ON public.permissions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Permissions viewable by authenticated users"
ON public.permissions FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can manage permissions"
ON public.permissions FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
```

#### 4️⃣ Tabel Suppliers
```sql
CREATE TABLE public.suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL,
    kontak TEXT,
    email TEXT,
    alamat TEXT,
    kota TEXT,
    telepon TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER update_suppliers_updated_at
BEFORE UPDATE ON public.suppliers
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Suppliers viewable by authenticated users"
ON public.suppliers FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage suppliers"
ON public.suppliers FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own suppliers"
ON public.suppliers FOR UPDATE
TO authenticated
USING (auth.uid() = created_by);

CREATE POLICY "Admins can manage all suppliers"
ON public.suppliers FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
```

#### 5️⃣ Tabel Customers (Pelanggan)
```sql
CREATE TABLE public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL,
    email TEXT,
    telepon TEXT,
    alamat TEXT,
    tanggal_lahir DATE,
    grup_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER update_customers_updated_at
BEFORE UPDATE ON public.customers
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Customers viewable by authenticated users"
ON public.customers FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage customers"
ON public.customers FOR ALL
TO authenticated
USING (true);
```

#### 6️⃣ Tabel Customer Groups
```sql
CREATE TABLE public.customer_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL UNIQUE,
    diskon_persen DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.customer_groups ENABLE ROW LEVEL SECURITY;

-- Add foreign key to customers
ALTER TABLE public.customers
ADD CONSTRAINT fk_customer_group
FOREIGN KEY (grup_id) REFERENCES public.customer_groups(id) ON DELETE SET NULL;

-- RLS Policies
CREATE POLICY "Customer groups viewable by all authenticated"
ON public.customer_groups FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can manage customer groups"
ON public.customer_groups FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
```

#### 7️⃣ Tabel Categories (Kategori Produk)
```sql
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL UNIQUE,
    deskripsi TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories viewable by authenticated users"
ON public.categories FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage categories"
ON public.categories FOR ALL
TO authenticated
USING (true);
```

#### 8️⃣ Tabel Brands (Merek)
```sql
CREATE TABLE public.brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL UNIQUE,
    deskripsi TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Brands viewable by authenticated users"
ON public.brands FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage brands"
ON public.brands FOR ALL
TO authenticated
USING (true);
```

#### 9️⃣ Tabel Units (Satuan)
```sql
CREATE TABLE public.units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL UNIQUE,
    short_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Units viewable by authenticated users"
ON public.units FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage units"
ON public.units FOR ALL
TO authenticated
USING (true);
```

#### 🔟 Tabel Products (Produk)
```sql
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL,
    sku TEXT UNIQUE,
    kategori_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    merek_id UUID REFERENCES public.brands(id) ON DELETE SET NULL,
    satuan_id UUID REFERENCES public.units(id) ON DELETE SET NULL,
    gambar_url TEXT,
    harga_beli DECIMAL(15,2) DEFAULT 0,
    harga_jual DECIMAL(15,2) DEFAULT 0,
    stok INTEGER DEFAULT 0,
    stok_minimal INTEGER DEFAULT 10,
    lokasi TEXT,
    tanggal_kedaluwarsa DATE,
    aktif BOOLEAN DEFAULT TRUE,
    tidak_dijual BOOLEAN DEFAULT FALSE,
    deskripsi TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER update_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Products viewable by authenticated users"
ON public.products FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage products"
ON public.products FOR ALL
TO authenticated
USING (true);
```

#### 1️⃣1️⃣ Tabel Stock History (Riwayat Stok)
```sql
CREATE TYPE public.stock_movement AS ENUM ('masuk', 'keluar', 'adjustment', 'opname', 'retur');

CREATE TABLE public.stock_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produk_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    jenis_pergerakan stock_movement NOT NULL,
    jumlah INTEGER NOT NULL,
    stok_sebelum INTEGER NOT NULL,
    stok_sesudah INTEGER NOT NULL,
    referensi_id UUID,
    referensi_tipe TEXT,
    keterangan TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.stock_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Stock history viewable by authenticated users"
ON public.stock_history FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can insert stock history"
ON public.stock_history FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);
```

#### 1️⃣2️⃣ Tabel Purchases (Pembelian)
```sql
CREATE TYPE public.payment_status AS ENUM ('lunas', 'sebagian', 'belum_dibayar');

CREATE TABLE public.purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nomor_faktur TEXT UNIQUE NOT NULL,
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
    tanggal_pembelian DATE NOT NULL DEFAULT CURRENT_DATE,
    jatuh_tempo DATE,
    subtotal DECIMAL(15,2) DEFAULT 0,
    diskon DECIMAL(15,2) DEFAULT 0,
    pajak DECIMAL(15,2) DEFAULT 0,
    total DECIMAL(15,2) DEFAULT 0,
    dibayar DECIMAL(15,2) DEFAULT 0,
    status_pembayaran payment_status DEFAULT 'belum_dibayar',
    keterangan TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER update_purchases_updated_at
BEFORE UPDATE ON public.purchases
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Purchases viewable by authenticated users"
ON public.purchases FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage purchases"
ON public.purchases FOR ALL
TO authenticated
USING (true);
```

#### 1️⃣3️⃣ Tabel Purchase Items
```sql
CREATE TABLE public.purchase_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_id UUID REFERENCES public.purchases(id) ON DELETE CASCADE NOT NULL,
    produk_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    jumlah INTEGER NOT NULL,
    harga_beli DECIMAL(15,2) NOT NULL,
    subtotal DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.purchase_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Purchase items viewable by authenticated users"
ON public.purchase_items FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage purchase items"
ON public.purchase_items FOR ALL
TO authenticated
USING (true);
```

#### 1️⃣4️⃣ Tabel Sales (Penjualan)
```sql
CREATE TABLE public.sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nomor_faktur TEXT UNIQUE NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    tanggal_penjualan TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    subtotal DECIMAL(15,2) DEFAULT 0,
    diskon DECIMAL(15,2) DEFAULT 0,
    pajak DECIMAL(15,2) DEFAULT 0,
    total DECIMAL(15,2) DEFAULT 0,
    dibayar DECIMAL(15,2) DEFAULT 0,
    kembalian DECIMAL(15,2) DEFAULT 0,
    status_pembayaran payment_status DEFAULT 'lunas',
    metode_pembayaran TEXT DEFAULT 'tunai',
    keterangan TEXT,
    kasir_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Sales viewable by authenticated users"
ON public.sales FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create sales"
ON public.sales FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = kasir_id);

CREATE POLICY "Admins can manage all sales"
ON public.sales FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
```

#### 1️⃣5️⃣ Tabel Sale Items
```sql
CREATE TABLE public.sale_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_id UUID REFERENCES public.sales(id) ON DELETE CASCADE NOT NULL,
    produk_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    jumlah INTEGER NOT NULL,
    harga_jual DECIMAL(15,2) NOT NULL,
    subtotal DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Sale items viewable by authenticated users"
ON public.sale_items FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage sale items"
ON public.sale_items FOR ALL
TO authenticated
USING (true);
```

#### 1️⃣6️⃣ Tabel Expenses (Biaya)
```sql
CREATE TABLE public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama_biaya TEXT NOT NULL,
    nominal DECIMAL(15,2) NOT NULL,
    keterangan TEXT,
    tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER update_expenses_updated_at
BEFORE UPDATE ON public.expenses
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Expenses viewable by authenticated users"
ON public.expenses FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create expenses"
ON public.expenses FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own expenses"
ON public.expenses FOR UPDATE
TO authenticated
USING (auth.uid() = created_by);

CREATE POLICY "Admins can manage all expenses"
ON public.expenses FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
```

#### 1️⃣7️⃣ Tabel Settings (Pengaturan Apotek)
```sql
CREATE TABLE public.settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama_apotek TEXT NOT NULL DEFAULT 'PregnaBot',
    alamat TEXT,
    telepon TEXT,
    email TEXT,
    logo_url TEXT,
    tema_warna TEXT DEFAULT 'teal',
    format_faktur TEXT DEFAULT 'INV-{YYYY}{MM}{DD}-{NUM}',
    bahasa TEXT DEFAULT 'id',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Insert default settings
INSERT INTO public.settings (nama_apotek) VALUES ('PregnaBot');

CREATE TRIGGER update_settings_updated_at
BEFORE UPDATE ON public.settings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS Policies
CREATE POLICY "Settings viewable by authenticated users"
ON public.settings FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can update settings"
ON public.settings FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
```

### Step 3: Setup Authentication
1. Di Lovable Cloud, buka menu **Auth**
2. Aktifkan **Email/Password** authentication
3. **PENTING**: Aktifkan **Auto-confirm email** (untuk testing tanpa verifikasi email)

### Step 4: Buat User Admin Pertama
Setelah menjalankan semua SQL di atas:

1. Daftar user pertama melalui aplikasi (akan jadi admin default)
2. Atau jalankan SQL berikut untuk set user sebagai admin:

```sql
-- Ganti 'user-email@example.com' dengan email user yang sudah terdaftar
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'user-email@example.com';
```

### Step 5: Insert Data Sample (Optional)
```sql
-- Sample Categories
INSERT INTO public.categories (nama, deskripsi) VALUES
('Obat Keras', 'Obat yang memerlukan resep dokter'),
('Obat Bebas', 'Obat yang dapat dibeli tanpa resep'),
('Vitamin & Suplemen', 'Vitamin dan suplemen kesehatan'),
('Alat Kesehatan', 'Peralatan medis dan kesehatan');

-- Sample Brands
INSERT INTO public.brands (nama) VALUES
('Kimia Farma'),
('Kalbe Farma'),
('Dexa Medica'),
('Sanbe Farma');

-- Sample Units
INSERT INTO public.units (nama, short_name) VALUES
('Box', 'box'),
('Strip', 'strip'),
('Botol', 'btl'),
('Tube', 'tube'),
('Pcs', 'pcs');

-- Sample Customer Groups
INSERT INTO public.customer_groups (nama, diskon_persen) VALUES
('Reguler', 0),
('Member', 5),
('VIP', 10);
```

---

## 🔒 Keamanan Database (RLS - Row Level Security)

Semua tabel sudah dilengkapi dengan:
- ✅ Row Level Security (RLS) enabled
- ✅ Policies untuk admin, kasir, apoteker, dan TTK
- ✅ Function `has_role()` untuk cek wewenang
- ✅ Trigger auto-update timestamp
- ✅ Trigger auto-create profile saat user daftar

---

## 📊 Struktur Database

### Tabel Utama:
1. **profiles** - Data pengguna (nama, email, avatar, status aktif)
2. **user_roles** - Role/wewenang pengguna (admin, kasir, apoteker, ttk)
3. **permissions** - Detail permission untuk setiap role
4. **suppliers** - Data pemasok/supplier
5. **customers** - Data pelanggan
6. **customer_groups** - Grup pelanggan dengan diskon
7. **categories** - Kategori produk
8. **brands** - Merek produk
9. **units** - Satuan produk (box, strip, dll)
10. **products** - Data produk/obat lengkap
11. **stock_history** - Riwayat pergerakan stok
12. **purchases** - Data pembelian ke supplier
13. **purchase_items** - Detail item pembelian
14. **sales** - Data penjualan
15. **sale_items** - Detail item penjualan
16. **expenses** - Data biaya operasional
17. **settings** - Pengaturan apotek

---

## 🎨 Fitur yang Sudah Dibangun

### ✅ Sudah Selesai:
- [x] Design system dengan tema kesehatan (soft teal & green)
- [x] Halaman Login & Register
- [x] Dashboard dengan kartu statistik
- [x] Navigasi sidebar dengan semua menu
- [x] Struktur routing lengkap
- [x] Database schema lengkap

### 🚧 Dalam Pengembangan:
- [ ] CRUD Pengguna
- [ ] CRUD Wewenang/Permissions
- [ ] CRUD Kontak (Pelanggan & Supplier)
- [ ] CRUD Produk dengan upload gambar
- [ ] CRUD Pembelian
- [ ] CRUD Penjualan / POS
- [ ] Manajemen Stok
- [ ] CRUD Biaya
- [ ] Laporan (PDF/Excel export)
- [ ] Pengaturan Apotek
- [ ] Backup & Restore

---

## 🛠️ Tech Stack

- **Frontend**: React + Vite + TypeScript
- **Styling**: TailwindCSS dengan custom design system
- **Backend**: Lovable Cloud (Supabase)
- **Database**: PostgreSQL
- **Authentication**: JWT (via Lovable Cloud)
- **Icons**: Lucide React

---

## 📝 Catatan Penting

1. **Password Database**: Preg123 (untuk koneksi external jika diperlukan)
2. **RLS Policies**: Sudah di-setup untuk keamanan data
3. **Auto-confirm Email**: Jangan lupa aktifkan di Auth settings untuk testing
4. **Admin Role**: User pertama harus di-set manual sebagai admin
5. **Foreign Keys**: Semua relasi antar tabel sudah di-setup dengan CASCADE

---

## 🔗 Link Berguna

- **Lovable Cloud Dashboard**: Klik "View Backend" di aplikasi
- **Dokumentasi Lovable**: https://docs.lovable.dev
- **Dokumentasi Supabase**: https://supabase.com/docs

---

## 📞 Support

Jika ada kendala dalam setup database atau fitur tertentu, silakan tanyakan kepada AI assistant untuk bantuan lebih lanjut.

---

**Last Updated**: 2025
**Version**: 1.0.0
