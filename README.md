# LUNAR — Purple Moon 🌙

پلنر فارسی، راست‌به‌چپ، با تقویم جلالی. همهٔ داده‌ها فقط روی دستگاه کاربر (localStorage) ذخیره می‌شود.

## 🌐 نسخه آنلاین (GitHub Pages)
- **آدرس وبگاه زنده:** [https://maryamnayebi1999.github.io/Lunar-project2/](https://maryamnayebi1999.github.io/Lunar-project2/)

## اجرا
```
npm install
npm run dev
npm run build
```
مسیر پایه نسبی است (`base: './'`) و نام مخزن مهم نیست.

## ساختار
- `src/store.ts` ذخیره‌سازی نسخه‌دار + مهاجرت + پشتیبان
- `src/Room.tsx` اتاق جادویی و نقاط تعاملی
- `src/sec_*.tsx` بخش‌های برنامه
- `src/parse.ts` ورودی طبیعی فارسی (مالی و دستیار ماه)
- `.github/workflows/deploy.yml` انتشار روی GitHub Pages
