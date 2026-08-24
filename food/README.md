# 🍣 Sushi Ordering & Kitchen Dashboard Web App

ระบบเว็บแอพพลิเคชันสั่งอาหารออนไลน์สำหรับลูกค้า และแดชบอร์ดจัดการออเดอร์สำหรับห้องครัว/ร้านอาหาร แบบเรียลไทม์

- **Frontend**: HTML5, CSS3 (Modern Japanese Aesthetic), JavaScript (**AngularJS 1.8.2**)
- **Backend API**: **Google Apps Script** (RESTful JSON Web App)
- **Database**: **Google Sheets** (Spreadsheet)
- **Assets**: รูปภาพอาหารซูชิ 9 รายการ และโลโก้ร้านในโฟลเดอร์ `images/`

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```
food/
├── index.html              # 📱 หน้าสั่งอาหารสำหรับลูกค้า (Customer Order Web App)
├── dashboard.html          # 💻 หน้าแดชบอร์ดจัดการออเดอร์สำหรับครัว/ร้านค้า (Kitchen Dashboard)
├── js/
│   ├── app.js              # โมดูลหลัก AngularJS, Web Audio Sound Chime และ Filters
│   ├── apiService.js       # เซอร์วิสเชื่อมต่อ Google Apps Script API & Local Demo Fallback
│   ├── customerCtrl.js     # คอนโทรลเลอร์สำหรับลูกค้า (เลือกเมนู, ตะกร้า, สั่งอาหาร, ติดตามสถานะ)
│   └── dashboardCtrl.js    # คอนโทรลเลอร์แดชบอร์ดร้าน (Kanban Board, อัพเดทสถานะ, สต็อก)
├── css/
│   ├── style.css           # ดีไซน์หลัก รองรับ Mobile Responsive & Clean Bento Style
│   └── dashboard.css       # สไตล์เฉพาะหน้า Kanban Board, สถิติ และการพิมพ์ใบออเดอร์
├── images/                 # รูปภาพอาหารและโลโก้
│   ├── Aburi Hotate sushi.avif
│   ├── Anago Sushi.avif
│   ├── Futomaki sushi.avif
│   ├── Ikura.avif
│   ├── Kuruma Ebi.avif
│   ├── Tekkamaki.avif
│   ├── Uni.avif
│   ├── maguro.avif
│   └── susshi.avif
├── gas/
│   └── Code.gs             # ⚙️ โค้ด Google Apps Script สำหรับใส่ใน Google Sheets
└── README.md
```

---

## 🚀 ขั้นตอนการติดตั้งและเชื่อมต่อ Google Sheets (Setup Guide)

