# HANDOFF — Сайт Делятинського міжшкільного ресурсного центру (ДМРЦ)

Оновлено: 2026-12-29

## Поточний стан проєкту
- **Робоча директорія:** `/Users/a1/Documents/land`
- **GitHub:** `https://github.com/frostikenator-ux/delyatyn-mrc` (гілка `main`, останній коміт `7bcc43e`)
  - *Примітка щодо `git push`:* використовувати `GH_BIN=/Users/a1/.gemini/config/plugins/github/skills/github/scripts/gh` і `git -c credential.helper="!$GH_BIN auth git-credential" push origin main`.
- **Cloudflare Pages (основний хостинг, автодеплой із `main`):** `https://dmrc-4bi.pages.dev`
- **GitHub Pages (резервний):** `https://frostikenator-ux.github.io/delyatyn-mrc/`
- **Локальний попередній перегляд:** `python3 -m http.server 8765 --bind 127.0.0.1 --directory /Users/a1/Documents/land`

## Структура коду
- `index.html` (`6,8 КБ`) — точка входу (`styles.css`, Tailwind CDN, Phosphor Icons, Firebase compat `10.12.2`, `quiz-data.js`, `app.js`).
- `styles.css` (`37 КБ`) — тема **темно-синій `#0d3156` + золотий `#d9b34d`**, темний режим, `.visit-badge` прихований на `< 640px`.
- `app.js` (~405 КБ) — увесь фронтенд, маршрутизація за hash, CMS-адмінка, **Firebase Auth (Email/Password)**, Firestore, розділ **Благодійники** (`#benefactors`), жива стрічка **Facebook** (`delyatynmnvk`), **Instagram & Reels** (`@delyatyn_dmrc`), **Тестування ПДР** (треба вимкнути!).
- `quiz-data.js` (`813 КБ`) — база 32 тем тестів ПДР.
- `cms.html` (`447 Б`) — редірект на `index.html`.
- `logo.png` (`512×512`, RGBA, прозорий круглий логотип ДМРЦ із золотими акцентами).
- `images/ig/` — 9 реальних локальних фото (~330 КБ разом):
  - `pdr_desk.jpg` (використовується в Hero та галереї)
  - `christmas_dec25.jpg`, `reel_2.jpg`, `reel_3.jpg`, `reel_5.jpg` (новини, галерея, Reels)
  - `reel_8.jpg`, `masterclass.jpg`, `speaker_nov23.jpg`, `banner_speech.jpg` (новини, галерея, Reels)
- `firestore.rules` — суворі правила безпеки для `sites/mnvk-main` (задеплоєні у `mnvk-99dd7`, підтримують `'benefactors'` і локальні шляхи `images/...` у `siteNews.imgUrl`). Зміни до `firestore.rules` обов'язково робити через субагента `firestore-rules-author`.
- `firebase.json` / `.firebaserc` — проєкт **`mnvk-99dd7`**.
- `PLAN.md` — історія етапів.
- **У `.gitignore` (не пушити):** `*.docx`, `fixed_app_clean.html`, `testi.txt`, `logo_mnvk_backup.png`, `firestore_mnvk_main_backup.json`, `.DS_Store`, `~$*`.

## Стан Firebase (`mnvk-99dd7`)
- `firestore.rules` **задеплоєні** (`npx -y firebase-tools@13 deploy --only firestore:rules --non-interactive --project mnvk-99dd7`).
- Node у середовищі: `/Users/a1/.nvm/versions/node/v20.20.2/bin/node` (тому використовується `firebase-tools@13`).
- Старий документ `sites/mnvk-main` від `2026-06-26` **видалено** (резервна копія локально у `firestore_mnvk_main_backup.json`).
- **Очікує 1 клік користувача в Firebase Console:** `Authentication` ще повертає `CONFIGURATION_NOT_FOUND` (потрібно натиснути *Get started*, увімкнути *Email/Password*, створити адміна й додати `dmrc-4bi.pages.dev` та `frostikenator-ux.github.io` в *Authorized domains*).

