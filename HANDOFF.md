# HANDOFF — Сайт Делятинського міжшкільного ресурсного центру (ДМРЦ)

Оновлено: 2026-12-29 (коміт `9875d66`)

## Поточний стан проєкту
- **Робоча директорія:** `/Users/a1/Documents/land`
- **GitHub:** `https://github.com/frostikenator-ux/delyatyn-mrc` (гілка `main`, `HEAD` = `9875d66`)
  - Push із цього середовища:
    ```bash
    GH_BIN=/Users/a1/.gemini/config/plugins/github/skills/github/scripts/gh
    git -C /Users/a1/Documents/land -c credential.helper= -c credential.helper="!$GH_BIN auth git-credential" push origin main
    ```
- **Основний хостинг (Cloudflare Pages, автодеплой із `main`):** `https://dmrc-4bi.pages.dev`
- **Резервний хостинг (GitHub Pages):** `https://frostikenator-ux.github.io/delyatyn-mrc/`
- **Node / Firebase CLI:** `/Users/a1/.nvm/versions/node/v20.20.2/bin/node`, `npx -y firebase-tools@13`

## Структура коду
- `index.html` — точка входу з `<div id="app-root"></div>` (винесено з `<body>`, тому `#back-to-top`, `#search-modal`, `#cookie-banner`, `#toast-container`, `#lightbox` зберігаються після рендеру), повні SEO/OG/Twitter мета-теги, JSON-LD `@graph` (`EducationalOrganization`, `WebSite`, `FAQPage`, 7 курсів), `<noscript>`-блок.
- `tailwind.min.css` (`59 КБ`) — скомпільований Tailwind CSS v3 (замінив Play CDN `cdn.tailwindcss.com`) із фірмовою палітрою navy `#0d3156` + gold `#d9b34d` та `safelist`.
- `styles.css` — фірмові стилі, темний режим, `.smart-contain`, `.back-to-top` (`bottom: 100px; right: 28px;`), `cursor: zoom-in` на фото (`pointer` на `.ig-reel-card` і `[data-team-card]`), `pointer-events: none` на `.img-overlay::after`. Кастомний кружечок-курсор (`#custom-cursor`) **видалено**.
- `data.js` (`135 КБ`, `1439` рядків) — статичні дані, перенесені з Jimdo (`DMRC_DOCS`, `BULLYING_*`, `EDU_TESTS`, `JIMDO_RESOURCE_PHOTOS`, `JIMDO_HISTORY_PHOTOS`, `JIMDO_HISTORY_SECTIONS`, `JIMDO_TRAFFICKING_POSTERS`, `JIMDO_MENTAL_PHOTOS`, `JIMDO_CAREER_ITEMS`, `JIMDO_TEACHER_EXTRAS`, `PROCUREMENT_*`, `CYBER_*`, `DIRECTOR_REPORT_SUMMARY`, `JIMDO_NEWS_ARCHIVE`).
- `app.js` (~512 КБ) — фронтенд, маршрутизація за `#hash`, CMS-адмінка, Firebase Auth + Firestore, завантаження фото з ПК у колекцію `media/{mediaId}` (`fbmedia://...`), візуальний редактор фото/кадрування/масштабу/пропорції/висоти банерів, авто-міграція inline base64 фото в `fbmedia://`, `smartFitImages()`.
- `robots.txt`, `sitemap.xml` (`9` URL: головна + 8 PDF), `_headers` (заголовки безпеки + довге кешування `/images/*`, `/docs/*`, `tailwind.min.css`, `styles.css`).
- `images/professions/*.webp` — 7 квадратних піктограм професій `384×384` WebP (у `tractor.webp` напис виправлено на **«ТРАКТОРИСТ»**).
- `images/avatar_default.svg` — нейтральний фірмовий аватар (усі 27 зовнішніх посилань `unsplash.com` видалено).
- `docs/` — 17 локальних PDF (14,22 МБ).
- `images/jimdo/`, `images/ig/` — локальні фотографії (залежності від Jimdo і Unsplash немає).
- `firestore.rules` (270 рядків) — оптимізовані під ліміт 1000 CEL-виразів Firebase (задеплоєні у `mnvk-99dd7`, перевірено через `firebaserules:test` API), `isAdmin()` звужено до UID `OBbFK2rh64cX3yg8MjaHhKolS9t1` (`morozova88natali@gmail.com`). Зміни до `firestore.rules` вносити лише через субагента `firestore-rules-author`.
- `quiz-data.js` (`813 КБ`) — залишено як резерв, **не підключено** в `index.html` (розділ «Тестування ПДР» вимкнено).

