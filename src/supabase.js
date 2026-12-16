import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
// Khóa công khai (publishable hoặc anon): an toàn khi để trong trình duyệt vì bảo mật nằm ở RLS
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

// Chưa cấu hình thì app chạy chế độ thử trên máy (không đăng nhập, không đồng bộ)
export const supabase = url && key ? createClient(url, key) : null
