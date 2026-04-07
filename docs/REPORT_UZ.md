# Rageb CRM - Universitet Loyihasi Hisoboti (UZ)

**Loyiha nomi:** Rageb  
**Mavzu:** Sotuv menejerlari uchun ergonomik CRM interfeysi yaratish  
**Versiya:** 4.0  
**Sana:** 2026-04-07

![Rageb Logo](../public/rageb.png)

## 1. Qisqa xulosa
Rageb CRM - sotuv jamoasi uchun tezkor, minimalistik va professional boshqaruv platformasi. Tizim lid oqimi, vazifalar, mijozlar, tahlil va sozlamalarni bitta joyda boshqaradi. Interfeys to'liq o'zbek tilida va universitet taqdimoti uchun amaliy foydalanishga tayyor.

## 2. Asosiy maqsadlar va yechimlar
- **Ergonomika:** sahifalar bo'yicha aniq navigatsiya, tezkor qidiruv, tezkor qo'shish.
- **Interaktivlik:** drag-and-drop pipeline va vazifalar kanbani, jonli toast bildirishnomalari.
- **Boshqaruvchanlik:** CRUD (qo'shish/tahrirlash/o'chirish), filtrlar, backup import/export, noldan boshlash.
- **Professional hisobot:** PDF eksport, KPI va grafik tahlil.
- **Taqdimotga tayyorlik:** real logo, screenshotlar, brandbook, toza o'zbekcha kontent.

## 3. Funktsional imkoniyatlar
1. **Bosh sahifa (Panel)**
- KPI kartalar: lid oqimi, yutilgan daromad, konversiya, bugungi vazifalar.
- Faoliyat feed va bugungi fokus vazifalar.
- Tizim bo'sh holatida onboarding (demo yuklash yoki birinchi lid qo'shish).

2. **Lid oqimi (Pipeline)**
- Bosqichlar: Yangi, Malakali, Taklif, Muzokara, Yutildi, Yo'qotildi.
- Drag-and-drop orqali bosqichni almashtirish.
- Lid inspektori va tezkor tahrirlash.

3. **Topshiriqlar (Vazifalar)**
- Kanban holatlar: Reja, Jarayonda, Bajarildi.
- Drag-and-drop holat boshqaruvi.
- Lid bilan bog'langan vazifa konteksti.

4. **Mijozlar**
- Holat bo'yicha filtr.
- Mijoz kartasi: menejer, oy qiymati, oxirgi aloqa, izoh.
- Lid yutilganda avtomatik mijozga o'tkazish.

5. **Tahlil**
- Menejer reytingi va konversiya.
- Manba ulushi va mijoz holati grafiklari.
- Prognoz qiymat va boshqaruv ko'rsatkichlari.

6. **Sozlamalar**
- Rang mavzusi, fon mavzusi, zich joylashuv, valyuta.
- Zaxira eksport/import (JSON).
- Demo yuklash, noldan boshlash, PDF eksport.

## 4. Ma'lumotlar ishonchliligi
Quyidagi qatlamlar qo'shildi:
- Backup import paytida **to'liq validatsiya/sanitizatsiya**.
- Noto'g'ri formatli yoki chala yozuvlar appni buzmaydi.
- `Lead`, `Vazifa`, `Mijoz`, `Faoliyat`, `Sozlamalar` uchun xavfsiz normalizatsiya.
- Dublikat `id` lar avtomatik qayta generatsiya qilinadi.

## 5. Performance va UX optimizatsiya
- Real logo uchun yengil `public/rageb-optimized.png` qo'llandi.
- Grafiklar `lazy` yuklanadi (`TahlilGrafiklari` alohida chunk).
- PDF kutubxonalari dinamik import bilan faqat kerak bo'lganda yuklanadi.
- Qayta-hisoblashlar `useMemo` bilan optimallashtirildi (bosqich statlari, maplar, fokus vazifalar).
- Responsive layout (desktop + planshet + mobil).

## 6. PDF hisobot tarkibi
PDF eksport quyidagilarni beradi:
- Logo + loyiha sarlavhasi + sana.
- KPI ko'rsatkichlar (faol lidlar, konversiya, lid oqimi, prognoz).
- Lid bosqichlari jadvali.
- Top lidlar jadvali.
- Vazifalar jadvali.
- Mijozlar jadvali.

## 7. Screenshotlar
### Bosh sahifa
![Panel](./screenshots/panel.png)

### Lid oqimi
![Pipeline](./screenshots/pipeline.png)

### Topshiriqlar
![Vazifalar](./screenshots/vazifalar.png)

### Mijozlar
![Mijozlar](./screenshots/mijozlar.png)

### Tahlil
![Tahlil](./screenshots/tahlil.png)

### Sozlamalar
![Sozlamalar](./screenshots/sozlamalar.png)

## 8. QA va tekshiruv natijalari
- Build tekshiruv: **muvaffaqiyatli** (`npm run build`).
- TypeScript kompilyatsiya: **xatosiz**.
- CRUD oqimlari: **ishlaydi**.
- Drag-and-drop: **ishlaydi**.
- JSON backup import/export: **ishlaydi**.
- PDF eksport: **ishlaydi**.

## 9. Himoya (defense) uchun qisqa pitch
Rageb CRM bu oddiy demo emas, balki real sotuv jarayonini boshqarish uchun qurilgan ergonomik platforma. Tizimda interaktiv pipeline, vazifalar kanbani, avtomatik mijozga o'tkazish, tahliliy grafiklar, backup va PDF hisobotlar mavjud. Interfeys to'liq o'zbek tilida, brendlangan va universitet darajasidagi taqdimotga tayyor.
