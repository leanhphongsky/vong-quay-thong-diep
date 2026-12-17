-- ============================================================
-- VÒNG QUAY THÔNG ĐIỆP SỐNG — SUPABASE DATABASE SETUP SCRIPT v2.0
-- ============================================================
-- Hướng dẫn:
-- 1. Mở trang Supabase Dashboard (https://supabase.com/dashboard)
-- 2. Chọn dự án: dtsuyhfzhltsetjbowdl
-- 3. Nhấn vào mục "SQL Editor" ở menu bên trái
-- 4. Tạo "New Query", dán toàn bộ nội dung file này và nhấn "Run"
-- ============================================================

BEGIN;

-- ── 1. CẤP QUYỀN TRUY CẬP SCHEMA PUBLIC CHO CÁC ROLE ──
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- ── 2. BẢNG PROFILES (HỒ SƠ NGƯỜI DÙNG) ──
CREATE TABLE IF NOT EXISTS public.profiles (
  id             UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username       TEXT DEFAULT '',
  display_name   TEXT DEFAULT '',
  streak_count   INTEGER DEFAULT 0,
  last_spin_date DATE,
  total_spins    INTEGER DEFAULT 0,
  updated_at     TIMESTAMPTZ DEFAULT NOW(),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='display_name') THEN
    ALTER TABLE public.profiles ADD COLUMN display_name TEXT DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='updated_at') THEN
    ALTER TABLE public.profiles ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
  END IF;
END $$;

-- ── 3. BẢNG SPIN_HISTORY (LỊCH SỬ QUAY THEO TỪNG CHỦ ĐỀ) ──
CREATE TABLE IF NOT EXISTS public.spin_history (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message_id  INTEGER NOT NULL,
  topic_id    TEXT NOT NULL DEFAULT 'tri-tam-khai-sang',
  spin_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  note        TEXT DEFAULT '',
  action_done BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='spin_history' AND column_name='note') THEN
    ALTER TABLE public.spin_history ADD COLUMN note TEXT DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='spin_history' AND column_name='action_done') THEN
    ALTER TABLE public.spin_history ADD COLUMN action_done BOOLEAN DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='spin_history' AND column_name='topic_id') THEN
    ALTER TABLE public.spin_history ADD COLUMN topic_id TEXT NOT NULL DEFAULT 'tri-tam-khai-sang';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_spin_history_user_date ON public.spin_history(user_id, spin_date DESC);

-- Dữ liệu cũ chưa có topic_id: suy ra chủ đề từ dải ID thông điệp.
UPDATE public.spin_history
SET topic_id = CASE
  WHEN message_id BETWEEN 101 AND 199 THEN 'su-nghiep'
  WHEN message_id BETWEEN 201 AND 299 THEN 'hon-nhan'
  WHEN message_id BETWEEN 301 AND 399 THEN 'nuoi-day-con'
  WHEN message_id BETWEEN 501 AND 599 THEN 'suc-khoe-tinh-than'
  WHEN message_id BETWEEN 601 AND 699 THEN 'tam-linh'
  WHEN message_id BETWEEN 701 AND 799 THEN 'tien-hon-nhan'
  ELSE 'tri-tam-khai-sang'
END
WHERE topic_id IS NULL OR topic_id = '' OR topic_id = 'tri-tam-khai-sang';

CREATE INDEX IF NOT EXISTS idx_spin_history_user_topic_date
  ON public.spin_history(user_id, topic_id, spin_date DESC);

-- ── 4. BẢNG CONFESSIONS (HÒM THƯ TÂM SỰ GỬI ĐẾN TS. SUNNY) ──
CREATE TABLE IF NOT EXISTS public.confessions (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_name  TEXT DEFAULT 'Ẩn danh',
  sender_email TEXT DEFAULT '',
  category     TEXT DEFAULT 'Bình an nội tâm',
  content      TEXT NOT NULL,
  is_anonymous BOOLEAN DEFAULT false,
  read         BOOLEAN DEFAULT false,
  pinned       BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── 5. BẬT ROW LEVEL SECURITY (RLS) ──
ALTER TABLE public.profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spin_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confessions  ENABLE ROW LEVEL SECURITY;

-- ── 6. RLS POLICIES CHO PROFILES ──
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update" ON public.profiles;

CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- ── 7. RLS POLICIES CHO SPIN_HISTORY ──
DROP POLICY IF EXISTS "history_select" ON public.spin_history;
DROP POLICY IF EXISTS "history_insert" ON public.spin_history;
DROP POLICY IF EXISTS "history_update" ON public.spin_history;

CREATE POLICY "history_select" ON public.spin_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "history_insert" ON public.spin_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "history_update" ON public.spin_history FOR UPDATE USING (auth.uid() = user_id);

-- ── 8. RLS POLICIES BẢO MẬT CHO CONFESSIONS (CHỈ ADMIN SUNNY ĐƯỢC ĐỌC/XÓA) ──
DROP POLICY IF EXISTS "confessions_insert_all" ON public.confessions;
DROP POLICY IF EXISTS "confessions_select_all" ON public.confessions;
DROP POLICY IF EXISTS "confessions_update_all" ON public.confessions;
DROP POLICY IF EXISTS "confessions_delete_all" ON public.confessions;
DROP POLICY IF EXISTS "confessions_select_admin" ON public.confessions;
DROP POLICY IF EXISTS "confessions_update_admin" ON public.confessions;
DROP POLICY IF EXISTS "confessions_delete_admin" ON public.confessions;

-- Mọi độc giả (kể cả Khách ẩn danh) đều gửi được tâm sự đến Sunny
CREATE POLICY "confessions_insert_all" ON public.confessions
  FOR INSERT TO anon, authenticated WITH CHECK (char_length(trim(content)) > 0);

-- Chỉ tài khoản xác thực của TS. Sunny Đặng Phương mới có quyền đọc, ghim, đánh dấu đã đọc hoặc xóa
CREATE POLICY "confessions_select_admin" ON public.confessions
  FOR SELECT TO authenticated USING (
    lower(coalesce(auth.jwt() ->> 'email', '')) IN ('dangphuongvietnam@gmail.com', 'chuyengiatamlysunny@gmail.com')
  );

CREATE POLICY "confessions_update_admin" ON public.confessions
  FOR UPDATE TO authenticated USING (
    lower(coalesce(auth.jwt() ->> 'email', '')) IN ('dangphuongvietnam@gmail.com', 'chuyengiatamlysunny@gmail.com')
  );

CREATE POLICY "confessions_delete_admin" ON public.confessions
  FOR DELETE TO authenticated USING (
    lower(coalesce(auth.jwt() ->> 'email', '')) IN ('dangphuongvietnam@gmail.com', 'chuyengiatamlysunny@gmail.com')
  );

-- ── 9. TRIGGER TỰ ĐỘNG TẠO PROFILE KHI ĐĂNG KÝ TÀI KHOẢN MỚI ──
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  initial_name TEXT;
BEGIN
  initial_name := COALESCE(NEW.raw_user_meta_data->>'name', SPLIT_PART(NEW.email, '@', 1));
  INSERT INTO public.profiles (id, username, display_name, streak_count, total_spins)
  VALUES (NEW.id, initial_name, initial_name, 0, 0)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.spin_history TO authenticated;
GRANT INSERT ON public.confessions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.confessions TO authenticated;

COMMIT;
