# limdoi_booking

หน้าเว็บลูกค้าสำหรับจองลานกางเต็นท์ Limdoi Camping (Next.js 16) ออกแบบให้เปิดใน LINE ผ่าน LIFF

ต้องรัน `../limdoi_api` ก่อน

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

- `NEXT_PUBLIC_API_URL`: URL ของ limdoi_api
- `NEXT_PUBLIC_LIFF_ID`: ถ้าเว้นว่าง จะใช้ login จำลองเพื่อทดสอบบนคอม (API ต้องตั้ง `ALLOW_DEV_LOGIN=true`)

หน้าในเว็บ:
- `/` รายการลาน
- `/campsites/[id]` ปฏิทินที่ว่าง เลือกจำนวน เช่าอุปกรณ์ สรุปราคา และยืนยันการจอง
- `/bookings` ประวัติการจอง
- `/bookings/[code]` เลขการจอง ข้อมูลบัญชีรับโอน แนบสลิป และยกเลิกการจอง

วิธีตั้งค่า LINE ดูใน `../limdoi_api/README.md`
