# Делятинський міжшкільний ресурсний центр (МРЦ)

Офіційний вебсайт та легка CMS-панель Делятинського міжшкільного ресурсного центру.

*«Навчаємо • Розвиваємо • Створюємо можливості»*

## Структура проєкту
- `index.html` — головна точка входу (працює як через HTTP/GitHub Pages/Firebase Hosting, так і локально через `file://`).
- `cms.html` — перенаправлення на `index.html` для сумісності зі старими посиланнями.
- `styles.css` — стилі інтерфейсу, тема (темно-синій `#0d3156` + золотий `#d9b34d`), темний режим і адаптивність.
- `app.js` — рендер сайту, маршрутизація за hash, CMS-адмінка, інтеграція з Firebase Firestore та Firebase Authentication.
- `quiz-data.js` — база тестових питань ПДР (32 теми).
- `logo.png` — офіційний круглий логотип ДМРЦ (прозорий PNG).
- `firestore.rules` — правила безпеки Cloud Firestore.
- `firebase.json` / `.firebaserc` — конфігурація Firebase (`mnvk-99dd7`).
- `PLAN.md` — журнал виконаних етапів і подальших кроків.

## Локальний запуск
```bash
python3 -m http.server 8080 --directory .
```
Після запуску відкрийте `http://localhost:8080/index.html`.

## Налаштування адмінки (Firebase Authentication)
Панель керування захищена через **Firebase Authentication (Email/Password)** — у коді немає зашитих паролів.
1. У [Firebase Console](https://console.firebase.google.com/project/mnvk-99dd7/authentication/users) створіть обліковий запис адміністратора (Email + Password).
2. Переконайтеся, що домен сайту (наприклад, `localhost`, `frostikenator-ux.github.io`, `mnvk-99dd7.web.app`) додано до **Authentication → Settings → Authorized domains**.
3. Деплой правил Firestore та хостингу:
   ```bash
   npx -y firebase-tools@13 deploy --only firestore:rules
   ```

## Примітка
Сторонні документи (`*.docx`, `testi.txt`, `fixed_app_clean.html`) і резервна копія старого логотипу (`logo_mnvk_backup.png`) виключені з репозиторію через `.gitignore`.
