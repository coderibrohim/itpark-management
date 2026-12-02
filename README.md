# IT Park Management

React + Vite + Tailwind + Firebase (Auth, Firestore).

## Ishga tushirish

```bash
npm install
npm run dev
```

`.env` faylida `VITE_FIREBASE_*` o'zgaruvchilari bo'lishi kerak.

## Firestore

Kolleksiyalar: `users`, `students`, `teachers`, `groups`, `attendance`.

`firestore.rules` faylidagi qoidalarni Firebase Console → Firestore → Rules
bo'limiga joylab, **Publish** qiling (yoki `firebase deploy --only firestore:rules`).

## Birinchi admin

Ro'yxatdan o'tgan hamma foydalanuvchi `student` roli bilan yaratiladi.
Admin qilish uchun Firebase Console → Firestore → `users/{uid}` hujjatida
`role` maydonini `admin` ga o'zgartiring (kichik harf, bo'sh joysiz).

## Rollar

| Sahifa      | admin | teacher | student |
|-------------|:-----:|:-------:|:-------:|
| Dashboard   |   ✅  |    ✅   | ✅ (o'z profili, davomati, guruhdoshlari) |
| Students    |   ✅  |    ✅   |    ❌   |
| Groups      |   ✅  |    ✅   |    ❌   |
| Attendance  |   ✅  |    ✅   |    ❌   |
| Teachers    |   ✅  |    ❌   |    ❌   |

## Student o'z ma'lumotlarini ko'rishi uchun

1. Admin/teacher Students sahifasida studentni **email** bilan qo'shadi.
2. Student aynan shu email bilan ro'yxatdan o'tadi (`/register`).
3. Student kirganda Dashboard'da profil, oylik davomat va guruhdoshlari ko'rinadi.

Eslatma: eski studentlarga email qo'shish uchun Edit tugmasini bosing.

O'zi ro'yxatdan o'tgan student birinchi kirganda `students` kolleksiyasida
avtomatik (guruhsiz) yozuv yaratiladi. Admin uni Students sahifasida topib,
Edit orqali guruhga biriktiradi.