## Вже реалізовано на сайті
- Повний ребрендинг `Делятинський МНВК` → `Делятинський МРЦ` / `ДМРЦ` / `Делятинський міжшкільний ресурсний центр` (зі збереженням історичної згадки 1982 р. та лісокомбінату).
- Новий круглий логотип + favicon + девіз *«Навчаємо • Розвиваємо • Створюємо можливості»*.
- Кольорова палітра `#0d3156` (navy) + `#d9b34d` (gold) з підтримкою темного режиму.
- Розділ **«Благодійники та партнери»** (`#benefactors`) + CTA **«Хочете допомогти? Натискай тут!»** + 6 пунктів «Від нас» (медійне охоплення, документальний супровід, прозора звітність тощо) + інтерактивна модалка заявки.
- Жива стрічка **Facebook Page Plugin** + 6 актуальних синхронізованих новин FB/IG + блок **Instagram та Reels (`@delyatyn_dmrc`)** із lazy-embed.
- Локальна версія `stateVersion: 'mrc-2026-12-v3'` у `localStorage` (оновлюється при кожному великому оновленні даних).
- **Повний перенос зі старого сайту Jimdo виконано (2026-12-29):** 17 локальних PDF у `docs/`, фото педагогів/історії/ресурсів/антинасильства/профорієнтації/архіву новин у `images/jimdo/`, 45 архівних новин 2018–2024 із фільтром по роках, усі розділи меню включно з `#documents`, `#cyber-safety`, `#occupational-safety`, `#legislation`, `#methodical`, `#procurement`, 7 професій, актуальні факти зі Звіту директора 2025–2026 н.р.
- **«Тестування ПДР» вимкнено:** прибрано з меню, головної, маршруту `#quiz` (редірект на головну) і підключення `quiz-data.js` в `index.html` (сам файл залишено в репо як резерв).

## Нове завдання (для нового чату)
1. **Перенести наповнення зі старого сайту** `https://delyatynmnvk.jimdofree.com/%D0%BD%D0%BE%D0%B2%D0%B8%D0%BD%D0%B8/` (та **всіх інших розділів меню** `https://delyatynmnvk.jimdofree.com/`):
   - обійти всі сторінки/розділи старого сайту (читати без обходу обмежень);
   - перенести **усі актуальні розділи, тексти, документи/посилання, новини та фотографії** у новий сайт (`/Users/a1/Documents/land`);
   - **скачати фото локально** в `images/jimdo/` (або `images/news/`, `images/gallery/` тощо — оптимізувати, якщо великі!), щоб не залежати від старого домену Jimdo, коли його вимкнуть;
   - адаптувати згадки старої назви «МНВК»/«комбінат» → «МРЦ»/«ресурсний центр» у поточних текстах (історичні факти минулого зберігати коректно!);
   - **не зламати** вже зроблене: палітру navy+gold, новий логотип, розділ «Благодійники», «Instagram та Reels», останні новини FB/IG 2026 р., Firebase Auth та схему `firestore.rules`.
2. **Вимкнути розділ «Тестування ПДР»:**
   - прибрати посилання з десктопного й мобільного меню та випадаючого списку;
   - прибрати блок `renderQuizPreview()` із головної сторінки;
   - прибрати/перенаправити маршрут `#quiz` (на головну або на нейтральне повідомлення);
   - прибрати підключення `<script src="quiz-data.js"></script>` з `index.html` (і за потреби `initQuizTopics` з `app.js`), щоб сайт став на ~813 КБ легшим; сам файл `quiz-data.js` можна залишити в репо як резерв (або узгодити видалення).
3. **Перевірити й задеплоїти:**
   - `node --check app.js` + перевірити сумісність `siteNews`/`blocks` із `firestore.rules` (за потреби оновити через `firestore-rules-author` і передеплоїти);
   - перевірити локально в браузері (desktop `1280×800` + mobile `390×844`) — 0 JS-помилок, усі фото `200 OK`, «Тестування ПДР» відсутнє;
   - підняти `stateVersion` у `app.js` до `'mrc-2026-12-v3'`;
   - оновити `PLAN.md`, закомітити й запушити в `origin/main` (автоматично оновить `https://dmrc-4bi.pages.dev` та `https://frostikenator-ux.github.io/delyatyn-mrc/`).