### ขั้นตอนที่ 1: สร้าง Google Sheets และติดตั้ง Apps Script
1. ไปที่ [Google Sheets](https://sheets.new) เพื่อสร้างสเปรดชีตใหม่ (ตั้งชื่อ เช่น `Sushi Mori Database`)
2. ไปที่เมนูด้านบน เลือก **ส่วนขยาย (Extensions)** $\rightarrow$ **Apps Script**
3. ลบโค้ดเดิมในไฟล์ `Code.gs` แล้วคัดลอกโค้ดทั้งหมดจากไฟล์ [`gas/Code.gs`](file:///c:/Users/Hp/Downloads/food/gas/Code.gs) ไปวาง
4. กดบันทึก (ไอคอนรูปแผ่นดิสก์ 💾 หรือ `Ctrl + S`)

### ขั้นตอนที่ 2: รันคำสั่งสร้างตารางเริ่มต้นอัตโนมัติ
1. ที่แถบเมนูใน Apps Script ด้านบน ตรงกล่องเลือกฟังก์ชัน ให้เลือกฟังก์ชัน **`setupDatabase`**
2. กดปุ่ม **เรียกใช้ (Run / ▶️)**
3. ระบบจะขออนุญาตสิทธิ์การเข้าถึง ให้กดยอมรับ (**Review Permissions** $\rightarrow$ เลือกบัญชี Google $\rightarrow$ **Advanced** $\rightarrow$ **Go to Sushi (unsafe)** $\rightarrow$ **Allow**)
4. เมื่อรันเสร็จ กลับไปดูที่หน้า Google Sheets จะพบ 4 แผ่นงานถูกสร้างขึ้นพร้อมข้อมูลเริ่มต้นครบถ้วน:
   - `Menu` (มีเมนูซูชิ 9 รายการพร้อมราคาและรูปภาพ)
   - `Orders` (ตารางบันทึกออเดอร์)
   - `OrderDetails` (ตารางบันทึกรายการอาหารย่อย)
   - `Settings` (การตั้งค่าร้านค้า)

### ขั้นตอนที่ 3: Deploy เป็น Web App
1. ที่หน้า Apps Script มุมบนขวา กดปุ่มสีน้ำเงิน **ทำให้ใช้งานได้ (Deploy)** $\rightarrow$ **การทำให้ใช้งานได้ใหม่ (New deployment)**
2. คลิกรูปเฟือง ⚙️ ด้านซ้าย เลือก **เว็บแอป (Web app)**
3. ตั้งค่าดังนี้:
   - **คำอธิบาย (Description)**: `Sushi Order API`
   - **เรียกใช้ในฐานะ (Execute as)**: `ฉัน (Me / your-email@gmail.com)`
   - **ผู้ที่มีสิทธิ์เข้าถึง (Who has access)**: **`ทุกคน (Anyone)`** *(สำคัญมาก เพื่อให้เว็บแอพส่งข้อมูลได้โดยไม่ต้องล็อกอิน)*
4. กดปุ่ม **ทำให้ใช้งานได้ (Deploy)**
5. คัดลอก **URL ของเว็บแอป (Web App URL)** (ขึ้นต้นด้วย `https://script.google.com/macros/s/.../exec`)

### ขั้นตอนที่ 4: นำ URL มาเชื่อมต่อในเว็บแอพ
1. ดับเบิ้ลคลิกเปิดไฟล์ [`index.html`](file:///c:/Users/Hp/Downloads/food/index.html) หรือ [`dashboard.html`](file:///c:/Users/Hp/Downloads/food/dashboard.html) ใน Google Chrome / Edge / Safari
2. กดที่ไอคอนรูปเฟือง ⚙️ (การตั้งค่า) ที่มุมบนขวา
3. นำ Web App URL ที่คัดลอกมา วางในช่องแล้วกด **"ทดสอบการเชื่อมต่อ (Test Ping)"** $\rightarrow$ กด **"บันทึกการตั้งค่า"**
4. ระบบจะเชื่อมต่อกับ Google Sheets ของท่านแบบ Real-time ทันที!

---

## 🌟 ฟีเจอร์เด่นของระบบ

### 1. 📱 ฝั่งลูกค้า (Customer Ordering - `index.html`)
- **Responsive UI**: ใช้งานได้ลื่นไหลทั้งบนมือถือ (Mobile) และคอมพิวเตอร์
- **หมวดหมู่ & ค้นหา**: แบ่งหมวดหมู่ Nigiri, Maki, Gunkan, Special และค้นหาชื่อเมนูได้ทันที
- **เลือกโต๊ะ / สั่งกลับบ้าน**: รองรับการเลือกหมายเลขโต๊ะ (โต๊ะ 1 - 8 หรือ Takeaway)
- **ตะกร้าสั่งอาหาร (Cart Drawer)**: เพิ่ม/ลดจำนวน ใส่หมายเหตุพิเศษต่อจาน (เช่น ไม่ใส่วาซาบิ) และคำนวณราคาอัตโนมัติ
- **ระบบติดตามสถานะแบบเรียลไทม์ (Live Order Tracking)**: มี Stepper บอกสถานะออเดอร์ (`รอรับ` $\rightarrow$ `กำลังปรุง` $\rightarrow$ `พร้อมเสิร์ฟ` $\rightarrow$ `เสร็จสิ้น`)

### 2. 💻 ฝั่งร้านค้าและครัว (Kitchen Dashboard - `dashboard.html`)
- **กระดาน Kanban 4 คอลัมน์**:
  1. 🆕 **ออเดอร์ใหม่ (Pending)**
  2. 🍳 **กำลังปรุง (Cooking)**
  3. 🍱 **พร้อมเสิร์ฟ (Ready)**
  4. ✅ **เสร็จสิ้น (Completed)**
- **เสียงกระดิ่งแจ้งเตือนอัตโนมัติ (Sound Chime Alert)**: ส่งเสียงกริ่งเตือนทันทีเมื่อมีออเดอร์ใหม่เข้ามา (สร้างเสียงผ่าน Web Audio API ไม่ต้องต่อเน็ตโหลดไฟล์เสียง)
- **ระบบ Auto-Polling**: ตรวจสอบออเดอร์ใหม่ทุก 10 วินาที พร้อมตัวนับถอยหลัง และปุ่มกดเปิด/ปิด
- **ปุ่มจัดการสถานะด้วยคลิกเดียว**: เลื่อนสถานะออเดอร์ไปข้างหน้าได้อย่างรวดเร็ว
- **พิมพ์ใบออเดอร์เข้าครัว (Print Slip)**: พิมพ์ใบสั่งอาหารขนาดกะทัดรัดสำหรับแปะหน้าเตา
- **ระบบเปิด/ปิดสต็อกสินค้า (Stock Manager)**: สลับสวิตช์สินค้าหมด/พร้อมขายได้ทันที โดยไม่ต้องเข้าไปแก้ใน Sheet

---

## 🧪 การทดสอบแบบ Offline / Demo Mode
หากยังไม่ได้ Deploy Google Apps Script ตัวโปรแกรมมีระบบ **Demo Mode (LocalStorage Fallback)** ติดตั้งมาให้ในตัว ท่านสามารถเปิดทดลองสั่งอาหารผ่าน `index.html` และเปิด `dashboard.html` ในอีกหน้าต่างหนึ่งเพื่อดูการรับออเดอร์และเปลี่ยนสถานะได้ทันที!

---

## 🌐 วิธีนำขึ้น GitHub และสร้างลิงก์ใช้งานออนไลน์ (GitHub Pages Guide)

หากท่านต้องการนำโปรเจกต์นี้ขึ้น GitHub เพื่อสร้างลิงก์สำหรับเปิดบนมือถือ แท็บเล็ต หรือพิมพ์ QR Code ให้ลูกค้าสแกน สามารถทำได้ดังนี้:

### 1. สร้าง Repository บน GitHub
1. ไปที่ [GitHub.com](https://github.com) และกด **New Repository** (ตั้งชื่อ เช่น `sushi-order`)
2. เลือกเป็น **Public** $\rightarrow$ กด **Create repository**

### 2. อัพโหลดไฟล์โปรเจกต์ขึ้น GitHub
- **วิธีที่ 1 (ผ่าน Git CLI)**:
  ```bash
  git init
  git add .
  git commit -m "Initial sushi ordering app"
  git branch -M main
  git remote add origin https://github.com/<your-username>/sushi-order.git
  git push -u origin main
  ```
- **วิธีที่ 2 (ผ่านเว็บ GitHub)**:
  - ที่หน้า Repo ให้กดปุ่ม **Upload files** แล้วลากไฟล์ทั้งหมด (`index.html`, `dashboard.html`, `404.html`, `.nojekyll`, โฟลเดอร์ `css/`, `js/`, `images/`, `gas/`) ไปวาง แล้วกด **Commit changes**

### 3. เปิดใช้งาน GitHub Pages เพื่อรับลิงก์เว็บ
1. ในหน้า GitHub Repository ของท่าน ไปที่แท็บ **Settings** (เมนูด้านบน)
2. เมนูด้านซ้าย เลือก **Pages** (ใต้หัวข้อ Code and automation)
3. ใต้หัวข้อ **Build and deployment $\rightarrow$ Branch**:
   - เลือก Branch: **`main`**
   - เลือก Folder: **`/ (root)`**
   - กดปุ่ม **Save**
4. รอประมาณ 1-2 นาที รีเฟรชหน้า จะได้ลิงก์เว็บ เช่น:
   - 📱 **ลิงก์สำหรับลูกค้า (Customer Web App)**: `https://<your-username>.github.io/sushi-order/index.html`
   - 💻 **ลิงก์สำหรับร้านค้า (Kitchen Dashboard)**: `https://<your-username>.github.io/sushi-order/dashboard.html`
   - 🏷️ **ลิงก์ระบุโต๊ะสำหรับ QR Code**: `https://<your-username>.github.io/sushi-order/index.html?table=3`

---

## ❓ การแก้ไขปัญหาที่พบบ่อย (Troubleshooting & FAQs)

### 1. กดทดสอบการเชื่อมต่อ (Test Ping) แล้วแจ้งว่า "ไม่สามารถเชื่อมต่อได้"
- **สาเหตุที่ 1**: ตอน Deploy ใน Apps Script ได้ตั้งค่า **Who has access (ผู้ที่มีสิทธิ์เข้าถึง)** เป็น **`Anyone (ทุกคน)`** หรือไม่? หากตั้งเป็น *Only myself* หรือ *Anyone with Google account* เบราว์เซอร์จะถูกบล็อกไม่ให้ส่งข้อมูล
- **สาเหตุที่ 2**: URL ที่นำมาใส่ต้องลงท้ายด้วย **`/exec`** เท่านั้น (ห้ามใช้ URL ที่ลงท้ายด้วย `/edit` ซึ่งเป็นหน้าแก้ไขโค้ด)
- **สาเหตุที่ 3**: หากแก้ไขโค้ดใน Apps Script ต้องไปที่ **Deploy $\rightarrow$ Manage deployments $\rightarrow$ รูปดินสอ $\rightarrow$ เปลี่ยน Version เป็น New version $\rightarrow$ Deploy** เพื่อให้โค้ดใหม่มีผลใช้งาน

### 2. รูปภาพอาหารไม่แสดงบน GitHub Pages
- ทางเราได้จัดเตรียมไฟล์รูปภาพแบบ URL-safe (ไม่มีเว้นวรรคและเป็นตัวพิมพ์เล็กทั้งหมด เช่น `hotate.avif`, `maguro.avif`, `sushi-set.avif`) พร้อมไฟล์ `.nojekyll` ให้เรียบร้อยแล้ว จึงสามารถโหลดรูปได้อย่างถูกต้องบนทุกเบราว์เซอร์

### 3. เมื่อเปิดเว็บแล้วพบว่าหน้าว่างหรือไม่มีเมนู
- ระบบมีระบบ Auto-Initialize สร้างตารางเริ่มต้นอัตโนมัติ หรือท่านสามารถทดสอบแบบ Offline Mode ได้ทันทีโดยไม่ต้องกรอก URL

### 4. พิมพ์ใบสั่งอาหาร (Kitchen Slip) แล้วหน้าต่างไม่เปิดขึ้นมา
- ตรวจสอบว่าเบราว์เซอร์เปิด Pop-up blocker ไว้อยู่หรือไม่ ให้คลิกอนุญาต Pop-up สำหรับหน้านี้ที่แถบ URL ของเบราว์เซอร์

