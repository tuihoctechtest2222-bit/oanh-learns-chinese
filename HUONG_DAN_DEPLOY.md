# 🚀 HƯỚNG DẪN DEPLOY — Oanh Nguyen Learns Chinese
### Không cần biết code · Làm theo từng bước · Tổng thời gian: ~15 phút

---

## BƯỚC 1 — Lấy Gemini API Key (3 phút)

### 1.1 Mở trình duyệt, vào địa chỉ:
```
https://aistudio.google.com
```

### 1.2 Đăng nhập bằng tài khoản Google của bạn
→ Click nút **"Sign in"** → chọn tài khoản Google

### 1.3 Lấy API Key
1. Nhìn góc trên bên trái → click **"Get API key"**
2. Click nút **"Create API key"**
3. Chọn **"Create API key in new project"**
4. Một dãy ký tự hiện ra dạng: `AIzaSy...`
5. Click nút **"Copy"** (biểu tượng 2 tờ giấy chồng lên nhau)
6. **DÁN VÀO NOTEPAD ĐỂ LƯU LẠI** — bạn sẽ dùng ở Bước 3

✅ Xong bước 1! Không cần thẻ tín dụng, hoàn toàn miễn phí.

---

## BƯỚC 2 — Đưa code lên GitHub (5 phút)

### 2.1 Tạo tài khoản GitHub
1. Vào: `https://github.com`
2. Click **"Sign up"** (góc trên phải)
3. Nhập email, đặt password, chọn username
4. Xác nhận email → đăng nhập vào GitHub

### 2.2 Tạo Repository mới
1. Sau khi đăng nhập, nhìn góc trên phải → click dấu **"+"**
2. Chọn **"New repository"**
3. Điền thông tin:
   - **Repository name:** `oanh-learns-chinese`
   - Chọn **"Public"** (quan trọng!)
   - ✅ Tick vào **"Add a README file"**
4. Click nút xanh **"Create repository"**

### 2.3 Upload toàn bộ file
1. Giải nén file **chinese-app.zip** bạn tải về
   - Windows: click phải → "Extract All"
   - Mac: double-click vào file zip
2. Mở thư mục `chinese-app` vừa giải nén
3. Quay lại trang GitHub repo vừa tạo
4. Click **"uploading an existing file"** (link màu xanh nhỏ giữa trang)
   - Hoặc kéo thả thẳng vào trang GitHub
5. **Kéo thả TOÀN BỘ** nội dung bên trong thư mục `chinese-app` vào trang
   - Kéo tất cả: thư mục `app`, `components`, `lib`, `public`, và các file như `package.json`, `next.config.js`, v.v.
   - ⚠️ Kéo **NỘI DUNG BÊN TRONG** thư mục chinese-app, không kéo cả thư mục
6. Đợi upload xong (thấy tất cả file hiện lên)
7. Cuộn xuống dưới → click nút xanh **"Commit changes"**

✅ Xong bước 2! Code của bạn đã lên GitHub.

---

## BƯỚC 3 — Deploy lên Vercel (5 phút)

### 3.1 Tạo tài khoản Vercel
1. Vào: `https://vercel.com`
2. Click **"Sign Up"**
3. Chọn **"Continue with GitHub"**
4. Cho phép Vercel truy cập GitHub của bạn → click **"Authorize"**

### 3.2 Import project
1. Sau khi vào Vercel, click **"Add New..."** → **"Project"**
2. Tìm repo **"oanh-learns-chinese"** trong danh sách
3. Click **"Import"** bên cạnh repo đó

### 3.3 ⭐ QUAN TRỌNG — Thêm API Key
**Đây là bước quan trọng nhất, đừng bỏ qua!**

1. Trên trang "Configure Project", tìm phần **"Environment Variables"**
   - Phần này ở phía dưới trang, có thể cần cuộn xuống
2. Điền vào 2 ô:
   - Ô **"Name"**: gõ chính xác `GEMINI_API_KEY`
   - Ô **"Value"**: dán API key bạn copy ở Bước 1 (dạng `AIzaSy...`)
3. Click **"Add"**
4. Kiểm tra thấy `GEMINI_API_KEY` xuất hiện trong danh sách

### 3.4 Deploy!
1. Click nút **"Deploy"** (màu đen)
2. Đợi 2-3 phút, thấy animation đang chạy
3. Khi thấy 🎉 **"Congratulations!"** → XONG!
4. Click **"Continue to Dashboard"**
5. Tìm địa chỉ website của bạn, dạng: `https://oanh-learns-chinese-xxx.vercel.app`
6. Click vào địa chỉ đó để mở app!

---

## ✅ KẾT QUẢ

App của bạn live tại địa chỉ kiểu:
```
https://oanh-learns-chinese.vercel.app
```

Chia sẻ link này cho bất kỳ ai, họ vào được ngay, không cần cài gì!

---

## ❓ Nếu gặp vấn đề

**Lỗi "API key not configured":**
→ Vào Vercel dashboard → Project → Settings → Environment Variables
→ Kiểm tra đã có `GEMINI_API_KEY` chưa
→ Nếu chưa: Add → Save → vào Deployments → click "Redeploy"

**Upload lên GitHub bị thiếu file:**
→ Kiểm tra lại có đủ các thư mục: `app`, `components`, `lib` và file `package.json`

**Cần hỗ trợ:**
→ Email: tuihoctech.test.2222@gmail.com

---

*App sử dụng Google Gemini 2.0 Flash (miễn phí) · Không giới hạn số người dùng · Host miễn phí trên Vercel*
EOF