## Стан Firebase (`mnvk-99dd7`)
- **Authentication:** увімкнено Email/Password; authorized domains включають `dmrc-4bi.pages.dev` та `frostikenator-ux.github.io`.
- **Адмін:** 1 акаунт (`morozova88natali@gmail.com`, UID `OBbFK2rh64cX3yg8MjaHhKolS9t1`, `emailVerified: false` — тому `email_verified` не вимагається у `isAdmin()`).
- **Firestore:**
  - `sites/mnvk-main` **ІСНУЄ І ПРАЦЮЄ** (`updateTime: 2026-12-29T10:48:15Z`, `32` блоки, `51` новина, `hero:main` → користувацьке фото `fbmedia://m_my8l1ewr_to9ofk`, висота `330px`, `fit: cover`, `pos: 50% 50%`).
  - `media/` містить завантажені фото (13+ документів `image/webp`).
  - `firestore.rules` задеплоєно (версія без переповнення 1000 CEL-виразів).

## Що виконано (останні коміти)
1. `0efdbc8` — Повна міграція контенту зі старого сайту Jimdo (17 PDF, 93 фото, 45 новин 2018–2024, 7 професій, нові розділи `#documents`, `#cyber-safety`, `#occupational-safety`, `#legislation`, `#methodical`, `#procurement`) + вимкнення «Тестування ПДР» (`stateVersion: 'mrc-2026-12-v3'`).
2. `ec52c93` / `c42a275` / `a0994a0` — Візуальний редактор усіх фото з живим прев'ю банерів і завантаженням із ПК через Firestore `media/{mediaId}` (`fbmedia://`).
3. `1fb84c1` — Фікс додавання/завантаження/кадрування фото в редакторі професій (`syncProfEditorFields`, `z-[100000]` + inline `zIndex`, `green`, кнопка «Фото та деталі» у `grid` блоці).
4. `5f7a1bd` — Постійний лайтбокс (`ensureLightbox()`) і глобальна клікабельність усіх публічних фото (`pointer-events: none` на `.img-overlay::after`).
5. `090a5f2` — Можливість змінювати розмір/пропорцію (`ratio` / `height`) кожного банера та аватара на сайті (23 місця рендеру).
6. `bf22783` — Перероблено `#history` за структурою старого сайту Jimdo (`JIMDO_HISTORY_SECTIONS` — опис подій поруч із власним фото, діаграма + статистика 7 293 спеціалістів).
7. `ac8257f` — Додано 7 скачаних квадратних піктограм у `images/professions/*.webp` (`PROFESSION_ICON_MAP` + fallback `ph-bold`).
8. `8ffff8e` — Уся картка в `#administration`, `#teachers` і прев'ю команди на головній клікабельна (`openTeamLightbox`, `Enter`/`Space`).
9. `d692b79` — Повне SEO: `robots.txt`, `sitemap.xml`, мета-теги, OG/Twitter, JSON-LD `@graph`, `<noscript>`, динамічне `updateSEO()` (`noindex` для `#admin`).
10. `7a14739` — Звужено `isAdmin()` за UID, винесено `<div id="app-root">`, видалено всі 27 `unsplash.com`, виправлено `ТРАКТОРИСТ` на `tractor.webp`, скомпільовано `tailwind.min.css`, виділено `data.js`, додано `_headers`.
11. `da9e515` — Фікс `isAdminMode()` для `#admin` автозбереження + авто-міграція `data:image/...` у `fbmedia://` при збереженні в хмару.
12. `942b5f3` — Прибрано `#custom-cursor` + оптимізовано `firestore.rules` під ліміт 1000 CEL-виразів (розблоковано збереження `sites/mnvk-main`!).
13. `9875d66` — Додано `smartFitImages()` / `.smart-contain` (аудит 18 сторінок: `65 → 0` проблем обрізки, ручні `data-custom-media="1"` мають пріоритет), `contain` для QR/плакатів/інфографіки, портретна рамка `max-w-xs` для `block:history`.

## Відкладені завдання / наступні кроки
1. **Пункт 1 SEO (відкладено до підключення власного домену користувачем):**
   - підключити власний домен (напр. `dmrc.if.ua` / `delyatyn-mrc.if.ua`) і оновити `canonical`, `og:url`, `sitemap.xml`, `robots.txt`, JSON-LD;
   - зареєструвати сайт у Google Search Console (відправити `sitemap.xml`) та оновити Google Business Profile (Google Карти);
   - за бажанням перейти з `#hash`-маршрутів на чисті URL (`/history`, `/professions/...`, `/news`) або статичні HTML-точки входу.
2. **Опційне доопрацювання:**
   - за потреби стиснути 3 великі скановані PDF (`docs/kiber-brama-prezentatsiia.pdf` 5,2 МБ, `docs/statut-dmnvk.pdf` 3,2 МБ, `docs/sertyfikat-akredytatsii.pdf` 1,8 МБ) за допомогою Ghostscript або онлайн-компресора;
   - у Firebase Console підтвердити email адміністратора й вимкнути публічну реєстрацію нових користувачів;
   - за бажанням додати редагування текстів `JIMDO_HISTORY_SECTIONS` через адмін-панель;
   - за потреби переглянути `max-w-xs` на портреті В. Л. Сергєєва на головній (зроблено після скріншоту `opt_history_home.png`).
