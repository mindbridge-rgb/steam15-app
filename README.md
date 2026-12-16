# 15 Phút STEAM Cùng Con (Giai đoạn 2)

1. Supabase: chạy `supabase/schema.sql` trong SQL Editor; tắt "Confirm email" ở phần đăng nhập bằng Email.
2. Tạo file `.env` (xem `.env.example`) với VITE_SUPABASE_URL và VITE_SUPABASE_PUBLISHABLE_KEY.
3. Chạy thử: `npm install`, `npm run dev`. Đóng gói: `npm run build`.
4. Netlify: thêm 2 biến môi trường như trên (Site configuration -> Environment variables), rồi deploy lại.
5. Đăng ký tài khoản của bạn trong app, rồi chạy dòng cuối trong schema.sql để thành quản lý.
Không có `.env` thì app chạy chế độ thử trên máy (không đăng nhập, không đồng bộ).
