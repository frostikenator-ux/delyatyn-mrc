// Firebase конфігурація
const firebaseConfig = {
    apiKey: "AIzaSyDp1bZhtT0WwkleQH_OMZxjrMQHZMdp5d8",
    authDomain: "mnvk-99dd7.firebaseapp.com",
    projectId: "mnvk-99dd7",
    storageBucket: "mnvk-99dd7.firebasestorage.app",
    messagingSenderId: "218962697155",
    appId: "1:218962697155:web:b6f3848634ba717e8efb76",
    measurementId: "G-S4HKE9ZY19"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Глобальний стан додатку (CMS)
const DEFAULT_BENEFACTORS_BLOCK = {
    id: "benefactors",
    type: "benefactors",
    title: "Благодійники",
    visible: true,
    data: {
        heading: "Благодійники та партнери",
        subheading: "Щиро дякуємо кожному, хто допомагає розвивати практичне навчання, майстерні та можливості для молоді Делятинського МРЦ.",
        ctaHeading: "Хочете допомогти? Натискай тут!",
        ctaText: "Ми відкриті до прозорої співпраці з бізнесом, випускниками, волонтерами та міжнародними партнерами. Долучайтеся до розвитку сучасної професійної освіти в нашій громаді.",
        items: [
            {
                name: "Місцевий бізнес та підприємці",
                category: "Партнери громади",
                desc: "Підтримка витратними матеріалами, інструментами та обладнанням для практичних занять і майстерень.",
                icon: "ph-storefront"
            },
            {
                name: "Випускники центру",
                category: "Спільнота випускників",
                desc: "Наставництво для учнів, консультації з автосправи та посильна допомога в оновленні навчальної бази.",
                icon: "ph-graduation-cap"
            },
            {
                name: "Волонтерські та громадські ініціативи",
                category: "Громадська підтримка",
                desc: "Спільні освітні заходи, психологічна підтримка молоді та зміцнення безпеки освітнього простору.",
                icon: "ph-hand-heart"
            },
            {
                name: "Батьки та друзі закладу",
                category: "Щоденна турбота",
                desc: "Участь у благоустрої, організації конкурсів професійної майстерності та розвитку умов навчання.",
                icon: "ph-users-three"
            }
        ]
    }
};

function getFacebookPageUrl() {
    const raw = (appState.settings && appState.settings.facebook ? appState.settings.facebook : '').trim();
    return raw && /^https?:\/\//i.test(raw) ? raw : 'https://www.facebook.com/delyatynmnvk';
}

function getFacebookEmbedUrl(height = 560) {
    const pageUrl = getFacebookPageUrl();
    return `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(pageUrl)}&tabs=timeline&width=500&height=${height}&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true&appId`;
}

function getInstagramUrl() {
    const raw = (appState.settings && appState.settings.instagram ? appState.settings.instagram : '').trim();
    return raw && /^https?:\/\//i.test(raw) ? raw : 'https://www.instagram.com/delyatyn_dmrc/';
}

const NEWS_SOURCE_LINKS = {
    fb1: 'https://www.facebook.com/reel/1646600453389698/',
    fb2: 'https://www.facebook.com/reel/1156121210661284/',
    fb3: 'https://www.facebook.com/reel/2094278281326889/',
    fb4: 'https://www.facebook.com/reel/40706014895679118/',
    ig5: 'https://www.instagram.com/delyatyn_dmrc/reel/Df1jKi8I-Ai/',
    ig6: 'https://www.instagram.com/delyatyn_dmrc/reel/De81e0Io4GV/'
};

const INSTAGRAM_REELS = [
    { id: 'DhXhM1KoWuT', cover: 'images/ig/christmas_dec25.jpg', title: 'Різдвяне привітання від колективу ДМРЦ', date: '25 груд. 2026' },
    { id: 'DgPIftDIClY', cover: 'images/ig/reel_5.jpg', title: 'Зустріч з Університетом Короля Данила', date: '26 лист. 2026' },
    { id: 'Df1jKi8I-Ai', cover: 'images/ig/reel_8.jpg', title: 'Актуальна підготовка за ПДР 2026', date: '17 лист. 2026' },
    { id: 'De81e0Io4GV', cover: 'images/ig/masterclass.jpg', title: 'Майстер-клас для учнів 4-го класу', date: '26 жовт. 2026' }
];

window.playInstagramReel = function(btn, reelId) {
    const card = btn.closest('.ig-reel-card');
    if (!card || !/^[A-Za-z0-9_-]+$/.test(reelId)) return;
    card.innerHTML = `<iframe src="https://www.instagram.com/reel/${reelId}/embed/" class="w-full h-full border-0 bg-white" allowfullscreen loading="lazy" title="Instagram Reel ${reelId}"></iframe>`;
};

function escapeAttr(val) {
    return String(val || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// === СИСТЕМА РЕДАГУВАННЯ ФОТО ТА КАДРУВАННЯ (100% сумісна з firestore.rules) ===
function getMediaOverrides() {
    const g = appState.blocks && appState.blocks.find(b => b.id === 'gallery' || b.type === 'gallery');
    if (!g || !g.data || typeof g.data.mediaOverrides !== 'object' || !g.data.mediaOverrides) return {};
    return g.data.mediaOverrides;
}

function ensureMediaOverrides() {
    let g = appState.blocks && appState.blocks.find(b => b.id === 'gallery' || b.type === 'gallery');
    if (!g) return null;
    if (!g.data || typeof g.data !== 'object') g.data = {};
    if (!g.data.mediaOverrides || typeof g.data.mediaOverrides !== 'object') g.data.mediaOverrides = {};
    return g.data.mediaOverrides;
}

const FBMEDIA_RE = /^fbmedia:\/\/([A-Za-z0-9_-]{4,80})$/;
const EMPTY_IMG_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
window._fbMediaCache = window._fbMediaCache || {};
window._fbMediaInflight = window._fbMediaInflight || {};

function isSafeMediaUrl(url) {
    if (url === '') return true;
    if (typeof url !== 'string' || url.length > 500) return false;
    return /^https?:\/\//i.test(url) || FBMEDIA_RE.test(url) || (/^images\/[A-Za-z0-9/_.-]+$/.test(url) && !url.includes('..'));
}

function getFbMediaId(url) {
    const m = typeof url === 'string' ? url.match(FBMEDIA_RE) : null;
    return m ? m[1] : null;
}

function resolveImgSrc(url) {
    const id = getFbMediaId(url);
    if (!id) return url || '';
    return window._fbMediaCache[id] || EMPTY_IMG_PIXEL;
}

function imgSrcAttrs(url) {
    const id = getFbMediaId(url);
    if (!id) {
        const safe = escapeAttr(url || '');
        return `src="${safe}" data-full-src="${safe}"`;
    }
    const cached = window._fbMediaCache[id];
    const disp = escapeAttr(cached || EMPTY_IMG_PIXEL);
    return `src="${disp}" data-full-src="${disp}" data-fbmedia="${id}"`;
}

window.hydrateFbMedia = async function(rootEl) {
    const scope = rootEl || document;
    const nodes = Array.from(scope.querySelectorAll('img[data-fbmedia]'));
    if (!nodes.length) return;
    const ids = [...new Set(nodes.map(n => n.getAttribute('data-fbmedia')).filter(Boolean))];
    await Promise.all(ids.map(async id => {
        if (window._fbMediaCache[id]) return window._fbMediaCache[id];
        if (!window._fbMediaInflight[id]) {
            window._fbMediaInflight[id] = db.collection('media').doc(id).get()
                .then(snap => {
                    const dataUrl = snap.exists && snap.data() ? snap.data().dataUrl : '';
                    if (dataUrl && /^data:image\/(jpeg|png|webp);base64,/.test(dataUrl)) {
                        window._fbMediaCache[id] = dataUrl;
                    }
                    return window._fbMediaCache[id] || '';
                })
                .catch(err => {
                    console.error('fbmedia load error:', id, err);
                    return '';
                })
                .finally(() => { delete window._fbMediaInflight[id]; });
        }
        return window._fbMediaInflight[id];
    }));
    nodes.forEach(img => {
        const id = img.getAttribute('data-fbmedia');
        const dataUrl = window._fbMediaCache[id];
        if (dataUrl && img.getAttribute('src') !== dataUrl) {
            img.src = dataUrl;
            img.setAttribute('data-full-src', dataUrl);
            img.style.display = 'block';
        }
    });
};

// Стиснення фото в браузері (Canvas -> WebP/JPEG <= 520 КБ base64)
async function compressImageFile(file, maxDim = 1200) {
    if (!file || !String(file.type || '').startsWith('image/')) {
        throw new Error('Оберіть файл зображення (JPG, PNG або WebP).');
    }
    if (file.type === 'image/svg+xml') {
        throw new Error('Формат SVG не підтримується з міркувань безпеки. Використайте JPG, PNG або WebP.');
    }
    if (file.size > 20 * 1024 * 1024) {
        throw new Error('Файл занадто великий (макс. 20 МБ).');
    }
    let bitmap;
    let revokeUrl = '';
    try {
        if (typeof createImageBitmap === 'function') {
            bitmap = await createImageBitmap(file);
        } else {
            throw new Error('no createImageBitmap');
        }
    } catch (_) {
        const objUrl = URL.createObjectURL(file);
        revokeUrl = objUrl;
        bitmap = await new Promise((resolve, reject) => {
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => reject(new Error('Не вдалося прочитати зображення. Спробуйте JPG або PNG.'));
            im.src = objUrl;
        });
    }
    try {
        const srcW = bitmap.width || bitmap.naturalWidth;
        const srcH = bitmap.height || bitmap.naturalHeight;
        if (!srcW || !srcH) throw new Error('Порожнє зображення.');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const formats = file.type === 'image/png' ? ['image/webp', 'image/jpeg', 'image/png'] : ['image/webp', 'image/jpeg'];
        const dimSteps = [maxDim, Math.min(maxDim, 900), Math.min(maxDim, 700)];
        const qualities = [0.82, 0.72, 0.60, 0.48];
        for (const dim of dimSteps) {
            const ratio = Math.min(1, dim / Math.max(srcW, srcH));
            canvas.width = Math.max(1, Math.round(srcW * ratio));
            canvas.height = Math.max(1, Math.round(srcH * ratio));
            for (const mime of formats) {
                for (const q of (mime === 'image/png' ? [undefined] : qualities)) {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
                    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL(mime, q);
                    if (dataUrl.startsWith(`data:${mime};base64,`) && dataUrl.length <= 520000) {
                        return { dataUrl, mimeType: mime, width: canvas.width, height: canvas.height, origBytes: file.size };
                    }
                }
            }
        }
        throw new Error('Не вдалося стиснути фото до ліміту Firestore. Спробуйте менше зображення.');
    } finally {
        if (bitmap && typeof bitmap.close === 'function') bitmap.close();
        if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    }
}

window.uploadImageFileToFirestore = async function(file, maxDim = 1200) {
    if (!auth.currentUser || !passwordVerified) {
        throw new Error('Спочатку увійдіть як адміністратор (Firebase Auth), щоб завантажувати фото в хмару.');
    }
    const comp = await compressImageFile(file, maxDim);
    const id = 'm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    await db.collection('media').doc(id).set({
        dataUrl: comp.dataUrl,
        mimeType: comp.mimeType,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    window._fbMediaCache[id] = comp.dataUrl;
    const kbOrig = Math.max(1, Math.round(comp.origBytes / 1024));
    const kbNew = Math.max(1, Math.round((comp.dataUrl.length * 0.75) / 1024));
    return { ref: `fbmedia://${id}`, dataUrl: comp.dataUrl, kbOrig, kbNew, width: comp.width, height: comp.height };
};

window.uploadFieldImage = async function(input, fieldId, previewId, maxDim = 1200) {
    const file = input && input.files ? input.files[0] : null;
    if (!file) return;
    const label = input.closest('label');
    const prevHtml = label ? label.querySelector('span')?.textContent : '';
    if (label && label.querySelector('span')) label.querySelector('span').textContent = 'Завантаження...';
    try {
        const res = await uploadImageFileToFirestore(file, maxDim);
        const field = document.getElementById(fieldId);
        const preview = document.getElementById(previewId);
        if (field) { field.value = res.ref; field.dispatchEvent(new Event('input')); }
        if (preview) {
            preview.src = res.dataUrl;
            preview.setAttribute('data-full-src', res.dataUrl);
            preview.setAttribute('data-fbmedia', getFbMediaId(res.ref) || '');
            preview.style.display = 'block';
        }
        showToast(`Фото завантажено (${res.kbOrig} КБ → ${res.kbNew} КБ)`, 'success');
    } catch (e) {
        console.error('Upload error:', e);
        showToast(e.message || 'Помилка завантаження фото', 'error');
    } finally {
        input.value = '';
        if (label && label.querySelector('span') && prevHtml) label.querySelector('span').textContent = prevHtml;
    }
};

function parsePosXY(pos) {
    const m = String(pos || '50% 50%').trim().match(/^(\d{1,3}(?:\.\d+)?)%\s+(\d{1,3}(?:\.\d+)?)%$/);
    if (m) {
        return {
            x: Math.max(0, Math.min(100, Math.round(parseFloat(m[1])))),
            y: Math.max(0, Math.min(100, Math.round(parseFloat(m[2]))))
        };
    }
    const low = String(pos || '').toLowerCase();
    return {
        x: low.includes('left') ? 0 : low.includes('right') ? 100 : 50,
        y: low.includes('top') ? 0 : low.includes('bottom') ? 100 : 50
    };
}

const ALLOWED_RATIOS = ['16 / 9', '16 / 10', '4 / 3', '3 / 2', '1 / 1', '4 / 5', '9 / 16'];

function getMediaBoxCss(slotKey, square = false) {
    const ov = getMediaOverrides()[slotKey];
    if (!ov) return '';
    if (ov.ratio && ALLOWED_RATIOS.includes(ov.ratio)) {
        return `aspect-ratio:${ov.ratio};height:auto;`;
    }
    const h = parseInt(ov.height, 10);
    if (!isNaN(h) && h >= 80 && h <= 900) {
        return square ? `width:${h}px;height:${h}px;` : `height:${h}px;`;
    }
    return '';
}

function mediaBoxAttr(slotKey, square = false) {
    const css = getMediaBoxCss(slotKey, square);
    return css ? ` style="${css}"` : '';
}

function getMediaCfg(slotKey, fallbackUrl, defaultPos = '50% 50%', defaultFit = 'cover') {
    const ov = getMediaOverrides()[slotKey] || {};
    const url = (ov.url !== undefined && isSafeMediaUrl(ov.url) && ov.url !== '') ? ov.url : (fallbackUrl || '');
    const pos = typeof ov.pos === 'string' && ov.pos.trim() ? ov.pos.trim() : defaultPos;
    const fit = (ov.fit === 'contain' || ov.fit === 'cover') ? ov.fit : defaultFit;
    const scaleNum = parseFloat(ov.scale);
    const scale = (!isNaN(scaleNum) && scaleNum >= 1 && scaleNum <= 2) ? Math.round(scaleNum * 100) / 100 : 1;
    const ratio = (ov.ratio && ALLOWED_RATIOS.includes(ov.ratio)) ? ov.ratio : 'auto';
    const hNum = parseInt(ov.height, 10);
    const height = (!isNaN(hNum) && hNum >= 80 && hNum <= 900) ? hNum : 0;
    const transform = scale > 1 ? `transform:scale(${scale});transform-origin:${pos};` : '';
    const style = `object-fit:${fit};object-position:${pos};${transform}`;
    return { url, pos, fit, scale, ratio, height, style, isCustom: !!getMediaOverrides()[slotKey] };
}

function mediaImgAttrs(slotKey, fallbackUrl, defaultPos = '50% 50%', defaultFit = 'cover', includeBox = false) {
    const c = getMediaCfg(slotKey, fallbackUrl, defaultPos, defaultFit);
    const box = includeBox ? getMediaBoxCss(slotKey, false) : '';
    return `${imgSrcAttrs(c.url)} style="${c.style}${box}"`;
}

const PROFESSION_ICON_MAP = {
    'ph-steering-wheel': 'images/professions/driver.webp',
    'ph-scissors': 'images/professions/tailor.webp',
    'ph-desktop': 'images/professions/operator.webp',
    'ph-ruler': 'images/professions/carpenter.webp',
    'ph-tractor': 'images/professions/tractor.webp',
    'ph-sparkle': 'images/professions/hairdresser.webp',
    'ph-shopping-cart': 'images/professions/seller.webp'
};

function getProfessionIconImg(item) {
    if (!item) return '';
    if (item.icon && PROFESSION_ICON_MAP[item.icon]) return PROFESSION_ICON_MAP[item.icon];
    const t = String(item.title || '').toLowerCase();
    if (t.includes('водій')) return 'images/professions/driver.webp';
    if (t.includes('кравець') || t.includes('швейн')) return 'images/professions/tailor.webp';
    if (t.includes('оператор')) return 'images/professions/operator.webp';
    if (t.includes('столяр')) return 'images/professions/carpenter.webp';
    if (t.includes('трактор')) return 'images/professions/tractor.webp';
    if (t.includes('перукар')) return 'images/professions/hairdresser.webp';
    if (t.includes('продавець') || t.includes('торгів')) return 'images/professions/seller.webp';
    return '';
}

// Збирає каталог усіх фотографій на сайті для вкладки «Фото та кадрування»
function collectAllMediaSlots() {
    const slots = [];
    const add = (key, group, label, url, aspect = 'aspect-[16/10]', defaultPos = '50% 50%', defaultFit = 'cover') => {
        if (!url && key !== 'hero:main') return;
        slots.push({ key, group, label, url: url || '', aspect, defaultPos, defaultFit });
    };

    // 1. Hero
    add('hero:main', 'Hero', 'Головне фото (Hero)', 'images/ig/pdr_desk.jpg', 'aspect-[4/5]', '50% 0%', 'cover');

    // 2. Свіжі новини + Архів
    (appState.siteNews || []).forEach(n => {
        const isArch = String(n.id || '').startsWith('jimdo-');
        add(`news:${n.id}`, isArch ? 'Архів новин' : 'Новини 2026', `${n.date} — ${n.title}`, n.imgUrl, 'aspect-[16/10]', '50% 0%', 'cover');
    });

    // 3. Instagram Reels
    (INSTAGRAM_REELS || []).forEach(r => {
        add(`ig:${r.id}`, 'Instagram Reels', `${r.title} (${r.date})`, r.cover, 'aspect-[9/16]', '50% 0%', 'cover');
    });

    // 4. Галерея
    const galBlock = appState.blocks.find(b => b.type === 'gallery');
    if (galBlock && Array.isArray(galBlock.data.items)) {
        galBlock.data.items.forEach((it, i) => {
            add(`gallery:${i}`, 'Галерея', it.alt || `Фото ${i + 1}`, it.url, 'aspect-[16/10]', '50% 0%', 'cover');
        });
    }

    // 5. Адміністрація та Викладачі
    const adminBlock = appState.blocks.find(b => b.id === 'administration');
    if (adminBlock && Array.isArray(adminBlock.data.items)) {
        adminBlock.data.items.forEach((it, i) => {
            add(`admin:${i}`, 'Адміністрація', `${it.name} (${it.role})`, it.imgUrl, 'aspect-square', '50% 0%', 'cover');
        });
    }
    const teachersBlock = appState.blocks.find(b => b.id === 'teachers');
    if (teachersBlock && Array.isArray(teachersBlock.data.items)) {
        teachersBlock.data.items.forEach((it, i) => {
            add(`teacher:${i}`, 'Викладачі', `${it.name} (${it.role})`, it.imgUrl, 'aspect-square', '50% 0%', 'cover');
        });
    }

    // 6. Випускники та Відгуки
    const gradBlock = appState.blocks.find(b => b.id === 'graduates');
    if (gradBlock && Array.isArray(gradBlock.data.items)) {
        gradBlock.data.items.forEach((it, i) => {
            add(`grad:${i}`, 'Випускники', `${it.name} (${it.profession})`, it.avatar, 'aspect-square', '50% 50%', 'cover');
        });
    }
    (appState.testimonials || []).forEach((it, i) => {
        add(`testimonial:${i}`, 'Відгуки', `${it.name} (${it.role})`, it.avatar, 'aspect-square', '50% 50%', 'cover');
    });

    // 7. Професії
    const profBlock = appState.blocks.find(b => b.type === 'grid');
    if (profBlock && Array.isArray(profBlock.data.items)) {
        profBlock.data.items.forEach((p, pi) => {
            const ic = getProfessionIconImg(p);
            if (ic) add(`proficon:${pi}`, 'Професії', `${p.title} — піктограма`, ic, 'aspect-square', '50% 50%', 'contain');
            const imgs = (p.detail && Array.isArray(p.detail.images)) ? p.detail.images : [];
            imgs.forEach((url, ii) => {
                add(`prof:${pi}:${ii}`, 'Професії', `${p.title} — фото ${ii + 1}`, url, 'aspect-[16/10]', '50% 50%', 'cover');
            });
        });
    }

    // 8. Обкладинки сторінок / статей
    appState.blocks.forEach(b => {
        if (b.type === 'article' && b.data && b.data.imgUrl) {
            add(`block:${b.id}`, 'Сторінки', `${b.title} (головне фото)`, b.data.imgUrl, 'aspect-[16/9]', '50% 50%', 'cover');
        }
    });

    // 9. Архів історії, ресурсів, плакати, ментальне здоров'я, профорієнтація, QR
    JIMDO_HISTORY_PHOTOS.forEach((p, i) => add(`history:${i}`, 'Історія', p.alt, p.url, i >= 3 ? 'aspect-[4/3]' : 'aspect-[4/3]', i === 0 ? '50% 0%' : '50% 50%', i >= 3 ? 'contain' : 'cover'));
    JIMDO_RESOURCE_PHOTOS.forEach((p, i) => add(`resources:${i}`, 'Ресурси', p.alt, p.url, 'aspect-[16/10]', '50% 50%', 'cover'));
    JIMDO_TRAFFICKING_POSTERS.forEach((p, i) => add(`trafficking:${i}`, 'Плакати / Картки', p.alt, p.url, 'aspect-[4/3]', '50% 50%', 'contain'));
    JIMDO_MENTAL_PHOTOS.forEach((p, i) => add(`mental:${i}`, 'Плакати / Картки', p.alt, p.url, 'aspect-[16/10]', '50% 50%', 'cover'));
    JIMDO_CAREER_ITEMS.forEach((c, i) => add(`career:${i}`, 'Плакати / Картки', `Профорієнтація: ${c.title}`, c.img, 'aspect-[16/10]', '50% 50%', 'cover'));
    add('cyber:qr', 'Плакати / Картки', 'Кібер Брама — QR-код', CYBER_QR_IMG, 'aspect-square', '50% 50%', 'contain');

    return slots;
}

window._mediaActiveGroup = 'Усі';
window._mediaSearchQuery = '';

window.filterMediaTab = function(group) {
    window._mediaActiveGroup = group || 'Усі';
    renderMediaManager();
};

window.searchMediaTab = function(q) {
    window._mediaSearchQuery = String(q || '').toLowerCase().trim();
    renderMediaManager();
};

window.renderMediaManager = function() {
    const host = document.getElementById('media-manager-root');
    if (!host) return;
    const allSlots = collectAllMediaSlots();
    const groups = ['Усі', ...new Set(allSlots.map(s => s.group))];
    const q = window._mediaSearchQuery || '';
    const ag = window._mediaActiveGroup || 'Усі';
    const overrides = getMediaOverrides();
    const filtered = allSlots.filter(s => {
        if (ag !== 'Усі' && s.group !== ag) return false;
        if (q && !(s.label.toLowerCase().includes(q) || s.group.toLowerCase().includes(q) || s.url.toLowerCase().includes(q) || s.key.toLowerCase().includes(q))) return false;
        return true;
    });
    const customCount = Object.keys(overrides).length;
    host.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div class="text-sm text-slate-600">Всього фото-слотів: <strong>${allSlots.length}</strong> • Змінено вручну: <strong class="text-primary-700">${customCount}</strong></div>
            <input type="search" value="${esc(window._mediaSearchQuery || '')}" oninput="searchMediaTab(this.value)" placeholder="Пошук по блоку, назві або шляху..." class="w-full md:w-72 border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500">
        </div>
        <div class="flex flex-wrap gap-1.5 mb-5">
            ${groups.map(g => {
                const cnt = g === 'Усі' ? allSlots.length : allSlots.filter(s => s.group === g).length;
                const active = g === ag;
                return `<button type="button" onclick="filterMediaTab('${escapeAttr(g)}')" class="px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${active ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${esc(g)} (${cnt})</button>`;
            }).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${filtered.map(s => {
                const c = getMediaCfg(s.key, s.url, s.defaultPos, s.defaultFit);
                const { x, y } = parsePosXY(c.pos);
                return `
                <div class="rounded-2xl border ${c.isCustom ? 'border-gold-500/80 bg-gold-50/30' : 'border-slate-200 bg-white'} overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
                    <div class="relative h-40 bg-slate-100 overflow-hidden cursor-pointer" onclick="openMediaEditor('${escapeAttr(s.key)}')">
                        <img ${imgSrcAttrs(c.url)} alt="${escapeAttr(s.label)}" class="w-full h-full" style="${c.style}" loading="lazy">
                        <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[10px] font-bold">${esc(s.group)}</span>
                        ${c.isCustom ? `<span class="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-gold-500 text-primary-900 text-[10px] font-black">Змінено</span>` : ''}
                    </div>
                    <div class="p-3 flex-1 flex flex-col">
                        <p class="text-xs font-bold text-slate-800 line-clamp-2 mb-1">${esc(s.label)}</p>
                        <p class="text-[11px] text-slate-400 font-medium mb-2">${esc(getMediaPlacements(s).map(p => p.size).join(' · '))}${c.ratio !== 'auto' ? ` • ${c.ratio.replace(/\s+/g,'')}` : (c.height ? ` • H:${c.height}px` : '')} • X:${x}% • Y:${y}% • ${c.fit}${c.scale > 1 ? ` • ${Math.round(c.scale*100)}%` : ''}</p>
                        <button type="button" onclick="openMediaEditor('${escapeAttr(s.key)}')" class="mt-auto w-full py-2 rounded-xl bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5">
                            <i class="ph-bold ph-crop"></i> Налаштувати / Замінити
                        </button>
                    </div>
                </div>`;
            }).join('') || '<p class="col-span-full text-center text-slate-400 py-8 text-sm">Нічого не знайдено</p>'}
        </div>`;
    hydrateFbMedia(host);
};

function syncMediaUrlBack(slotKey, newUrl) {
    if (!newUrl && slotKey !== 'hero:main') return;
    if (slotKey.startsWith('block:')) {
        const b = appState.blocks.find(x => x.id === slotKey.slice(6));
        if (b && b.data) b.data.imgUrl = newUrl;
    } else if (slotKey.startsWith('news:')) {
        const n = appState.siteNews.find(x => x.id === slotKey.slice(5));
        if (n) n.imgUrl = newUrl;
    } else if (slotKey.startsWith('gallery:')) {
        const i = parseInt(slotKey.slice(8), 10);
        const g = appState.blocks.find(x => x.type === 'gallery');
        if (g && g.data.items && g.data.items[i]) g.data.items[i].url = newUrl;
    } else if (slotKey.startsWith('admin:')) {
        const i = parseInt(slotKey.slice(6), 10);
        const b = appState.blocks.find(x => x.id === 'administration');
        if (b && b.data.items && b.data.items[i]) b.data.items[i].imgUrl = newUrl;
    } else if (slotKey.startsWith('teacher:')) {
        const i = parseInt(slotKey.slice(8), 10);
        const b = appState.blocks.find(x => x.id === 'teachers');
        if (b && b.data.items && b.data.items[i]) b.data.items[i].imgUrl = newUrl;
    } else if (slotKey.startsWith('grad:')) {
        const i = parseInt(slotKey.slice(5), 10);
        const b = appState.blocks.find(x => x.id === 'graduates');
        if (b && b.data.items && b.data.items[i]) b.data.items[i].avatar = newUrl;
    } else if (slotKey.startsWith('testimonial:')) {
        const i = parseInt(slotKey.slice(12), 10);
        if (appState.testimonials && appState.testimonials[i]) appState.testimonials[i].avatar = newUrl;
    } else if (slotKey.startsWith('prof:')) {
        const parts = slotKey.split(':');
        const pi = parseInt(parts[1], 10);
        const ii = parseInt(parts[2], 10);
        const pb = appState.blocks.find(x => x.type === 'grid');
        if (pb && pb.data.items && pb.data.items[pi] && pb.data.items[pi].detail && Array.isArray(pb.data.items[pi].detail.images)) {
            pb.data.items[pi].detail.images[ii] = newUrl;
        }
    }
}

function getMediaPlacements(slot) {
    const k = slot.key || '';
    if (k === 'hero:main') {
        return [{ label: 'Hero Desktop (592×550)', ratio: '592 / 550', round: 'rounded-2xl', size: '592×550', overlay: 'hero' }];
    }
    if (k.startsWith('news:')) {
        const isArch = k.startsWith('news:jimdo-');
        if (isArch) {
            return [
                { label: 'Картка архіву (390×176)', ratio: '390 / 176', round: 'rounded-xl', size: '390×176', overlay: 'badge' },
                { label: 'Модалка статті (672×288)', ratio: '672 / 288', round: 'rounded-xl', size: '672×288' }
            ];
        }
        return [
            { label: 'Головна — картка (316×192)', ratio: '316 / 192', round: 'rounded-xl', size: '316×192', overlay: 'badge' },
            { label: 'Сторінка #news (340×224)', ratio: '340 / 224', round: 'rounded-xl', size: '340×224', overlay: 'badge' },
            { label: 'Модалка статті (672×288)', ratio: '672 / 288', round: 'rounded-xl', size: '672×288' }
        ];
    }
    if (k.startsWith('ig:')) {
        return [{ label: 'Instagram Reel (9:16)', ratio: '9 / 16', round: 'rounded-2xl', size: '9:16', overlay: 'reel' }];
    }
    if (k.startsWith('gallery:')) {
        return [{ label: 'Галерея (390×256)', ratio: '390 / 256', round: 'rounded-xl', size: '390×256' }];
    }
    if (k.startsWith('admin:')) {
        return [
            { label: 'Круглий портрет (128×128)', ratio: '1 / 1', round: 'rounded-full', size: '1:1 круг' },
            { label: 'Картка на головній (80×80)', ratio: '1 / 1', round: 'rounded-xl', size: '1:1' }
        ];
    }
    if (k.startsWith('teacher:')) {
        return [
            { label: 'Сторінка #teachers (96×96)', ratio: '1 / 1', round: 'rounded-2xl', size: '1:1' },
            { label: 'Картка на головній (80×80)', ratio: '1 / 1', round: 'rounded-xl', size: '1:1' }
        ];
    }
    if (k.startsWith('grad:') || k.startsWith('testimonial:')) {
        return [{ label: 'Круглий аватар (1:1)', ratio: '1 / 1', round: 'rounded-full', size: '1:1 круг' }];
    }
    if (k.startsWith('block:')) {
        const bid = k.slice(6);
        const isSplit = ['history', 'resources', 'traffic-rules', 'car-structure', 'road-safety'].includes(bid);
        return isSplit
            ? [{ label: 'Секція з текстом (576×400)', ratio: '576 / 400', round: 'rounded-2xl', size: '576×400' }]
            : [{ label: 'Широкий банер сторінки (832×400)', ratio: '832 / 400', round: 'rounded-2xl', size: '832×400' }];
    }
    if (k.startsWith('prof:')) {
        return [{ label: 'Галерея професії (310×224)', ratio: '310 / 224', round: 'rounded-xl', size: '310×224' }];
    }
    if (k.startsWith('history:')) {
        return [{ label: 'Архів історії (390×224)', ratio: '390 / 224', round: 'rounded-xl', size: '390×224' }];
    }
    if (k.startsWith('resources:')) {
        return [{ label: 'Фото ресурсів (390×208)', ratio: '390 / 208', round: 'rounded-xl', size: '390×208' }];
    }
    if (k.startsWith('career:')) {
        return [{ label: 'Картка профорієнтації (410×176)', ratio: '410 / 176', round: 'rounded-xl', size: '410×176' }];
    }
    if (k.startsWith('mental:')) {
        return [{ label: 'Фото заняття (410×288)', ratio: '410 / 288', round: 'rounded-xl', size: '410×288' }];
    }
    if (k.startsWith('trafficking:')) {
        return [{ label: 'Плакат (повний розмір)', ratio: '4 / 3', round: 'rounded-xl', size: '4:3' }];
    }
    if (k === 'cyber:qr') {
        return [{ label: 'QR-код (192×192)', ratio: '1 / 1', round: 'rounded-xl', size: '1:1' }];
    }
    return [{ label: 'Прев’ю (16:10)', ratio: '16 / 10', round: 'rounded-xl', size: '16:10' }];
}

window.openMediaEditor = function(slotKey, fallbackUrl = '', labelOverride = '') {
    const slot = collectAllMediaSlots().find(s => s.key === slotKey) || {
        key: slotKey, group: 'Фото', label: labelOverride || slotKey, url: fallbackUrl, aspect: 'aspect-[16/10]', defaultPos: '50% 50%', defaultFit: 'cover'
    };
    const placements = getMediaPlacements(slot);
    const activePl = placements[0];
    const cfg = getMediaCfg(slotKey, slot.url || fallbackUrl, slot.defaultPos, slot.defaultFit);
    const initXY = parsePosXY(cfg.pos);
    const localChoices = [...new Set(collectAllMediaSlots().map(s => s.url).filter(u => u && u.startsWith('images/')))].sort();

    document.getElementById('media-editor-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'media-editor-modal';
    modal.className = 'fixed inset-0 z-[100000] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4';
    modal.style.zIndex = '100000';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <span class="text-[10px] font-black uppercase tracking-wider text-primary-600">${esc(slot.group)}</span>
                    <h3 class="text-lg font-bold text-slate-900 truncate">${esc(labelOverride || slot.label)}</h3>
                </div>
                <button type="button" onclick="document.getElementById('media-editor-modal').remove()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"><i class="ph-bold ph-x"></i></button>
            </div>
            <div class="p-6 overflow-y-auto space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    <div class="md:col-span-7 space-y-2.5">
                        <p class="text-xs font-bold text-slate-500">Натисніть або перетягніть точку фокусу (або файл із ПК) — рамка відповідає реальному банеру:</p>
                        ${placements.length > 1 ? `
                        <div class="flex flex-wrap gap-1.5">
                            ${placements.map((pl, idx) => `<button type="button" data-me-pl="${idx}" class="me-pl-btn px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${idx === 0 ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">${esc(pl.label)}</button>`).join('')}
                        </div>` : `<p class="text-[11px] font-bold text-primary-700 bg-primary-50 inline-flex px-2.5 py-0.5 rounded-full">Формат на сайті: ${esc(activePl.label)}</p>`}
                        <div class="w-full flex items-center justify-center bg-slate-100/80 rounded-2xl p-2 border border-slate-200/70">
                            <div id="me-stage" class="relative w-full max-w-full max-h-[340px] ${activePl.round} overflow-hidden border-2 border-primary-400 bg-slate-200 cursor-crosshair select-none touch-none shadow-md" style="aspect-ratio:${activePl.ratio};${activePl.ratio === '9 / 16' ? 'max-width:190px;' : (activePl.ratio === '1 / 1' ? 'max-width:260px;' : '')}">
                                <img id="me-preview" ${imgSrcAttrs(cfg.url)} alt="" class="w-full h-full pointer-events-none" style="${cfg.style}">
                                <div id="me-crosshair" class="absolute w-7 h-7 -ml-3.5 -mt-3.5 rounded-full border-2 border-white bg-gold-500/80 shadow-lg pointer-events-none ring-2 ring-primary-900/50" style="left:${initXY.x}%;top:${initXY.y}%;"></div>
                                <div id="me-drop-hint" class="hidden absolute inset-0 bg-primary-900/75 text-white flex flex-col items-center justify-center gap-2 font-bold text-sm pointer-events-none"><i class="ph-bold ph-upload-simple text-3xl text-gold-400"></i> Відпустіть файл, щоб завантажити</div>
                            </div>
                        </div>
                    </div>
                    <div class="md:col-span-5 space-y-4">
                        <div>
                            <div class="flex justify-between text-xs font-bold text-slate-600 mb-1"><span>Горизонталь (X)</span><span id="me-x-val">${initXY.x}%</span></div>
                            <input id="me-x" type="range" min="0" max="100" value="${initXY.x}" class="w-full accent-primary-600">
                        </div>
                        <div>
                            <div class="flex justify-between text-xs font-bold text-slate-600 mb-1"><span>Вертикаль (Y)</span><span id="me-y-val">${initXY.y}%</span></div>
                            <input id="me-y" type="range" min="0" max="100" value="${initXY.y}" class="w-full accent-primary-600">
                        </div>
                        <div>
                            <div class="flex justify-between text-xs font-bold text-slate-600 mb-1"><span>Масштаб (Zoom)</span><span id="me-z-val">${Math.round(cfg.scale * 100)}%</span></div>
                            <input id="me-z" type="range" min="100" max="200" step="5" value="${Math.round(cfg.scale * 100)}" class="w-full accent-primary-600">
                        </div>
                        <div>
                            <p class="text-xs font-bold text-slate-600 mb-1.5">Режим відображення</p>
                            <div class="grid grid-cols-2 gap-2">
                                <button type="button" data-me-fit="cover" class="me-fit-btn py-2 rounded-xl text-xs font-bold border ${cfg.fit === 'cover' ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-600 border-slate-200'}">Заповнити (cover)</button>
                                <button type="button" data-me-fit="contain" class="me-fit-btn py-2 rounded-xl text-xs font-bold border ${cfg.fit === 'contain' ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-600 border-slate-200'}">Ціле фото (contain)</button>
                            </div>
                        </div>
                        <div>
                            <p class="text-xs font-bold text-slate-600 mb-1.5">Швидке центрування</p>
                            <div class="flex flex-wrap gap-1.5">
                                <button type="button" data-me-preset="50,0" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-primary-50 text-xs font-bold text-slate-700">Верх</button>
                                <button type="button" data-me-preset="50,50" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-primary-50 text-xs font-bold text-slate-700">Центр</button>
                                <button type="button" data-me-preset="50,100" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-primary-50 text-xs font-bold text-slate-700">Низ</button>
                                <button type="button" data-me-preset="0,50" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-primary-50 text-xs font-bold text-slate-700">Ліво</button>
                                <button type="button" data-me-preset="100,50" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-primary-50 text-xs font-bold text-slate-700">Право</button>
                            </div>
                        </div>
                        <div class="border-t border-slate-100 pt-3 space-y-2.5">
                            <p class="text-xs font-bold text-slate-600">Розмір і пропорція банера</p>
                            <div class="flex flex-wrap gap-1.5">
                                ${[['auto','Авто'],['16 / 9','16:9'],['16 / 10','16:10'],['4 / 3','4:3'],['1 / 1','1:1'],['4 / 5','4:5'],['9 / 16','9:16']].map(([val, lbl]) =>
                                    `<button type="button" data-me-ratio="${val}" class="me-ratio-btn px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${cfg.ratio === val ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">${lbl}</button>`
                                ).join('')}
                            </div>
                            <div>
                                <div class="flex justify-between text-xs font-bold text-slate-600 mb-1"><span>Висота / розмір (px)</span><span id="me-h-val">${cfg.height ? cfg.height + 'px' : 'Авто'}</span></div>
                                <div class="flex items-center gap-2">
                                    <input id="me-h" type="range" min="80" max="900" step="10" value="${cfg.height || 320}" class="flex-1 accent-primary-600">
                                    <button type="button" id="me-h-auto" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-600">Авто</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <p class="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5"><i class="ph-bold ph-browsers text-primary-600"></i> Як виглядатиме на сайті (живе прев’ю всіх банерів):</p>
                    <div class="grid grid-cols-1 ${placements.length === 1 ? 'sm:grid-cols-1 max-w-sm' : (placements.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')} gap-4 items-start">
                        ${placements.map((pl, idx) => `
                        <div class="cursor-pointer group" data-me-pl-card="${idx}">
                            <div class="relative w-full ${pl.round} overflow-hidden border border-slate-200 bg-slate-200 shadow-sm group-hover:border-primary-400 transition-colors" style="aspect-ratio:${pl.ratio};${pl.ratio === '9 / 16' ? 'max-width:130px;margin:0 auto;' : (pl.ratio === '1 / 1' ? 'max-width:130px;margin:0 auto;' : '')}">
                                <img class="me-mini-preview w-full h-full pointer-events-none" ${imgSrcAttrs(cfg.url)} alt="" style="${cfg.style}">
                                ${pl.overlay === 'badge' ? `<span class="absolute top-2 left-2 bg-primary-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">25 груд.</span>` : ''}
                                ${pl.overlay === 'reel' ? `<div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div><span class="absolute bottom-2 left-2 right-2 text-[9px] text-white font-bold line-clamp-2">Назва Reel</span>` : ''}
                                ${pl.overlay === 'hero' ? `<div class="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-slate-900/10 to-transparent"></div>` : ''}
                            </div>
                            <p class="text-[11px] font-bold text-slate-600 mt-1.5 text-center">${esc(pl.label)}</p>
                        </div>`).join('')}
                    </div>
                </div>
                <div class="border-t border-slate-100 pt-4 space-y-3">
                    <div class="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-primary-50/70 border border-primary-100">
                        <label class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm cursor-pointer shadow-sm transition-colors">
                            <i class="ph-bold ph-upload-simple text-base"></i>
                            <span id="me-upload-label">Завантажити фото з ПК</span>
                            <input id="me-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/*" class="hidden">
                        </label>
                        <p id="me-upload-status" class="text-xs text-slate-600 font-medium flex-1 min-w-[180px]">JPG, PNG або WebP — автоматично стискається та зберігається у ваш Firebase (без URL).</p>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">Або шлях / URL зображення</label>
                        <input id="me-url" type="text" value="${escapeAttr(cfg.url)}" placeholder="images/... , https://... або fbmedia://..." class="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 mb-1">Або обрати з локальних фото проєкту</label>
                        <select id="me-local-pick" class="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-slate-50">
                            <option value="">— вибрати існуюче фото —</option>
                            ${localChoices.map(u => `<option value="${escapeAttr(u)}" ${u === cfg.url ? 'selected' : ''}>${esc(u)}</option>`).join('')}
                        </select>
                    </div>
                </div>
            </div>
            <div class="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                <button type="button" id="me-reset-btn" class="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-xs font-bold text-slate-600 transition-colors">Скинути на стандартне</button>
                <div class="flex gap-2">
                    <button type="button" onclick="document.getElementById('media-editor-modal').remove()" class="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-bold">Скасувати</button>
                    <button type="button" id="me-save-btn" class="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold shadow-md flex items-center gap-1.5"><i class="ph-bold ph-check"></i> Зберегти</button>
                </div>
            </div>
        </div>`;
    document.body.appendChild(modal);

    let state = { x: initXY.x, y: initXY.y, z: Math.round(cfg.scale * 100), fit: cfg.fit, url: cfg.url, ratio: cfg.ratio, height: cfg.height, plIdx: 0 };
    const prev = modal.querySelector('#me-preview');
    const miniPrevs = Array.from(modal.querySelectorAll('.me-mini-preview'));
    const cross = modal.querySelector('#me-crosshair');
    const xEl = modal.querySelector('#me-x');
    const yEl = modal.querySelector('#me-y');
    const zEl = modal.querySelector('#me-z');
    const hEl = modal.querySelector('#me-h');
    const urlEl = modal.querySelector('#me-url');
    const stage = modal.querySelector('#me-stage');

    const applyStageSize = () => {
        const pl = placements[state.plIdx] || placements[0];
        const effRatio = state.ratio !== 'auto' ? state.ratio : (pl ? pl.ratio : '16 / 10');
        if (state.ratio !== 'auto') {
            stage.style.aspectRatio = effRatio;
            stage.style.height = '';
            stage.style.maxWidth = (effRatio === '9 / 16') ? '190px' : ((effRatio === '1 / 1' || effRatio === '4 / 5') ? '260px' : '');
        } else if (state.height > 0) {
            const refW = (pl && pl.size && pl.size.includes('×')) ? Math.max(120, parseInt(pl.size.split('×')[0], 10) || 400) : 400;
            stage.style.aspectRatio = `${refW} / ${state.height}`;
            stage.style.height = '';
            stage.style.maxWidth = state.height < 220 ? '100%' : '';
        } else {
            stage.style.aspectRatio = effRatio;
            stage.style.height = '';
            stage.style.maxWidth = effRatio === '9 / 16' ? '190px' : (effRatio === '1 / 1' ? '260px' : '');
        }
        miniPrevs.forEach((im, idx) => {
            const box = im.parentElement;
            const mpl = placements[idx];
            if (!box || !mpl) return;
            if (state.ratio !== 'auto') {
                box.style.aspectRatio = state.ratio;
                box.style.maxWidth = (state.ratio === '9 / 16' || state.ratio === '1 / 1') ? '130px' : '';
                box.style.margin = (state.ratio === '9 / 16' || state.ratio === '1 / 1') ? '0 auto' : '';
            } else if (state.height > 0) {
                const mRefW = (mpl.size && mpl.size.includes('×')) ? Math.max(100, parseInt(mpl.size.split('×')[0], 10) || 320) : 320;
                box.style.aspectRatio = `${mRefW} / ${state.height}`;
                box.style.maxWidth = '';
                box.style.margin = '';
            } else {
                box.style.aspectRatio = mpl.ratio;
                box.style.maxWidth = (mpl.ratio === '9 / 16' || mpl.ratio === '1 / 1') ? '130px' : '';
                box.style.margin = (mpl.ratio === '9 / 16' || mpl.ratio === '1 / 1') ? '0 auto' : '';
            }
        });
    };

    const switchPlacement = (idx) => {
        const pl = placements[idx];
        if (!pl) return;
        state.plIdx = idx;
        stage.className = `relative w-full max-w-full max-h-[340px] ${pl.round} overflow-hidden border-2 border-primary-400 bg-slate-200 cursor-crosshair select-none touch-none shadow-md`;
        applyStageSize();
        modal.querySelectorAll('.me-pl-btn').forEach(b => {
            const on = parseInt(b.dataset.mePl, 10) === idx;
            b.className = 'me-pl-btn px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ' + (on ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100');
        });
    };
    applyStageSize();
    modal.querySelectorAll('.me-pl-btn').forEach(b => b.addEventListener('click', () => switchPlacement(parseInt(b.dataset.mePl, 10))));
    modal.querySelectorAll('[data-me-pl-card]').forEach(c => c.addEventListener('click', () => switchPlacement(parseInt(c.dataset.mePlCard, 10))));

    const syncAllSrcs = (srcVal, fbId) => {
        const list = [prev, ...miniPrevs];
        list.forEach(im => {
            if (fbId) im.setAttribute('data-fbmedia', fbId);
            else im.removeAttribute('data-fbmedia');
            im.src = srcVal;
        });
    };

    const applyPreview = () => {
        const pos = `${state.x}% ${state.y}%`;
        const scale = state.z / 100;
        [prev, ...miniPrevs].forEach(im => {
            im.style.objectFit = state.fit;
            im.style.objectPosition = pos;
            im.style.transformOrigin = pos;
            im.style.transform = scale > 1 ? `scale(${scale})` : '';
        });
        cross.style.left = state.x + '%';
        cross.style.top = state.y + '%';
        modal.querySelector('#me-x-val').textContent = state.x + '%';
        modal.querySelector('#me-y-val').textContent = state.y + '%';
        modal.querySelector('#me-z-val').textContent = state.z + '%';
        xEl.value = state.x;
        yEl.value = state.y;
        zEl.value = state.z;
        modal.querySelectorAll('.me-fit-btn').forEach(b => {
            const on = b.dataset.meFit === state.fit;
            b.className = 'me-fit-btn py-2 rounded-xl text-xs font-bold border ' + (on ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-600 border-slate-200');
        });
        modal.querySelectorAll('.me-ratio-btn').forEach(b => {
            const on = b.dataset.meRatio === state.ratio;
            b.className = 'me-ratio-btn px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ' + (on ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100');
        });
        const hVal = modal.querySelector('#me-h-val');
        if (hVal) hVal.textContent = state.height > 0 ? state.height + 'px' : 'Авто';
        applyStageSize();
    };

    const setFromPointer = (ev) => {
        const rect = stage.getBoundingClientRect();
        const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
        state.x = Math.max(0, Math.min(100, Math.round(((cx - rect.left) / rect.width) * 100)));
        state.y = Math.max(0, Math.min(100, Math.round(((cy - rect.top) / rect.height) * 100)));
        applyPreview();
    };
    let dragging = false;
    stage.addEventListener('pointerdown', e => { dragging = true; stage.setPointerCapture?.(e.pointerId); setFromPointer(e); });
    stage.addEventListener('pointermove', e => { if (dragging) setFromPointer(e); });
    stage.addEventListener('pointerup', () => { dragging = false; });

    xEl.addEventListener('input', () => { state.x = parseInt(xEl.value, 10) || 0; applyPreview(); });
    yEl.addEventListener('input', () => { state.y = parseInt(yEl.value, 10) || 0; applyPreview(); });
    zEl.addEventListener('input', () => { state.z = parseInt(zEl.value, 10) || 100; applyPreview(); });
    if (hEl) hEl.addEventListener('input', () => { state.height = parseInt(hEl.value, 10) || 0; state.ratio = 'auto'; applyPreview(); });
    const hAutoBtn = modal.querySelector('#me-h-auto');
    if (hAutoBtn) hAutoBtn.addEventListener('click', () => { state.height = 0; applyPreview(); });
    modal.querySelectorAll('.me-ratio-btn').forEach(b => b.addEventListener('click', () => {
        state.ratio = b.dataset.meRatio;
        if (state.ratio !== 'auto') state.height = 0;
        applyPreview();
    }));
    modal.querySelectorAll('.me-fit-btn').forEach(b => b.addEventListener('click', () => { state.fit = b.dataset.meFit; applyPreview(); }));
    modal.querySelectorAll('[data-me-preset]').forEach(b => b.addEventListener('click', () => {
        const [px, py] = b.dataset.mePreset.split(',').map(Number);
        state.x = px; state.y = py; applyPreview();
    }));
    const handleMeFile = async (file) => {
        if (!file) return;
        const lbl = modal.querySelector('#me-upload-label');
        const st = modal.querySelector('#me-upload-status');
        if (lbl) lbl.textContent = 'Стиснення й завантаження...';
        if (st) st.textContent = 'Обробка файлу ' + file.name + '...';
        try {
            const maxDim = (slot.group === 'Адміністрація' || slot.group === 'Викладачі' || slot.group === 'Випускники' || slot.group === 'Відгуки') ? 600 : 1200;
            const res = await uploadImageFileToFirestore(file, maxDim);
            state.url = res.ref;
            urlEl.value = res.ref;
            syncAllSrcs(res.dataUrl, getFbMediaId(res.ref) || '');
            state.x = 50; state.y = 50; state.z = 100;
            applyPreview();
            if (st) st.textContent = `✓ Завантажено (${res.width}×${res.height}, ${res.kbOrig} КБ → ${res.kbNew} КБ). Налаштуйте кадр і натисніть «Зберегти».`;
            showToast(`Фото завантажено (${res.kbNew} КБ)`, 'success');
        } catch (err) {
            console.error('PC upload failed:', err);
            if (st) st.textContent = '⚠ ' + (err.message || 'Помилка завантаження');
            showToast(err.message || 'Помилка завантаження', 'error');
        } finally {
            if (lbl) lbl.textContent = 'Завантажити фото з ПК';
        }
    };
    const fileInput = modal.querySelector('#me-file-input');
    if (fileInput) fileInput.addEventListener('change', (e) => { handleMeFile(e.target.files && e.target.files[0]); e.target.value = ''; });
    const dropHint = modal.querySelector('#me-drop-hint');
    stage.addEventListener('dragover', (e) => { e.preventDefault(); if (dropHint) dropHint.classList.remove('hidden'); });
    stage.addEventListener('dragleave', () => { if (dropHint) dropHint.classList.add('hidden'); });
    stage.addEventListener('drop', (e) => {
        e.preventDefault();
        if (dropHint) dropHint.classList.add('hidden');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) handleMeFile(f);
    });

    urlEl.addEventListener('input', () => {
        state.url = urlEl.value.trim();
        const fid = getFbMediaId(state.url);
        if (fid) { syncAllSrcs(resolveImgSrc(state.url), fid); hydrateFbMedia(modal); }
        else { syncAllSrcs(state.url, ''); }
    });
    modal.querySelector('#me-local-pick').addEventListener('change', (e) => {
        if (e.target.value) { urlEl.value = e.target.value; state.url = e.target.value; syncAllSrcs(state.url, ''); }
    });
    hydrateFbMedia(modal);

    modal.querySelector('#me-reset-btn').addEventListener('click', () => {
        const ov = ensureMediaOverrides();
        if (ov) delete ov[slotKey];
        modal.remove();
        triggerAutoSave();
        if (document.getElementById('media-manager-root')) renderMediaManager();
        if (slotKey.startsWith('prof:') && document.getElementById('prof-editor-scroll')) openProfessionsEditor();
        showToast('Скинуто до стандартного центрування', 'success');
    });

    modal.querySelector('#me-save-btn').addEventListener('click', () => {
        const cleanUrl = urlEl.value.trim();
        if (!isSafeMediaUrl(cleanUrl)) {
            showToast('Невірний URL (дозволено https://... або images/...)', 'error');
            return;
        }
        const ov = ensureMediaOverrides();
        if (!ov) { showToast('Блок галереї не знайдено', 'error'); return; }
        const entry = {
            pos: `${state.x}% ${state.y}%`,
            fit: state.fit,
            scale: Math.round(state.z) / 100
        };
        if (state.ratio && state.ratio !== 'auto' && ALLOWED_RATIOS.includes(state.ratio)) entry.ratio = state.ratio;
        else if (state.height >= 80 && state.height <= 900) entry.height = state.height;
        if (cleanUrl && cleanUrl !== slot.url) {
            entry.url = cleanUrl;
            syncMediaUrlBack(slotKey, cleanUrl);
        }
        ov[slotKey] = entry;
        modal.remove();
        triggerAutoSave();
        if (document.getElementById('media-manager-root')) renderMediaManager();
        if (slotKey.startsWith('prof:') && document.getElementById('prof-editor-scroll')) openProfessionsEditor();
        // If opened from block editor, keep input synced
        if (slotKey.startsWith('block:')) {
            const inp = document.getElementById('edit-imgUrl');
            const pr = document.getElementById('img-preview-modal');
            if (inp && cleanUrl) inp.value = cleanUrl;
            if (pr) { if (cleanUrl) { pr.src = resolveImgSrc(cleanUrl); const fid = getFbMediaId(cleanUrl); if (fid) pr.setAttribute('data-fbmedia', fid); } pr.style.objectFit = entry.fit; pr.style.objectPosition = entry.pos; }
        }
        showToast('Налаштування фото збережено', 'success');
    });
};


// === ДАНІ, ПЕРЕНЕСЕНІ ЗІ СТАРОГО САЙТУ (ОФЛАЙН-ЛОКАЛЬНІ РЕСУРСИ) ===
const DMRC_DOCS = [
    {
        "title": "Звіт директора 2025–2026 н.р.",
        "subtitle": "Наталія Морозова (актуальний звіт і фінансовий звіт за 2025 р.)",
        "file": "docs/zvit-dyrektora-2025-2026.pdf",
        "size": "433 КБ",
        "badge": "Новий • 2026",
        "highlight": true
    },
    {
        "title": "Статут закладу",
        "subtitle": "Офіційна редакція (архівна назва в документі: Делятинський МНВК)",
        "file": "docs/statut-dmnvk.pdf",
        "size": "3,3 МБ",
        "badge": "Статут"
    },
    {
        "title": "Виписка з ЄДР",
        "subtitle": "Єдиний державний реєстр юридичних осіб (архівна назва: МНВК)",
        "file": "docs/vypyska-yedr.pdf",
        "size": "283 КБ",
        "badge": "Реєстр"
    },
    {
        "title": "Сертифікат про державну акредитацію",
        "subtitle": "Підготовка водіїв транспортних засобів",
        "file": "docs/sertyfikat-akredytatsii.pdf",
        "size": "1,9 МБ",
        "badge": "Акредитація"
    },
    {
        "title": "Свідоцтво про атестацію",
        "subtitle": "Міністерство освіти і науки України",
        "file": "docs/svidotstvo-atestatsii.pdf",
        "size": "451 КБ",
        "badge": "Атестація"
    },
    {
        "title": "Ліцензія та додаток до ліцензії",
        "subtitle": "МОН України, молоді та спорту України",
        "file": "docs/litsenziia-dodatok.pdf",
        "size": "643 КБ",
        "badge": "Ліцензія"
    }
];
const BULLYING_DOCS_2026 = [
    {
        "title": "Положення про запобігання та протидію насильству",
        "file": "docs/polozhennia-zapobihannia-nasylstvu.pdf",
        "size": "311 КБ"
    },
    {
        "title": "Додаток 1: План заходів із запобігання насильству",
        "file": "docs/nasylstvo-dodatok-1-plan.pdf",
        "size": "70 КБ"
    },
    {
        "title": "Додаток 3: Алгоритм дій при повідомленні про булінг",
        "file": "docs/nasylstvo-dodatok-3-alhorytm.pdf",
        "size": "43 КБ"
    },
    {
        "title": "Додаток 4: Первинне повідомлення про випадок насильства/булінгу",
        "file": "docs/nasylstvo-dodatok-4-povidomlennia.pdf",
        "size": "60 КБ"
    },
    {
        "title": "Про заборону куріння та вживання тютюнових виробів",
        "file": "docs/zaborona-kurinnia.pdf",
        "size": "391 КБ"
    }
];
const BULLYING_DOCS_ARCHIVE = [
    {
        "title": "Діяльність комісії закладу освіти з розгляду випадків булінгу",
        "file": "docs/bulinh-diialnist-komisii.pdf",
        "size": "233 КБ"
    },
    {
        "title": "Порядок застосування заходів виховного впливу",
        "file": "docs/bulinh-zakhody-vp.pdf",
        "size": "346 КБ"
    },
    {
        "title": "Порядок подання та розгляду заяв про випадки булінгу",
        "file": "docs/bulinh-podannia-zaiav.pdf",
        "size": "497 КБ"
    },
    {
        "title": "Порядок реагування на доведені випадки булінгу",
        "file": "docs/bulinh-reahuvannia.pdf",
        "size": "271 КБ"
    },
    {
        "title": "Правила поведінки учнів (архівна назва: ДМНВК)",
        "file": "docs/pravyla-povedinky-uchniv.pdf",
        "size": "180 КБ"
    }
];
const BULLYING_PLAN = [
    {
        "num": "1",
        "title": "Діагностика стану психологічного клімату класу",
        "aud": "10–11 кл.",
        "term": "Вересень / Березень",
        "resp": "Практичний психолог, класні керівники"
    },
    {
        "num": "2",
        "title": "Консультаційна робота з учасниками освітнього процесу",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Практичний психолог, класні керівники"
    },
    {
        "num": "3",
        "title": "Профілактично-просвітницька та корекційно-розвивальна робота",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Практичний психолог, класні керівники"
    },
    {
        "num": "4",
        "title": "Створення морально безпечного освітнього простору",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Класні керівники"
    },
    {
        "num": "5",
        "title": "Круглий стіл «Стоп булінг!»",
        "aud": "10–11 кл.",
        "term": "Грудень",
        "resp": "Заступник директора з НВР, психолог"
    },
    {
        "num": "6",
        "title": "Тренінг «Толерантне спілкування»",
        "aud": "10–11 кл.",
        "term": "Квітень",
        "resp": "Заступник директора з НВР, психолог"
    },
    {
        "num": "7",
        "title": "Зустрічі з представниками поліції («Школа і поліція»)",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Адміністрація закладу"
    },
    {
        "num": "8",
        "title": "Зустрічі зі спеціалістами ЦСССДМ",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Адміністрація закладу"
    }
];
const BULLYING_LINKS = [
    {
        "title": "Вебсайт «Булінг» (StopBullying)",
        "url": "https://www.stopbullying.com.ua/"
    },
    {
        "title": "Безкоштовний онлайн-курс (Дія.Освіта): Кібербулінг для підлітків",
        "url": "https://osvita.diia.gov.ua/courses/cyberbullying"
    },
    {
        "title": "Статистичні дані UNICEF щодо булінгу в Україні",
        "url": "https://www.unicef.org/ukraine/bullying-cyberbylling-teens-Ukraine"
    },
    {
        "title": "Корисні посилання МОН щодо теми антибулінгу",
        "url": "https://mon.gov.ua/ua/osvita/zagalna-serednya-osvita/protidiya-bulingu/korisni-posilannya-shodo-temi-antibulingu"
    },
    {
        "title": "Методичні рекомендації МОН (лист від 18.05.2018 № 1/11-5480)",
        "url": "https://zakon.rada.gov.ua/rada/show/v5480729-18"
    },
    {
        "title": "Посібник «Кодекс безпечного освітнього середовища»",
        "url": "https://drive.google.com/file/d/1XI9gWRNnStvCk7m6cOSLVsrwS51e9_ff/view"
    },
    {
        "title": "Інформаційний довідник «Про булінг для дітей»",
        "url": "https://drive.google.com/file/d/12ndgxyZSeilwN1WKSUtdQzbLWcXb86Sd/view"
    },
    {
        "title": "Інформаційний довідник «Про кібербулінг для дітей»",
        "url": "https://drive.google.com/file/d/18m6PsfUwTVTjF4rk3dNdqXnyvWGt1P3D/view"
    },
    {
        "title": "Плакати для друку «Розпізнай! Розкажи! Розрули!»",
        "url": "https://drive.google.com/drive/folders/1pPMT0Q_WWmVclLtZH8dOAaihsdpx4HEG?usp=drive_link"
    },
    {
        "title": "Безпечна школа — Нік Вуйчич (відео, МОН)",
        "url": "https://mon.gov.ua/ua/osvita/zagalna-serednya-osvita/protidiya-bulingu/bezpechna-shkola-nik-vujchich-video"
    },
    {
        "title": "Відео «Як зупинити булінг: поради для батьків»",
        "url": "https://www.youtube.com/watch?v=pNCvFAOAQco"
    },
    {
        "title": "Відео «Як боротися з булінгом: поради для дітей»",
        "url": "https://www.youtube.com/watch?v=espwzDTLVkE"
    },
    {
        "title": "Відео «Твоє право. Відповідальність за булінг»",
        "url": "https://www.youtube.com/watch?v=e5EMaU3XDng"
    },
    {
        "title": "alyona alyona — відеокліп «Булінг»",
        "url": "https://www.youtube.com/watch?v=aqi0mQOOh50"
    },
    {
        "title": "Pianoбой — «Все що тебе не вбиває»",
        "url": "https://youtu.be/SrPBNOlPmKg"
    }
];
const EDU_TESTS = {
    "pdr": [
        {
            "title": "1. Контрольна робота з ПДР за п.п 1 і 2",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSddS36X7T6GsgBRqkMPLkv_kj8KTe3JWPM1nL_IhrvGXglfbA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSde2jtO9oW7VfxNpOZCxnGKNt0LlpOniwnThtzLDCis6HxKVw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSddS36X7T6GsgBRqkMPLkv_kj8KTe3JWPM1nL_IhrvGXglfbA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSde2jtO9oW7VfxNpOZCxnGKNt0LlpOniwnThtzLDCis6HxKVw/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "2. Контрольна робота з ПДР за п.п 3 - 7",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                }
            ]
        },
        {
            "title": "3. Контрольна робота з ПДР за П.П. 1-7",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "4. Контрольна робота з ПДР \"Попереджувальні знаки\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1WJxhEwwJtx8mCJa2Lv3sNlGGJxf6Ies0_sdkcSCloIk"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1Nfah7EUgrXKjEUDjlXYFiDn35VZ7wLwCo8NSrXYFF8s"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1-_nbnm_7Te4HciAkjrPRxUHJ5zTQp4FjnUy1UFfL3iE"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1KLcb0quD0hxjQPRAAzj7-UtN9hs48G6V4lWFhmnzB2c"
                }
            ]
        },
        {
            "title": "5. Контрольна робота \"Заборонні, наказові, інформаційно-вказівні дорожні знаки\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1J0HhPsAlu57at2co9fCTDu1EiZZxc1QUIrBuiQU6_MA"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1jcMzPST78zcwdv0a9XvGiwWL5Dar6fBQffiM9gQTZjU"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1J0HhPsAlu57at2co9fCTDu1EiZZxc1QUIrBuiQU6_MA"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1jcMzPST78zcwdv0a9XvGiwWL5Dar6fBQffiM9gQTZjU"
                }
            ]
        },
        {
            "title": "6. Контрольна робота \"Дорожня розмітка\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1LYr1rGbXaYPTmKGHd1yjEYthFtFvOXY9bem3-G-F8Cc"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1cEGRGE5YwyDvr8qyR-wFic7op2uMEPrhE8-7QgkQUsA"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1LYr1rGbXaYPTmKGHd1yjEYthFtFvOXY9bem3-G-F8Cc"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1cEGRGE5YwyDvr8qyR-wFic7op2uMEPrhE8-7QgkQUsA"
                }
            ]
        },
        {
            "title": "7. Контрольна робота \"Регулювання дорожнього руху\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1fuZK50EA96R2Rjgt7i3ihkr4V9GIBWGSqWbTx9apiwY"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1h9EvlAGwYSCjIfMHSKV7YEhsCG4ACDVGcvGpHAT_zhE"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1fuZK50EA96R2Rjgt7i3ihkr4V9GIBWGSqWbTx9apiwY"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1h9EvlAGwYSCjIfMHSKV7YEhsCG4ACDVGcvGpHAT_zhE"
                }
            ]
        },
        {
            "title": "8. Контрольна робота пп. 9-11",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfXLadDJ5T-yUKbP54fDQl3_4sOGl9VxlgVhR2llGZSALUT9g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScoABgct7A6zDGpXrUwokJSOCJb9CKQ6nBcXiaCY1Ui8Fao3g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfXLadDJ5T-yUKbP54fDQl3_4sOGl9VxlgVhR2llGZSALUT9g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScoABgct7A6zDGpXrUwokJSOCJb9CKQ6nBcXiaCY1Ui8Fao3g/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "9. Контрольна робота пп. 12-14",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe4TP377j3ux9EZr5m3gMrGhVNadfzs_CllRJxXEnFG9-qp5w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd7dUQY5x4BYuTfMgNW-WA01JCTixSlQWksyHcOfSpp5qhBxg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe4TP377j3ux9EZr5m3gMrGhVNadfzs_CllRJxXEnFG9-qp5w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd7dUQY5x4BYuTfMgNW-WA01JCTixSlQWksyHcOfSpp5qhBxg/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "10. Контрольна робота п. 15",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScKIULocN9WQ34jQqGPixJynuBEjtiPyO7UEvBotlew6Sm5VA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScAKlcBklKi17QQXtjhWfkNHD-95HRUuW6ifA_p2MigXbQttQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScKIULocN9WQ34jQqGPixJynuBEjtiPyO7UEvBotlew6Sm5VA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScAKlcBklKi17QQXtjhWfkNHD-95HRUuW6ifA_p2MigXbQttQ/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "11. Контрольна робота п. 17-20",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScJebIrnHb9otrDkosPCS9KDJEOU_5QpPLq73F_EWxIuqrKaQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScJebIrnHb9otrDkosPCS9KDJEOU_5QpPLq73F_EWxIuqrKaQ/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "12. Контрольна робота П.П. 21-24",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd4skfAFGh-fHlzzgPexecZPBA6QmkqAuXZGdKLrurdS8RV2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeXw9PFvnvLLgOfuN3wpZGWdFBBNSl84DatUzz8j70YwdmGRA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd4skfAFGh-fHlzzgPexecZPBA6QmkqAuXZGdKLrurdS8RV2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeXw9PFvnvLLgOfuN3wpZGWdFBBNSl84DatUzz8j70YwdmGRA/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "13. Контрольна робота П.П. 25-32",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "14. Контрольна робота за білетами 1-15",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScE1sP0jw7QKbUYwaeLBaS0dyjH4j8OwbIjCYwyhIRgo4a6xw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScXTPP9Ic4y3uLtMntDtd078YPB8WQT6A6EHArTfTStCoMM-Q/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeh5B6z3M3_UucchajxLZh9KgG1E_iZ_JCnTzKJOWdz42f60g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdlRslHJAboy7BaopgyhFJfBXYt-FEXJZgeebOw-iWEALwbDg/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "ohrana": [
        {
            "title": "Тести за темою \"Правові та організаційні основи охорони праці\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                }
            ]
        },
        {
            "title": "Тести за темою \"електробезпека та пожежна безпека\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                }
            ]
        },
        {
            "title": "Підсумкові контрольні тести з навчального предмету \"Охорона праці\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScUyJIEPaVApDMXtTmXfvf9zi32gF3bUIfFpI9zMCnUUsj1qA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdDm9p-0LC4A6F4CcSS_SEpKVKPfm8nDVMd1pj3qcU6In2QAw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScUyJIEPaVApDMXtTmXfvf9zi32gF3bUIfFpI9zMCnUUsj1qA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdDm9p-0LC4A6F4CcSS_SEpKVKPfm8nDVMd1pj3qcU6In2QAw/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "obdr": [
        {
            "title": "ОСНОВИ БЕЗПЕКИ ДОРОЖНЬОГО РУХУ",
            "links": [
                {
                    "label": "ПРИЙОМИ БЕЗПЕЧНОГО ГАЛЬМУВАННЯ",
                    "url": "http://ncpn.net.ua/priyomi-galmuvannya-avtomoblem.html"
                },
                {
                    "label": "ДИНАМІЧНИЙ ГАБАРИТ АВТОМОБІЛЯ",
                    "url": "http://ncpn.net.ua/ponyattya-pro-dinamchniy-gabarit-avtomoblya.html"
                }
            ]
        }
    ],
    "budova": [
        {
            "title": "Тести з тем \"КШМ і ГРМ\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeyN1mDGImnKqk3zqnio-OfFbI9uZ4EqwKkeeuvLhEdGmyvfw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeyN1mDGImnKqk3zqnio-OfFbI9uZ4EqwKkeeuvLhEdGmyvfw/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "ТЕсти з теми \"Електрообладнання\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfzsnS8M10l78EzpgkqtHknbGr_g-5WkdfYqYvvKLDJaACf2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScfk0Mra5P1AX8mEEr5dqjKQAlwVGYsTc-dVjXWbLJzAmcx6Q/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfzsnS8M10l78EzpgkqtHknbGr_g-5WkdfYqYvvKLDJaACf2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScfk0Mra5P1AX8mEEr5dqjKQAlwVGYsTc-dVjXWbLJzAmcx6Q/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "Тести з теми СИстеми ДВЗ",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSemDsGJw4YPfFB4IdWZHiF8eSdOmUp7NdF_pHVH0Nz64vRCsA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdRlbpwXoyQJ0jDwckGQIIojJxPmxeuXljfuByIOiFZd_QkGw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSemDsGJw4YPfFB4IdWZHiF8eSdOmUp7NdF_pHVH0Nz64vRCsA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdRlbpwXoyQJ0jDwckGQIIojJxPmxeuXljfuByIOiFZd_QkGw/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "zakon": [
        {
            "title": "Контрольна робота з \"Основ законодавства\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "contest": [
        {
            "title": "Професія водій ТЗ \"категорія \"C\"\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeG6p1z-CinqXfVn_d5rwN1Reu8L0k5Wep-tqtWveBZ90ITvQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfkJUYbLCwjYo1GWG5ZTKqDu9nxnHRKNyWdK0L8QelXAqujqw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd8Ws9K-dIhTN5r92F2KOHXJK7FK4YruRYWnD3LoIEmGyXIkg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSc_z-ALohi3tWETJqDcd1VR4PcSA4DECTjWsjR5BKzSkeepsw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 5",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSed2GuW6_BIJPOp8iRuWWEekUEzWSt6BIaRDbPuo479D2dDXg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 6",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeBtjUUJEI2h46dTQQ8kRAl82pXKRhpLi-SsAUfq8v5KciVUw/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "Професія водій ТЗ \"категорія \"В\"\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfp4VbIdXesgGSniX7J0Tnbpp2VjS1UwqCoGirHhFPHFkRdjA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScLc8OC4z-BVB19xbirXo3LWaloqC2xM5iEZfqcjz55M4l2Rg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSem1ja1amUUnTPdTsohkLGACoqJy3qgAiKXmgtTkG1dTAjohw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdYySOSEgJraKTYUlFN5IqTTD7-6f00EefLXlqWSEfF457pgA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 5",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd67_MilB2oLNEgduf9NpjDQIdbd3yn8tSWlljqHylO1F-j8A/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 6",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSf5S5q11ZuBOUGezr5PxaPMWVMugv8PaF9BHPYsFa7BFj8R4w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 7",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfCBS8Qn8LEtAIt11aBBIGo5S5argiasGFtEk9N85X0EDI64w/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "Професія тракторист",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScIgf0bMMr4RpNKbp7NUcy7t6OCVjGh5g-UKV8kO5fdtkaUFQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe2ve4Qz66JmklQrgW6nNFyh6Mdpnbr_ruiBd-MdvVgepkE3Q/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdw1JUJrURTb-KuEuSRoPKccUX8TJ0s-60ySiwtZYNUGj-CYg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSf4MAf71tnRJulTtgJexB0K2rNmZlE9XgRnkNt-eMuPGI9Ptw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 5",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeaj-on2nbFYOEAYmZzuDlrxY66EEwLVk6j6Yr9KRI_aXEf0g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 6",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe8Qp2PoBZ1tIeG3zVEZxVY_ozu7Uu1I150d6Ke3_TdEGj0Xg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 7",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScJXdEb5DfWkzWqVjFItP1SqkXh6v2L_tKKxWyRPZ6t6XqWHw/viewform?usp=sf_link"
                }
            ]
        }
    ]
};
const JIMDO_RESOURCE_PHOTOS = [
    {
        "url": "images/jimdo/resources/res_01.jpg",
        "alt": "Шкільні автобуси Делятинського МРЦ"
    },
    {
        "url": "images/jimdo/resources/res_02.jpg",
        "alt": "Навчальний автотранспорт центру"
    },
    {
        "url": "images/jimdo/resources/res_03.jpg",
        "alt": "Вантажні навчальні автомобілі"
    },
    {
        "url": "images/jimdo/resources/res_04.jpg",
        "alt": "Навчально-практична база автосправи"
    },
    {
        "url": "images/jimdo/resources/res_05.jpg",
        "alt": "Навчальні автомобілі для категорій «В», «С», «С1»"
    },
    {
        "url": "images/jimdo/resources/res_06.jpg",
        "alt": "Матеріально-технічна база ресурсного центру"
    },
    {
        "url": "images/jimdo/resources/res_07.jpg",
        "alt": "Кабінет та навчальне обладнання"
    },
    {
        "url": "images/jimdo/resources/res_08.jpg",
        "alt": "Тракторна справа — навчальна техніка"
    },
    {
        "url": "images/jimdo/resources/res_09.jpg",
        "alt": "Навчальна майстерня та техніка"
    },
    {
        "url": "images/jimdo/resources/res_10.jpg",
        "alt": "Кабінети професійно-теоретичної підготовки"
    },
    {
        "url": "images/jimdo/resources/res_11.jpg",
        "alt": "Навчальна база для майбутніх водіїв"
    },
    {
        "url": "images/jimdo/resources/res_12.jpg",
        "alt": "Техніка для практичних занять"
    },
    {
        "url": "images/jimdo/resources/res_13.jpg",
        "alt": "Комп’ютерні та навчальні ресурси"
    },
    {
        "url": "images/jimdo/resources/res_14.jpg",
        "alt": "Шкільний транспорт громади"
    },
    {
        "url": "images/jimdo/resources/res_15.jpg",
        "alt": "Матеріальна база центру"
    }
];
const JIMDO_HISTORY_PHOTOS = [
    {
        "url": "images/jimdo/history/sergeyev_1982.jpg",
        "alt": "Директор майстерні Сергєєв В.Л."
    },
    {
        "url": "images/jimdo/history/trade_lesson.jpg",
        "alt": "Урок торгівельної справи (1990-ті роки)"
    },
    {
        "url": "images/jimdo/history/sadjawka_2007.jpg",
        "alt": "Кабінет тракторної справи в Саджавській філії комбінату, 2007 рік"
    },
    {
        "url": "images/jimdo/history/history_4.jpg",
        "alt": "Додаток до ліцензії МОН України (2009 рік)"
    },
    {
        "url": "images/jimdo/history/history_5.jpg",
        "alt": "Динаміка кількості учнів у 2003–2017 роках (архів МНВК)"
    }
];

const JIMDO_HISTORY_SECTIONS = [
    {
        period: "1982–1989",
        title: "Делятинська міжшкільна навчально-виробнича майстерня",
        photoIdx: 0,
        fit: "cover",
        pos: "50% 0%",
        imgClass: "max-w-[280px] mx-auto",
        paragraphs: [
            "Делятинська міжшкільна навчально-виробнича майстерня (МНВМ) була організована 1 вересня 1982 року згідно рішення №420 виконавчого комітету Івано-Франківської обласної Ради народних депутатів від 14 листопада 1980 року «Про створення міжшкільної навчально-виробничої майстерні з автосправи на базі Делятинської середньої школи №2».",
            "Міжшкільна навчально-виробнича майстерня організувалась на базі профілю автосправа при Делятинській СШ №2. У травні 1982 року відбувся перший випуск у кількості 29 учнів, які отримали посвідчення водія транспортних засобів категорії «С». Завідувачем майстернею був призначений молодий педагог Сергєєв Валерій Леонідович, який у подальшому став багаторічним директором Делятинського МНВК (1982–2025).",
            "Зі створенням Делятинської МНВМ для учнів шкіл селища Делятин відкривалася можливість опановувати робітничі професії в процесі трудового навчання. Учні 7–10 класів Делятинської середньої школи №1, Делятинської середньої школи №2 та Делятинської восьмирічної школи у кількості 480 учнів навчалися за профілями: автосправа, меблеве виробництво, столярна справа, виробництво харчових продуктів.",
            "У той час у смт. Делятин потужно працювали Делятинський лісокомбінат (директор п. І. Школяр), Делятинська деревообробна фабрика (директор п. В. Мигалюк) та Делятинська харчосмакова фабрика (директор п. М. Зінич). Тісна співпраця з цими підприємствами дозволила створити навчальні класи й дільниці для практичних занять безпосередньо на виробництві. За час функціонування міжшкільної майстерні було підготовлено 350 водіїв транспортних засобів категорії «С» та 155 столярів."
        ]
    },
    {
        period: "1990-ті роки",
        title: "Делятинський міжшкільний навчально-виробничий комбінат",
        photoIdx: 1,
        fit: "cover",
        pos: "50% 25%",
        imgClass: "max-w-[340px] mx-auto",
        paragraphs: [
            "З переходом держави на нові засади політико-економічного устрою делятинські підприємства у важких умовах ринкових відносин занепали. Оскільки навчальна база комбінату (усі профілі, крім автосправи) була розміщена на їх території, дирекція взяла курс на створення власної навчально-матеріальної бази.",
            "Першим кроком стало перепрофілювання: з 1 вересня 1989 року в навчальний план вводиться предмет «Інформатика і обчислювальна техніка», на базі комбінату встановлюється 26 персональних комп'ютерів. Впроваджуються нові профілі: продавець продовольчих товарів, кравець, столяр будівельний, водій транспортних засобів категорії «В» та «ВС», оператор ЕОМ, електрозварник, кухар.",
            "У 1989–1992 роках у комбінаті навчалися учні Делятинських ЗОШ І–ІІІ ст. №1, №2 та ЗОШ І–ІІ ст. Через брак фінансування майстерень трудового навчання в школах саме Делятинський МНВК став єдиною міжшкільною базою для початкових технічних дисциплін.",
            "Починаючи з 1992 року до мережі закладу приєдналися: Делятинська ЗОШ І–ІІІ ст. №3 (1992), Зарічанська ЗОШ І–ІІІ ст. (1999), Чорнопотоківська ЗОШ І–ІІІ ст. (2000) та Чорноославська ЗОШ І–ІІІ ст. (2001). З 2000 року, після отримання автобуса ПАЗ 3201, організовано підвезення учнів сільських шкіл до комбінату і назад."
        ]
    },
    {
        period: "2000-ні роки",
        title: "Філії комбінату",
        photoIdx: 2,
        fit: "cover",
        pos: "50% 50%",
        imgClass: "max-w-[440px] mx-auto",
        paragraphs: [
            "У 2001 році комбінат створює філію з автосправи в селищі Ланчин на базі ЗОШ І–ІІІ ст., де навчалися учні Ланчинської, Краснянської і Саджавської ЗОШ І–ІІІ ст.",
            "У 2003–2004 навчальному році на виконання наказів МОН України від 20 травня 2003 року №317 «Про затвердження типових навчальних планів для організації профільного навчання у загальноосвітніх навчальних закладах» та від 26 травня 2003 року №317, з метою ефективного використання наявної бази шкіл району, Делятинський МНВК з 1 вересня 2004 року відкрив філії на базі Краснянської ЗОШ І–ІІІ ст. (тракторна справа) та Білоославської ЗОШ І–ІІІ ст. (швейна справа та автосправа).",
            "У цьому ж навчальному році на базі Ланчинської ЗОШ І–ІІІ ст. розпочато професійну підготовку за спеціальністю «тракторист» та допрофесійну підготовку за спеціальністю «лісник», а в с. Красна і с. Саджавка — водій транспортних засобів категорії «В». У 2008 році на базі Ланчинської філії розпочалася підготовка «Операторів комп'ютерного набору»."
        ]
    },
    {
        period: "2002–2017",
        title: "Ліцензування і атестація",
        photoIdx: 3,
        fit: "contain",
        pos: "50% 50%",
        imgClass: "max-w-[380px] mx-auto bg-white",
        paragraphs: [
            "У 2002 році Делятинський МНВК отримав першу ліцензію на здійснення професійної підготовки за спеціальностями: водій транспортних засобів категорії «В», водій транспортних засобів категорії «С», оператор комп'ютерного набору.",
            "У 2005 році отримано ліцензії за спеціальностями: водій транспортних засобів категорій «В» і «С», тракторист, екскурсовод, продавець продовольчих товарів, оператор комп'ютерного набору.",
            "У 2008 році комбінат атестований як заклад професійно-технічної освіти. У 2012 році заклад акредитований органами МВС на право підготовки, перепідготовки та підвищення кваліфікації водіїв: категорія «В» — до 150 осіб, «С1» — до 150 осіб, «С» — до 150 осіб. У 2017 році повторно пройшов акредитацію."
        ]
    }
];
const JIMDO_TRAFFICKING_POSTERS = [
    {
        "url": "images/jimdo/trafficking/trafficking_01.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (1)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_02.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (2)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_03.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (3)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_04.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (4)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_05.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (5)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_06.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (6)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_07.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (7)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_08.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (8)"
    }
];
const JIMDO_MENTAL_PHOTOS = [
    {
        "url": "images/jimdo/mental/mental_01.jpg",
        "alt": "Всеукраїнська програма ментального здоров’я «Ти як?»"
    },
    {
        "url": "images/jimdo/mental/mental_02.jpg",
        "alt": "Заняття з ментального здоров’я з психологом Уляною Янцюк у Делятинському МРЦ"
    }
];
const JIMDO_CAREER_ITEMS = [
    {
        "title": "Після школи",
        "desc": "Профорієнтація та навчання впродовж життя.",
        "img": "images/jimdo/career/career_01.jpg",
        "url": "https://www.youtube.com/watch?v=ThiauHuqQs8",
        "btn": "Дивитися відео"
    },
    {
        "title": "Твоя професія — твій вибір",
        "desc": "Пройди тестування Державної служби зайнятості і дізнайся, що тобі підходить.",
        "img": "images/jimdo/career/career_02.jpg",
        "url": "http://profi.dcz.gov.ua/profession-test-info/c4340202-3ae1-4f61-af67-1243f828f016/",
        "btn": "Пройти тест"
    },
    {
        "title": "Заклади вищої освіти України",
        "desc": "Каталог університетів і спеціальностей допоможе докладніше обрати подальший шлях.",
        "img": "images/jimdo/career/career_03.jpg",
        "url": "https://www.education.ua/ua/universities/",
        "btn": "Відкрити каталог"
    },
    {
        "title": "Стресостійкість та адаптація",
        "desc": "Дізнайся, як зберігати спокій у складних ситуаціях та адаптуватися до нових умов.",
        "img": "images/jimdo/career/career_04.jpg",
        "url": "http://profi.dcz.gov.ua/adaptability-test-info/ca7d3b8f-caf6-4b15-9d81-df74cf1b67b8/",
        "btn": "Пройти тест"
    }
];
const JIMDO_TEACHER_EXTRAS = {
    "Сергєєв Валерій Леонідович": {
        "subject": "Автосправа",
        "education": "Тернопільський державний педагогічний інститут (1988), Івано-Франківський автотранспортний технікум (1982)",
        "motto": "Вчитись, вчитись і ще раз вчитись",
        "method": "Новітні технології викладання правил дорожнього руху"
    },
    "Морозова Наталія Романівна": {
        "subject": "Водій автотранспортних засобів категорії «В»",
        "education": "ІФНТУНГ (2010), ТНПУ ім. В. Гнатюка (2014)",
        "motto": "Навчати та виховувати так, щоб у кожному дитячому серці запалити вогник пізнання, мислення та добра",
        "method": "Розвиток критичного мислення школярів в умовах компетентнісного навчання"
    },
    "Сергєєва Мар'яна Валеріївна": {
        "subject": "Охорона праці, виробниче навчання («Продавець продовольчих товарів»)",
        "education": "ТДПУ ім. В. Гнатюка (2003)",
        "motto": "Навчу кожного, хто хоче вчитися",
        "method": "Уроки трудового навчання як метод соціалізації дітей з особливими освітніми потребами"
    },
    "Бублик Назар Іванович": {
        "subject": "Основи правових знань, будова тракторів, інформаційні технології",
        "education": "ПНУ ім. В. Стефаника (2015)",
        "motto": "Без минулого немає майбутнього. Працюй сьогодні на завтра",
        "method": "Організація та вдосконалення комплексно-методичного забезпечення на уроках"
    },
    "Поліщук Наталія Юріївна": {
        "subject": "Побудова кар’єри",
        "education": "ПНУ ім. В. Стефаника (2004)",
        "motto": "Вік живи — вік учись! Роби добро, і добро тобі вернеться!",
        "method": "Професії майбутнього: тренди та вимоги"
    },
    "Мойсяк Петро Ігорович": {
        "subject": "Фінансова грамотність, Оператор ЕОМ",
        "education": "Надвірнянський коледж (2000), ТАНГ (2003), УКУ (2011), ЛДС (2012), Поморська академія в Слупську (2017)",
        "motto": "Постійно вчись та вдосконалюйся сам та навчи інших це робити",
        "method": "Розвиток інтелектуально-пізнавальних та творчих здібностей учнів"
    },
    "Паневник Христина Євгеніана": {
        "subject": "Забезпечення безпеки дорожнього руху",
        "education": "Івано-Франківський державний медичний інститут (1985)",
        "motto": "Здоровий водій — запорука безпеки на дорозі",
        "method": "Здоровий спосіб життя"
    },
    "Дикан Василь Васильович": {
        "subject": "Водій категорії «В», будова автомобіля",
        "education": "Івано-Франківський автотранспортний технікум (1984)",
        "motto": "Допомогти дитині знайти себе в світі та світ у собі",
        "method": "Формування компетентного фахівця"
    },
    "Мисюк Богдан Васильович": {
        "subject": "Водій категорії «В», фахівець із публічних закупівель",
        "education": "ІФНТУНГ (2019, автомобільний транспорт)",
        "motto": "Не в усіх знаннях розвивається освіта, а в повному розумінні того, що знаєш",
        "method": "Практична підготовка водіїв"
    },
    "Дунець Ігор Романович": {
        "subject": "Практичне водіння",
        "education": "Надвірнянський коледж (2003)",
        "motto": "Щоб мати право вчити інших, потрібно вчитися самому",
        "method": "Практичне навчання водіння"
    },
    "Пліщук Микола Михайлович": {
        "subject": "Водіння автомобіля",
        "education": "Надвірнянське СПТУ №11 (1985)",
        "motto": "Найбільша радість для інструктора — коли похвалять його учня",
        "method": "Водіння автомобіля на дорогах з малою інтенсивністю руху"
    },
    "Кухтарук Володимир Юрійович": {
        "subject": "Водій категорії «В»",
        "education": "Івано-Франківська філія Надвірнянського коледжу НТУ (2009)",
        "motto": "Людина, що нічого не знає, завжди може навчитися",
        "method": "Удосконалення техніки керування автомобілем"
    }
};
const PROCUREMENT_URL = 'https://smarttender.biz/publichni-zakupivli-prozorro/?o=535915';
const PROCUREMENT_SHEET_EMBED = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTbrhB6FkdG0L5FR7186ameEyHrRz8pz310f4LaUKB7oGY7VFBBxecBTtrV8xWf_FZXb_G9Z8BdKeDV/pubhtml?widget=true&headers=false';
const CYBER_PRESENTATION_PDF = 'docs/kiber-brama-prezentatsiia.pdf';
const CYBER_QR_IMG = 'images/jimdo/cyber/cyber_01.jpg';
const ANON_BULLYING_EMAIL = 'stopbulling.dmnvk@gmail.com';
const DIRECTOR_REPORT_SUMMARY = {
    year: '2025–2026 н.р.',
    director: 'Наталія Морозова',
    studentsTotal: 295,
    grade10: 139,
    grade11: 156,
    inclusive: 6,
    teachersTotal: 18,
    budgetGeneral: '6 397 000,95 грн',
    budgetSpecial: '817 366,52 грн',
    schoolBusFund: '1 805 269,00 грн',
    acquired: 'Учбовий автомобіль Volkswagen Golf (185 600 грн), ноутбук Asus Vivobook (25 000 грн)',
    repairs: 'Поточні ремонти кабінетів ПДР, будови автомобіля, автотракторної справи та майстерні перукарської справи'
};
const JIMDO_NEWS_ARCHIVE = [
    {
        "id": "jimdo-26",
        "title": "Урок з ментального здоров'я",
        "excerpt": "У межах Всеукраїнської програми психічного здоров’я «Ти як?», ініціативи Першої леді України Олени Зеленської, у співпраці з Координаційним центром психічного здоров’я при Кабінеті...",
        "content": "У межах Всеукраїнської програми психічного здоров’я «Ти як?», ініціативи Першої леді України Олени Зеленської, у співпраці з Координаційним центром психічного здоров’я при Кабінеті Міністрів України, Міністерством освіти і науки України, Міністерством цифрової трансформації України та Національною освітньою освітою. платформою Дія Освіта. У Делятинському МРЦ психологом Уляною Янцюк проведено захід з питань психічного здоров'я з учнями. Під час заняття був використаний запропонований інтегрований анімований комікс \"День і Рора проти корпорації\". В ньому розповідається важливість піклування про психічне здоров'я. А також учні з психологом проробляють практики в реальному часі, які повністю дбати про свій внутрішній стан, якщо виникли непередбачувані ситуації та навчалися розпізнавати свої емо і, що робити, якщо вони не можуть впоратися з ними; Піклуймося про власне психічне здоров'я!",
        "date": "2024-05-28",
        "imgUrl": "images/jimdo/news/n_026.jpg"
    },
    {
        "id": "jimdo-27",
        "title": "Конкурс професійної майстерності \"Найкращий водій\"",
        "excerpt": "30 березня в #Делятинському_МРЦ🛣️ відбувся конкурс професійної майстерності серед учнів, які навчаються на професії 🚗\"Водій транспортного засобу категорії \"В\" та 🚚Водій транспортного...",
        "content": "30 березня в #Делятинському_МРЦ🛣️ відбувся конкурс професійної майстерності серед учнів, які навчаються на професії 🚗\"Водій транспортного засобу категорії \"В\" та 🚚Водій транспортного засобу категорії \"С\". 🔶У конкурсі взяли участь учні навчальних груп 11-х класів з Делятинського ліцею н.1, Делятинського ліцею н.2, Зарічанського ліцею ім. В.Яворського та Чорноославського ліцею. 🔶Демонстрували знання з правил дорожнього руху 🚦, навички і професійні вміння керувати транспортними засобами🛻🚛 🔷 🏆Результати конкурсу!🏆 Серед учнів, які навчаються на водіїв легкового автомобіля: 🥇І місце - учениця #Делятинського_ліцею 1 Довбенюк Анастасія 🥈ІІ місце - учениця Делятинського ліцею 2 Якуб'як Богдана 🥉ІІІ місце - учениця Зарічанського ліцею ім. В. Яворського Вольвин Надія Серед учнів, які навчаються на водіїв вантажного автомобіля: 🥇І місце - учень Чорноославського ліцею Жолобчук Василь 🥈ІІ місце - учень Чорноославського ліцею Данилюк Валентин 🥉ІІІ місце - учень Делятинського ліцею 2 Білей Олександр Також слід відзначити ученицю Чорноославського ліцею - Козловську Христину, учня Делятинського ліцею 2 - Юська Артура та учня Чорноославського ліцею - Вадюка Михайла. Всі учні отримали від адміністрації ресурсного центру цінні призи, грамоти і подяки.",
        "date": "2023-03-30",
        "imgUrl": "images/jimdo/news/n_027.jpg"
    },
    {
        "id": "jimdo-28",
        "title": "Всеукраїнський урок з профорієнтації",
        "excerpt": "15 березня 2023 року учні #Делятинського_МРЦ приєдналися до Всеукраїнського уроку з профорієнтації, який реалізується в межах Всеукраїнського проєкту з профорієнтації та побудови кар'єри...",
        "content": "15 березня 2023 року учні #Делятинського_МРЦ приєдналися до Всеукраїнського уроку з профорієнтації, який реалізується в межах Всеукраїнського проєкту з профорієнтації та побудови кар'єри \"Обери професію своєї мрії\" https://hryoutest.in.ua",
        "date": "2023-03-15",
        "imgUrl": "images/jimdo/news/n_028.jpg"
    },
    {
        "id": "jimdo-29",
        "title": "Презентація брендбуку Кафедри готельно-ресторанної та курортної справи ПНУ",
        "excerpt": "28 лютого учні #Делятинського_МРЦ взяли участь у презентації брендбуку Кафедри готельно-ресторанної та курортної справи #Прикарпатського_національного_університету_імені_Василя_Стефаника.",
        "content": "28 лютого учні #Делятинського_МРЦ взяли участь у презентації брендбуку Кафедри готельно-ресторанної та курортної справи #Прикарпатського_національного_університету_імені_Василя_Стефаника.",
        "date": "2023-02-28",
        "imgUrl": "images/jimdo/news/n_029.jpg"
    },
    {
        "id": "jimdo-30",
        "title": "Майстер-клас \"Виготовлення виробів з епоксидної смоли\"",
        "excerpt": "20 лютого в #Делятинському_МРЦ був проведений майстер-клас \"Виготовлення виробів з епоксидної смоли\". Наша майстриня, вчителька спецкурсу \"Художня обробка матеріалів\" Олександра...",
        "content": "20 лютого в #Делятинському_МРЦ був проведений майстер-клас \"Виготовлення виробів з епоксидної смоли\". Наша майстриня, вчителька спецкурсу \"Художня обробка матеріалів\" Олександра Дем'янчук, 🎓навчила учнів 10-х класів, вчителів та заступника начальника відділу культури, молоді та спорту Делятинської ТГ Дідик Р. В., виготовляти вироби з епоксидної смоли. Учасники цікаво і творчо провели час!",
        "date": "2023-02-20",
        "imgUrl": "images/jimdo/news/n_030.jpg"
    },
    {
        "id": "jimdo-32",
        "title": "Спецкурс \"Фінансова грамотність\"",
        "excerpt": "Що таке гроші? ✏️ Фінансове планування. ✏️ Складання та ведення сімейного бюджету. ✏️ Банки та банківські послуги. Це тема спецкурсу \"Фінансова грамотність\", яка викладається в...",
        "content": "Що таке гроші? ✏️ Фінансове планування. ✏️ Складання та ведення сімейного бюджету. ✏️ Банки та банківські послуги. Це тема спецкурсу \"Фінансова грамотність\", яка викладається в Делятинському МРЦ (вчитель Мойсяк П. І.). Учні вчаться раціонально розподіляти свої витрати, складати сімейний бюджет і досягати цілей.",
        "date": "2023-02-14",
        "imgUrl": "images/jimdo/news/n_032.jpg"
    },
    {
        "id": "jimdo-34",
        "title": "Хочу, можу, треба",
        "excerpt": "Якщо ви не знаєте, чого хочете, то не знайдете, що вам потрібно. Психолог Є. О. Клімов розробив схему вибору професії \"Хочу - можу - треба\". Суть в тому, щоб знайти підходящий для себе...",
        "content": "Якщо ви не знаєте, чого хочете, то не знайдете, що вам потрібно. Психолог Є. О. Клімов розробив схему вибору професії \"Хочу - можу - треба\". Суть в тому, щоб знайти підходящий для себе кар'єрний шлях на перетині трьох сфер. Для цього слід дати відповіді на три, здавалося б, простих запитання:\"Чого я хочу?, Що я можу?, Що потрібно ринку? Якщо ви геть розгублені і зовсім не знаєте, чим займатися, спробуйте почати від зворотнього : розберіться з тим, чого ви точно не хочете робити.",
        "date": "2023-01-16",
        "imgUrl": "images/jimdo/news/n_034.jpg"
    },
    {
        "id": "jimdo-35",
        "title": "Навіщо потрібна профорієнтація для підлітків?",
        "excerpt": "Вона дає можливість підлітку: - дослідити існуючі варіанти саморозвитку, - ознайомитися з професіями та напрямками професійної діяльності, - глибше пізнати себе, виявити власні інтереси,...",
        "content": "Вона дає можливість підлітку: - дослідити існуючі варіанти саморозвитку, - ознайомитися з професіями та напрямками професійної діяльності, - глибше пізнати себе, виявити власні інтереси, сильні сторони і таланти, - зрозуміти мету свого життя, мрії, плани на майбутнє, - визначитися з майбутньою професією, - знайти міцне підгрунтя для саморозкриття та самореалізації, - сформувати бажання вчитися та вступати до навчальних закладів.",
        "date": "2023-01-10",
        "imgUrl": "images/jimdo/news/n_035.jpg"
    },
    {
        "id": "jimdo-37",
        "title": "Конкурс \"Знавці професій\"",
        "excerpt": "В Делятинському МРЦ 14-15 листопада відбувся конкурс \"Знавці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання у світі професій. Цікаво...",
        "content": "В Делятинському МРЦ 14-15 листопада відбувся конкурс \"Знавці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання у світі професій. Цікаво та весело провели час. Всі учасники отримали призи. Переможцями стали: 14 листопада група ТС-122( продавці продовольчих товарів), 15 листопада група Т-322 (технології - фінансова грамотність).",
        "date": "2022-11-16",
        "imgUrl": "images/jimdo/news/n_037.jpg"
    },
    {
        "id": "jimdo-38",
        "title": "Радіодиктант національної єдності 2022",
        "excerpt": "#радіодиктант 2022",
        "content": "#радіодиктант 2022",
        "date": "2022-11-09",
        "imgUrl": "images/jimdo/news/n_038.jpg"
    },
    {
        "id": "jimdo-39",
        "title": "Екскурсія в краєзнавчий музей Делятина",
        "excerpt": "Фотозвіт події «Екскурсія в краєзнавчий музей Делятина» (2022-10-11), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Екскурсія в краєзнавчий музей Делятина» (2022-10-11), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2022-10-11",
        "imgUrl": "images/jimdo/news/n_039.jpg"
    },
    {
        "id": "jimdo-41",
        "title": "Міжнародний день миру!",
        "excerpt": "Міжнародний день миру відзначається щорічно 21 вересня. Для України це свято має особливе значення. Протягом усієї історії українська держава боролася за своє мирне існування. І в 2022...",
        "content": "Міжнародний день миру відзначається щорічно 21 вересня. Для України це свято має особливе значення. Протягом усієї історії українська держава боролася за своє мирне існування. І в 2022 році Україна величезною ціною бореться проти російської агресії, щоб наші нащадки ніколи не знали війни.",
        "date": "2022-09-21",
        "imgUrl": "images/jimdo/news/n_041.jpg"
    },
    {
        "id": "jimdo-42",
        "title": "Випуск 2022",
        "excerpt": "Учні Делятинського МРЦ отримали свідоцтва про присвоєння робітничої кваліфікації. Цього року в ресурсному центрі підготували кваліфікованих водіїв транспортних засобів категорії \"В\" і...",
        "content": "Учні Делятинського МРЦ отримали свідоцтва про присвоєння робітничої кваліфікації. Цього року в ресурсному центрі підготували кваліфікованих водіїв транспортних засобів категорії \"В\" і \"С\", продавців продовольчих товарів і трактористів. Успіхів нашим випускникам!",
        "date": "2022-08-01",
        "imgUrl": "images/jimdo/news/n_042.jpg"
    },
    {
        "id": "jimdo-43",
        "title": "Кваліфікаційні іспити",
        "excerpt": "Фотозвіт події «Кваліфікаційні іспити» (2022-05-27), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Кваліфікаційні іспити» (2022-05-27), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2022-05-27",
        "imgUrl": "images/jimdo/news/n_043.jpg"
    },
    {
        "id": "jimdo-45",
        "title": "Тиждень спецкурсів \"Професійні проби\"",
        "excerpt": "Фотозвіт події «Тиждень спецкурсів \"Професійні проби\"» (2022-02-22), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Тиждень спецкурсів \"Професійні проби\"» (2022-02-22), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2022-02-22",
        "imgUrl": "images/jimdo/news/n_045.jpg"
    },
    {
        "id": "jimdo-47",
        "title": "Всеукраїнський онлайн-флешмоб \"Разом для найкращого Інтернету!\"",
        "excerpt": "У рамках Всеукраїнського онлайн-флешмобу освітян до Дня безпечного інтернету, сьогодні було проведено відкритий захід \"Разом для найкращого Інтернету\" за підтримки Міністерства освіти і...",
        "content": "У рамках Всеукраїнського онлайн-флешмобу освітян до Дня безпечного інтернету, сьогодні було проведено відкритий захід \"Разом для найкращого Інтернету\" за підтримки Міністерства освіти і науки України та Google Ukraine. Дялятинський МРЦ також долучився до цього заходу, задля безпеки дітей в мережевому просторі.",
        "date": "2022-02-08",
        "imgUrl": "images/jimdo/news/n_047.jpg"
    },
    {
        "id": "jimdo-49",
        "title": "Конкурс \"Знавці професій\"",
        "excerpt": "В Делятинському МРЦ 13-14 грудня відбувся конкурс \"Знавчці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання в світі професій. Цікаво...",
        "content": "В Делятинському МРЦ 13-14 грудня відбувся конкурс \"Знавчці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання в світі професій. Цікаво та весело провели час. Всі учасники отримали призи. Переможцями стали: 13 грудня - група ТС-121 (професія - продавець продовольчих товарів), 14 грудня - група В-221 (професія - водій автотранспортних засобів категорії \"В\").",
        "date": "2021-12-14",
        "imgUrl": "images/jimdo/news/n_049.jpg"
    },
    {
        "id": "jimdo-51",
        "title": "Тімбілдінг – ресурс згуртованого колективу",
        "excerpt": "23 листопада відбулася перша онлайн-зустріч учнівських самоврядувань ЗЗСО Делятинської громади. Зустріч відбулася у формі онлайн-тренінгу «Тімбілдінг – ресурс згуртованого колективу»....",
        "content": "23 листопада відбулася перша онлайн-зустріч учнівських самоврядувань ЗЗСО Делятинської громади. Зустріч відбулася у формі онлайн-тренінгу «Тімбілдінг – ресурс згуртованого колективу». Проводила зустріч психолог Делятинського МРЦ Янцюк Уляна Михайлівна. Попри те, що лідери учнівських самоврядувань формують біля себе учнівську команду, наповнюють її сенсами, ставлять перед командою цілі та досягають їх, вони й самі повинні зростати, отримувати нові знання та емоції, щоб приносити їх у свій колектив. Дякуємо всім учасникам тренінгу за ініціативність, відкритість та вміння працювати у команді! Щиро віримо, що невдовзі учні із різних закладів освіти зможуть стати єдиною командою і брати участь у спільних проєктах, акціях чи флешмобах.",
        "date": "2021-11-23",
        "imgUrl": "images/jimdo/news/n_051.jpg"
    },
    {
        "id": "jimdo-53",
        "title": "Всеукраїнський урок з профорієнтації \"Обери професію своєї мрії\"",
        "excerpt": "12 жовтня, з метою сприяння учнів старших класів закладів загальної середньої освіти свідомо обрати професію своєї мрії, стати успішним у житті та реалізувати себе в Україні, був...",
        "content": "12 жовтня, з метою сприяння учнів старших класів закладів загальної середньої освіти свідомо обрати професію своєї мрії, стати успішним у житті та реалізувати себе в Україні, був проведений Всеукраїнський онлайн урок \"Обери професію своєї мрії\". Учні ресурсного центру долучилися до даного заходу. Під час уроку відомі українці поділилися історіями свого успіху.",
        "date": "2021-10-12",
        "imgUrl": "images/jimdo/news/n_053.jpg"
    },
    {
        "id": "jimdo-55",
        "title": "80 років трагедії Бабиного Яру",
        "excerpt": "29 вересня до 80-х роковин трагедії Бабиного Яру в Делятинському МРЦ було проведено Національний урок пам'яті.",
        "content": "29 вересня до 80-х роковин трагедії Бабиного Яру в Делятинському МРЦ було проведено Національний урок пам'яті.",
        "date": "2021-09-29",
        "imgUrl": "images/jimdo/news/n_055.jpg"
    },
    {
        "id": "jimdo-56",
        "title": "Ярмарок у Делятині",
        "excerpt": "Делятинський міжшкільний навчально - виробничий ресурсний центр взяв участь у фестивалі \"Ярмарок у Делятині\", який вже вдруге проводився в нашій територіальній громаді.",
        "content": "Делятинський міжшкільний навчально - виробничий ресурсний центр взяв участь у фестивалі \"Ярмарок у Делятині\", який вже вдруге проводився в нашій територіальній громаді.",
        "date": "2021-09-19",
        "imgUrl": "images/jimdo/news/n_056.jpg"
    },
    {
        "id": "jimdo-57",
        "title": "Батьківські збори",
        "excerpt": "В Делятинському МРЦ протягом вересня проводилися батьківські збори з батьками учнів 10 - х класів, які розпочали навчання в ресурсному центрі.",
        "content": "В Делятинському МРЦ протягом вересня проводилися батьківські збори з батьками учнів 10 - х класів, які розпочали навчання в ресурсному центрі.",
        "date": "2021-09-15",
        "imgUrl": "images/jimdo/news/n_057.jpg"
    },
    {
        "id": "jimdo-58",
        "title": "Випуск 2020-2021",
        "excerpt": "В Делятинському МРЦ 30 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному...",
        "content": "В Делятинському МРЦ 30 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному центрі, бажали успіхів в майбутньому життєвому шляху. Директор ресурсного центру Сергєєв Валерій Леонідович вітаючи випускників зазначив що, здобута ними, в стінах ресурсного центру, професія- це лише перша сходинка в їх професійній кар'єрі, побажав їм постійно вдосконалюватися, не стояти на місці, досягнути професійних вершин, а також знайти для себе таку професію, щоб вони з бажанням працювати, йшли зранку на роботу, із задоволенням від виконаної роботи поверталися до дому.",
        "date": "2021-06-30",
        "imgUrl": "images/jimdo/news/n_058.jpg"
    },
    {
        "id": "jimdo-60",
        "title": "Геоборди своїми руками",
        "excerpt": "В Делятинському МРЦ на уроках спецкурсу \"Художня обробка матеріалів\" (вчитель Савро О. В.), за ініціативи заступника директора Морозової Н. Р., учні 10 - х класів Делятинського ліцею №1,...",
        "content": "В Делятинському МРЦ на уроках спецкурсу \"Художня обробка матеріалів\" (вчитель Савро О. В.), за ініціативи заступника директора Морозової Н. Р., учні 10 - х класів Делятинського ліцею №1, Делятинського ліцею №2, Делятинського ліцею №3 виготовили геоборди. Вони вирішили їх подарувати в заклади освіти Делятинської ОТГ для занять з дітками інклюзивної форми навчання.",
        "date": "2021-04-27",
        "imgUrl": "images/jimdo/news/n_060.jpg"
    },
    {
        "id": "jimdo-61",
        "title": "Безпека і статева культура",
        "excerpt": "20 та 26 квітня в Делятинському МРЦ сімейні лікарі КНП \"Делятинського центру первинної медико-санітарної допомоги\" провели лекції на тему: \"Безпека і статева культура\" для учнів 10 класів.",
        "content": "20 та 26 квітня в Делятинському МРЦ сімейні лікарі КНП \"Делятинського центру первинної медико-санітарної допомоги\" провели лекції на тему: \"Безпека і статева культура\" для учнів 10 класів.",
        "date": "2021-04-26",
        "imgUrl": "images/jimdo/news/n_061.jpg"
    },
    {
        "id": "jimdo-62",
        "title": "Зустріч з працівниками ювенальної превенції",
        "excerpt": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського районного відділу поліції Нагорняк Михайло Васильович та Остап'юк Роксолана Анатоліївна провели бесіду з учнями 10-х...",
        "content": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського районного відділу поліції Нагорняк Михайло Васильович та Остап'юк Роксолана Анатоліївна провели бесіду з учнями 10-х класів про відповідальність за порушення правил безпеки дорожнього руху та їх наслідки, а також про види відповідальності неповнолітніх та їх батьків або осіб що їх замінюють.",
        "date": "2021-04-13",
        "imgUrl": "images/jimdo/news/n_062.jpg"
    },
    {
        "id": "jimdo-63",
        "title": "Тиждень спецкурсів \"Професійні проби\"",
        "excerpt": "з 25 по 28 січня в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на тканині, камені а також...",
        "content": "з 25 по 28 січня в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на тканині, камені а також малювання в техніці Ебру (малюнок на воді). Учні демонстрували свої роботи.",
        "date": "2021-01-29",
        "imgUrl": "images/jimdo/news/n_063.jpg"
    },
    {
        "id": "jimdo-64",
        "title": "Конкурс стінгазет \"Моя професія\"",
        "excerpt": "В Делятинському МРЦ методистом з профорієнтації Наталією Поліщук був проведений профорієнтаційний конкурс стінгазет \"Моя професія\".",
        "content": "В Делятинському МРЦ методистом з профорієнтації Наталією Поліщук був проведений профорієнтаційний конкурс стінгазет \"Моя професія\".",
        "date": "2020-12-23",
        "imgUrl": "images/jimdo/news/n_064.jpg"
    },
    {
        "id": "jimdo-65",
        "title": "Щорічна Всесвітня акція \"16 днів проти насильства\"",
        "excerpt": "В Делятинському МРЦ в період з 25 листопада по 10 грудня 2020 року проводиться щорічна Всесвітня акція «16 днів проти насильства» щодо запобігання та протидії домашньому насильства, в...",
        "content": "В Делятинському МРЦ в період з 25 листопада по 10 грудня 2020 року проводиться щорічна Всесвітня акція «16 днів проти насильства» щодо запобігання та протидії домашньому насильства, в рамках якої психологом ресурсного центру Уляною Янцюк проводилися бесіди з учнями, лекції, тренінги та конкурс стінгазет про запобігання насиллю.",
        "date": "2020-12-10",
        "imgUrl": "images/jimdo/news/n_065.jpg"
    },
    {
        "id": "jimdo-66",
        "title": "Оновлення майданчика для навчального водіння",
        "excerpt": "В Делятинському МРЦ тривають роботи з оновлення майданчика для початкового навчання водінню автомобіля відповідно до нових вимог його облаштування. Адміністрація ресурсного центру дякує...",
        "content": "В Делятинському МРЦ тривають роботи з оновлення майданчика для початкового навчання водінню автомобіля відповідно до нових вимог його облаштування. Адміністрація ресурсного центру дякує всім працівникам за активну участь в роботах.",
        "date": "2020-11-15",
        "imgUrl": "images/jimdo/news/n_066.jpg"
    },
    {
        "id": "jimdo-69",
        "title": "Онлайн конкурс професійної майстерності \"Найкращий водій\"",
        "excerpt": "В Делятинському МРЦ вміють не тільки дистанційно вчитися, але й розважатися. 14 травня у нас відбувся онлайн конкурс професійної майстерності \"Найкращий водій\" серед учнів 11-х класів. В...",
        "content": "В Делятинському МРЦ вміють не тільки дистанційно вчитися, але й розважатися. 14 травня у нас відбувся онлайн конкурс професійної майстерності \"Найкращий водій\" серед учнів 11-х класів. В конкурсі взяли участь учні всіх ліцеїв Делятинського ОТГ. Вони розв'язували тематичні онлайн тести, кросворди. За результатми конкусу перемогу здобули наступні учні: Серед учнів, які навчаються на водіїв легкового автомобіля - І місце зайняв учень Делятинського ліцею №2 Бігун Михайло; - ІІ місце - учениця Чорнопотоківського ліцею Палійчук Марія та Делятинського ліцею №3 Гурська Юлія; - ІІІ місце - учень Делятиського ліцею №2 Боднарук Олексій та учениця Делятинського ліцею №3 Чоботар Неля. Серед учнів, які навчаються на водіїв вантажного автомобіля: - І місце зайняв учень Чорнопотоківського ліцею Ткачук Віталій; - ІІ місце - учень Чорнопотоківського ліцею Шовгенюк Микола; - ІІІ місце - учень Делятиньского ліцею №1 Дзем'юк Андрій та Чорнопотоківського ліцею Ткачук Ігор. Також слід відзначити учениць Чорнославського ліцею Щербюк Соломію і Вяхіреву Ліду та ученицю Зарічанського ліцею ім. В. Яворського Дмитрук Марію, яким трішки не вистачило балів до призових місць. Всі призери отримали від ресурсного центру онлайн призи. Всі учасники цікаво провели час в період карантину.",
        "date": "2020-05-14",
        "imgUrl": "images/jimdo/news/n_069.jpg"
    },
    {
        "id": "jimdo-70",
        "title": "Запобігання правопорушень",
        "excerpt": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського району провели з учнями ресурсного центру профілактичні бесіди, щодо запобігання правопорушень. Інспектор з ювенальної...",
        "content": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського району провели з учнями ресурсного центру профілактичні бесіди, щодо запобігання правопорушень. Інспектор з ювенальної превенції сектору превенції Надвірнянського ВП ГУНП в Івано-Франківській області Михайло Нагорняк розповів учням про наслідки скоєння правопорушень та відповів на запитання учнів. Найбільше учнів цікавили питання відповідальності за скоєння правопорушень водіями транспортних засобів.",
        "date": "2020-01-29",
        "imgUrl": "images/jimdo/news/n_070.jpg"
    },
    {
        "id": "jimdo-71",
        "title": "Навчальна екскурсія у \"Приватбанк\"",
        "excerpt": "Вчителем курсу за вибором \"Фінасова грамотність\" Петром Мойсяком разом із працівниками \"Приватбанку\" була організована та проведена навчальна екскурсія у районне відділення банку в м....",
        "content": "Вчителем курсу за вибором \"Фінасова грамотність\" Петром Мойсяком разом із працівниками \"Приватбанку\" була організована та проведена навчальна екскурсія у районне відділення банку в м. Надвірна. Учні ознайомилися з роботою відділення банку, пройшли тренінги та отримали сертифікати.",
        "date": "2019-12-18",
        "imgUrl": "images/jimdo/news/n_071.jpg"
    },
    {
        "id": "jimdo-72",
        "title": "Профорієнтаційне тестування",
        "excerpt": "Протягом листопада місяця провідний фахівець Надвірнянського центру зайнятості Іроденко І.В. проводила з учнями 11 класів Делятинського МРЦ профорієнтаційні тестування на платформі...",
        "content": "Протягом листопада місяця провідний фахівець Надвірнянського центру зайнятості Іроденко І.В. проводила з учнями 11 класів Делятинського МРЦ профорієнтаційні тестування на платформі профрієнтації та розвитку кар'єри Держаної служби зайнятості https://test.myprofession.com.ua/",
        "date": "2019-12-05",
        "imgUrl": "images/jimdo/news/n_072.jpg"
    },
    {
        "id": "jimdo-73",
        "title": "Всесвітня акція \"16 днів проти насилля\"",
        "excerpt": "Делелятинський МРЦ долучився до всесвітньої акції \"16 днів проти насилля\", в рамках якої психологом ресурсного центру Янцюк Уляною були проведені тренінгові заняття з учнями, щодо...",
        "content": "Делелятинський МРЦ долучився до всесвітньої акції \"16 днів проти насилля\", в рамках якої психологом ресурсного центру Янцюк Уляною були проведені тренінгові заняття з учнями, щодо протидії булінгу. Також представник \"Надвірнянського бюро правової допомоги\" Людмила Туєшин провела з учнями бесіду \"Твої права-твій надійний захист\".",
        "date": "2019-12-02",
        "imgUrl": "images/jimdo/news/n_073.jpg"
    },
    {
        "id": "jimdo-76",
        "title": "Тиждень знань з основ безпеки життєдіяльності",
        "excerpt": "В Делятинському МРЦ пройшов \"Тиждень знань з основ безпеки життєдіяльності\". Протягом цього тижня учні відвідали Делятинську пожежну частину, де були ознайомленні з основними причинами...",
        "content": "В Делятинському МРЦ пройшов \"Тиждень знань з основ безпеки життєдіяльності\". Протягом цього тижня учні відвідали Делятинську пожежну частину, де були ознайомленні з основними причинами пожеж, їх статистикою в нашому регіоні. Працівники ДСНС продемонстрували учням пожену техніку, засоби та спорядження. З учнями 11 класів був проведений конкурс \"Брейншторм - Безпека життєдіяльності\". Також учні відвідали Делятинську військову частину, де їм провели екскурсію. Під час екскурсії учні ознайомилися з основними правилами безпеки та відвідали обладнаний кабінет \"Охорони праці\". екскурсія до пожежної частини конкурс \"Брейншторм-безпека життєдіяльності\" Екскурсія у військову частину",
        "date": "2019-10-25",
        "imgUrl": "images/jimdo/news/n_076.jpg"
    },
    {
        "id": "jimdo-84",
        "title": "МІЖШКІЛЬНИЙ РЕСУРСНИЙ ЦЕНТР – ЗАКЛАД ОСВІТИ ДЛЯ ПРОФІЛЬНОГО, ПРОФЕСІЙНОГО НАВЧАННЯ І ГУРТКОВОЇ РОБОТИ В ОТГ",
        "excerpt": "Замість міжшкільних навчально-виробничих комбінатів тепер утворюватимуть міжшкільні ресурсні центри (МРЦ). Положення про міжшкільний ресурсний центр затверджене Міністерством освіти і...",
        "content": "Замість міжшкільних навчально-виробничих комбінатів тепер утворюватимуть міжшкільні ресурсні центри (МРЦ). Положення про міжшкільний ресурсний центр затверджене Міністерством освіти і науки України від 09.11.2018р. № 1221 (чинне з 15.02. 2019р.). Із набрання чинності Положення про МРЦ, втратив чинність наказ МОН від 30.11. 1993р. № 430 «Про затвердження Положення про міжшкільний навчально-виробничий комбінат» з 28.09.2022р. Тобто міжшкільні навчально-виробничі комбінати (МНВК) до 28. 09. 2022р. мають реорганізуватись в МРЦ. Міжшкільним ресурсним центром визначається юридична особа, яка здійснює ресурсне забезпечення освітнього процесу в шкільних закладах. МРЦ, який має ліцензію на провадження освітньої діяльності у сфері професійної (професійно-технічної) освіти, має право надавати відповідні освітні послуги, на договірній основі, за кошти фізичних, або юридичних осіб. Заклади освіти, які направляють учнів до ресурсного центру, передають останньому педагогічне навантаження з предметів навчального плану, в тому обсязі, що забезпечує якісне оволодіння обраного напрямку навчання. І як пояснила Міністр освіти і науки Лілія Гриневич: «Багатьом закладам на разі бракує ресурсів, обладнання, лабораторій, де учні могли б навчатися застосовувати набуті теоретичні знання на практиці. У міжшкільному ресурсному центрі можуть створювати умови для навчання учнів одразу з кількох закладів, проводити як шкільні, так і позашкільні заняття. Йдеться про обладнання стаціонарних та пересувних лабораторій, учнівських теплиць, зимових садів, виробничих майстерень, басейнів, спортивних майданчиків. Такий підхід дає можливість сконцентрувати ресурси та забезпечити кращі умови одразу для великої кількості дітей». Такий підхід МОН для створення МНЦ взятий з досвіду створення і роботи МНВК – де ще у 70-80-их роках ХХ ст. була створена міжшкільна навчальна база професійної підготовки учнів для подальшого працевлаштування їх на базових підприємствах. У 90 роки ХХ ст. і на початку ХХІ ст. також на базі комбінатів була створена база комп’ютерної техніки для вивчення предмету інформатика у загальноосвітніх школах. За новим освітнім законом, нова українська школа має бути профільною і її мають запустити не пізніше 2027 року, але закон також допускає, що 10-12 класи за новим стандартом можуть запустити раніше. І створення профільних класів в старшій школі спрямоване, перш за все на те, щоб якомога правильніше спрямувати школярів в майбутню професію. Вказати учневі правильний освітній шлях, та зорієнтувати на усвідомлений і відповідальний вибір свого майбутнього. Мета профільного навчання: забезпечення можливостей для рівного доступу учнівської молоді до здобуття загальноосвітньої профільної та початкової допрофесійної підготовки; гарантування неперервної освіти впродовж усього життя; виховання особистості, здатної до самореалізації, професійного зростання й мобільності в умовах реформування сучасного суспільства. Основними завданнями профільного навчання є: створення умов для врахування й розвитку навчально-пізнавальних і професійних інтересів, нахилів, здібностей і потреб учнів старшої школи в процесі їхньої загальної підготовки; виховання в учнів любові до праці, забезпечення умов для їхнього життєвого і професійного самовизначення, формування готовності до свідомого вибору й оволодіння майбутньою професією; формування соціальної, комунікативної, інформаційно-технічної, технологічної, компетенцій учнів на допрофільному рівні, спрямування підлітків щодо майбутньої професійної діяльності; забезпечення наступно-перспективних зв’язків між загальною середньою і професійною освітою відповідно до обраного профілю. Структура профільного навчання у новій українській школі передбачає п’ять основних напрямків профілізації: суспільно гуманітарний, природничо-математичний, технологічний, художньо-естетичний, спортивний. Для того, щоб старшокласники обрали у профільній школі потрібний їм предмет для поглибленого вивчення, школа має мати достатню кількість учнів для 3-4 паралельних класів. Про це розповів заступник міністра освіти і науки Павло Хобзей, а також він зазначив: «Найбільша проблема в тому, що мережа шкіл, яка є зараз, не дає нам можливість організувати профільне навчання. У більш ніж третини шкіл у сільській місцевості є один 10-ий клас, і в ньому навчаються не більше десяти учнів. Якщо кожен учень захоче вивчати інший предмет поглиблено, ми не зможем це зробити з фінансових причин. Ми думаємо прописати закон «Про загальну середню освіту,» що в профільній школі повинно бути не менше 100 учнів які навчаються у 10 класі. Тому, коли перейдемо до НУШ, мережа академічних ліцеїв повинна забезпечити мінімум 3-4 класи на паралелі». У комплексі заходів модернізації освіти в Україні велике значення надається розв’язанню проблем загальноосвітньої школи сільської місцевості, що завжди залишається важливою складовою освітньої системи, та покликана сприяти збереженню й розвитку національних традицій, моральних цінностей, зростанню унікального потенціалу вітчизняної культури. Основне завдання кожної сільської школи повинне базуватись на принципі – допомогти реалізувати кожному учневі його особистий вибір. Але якщо ми розглянемо профільне навчання як створення того чи іншого профільного класу, то сама ідея профільності старшої школи у сільській місцевості, а також і в селищі стає нереальною. В Делятинському ОТГ сільська (школа) ліцей – єдиний освітній заклад у селі. Крім того усі ліцеї ОТГ включаючи навіть селищні є малокомплектні, що не дає можливості створити декілька профільних класів. Базуючись на особливостях ліцеїв Делятинського ОТГ і досвіду роботи Делятинського МНВК з професійної підготовки учнів – для профільного навчання учнів закладів освіти ОТГ, найкраще підходить міжшкільний ресурсний центр, як модель опорної старшої школи. Ця модель навчання комбінатом застосовується вже понад тридцять років для професійного навчання учнів загальноосвітніх шкіл. Модель «Міжшкільний ресурсний центр», це єдиний освітній простір – який створюється шляхом об’єднання в єдиний освітній МРЦ з структурними підрозділами (школами) ліцеями філіалами. Години варіативної складової (шкіл) ліцеїв філіалів делегуються ресурсному центру, так як до тепер передаються МНВК. Таким чином МРЦ забезпечить профільний рівень виробничих предметів у повному обсязі, а також дасть можливість отримати одну із первинних професій усім бажаючим учням. Переваги цієї моделі: забезпечено освітній вибір учнів; розширено коло спілкування школярів; усунено негативну дію соціального та інформаційного чинників сільського середовища; зробить учнів більш самостійними і впевненими. З затвердженням Положення «Про міжшкільний ресурсний центр» місцева влада і відділ освіти отримали нові можливості для розбудови оптимальної сучасної інфраструктури навчальних закладів – природничих лабораторій, майстерень, комп’ютерних класів, спортивних майданчиків та інших можливостей для поглибленого вивчення предметів, професійного навчання та гурткової роботи. На даний час досвід природничих лабораторій має тільки Мала академія наук України. На базі МАН діє лабораторний комплекс природничого напрямку МанЛаб, покликаний допомагати талановитим українським учням у наукових та навчальних дослідженнях в дистанційному інтернетному та очному режимі. На жаль МанЛаб діють лише в кількох областях України, але вони мають дуже хороші результати з досконалення наукової освіти і в контексті шкільної освіти, і також позашкільної роботи. З відкриттям МРЦ появиться широкий спектр можливостей створити кращі умови для учнів не тільки для старшої профільної школи, але й для початкової і базової середньої. 15 серпня 2018р. у Житомирській області організовано Баранівський міжшкільний ресурсний центр, який є пілотним проектом для опробації спільно з МОН України нового підходу шкільної програми трудового навчання. Аналогів цього проекту ще не має в Україні, його інноваційність є мультьдоступність по принципу – «відкритий для усіх», тобто до обладнання, майстерень і класів матимуть доступ не тільки учні, а й будь-хто з мешканців ОТГ. В рамках проекту для учнів Баранівського міського ОТГ обладнані майстерні і комп’ютерний клас з 3D принтером, а також планується будівництво парника. Майстерні обладнані швейними машинами та іншим обладнанням, сучасними деревообробними і металообробними станками та іншими інструментами. Діти під керівництвом вчителів навчаються працювати у цих майстернях, а також на 3D принтері та оргтехніці, виробляють різні сувеніри та побутові речі і швейні вироби. Таким чином МРЦ дозволив створити умови для набуття досвіду роботи із різною технікою. Крім того, у вільний від навчання час техніку за невеликі кошти можуть брати в оренду місцеві мешканці, для виробництва різних товарів та виробів. Пілотний проект Баранівського МРЦ опробовується МОН у зв’язку з тим, що вже у 2022-2023 навчальному році учні 5 класів будуть навчатись за програмою трудового навчання нової української школи, і до 2022 року такі майстерні і класи мали би бути обладнанні у всіх ОТГ України бо це є вимога часу. Міжшкільні ресурсні центри (міжшкільні навчально-виробничі комбінати) крім профільного і професійного навчання мають право забезпечувати здобуття загальної середньої освіти - згідно розділу ІІ, частини третьої, статті 9 із змінами, внесеними згідно Закону України «Про загальну середню освіту» №2442-VI від 06.07.2010р; в редакції Закону № 2145-VIII від 05.09.2017р. Новітній навчальний заклад МРЦ для нової української школи просто необхідний, який в перспективі об’єднає: міжшкільний навчально-виробничий комбінат, центр дитячої творчості, станцію юних техніків, натуралістичний центр, та спортивну школу в єдиний ресурсний центр відділу освіти ОТГ.",
        "date": "2019-07-07",
        "imgUrl": "images/jimdo/news/n_084.jpg"
    },
    {
        "id": "jimdo-85",
        "title": "Каскадні навчання \"Протидія та попередження булінгу в закладах освіти\"",
        "excerpt": "12 квітня на базі Делятинського МРЦ психолог ресурсного центру Янцюк Уляна провела каскадне навчання «Протидія та попередження булінгу в закладах освіти» для працівників психологічної...",
        "content": "12 квітня на базі Делятинського МРЦ психолог ресурсного центру Янцюк Уляна провела каскадне навчання «Протидія та попередження булінгу в закладах освіти» для працівників психологічної служби закладів освіти Делятинської ОТГ.",
        "date": "2019-04-12",
        "imgUrl": "images/jimdo/news/n_085.jpg"
    },
    {
        "id": "jimdo-86",
        "title": "Конкурс \"Найкращий з професії\"",
        "excerpt": "28 березня в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються для професії \"Водій транспортних засобів\" та \"Тракторист\". У конкурсі взяли учасників...",
        "content": "28 березня в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються для професії \"Водій транспортних засобів\" та \"Тракторист\". У конкурсі взяли учасників навчальних груп 11- х класів, з Делятинського ліцею №1, Делятинського ліцею №2, Делятинського ліцею №3 та Чорнопотоківського ліцею. Укорочені між собою між собою знаки правил дорожнього руху, будови та технічної експлуатації автомобілів та тракторів і демонструють свої навички та професійні вміння керувати транспортними засобами. Всі учні продемонстрували відмінні результати. За підсумками конкурсу переможців у категорії \"Водій транспортних засобів категорії\" (вантажний автомобіль) здобуваємо Чорнопотоківського ліцею Остап'юк Василь, друзів місцевості зайнятих Чорнопотоківського ліцею Дячук Володимир. В категорії \"Категорія транспортних засобів\" (легковий автомобіль) перемогу здобула учениця Чорнопотоківського ліцею Василишин Ганна І місце, ІІ місце - учениця Делятинського ліцею №3 Степанюк Мар'яна, ІІІ місце - учениця Делятинського ліцею №2 Подольська Анастасія. В категорії \"Тракторист\" перемогу здобули учні Чорнопотоківського ліцею Колопенко Василь І місце, ІІ - місце - Тимінський Іван. Всі переможці отримали від адміністрації ресурсного центру цінні призи та грамоти. Завантажити фото",
        "date": "2019-03-28",
        "imgUrl": "images/jimdo/news/n_086.jpg"
    },
    {
        "id": "jimdo-87",
        "title": "Ярмарок професій",
        "excerpt": "22 березня Делятинський МРЦ взяв участь у профорієнтаційному заході \"Ярмарок професій\", який організував Надвірнянський центр зайнятості на базі Делятинського ліцею №2. На ярмарок були...",
        "content": "22 березня Делятинський МРЦ взяв участь у профорієнтаційному заході \"Ярмарок професій\", який організував Надвірнянський центр зайнятості на базі Делятинського ліцею №2. На ярмарок були запрошені представники вищих та професійно-технічних навчальних закладів Івано-Франківської області. В рамках заходу проводилися майстер-класи та профорієнтаційні бесіди. Працівники профорієнтаційної служби Делятинського МРЦ провели з учнями 9-х класів екскурсію по ресурсного центру.",
        "date": "2019-03-22",
        "imgUrl": "images/jimdo/news/n_087.jpg"
    },
    {
        "id": "jimdo-89",
        "title": "Тиждень спецкурсів \"Професійні проби\"",
        "excerpt": "з 11 по 15 лютого в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на склі, камені тощо. Учні...",
        "content": "з 11 по 15 лютого в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на склі, камені тощо. Учні демонстрували свої роботи.",
        "date": "2019-02-17",
        "imgUrl": "images/jimdo/news/n_089.jpg"
    },
    {
        "id": "jimdo-91",
        "title": "Святкування 30-річчя комбінату",
        "excerpt": "Фотозвіт події «Святкування 30-річчя комбінату» (2018-10-28), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Святкування 30-річчя комбінату» (2018-10-28), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2018-10-28",
        "imgUrl": "images/jimdo/news/n_091.jpg"
    },
    {
        "id": "jimdo-92",
        "title": "30 - річчя Делятинського МНВК",
        "excerpt": "Фотозвіт події «30 - річчя Делятинського МНВК» (2018-10-19), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «30 - річчя Делятинського МНВК» (2018-10-19), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2018-10-19",
        "imgUrl": "images/jimdo/news/n_092.jpg"
    },
    {
        "id": "jimdo-95",
        "title": "Випуск 2018!",
        "excerpt": "В Делятинському МРЦ 20 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному...",
        "content": "В Делятинському МРЦ 20 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному центрі, бажали успіхів в майбутньому життєвому шляху. Директор ресурсного центру Сергєєв Валерій Леонідович вітаючи випускників зазначив що, здобута ними, в стінах ресурсного центру, професія- це лише перша сходинка в їх професійній кар'єрі, побажав їм постійно вдосконалюватися, не стояти на місці, досягнути професійних вершин, а також знайти для себе таку професію, щоб вони з бажанням працювати, йшли зранку на роботу, із задоволенням від виконаної роботи поверталися до дому. У 2018 році Делятинський міжшкільний ресурсний центр підготував і випустив 179 кваліфікованих робітників з таких професій: Водій автотранспортних засобів категорії \"В\" - 49 чоловік. Водій автотранспортних засобів категорії \"С\" - 44 чоловіка. Тракторист - 34 чоловіка. Оператор комп'ютерного набору - 28 чоловік. Продавець продовольчих товарів - 17 чоловік. Екскурсовод - 7 чоловік.",
        "date": "2018-06-20",
        "imgUrl": "images/jimdo/news/n_095.jpg"
    },
    {
        "id": "jimdo-102",
        "title": "Конкурс \"Найкращий водій\"",
        "excerpt": "28.03.2018 в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються за професією \"водій транспортних засобів\". В конкурсі взяли участь учні навчальних...",
        "content": "28.03.2018 в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються за професією \"водій транспортних засобів\". В конкурсі взяли участь учні навчальних груп 11- х ресурсного центру класів, з Делятинського ліцею №1, Делятинського ліцею №2, Делятинського ліцею №3, Зарічанського та Чорнопотоківського ліцеїв, а також Білоославської ЗОШ І-ІІІ ст. Учні змагалися між собою в знанні правил дорожнього руху, будови та технічної експлуатації автомобіля та демонстрували свої навички та професійні вміння керування вантажним та легковим автомобілями. Всі учні продемонстрували відмінні результати. За підсумками конкурсу перемогу в категорії \"Водій транспортних засобів категорії С\" (вантажний автомобіль) здобув учень Делятинського ліцею №2 Станіщук Василь, друге місце зайняв учень Білоославської ЗОШ І-ІІІ ступенів Юрик Василь, третє - учень Зарічанського ліцею - Маковійчук Денис. В категорії \"Водій транспортних засобів категорії В\" (легковий автомобіль) перемогу здобули учениці Чорнопотоківського ліцею: Шовгенюк Марія - І місце, Тимінська Василина - ІІ місце, Шовгенюк Людмила - ІІІ місце. Всі переможці отримали від адміністрації ресурсного центру цінні призи та грамоти.",
        "date": "2018-04-06",
        "imgUrl": "images/jimdo/news/n_102.jpg"
    }
];


let appState = {
    view: 'public',
    page: 'home',
    lang: 'uk',
    colors: {
        primary: '#0d3156',
        secondary: '#164576',
        accent: '#d9b34d',
        bg: '#f8fafc',
        text: '#0f172a'
    },
    settings: {
        address: "78442, Україна, Івано-Франківська обл., смт. Делятин, вул. 16 липня, буд. 112",
        phone1: "(03475) 43218",
        phone2: "097-690-89-12",
        email: "delyatynmnvk@gmail.com",
        instagram: "https://www.instagram.com/delyatyn_dmrc/",
        schedule: "Пн-Пт: 10:00 - 15:00",
        mapLat: 48.4625,
        mapLng: 24.6208
    },
    translations: {
        uk: { home: 'Головна', news: 'Новини', about: 'Про нас', directions: 'Напрямки роботи', contacts: 'Контакти', search: 'Пошук по сайту...', back: 'Назад на головну', faq: 'Часті запитання', contactUs: 'Зв\'яжіться з нами', send: 'Надіслати', name: 'Ваше ім\'я', phone: 'Телефон', message: 'Повідомлення' },
        en: { home: 'Home', news: 'News', about: 'About', directions: 'Directions', contacts: 'Contacts', search: 'Search...', back: 'Back to home', faq: 'FAQ', contactUs: 'Contact us', send: 'Send', name: 'Your name', phone: 'Phone', message: 'Message' }
    },
    faq: [
        { q: 'Як вступити до МРЦ?', a: 'Для вступу необхідно звернутися до приймальної комісії з паспортом та документами про освіту. Прийом здійснюється з вересня по жовтень.' },
        { q: 'Які документи потрібні для вступу?', a: 'Паспорт (або свідоцтво про народження), документ про освіту (атестат), 4 фотографії 3х4, медична довідка.' },
        { q: 'Чи є гуртожиток?', a: 'Ні, ресурсний центр не надає житло. Навчання проводиться в денний час.' },
        { q: 'Яка вартість навчання?', a: 'Навчання за кошти державного бюджету для учнів 9-11 класів. Курси автосправи — за окрему плату.' },
        { q: 'Чи можна отримати диплом державного зразка?', a: 'Так, після успішного закінчення навчання видається диплом державного зразка про присвоєння робітничої кваліфікації.' },
        { q: 'Які категорії водіїв можна отримати?', a: 'Категорія "В" (легковий автомобіль), "С" та "С1" (вантажний автомобіль). Також перепідготовка з "В" на "С1".' }
    ],
    testimonials: [
        { name: "Ольга Мельник", role: "Мама учня", text: "Син закінчив курси водіїв і тепер працює у логістичній компанії. Дякую викладачам за якісну підготовку та індивідуальний підхід!", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop&crop=face" },
        { name: "Іван Петренко", role: "Випускник 2023", text: "Отримав професію столяра і зараз працюю у меблевій майстерні. Навчання було цікавим та практичним. Рекомендую!", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=face" },
        { name: "Наталія Коваль", role: "Батько учениці", text: "Дочка навчалася на кравця і тепер шиє вишиванки на замовлення. Дуже задоволені якістю навчання та ставленням викладачів.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=128&h=128&fit=crop&crop=face" },
        { name: "Андрій Бойко", role: "Випускник 2022", text: "Курси водіїв дали мені можливість швидко знайти роботу. Викладачі досвідчені, навчальна база на високому рівні.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop&crop=face" }
    ],
    siteNews: [
        {
            id: "fb1",
            title: "З Різдвом Христовим! Привітання від колективу ДМРЦ",
            excerpt: "Святкове відеопривітання колективу Делятинського міжшкільного ресурсного центру з Різдвом Христовим.",
            content: "Колектив Делятинського міжшкільного ресурсного центру щиро вітає учнів, батьків, випускників і партнерів із Різдвом Христовим! Оригінальна публікація у Facebook: https://www.facebook.com/reel/1646600453389698/",
            date: "2026-12-25",
            imgUrl: "images/ig/christmas_dec25.jpg"
        },
        {
            id: "fb2",
            title: "Набір на курси — чекаємо на тебе!",
            excerpt: "Триває набір на навчання в Делятинському МРЦ. Довідки за телефоном +380 (67) 150 86 59.",
            content: "Запрошуємо на курси та професійну підготовку до Делятинського міжшкільного ресурсного центру. Звертайтеся за телефоном +380 (67) 150 86 59 або переглядайте допис у Facebook: https://www.facebook.com/reel/1156121210661284/",
            date: "2026-11-30",
            imgUrl: "images/ig/reel_2.jpg"
        },
        {
            id: "fb3",
            title: "Резиденція Святого Миколая у Делятинській громаді",
            excerpt: "Святкові локації, ярмарок, розваги та зустріч зі Святим Миколаєм для дітей і дорослих громади.",
            content: "У Делятинській громаді відкриває свої двері Резиденція Святого Миколая! На гостей чекають різноманітні святкові локації, казкова атмосфера, цікаві розваги, ярмарок і приємні сюрпризи. Оригінальний допис у Facebook: https://www.facebook.com/reel/2094278281326889/",
            date: "2026-11-29",
            imgUrl: "images/ig/reel_3.jpg"
        },
        {
            id: "fb4",
            title: "Знайомство з Університетом Короля Данила на базі ДМРЦ",
            excerpt: "Профорієнтаційна зустріч представників УКД та Фахового коледжу зі здобувачами освіти Делятинського МРЦ.",
            content: "На базі Делятинського міжшкільного ресурсного центру відбулася профорієнтаційна зустріч представників Університету Короля Данила та Фахового коледжу УКД зі здобувачами освіти Делятинського МРЦ та учнями Білославського ліцею імені Марійки Підгірянки. Оригінальний допис у Facebook: https://www.facebook.com/reel/40706014895679118/",
            date: "2026-11-27",
            imgUrl: "images/ig/reel_5.jpg"
        },
        {
            id: "ig5",
            title: "Актуальна підготовка за ПДР 2026",
            excerpt: "Навчання водіїв у Делятинському МРЦ проходить за оновленими матеріалами та ілюстрованими посібниками ПДР 2026.",
            content: "У Делятинському МРЦ теоретична підготовка майбутніх водіїв проводиться за актуальними посібниками «ПДР 2026 з коментарями та ілюстраціями», з використанням макетів перехресть, стендів та навчального тренажера. Дивіться в Instagram: https://www.instagram.com/delyatyn_dmrc/reel/Df1jKi8I-Ai/",
            date: "2026-11-17",
            imgUrl: "images/ig/reel_8.jpg"
        },
        {
            id: "ig6",
            title: "Майстер-клас для учнів 4-го класу",
            excerpt: "Інтерактивне заняття та знайомство школярів із професіями у Делятинському МРЦ.",
            content: "Викладачі Делятинського МРЦ провели цікавий майстер-клас для учнів 4-го класу — діти активно брали участь та знайомилися з практичними навичками. Дивіться відео в Instagram: https://www.instagram.com/delyatyn_dmrc/reel/De81e0Io4GV/",
            date: "2026-10-26",
            imgUrl: "images/ig/masterclass.jpg"
        },
        ...JIMDO_NEWS_ARCHIVE
    ],
    blocks: [
        {
            id: "hero",
            type: "hero",
            title: "Головний екран (Hero)",
            visible: true,
            data: {
                headline: "Делятинський МРЦ",
                subheadline: "Здобудьте затребувану професію для успішного майбутнього. Практичне навчання, досвідчені викладачі та державне свідоцтво.",
                btnText: "Обрати професію"
            }
        },
        {
            id: "stats",
            type: "stats",
            title: "Цифри та Факти (Статистика)",
            visible: true,
            data: {
                items: [
                    { number: 44, suffix: "+", text: "Років досвіду" },
                    { number: 7293, suffix: "+", text: "Випускників (1989–2017)" },
                    { number: 295, suffix: "", text: "Учнів у 2025–2026 н.р." },
                    { number: 18, suffix: "", text: "Педагогічних працівників" }
                ]
            }
        },
        {
            id: "news",
            type: "facebook_feed",
            title: "Новини (Facebook стрічка)",
            visible: true,
            data: {
                heading: "Останні новини ресурсного центру"
            }
        },
        {
            id: "history",
            type: "article",
            title: "Історія становлення",
            visible: true,
            data: {
                heading: "Історія становлення ресурсного центру",
                content: "Делятинський міжшкільний ресурсний центр (раніше — міжшкільний навчально-виробничий комбінат, МНВК) веде свою історію з 1 вересня 1982 року (рішення №420 виконкому Івано-Франківської обласної Ради від 14 листопада 1980 р., реорганізований у МНВК рішенням Надвірнянської районної ради №126 від 14 вересня 1988 р.). Перший випуск — 29 учнів із посвідченням водія категорії «С». Засновником і багаторічним директором закладу був Валерій Леонідович Сергєєв. У 2025–2026 н.р. заклад очолює директор Наталія Романівна Морозова; триває перехід до оновленого формату Міжшкільного ресурсного центру (ДМРЦ).",
                imgUrl: "images/jimdo/history/sergeyev_1982.jpg",
                history: [
                    { year: "1982", title: "Заснування", text: "1 вересня 1982 року створено Делятинську міжшкільну навчально-виробничу майстерню згідно рішення виконкому Івано-Франківської обласної Ради. Перший випуск — 29 учнів з посвідченням водія категорії «С»." },
                    { year: "1982-1989", title: "Розвиток майстерні", text: "Навчання 480 учнів з шкіл Делятина за профілями: автосправа, меблеве виробництво, столярна справа, виробництво харчових продуктів. Тісна співпраця з Делятинським лісокомбінатом, деревообробною та харчосмаковою фабриками." },
                    { year: "1989", title: "Перепрофілювання", text: "Введення предмету «Інформатика» та встановлення 26 персональних комп'ютерів. Нові профілі: продавець, кравець, столяр будівельний, водій категорії «В», електрозварник, кухар." },
                    { year: "1992-2001", title: "Розширення мережі", text: "До закладу приєднуються школи: ЗОШ №3 (1992), Зарічанська ЗОШ (1999), Чорнопотоківська ЗОШ (2000), Чорноославська ЗОШ (2001). Організовано підвіз учнів автобусом ПАЗ 3201." },
                    { year: "2001", title: "Філія в Ланчині", text: "Створено філію з автосправи в селищі Ланчин на базі ЗОШ І-ІІІ ст. Навчання учнів Ланчинської, Краснянської та Саджавської шкіл." },
                    { year: "2002", title: "Перша ліцензія", text: "Отримано першу ліцензію для здійснення професійної підготовки за спеціальностями: водій категорій «В» та «С», оператор комп'ютерного набору." },
                    { year: "2004", title: "Профільне навчання", text: "Відкриття філій: Краснянська ЗОШ — тракторна справа, Білоославська ЗОШ — швейна справа та автосправа. Професійна підготовка: тракторист, лісник, водій категорії «В»." },
                    { year: "2005", title: "Розширення ліцензій", text: "Отримано ліцензії на підготовку за спеціальностями: водій категорій «В» та «С», тракторист, екскурсовод, продавець продовольчих товарів, оператор комп'ютерного набору." },
                    { year: "2008", title: "Атестація", text: "Установа атестована як заклад професійно-технічної освіти. Відкриття підготовки «Операторів комп'ютерного набору» на базі Ланчинської філії." },
                    { year: "2012", title: "Акредитація МВС", text: "Акредитація органами МВС на право підготовки водіїв: категорія «В» — 150 осіб, «С1» — 150 осіб, «С» — 150 осіб. Повторна акредитація у 2017 році." },
                    { year: "Сьогодні", title: "Сучасний МРЦ", text: "44+ роки досвіду, 5000+ випускників, 12 сучасних кабінетів, власний автопарк, швейні та столярні майстерні. Підготовка за професіями: водій, кравець, оператор ПК, столяр." }
                ],
                stats: { total: 7293, drivers_c: 1042, drivers_b: 1491, drivers_bc: 650, sellers: 896, tailors: 519, welders: 10, cooks: 12, operators: 773, carpenters: 562, data_entry: 370, tourism: 19, guides: 126, tractorists: 719, foresters: 104 }
            }
        },
        {
            id: "professions",
            type: "grid",
            title: "Напрямки роботи (Професії)",
            visible: true,
            data: {
                heading: "Напрямки роботи та підготовки",
                items: [
                    { title: "Водій автотранспортних засобів", desc: "Категорії 'В', 'С', 'С1'. Повний курс теорії (ПДР, будова авто) та практичного водіння з досвідченими інструкторами на власному автопарку.", icon: "ph-steering-wheel", color: "blue",
                      detail: { duration: "12-36 тижнів", price: "за окрему плату (курси)", certificate: "Диплом державного зразка",
                        content: "Навчання водіїв транспортних засобів у Делятинському МРЦ — це комплексна підготовка, що поєднує теоретичні знання та практичні навички. Курс включає вивчення правил дорожнього руху, будови автомобіля, основ безпеки, а також практичне водіння на власному автопарку ресурсного центру. Наші викладачі та інструктори забезпечують гнучкий графік навчання. Теоретичні заняття проводяться в кабінетах, обладнаних комп'ютерами, проектором, стендами, макетами світлофорів та перехресть. Терміни навчання: категорія «В» — 12 тижнів (18+ років) або 36 тижнів (неповнолітні до 17 років); категорія «С» і «С1» — 36 тижнів.",
                        images: ["https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1549317661-bd32c8ce0afa?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=500&fit=crop"] } },
                    { title: "Кравець", desc: "Навчання крою та шиття, робота з сучасними матеріалами, створення одягу за індивідуальними мірками в обладнаних швейних майстернях.", icon: "ph-scissors", color: "rose",
                      detail: { duration: "36 тижнів", price: "за кошти держбюджету", certificate: "Диплом державного зразка",
                        content: "Професія кравця — це мистецтво створення одягу, що поєднує творчість з технічною майстерністю. У Делятинському МРЦ учні опановують крій, шиття, обробку тканин та створення одягу за індивідуальними мірками. Навчання проходить у спеціалізованих швейних майстернях, обладнаних сучасними машинами. Випускники отримують навички, що дозволяють працювати у ательє, швейних майстернях або відкрити власний бізнес.",
                        images: ["https://images.unsplash.com/photo-1558171813-4c088753af8f?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=500&fit=crop"] } },
                    { title: "Оператор комп'ютерного набору", desc: "Основи ПК, досконале володіння офісними програмами, швидкісний друк та основи роботи в мережі Інтернет у сучасних кабінетах інформатики.", icon: "ph-desktop", color: "purple",
                      detail: { duration: "36 тижнів", price: "за кошти держбюджету", certificate: "Диплом державного зразка",
                        content: "Професія оператора комп'ютерного набору — це базова IT-професія, що відкриває двері у цифровий світ. Учні опановують основи роботи з комп'ютером, текстовими та табличними редакторами, електронною поштою та інтернет-технологіями. Навчання проходить у сучасних кабінетах інформатики, обладнаних комп'ютерами та проекторами. Випускники можуть працювати операторами, секретарями, контент-менеджерами або продовжити навчання в IT-сфері.",
                        images: ["https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=500&fit=crop"] } },
                    { title: "Столяр", desc: "Художня та практична робота з деревиною, виготовлення меблів та класичних столярних виробів у спеціалізованому цеху.", icon: "ph-ruler", color: "amber",
                      detail: { duration: "36 тижнів", price: "за кошти держбюджету", certificate: "Диплом державного зразка",
                        content: "Столярна справа — одна з найстаріших та найшанованіших професій. У Делятинському МРЦ учні опановують роботу з деревиною: різання, стругання, з'єднання, обробка та декорування. Спеціалізований столярний цех обладнаний усім необхідним для виготовлення меблів, дверей, вікон та декоративних виробів. Випускники стають кваліфікованими столярами, теслями або меблярами, здатними працювати на підприємствах чи відкрити власну майстерню.",
                        images: ["https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=500&fit=crop", "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&h=500&fit=crop"] } },
                    { title: "Тракторист", desc: "Практична підготовка на тракторі Т-40М з причепом 2ПТС, основи будови, обслуговування та ПДР на власній базі й філії у Ланчині.", icon: "ph-tractor", color: "green",
                      detail: { duration: "36 тижнів", price: "за кошти держбюджету", certificate: "Диплом державного зразка",
                        content: "Професія тракториста — одна з традиційних і затребуваних у громаді. Навчання охоплює будову, технічне обслуговування тракторів, охорону праці, правила дорожнього руху та практичне керування трактором Т-40М на маневровому майданчику (зокрема у філії при Ланчинському ліцеї ім. Юрія Шкрумеляка).",
                        images: ["images/jimdo/resources/res_08.jpg", "images/jimdo/history/sadjawka_2007.jpg", "images/jimdo/resources/res_02.jpg"] } },
                    { title: "Перукар (перукар-модельєр)", desc: "Сучасна підготовка з перукарської справи, стрижки, укладання та догляду за волоссям в оновленій майстерні.", icon: "ph-sparkle", color: "rose",
                      detail: { duration: "36 тижнів", price: "за кошти держбюджету", certificate: "Диплом державного зразка",
                        content: "Напрям «Перукар (перукар-модельєр)» — один із найпопулярніших серед учнівської молоді згідно зі звітом за 2025–2026 н.р. У закладі проведено поточний ремонт майстерні перукарської справи, де учні відпрацьовують базові та сучасні практичні навички.",
                        images: ["images/ig/masterclass.jpg", "images/jimdo/resources/res_10.jpg"] } },
                    { title: "Продавець продовольчих товарів", desc: "Товарознавство, організація торговельних процесів, робота з вагами, касовими апаратами та сканерами штрих-кодів.", icon: "ph-shopping-cart", color: "amber",
                      detail: { duration: "36 тижнів", price: "за кошти держбюджету", certificate: "Диплом державного зразка",
                        content: "Підготовка за професією «Продавець продовольчих товарів» ведеться з використанням кабінету організації та технології торговельних процесів, лабораторії товарознавства, електронних ваг, контрольно-касових апаратів та сканерів штрих-кодів.",
                        images: ["images/jimdo/history/trade_lesson.jpg", "images/jimdo/resources/res_10.jpg"] } }
                ]
            }
        },
                {
            id: "administration",
            type: "team",
            title: "Адміністрація",
            visible: true,
            data: {
                heading: "Керівництво ресурсного центру",
                pageLink: "administration",
                items: [
                    { name: "Морозова Наталія Романівна", role: "Директор (2025–2026 н.р.)", desc: "Вчитель автосправи, спеціаліст першої категорії. Педагогічний стаж: 14 років. Очолює заклад у період трансформації в Міжшкільний ресурсний центр.", imgUrl: "images/jimdo/teachers/morozova.jpg" },
                    { name: "Сергєєв Валерій Леонідович", role: "Засновник, багаторічний директор (1982–2025)", desc: "Вчитель автотракторної справи, вища категорія, вчитель-методист. Педагогічний стаж: 46 років. Нагороджений нагрудним знаком «Відмінник освіти» та «Медаллю Макаренка».", imgUrl: "images/jimdo/teachers/sergeyev.jpg" },
                    { name: "Сергєєва Мар'яна Валеріївна", role: "Заступник директора з навчально-виробничої роботи", desc: "Вчитель виробничого навчання та охорони праці, перша категорія. Педагогічний стаж: 25 років.", imgUrl: "images/jimdo/teachers/sergeyeva.jpg" },
                    { name: "Бублик Назар Іванович", role: "Заступник директора з АГР", desc: "Вчитель технологій і виробничого навчання, спеціаліст. Педагогічний стаж: 2 роки.", imgUrl: "images/jimdo/teachers/bublyk.jpg" },
                    { name: "Поліщук Наталія Юріївна", role: "Методист з профорієнтації", desc: "Вчитель курсу «Побудова кар'єри», перша категорія. Педагогічний стаж: 20 років.", imgUrl: "images/jimdo/teachers/polishchuk.jpg" },
                    { name: "Янцюк Уляна Михайлівна", role: "Психолог-профконсультант", desc: "Практичний психолог, вчитель курсу «Психологія життєвого успіху», перша категорія. Педагогічний стаж: 12 років.", imgUrl: "images/jimdo/teachers/yantsiuk.jpg" }
                ]
            }
        },
        {
            id: "teachers",
            type: "team",
            title: "Педагогічний колектив",
            visible: true,
            data: {
                heading: "Наші викладачі та майстри",
                items: [
                    { name: "Сергєєв Валерій Леонідович", role: "Засновник, багаторічний директор (1982–2025)", desc: "Спеціаліст вищої категорії, вихователь-методист. Педагогічний стаж: 46 років. Гасло: «Вчитись, вчитись і ще раз вчитись». Освіта: Тернопільський державний педагогічний інститут, Івано-Франківський автотранспортний технікум.", imgUrl: "images/jimdo/teachers/sergeyev.jpg" },
                    { name: "Морозова Наталія Романівна", role: "Директор, вчитель автосправи", desc: "Спеціаліст першої категорії. Викладає: водій автотранспортних засобів категорії «В». Педагогічний стаж: 14 років. Гасло: «Навчати та виховувати так, щоб у кожному дитячому серці запалити вогник пізнання, мислення та добра».", imgUrl: "images/jimdo/teachers/morozova.jpg" },
                    { name: "Сергєєва Мар'яна Валеріївна", role: "ЗДНВР, вчитель", desc: "Спеціаліст першої категорії. Викладає: охорона праці, виробниче навчання. Педагогічний стаж: 25 років. Гасло: «Навчу кожного, хто хоче вчитися».", imgUrl: "images/jimdo/teachers/sergeyeva.jpg" },
                    { name: "Бублик Назар Іванович", role: "ЗДАГР, вчитель технологій", desc: "Спеціаліст. Викладає: основи правових знань, будова тракторів, інформаційні технології. Педагогічний стаж: 2 роки. Гасло: «Без минулого немає майбутнього. Працюй сьогодні на завтра».", imgUrl: "images/jimdo/teachers/bublyk.jpg" },
                    { name: "Поліщук Наталія Юріївна", role: "Методист з профорієнтації", desc: "Спеціаліст першої категорії. Викладає: побудова кар'єри. Педагогічний стаж: 20 років. Гасло: «Вік живи - вік учись! Роби добро і добро тобі вернеться!».", imgUrl: "images/jimdo/teachers/polishchuk.jpg" },
                    { name: "Мойсяк Петро Ігорович", role: "Вчитель, майстер в/н", desc: "Спеціаліст першої категорії, майстер виробничого навчання І категорії. Викладає: фінансова грамотність, оператор ЕОМ. Педагогічний стаж: 11 років.", imgUrl: "images/jimdo/teachers/moisiak.jpg" },
                    { name: "Паневник Христина Євгеніана", role: "Лікар по випуску водіїв", desc: "Спеціаліст. Викладає: забезпечення безпеки дорожнього руху. Педагогічний стаж: 12 років. Гасло: «Здоровий водій - запорука безпеки на дорозі».", imgUrl: "images/jimdo/teachers/panevnyk.jpg" },
                    { name: "Дикан Василь Васильович", role: "Майстер практичного водіння", desc: "Спеціаліст. Викладає: водій категорії «В», будова автомобіля. Педагогічний стаж: 13 років. Гасло: «Допомогти дитині знайти себе в світі та світ у собі».", imgUrl: "images/jimdo/teachers/dykan.jpg" },
                    { name: "Мисюк Богдан Васильович", role: "Майстер в/н, інструктор", desc: "Спеціаліст, майстер виробничого навчання I категорії. Викладає: водій категорії «В». Педагогічний стаж: 4 роки.", imgUrl: "images/jimdo/teachers/mysiuk.jpg" },
                    { name: "Дунець Ігор Романович", role: "Майстер в/н, інструктор", desc: "Спеціаліст вищої категорії, майстер виробничого навчання I категорії. Викладає: практичне водіння. Педагогічний стаж: 16 років. Гасло: «Щоб мати право вчити інших, потрібно вчитися самому».", imgUrl: "images/jimdo/teachers/dunets.jpg" },
                    { name: "Пліщук Микола Михайлович", role: "Інструктор", desc: "Спеціаліст вищої категорії. Викладає: водіння автомобіля. Педагогічний стаж: 31 рік. Гасло: «Найбільша радість для інструктора — коли похвалять його учня».", imgUrl: "images/jimdo/teachers/plishchuk.jpg" },
                    { name: "Кухтарук Володимир Юрійович", role: "Інструктор", desc: "Спеціаліст вищої категорії, майстер виробничого навчання I категорії. Викладає: водій категорії «В». Педагогічний стаж: 16 років.", imgUrl: "images/jimdo/teachers/kukhtaruk.jpg" }
                ]
            }
        },
        {
            id: "graduates",
            type: "graduates",
            title: "Успіхи випускників",
            visible: true,
            data: {
                heading: "Наші випускники — наша гордість",
                subheading: "Історії успіху людей, які розпочали свій професійний шлях у Делятинському МРЦ",
                items: [
                    { name: "Олександр Коваленко", year: "Випуск 2022", profession: "Водій", story: "Після закінчення ресурсного центру отримав категорію 'С'. Зараз працює водієм у логістичній компанії та планує відкрити власний автобізнес.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80" },
                    { name: "Марія Петренко", year: "Випуск 2021", profession: "Кравець", story: "Навчившись крою та шиття, відкрила власну майстерню пошиття вишиванок. Її вироби користуються попитом навіть за кордоном.", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80" },
                    { name: "Андрій Мельник", year: "Випуск 2023", profession: "Оператор ПК", story: "Освоївши основи ПК, пішов працювати в IT-сферу. Зараз працює контент-менеджером у великій компанії та продовжує навчання.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80" },
                    { name: "Наталія Бойко", year: "Випуск 2020", profession: "Столяр", story: "Столярна справа стала справжнім покликанням. Зараз працює майстром у меблевій майстерні та навчає молодь.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80" }
                ]
            }
        },
        {
            id: "resources",
            type: "article",
            title: "Ресурси центру",
            visible: true,
            data: {
                heading: "Матеріально-технічна база",
                content: "Для якісного забезпечення навчального процесу Делятинський МРЦ володіє потужною базою: спеціалізовані кабінети, сучасні майстерні, власний автопарк (у 2025 р. поповнений навчальним автомобілем Volkswagen Golf) та автодром, комп'ютерні класи (та новий ноутбук Asus Vivobook), оновлена майстерня перукарської справи. 4 шкільні автобуси забезпечують підвіз учнів із сіл громади.",
                imgUrl: "images/jimdo/resources/res_01.jpg",
                categories: [
                    { title: "Водій автотранспортних засобів", icon: "ph-steering-wheel", color: "blue", items: [
                        "Кабінет будови, технічного обслуговування, експлуатації автомобіля та охорони праці",
                        "Кабінети правил дорожнього руху та безпеки руху",
                        "Кабінет правил дорожнього руху та медичного забезпечення",
                        "Майстерня з технічного обслуговування та ремонту автотракторної техніки",
                        "Маневровий майданчик для вправ з початкового водіння",
                        "Навчальні автомобілі: ГАЗ 5227, ГАЗ 5327, ГАЗ 53, ГАЗ 5312, УАЗ 4695, ВАЗ 2121, ГАЗ 24, ЗАЗ 110307, ЗАЗ 1102, ГАЗ 3110, ВАЗ 2107, причіп ПГМФ 8302"
                    ], vehicles: ["ГАЗ 5227", "ГАЗ 5327", "ГАЗ 53", "ГАЗ 5312", "УАЗ 4695", "ВАЗ 2121", "ГАЗ 24", "ЗАЗ 110307", "ЗАЗ 1102", "ГАЗ 3110", "ВАЗ 2107"] },
                    { title: "Тракторист", icon: "ph-tractor", color: "green", items: [
                        "Кабінет будови, технічного обслуговування тракторів та охорони праці",
                        "Майстерня з технічного обслуговування та ремонту автотракторної техніки",
                        "Кабінети правил дорожнього руху та безпеки руху",
                        "Маневровий майданчик для вправ з початкового водіння",
                        "Філія при Ланчинському ліцеї ім. Ю.Шкрумеляка: кабінет, майстерня, автодром"
                    ], vehicles: ["Трактор Т-40М з причепом 2ПТС"] },
                    { title: "Оператор комп'ютерного набору", icon: "ph-desktop", color: "purple", items: [
                        "Кабінет професійно-теоретичної підготовки (10 комп'ютерів)",
                        "Лабораторія технологій комп'ютерної обробки інформації (16 комп'ютерів)",
                        "Принтери лазерні — 3 шт.",
                        "МФП (принтер + сканер) — 3 шт.",
                        "Проектор"
                    ] },
                    { title: "Продавець продовольчих товарів", icon: "ph-shopping-cart", color: "rose", items: [
                        "Кабінет організації та технології торговельних процесів",
                        "Лабораторія товарознавства продовольчих товарів",
                        "Електронні ваги та контрольно-касові апарати",
                        "Комп'ютери та електронні сканери штрих-кодів"
                    ] },
                    { title: "Екскурсовод", icon: "ph-map-trifold", color: "amber", items: [
                        "Кабінет екскурсоведення",
                        "Кабінет охорони праці",
                        "Комп'ютерний клас"
                    ] }
                ],
                transport: [
                    { name: "ПАЗ 672Ю", type: "автобус" },
                    { name: "КАВЗ 3270", type: "автобус" },
                    { name: "ЧАЗ А07401", type: "автобус" },
                    { name: "Еталон А08 116", type: "автобус" }
                ]
            }
        },
                {
            id: "documents",
            type: "list",
            title: "Документи",
            visible: true,
            data: {
                heading: "Нормативно-правова база та звіти",
                items: [
                    "Звіт директора Наталії Морозової за 2025–2026 н.р. (включно з фінансовим звітом за 2025 рік).",
                    "Статут Делятинського МРЦ (архівна назва в чинному бланку — Делятинський МНВК).",
                    "Виписка з Єдиного державного реєстру юридичних осіб.",
                    "Сертифікат про державну акредитацію (підготовка водіїв ТЗ).",
                    "Свідоцтво про атестацію Міністерства освіти і науки України.",
                    "Ліцензія МОН України, молоді та спорту та додаток до ліцензії."
                ]
            }
        },
        {
            id: "cyber-safety",
            type: "article",
            title: "«Кібер Брама» — безпека в Інтернеті",
            visible: true,
            data: {
                heading: "«Кібер Брама» — безпека в Інтернеті",
                content: "Інформаційно-просвітницький проєкт у сфері цифрової безпеки, спрямований на підвищення обізнаності дітей, молоді, педагогів та батьків щодо безпечної поведінки в Інтернеті. На платформі зібрано матеріали про кібербулінг, кібергігієну, захист персональних даних, онлайн-шахрайство та небезпечні контакти.",
                imgUrl: "images/jimdo/cyber/cyber_01.jpg"
            }
        },
        {
            id: "occupational-safety",
            type: "article",
            title: "Охорона праці",
            visible: true,
            data: {
                heading: "Охорона праці",
                content: "Навчальні та контрольні матеріали з предмета «Охорона праці» для здобувачів освіти Делятинського МРЦ: правові та організаційні основи, електробезпека, пожежна безпека та підсумкові контрольні тести.",
                imgUrl: "images/jimdo/resources/res_07.jpg"
            }
        },
        {
            id: "legislation",
            type: "article",
            title: "Основи законодавства",
            visible: true,
            data: {
                heading: "Основи законодавства",
                content: "Матеріали та варіанти контрольної роботи з основ законодавства про дорожній рух і правового регулювання транспортної діяльності.",
                imgUrl: "images/jimdo/resources/res_10.jpg"
            }
        },
        {
            id: "methodical",
            type: "article",
            title: "Методична робота",
            visible: true,
            data: {
                heading: "Методична робота педагогічного колективу",
                content: "Педагоги Делятинського МРЦ постійно підвищують кваліфікацію на платформах EdEra, Prometheus, Всеосвіта та «На урок», беруть участь у педагогічних студіях, семінарах і тренінгах, опановують цифрову грамотність, інклюзивну освіту та методи розвитку критичного мислення.",
                imgUrl: "images/ig/banner_speech.jpg"
            }
        },
        {
            id: "procurement",
            type: "article",
            title: "Публічні закупівлі",
            visible: true,
            data: {
                heading: "Публічні закупівлі у системі Prozorro",
                content: "Делятинський МРЦ здійснює публічні закупівлі відкрито та прозоро через систему Prozorro та майданчик SmartTender.biz. Нижче наведено таблицю планів і закупівель закладу.",
                imgUrl: "images/jimdo/resources/res_01.jpg"
            }
        },
        {
            id: "psychology",
            type: "article",
            title: "Психологічна служба",
            visible: true,
            data: {
                heading: "Психологічна служба",
                content: "Психологічна служба у закладі освіти передбачає: соціально-педагогічний патронаж, створений для сприяння взаємодії закладів освіти, сім'ї та суспільства у вихованні здобувачів освіти, їх адаптації до умов соціального середовища, забезпечення консультативної допомоги батькам. Згода батьків на роботу психологічної служби з їх дітьми є обов'язковою. У системі освіти з 2018 року за новим змістом діє психологічна служба, що забезпечує своєчасне і систематичне вивчення психофізичного розвитку здобувачів освіти, мотивів їх поведінки й діяльності.",
                imgUrl: "images/ig/speaker_nov23.jpg"
            }
        },
        {
            id: "anti-bullying",
            type: "article",
            title: "Протидія булінгу",
            visible: true,
            data: {
                heading: "Протидія булінгу",
                content: "У Делятинському МРЦ розроблено та затверджено порядок реагування на випадки булінгу. Профілактика булінгу: Розпізнай! Розкажи! Розрули! Повідомити про булінг можна на анонімну електронну скриньку. План заходів спрямованих на запобігання та протидію булінгу включає: діагностику стану психологічного клімату класу, консультаційну роботу з учасниками освітнього процесу, профілактично-просвітницьку роботу, створення морально безпечного освітнього простору, круглий стіл «Стоп булінг!», тренінг «Толерантне спілкування», зустрічі з представниками поліції.",
                imgUrl: "images/ig/banner_speech.jpg"
            }
        },
        {
            id: "anti-trafficking",
            type: "article",
            title: "Протидія торгівлі людьми",
            visible: true,
            data: {
                heading: "Протидія торгівлі людьми",
                content: "Міжшкільний ресурсний центр звертає увагу учнів на важливість попередження домашнього насильства, торгівлі людьми та гендерної дискримінації. Домашнє насильство — це фізичний або психологічний тиск у сім'ї чи між близькими людьми. Торгівля людьми — це злочин, який полягає у використанні людей для примусової праці або експлуатації. Національна гаряча лінія: 0 800 500 335 (безкоштовно, цілодобово). Для дітей та молоді: 0 800 500 225 або 116 111.",
                imgUrl: "images/jimdo/trafficking/trafficking_01.png"
            }
        },
        {
            id: "mental-health",
            type: "article",
            title: "Ментальне здоров'я",
            visible: true,
            data: {
                heading: "Ментальне здоров'я",
                content: "У межах Всеукраїнської програми ментального здоров'я «Ти як?», ініціативи першої леді України Олени Зеленської, у Делятинському МРЦ психологом Уляною Янцюк був проведений захід з питань психічного здоров'я з учнями. Під час заняття був використаний анімований комікс «Ден і Рора проти корпорації», який розповідає про важливість піклування про ментальне здоров'я. Учні з психологом пропрацювали практики в реальному часі, які допоможуть дбати про свій внутрішній стан.",
                imgUrl: "images/jimdo/mental/mental_02.jpg"
            }
        },
        {
            id: "auto-courses",
            type: "article",
            title: "Курси з автосправи",
            visible: true,
            data: {
                heading: "Курси з автосправи",
                content: "Делятинський МРЦ запрошує на навчання водіїв транспортних засобів за категоріями: «В», «С» і «С1», а також на перепідготовку водіїв категорії «В» та «С1». Наші викладачі та інструктори з водіння забезпечують гнучкий графік навчання. Теоретичні заняття проводяться в кабінетах, обладнаних комп'ютерами, проектором, стендами, плакатами та макетами світлофорів та перехресть. Терміни навчання: категорія «В» — 12 тижнів (18+ років) або 36 тижнів (неповнолітні); категорія «С» і «С1» — 36 тижнів.",
                imgUrl: "images/jimdo/resources/res_02.jpg"
            }
        },
        {
            id: "career-guidance",
            type: "article",
            title: "Профорієнтаційна робота",
            visible: true,
            data: {
                heading: "Профорієнтаційна робота",
                content: "У Делятинському МРЦ з учнями працюють методист з профорієнтації та практичний психолог, які допомагають дітям обрати майбутню професію. Вони проводять тестування, конкурси, добирають напрямки та предмети, знайомлять з вимогами до вступу, розповідають про плюси і мінуси професії. Профорієнтація та навчання впродовж життя — ось наш девіз.",
                imgUrl: "images/jimdo/career/career_01.jpg"
            }
        },
        {
            id: "contests",
            type: "article",
            title: 'Конкурс "Кращий з професії"',
            visible: true,
            data: {
                heading: 'Конкурс "Кращий з професії"',
                content: "Щорічно у Делятинському МРЦ проводиться конкурс «Кращий з професії» серед учнів. Завдання для конкурсу включають теоретичні та практичні завдання з професії: водій транспортних засобів категорій «В» та «С», тракторист. Конкурс сприяє підвищенню якості підготовки кваліфікованих робітників, підвищенню престижу робітничих професій та виявленню талановитих учнів.",
                imgUrl: "images/jimdo/news/n_027.jpg"
            }
        },
        {
            id: "traffic-rules",
            type: "article",
            title: "Правила дорожнього руху",
            visible: true,
            data: {
                heading: "Правила дорожнього руху",
                content: "Правила дорожнього руху — це не набір обмежень, а алгоритм виживання. Кожен пункт ПДР написаний чиїмось болем чи чиїмось життям. Вивчення правил — це не підготовка до іспиту, а побудова моделі поведінки, яка дозволить вам залишитись живими та не зламати чуже життя.",
                imgUrl: "images/jimdo/resources/res_02.jpg",
                topics: [
                    { title: "Кермо = Відповідальність", desc: "Отримання прав — це не лише свобода, а й юридична та моральна відповідальність за життя інших. Автомобіль важить 1-2 тонни і рухається зі швидкістю 60-120 км/год. Це не іграшка." },
                    { title: "Час реакції та гальмівний шлях", desc: "Середній час реакції водія — 0.7-1.5 секунди. На швидкості 60 км/год за цей час автомобіль проїжджає 12-25 метрів. Гальмівний шлях на мокрій дорозі збільшується на 50-70%." },
                    { title: "Паски безпеки та шоломи", desc: "Пасок безпеки знижує ризик загибелі на 45%, а важкої травми — на 50%. Мотошолом зменшує ризик смерті на 37%." },
                    { title: "Захисне водіння", desc: "Принцип «бачу-передбачаю-дію». Завжди тримай дистанцію 2-3 секунди. Передбачай помилки інших водіїв." },
                    { title: "Сліпі зони", desc: "Зона між заднім та бічним дзеркалом — там ховаються автомобілі. Завжди оглядайся перед маневром. Поворот головою — обов'язковий." },
                    { title: "Захист найменш захищених", desc: "Пішоходи, діти біля шкіл, велосипедисти, мотоциклісти — це ті, хто не має металевої клітки навколо себе. Твоя відповідальність перед ними — абсолютна." },
                    { title: "Міф мультизадачності", desc: "Смартфон за кермом відволікає на 3-5 секунд. На 60 км/год це 50-85 метрів навмання. Текстове повідомлення збільшує ризик аварії в 23 рази." },
                    { title: "Самовпевненість та швидкість", desc: "З кожним +10 км/год над дозволеною швидкістю ризик ДТП збільшується на 40%. При 90 км/год гальмівний шлях — 45 метрів, при 120 — 73 метри." },
                    { title: "Алгоритм при ДТП", desc: "1. Зупинись. 2. Увімкни аварійку. 3. Вистав знак аварійної зупинки (30-50 м). 4. Виклич 102/103. 5. Не переміщай потерпілого без крайньої потреби. 6. Надай допомогу до приїзду медиків." },
                    { title: "Домедична допомога", desc: "Перевір свідомість. Забезпеч прохідність дихальних шляхів. Якщо дихає — уклади на бік. Якщо не дихає — починай серцево-легеневу реанімацію (30 натискань / 2 вдихи)." }
                ]
            }
        },
        {
            id: "car-structure",
            type: "article",
            title: "Будова автомобіля",
            visible: true,
            data: {
                heading: "Будова автомобіля",
                content: "Вивчення будови автомобіля — необхідна складова підготовки водія. Учні вивчають пристрій двигуна, трансмісії, ходової частини, гальмівної системи, системи керування та електрообладнання. Практичні заняття проводяться у спеціалізованій майстерні з використанням навчальних стендів та розібраних вузлів автомобілів. Ці знання дозволяють водієві правильно експлуатувати транспортний засіб та виконувати поточний ремонт.",
                imgUrl: "images/jimdo/resources/res_04.jpg",
                topics: [
                    { title: "Загальна будова автомобіля", desc: "Основні вузли та механізми: кузов, двигун, трансмісія, ходова частина, системи автомобіля." },
                    { title: "Двигун внутрішнього згоряння", desc: "Пристрій та принцип роботи ДВЗ. Системи: живлення, змащення, охолодження, запалювання, випуску." },
                    { title: "Трансмісія", desc: "Зчеплення, коробка передач, карданна передача, головна передача, диференціал, півосі." },
                    { title: "Ходова частина", desc: "Рама, передній та задній мости, підвіска, колеса та шини, рульове керування." },
                    { title: "Гальмівна система", desc: "Робоча, запасна, стоянкова гальмівні системи. Гальмівні механізми та приводи." },
                    { title: "Електрообладнання", desc: "Джерела струму, споживачі, освітлення, прилади, система запалювання." }
                ]
            }
        },
        {
            id: "road-safety",
            type: "article",
            title: "Основи безпеки дорожнього руху",
            visible: true,
            data: {
                heading: "Основи безпеки дорожнього руху",
                content: "Безпека дорожнього руху — це комплекс заходів, спрямованих на запобігання дорожньо-транспортним пригодам та зменшення їх наслідків. У Делятинському МРЦ учні вивчають основи безпечного водіння, правила поведінки в складних дорожніх умовах, надання першої медичної допомоги при ДТП, а також психологічні аспекти водіння. Навчання включає практичні заняття з маневрування, гальмування та керування на маневровому майданчику.",
                imgUrl: "images/jimdo/resources/res_05.jpg",
                topics: [
                    { title: "Фактори безпеки", desc: "Технічний стан автомобіля, стан водія, дорожні умови, погодні умови, організація руху." },
                    { title: "Гальмівний шлях", desc: "Фактори, що впливають на гальмівний шлях. Прийоми безпечного гальмування: екстрене, послідовне, переривчасте." },
                    { title: "Динамічний габарит", desc: "Поняття динамічного габариту автомобіля. Значення при маневруванні та проїзді вузьких місць." },
                    { title: "Активна безпека", desc: "Системи ABS, ESP, підсилювачі керма та гальм. Їх призначення та принцип дії." },
                    { title: "Пасивна безпека", desc: "Подушки безпеки, ремені безпеки, конструкція кузова, підголовники. Їх роль при ДТП." },
                    { title: "Надання допомоги при ДТП", desc: "Алгоритм дій при ДТП. Надання першої медичної допомоги. Виклик поліції, швидкої допомоги." }
                ]
            }
        },
        {
            id: "faq",
            type: "faq",
            title: "Часті запитання",
            visible: true,
            data: { heading: "Часті запитання" }
        },
        {
            id: "gallery",
            type: "gallery",
            title: "Галерея",
            visible: true,
            data: {
                heading: "Наш ресурсний центр у фото",
                items: [
                    { url: "images/ig/pdr_desk.jpg", alt: "Автоклас, тренажер водіння та макет перехрестя", category: "Автосправа" },
                    { url: "images/ig/masterclass.jpg", alt: "Майстер-клас для учнів 4-го класу", category: "Навчання" },
                    { url: "images/ig/reel_8.jpg", alt: "Актуальна підготовка за ПДР 2026", category: "Автосправа" },
                    { url: "images/ig/reel_5.jpg", alt: "Зустріч з Університетом Короля Данила", category: "Події" },
                    { url: "images/ig/christmas_dec25.jpg", alt: "Різдвяне привітання від колективу ДМРЦ", category: "Події" },
                    { url: "images/ig/reel_3.jpg", alt: "Резиденція Святого Миколая у Делятинській громаді", category: "Події" },
                    { url: "images/ig/reel_2.jpg", alt: "Набір на курси в Делятинському МРЦ", category: "Навчання" },
                    { url: "images/ig/speaker_nov23.jpg", alt: "Психологічний тренінг «Чому я боюся думки інших?»", category: "Психологія" },
                    { url: "images/ig/banner_speech.jpg", alt: "Виступ викладача Делятинського МРЦ", category: "Психологія" },
                    { url: "images/jimdo/resources/res_01.jpg", alt: "Шкільні автобуси Делятинського МРЦ", category: "Ресурси" },
                    { url: "images/jimdo/resources/res_02.jpg", alt: "Навчальний автотранспорт закладу", category: "Автосправа" },
                    { url: "images/jimdo/news/n_027.jpg", alt: "Конкурс «Найкращий водій» (архів 2023)", category: "Події" }
                ]
            }
        },
        {
            id: "contact-form",
            type: "contact",
            title: "Зворотний зв'язок",
            visible: true,
            data: { heading: "Зв'яжіться з нами" }
        },
        {
            id: "testimonials",
            type: "testimonials",
            title: "Відгуки",
            visible: true,
            data: { heading: "Що кажуть наші учні та батьки" }
        },
        {
            id: "video",
            type: "video",
            title: "Відео-тур",
            visible: true,
            data: { heading: "Віртуальний тур по ресурсному центру", videoUrl: "" }
        },
        JSON.parse(JSON.stringify(DEFAULT_BENEFACTORS_BLOCK)),
        {
            id: "countdown",
            type: "countdown",
            title: "Таймер набору",
            visible: true,
            data: { heading: "До початку набору залишилось" }
        }
    ]
};

function renderApp() {
    const root = document.getElementById('app-root');
    if (appState.view === 'public') {
        if (appState.page === 'admin') {
            root.innerHTML = renderAdminPanel();
        } else {
            root.innerHTML = '<div class="page-transition">' + renderPublicSite() + '</div>';
        }
    } else {
        root.innerHTML = renderAdminPanel();
    }
    attachEventListeners();
    if (typeof hydrateFbMedia === 'function') hydrateFbMedia(root);
}

// Маршрутизація
function navigateTo(page) {
    appState.page = page;
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    closeMobileMenu();
    renderApp();
}

window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1) || 'home';
    appState.page = hash;
    renderApp();
});

// Ініціалізація маршруту
const initialHash = window.location.hash.slice(1) || 'home';
appState.page = initialHash;

// ==========================================
// РЕНДЕР ПУБЛІЧНОГО САЙТУ
// ==========================================
function renderPublicSite() {
    let html = renderHeader();
    
    // Якщо це #quiz (вимкнений розділ) — перенаправляємо на головну
    if (appState.page === 'quiz') {
        appState.page = 'home';
        try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch(e) {}
    }

    // Якщо це сторінка статті/розділу — показуємо тільки її
    const contentPages = ['psychology', 'cyber-safety', 'anti-bullying', 'anti-trafficking', 'mental-health', 'auto-courses', 'career-guidance', 'contests', 'news', 'documents', 'methodical', 'procurement', 'occupational-safety', 'legislation'];
    if (contentPages.includes(appState.page)) {
        if (appState.page === 'news') {
            html += renderNewsPage();
        } else if (appState.page === 'documents') {
            html += renderDocumentsPage();
        } else {
            const block = appState.blocks.find(b => b.id === appState.page);
            if (block) {
                html += renderFullPage(block);
            } else {
                html += renderNotFound();
            }
        }
    } else if (appState.page.startsWith('profession-')) {
        const profIndex = parseInt(appState.page.replace('profession-', ''));
        const profBlock = appState.blocks.find(b => b.type === 'grid');
        if (profBlock && profBlock.data.items[profIndex]) {
            html += renderProfessionPage(profBlock.data.items[profIndex], profIndex);
        } else {
            html += renderNotFound();
        }
    } else if (appState.page === 'teachers') {
        html += renderTeamPage('teachers');
    } else if (appState.page === 'history') {
        const block = appState.blocks.find(b => b.id === 'history');
        if (block) html += renderArticle(block);
        else html += renderNotFound();
    } else if (appState.page === 'administration') {
        html += renderTeamPage('administration');
    } else if (appState.page === 'people') {
        html += renderPeoplePage();
    } else if (appState.page === 'resources') {
        const block = appState.blocks.find(b => b.id === 'resources');
        if (block) html += renderArticle(block);
        else html += renderNotFound();
    } else if (appState.page === 'contact-form') {
        const block = appState.blocks.find(b => b.id === 'contact-form');
        if (block) html += renderContact(block);
        else html += renderNotFound();
    } else if (appState.page === 'traffic-rules' || appState.page === 'car-structure' || appState.page === 'road-safety') {
        const block = appState.blocks.find(b => b.id === appState.page);
        if (block) html += renderArticle(block);
        else html += renderNotFound();
    } else if (appState.page === 'benefactors') {
        const bBlock = appState.blocks.find(b => b.id === 'benefactors') || DEFAULT_BENEFACTORS_BLOCK;
        html += renderBenefactorsSection(bBlock, true);
    } else {
        // Головна сторінка — рендеримо блоки
        let teamCombined = [];
        const blocksOnHome = [];
        appState.blocks.forEach(block => {
            if (!block.visible) return;
            // Збираємо людей для об'єднаного блоку
            if (block.id === 'administration' || block.id === 'teachers') {
                const pfx = block.id === 'administration' ? 'admin' : 'teacher';
                teamCombined.push(...block.data.items.map((it, idx) => ({ ...it, _slotKey: pfx + ':' + idx })));
                return;
            }
            // Блоки які НЕ показуються на головній (тільки через меню)
            const menuOnly = ['documents', 'psychology', 'cyber-safety', 'anti-bullying', 'anti-trafficking', 'mental-health', 'auto-courses', 'career-guidance', 'contests', 'contact-form', 'video', 'traffic-rules', 'occupational-safety', 'car-structure', 'road-safety', 'legislation', 'methodical', 'procurement'];
            if (menuOnly.includes(block.id)) return;
            blocksOnHome.push(block);
        });

        // Рендеримо блоки в правильному порядку
        let teamInserted = false;
        blocksOnHome.forEach(block => {
            // Вставляємо "Команду" після professions
            if (block.id === 'professions' && !teamInserted) {
                html += renderProfessionsGrid(block);
                if (teamCombined.length > 0) html += renderPeopleCombined(teamCombined);
                teamInserted = true;
                return;
            }
            if (block.type === 'hero') html += renderHero(block);
            else if (block.type === 'stats') html += renderStats(block);
            else if (block.type === 'facebook_feed') html += renderFacebookFeed(block);
            else if (block.type === 'grid') html += renderProfessionsGrid(block);
            else if (block.type === 'article') html += renderArticle(block);
            else if (block.type === 'team') html += renderTeam(block);
            else if (block.type === 'graduates') html += renderGraduates(block);
            else if (block.type === 'list') html += renderList(block);
            else if (block.type === 'faq') html += renderFAQ(block);
            else if (block.type === 'gallery') html += renderGallery(block);
            else if (block.type === 'testimonials') html += renderTestimonials(block);
            else if (block.type === 'benefactors') html += renderBenefactorsSection(block, false);
            else if (block.type === 'countdown') html += renderCountdown(block);
        });
        if (!appState.blocks.some(b => b.id === 'benefactors')) {
            html += renderBenefactorsSection(DEFAULT_BENEFACTORS_BLOCK, false);
        }
        // Розділ «Тестування ПДР» вимкнено
    }

    html += renderFloatingContactBtn();
    html += renderVisitCounter();
    html += renderFooter();
    return html;
}


function renderPdfCard(doc, accent = 'primary') {
    const hl = doc.highlight ? 'border-gold-500/60 bg-gradient-to-br from-gold-50/60 to-white ring-1 ring-gold-500/20' : 'border-slate-200 bg-white';
    const badgeCls = doc.highlight ? 'bg-gold-500 text-primary-900' : 'bg-primary-50 text-primary-700';
    return `
    <div class="rounded-2xl p-5 border ${hl} shadow-soft hover:shadow-hover transition-all flex flex-col sm:flex-row sm:items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <i class="ph-fill ph-file-pdf text-2xl"></i>
        </div>
        <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-1">
                ${doc.badge ? `<span class="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${badgeCls}">${esc(doc.badge)}</span>` : ''}
                <span class="text-xs text-slate-400 font-semibold">${esc(doc.size || 'PDF')}</span>
            </div>
            <h3 class="font-bold text-slate-900 leading-snug">${esc(doc.title)}</h3>
            ${doc.subtitle ? `<p class="text-xs text-slate-500 mt-0.5">${esc(doc.subtitle)}</p>` : ''}
        </div>
        <div class="flex items-center gap-2 shrink-0">
            <a href="${escapeAttr(doc.file)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold transition-colors">
                <i class="ph-bold ph-eye"></i> Відкрити
            </a>
            <a href="${escapeAttr(doc.file)}" download class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors" title="Завантажити PDF" aria-label="Завантажити ${escapeAttr(doc.title)}">
                <i class="ph-bold ph-download-simple"></i>
            </a>
        </div>
    </div>`;
}

function renderEduTestsHtml(eduKey, heading = 'Контрольні роботи та завдання (Google Forms)') {
    const sections = EDU_TESTS[eduKey] || [];
    if (!sections.length) return '';
    return `
    <div class="mt-12 bg-slate-50 rounded-3xl p-6 md:p-8 border border-slate-200/80">
        <h2 class="text-2xl font-bold text-slate-900 mb-6 heading-display flex items-center gap-2">
            <i class="ph-bold ph-exam text-primary-600"></i> ${esc(heading)}
        </h2>
        <div class="space-y-4">
            ${sections.map(s => `
            <div class="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                <h3 class="font-bold text-slate-800 mb-3 text-sm md:text-base">${esc(s.title)}</h3>
                <div class="flex flex-wrap gap-2">
                    ${s.links.map(l => `
                    <a href="${escapeAttr(l.url)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold transition-colors border border-primary-100">
                        <i class="ph-bold ph-arrow-square-out"></i> ${esc(l.label)}
                    </a>`).join('')}
                </div>
            </div>`).join('')}
        </div>
    </div>`;
}

function renderDocumentsPage() {
    const r = DIRECTOR_REPORT_SUMMARY;
    return `
    <section class="pt-32 pb-24 min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <button onclick="navigateTo('home');closeMobileMenu()" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-6 transition-colors">
                <i class="ph-bold ph-arrow-left"></i> Назад на головну
            </button>
            <nav class="breadcrumb mb-6" aria-label="Хлібні крихти">
                <a href="#" onclick="navigateTo('home');closeMobileMenu()">Головна</a>
                <span class="breadcrumb-sep">/</span>
                <span class="text-slate-500">Документи</span>
            </nav>
            <div class="mb-10 reveal">
                <span class="text-primary-600 font-black tracking-widest uppercase text-xs mb-2 block">Офіційна інформація</span>
                <h1 class="text-4xl md:text-5xl font-black text-slate-900 heading-display mb-4">Документи та звітність</h1>
                <p class="text-slate-600 text-lg max-w-3xl">Усі установчі, ліцензійні та звітні документи закладу розміщено локально у форматі PDF — доступні для перегляду й завантаження. В окремих архівних бланках зазначено попередню юридичну назву закладу (МНВК) до завершення перейменування на ДМРЦ.</p>
            </div>
            <div class="space-y-4 mb-12 reveal">
                ${DMRC_DOCS.map(d => renderPdfCard(d)).join('')}
            </div>
            <div class="rounded-3xl bg-gradient-to-br from-primary-900 via-primary-600 to-primary-700 text-white p-6 md:p-10 shadow-xl border border-gold-500/30 reveal">
                <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                        <span class="text-gold-400 text-xs font-black uppercase tracking-widest">Коротко зі звіту директора</span>
                        <h2 class="text-2xl md:text-3xl font-black heading-display mt-1">${esc(r.year)} — ${esc(r.director)}</h2>
                    </div>
                    <a href="docs/zvit-dyrektora-2025-2026.pdf" target="_blank" rel="noopener" class="bg-gold-500 hover:bg-gold-400 text-primary-900 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors">
                        Читати повний PDF <i class="ph-bold ph-arrow-up-right ml-1"></i>
                    </a>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div class="bg-white/10 rounded-2xl p-4"><div class="text-3xl font-black text-gold-400">${r.studentsTotal}</div><div class="text-xs text-white/80 mt-1">Учнів (10 кл: ${r.grade10}, 11 кл: ${r.grade11})</div></div>
                    <div class="bg-white/10 rounded-2xl p-4"><div class="text-3xl font-black text-gold-400">${r.teachersTotal}</div><div class="text-xs text-white/80 mt-1">Педагогічних працівників</div></div>
                    <div class="bg-white/10 rounded-2xl p-4"><div class="text-3xl font-black text-gold-400">${r.inclusive}</div><div class="text-xs text-white/80 mt-1">Учнів на інклюзивному навчанні (ІПР)</div></div>
                    <div class="bg-white/10 rounded-2xl p-4"><div class="text-lg font-black text-gold-400 leading-tight">${r.budgetGeneral}</div><div class="text-xs text-white/80 mt-1">Загальний фонд 2025 р.</div></div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-100">
                    <div class="bg-white/5 rounded-2xl p-4 border border-white/10"><strong class="text-gold-400 block mb-1">Придбано за 2025 р.:</strong>${esc(r.acquired)}. Спецфонд: ${esc(r.budgetSpecial)}, програма «Шкільний автобус»: ${esc(r.schoolBusFund)}.</div>
                    <div class="bg-white/5 rounded-2xl p-4 border border-white/10"><strong class="text-gold-400 block mb-1">Оновлення бази:</strong>${esc(r.repairs)}. Пріоритети розвитку: облаштування ресурсної кімнати, тверде покриття автодрому та дах корпусу №1.</div>
                </div>
            </div>
        </div>
    </section>`;
}

function renderFullPageExtras(block) {
    if (block.id === 'psychology') {
        return `
        <div class="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button onclick="navigateTo('cyber-safety')" class="text-left p-5 rounded-2xl bg-slate-50 hover:bg-primary-50 border border-slate-200 transition-colors"><div class="font-bold text-primary-700 mb-1"><i class="ph-bold ph-shield-check mr-1"></i> «Кібер Брама» — безпека в Інтернеті</div><p class="text-xs text-slate-500">Захист персональних даних, кібергігієна, презентація PDF і QR-код.</p></button>
            <button onclick="navigateTo('anti-bullying')" class="text-left p-5 rounded-2xl bg-slate-50 hover:bg-primary-50 border border-slate-200 transition-colors"><div class="font-bold text-primary-700 mb-1"><i class="ph-bold ph-hand-palm mr-1"></i> Протидія булінгу</div><p class="text-xs text-slate-500">10 документів PDF, анонімна скринька, план заходів та корисні ресурси.</p></button>
            <button onclick="navigateTo('anti-trafficking')" class="text-left p-5 rounded-2xl bg-slate-50 hover:bg-primary-50 border border-slate-200 transition-colors"><div class="font-bold text-primary-700 mb-1"><i class="ph-bold ph-lifebuoy mr-1"></i> Протидія торгівлі людьми</div><p class="text-xs text-slate-500">Гарячі лінії 116 123 / 116 111, контакти підтримки та плакати.</p></button>
            <button onclick="navigateTo('mental-health')" class="text-left p-5 rounded-2xl bg-slate-50 hover:bg-primary-50 border border-slate-200 transition-colors"><div class="font-bold text-primary-700 mb-1"><i class="ph-bold ph-heart mr-1"></i> Ментальне здоров’я («Ти як?»)</div><p class="text-xs text-slate-500">Матеріали занять психолога, відеоплейлист та фото.</p></button>
        </div>
        <div class="mt-10 bg-white rounded-3xl p-6 md:p-8 border border-slate-200 space-y-6 text-slate-700 text-sm md:text-base leading-relaxed">
            <div><h3 class="text-lg font-bold text-slate-900 mb-2">Основні напрями роботи психологічної служби</h3>
                <ul class="list-disc pl-5 space-y-1">
                    <li>Психологічне забезпечення освітнього процесу, яке здійснює практичний психолог.</li>
                    <li>Консультативна та профорієнтаційна допомога всім учасникам освітнього процесу в умовах воєнного стану.</li>
                    <li>Участь в освітній діяльності, спрямованій на всебічний розвиток здобувачів освіти.</li>
                    <li>Попередження будь-яких видів і форм насильства, булінгу та конфліктів.</li>
                </ul>
            </div>
            <div><h3 class="text-lg font-bold text-slate-900 mb-2">Обов’язки практичного психолога</h3>
                <ul class="list-disc pl-5 space-y-1">
                    <li>Консультативна допомога учням, батькам і педагогам.</li>
                    <li>Супровід і підтримка дітей, які постраждали від насильства.</li>
                    <li>Формування небайдужого ставлення та безпечного освітнього середовища.</li>
                </ul>
            </div>
            <div><h3 class="text-lg font-bold text-slate-900 mb-2">Затверджений порядок реагування на випадки булінгу</h3>
                <p class="text-slate-600">Правила поведінки учнів, порядки подання/розгляду заяв і реагування на доведені випадки булінгу, застосування заходів виховного впливу, діяльність комісії, план заходів та зразок заяви опубліковані в розділі <a href="#anti-bullying" onclick="navigateTo('anti-bullying')" class="text-primary-600 font-bold underline">«Протидія булінгу»</a>.</p>
            </div>
        </div>`;
    }
    if (block.id === 'cyber-safety') {
        return `
        <div class="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-slate-50 rounded-3xl p-6 border border-slate-200">
                <h3 class="font-bold text-slate-900 text-lg mb-3">Що можна знайти на платформі «Кібер Брама»</h3>
                <ul class="space-y-2 text-sm text-slate-700">
                    <li>• Кібербулінг та протидія онлайн-цькуванню</li>
                    <li>• Безпека дітей в Інтернеті</li>
                    <li>• Захист персональних даних і приватності</li>
                    <li>• Кібергігієна та безпечне спілкування в мережі</li>
                    <li>• Розпізнавання онлайн-шахрайства та фішингу</li>
                    <li>• Навчальні матеріали та рекомендації</li>
                </ul>
            </div>
            <div class="bg-white rounded-3xl p-6 border border-slate-200 flex flex-col items-center text-center">
                <div class="w-48 h-48 overflow-hidden border border-slate-100 rounded-xl p-2 bg-white mb-3"${mediaBoxAttr('cyber:qr', true)}><img ${mediaImgAttrs('cyber:qr', CYBER_QR_IMG, '50% 50%', 'contain')} alt="QR-код Кібер Брама" class="w-full h-full"></div>
                <p class="text-sm font-semibold text-slate-600">Скануйте QR-код та переходьте до матеріалів «Кібер Брама»</p>
            </div>
        </div>
        <div class="mt-8 space-y-3">
            ${renderPdfCard({ title: 'Презентація «Кібер Брама — безпека в Інтернеті»', subtitle: 'Локальна копія презентації у PDF', file: CYBER_PRESENTATION_PDF, size: '5,2 МБ', badge: 'Презентація', highlight: true })}
        </div>
        <div class="mt-6 flex flex-wrap gap-3">
            <a href="https://stopfraud.gov.ua/" target="_blank" rel="noopener" class="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm">Портал «Кібер Брама» <i class="ph-bold ph-arrow-up-right ml-1"></i></a>
            <a href="https://stopfraud.gov.ua/cybersecurity-in-education" target="_blank" rel="noopener" class="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm">Кібербезпека в освіті <i class="ph-bold ph-arrow-up-right ml-1"></i></a>
            <a href="https://stopfraud.gov.ua/cybersecurity-in-life/shahrajski-shemy" target="_blank" rel="noopener" class="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm">Шахрайські схеми <i class="ph-bold ph-arrow-up-right ml-1"></i></a>
        </div>`;
    }
    if (block.id === 'anti-bullying') {
        return `
        <div class="mt-8 p-6 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0"><i class="ph-fill ph-envelope-open text-2xl"></i></div>
            <div>
                <h3 class="font-bold text-slate-900">Анонімна електронна скринька для повідомлень про булінг</h3>
                <p class="text-sm text-slate-700 mt-0.5">Розпізнай! Розкажи! Розрули! Напишіть на <a href="mailto:${ANON_BULLYING_EMAIL}" class="font-bold text-primary-700 underline">${ANON_BULLYING_EMAIL}</a></p>
            </div>
        </div>
        <div class="mt-10">
            <h2 class="text-2xl font-bold text-slate-900 mb-4 heading-display">Документи 2026 р. (Запобігання насильству та булінгу)</h2>
            <div class="space-y-3">${BULLYING_DOCS_2026.map(d => renderPdfCard({ ...d, badge: '2026', highlight: true })).join('')}</div>
        </div>
        <div class="mt-10">
            <h2 class="text-2xl font-bold text-slate-900 mb-4 heading-display">Нормативні документи з протидії булінгу</h2>
            <div class="space-y-3">${BULLYING_DOCS_ARCHIVE.map(d => renderPdfCard({ ...d, badge: 'PDF' })).join('')}</div>
        </div>
        <div class="mt-10 overflow-x-auto bg-white rounded-3xl border border-slate-200 shadow-soft">
            <h2 class="text-xl font-bold text-slate-900 px-6 pt-6 pb-3 heading-display">План заходів із запобігання та протидії булінгу</h2>
            <table class="w-full text-left text-sm">
                <thead class="bg-slate-50 text-slate-600 uppercase text-xs">
                    <tr><th class="px-4 py-3">№</th><th class="px-4 py-3">Захід</th><th class="px-4 py-3">Аудиторія</th><th class="px-4 py-3">Термін</th><th class="px-4 py-3">Відповідальні</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    ${BULLYING_PLAN.map(r => `<tr><td class="px-4 py-3 font-bold">${r.num}</td><td class="px-4 py-3 font-medium text-slate-800">${esc(r.title)}</td><td class="px-4 py-3 text-slate-600">${esc(r.aud)}</td><td class="px-4 py-3 text-slate-600">${esc(r.term)}</td><td class="px-4 py-3 text-slate-600">${esc(r.resp)}</td></tr>`).join('')}
                </tbody>
            </table>
        </div>
        <div class="mt-10 bg-slate-50 rounded-3xl p-6 md:p-8 border border-slate-200">
            <h2 class="text-xl font-bold text-slate-900 mb-4 heading-display">Корисні посилання для учнів, батьків і педагогів</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${BULLYING_LINKS.map(l => `<a href="${escapeAttr(l.url)}" target="_blank" rel="noopener" class="p-3.5 bg-white rounded-xl border border-slate-100 hover:border-primary-300 text-sm font-semibold text-primary-700 flex items-center gap-2 transition-colors"><i class="ph-bold ph-arrow-square-out shrink-0"></i><span>${esc(l.title)}</span></a>`).join('')}
            </div>
        </div>`;
    }
    if (block.id === 'anti-trafficking') {
        return `
        <div class="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="p-6 rounded-2xl bg-primary-900 text-white border border-gold-500/30">
                <span class="text-gold-400 text-xs font-black uppercase">Цілодобово • Безкоштовно • Анонімно</span>
                <h3 class="text-xl font-bold mt-1 mb-2">Національна гаряча лінія з попередження насильства, торгівлі людьми та дискримінації</h3>
                <p class="text-2xl font-black text-gold-400">0 800 500 335 / 116 123</p>
            </div>
            <div class="p-6 rounded-2xl bg-primary-600 text-white">
                <span class="text-gold-100 text-xs font-black uppercase">Цілодобово • Для дітей та молоді</span>
                <h3 class="text-xl font-bold mt-1 mb-2">Національна дитяча гаряча лінія</h3>
                <p class="text-2xl font-black text-gold-400">0 800 500 225 / 116 111</p>
            </div>
        </div>
        <div class="mt-6 p-6 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-2">
            <p><strong>Електронні канали консультування:</strong> <a href="mailto:hotline@la-strada.org.ua" class="text-primary-700 font-bold underline">hotline@la-strada.org.ua</a></p>
            <div class="flex flex-wrap gap-2 pt-1">
                <a href="https://t.me/NHL116123" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-primary-700">Telegram @NHL116123</a>
                <a href="https://t.me/CHL116111" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-primary-700">Telegram @CHL116111</a>
                <a href="https://www.instagram.com/childhotline_ua/" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-primary-700">Instagram @childhotline_ua</a>
                <a href="https://www.facebook.com/childhotline.ukraine/" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-primary-700">Facebook childhotline.ukraine</a>
            </div>
            <p class="pt-2">Ви також завжди можете звернутися до психолога закладу <strong>Уляни Янцюк</strong> або адміністрації.</p>
        </div>
        <div class="mt-10">
            <h2 class="text-2xl font-bold text-slate-900 mb-5 heading-display">Інформаційні матеріали та пам’ятки</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                ${JIMDO_TRAFFICKING_POSTERS.map((p, i) => `<div class="rounded-2xl overflow-hidden border border-slate-200 shadow-soft bg-white"${mediaBoxAttr('trafficking:' + i)}><img ${mediaImgAttrs('trafficking:' + i, p.url, '50% 50%', 'contain')} alt="${escapeAttr(p.alt)}" class="w-full h-full clickable-image" loading="lazy"></div>`).join('')}
            </div>
        </div>`;
    }
    if (block.id === 'mental-health') {
        return `
        <div class="mt-8 flex flex-wrap gap-3">
            <a href="https://www.youtube.com/playlist?list=PLC_UdmXsjq2ceMYVM6IUZVl2GLi1zFpw" target="_blank" rel="noopener" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm"><i class="ph-fill ph-youtube-logo text-xl"></i> Дивитися комікс «Ден і Рора проти корпорації»</a>
        </div>
        <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${JIMDO_MENTAL_PHOTOS.map((p, i) => `<div class="h-72 rounded-2xl overflow-hidden border border-slate-200 shadow-soft bg-slate-100"${mediaBoxAttr('mental:' + i)}><img ${mediaImgAttrs('mental:' + i, p.url, '50% 50%', 'cover')} alt="${escapeAttr(p.alt)}" class="w-full h-full clickable-image" loading="lazy"></div>`).join('')}
        </div>`;
    }
    if (block.id === 'occupational-safety') return renderEduTestsHtml('ohrana');
    if (block.id === 'legislation') return renderEduTestsHtml('zakon');
    if (block.id === 'contests') return renderEduTestsHtml('contest', 'Варіанти конкурсних завдань (Google Forms)');
    if (block.id === 'career-guidance') {
        return `
        <div class="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            ${JIMDO_CAREER_ITEMS.map((c, i) => `
            <div class="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-soft flex flex-col">
                <div class="w-full h-44 overflow-hidden bg-slate-100"${mediaBoxAttr('career:' + i)}><img ${mediaImgAttrs('career:' + i, c.img, '50% 50%', 'cover')} alt="${escapeAttr(c.title)}" class="w-full h-full" loading="lazy"></div>
                <div class="p-5 flex-1 flex flex-col">
                    <h3 class="font-bold text-slate-900 text-lg mb-2">${esc(c.title)}</h3>
                    <p class="text-sm text-slate-600 flex-1 mb-4">${esc(c.desc)}</p>
                    <a href="${escapeAttr(c.url)}" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm">${esc(c.btn)} <i class="ph-bold ph-arrow-up-right"></i></a>
                </div>
            </div>`).join('')}
        </div>`;
    }
    if (block.id === 'auto-courses') {
        return `
        <div class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="p-5 rounded-2xl bg-primary-50 border border-primary-100"><div class="font-black text-primary-700 text-lg mb-1">Категорія «B» (18+)</div><p class="text-sm text-slate-700">12 тижнів (3 місяці). Легковий автомобіль.</p></div>
            <div class="p-5 rounded-2xl bg-primary-50 border border-primary-100"><div class="font-black text-primary-700 text-lg mb-1">Категорія «B» (до 18 р.)</div><p class="text-sm text-slate-700">36 тижнів (9 місяців). Умови: на момент закінчення виповниться 17 років.</p></div>
            <div class="p-5 rounded-2xl bg-primary-50 border border-primary-100"><div class="font-black text-primary-700 text-lg mb-1">Категорії «C», «C1»</div><p class="text-sm text-slate-700">36 тижнів (9 місяців). Вантажний автомобіль та перепідготовка.</p></div>
        </div>
        <div class="mt-8 rounded-3xl overflow-hidden border border-slate-200 shadow-soft h-72 bg-slate-100">
            <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=24.61%2C48.45%2C24.64%2C48.47&layer=mapnik&marker=48.4625%2C24.6208" style="width:100%;height:100%;border:0;" loading="lazy" title="Карта розташування Делятинського МРЦ"></iframe>
        </div>`;
    }
    if (block.id === 'methodical') {
        return `
        <div class="mt-10 space-y-4">
            <h2 class="text-2xl font-bold text-slate-900 heading-display">Індивідуальні методичні теми педагогів</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${Object.entries(JIMDO_TEACHER_EXTRAS).map(([name, info]) => `
                <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                    <div class="font-bold text-slate-900">${esc(name)}</div>
                    <div class="text-xs text-primary-600 font-semibold mt-0.5">${esc(info.subject)}</div>
                    <p class="text-sm text-slate-600 mt-2"><strong>Тема:</strong> ${esc(info.method)}</p>
                </div>`).join('')}
            </div>
        </div>`;
    }
    if (block.id === 'procurement') {
        return `
        <div class="mt-8 mb-6 flex flex-wrap gap-3">
            <a href="${PROCUREMENT_URL}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md"><i class="ph-bold ph-shopping-bag-open text-xl"></i> Переглянути на SmartTender / Prozorro <i class="ph-bold ph-arrow-up-right"></i></a>
        </div>
        <div class="rounded-3xl overflow-hidden border border-slate-200 shadow-soft bg-white">
            <div class="px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-bold text-slate-700">Оприлюднена таблиця публічних закупівель закладу</div>
            <iframe src="${PROCUREMENT_SHEET_EMBED}" class="w-full h-[640px] border-0" loading="lazy" title="Публічні закупівлі Делятинського МРЦ у системі Prozorro"></iframe>
        </div>`;
    }
    return '';
}

// Повноцінна сторінка статті
function renderFullPage(block) {
    return `
    <section class="pt-32 pb-24 min-h-screen">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <button onclick="navigateTo('home');closeMobileMenu()" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-8 transition-colors">
                <i class="ph-bold ph-arrow-left"></i> Назад на головну
            </button>
            <div class="reveal">
                <nav class="breadcrumb mb-6" aria-label="Хлібні крихти">
                    <a href="#" onclick="navigateTo('home');closeMobileMenu()">Головна</a>
                    <span class="breadcrumb-sep">/</span>
                    <span class="text-slate-500">${block.title}</span>
                </nav>
                <span class="text-primary-600 font-black tracking-widest uppercase text-xs mb-3 block">${block.title}</span>
                <h1 class="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-8 heading-display">${block.data.heading}</h1>
                ${block.data.imgUrl ? `<div class="w-full h-[400px] rounded-3xl overflow-hidden shadow-xl mb-8 bg-slate-100"${mediaBoxAttr('block:' + block.id)}><img ${mediaImgAttrs('block:' + block.id, block.data.imgUrl, '50% 50%', 'cover')} alt="${escapeAttr(block.title)}" class="w-full h-full clickable-image"></div>` : ''}
                <div class="prose prose-lg max-w-none text-slate-700 leading-relaxed font-medium text-lg">
                    <p>${block.data.content}</p>
                </div>
                ${renderFullPageExtras(block)}
                <div class="mt-8 pt-6 border-t border-slate-200">
                    <p class="text-sm font-bold text-slate-500 mb-3">Поділитися:</p>
                    <div class="flex gap-3">
                        <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}" target="_blank" class="share-btn share-facebook" aria-label="Facebook"><i class="ph-fill ph-facebook-logo"></i></a>
                        <a href="https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(block.data.heading)}" target="_blank" class="share-btn share-telegram" aria-label="Telegram"><i class="ph-fill ph-telegram-logo"></i></a>
                        <button onclick="navigator.clipboard.writeText(window.location.href);alert('Посилання скопійовано!')" class="share-btn share-copy" aria-label="Копіювати посилання"><i class="ph-bold ph-link"></i></button>
                    </div>
                </div>
            </div>
        </div>
    </section>
    `;
}

// Сторінка новин
window.openNewsArticle = function(id) {
    const item = appState.siteNews.find(n => n.id === id);
    if (!item) return;
    document.getElementById('news-reader-modal')?.remove();
    const srcUrl = NEWS_SOURCE_LINKS[item.id];
    const modal = document.createElement('div');
    modal.id = 'news-reader-modal';
    modal.className = 'fixed inset-0 z-[100] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            ${item.imgUrl ? `<div class="w-full h-72 overflow-hidden rounded-t-3xl bg-slate-100"${mediaBoxAttr('news:' + item.id)}><img ${mediaImgAttrs('news:' + item.id, item.imgUrl, '50% 0%', 'cover')} alt="${escapeAttr(item.title)}" class="w-full h-full"></div>` : ''}
            <div class="p-6 md:p-8">
                <div class="flex items-center justify-between gap-4 mb-3">
                    <span class="text-xs font-bold text-primary-700 bg-primary-50 px-3 py-1 rounded-full">${new Date(item.date).toLocaleDateString('uk-UA', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    <button onclick="document.getElementById('news-reader-modal').remove()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"><i class="ph-bold ph-x"></i></button>
                </div>
                <h2 class="text-2xl font-black text-slate-900 heading-display mb-4">${esc(item.title)}</h2>
                <p class="text-slate-700 leading-relaxed whitespace-pre-line">${esc(item.content)}</p>
                ${srcUrl ? `<a href="${escapeAttr(srcUrl)}" target="_blank" rel="noopener" class="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 text-white font-bold text-sm">Відкрити оригінал <i class="ph-bold ph-arrow-up-right"></i></a>` : ''}
            </div>
        </div>`;
    document.body.appendChild(modal);
    if (typeof hydrateFbMedia === 'function') hydrateFbMedia(modal);
};

window.filterNewsArchive = function(year) {
    document.querySelectorAll('.archive-year-btn').forEach(btn => {
        const active = btn.dataset.year === year;
        btn.classList.toggle('bg-primary-600', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('bg-white', !active);
        btn.classList.toggle('text-slate-600', !active);
    });
    document.querySelectorAll('#jimdo-archive-grid .archive-news-card').forEach(card => {
        card.style.display = (year === 'all' || card.dataset.year === year) ? '' : 'none';
    });
};

function renderNewsPage() {
    const freshNews = appState.siteNews.filter(n => !String(n.id || '').startsWith('jimdo-'));
    const archiveNews = appState.siteNews.filter(n => String(n.id || '').startsWith('jimdo-'));
    const archiveYears = [...new Set(archiveNews.map(n => String(n.date || '').slice(0, 4)).filter(Boolean))].sort().reverse();

    const siteNewsHtml = freshNews.map((item, i) => `
        <article class="reveal bg-white rounded-3xl overflow-hidden shadow-soft hover:shadow-hover transition-all duration-300 group" style="transition-delay: ${i * 0.1}s">
            <div class="relative overflow-hidden">
                <img ${mediaImgAttrs('news:' + item.id, item.imgUrl, '50% 0%', 'cover', true)} alt="${escapeAttr(item.title)}" class="w-full h-56 group-hover:scale-105 transition-transform duration-500 clickable-image" loading="lazy">
                <span class="absolute top-4 left-4 bg-primary-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">${new Date(item.date).toLocaleDateString('uk-UA', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div class="p-6">
                <h3 class="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary-600 transition-colors heading-display">${item.title}</h3>
                <p class="text-slate-600 font-medium leading-relaxed mb-4">${item.excerpt}</p>
                <div class="flex items-center justify-between">
                    ${NEWS_SOURCE_LINKS[item.id] ? `<a href="${NEWS_SOURCE_LINKS[item.id]}" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:text-gold-600"><i class="ph-fill ${NEWS_SOURCE_LINKS[item.id].includes('instagram') ? 'ph-instagram-logo' : 'ph-facebook-logo'}"></i> Оригінал у ${NEWS_SOURCE_LINKS[item.id].includes('instagram') ? 'Instagram' : 'Facebook'} <i class="ph-bold ph-arrow-up-right"></i></a>` : `<span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Новина</span>`}
                    <div class="flex gap-2">
                        <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}" target="_blank" class="share-btn share-facebook" style="width:32px;height:32px;font-size:0.8rem" aria-label="Facebook"><i class="ph-fill ph-facebook-logo"></i></a>
                        <button onclick="navigator.clipboard.writeText(window.location.href);alert('Скопійовано!')" class="share-btn share-copy" style="width:32px;height:32px;font-size:0.8rem" aria-label="Копіювати"><i class="ph-bold ph-link"></i></button>
                    </div>
                </div>
            </div>
        </article>
    `).join('');

    return `
    <section class="pt-32 pb-24 min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <button onclick="navigateTo('home');closeMobileMenu()" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-6 transition-colors">
                <i class="ph-bold ph-arrow-left"></i> Назад на головну
            </button>
            
            <div class="mb-12 reveal">
                <nav class="breadcrumb mb-6" aria-label="Хлібні крихти">
                    <a href="#" onclick="navigateTo('home');closeMobileMenu()">Головна</a>
                    <span class="breadcrumb-sep">/</span>
                    <span class="text-slate-500">Новини</span>
                </nav>
                <h1 class="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 heading-display">Новини ресурсного центру</h1>
                <p class="text-slate-500 text-lg font-medium mt-4 max-w-2xl">Останні події, оголошення та новини Делятинського МРЦ. Слідкуйте за нашим життям!</p>
            </div>

            <!-- Facebook Banner -->
            <div class="bg-gradient-to-r from-primary-900 via-primary-600 to-blue-700 rounded-3xl p-6 md:p-8 mb-12 flex flex-col md:flex-row items-center gap-6 text-white border border-gold-500/30 reveal">
                <div class="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center shrink-0">
                    <i class="ph-fill ph-facebook-logo text-4xl"></i>
                </div>
                <div class="flex-1 text-center md:text-left">
                    <div class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-400 mb-1">
                        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Синхронізовано з офіційною сторінкою Facebook
                    </div>
                    <h3 class="font-bold text-xl mb-1">Живі новини та оголошення закладу</h3>
                    <p class="text-slate-200 text-sm">Усі свіжі публікації автоматично відображаються у стрічці нижче прямо з Facebook.</p>
                </div>
                <a href="${escapeAttr(getFacebookPageUrl())}" target="_blank" rel="noopener" class="bg-white text-primary-700 px-6 py-3 rounded-xl font-bold hover:bg-gold-50 transition-colors whitespace-nowrap">
                    Відкрити Facebook <i class="ph-bold ph-arrow-up-right ml-1"></i>
                </a>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div class="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                    ${siteNewsHtml}
                </div>
                <aside class="lg:col-span-5">
                    <div class="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
                        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                            <span class="font-bold text-slate-900 flex items-center gap-2"><i class="ph-fill ph-facebook-logo text-blue-600 text-xl"></i> Стрічка Facebook</span>
                            <span class="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">Наживо</span>
                        </div>
                        <iframe
                            src="${escapeAttr(getFacebookEmbedUrl(620))}"
                            width="100%"
                            height="620"
                            style="border:none;overflow:hidden;display:block;"
                            scrolling="no"
                            frameborder="0"
                            allowfullscreen="true"
                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                            loading="lazy"
                            title="Стрічка новин Facebook Делятинського МРЦ">
                        </iframe>
                    </div>
                </aside>
            </div>

            ${archiveNews.length ? `
            <div class="mt-20 pt-14 border-t border-slate-200/80 reveal">
                <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <span class="text-primary-600 font-black tracking-widest uppercase text-xs mb-2 block">Збережено зі старого сайту</span>
                        <h2 class="text-3xl font-black text-slate-900 heading-display">Архів новин та подій (2018–2024)</h2>
                        <p class="text-slate-500 text-sm mt-1">Усі фотографії збережено локально. Натисніть на картку, щоб прочитати повний текст.</p>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <button onclick="filterNewsArchive('all')" data-year="all" class="archive-year-btn px-3.5 py-1.5 rounded-full text-xs font-bold bg-primary-600 text-white border border-slate-200">Всі (${archiveNews.length})</button>
                        ${archiveYears.map(y => `<button onclick="filterNewsArchive('${y}')" data-year="${y}" class="archive-year-btn px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-slate-600 border border-slate-200 hover:bg-slate-100">${y}</button>`).join('')}
                    </div>
                </div>
                <div id="jimdo-archive-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${archiveNews.map(item => `
                    <article class="archive-news-card bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-hover transition-all flex flex-col cursor-pointer border border-slate-100" data-year="${esc(String(item.date || '').slice(0, 4))}" onclick="openNewsArticle('${escapeAttr(item.id)}')">
                        ${item.imgUrl ? `<div class="relative overflow-hidden h-44"${mediaBoxAttr('news:' + item.id)}><img ${mediaImgAttrs('news:' + item.id, item.imgUrl, '50% 0%', 'cover')} alt="${escapeAttr(item.title)}" class="w-full h-full" loading="lazy"><span class="absolute top-3 left-3 bg-primary-900/85 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">${new Date(item.date).toLocaleDateString('uk-UA')}</span></div>` : ''}
                        <div class="p-5 flex-1 flex flex-col">
                            <h3 class="font-bold text-slate-900 mb-2 line-clamp-2">${esc(item.title)}</h3>
                            <p class="text-slate-500 text-sm line-clamp-2 flex-1">${esc(item.excerpt)}</p>
                            <span class="mt-3 text-xs font-bold text-primary-600 inline-flex items-center gap-1">Читати повністю <i class="ph-bold ph-arrow-right"></i></span>
                        </div>
                    </article>`).join('')}
                </div>
            </div>` : ''}
        </div>
    </section>
    `;
}

function renderNotFound() {
    return `
    <section class="pt-32 pb-24 min-h-screen flex items-center justify-center">
        <div class="text-center">
            <h1 class="text-6xl font-black text-slate-300 mb-4">404</h1>
            <p class="text-slate-500 text-lg mb-8">Сторінку не знайдено</p>
            <button onclick="navigateTo('home');closeMobileMenu()" class="bg-primary-600 text-white px-6 py-3 rounded-full font-bold hover:bg-primary-700 transition-colors">На головну</button>
        </div>
    </section>
    `;
}

// Сторінка професії
function renderProfessionPage(prof, profIdx = 0) {
    const d = prof.detail || {};
    const colorMap = { blue: 'from-blue-600 to-blue-700', rose: 'from-rose-600 to-rose-700', purple: 'from-purple-600 to-purple-700', amber: 'from-amber-600 to-amber-700', green: 'from-emerald-600 to-emerald-700' };
    const gradient = colorMap[prof.color] || colorMap.blue;
    const images = d.images || [];

    return `
    <section class="pt-24 pb-24 min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <!-- Hero банер -->
        <div class="bg-gradient-to-r ${gradient} text-white py-16 relative overflow-hidden">
            <div class="absolute inset-0 opacity-10"><div class="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2"></div><div class="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/2"></div></div>
            <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <button onclick="navigateTo('home');closeMobileMenu()" class="inline-flex items-center gap-2 text-white/80 hover:text-white font-semibold mb-6 transition-colors">
                    <i class="ph-bold ph-arrow-left"></i> Назад
                </button>
                <div class="flex items-center gap-4 mb-4">
                    ${(() => {
                        const iconImg = getProfessionIconImg(prof);
                        return iconImg
                            ? `<div class="w-20 h-20 bg-white rounded-2xl overflow-hidden shrink-0 shadow-lg border-2 border-white/60"${mediaBoxAttr('proficon:' + profIdx, true)}><img ${mediaImgAttrs('proficon:' + profIdx, iconImg, '50% 50%', 'cover')} alt="${escapeAttr(prof.title)}" class="w-full h-full"></div>`
                            : `<div class="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-4xl backdrop-blur-sm"><i class="ph-bold ${prof.icon || 'ph-briefcase'}"></i></div>`;
                    })()}
                    <div>
                        <h1 class="text-3xl md:text-5xl font-black heading-display">${prof.title}</h1>
                    </div>
                </div>
                <div class="flex flex-wrap gap-4 mt-6">
                    ${d.duration ? `<div class="flex items-center gap-2 bg-white/15 px-4 py-2 rounded-xl backdrop-blur-sm"><i class="ph-bold ph-clock"></i><span class="font-semibold">${d.duration}</span></div>` : ''}
                    ${d.price ? `<div class="flex items-center gap-2 bg-white/15 px-4 py-2 rounded-xl backdrop-blur-sm"><i class="ph-bold ph-currency-circle-dollar"></i><span class="font-semibold">${d.price}</span></div>` : ''}
                    ${d.certificate ? `<div class="flex items-center gap-2 bg-white/15 px-4 py-2 rounded-xl backdrop-blur-sm"><i class="ph-bold ph-seal-check"></i><span class="font-semibold">${d.certificate}</span></div>` : ''}
                </div>
            </div>
        </div>

        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
            <!-- Опис -->
            <div class="reveal mb-12">
                <h2 class="text-2xl font-bold text-slate-900 mb-4 heading-display">Про професію</h2>
                <p class="text-slate-600 text-lg leading-relaxed font-medium">${d.content || prof.desc}</p>
            </div>

            <!-- Галерея -->
            ${images.length > 0 ? `
            <div class="reveal mb-12">
                <h2 class="text-2xl font-bold text-slate-900 mb-6 heading-display">Фотогалерея</h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    ${images.map((img, i) => `
                        <div class="img-overlay rounded-2xl reveal" style="transition-delay: ${i * 0.1}s">
                            <img ${mediaImgAttrs('prof:' + profIdx + ':' + i, img, '50% 50%', 'cover', true)} alt="${escapeAttr(prof.title)}" class="w-full h-56 cursor-pointer clickable-image">
                            <div class="overlay-text">${prof.title}</div>
                        </div>
                    `).join('')}
                </div>
            </div>` : ''}

            <!-- Переваги -->
            <div class="reveal mb-12">
                <h2 class="text-2xl font-bold text-slate-900 mb-6 heading-display">Чому обирають нас</h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 text-center">
                        <div class="w-14 h-14 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"><i class="ph-fill ph-graduation-cap"></i></div>
                        <h3 class="font-bold text-slate-900 mb-2">Досвідчені викладачі</h3>
                        <p class="text-slate-500 text-sm">Педагоги з багаторічним стажем роботи</p>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 text-center">
                        <div class="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"><i class="ph-fill ph-toolbox"></i></div>
                        <h3 class="font-bold text-slate-900 mb-2">Сучасна база</h3>
                        <p class="text-slate-500 text-sm">Обладнані кабінети та майстерні</p>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 text-center">
                        <div class="w-14 h-14 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"><i class="ph-fill ph-certificate"></i></div>
                        <h3 class="font-bold text-slate-900 mb-2">Диплом держзразка</h3>
                        <p class="text-slate-500 text-sm">Визнаний документ про освіту</p>
                    </div>
                </div>
            </div>

            <!-- CTA -->
            <div class="reveal bg-gradient-to-r ${gradient} rounded-3xl p-8 md:p-12 text-white text-center">
                <h2 class="text-2xl md:text-3xl font-black heading-display mb-4">Готові розпочати навчання?</h2>
                <p class="text-white/80 mb-6 max-w-lg mx-auto">Зверніться до приймальної комісії для отримання детальної інформації та запису на навчання.</p>
                <a href="#footer" onclick="navigateTo('home');setTimeout(()=>document.getElementById('footer')?.scrollIntoView({behavior:'smooth'}),300)" class="inline-flex bg-white text-slate-900 px-8 py-3.5 rounded-xl font-bold hover:bg-slate-100 transition-colors gap-2 items-center">
                    <i class="ph-bold ph-phone"></i> Зв'язатися з нами
                </a>
            </div>
        </div>
    </section>
    `;
}

// FAQ Блок
// Тестимоніали
function renderTestimonials(block) {
    const items = appState.testimonials || [];
    const slidesHtml = items.map((item, i) => `
        <div class="testimonial-slide">
            <div class="testimonial-card max-w-2xl mx-auto text-center">
                <div class="w-20 h-20 rounded-full mx-auto mb-4 border-4 border-primary-100 overflow-hidden shadow-md"${mediaBoxAttr('testimonial:' + i, true)}><img ${mediaImgAttrs('testimonial:' + i, item.avatar, '50% 50%', 'cover')} alt="${escapeAttr(item.name)}" class="w-full h-full"></div>
                <p class="text-slate-600 text-lg leading-relaxed italic mb-6 relative z-10">"${item.text}"</p>
                <h4 class="font-bold text-slate-900">${item.name}</h4>
                <p class="text-primary-600 text-sm font-semibold">${item.role}</p>
            </div>
        </div>
    `).join('');

    return `
    <section id="${block.id}" class="py-24 bg-gradient-to-b from-primary-50 to-white overflow-hidden">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 reveal">
                <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 font-bold text-sm mb-6">
                    <i class="ph-fill ph-chat-circle-text text-lg"></i> Відгуки
                </div>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 heading-display">${block.data.heading}</h2>
            </div>
            <div class="relative reveal">
                <div class="overflow-hidden">
                    <div id="testimonial-track" class="testimonial-track">${slidesHtml}</div>
                </div>
                <div class="flex items-center justify-center gap-4 mt-8">
                    <button onclick="moveTestimonial(-1)" class="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-primary-600 hover:border-primary-300 transition-all"><i class="ph-bold ph-caret-left text-xl"></i></button>
                    <div class="testimonial-dots">${items.map((_, i) => `<div class="testimonial-dot ${i === 0 ? 'active' : ''}" onclick="moveTestimonial(${i - testimonialIndex})"></div>`).join('')}</div>
                    <button onclick="moveTestimonial(1)" class="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-primary-600 hover:border-primary-300 transition-all"><i class="ph-bold ph-caret-right text-xl"></i></button>
                </div>
            </div>
        </div>
    </section>
    `;
}

// Відео
function renderVideo(block) {
    return `
    <section id="${block.id}" class="py-24 bg-slate-900 text-white">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 reveal">
                <h2 class="text-3xl md:text-4xl font-black heading-display mb-4">${block.data.heading}</h2>
                <p class="text-slate-400 text-lg">Подивіться як виглядає наш ресурсний центр зсередини</p>
            </div>
            <div class="reveal" style="transition-delay: 0.2s">
                ${block.data.videoUrl ? `
                <div class="video-wrapper">
                    <iframe src="${block.data.videoUrl}" title="${block.data.heading}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
                </div>` : `
                <div class="rounded-3xl border border-gold-500/30 bg-slate-800/70 p-12 text-center">
                    <i class="ph-duotone ph-video-camera text-5xl text-gold-400 mb-4"></i>
                    <p class="text-white font-bold text-lg mb-1">Відео-тур незабаром буде додано</p>
                    <p class="text-slate-400 text-sm">Вкажіть посилання YouTube в панелі керування для відображення відео.</p>
                </div>`}
            </div>
        </div>
    </section>
    `;
}

// Таймер
function renderCountdown(block) {
    return `
    <section id="${block.id}" class="py-16 bg-gradient-to-r from-primary-600 to-blue-600 text-white">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 class="text-2xl md:text-3xl font-black heading-display mb-8 reveal">${block.data.heading}</h2>
            <div id="countdown-timer" class="flex justify-center gap-4 flex-wrap reveal" style="transition-delay: 0.2s">
                <div class="skeleton w-20 h-24 rounded-xl"></div>
                <div class="skeleton w-20 h-24 rounded-xl"></div>
                <div class="skeleton w-20 h-24 rounded-xl"></div>
                <div class="skeleton w-20 h-24 rounded-xl"></div>
            </div>
        </div>
    </section>
    `;
}

function renderGraduates(block) {
    let cards = block.data.items.map((item, index) => `
        <div class="reveal bg-white rounded-3xl p-8 border border-slate-100 shadow-soft hover:shadow-hover transition-all duration-300 graduate-card card-glow" style="transition-delay: ${index * 0.15}s">
            <div class="flex items-center gap-4 mb-5">
                <div class="graduate-avatar overflow-hidden shrink-0"${mediaBoxAttr('grad:' + index, true)}><img ${mediaImgAttrs('grad:' + index, item.avatar, '50% 50%', 'cover')} alt="${escapeAttr(item.name)}" class="w-full h-full"></div>
                <div>
                    <h3 class="text-lg font-bold text-slate-900">${item.name}</h3>
                    <div class="flex items-center gap-2 mt-1">
                        <span class="inline-block px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-bold rounded-full">${item.profession}</span>
                        <span class="text-slate-400 text-xs font-medium">${item.year}</span>
                    </div>
                </div>
            </div>
            <p class="text-slate-600 text-sm leading-relaxed font-medium italic relative z-10">"${item.story}"</p>
        </div>
    `).join('');

    return `
    <section id="${block.id}" class="py-24 bg-gradient-to-b from-primary-50 to-white overflow-hidden">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 reveal">
                <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-100 text-green-700 font-bold text-sm mb-6">
                    <i class="ph-fill ph-trophy text-lg"></i> Історії успіху
                </div>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-4 heading-display">${block.data.heading}</h2>
                <p class="text-slate-500 text-lg font-medium">${block.data.subheading}</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                ${cards}
            </div>
        </div>
    </section>
    `;
}

function renderFAQ(block) {
    const faqHtml = appState.faq.map((item, i) => `
        <details class="faq-item" ${i === 0 ? 'open' : ''}>
            <summary>${item.q}</summary>
            <div class="faq-answer">${item.a}</div>
        </details>
    `).join('');

    return `
    <section id="${block.id}" class="py-24 bg-white border-b border-slate-100">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 reveal">
                <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-700 font-bold text-sm mb-6">
                    <i class="ph-fill ph-question text-lg"></i> FAQ
                </div>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 heading-display">${block.data.heading}</h2>
            </div>
            <div class="reveal">${faqHtml}</div>
        </div>
    </section>
    `;
}

// Галерея
function renderGallery(block) {
    const cats = ['all', ...new Set(block.data.items.map(i => i.category))];
    const itemsHtml = block.data.items.map((item, i) => `
        <div class="img-overlay reveal" style="transition-delay: ${i * 0.05}s" data-cat="${item.category}">
            <img ${mediaImgAttrs('gallery:' + i, item.url, '50% 0%', 'cover', true)} alt="${escapeAttr(item.alt)}" class="w-full h-64 cursor-pointer clickable-image">
            <div class="overlay-text">${item.alt}</div>
        </div>
    `).join('');

    return `
    <section id="${block.id}" class="py-24 bg-slate-50 border-b border-slate-200/60">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 reveal">
                <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 text-purple-700 font-bold text-sm mb-6">
                    <i class="ph-fill ph-images text-lg"></i> Галерея
                </div>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 heading-display">${block.data.heading}</h2>
            </div>
            <div class="flex gap-2 justify-center mb-8 flex-wrap reveal">
                ${cats.map(c => `<button onclick="filterGallery('${c}')" class="gallery-filter px-4 py-2 rounded-full text-sm font-bold transition-all ${c === 'all' ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}" data-cat="${c}">${c === 'all' ? 'Всі' : c}</button>`).join('')}
            </div>
            <div id="gallery-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                ${itemsHtml}
            </div>
            <!-- Живі Reels з Instagram @delyatyn_dmrc -->
            <div class="mt-20 pt-14 border-t border-slate-200/70 reveal">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-pink-500/70 bg-white shrink-0">
                            <img src="logo.png" alt="@delyatyn_dmrc" class="w-full h-full object-contain">
                        </div>
                        <div>
                            <h3 class="text-2xl font-black text-slate-900 heading-display leading-tight">Instagram та Reels</h3>
                            <p class="text-slate-500 text-sm font-medium">@delyatyn_dmrc • 696 читачів • 205 дописів</p>
                        </div>
                    </div>
                    <a href="${escapeAttr(getInstagramUrl())}" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-md hover:opacity-95 transition-opacity whitespace-nowrap">
                        <i class="ph-bold ph-instagram-logo text-lg"></i> Підписатися в Instagram
                    </a>
                </div>
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    ${INSTAGRAM_REELS.map(r => `
                    <div class="ig-reel-card relative aspect-[9/16] rounded-2xl overflow-hidden shadow-soft border border-slate-200/80 bg-slate-900 group"${mediaBoxAttr('ig:' + r.id)}>
                        <img ${mediaImgAttrs('ig:' + r.id, r.cover, '50% 0%', 'cover')} alt="${escapeAttr(r.title)}" class="w-full h-full group-hover:scale-105 transition-transform duration-500" loading="lazy">
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"></div>
                        <span class="absolute top-3 left-3 inline-flex items-center gap-1 bg-black/55 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                            <i class="ph-fill ph-play"></i> Reel
                        </span>
                        <button type="button" onclick="playInstagramReel(this, '${r.id}')" class="absolute inset-0 flex items-center justify-center cursor-pointer" aria-label="Дивитися ${escapeAttr(r.title)}">
                            <span class="w-14 h-14 rounded-full bg-white/90 text-primary-600 shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <i class="ph-fill ph-play text-2xl ml-0.5"></i>
                            </span>
                        </button>
                        <div class="absolute bottom-3 left-3 right-3 text-white pointer-events-none">
                            <p class="font-bold text-xs sm:text-sm leading-snug line-clamp-2 mb-1">${esc(r.title)}</p>
                            <p class="text-[11px] text-white/75">${esc(r.date)}</p>
                        </div>
                        <a href="https://www.instagram.com/delyatyn_dmrc/reel/${r.id}/" target="_blank" rel="noopener" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 hover:bg-pink-600 text-white flex items-center justify-center transition-colors" title="Відкрити в Instagram" aria-label="Відкрити в Instagram">
                            <i class="ph-bold ph-arrow-up-right text-sm"></i>
                        </a>
                    </div>`).join('')}
                </div>
            </div>
        </div>
    </section>
    `;
}

// Форма зворотного зв'язку + Карта
function renderContact(block) {
    return `
    <section id="${block.id}" class="py-24 bg-gradient-to-b from-slate-900 to-slate-800 text-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 reveal">
                <h2 class="text-3xl md:text-4xl font-black heading-display mb-4">${block.data.heading}</h2>
                <p class="text-slate-400 text-lg">Залиште заявку або зв'яжіться з нами будь-яким зручним способом</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <!-- Форма -->
                <div class="reveal">
                    <form onsubmit="event.preventDefault();submitContactForm()" class="space-y-5">
                        <div>
                            <label class="block text-sm font-bold text-slate-300 mb-2">Ім'я *</label>
                            <input type="text" id="cf-name" required class="form-input bg-white/10 text-white border-white/20 placeholder-white/40 focus:border-primary-400" placeholder="Ваше ім'я">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-300 mb-2">Телефон *</label>
                            <input type="tel" id="cf-phone" required class="form-input bg-white/10 text-white border-white/20 placeholder-white/40 focus:border-primary-400" placeholder="+380...">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-300 mb-2">Email</label>
                            <input type="email" id="cf-email" class="form-input bg-white/10 text-white border-white/20 placeholder-white/40 focus:border-primary-400" placeholder="email@example.com">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-300 mb-2">Повідомлення</label>
                            <textarea id="cf-message" class="form-input bg-white/10 text-white border-white/20 placeholder-white/40 focus:border-primary-400 h-32" placeholder="Ваше повідомлення..."></textarea>
                        </div>
                        <button type="submit" class="w-full bg-primary-600 hover:bg-primary-700 text-white py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
                            <i class="ph-bold ph-paper-plane-tilt"></i> Надіслати заявку
                        </button>
                    </form>
                </div>
                <!-- Карта + контакти -->
                <div class="reveal" style="transition-delay: 0.2s">
                    <div class="map-container mb-6 bg-slate-700 h-64 flex items-center justify-center relative overflow-hidden rounded-2xl">
                        <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=24.61%2C48.45%2C24.64%2C48.47&layer=mapnik&marker=48.4625%2C24.6208" style="width:100%;height:100%;border:0;" loading="lazy"></iframe>
                    </div>
                    <div class="space-y-4">
                        <div class="flex items-start gap-4 bg-white/5 rounded-xl p-4 backdrop-blur-sm">
                            <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center shrink-0"><i class="ph-bold ph-map-pin text-primary-400"></i></div>
                            <div><p class="font-bold text-sm">Адреса</p><p class="text-slate-400 text-sm">${appState.settings.address}</p></div>
                        </div>
                        <div class="flex items-start gap-4 bg-white/5 rounded-xl p-4 backdrop-blur-sm">
                            <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center shrink-0"><i class="ph-bold ph-phone text-primary-400"></i></div>
                            <div><p class="font-bold text-sm">Телефони</p><p class="text-slate-400 text-sm">${appState.settings.phone1}<br>${appState.settings.phone2}</p></div>
                        </div>
                        <div class="flex items-start gap-4 bg-white/5 rounded-xl p-4 backdrop-blur-sm">
                            <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center shrink-0"><i class="ph-bold ph-envelope text-primary-400"></i></div>
                            <div><p class="font-bold text-sm">Email</p><p class="text-slate-400 text-sm">${appState.settings.email}</p></div>
                        </div>
                        <div class="flex items-start gap-4 bg-white/5 rounded-xl p-4 backdrop-blur-sm">
                            <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center shrink-0"><i class="ph-bold ph-clock text-primary-400"></i></div>
                            <div><p class="font-bold text-sm">Графік</p><p class="text-slate-400 text-sm">${appState.settings.schedule}</p></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    `;
}

// Фільтрація галереї
window.filterGallery = function(cat) {
    document.querySelectorAll('.gallery-filter').forEach(btn => {
        btn.classList.toggle('bg-primary-600', btn.dataset.cat === cat);
        btn.classList.toggle('text-white', btn.dataset.cat === cat);
        btn.classList.toggle('bg-white', btn.dataset.cat !== cat);
        btn.classList.toggle('text-slate-600', btn.dataset.cat !== cat);
    });
    document.querySelectorAll('#gallery-grid .img-overlay').forEach(item => {
        item.style.display = (cat === 'all' || item.dataset.cat === cat) ? '' : 'none';
    });
};

// Відправка форми
window.submitContactForm = function() {
    const name = document.getElementById('cf-name').value;
    const phone = document.getElementById('cf-phone').value;
    const email = document.getElementById('cf-email').value;
    const message = document.getElementById('cf-message').value;
    if (!name || !phone) return alert('Заповніть обов\'язкові поля!');
    alert(`Дякуємо, ${name}! Вашу заявку надіслано. Ми зв'яжемося з вами найближчим часом.`);
    document.getElementById('cf-name').value = '';
    document.getElementById('cf-phone').value = '';
    document.getElementById('cf-email').value = '';
    document.getElementById('cf-message').value = '';
};

// Плаваюча кнопка контактів
function renderFloatingContactBtn() {
    return `
    <a href="#footer" class="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-primary-600 to-primary-500 text-white w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg shadow-primary-600/30 hover:shadow-xl hover:shadow-primary-600/40 hover:-translate-y-1 transition-all duration-300 pulse-button group" title="Контакти">
        <i class="ph-fill ph-phone-call group-hover:rotate-12 transition-transform"></i>
    </a>
    `;
}

// Лічильник відвідувачів
function renderVisitCounter() {
    let visits = parseInt(localStorage.getItem('mnvk-visits') || '0');
    visits++;
    localStorage.setItem('mnvk-visits', visits);
    return `
    <div class="visit-badge" id="visit-counter">
        <i class="ph-fill ph-eye text-primary-500"></i>
        <span class="ml-1 font-bold">${visits.toLocaleString()}</span> відвідувань
    </div>`;
}

function renderHeader() {
    return `
    <header class="fixed w-full top-0 z-50 transition-all duration-300" id="header">
        <div class="glass-nav absolute inset-0 w-full h-full shadow-sm"></div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div class="flex justify-between items-center h-20">
                <div class="flex-shrink-0 flex items-center gap-3 cursor-pointer group" onclick="window.scrollTo(0,0)">
                    <div class="w-12 h-12 rounded-full overflow-hidden shadow-lg shadow-primary-500/20 group-hover:shadow-primary-500/40 transition-shadow border-2 border-gold-500/70 bg-white">
                        <img src="logo.png" alt="Делятинський МРЦ" class="w-full h-full object-contain" onerror="this.parentElement.innerHTML='<div class=\'w-full h-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-black text-xl\'>Д</div>'">
                    </div>
                    <span class="font-black text-xl tracking-tight text-slate-900 hidden lg:block uppercase">ДМРЦ</span>
                </div>
                
                <!-- Десктопне меню -->
                <nav class="hidden md:flex space-x-1 lg:space-x-4 items-center text-sm lg:text-base">
                    <a href="#home" onclick="navigateTo('home');closeMobileMenu()" class="text-slate-600 hover:text-primary-600 font-semibold px-2.5 py-2 transition-colors link-underline whitespace-nowrap">Головна</a>
                    <a href="#news" onclick="navigateTo('news')" class="text-slate-600 hover:text-primary-600 font-semibold px-2.5 py-2 transition-colors link-underline whitespace-nowrap">Новини</a>
                    <a href="#benefactors" onclick="navigateTo('benefactors')" class="text-gold-700 hover:text-primary-600 font-bold px-2.5 py-2 transition-colors link-underline whitespace-nowrap">Благодійники</a>
                    
                    <!-- Випадаюче меню: Про нас -->
                    <div class="relative group">
                        <button class="flex items-center gap-1 text-slate-600 hover:text-primary-600 font-semibold px-3 py-2 transition-colors">
                            Про нас <i class="ph-bold ph-caret-down text-xs"></i>
                        </button>
                        <div class="absolute hidden group-hover:block top-full left-0 pt-2 w-64">
                            <div class="bg-white shadow-xl shadow-slate-200/50 rounded-xl py-2 border border-slate-100/80 transform origin-top transition-all duration-300 group-hover:scale-100 scale-95">
                                <a href="#history" onclick="navigateTo('history')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Історія становлення ресурсного центру</a>
                                <a href="#administration" onclick="navigateTo('administration')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Адміністрація</a>
                                <a href="#teachers" onclick="navigateTo('teachers')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Педагогічний колектив</a>
                                <a href="#resources" onclick="navigateTo('resources')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Ресурси центру</a>
                                <a href="#documents" onclick="navigateTo('documents')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Документи</a>
                            </div>
                        </div>
                    </div>

                    <!-- Випадаюче меню: Напрямки роботи -->
                    <div class="relative group">
                        <button class="flex items-center gap-1 text-slate-600 hover:text-primary-600 font-semibold px-3 py-2 transition-colors">
                            Напрямки роботи <i class="ph-bold ph-caret-down text-xs"></i>
                        </button>
                        <div class="absolute hidden group-hover:block top-full left-0 pt-2 w-[280px]">
                            <div class="bg-white shadow-xl shadow-slate-200/50 rounded-xl py-2 border border-slate-100/80 max-h-[70vh] overflow-y-auto custom-scrollbar transform origin-top transition-all duration-300 group-hover:scale-100 scale-95">
                                <a href="#professions" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Всі професії (Загальне)</a>
                                <div class="h-px bg-slate-100 my-1"></div>
                                <a href="#psychology" onclick="navigateTo('psychology')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Психологічна служба</a>
                                <a href="#cyber-safety" onclick="navigateTo('cyber-safety')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">«Кібер Брама» (безпека)</a>
                                <a href="#anti-bullying" onclick="navigateTo('anti-bullying')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Протидія булінгу</a>
                                <a href="#anti-trafficking" onclick="navigateTo('anti-trafficking')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Протидія торгівлі людьми</a>
                                <a href="#mental-health" onclick="navigateTo('mental-health')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Ментальне здоров'я</a>
                                <a href="#auto-courses" onclick="navigateTo('auto-courses')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Курси з автосправи</a>
                                <a href="#methodical" onclick="navigateTo('methodical')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Методична робота</a>
                                <a href="#career-guidance" onclick="navigateTo('career-guidance')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Профорієнтаційна робота</a>
                                <a href="#contests" onclick="navigateTo('contests')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Конкурс «Кращий з професії»</a>
                                <div class="h-px bg-slate-100 my-1"></div>
                                <p class="px-4 py-1 text-xs font-bold text-slate-400 uppercase">Навчальний процес</p>
                                <a href="#traffic-rules" onclick="navigateTo('traffic-rules')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Правила дорожнього руху</a>
                                <a href="#occupational-safety" onclick="navigateTo('occupational-safety')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Охорона праці</a>
                                <a href="#road-safety" onclick="navigateTo('road-safety')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Основи безпеки дорожнього руху</a>
                                <a href="#car-structure" onclick="navigateTo('car-structure')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Будова автомобіля</a>
                                <a href="#legislation" onclick="navigateTo('legislation')" class="block px-4 py-2 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-medium">Основи законодавства</a>
                            </div>
                        </div>
                    </div>
                    
                    <a href="#procurement" onclick="navigateTo('procurement')" class="text-slate-600 hover:text-primary-600 font-semibold px-2.5 py-2 transition-colors link-underline whitespace-nowrap">Закупівлі</a>
                </nav>
                
                <div class="hidden md:flex items-center space-x-4">
                    <button onclick="openSearch()" class="text-slate-600 hover:text-primary-600 p-2 rounded-lg transition-colors" title="Пошук (Ctrl+K)" aria-label="Пошук">
                        <i class="ph-bold ph-magnifying-glass text-lg"></i>
                    </button>
                    <div id="dark-mode-toggle" class="dark-toggle" onclick="toggleDarkMode()" role="switch" aria-label="Темна тема" tabindex="0"></div>
                    <a href="#footer" class="bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-md shadow-primary-600/20 border border-gold-500/40 hover:shadow-lg hover:shadow-primary-600/30 hover:-translate-y-0.5">Контакти</a>
                </div>

                <!-- Кнопка мобільного меню -->
                <div class="md:hidden flex items-center">
                    <button id="mobile-menu-btn" class="text-slate-600 hover:text-primary-600 focus:outline-none p-2" onclick="toggleMobileMenu()" aria-label="Меню" aria-expanded="false">
                        <i class="ph ph-list text-3xl"></i>
                    </button>
                </div>
            </div>
        </div>

        <!-- Мобільне випадаюче меню -->
        <div id="mobile-menu" class="mobile-menu md:hidden bg-white border-b border-slate-100 shadow-xl absolute w-full left-0 max-h-[85vh] overflow-y-auto">
            <div class="px-4 pt-2 pb-6 flex flex-col space-y-2">
                <a href="#home" onclick="navigateTo('home');closeMobileMenu()" class="mobile-menu-item block px-3 py-3 text-base font-semibold text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg">Головна</a>
                <a href="#news" onclick="navigateTo('news');closeMobileMenu()" class="mobile-menu-item block px-3 py-3 text-base font-semibold text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg">Новини</a>
                <a href="#benefactors" onclick="navigateTo('benefactors');closeMobileMenu()" class="mobile-menu-item block px-3 py-3 text-base font-bold text-gold-700 bg-gold-50/70 hover:bg-gold-100 rounded-lg flex items-center gap-2"><i class="ph-fill ph-hand-heart text-gold-600"></i> Благодійники / Допомогти</a>
                
                <!-- Мобільний акордеон: Про нас -->
                <details class="group">
                    <summary class="flex justify-between items-center px-3 py-3 text-base font-semibold text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg cursor-pointer">
                        Про нас <i class="ph-bold ph-caret-down transform group-open:rotate-180 transition-transform"></i>
                    </summary>
                    <div class="pl-6 pb-2 space-y-2">
                        <a href="#history" onclick="navigateTo('history')" class="block py-2 text-sm font-medium text-slate-600">Історія становлення ресурсного центру</a>
                        <a href="#administration" onclick="navigateTo('administration')" class="block py-2 text-sm font-medium text-slate-600">Адміністрація</a>
                        <a href="#teachers" onclick="navigateTo('teachers')" class="block py-2 text-sm font-medium text-slate-600">Педагогічний колектив</a>
                        <a href="#resources" onclick="navigateTo('resources')" class="block py-2 text-sm font-medium text-slate-600">Ресурси центру</a>
                        <a href="#documents" onclick="navigateTo('documents');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Документи</a>
                    </div>
                </details>

                <!-- Мобільний акордеон: Напрямки роботи -->
                <details class="group">
                    <summary class="flex justify-between items-center px-3 py-3 text-base font-semibold text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg cursor-pointer">
                        Напрямки роботи <i class="ph-bold ph-caret-down transform group-open:rotate-180 transition-transform"></i>
                    </summary>
                    <div class="pl-6 pb-2 space-y-2 max-h-64 overflow-y-auto">
                        <a href="#professions" onclick="closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Всі професії</a>
                        <a href="#psychology" onclick="navigateTo('psychology');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Психологічна служба</a>
                        <a href="#cyber-safety" onclick="navigateTo('cyber-safety');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">«Кібер Брама» (безпека)</a>
                        <a href="#anti-bullying" onclick="navigateTo('anti-bullying');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Протидія булінгу</a>
                        <a href="#anti-trafficking" onclick="navigateTo('anti-trafficking');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Протидія торгівлі людьми</a>
                        <a href="#mental-health" onclick="navigateTo('mental-health');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Ментальне здоров'я</a>
                        <a href="#auto-courses" onclick="navigateTo('auto-courses');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Курси з автосправи</a>
                        <a href="#methodical" onclick="navigateTo('methodical');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Методична робота</a>
                        <a href="#career-guidance" onclick="navigateTo('career-guidance');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Профорієнтаційна робота</a>
                        <a href="#contests" onclick="navigateTo('contests');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Конкурс «Кращий з професії»</a>
                        <div class="h-px bg-slate-100 my-1"></div>
                        <p class="px-2 py-1 text-xs font-bold text-slate-400 uppercase">Навчальний процес</p>
                        <a href="#traffic-rules" onclick="navigateTo('traffic-rules');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Правила дорожнього руху</a>
                        <a href="#occupational-safety" onclick="navigateTo('occupational-safety');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Охорона праці</a>
                        <a href="#road-safety" onclick="navigateTo('road-safety');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Основи безпеки дорожнього руху</a>
                        <a href="#car-structure" onclick="navigateTo('car-structure');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Будова автомобіля</a>
                        <a href="#legislation" onclick="navigateTo('legislation');closeMobileMenu()" class="block py-2 text-sm font-medium text-slate-600">Основи законодавства</a>
                    </div>
                </details>

                <a href="#procurement" onclick="navigateTo('procurement');closeMobileMenu()" class="mobile-menu-item block px-3 py-3 text-base font-semibold text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg">Публічні закупівлі</a>
                <a href="#footer" class="block mt-4 text-center bg-gradient-to-r from-primary-600 to-primary-500 text-white px-3 py-3 rounded-xl font-bold shadow-md">Контакти</a>
                <div class="flex items-center justify-center gap-3 mt-4 pt-4 border-t border-slate-100">
                    <span class="text-sm text-slate-500 font-medium">Темна тема</span>
                    <div id="dark-mode-toggle-mobile" class="dark-toggle" onclick="toggleDarkMode()" role="switch" aria-label="Темна тема" tabindex="0"></div>
                </div>
            </div>
        </div>
    </header>
    `;
}

function renderHero(block) {
    return `
    <section id="${block.id}" class="hero-pattern pt-32 pb-32 lg:pt-48 lg:pb-40 relative overflow-hidden">
        <!-- Анімовані Blobs на фоні -->
        <div class="absolute top-0 w-full h-full overflow-hidden z-0">
            <div class="absolute top-10 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob parallax-blob" data-speed="0.02"></div>
            <div class="absolute top-0 right-20 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000 parallax-blob" data-speed="0.04"></div>
            <div class="absolute -bottom-8 left-40 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000 parallax-blob" data-speed="0.06"></div>
        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div class="max-w-2xl text-center lg:text-left reveal">
                    <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100/80 backdrop-blur-sm text-primary-700 font-bold text-sm mb-6 shadow-sm border border-primary-200">
                        <span class="relative flex h-2.5 w-2.5">
                          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75"></span>
                          <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary-600"></span>
                        </span>
                        Набір на навчання відкрито
                    </div>
                    <!-- Градієнтний заголовок -->
                    <h1 class="text-5xl md:text-6xl lg:text-7xl font-black leading-tight mb-6 tracking-tight heading-display">
                        <span class="hero-gradient-text">${block.data.headline.replace('МРЦ', '<span class="text-transparent bg-clip-text bg-gradient-to-r from-gold-600 to-gold-500">МРЦ</span>')}</span>
                    </h1>
                    <p class="text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-gold-600 mb-4">Навчаємо • Розвиваємо • Створюємо можливості</p>
                    <p class="text-lg md:text-xl text-slate-600 mb-8 leading-relaxed font-medium reveal" style="transition-delay: 0.1s">
                        Навчаємо професій: <span id="typewriter" class="text-primary-600 font-bold"></span><span class="typewriter-cursor"></span>
                    </p>
                    <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                        <a href="#professions" class="inline-flex btn-glow bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-[0_8px_30px_rgba(13,49,86,0.28)] hover:shadow-[0_15px_40px_rgba(13,49,86,0.4)] border border-gold-500/40 hover:-translate-y-1 items-center justify-center gap-3">
                            ${block.data.btnText} <i class="ph-bold ph-arrow-right transition-transform group-hover:translate-x-1"></i>
                        </a>
                    </div>
                </div>
                <div class="relative hidden md:block reveal" style="transition-delay: 0.2s">
                    <div class="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-indigo-900/20 border-[8px] border-white transform hover:scale-[1.02] transition-transform duration-500">
                        <img ${mediaImgAttrs('hero:main', 'images/ig/pdr_desk.jpg', '50% 0%', 'cover', true)} alt="Автоклас Делятинського МРЦ — викладачі, стенди ПДР та тренажер водіння" class="w-full h-[550px] clickable-image">
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/10 to-transparent"></div>
                    </div>
                    <!-- Плаваюча плашка з Glassmorphism -->
                    <div class="absolute -bottom-8 -left-8 glassmorphism p-5 rounded-2xl shadow-glass flex items-center gap-4 float-gentle">
                        <div class="w-14 h-14 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-500/30">
                            <i class="ph-fill ph-certificate text-3xl"></i>
                        </div>
                        <div>
                            <p class="text-sm text-slate-600 font-bold uppercase tracking-wider">Свідоцтво</p>
                            <p class="text-slate-900 font-black text-lg">Державного зразка</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- SVG Хвиля -->
        <div class="absolute bottom-0 w-full overflow-hidden leading-[0]">
            <svg class="relative block w-[calc(100%+1.3px)] h-[60px] md:h-[120px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C89.71,113.88,187.62,81.82,321.39,56.44Z" fill="#f8fafc"></path>
            </svg>
        </div>
    </section>
    `;
}

// НОВИЙ БЛОК: Статистика (Анімовані лічильники)
function renderStats(block) {
    let statsHtml = block.data.items.map((item, index) => `
        <div class="reveal flex flex-col items-center justify-center p-6 transition-all hover:bg-primary-50/50 rounded-2xl" style="transition-delay: ${index * 0.15}s">
            <div class="text-5xl md:text-6xl font-black text-primary-600 mb-2 flex items-center">
                <span class="counter" data-target="${item.number}">0</span>
                <span class="text-4xl text-primary-500 ml-1">${item.suffix}</span>
            </div>
            <div class="text-slate-600 font-bold uppercase tracking-wide text-sm">${item.text}</div>
        </div>
    `).join('');

    return `
    <section id="${block.id}" class="py-12 bg-white border-b border-slate-100 relative z-20 shadow-sm -mt-10 mx-4 sm:mx-8 lg:mx-auto max-w-6xl rounded-3xl">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:divide-x divide-slate-100">
            ${statsHtml}
        </div>
    </section>
    `;
}

function renderFacebookFeed(block) {
    const siteNewsHtml = appState.siteNews.slice(0, 4).map((item, i) => {
        const srcUrl = NEWS_SOURCE_LINKS[item.id];
        return `
        <article class="bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-hover transition-all duration-300 group cursor-pointer flex flex-col" onclick="${srcUrl ? `window.open('${srcUrl}','_blank','noopener')` : `navigateTo('news')`}">
            <div class="relative overflow-hidden">
                <img ${mediaImgAttrs('news:' + item.id, item.imgUrl, '50% 0%', 'cover', true)} alt="${escapeAttr(item.title)}" class="w-full h-48 group-hover:scale-105 transition-transform duration-500" loading="lazy">
                <span class="absolute top-3 left-3 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">${new Date(item.date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' })}</span>
                ${srcUrl ? `<span class="absolute top-3 right-3 bg-black/55 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><i class="ph-fill ${srcUrl.includes('instagram') ? 'ph-instagram-logo' : 'ph-facebook-logo'}"></i> ${srcUrl.includes('instagram') ? 'IG' : 'FB'}</span>` : ''}
            </div>
            <div class="p-5 flex-1 flex flex-col">
                <h3 class="font-bold text-slate-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">${esc(item.title)}</h3>
                <p class="text-slate-500 text-sm font-medium line-clamp-2 flex-1">${esc(item.excerpt)}</p>
                ${srcUrl ? `<span class="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-600">Читати оригінал <i class="ph-bold ph-arrow-up-right"></i></span>` : ''}
            </div>
        </article>`;
    }).join('');

    return `
    <section id="${block.id}" class="py-24 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200/60 relative overflow-hidden">
        <div class="absolute top-20 right-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 parallax-blob" data-speed="0.03"></div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div class="text-center max-w-3xl mx-auto mb-12 reveal">
                <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 font-bold text-sm mb-6">
                    <i class="ph-fill ph-newspaper text-lg"></i> Новини
                </div>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-4 heading-display">Що нового у нас</h2>
                <p class="text-slate-500 text-lg font-medium">Останні події, новини та оголошення ресурсного центру</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 items-start">
                <!-- Сайтові новини -->
                <div class="lg:col-span-7 reveal">
                    <div class="flex items-center justify-between mb-6">
                        <h3 class="font-bold text-slate-900 text-lg">Останні новини</h3>
                        <button onclick="navigateTo('news')" class="text-primary-600 hover:text-primary-700 font-bold text-sm flex items-center gap-1 transition-colors">
                            Всі новини <i class="ph-bold ph-arrow-right"></i>
                        </button>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        ${siteNewsHtml}
                    </div>
                </div>

                <!-- Facebook -->
                <div class="lg:col-span-5 reveal" style="transition-delay: 0.2s">
                    <div class="flex items-center justify-between gap-2 mb-6">
                        <div class="flex items-center gap-2">
                            <div class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white">
                                <i class="ph-fill ph-facebook-logo text-xl"></i>
                            </div>
                            <div>
                                <h3 class="font-bold text-slate-900 text-lg leading-tight">Facebook</h3>
                                <p class="text-slate-400 text-xs">Жива стрічка ресурсного центру</p>
                            </div>
                        </div>
                        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Синхронізовано
                        </span>
                    </div>
                    <div class="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden">
                        <iframe
                            src="${escapeAttr(getFacebookEmbedUrl(560))}"
                            width="100%"
                            height="560"
                            style="border:none;overflow:hidden;display:block;border-radius:1rem;"
                            scrolling="no"
                            frameborder="0"
                            allowfullscreen="true"
                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                            loading="lazy"
                            title="Стрічка новин Facebook Делятинського МРЦ">
                        </iframe>
                    </div>
                    <a href="${escapeAttr(getFacebookPageUrl())}" target="_blank" rel="noopener" class="mt-4 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-xl font-bold transition-colors border border-gold-500/30">
                        <i class="ph-fill ph-facebook-logo text-lg"></i> Усі дописи на Facebook
                    </a>
                </div>
            </div>
        </div>
    </section>
    `;
}

function renderArticle(block) {
    const isHistory = block.id === 'history';
    const isFullPage = ['history', 'resources', 'traffic-rules', 'car-structure', 'road-safety'].includes(appState.page);
    const showFull = isFullPage && appState.page === block.id;
    
    let jimdoExtraHtml = '';
    if (showFull && block.id === 'history') {
        jimdoExtraHtml = `
        <div class="mt-12 space-y-10">
            ${JIMDO_HISTORY_SECTIONS.map((sec, idx) => {
                const p = JIMDO_HISTORY_PHOTOS[sec.photoIdx];
                const reverse = idx % 2 === 1;
                return `
                <article class="reveal bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 md:p-8 lg:p-10">
                    <div class="flex flex-col ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'} gap-6 lg:gap-10 items-start">
                        <figure class="w-full md:w-5/12 lg:w-[38%] shrink-0 ${sec.imgClass || ''}">
                            <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm ${sec.fit === 'contain' ? 'bg-white p-2' : 'bg-slate-100'}"${mediaBoxAttr('history:' + sec.photoIdx)}>
                                <img ${mediaImgAttrs('history:' + sec.photoIdx, p.url, sec.pos, sec.fit)} alt="${escapeAttr(p.alt)}" class="w-full h-full max-h-[420px] clickable-image" loading="lazy">
                            </div>
                            <figcaption class="mt-2.5 text-xs font-semibold text-slate-500 text-center italic">${esc(p.alt)}</figcaption>
                        </figure>
                        <div class="flex-1 min-w-0">
                            <span class="inline-block px-3 py-1 bg-primary-50 text-primary-700 border border-primary-100 rounded-full text-xs font-black uppercase tracking-wider mb-3">${esc(sec.period)}</span>
                            <h2 class="text-2xl md:text-3xl font-black text-slate-900 heading-display mb-4 leading-snug">${esc(sec.title)}</h2>
                            <div class="space-y-3.5 text-slate-700 leading-relaxed text-[15px] md:text-base font-medium">
                                ${sec.paragraphs.map(par => `<p>${esc(par)}</p>`).join('')}
                            </div>
                        </div>
                    </div>
                </article>`;
            }).join('')}
            <article class="reveal bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 md:p-8 lg:p-10">
                <div class="text-center max-w-2xl mx-auto mb-6">
                    <span class="inline-block px-3 py-1 bg-gold-100 text-gold-700 rounded-full text-xs font-black uppercase tracking-wider mb-3">1989–2017</span>
                    <h2 class="text-2xl md:text-3xl font-black text-slate-900 heading-display">Статистика (архів МНВК)</h2>
                </div>
                <figure class="max-w-4xl mx-auto">
                    <div class="rounded-2xl overflow-hidden border border-slate-200 bg-white p-2 shadow-sm"${mediaBoxAttr('history:4')}>
                        <img ${mediaImgAttrs('history:4', JIMDO_HISTORY_PHOTOS[4].url, '50% 50%', 'contain')} alt="${escapeAttr(JIMDO_HISTORY_PHOTOS[4].alt)}" class="w-full h-full clickable-image" loading="lazy">
                    </div>
                    <figcaption class="mt-2.5 text-xs font-semibold text-slate-500 text-center italic">${esc(JIMDO_HISTORY_PHOTOS[4].alt)}</figcaption>
                </figure>
            </article>
        </div>`;
    } else if (showFull && block.id === 'resources') {
        jimdoExtraHtml = `
        <div class="mt-16">
            <h2 class="text-2xl font-bold text-slate-900 mb-6 heading-display text-center reveal">Фотогалерея ресурсів та автопарку</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                ${JIMDO_RESOURCE_PHOTOS.map((p, i) => `
                <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-soft bg-white h-52"${mediaBoxAttr('resources:' + i)}>
                    <img ${mediaImgAttrs('resources:' + i, p.url, '50% 50%', 'cover')} alt="${escapeAttr(p.alt)}" class="w-full h-full clickable-image" loading="lazy">
                </div>`).join('')}
            </div>
        </div>`;
    } else if (showFull && block.id === 'traffic-rules') {
        jimdoExtraHtml = renderEduTestsHtml('pdr', 'Контрольні роботи з ПДР (Google Forms / Drive)');
    } else if (showFull && block.id === 'car-structure') {
        jimdoExtraHtml = renderEduTestsHtml('budova', 'Тести з будови автомобіля (Google Forms)');
    } else if (showFull && block.id === 'road-safety') {
        jimdoExtraHtml = renderEduTestsHtml('obdr', 'Навчальні матеріали з ОБДР');
    }

    let timelineHtml = '';
    if (showFull && !isHistory && block.data.history && block.data.history.length > 0) {
        timelineHtml = `
        <div class="mt-16">
            <h2 class="text-2xl font-bold text-slate-900 mb-8 heading-display text-center reveal">Хронологія подій</h2>
            <div class="relative">
                <div class="absolute left-4 md:left-1/2 transform md:-translate-x-px h-full w-0.5 bg-gradient-to-b from-primary-400 to-primary-600"></div>
                ${block.data.history.map((item, i) => `
                <div class="relative flex items-start mb-8 reveal" style="transition-delay: ${i * 0.08}s">
                    <div class="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full bg-primary-600 border-4 border-white shadow-lg flex items-center justify-center z-10">
                        <span class="text-white text-xs font-black">${i === 0 ? '★' : ''}</span>
                    </div>
                    <div class="ml-14 md:ml-0 md:w-5/12 ${i % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12 md:ml-auto'}">
                        <div class="bg-white p-5 rounded-2xl shadow-soft border border-slate-100 hover:shadow-hover transition-all">
                            <span class="inline-block px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-black mb-2">${item.year}</span>
                            <h3 class="font-bold text-slate-900 mb-1">${item.title}</h3>
                            <p class="text-slate-500 text-sm leading-relaxed">${item.text}</p>
                        </div>
                    </div>
                </div>
                `).join('')}
            </div>
        </div>`;
    }

    let statsHtml = '';
    if (showFull && block.data.stats) {
        const s = block.data.stats;
        statsHtml = `
        <div class="mt-16 bg-gradient-to-r from-primary-600 to-blue-600 rounded-3xl p-8 md:p-12 text-white reveal">
            <h2 class="text-2xl font-bold heading-display mb-6 text-center">Статистика підготовки (1989-2017)</h2>
            <div class="text-center mb-8">
                <div class="text-6xl font-black mb-2">${s.total.toLocaleString()}</div>
                <div class="text-white/80 font-semibold">спеціалістів підготовлено</div>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.drivers_b + s.drivers_c + s.drivers_bc}</div><div class="text-white/70 text-xs font-bold uppercase">Водіїв</div></div>
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.operators}</div><div class="text-white/70 text-xs font-bold uppercase">Операторів ПК</div></div>
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.tailors}</div><div class="text-white/70 text-xs font-bold uppercase">Кравців</div></div>
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.carpenters}</div><div class="text-white/70 text-xs font-bold uppercase">Столярів</div></div>
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.sellers}</div><div class="text-white/70 text-xs font-bold uppercase">Продавців</div></div>
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.tractorists}</div><div class="text-white/70 text-xs font-bold uppercase">Трактористів</div></div>
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.guides + s.tourism}</div><div class="text-white/70 text-xs font-bold uppercase">Екскурсоводів</div></div>
                <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><div class="text-2xl font-black">${s.foresters}</div><div class="text-white/70 text-xs font-bold uppercase">Лісників</div></div>
            </div>
            <div class="mt-6 pt-5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs text-white/85 font-semibold">
                <div>Водіїв кат. «В»: <b class="text-white">${s.drivers_b}</b></div>
                <div>Водіїв кат. «С»: <b class="text-white">${s.drivers_c}</b></div>
                <div>Водіїв кат. «ВС»: <b class="text-white">${s.drivers_bc}</b></div>
                <div>Операторів ЕОМ: <b class="text-white">${s.data_entry}</b></div>
                <div>Електрозварників: <b class="text-white">${s.welders}</b></div>
                <div>Кухарів: <b class="text-white">${s.cooks}</b></div>
                <div>Агентів з туризму: <b class="text-white">${s.tourism}</b></div>
                <div>Інформатика: <b class="text-white">3726 учнів</b></div>
            </div>
        </div>`;
    }

    let resourcesHtml = '';
    if (showFull && block.data.categories) {
        const colorMap = { blue: 'from-blue-500 to-blue-600', green: 'from-green-500 to-green-600', purple: 'from-purple-500 to-purple-600', rose: 'from-rose-500 to-rose-600', amber: 'from-amber-500 to-amber-600' };
        const bgMap = { blue: 'bg-blue-50', green: 'bg-green-50', purple: 'bg-purple-50', rose: 'bg-rose-50', amber: 'bg-amber-50' };
        const textMap = { blue: 'text-blue-600', green: 'text-green-600', purple: 'text-purple-600', rose: 'text-rose-600', amber: 'text-amber-600' };
        
        resourcesHtml = `
        <div class="mt-16">
            <h2 class="text-2xl font-bold text-slate-900 mb-8 heading-display text-center reveal">Ресурси за професіями</h2>
            <div class="space-y-6">
                ${block.data.categories.map((cat, i) => `
                <div class="reveal bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden" style="transition-delay: ${i * 0.1}s">
                    <div class="bg-gradient-to-r ${colorMap[cat.color] || colorMap.blue} text-white px-6 py-4 flex items-center gap-3">
                        <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl backdrop-blur-sm"><i class="ph-bold ${cat.icon}"></i></div>
                        <h3 class="font-bold text-lg">${cat.title}</h3>
                        <span class="ml-auto bg-white/20 px-3 py-1 rounded-full text-xs font-bold">${cat.items.length} елементів</span>
                    </div>
                    <div class="p-6">
                        <ul class="space-y-3">
                            ${cat.items.map(item => `
                            <li class="flex items-start gap-3">
                                <div class="w-6 h-6 ${bgMap[cat.color] || bgMap.blue} ${textMap[cat.color] || textMap.blue} rounded-full flex items-center justify-center shrink-0 mt-0.5">
                                    <i class="ph-bold ph-check text-xs"></i>
                                </div>
                                <span class="text-slate-600 font-medium text-sm">${item}</span>
                            </li>`).join('')}
                        </ul>
                        ${cat.vehicles ? `
                        <div class="mt-4 pt-4 border-t border-slate-100">
                            <p class="text-xs font-bold text-slate-400 uppercase mb-2">Парк техніки (${cat.vehicles.length} од.)</p>
                            <div class="flex flex-wrap gap-2">
                                ${cat.vehicles.map(v => `<span class="px-3 py-1 ${bgMap[cat.color] || bgMap.blue} ${textMap[cat.color] || textMap.blue} rounded-full text-xs font-bold">${v}</span>`).join('')}
                            </div>
                        </div>` : ''}
                    </div>
                </div>
                `).join('')}
            </div>
        </div>`;
    }

    let transportHtml = '';
    if (showFull && block.data.transport) {
        transportHtml = `
        <div class="mt-16 bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-8 md:p-12 text-white reveal">
            <h2 class="text-2xl font-bold heading-display mb-6 text-center">Шкільні автобуси</h2>
            <p class="text-white/80 text-center mb-8 max-w-2xl mx-auto">4 автобуси для підвезення учнів та виконання державної програми «Шкільний автобус»</p>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                ${block.data.transport.map(t => `
                <div class="bg-white/15 rounded-2xl p-4 text-center backdrop-blur-sm">
                    <div class="text-3xl mb-2">🚌</div>
                    <div class="font-bold text-sm">${t.name}</div>
                </div>`).join('')}
            </div>
        </div>`;
    }

    let topicsHtml = '';
    if (showFull && block.data.topics) {
        topicsHtml = `
        <div class="mt-16">
            <h2 class="text-2xl font-bold text-slate-900 mb-8 heading-display text-center reveal">Теми навчання</h2>
            <div class="space-y-4">
                ${block.data.topics.map((topic, i) => `
                <div class="reveal bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-slate-100 shadow-soft hover:shadow-hover transition-all group" style="transition-delay: ${i * 0.05}s">
                    <div class="flex items-start gap-4">
                        <div class="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center text-lg shrink-0 group-hover:scale-110 transition-transform">
                            <span class="font-black text-sm">${String(i + 1).padStart(2, '0')}</span>
                        </div>
                        <div class="flex-1">
                            <h3 class="font-bold text-slate-900 mb-2">${topic.title}</h3>
                            <p class="text-slate-500 text-sm leading-relaxed">${topic.desc}</p>
                        </div>
                    </div>
                </div>
                `).join('')}
            </div>
        </div>`;
    }

    return `
    <section id="${block.id}" class="py-24 bg-white border-b border-slate-100 overflow-hidden gradient-wave">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            ${showFull ? `<button onclick="navigateTo('home');closeMobileMenu()" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-6 transition-colors"><i class="ph-bold ph-arrow-left"></i> Назад на головну</button>` : ''}
            ${showFull && isHistory ? `
            <div class="max-w-3xl mx-auto text-center reveal">
                <nav class="breadcrumb mb-6 justify-center" aria-label="Хлібні крихти"><a href="#" onclick="navigateTo('home');closeMobileMenu()">Головна</a><span class="breadcrumb-sep">/</span><span class="text-slate-500">${block.title}</span></nav>
                <h1 class="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-5 leading-tight heading-display">${block.data.heading}</h1>
                <p class="text-base md:text-lg text-slate-600 leading-relaxed font-medium">${block.data.content}</p>
            </div>
            ${jimdoExtraHtml}
            ${statsHtml}
            ` : `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <div class="order-2 lg:order-1 reveal">
                    ${showFull ? `<nav class="breadcrumb mb-6" aria-label="Хлібні крихти"><a href="#" onclick="navigateTo('home');closeMobileMenu()">Головна</a><span class="breadcrumb-sep">/</span><span class="text-slate-500">${block.title}</span></nav>` : `<span class="text-primary-600 font-black tracking-widest uppercase text-xs mb-3 block">${block.title}</span>`}
                    <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-6 leading-tight heading-display">${block.data.heading}</h2>
                    <div class="prose prose-lg text-slate-600 leading-relaxed font-medium">
                        <p>${block.data.content}</p>
                    </div>
                    ${!showFull && isHistory ? `<button onclick="navigateTo('history')" class="mt-6 inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-bold transition-colors">Детальніша історія <i class="ph-bold ph-arrow-right"></i></button>` : ''}
                </div>
                <div class="order-1 lg:order-2 relative reveal" style="transition-delay: 0.2s">
                    <div class="absolute inset-0 bg-gradient-to-tr from-primary-600 to-indigo-400 rounded-3xl transform translate-x-4 translate-y-4 opacity-20"></div>
                    <div class="relative rounded-3xl overflow-hidden shadow-2xl shadow-slate-300/50 w-full h-[400px] border-4 border-white bg-slate-100"${mediaBoxAttr('block:' + block.id)}><img ${mediaImgAttrs('block:' + block.id, block.data.imgUrl, isHistory ? '50% 0%' : '50% 50%', 'cover')} alt="${escapeAttr(block.title)}" class="w-full h-full clickable-image"></div>
                </div>
            </div>
            ${timelineHtml}
            ${statsHtml}
            ${resourcesHtml}
            ${transportHtml}
            ${topicsHtml}
            ${jimdoExtraHtml}
            `}
        </div>
    </section>
    `;
}

function renderProfessionsGrid(block) {
    const colors = { blue: 'text-blue-600 bg-blue-100 group-hover:shadow-[0_10px_30px_rgba(37,99,235,0.2)]', rose: 'text-rose-600 bg-rose-100 group-hover:shadow-[0_10px_30px_rgba(225,29,72,0.2)]', purple: 'text-purple-600 bg-purple-100 group-hover:shadow-[0_10px_30px_rgba(147,51,234,0.2)]', amber: 'text-amber-600 bg-amber-100 group-hover:shadow-[0_10px_30px_rgba(217,119,6,0.2)]', green: 'text-emerald-600 bg-emerald-100 group-hover:shadow-[0_10px_30px_rgba(5,150,105,0.2)]' };
    const bgColors = { blue: 'bg-blue-50', rose: 'bg-rose-50', purple: 'bg-purple-50', amber: 'bg-amber-50', green: 'bg-emerald-50' };

    let cards = block.data.items.map((item, index) => {
        const iconClass = {
            'ph-steering-wheel': 'icon-wheel',
            'ph-scissors': 'icon-scissors',
            'ph-desktop': 'icon-desktop',
            'ph-ruler': 'icon-ruler'
        }[item.icon] || 'icon-animated';
        
        const iconImg = getProfessionIconImg(item);
        const isHeroCard = index === 0 && block.data.items.length === 7;
        return `
        <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-soft hover:-translate-y-2 transition-all duration-300 group relative overflow-hidden flex flex-col h-full reveal card-glow tilt-card ${isHeroCard ? 'md:col-span-2 lg:col-span-3' : ''} ${colors[item.color] || colors.blue}" style="transition-delay: ${index * 0.08}s">
            <div class="absolute top-0 right-0 w-32 h-32 ${bgColors[item.color] || bgColors.blue} rounded-bl-full -z-10 transition-transform duration-500 group-hover:scale-[1.5] group-hover:opacity-50"></div>
            ${iconImg
                ? `<div class="${isHeroCard ? 'w-24 h-24' : 'w-20 h-20'} bg-white rounded-2xl overflow-hidden mb-6 shadow-md border border-slate-100 shrink-0 transition-transform duration-300 group-hover:scale-105"${mediaBoxAttr('proficon:' + index, true)}><img ${mediaImgAttrs('proficon:' + index, iconImg, '50% 50%', 'cover')} alt="${escapeAttr(item.title)}" class="w-full h-full" loading="lazy"></div>`
                : `<div class="w-16 h-16 ${bgColors[item.color] || bgColors.blue} ${colors[item.color] ? colors[item.color].split(' ')[0] : 'text-blue-600'} rounded-2xl flex items-center justify-center text-4xl mb-6 shadow-sm border border-white transform ${iconClass} transition-all duration-300"><i class="ph-bold ${item.icon || 'ph-briefcase'}"></i></div>`
            }
            <h3 class="text-xl font-bold text-slate-900 mb-3">${item.title}</h3>
            <p class="text-slate-600 mb-6 flex-grow font-medium leading-relaxed">${item.desc}</p>
            <button onclick="navigateTo('profession-${index}')" class="mt-auto flex items-center text-sm font-bold uppercase tracking-wider ${colors[item.color] ? colors[item.color].split(' ')[0] : 'text-blue-600'} group-hover:translate-x-2 transition-transform cursor-pointer">
                Детальніше <i class="ph-bold ph-arrow-right ml-2"></i>
            </button>
        </div>
        `;
    }).join('');

    return `
    <section id="${block.id}" class="py-24 bg-slate-50 border-b border-slate-200/60 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <span class="text-primary-600 font-black tracking-widest uppercase text-xs mb-3 block">Каталог</span>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-4 heading-display">${block.data.heading}</h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 ${block.data.items.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-8">
                ${cards}
            </div>
        </div>
    </section>
    `;
}

function renderTeam(block) {
    const isHome = appState.page === 'home';
    const hasPageLink = block.data.pageLink;
    const showOnHome = isHome && hasPageLink;
    const items = showOnHome ? block.data.items.slice(0, 3) : block.data.items;
    
    let cards = items.map((item, index) => `
        <div role="button" tabindex="0" data-team-card onclick="openTeamLightbox(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openTeamLightbox(this)}" class="reveal cursor-pointer bg-white rounded-3xl p-8 border border-slate-100 shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300 text-center group card-glow" style="transition-delay: ${index * 0.15}s">
            <div class="w-32 h-32 mx-auto rounded-full overflow-hidden mb-6 border-4 border-primary-50 group-hover:border-primary-200 transition-colors relative shadow-inner"${mediaBoxAttr((block.id === 'administration' ? 'admin:' : 'teacher:') + index, true)}>
                <img ${mediaImgAttrs((block.id === 'administration' ? 'admin:' : 'teacher:') + index, item.imgUrl, '50% 0%', 'cover')} alt="${escapeAttr(item.name)}" data-caption="${escapeAttr(item.name + ' — ' + item.role)}" class="w-full h-full transform group-hover:scale-110 transition-transform duration-500">
            </div>
            <h3 class="text-xl font-bold text-slate-900 mb-1">${item.name}</h3>
            <p class="text-primary-600 font-bold text-sm uppercase tracking-wide mb-4">${item.role}</p>
            <p class="text-slate-500 text-sm font-medium italic line-clamp-3">"${item.desc}"</p>
        </div>
    `).join('');

    return `
    <section id="${block.id}" class="py-24 bg-white border-b border-slate-100">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <span class="text-primary-600 font-black tracking-widest uppercase text-xs mb-3 block">${block.title}</span>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-4 heading-display">${block.data.heading}</h2>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-center">
                ${cards}
            </div>
            ${showOnHome ? `
            <div class="text-center mt-12 reveal">
                <button onclick="navigateTo('${block.data.pageLink}')" class="inline-flex items-center gap-3 bg-gradient-to-r from-primary-600 to-blue-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-primary-600/30 hover:-translate-y-1 transition-all">
                    <i class="ph-bold ph-users"></i> Вся адміністрація (${block.data.items.length})
                    <i class="ph-bold ph-arrow-right"></i>
                </button>
            </div>` : ''}
        </div>
    </section>
    `;
}

// Повна сторінка педагогічного колективу
// Об'єднаний блок на головній (адміністрація + викладачі)
function renderPeopleCombined(allItems) {
    const showItems = allItems.slice(0, 3);
    let cards = showItems.map((item, index) => `
        <div role="button" tabindex="0" data-team-card onclick="openTeamLightbox(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openTeamLightbox(this)}" class="reveal cursor-pointer bg-white rounded-3xl p-6 border border-slate-100 shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300 group card-glow" style="transition-delay: ${index * 0.12}s">
            <div class="flex gap-4 items-start">
                <div class="w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 border-slate-100 group-hover:border-primary-200 transition-colors shadow-sm"${mediaBoxAttr(item._slotKey || ('admin:' + index), true)}>
                    <img ${mediaImgAttrs(item._slotKey || ('admin:' + index), item.imgUrl, '50% 0%', 'cover')} alt="${escapeAttr(item.name)}" data-caption="${escapeAttr(item.name + ' — ' + item.role)}" class="w-full h-full">
                </div>
                <div class="flex-1 min-w-0">
                    <h3 class="font-bold text-slate-900 mb-0.5">${item.name}</h3>
                    <p class="text-primary-600 font-bold text-xs uppercase tracking-wide mb-2">${item.role}</p>
                    <p class="text-slate-500 text-sm leading-relaxed line-clamp-2">${item.desc}</p>
                </div>
            </div>
        </div>
    `).join('');

    return `
    <section class="py-24 bg-white border-b border-slate-100">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-12 reveal">
                <span class="text-primary-600 font-black tracking-widest uppercase text-xs mb-3 block">Команда</span>
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-4 heading-display">Адміністрація та педагоги</h2>
                <p class="text-slate-500 text-lg font-medium">Досвідчена команда керівників та викладачів</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                ${cards}
            </div>
            <div class="text-center mt-10 reveal">
                <div class="flex flex-wrap gap-4 justify-center">
                    <button onclick="navigateTo('administration')" class="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-blue-600 text-white px-6 py-3 rounded-full font-bold hover:shadow-lg hover:shadow-primary-600/30 hover:-translate-y-1 transition-all">
                        <i class="ph-bold ph-buildings"></i> Адміністрація
                    </button>
                    <button onclick="navigateTo('teachers')" class="inline-flex items-center gap-2 bg-white border-2 border-primary-200 text-primary-700 px-6 py-3 rounded-full font-bold hover:bg-primary-50 hover:border-primary-300 transition-all">
                        <i class="ph-bold ph-users"></i> Всі викладачі
                    </button>
                </div>
            </div>
        </div>
    </section>
    `;
}

// Сторінка людей (адміністрація або викладачі)
function renderTeamPage(blockId) {
    const block = appState.blocks.find(b => b.id === blockId);
    if (!block) return renderNotFound();
    
    let cards = block.data.items.map((item, index) => `
        <div role="button" tabindex="0" data-team-card onclick="openTeamLightbox(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openTeamLightbox(this)}" class="reveal cursor-pointer bg-white rounded-3xl p-6 border border-slate-100 shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300 group card-glow" style="transition-delay: ${index * 0.08}s">
            <div class="flex gap-5">
                <div class="w-24 h-24 rounded-2xl overflow-hidden shrink-0 border-2 border-primary-100 group-hover:border-primary-300 transition-colors shadow-md"${mediaBoxAttr((blockId === 'administration' ? 'admin:' : 'teacher:') + index, true)}>
                    <img ${mediaImgAttrs((blockId === 'administration' ? 'admin:' : 'teacher:') + index, item.imgUrl, '50% 0%', 'cover')} alt="${escapeAttr(item.name)}" data-caption="${escapeAttr(item.name + ' — ' + item.role)}" class="w-full h-full transform group-hover:scale-110 transition-transform duration-500">
                </div>
                <div class="flex-1 min-w-0">
                    <h3 class="text-lg font-bold text-slate-900 mb-1">${item.name}</h3>
                    <p class="text-primary-600 font-bold text-xs uppercase tracking-wide mb-2">${item.role}</p>
                    <p class="text-slate-500 text-sm font-medium leading-relaxed">${item.desc}</p>
                    ${(JIMDO_TEACHER_EXTRAS[item.name] && blockId === 'teachers') ? `
                    <div class="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                        ${!item.desc.includes('Освіта:') ? `<p><strong>Освіта:</strong> ${esc(JIMDO_TEACHER_EXTRAS[item.name].education)}</p>` : ''}
                        <p><strong>Методична тема:</strong> ${esc(JIMDO_TEACHER_EXTRAS[item.name].method)}</p>
                        ${!item.desc.includes('Гасло:') ? `<p class="italic text-primary-700">«${esc(JIMDO_TEACHER_EXTRAS[item.name].motto)}»</p>` : ''}
                    </div>` : ''}
                </div>
            </div>
        </div>
    `).join('');

    // Керівництво окремо (якщо це адміністрація)
    let leadershipHtml = '';
    let teachersHtml = cards;
    
    if (blockId === 'administration') {
        const isLead = r => /директор|заступник/i.test(r);
        const indexedItems = block.data.items.map((it, origIdx) => ({ ...it, _origIdx: origIdx }));
        const leadership = indexedItems.filter(i => isLead(i.role));
        const other = indexedItems.filter(i => !isLead(i.role));
        
        leadershipHtml = leadership.length > 0 ? `
            <div class="mb-10">
                <h2 class="text-2xl font-bold text-slate-900 mb-6 heading-display reveal">Керівництво</h2>
                <div class="grid grid-cols-1 md:grid-cols-${Math.min(leadership.length, 3)} gap-6">
                    ${leadership.map((item, i) => `
                    <div role="button" tabindex="0" data-team-card onclick="openTeamLightbox(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openTeamLightbox(this)}" class="reveal cursor-pointer bg-white rounded-3xl p-6 border border-slate-100 shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300 text-center group card-glow" style="transition-delay: ${i * 0.1}s">
                        <div class="w-28 h-28 mx-auto rounded-full overflow-hidden mb-4 border-3 border-primary-100 group-hover:border-primary-300 transition-colors shadow-md"${mediaBoxAttr('admin:' + (item._origIdx ?? i), true)}>
                            <img ${mediaImgAttrs('admin:' + (item._origIdx ?? i), item.imgUrl, '50% 0%', 'cover')} alt="${escapeAttr(item.name)}" data-caption="${escapeAttr(item.name + ' — ' + item.role)}" class="w-full h-full transform group-hover:scale-105 transition-transform duration-500">
                        </div>
                        <h3 class="text-lg font-bold text-slate-900 mb-1">${item.name}</h3>
                        <p class="text-primary-600 font-bold text-xs uppercase tracking-wide mb-3">${item.role}</p>
                        <p class="text-slate-500 text-sm leading-relaxed">${item.desc}</p>
                    </div>`).join('')}
                </div>
            </div>` : '';
        
        teachersHtml = other.map((item, index) => `
            <div role="button" tabindex="0" data-team-card onclick="openTeamLightbox(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openTeamLightbox(this)}" class="reveal cursor-pointer bg-white rounded-3xl p-6 border border-slate-100 shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300 group card-glow" style="transition-delay: ${index * 0.05}s">
                <div class="flex gap-4 items-start">
                    <div class="w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 border-slate-100 group-hover:border-primary-200 transition-colors shadow-sm"${mediaBoxAttr('admin:' + (item._origIdx ?? index), true)}>
                        <img ${mediaImgAttrs('admin:' + (item._origIdx ?? index), item.imgUrl, '50% 0%', 'cover')} alt="${escapeAttr(item.name)}" data-caption="${escapeAttr(item.name + ' — ' + item.role)}" class="w-full h-full">
                    </div>
                    <div class="flex-1 min-w-0">
                        <h3 class="font-bold text-slate-900 mb-0.5">${item.name}</h3>
                        <p class="text-primary-600 font-bold text-xs uppercase tracking-wide mb-2">${item.role}</p>
                        <p class="text-slate-500 text-sm leading-relaxed">${item.desc}</p>
                    </div>
                </div>
            </div>
        `).join('');
    }
    const pageTitle = blockId === 'administration' ? 'Адміністрація ресурсного центру' : 'Педагогічний колектив';
    const pageDesc = blockId === 'administration' ? 'Керівний склад Делятинського МРЦ.' : 'Досвідчена команда викладачів та майстрів виробничого навчання.';
    const pageBreadcrumb = blockId === 'administration' ? 'Адміністрація' : 'Педагогічний колектив';

    return `
    <section class="pt-32 pb-24 min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <button onclick="navigateTo('home');closeMobileMenu()" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-6 transition-colors">
                <i class="ph-bold ph-arrow-left"></i> Назад на головну
            </button>
            <nav class="breadcrumb mb-6" aria-label="Хлібні крихти">
                <a href="#" onclick="navigateTo('home');closeMobileMenu()">Головна</a>
                <span class="breadcrumb-sep">/</span>
                <span class="text-slate-500">${pageBreadcrumb}</span>
            </nav>
            
            <div class="mb-12 reveal">
                <h1 class="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 heading-display">${pageTitle}</h1>
                <p class="text-slate-500 text-lg font-medium mt-4 max-w-3xl">${pageDesc}</p>
            </div>

            <!-- Статистика -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 reveal">
                <div class="bg-white rounded-2xl p-5 text-center shadow-soft border border-slate-100">
                    <div class="text-3xl font-black text-primary-600">${block.data.items.length}</div>
                    <div class="text-xs font-bold text-slate-400 uppercase mt-1">${blockId === 'administration' ? 'Співробітників' : 'Педагогів'}</div>
                </div>
                <div class="bg-white rounded-2xl p-5 text-center shadow-soft border border-slate-100">
                    <div class="text-3xl font-black text-green-600">${block.data.items.filter(i => i.desc.includes('вищої')).length}</div>
                    <div class="text-xs font-bold text-slate-400 uppercase mt-1">Вища категорія</div>
                </div>
                <div class="bg-white rounded-2xl p-5 text-center shadow-soft border border-slate-100">
                    <div class="text-3xl font-black text-purple-600">${block.data.items.filter(i => i.desc.includes('першої')).length}</div>
                    <div class="text-xs font-bold text-slate-400 uppercase mt-1">І категорія</div>
                </div>
                <div class="bg-white rounded-2xl p-5 text-center shadow-soft border border-slate-100">
                    <div class="text-3xl font-black text-amber-600">200+</div>
                    <div class="text-xs font-bold text-slate-400 uppercase mt-1">Років сумарно</div>
                </div>
            </div>

            ${leadershipHtml}

            <!-- Всі -->
            <div>
                <h2 class="text-2xl font-bold text-slate-900 mb-6 heading-display reveal">${blockId === 'administration' ? 'Інші співробітники' : 'Викладачі та майстри'}</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${teachersHtml}
                </div>
            </div>
        </div>
    </section>
    `;
}

function renderList(block) {
    let listItems = block.data.items.map((item, index) => `
        <li class="reveal flex items-start gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-primary-200 transition-all group" style="transition-delay: ${index * 0.1}s">
            <div class="bg-primary-50 p-3 rounded-xl text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors icon-doc">
                <i class="ph-bold ph-file-text text-2xl"></i>
            </div>
            <span class="text-slate-700 font-semibold text-lg leading-relaxed mt-1">${item}</span>
        </li>
    `).join('');

    return `
    <section id="${block.id}" class="py-24 hero-pattern border-b border-slate-200/60">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 reveal">
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 mb-4 heading-display">${block.data.heading}</h2>
            </div>
            <ul class="space-y-4">
                ${listItems}
            </ul>
        </div>
    </section>
    `;
}


function renderBenefactorsSection(block, isFullPage = false) {
    const d = (block && block.data) || DEFAULT_BENEFACTORS_BLOCK.data;
    const items = Array.isArray(d.items) ? d.items : DEFAULT_BENEFACTORS_BLOCK.data.items;
    const cardsHtml = items.map((item, i) => `
        <div class="bg-white rounded-2xl p-6 shadow-soft border border-slate-100 hover:border-gold-500/50 hover:shadow-hover transition-all duration-300 group reveal" style="transition-delay: ${i * 0.08}s">
            <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-xl bg-primary-50 border border-gold-500/30 text-primary-600 group-hover:bg-primary-600 group-hover:text-gold-400 flex items-center justify-center shrink-0 transition-colors">
                    <i class="ph-duotone ${escapeAttr(item.icon || 'ph-handshake')} text-2xl"></i>
                </div>
                <div>
                    ${item.category ? `<span class="inline-block text-[11px] font-bold uppercase tracking-wider text-gold-600 mb-1">${esc(item.category)}</span>` : ''}
                    <h3 class="font-bold text-slate-900 text-lg leading-snug mb-2">${esc(item.name)}</h3>
                    <p class="text-slate-600 text-sm leading-relaxed">${esc(item.desc)}</p>
                </div>
            </div>
        </div>
    `).join('');

    const benefits = [
        { icon: 'ph-megaphone', title: 'Медійне охоплення', text: 'Публічна подяка на офіційному сайті, у Facebook-сторінці закладу та матеріалах громади — з логотипом і посиланням за вашою згодою.' },
        { icon: 'ph-file-text', title: 'Документальний супровід', text: 'Офіційний лист-подяка, договір благодійної допомоги, акт приймання-передачі та оприбуткування майна на баланс закладу.' },
        { icon: 'ph-chart-pie-slice', title: 'Прозора звітність', text: 'Відкритий фото- та відеозвіт про отримання і фактичне використання кожної одиниці допомоги чи внеску.' },
        { icon: 'ph-target', title: 'Цільове спрямування', text: 'Ви самі обираєте напрям підтримки: автосправа й ПДР, швейна або столярна майстерня, комп’ютерний клас чи безпека простору.' },
        { icon: 'ph-users', title: 'Живе знайомство з результатом', text: 'Запрошення на відкриті заняття, конкурс «Кращий з професії» та вручення свідоцтв — щоб на власні очі бачити користь.' },
        { icon: 'ph-medal', title: 'Іменне визнання', text: 'Розміщення у розділі «Благодійники» на сайті та на стенді партнерів у закладі (або повна анонімність за вашим бажанням).' }
    ];

    const benefitsHtml = benefits.map(b => `
        <div class="bg-white/5 border border-white/10 hover:border-gold-400/50 rounded-2xl p-5 transition-colors">
            <div class="w-10 h-10 rounded-xl bg-gold-500/15 border border-gold-400/30 text-gold-400 flex items-center justify-center mb-3">
                <i class="ph-duotone ${b.icon} text-xl"></i>
            </div>
            <h4 class="text-white font-bold mb-1.5">${b.title}</h4>
            <p class="text-slate-300 text-sm leading-relaxed">${b.text}</p>
        </div>
    `).join('');

    return `
    <section id="benefactors" class="${isFullPage ? 'pt-32 pb-24 min-h-screen' : 'py-24'} bg-gradient-to-b from-white via-slate-50/70 to-white border-b border-slate-200/60 relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            ${isFullPage ? `
            <button onclick="navigateTo('home');closeMobileMenu()" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-6 transition-colors">
                <i class="ph-bold ph-arrow-left"></i> Назад на головну
            </button>
            <nav class="breadcrumb mb-6" aria-label="Хлібні крихти">
                <a href="#home" onclick="navigateTo('home');closeMobileMenu()">Головна</a>
                <span class="breadcrumb-sep">/</span>
                <span class="text-slate-500">Благодійники</span>
            </nav>` : ''}

            <div class="text-center max-w-3xl mx-auto mb-12 reveal">
                <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-50 border border-gold-500/40 text-gold-700 font-bold text-sm mb-5">
                    <i class="ph-fill ph-hand-heart text-lg text-gold-600"></i> Вдячність і партнерство
                </div>
                <${isFullPage ? 'h1' : 'h2'} class="text-3xl md:text-5xl font-black text-primary-600 mb-4 heading-display">${esc(d.heading || 'Благодійники та партнери')}</${isFullPage ? 'h1' : 'h2'}>
                <p class="text-slate-600 text-lg font-medium">${esc(d.subheading || '')}</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                ${cardsHtml}
            </div>
            <p class="text-center text-xs text-slate-400 mb-14">Іменні картки конкретних благодійників, логотипи партнерів та посилання на фотозвіти можна додавати й оновлювати через панель адміністратора.</p>

            <!-- CTA: Хочете допомогти? -->
            <div class="rounded-3xl bg-gradient-to-br from-primary-900 via-primary-600 to-primary-700 border-2 border-gold-500/50 p-6 sm:p-10 lg:p-12 shadow-2xl relative overflow-hidden reveal">
                <div class="absolute -top-24 -right-24 w-72 h-72 bg-gold-500/15 rounded-full blur-3xl pointer-events-none"></div>
                <div class="relative z-10">
                    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
                        <div class="max-w-2xl">
                            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/20 border border-gold-400/40 text-gold-400 text-xs font-bold uppercase tracking-wider mb-4">
                                <i class="ph-fill ph-sparkle"></i> Відкрите партнерство
                            </span>
                            <h3 class="text-2xl sm:text-4xl font-black text-white heading-display mb-3">${esc(d.ctaHeading || 'Хочете допомогти? Натискай тут!')}</h3>
                            <p class="text-slate-200 text-base sm:text-lg leading-relaxed">${esc(d.ctaText || '')}</p>
                        </div>
                        <div class="shrink-0">
                            <button type="button" onclick="openHelpModal()" class="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-gradient-to-r from-gold-500 to-gold-400 hover:from-gold-400 hover:to-gold-500 text-primary-900 px-8 py-4 rounded-full font-black text-base sm:text-lg shadow-xl shadow-black/25 hover:-translate-y-0.5 transition-all cursor-pointer">
                                <i class="ph-fill ph-hand-heart text-xl"></i>
                                Допомогти зараз
                                <i class="ph-bold ph-arrow-right"></i>
                            </button>
                        </div>
                    </div>

                    <div class="border-t border-white/15 pt-8">
                        <p class="text-gold-400 font-bold uppercase tracking-wider text-xs mb-5">Що ви отримуєте від нас:</p>
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            ${benefitsHtml}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    `;
}

window.openHelpModal = function() {
    document.getElementById('help-partner-modal')?.remove();
    const fbUrl = getFacebookPageUrl();
    const directions = ['Автосправа / ПДР', 'Швейна майстерня', 'Столярна майстерня', 'Комп’ютерний клас', 'Безпека та укриття', 'Інша допомога'];
    const modal = document.createElement('div');
    modal.id = 'help-partner-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative">
            <button type="button" onclick="document.getElementById('help-partner-modal')?.remove()" class="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100" aria-label="Закрити"><i class="ph-bold ph-x text-xl"></i></button>
            <div class="flex items-center gap-3 mb-4">
                <div class="w-12 h-12 rounded-2xl bg-primary-600 text-gold-400 flex items-center justify-center shrink-0 border border-gold-500/40">
                    <i class="ph-fill ph-hand-heart text-2xl"></i>
                </div>
                <div>
                    <h3 class="text-xl sm:text-2xl font-black text-primary-600 heading-display">Як допомогти Делятинському МРЦ</h3>
                    <p class="text-slate-500 text-sm">Медійне охоплення • Документальний супровід • Прозора звітність</p>
                </div>
            </div>

            <div class="mb-5">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Оберіть напрям підтримки</p>
                <div class="flex flex-wrap gap-2" id="help-directions">
                    ${directions.map((dir, i) => `
                        <button type="button" data-dir="${escapeAttr(dir)}" onclick="this.classList.toggle('bg-primary-600');this.classList.toggle('text-white');this.classList.toggle('border-primary-600');this.classList.toggle('bg-slate-50');this.classList.toggle('text-slate-700');" class="help-dir-btn px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${i === 0 ? 'bg-primary-600 text-white border-primary-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-primary-400'}">${esc(dir)}</button>
                    `).join('')}
                </div>
            </div>

            <div class="space-y-3 mb-5">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input id="help-name" type="text" class="form-input text-sm" placeholder="Ім'я або назва організації">
                    <input id="help-contact" type="text" class="form-input text-sm" placeholder="Телефон або email для зв'язку">
                </div>
                <textarea id="help-message" class="form-input text-sm" rows="3" placeholder="Коротко опишіть, чим бажаєте допомогти або яке партнерство вас цікавить..."></textarea>
                <label class="flex items-start gap-2.5 text-sm text-slate-600 cursor-pointer">
                    <input id="help-publicity" type="checkbox" checked class="mt-1 accent-primary-600">
                    <span>Погоджуюсь на публічну подяку, медійне охоплення (сайт / Facebook) та згадку у звітності.</span>
                </label>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                <button type="button" onclick="submitHelpRequest()" class="bg-primary-600 hover:bg-primary-700 text-white py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                    <i class="ph-bold ph-envelope-simple"></i> Надіслати на email
                </button>
                <button type="button" onclick="copyHelpRequest()" class="bg-gold-50 hover:bg-gold-100 text-primary-700 border border-gold-500/50 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                    <i class="ph-bold ph-copy"></i> Скопіювати заявку
                </button>
            </div>

            <div class="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div class="flex flex-wrap gap-4">
                    <a href="tel:${escapeAttr(appState.settings.phone1)}" class="inline-flex items-center gap-1.5 font-bold text-primary-600 hover:text-gold-600"><i class="ph-fill ph-phone"></i> ${esc(appState.settings.phone1)}</a>
                    <a href="tel:${escapeAttr(appState.settings.phone2)}" class="inline-flex items-center gap-1.5 font-bold text-primary-600 hover:text-gold-600"><i class="ph-fill ph-device-mobile"></i> ${esc(appState.settings.phone2)}</a>
                </div>
                <a href="${escapeAttr(fbUrl)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 font-bold text-blue-600 hover:text-blue-700"><i class="ph-fill ph-facebook-logo text-lg"></i> Написати у Facebook</a>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

function buildHelpRequestText() {
    const name = (document.getElementById('help-name')?.value || '').trim() || 'Не вказано';
    const contact = (document.getElementById('help-contact')?.value || '').trim() || 'Не вказано';
    const message = (document.getElementById('help-message')?.value || '').trim() || 'Хочу обговорити можливу допомогу закладу.';
    const publicity = document.getElementById('help-publicity')?.checked ? 'Так (згода на публічну подяку / медійне охоплення)' : 'Ні (бажано анонімно)';
    const dirs = Array.from(document.querySelectorAll('.help-dir-btn.bg-primary-600')).map(b => b.dataset.dir);
    return [
        'Заявка на благодійну допомогу — Делятинський МРЦ',
        `Благодійник / організація: ${name}`,
        `Контакт: ${contact}`,
        `Напрямки: ${dirs.length ? dirs.join(', ') : 'Не обрано'}`,
        `Медійне охоплення: ${publicity}`,
        `Опис допомоги: ${message}`
    ].join('\n');
}

window.submitHelpRequest = function() {
    const email = appState.settings.email || 'delyatynmnvk@gmail.com';
    const subject = encodeURIComponent('Благодійна допомога для Делятинського МРЦ');
    const body = encodeURIComponent(buildHelpRequestText());
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    showToast('Відкрито поштовий клієнт із готовим листом', 'success');
};

window.copyHelpRequest = async function() {
    const text = buildHelpRequestText();
    try {
        await navigator.clipboard.writeText(text);
        showToast('Текст заявки скопійовано — можна вставити у Viber/Facebook', 'success');
    } catch (e) {
        prompt('Скопіюйте текст заявки:', text);
    }
};

window.addBenefactorItem = function(blockIndex) {
    const b = appState.blocks[blockIndex];
    if (!b) return;
    if (!Array.isArray(b.data.items)) b.data.items = [];
    b.data.items.push({ name: 'Новий партнер / благодійник', category: 'Партнер', desc: 'Опис підтримки або внеску', icon: 'ph-handshake' });
    openBlockEditor(blockIndex);
};

window.removeBenefactorItem = function(blockIndex, itemIndex) {
    const b = appState.blocks[blockIndex];
    if (!b || !Array.isArray(b.data.items)) return;
    b.data.items.splice(itemIndex, 1);
    openBlockEditor(blockIndex);
};

function renderFooter() {
    return `
    <footer id="footer" class="bg-slate-900 text-slate-300 pt-20 pb-10 border-t-4 border-primary-600 relative overflow-hidden">
        <!-- Subtle gradient overlay -->
        <div class="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900 to-primary-900/20 pointer-events-none"></div>
        
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                <div class="lg:col-span-1">
                    <div class="flex items-center gap-2 mb-6 text-white">
                        <div class="w-12 h-12 rounded-full overflow-hidden shadow-lg shadow-primary-500/20 border-2 border-gold-500/70 bg-white">
                            <img src="logo.png" alt="Делятинський МРЦ" class="w-full h-full object-contain" onerror="this.parentElement.innerHTML='<div class=\'w-full h-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center font-black text-xl\'>Д</div>'">
                        </div>
                        <span class="font-black text-xl tracking-tight uppercase">ДМРЦ</span>
                    </div>
                    <p class="text-slate-400 text-sm leading-relaxed font-medium mb-3">Делятинський міжшкільний ресурсний центр. Професійна підготовка, яка відкриває двері у майбутнє.</p>
                    <p class="text-gold-400 text-[11px] font-bold uppercase tracking-wider mb-6">Навчаємо • Розвиваємо • Створюємо можливості</p>
                    <!-- Social Icons -->
                    <div class="flex items-center gap-3">
                        <a href="${escapeAttr(getFacebookPageUrl())}" target="_blank" rel="noopener" class="social-icon w-10 h-10 bg-slate-800 hover:bg-primary-600 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all" aria-label="Facebook">
                            <i class="ph-fill ph-facebook-logo text-lg"></i>
                        </a>
                        <a href="${escapeAttr(getInstagramUrl())}" target="_blank" rel="noopener" class="social-icon w-10 h-10 bg-slate-800 hover:bg-pink-600 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all" aria-label="Instagram">
                            <i class="ph-bold ph-instagram-logo text-lg"></i>
                        </a>
                        <a href="mailto:${appState.settings.email}" class="social-icon w-10 h-10 bg-slate-800 hover:bg-primary-600 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all">
                            <i class="ph-fill ph-envelope-simple text-lg"></i>
                        </a>
                        <a href="tel:${appState.settings.phone1}" class="social-icon w-10 h-10 bg-slate-800 hover:bg-primary-600 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all">
                            <i class="ph-fill ph-phone text-lg"></i>
                        </a>
                    </div>
                </div>
                <div class="lg:col-span-3">
                    <h4 class="text-white font-black mb-6 uppercase tracking-wider text-sm">Наші контакти</h4>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div class="flex gap-4"><div class="bg-slate-800 p-3 rounded-lg text-gold-400 shrink-0"><i class="ph-bold ph-map-pin text-xl"></i></div><div><p class="text-white font-bold mb-1">Адреса</p><p class="text-slate-400 text-sm font-medium">${appState.settings.address}</p></div></div>
                        <div class="flex gap-4"><div class="bg-slate-800 p-3 rounded-lg text-gold-400 shrink-0"><i class="ph-bold ph-clock text-xl"></i></div><div><p class="text-white font-bold mb-1">Графік</p><p class="text-slate-400 text-sm font-medium">${appState.settings.schedule}</p></div></div>
                        <div class="flex gap-4"><div class="bg-slate-800 p-3 rounded-lg text-gold-400 shrink-0"><i class="ph-bold ph-phone text-xl"></i></div><div><p class="text-white font-bold mb-1">Телефони</p><p class="text-slate-400 text-sm font-medium">${appState.settings.phone1}<br>${appState.settings.phone2} <span class="text-xs text-slate-400">(Пліщук Олександра, секретар)</span></p></div></div>
                        <div class="flex gap-4"><div class="bg-slate-800 p-3 rounded-lg text-gold-400 shrink-0"><i class="ph-bold ph-envelope-simple text-xl"></i></div><div><p class="text-white font-bold mb-1">Email</p><p class="text-slate-400 text-sm font-medium">${appState.settings.email}</p></div></div>
                    </div>
                </div>
            </div>
            <div class="pt-8 pr-16 md:pr-20 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium text-slate-400">
                <p>&copy; 2026 Делятинський МРЦ. Всі права захищені.</p>
                <div class="flex flex-wrap items-center gap-5"><a href="#documents" onclick="navigateTo('documents')" class="hover:text-white transition-colors">Документи</a><a href="#procurement" onclick="navigateTo('procurement')" class="hover:text-white transition-colors">Закупівлі</a><a href="#anti-bullying" onclick="navigateTo('anti-bullying')" class="hover:text-white transition-colors">Протидія булінгу</a><a href="#benefactors" onclick="navigateTo('benefactors')" class="text-gold-400 hover:text-gold-100 transition-colors flex items-center gap-1.5 font-bold"><i class="ph-fill ph-hand-heart"></i> Благодійники / Допомогти</a><button data-action="open-admin" class="hover:text-white transition-colors flex items-center gap-2"><i class="ph-bold ph-gear"></i> Вхід для адміністратора</button></div>
            </div>
        </div>
    </footer>
    `;
}

// ==========================================
// РЕНДЕР ПАНЕЛІ АДМІНІСТРАТОРА
// ==========================================
function renderAdminPanel() {
    let blocksHtml = appState.blocks.map((block, index) => {
        const typeIcons = { hero: 'ph-star', stats: 'ph-chart-bar', facebook_feed: 'ph-facebook-logo', grid: 'ph-grid-four', article: 'ph-article', team: 'ph-users', graduates: 'ph-graduation-cap', list: 'ph-list-bullets', faq: 'ph-question', gallery: 'ph-images', contact: 'ph-envelope', testimonials: 'ph-chat-circle-text', video: 'ph-video-camera', countdown: 'ph-timer', benefactors: 'ph-hand-heart' };
        const icon = typeIcons[block.type] || 'ph-squares-four';
        return `
        <div class="admin-block-item bg-white border border-slate-200 rounded-xl p-4 mb-3 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition-all hover:border-primary-300 hover:shadow-md">
            <div class="flex items-center gap-3 w-full sm:w-auto">
                <div class="flex flex-col gap-0.5">
                    <button data-action="move-up" data-index="${index}" class="text-slate-400 hover:text-primary-600 disabled:opacity-30 p-0.5" ${index === 0 ? 'disabled' : ''}><i class="ph-bold ph-caret-up text-sm"></i></button>
                    <button data-action="move-down" data-index="${index}" class="text-slate-400 hover:text-primary-600 disabled:opacity-30 p-0.5" ${index === appState.blocks.length - 1 ? 'disabled' : ''}><i class="ph-bold ph-caret-down text-sm"></i></button>
                </div>
                <div class="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                    <i class="ph-bold ${icon}"></i>
                </div>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="inline-block px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] rounded font-bold uppercase tracking-wider">${block.type}</span>
                        ${!block.visible ? '<span class="status-badge status-hidden"><i class="ph-bold ph-eye-slash text-[9px]"></i> Приховано</span>' : '<span class="status-badge status-active"><i class="ph-bold ph-check text-[9px]"></i> Активно</span>'}
                    </div>
                    <h3 class="font-bold text-slate-800 text-sm mt-0.5">${block.title}</h3>
                </div>
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
                <label class="flex items-center cursor-pointer gap-1.5 mr-2">
                    <div class="relative">
                        <input type="checkbox" data-action="toggle-vis" data-index="${index}" class="sr-only" ${block.visible ? 'checked' : ''}>
                        <div class="block bg-slate-200 w-9 h-5 rounded-full transition-colors ${block.visible ? 'bg-green-500' : ''}"></div>
                        <div class="dot absolute left-0.5 top-0.5 bg-white w-4 h-4 rounded-full transition-transform shadow-sm ${block.visible ? 'transform translate-x-4' : ''}"></div>
                    </div>
                </label>
                <button data-action="edit-block" data-index="${index}" class="bg-primary-50 text-primary-600 hover:bg-primary-100 px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1.5 text-sm">
                    <i class="ph-bold ph-pencil-simple text-sm"></i> Змінити
                </button>
            </div>
        </div>`;
    }).join('');

    let newsHtml = appState.siteNews.map((item, index) => `
        <div class="bg-white border border-slate-200 rounded-xl p-4 mb-3 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:border-primary-300 hover:shadow-md transition-all">
            <div class="flex items-center gap-3">
                <img ${imgSrcAttrs(item.imgUrl)} alt="" class="w-14 h-14 rounded-lg object-cover border border-slate-100">
                <div>
                    <span class="text-xs font-bold text-slate-400">${item.date}</span>
                    <h3 class="font-bold text-slate-800 text-sm">${item.title}</h3>
                    <p class="text-xs text-slate-500 truncate max-w-xs">${item.excerpt || ''}</p>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <button type="button" onclick="openMediaEditor('news:${escapeAttr(item.id)}')" class="bg-slate-100 text-slate-700 hover:bg-primary-600 hover:text-white px-2.5 py-1.5 rounded-lg font-bold transition-colors text-sm" title="Кадрувати / Замінити фото"><i class="ph-bold ph-crop"></i></button>
                <button data-action="edit-news" data-index="${index}" class="bg-primary-50 text-primary-600 hover:bg-primary-100 px-3 py-1.5 rounded-lg font-bold transition-colors text-sm flex items-center gap-1">
                    <i class="ph-bold ph-pencil-simple text-sm"></i> Змінити
                </button>
                <button data-action="delete-news" data-index="${index}" class="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-bold transition-colors text-sm flex items-center gap-1">
                    <i class="ph-bold ph-trash text-sm"></i>
                </button>
            </div>
        </div>
    `).join('');

    return `
    <div class="min-h-screen bg-slate-100 pb-20 admin-fade-in">
        <div class="bg-slate-900 text-white shadow-md sticky top-0 z-50">
            <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full overflow-hidden shadow-md bg-white">
                        <img src="logo.png" alt="Делятинський МРЦ" class="w-full h-full object-contain" onerror="this.parentElement.innerHTML='<div class=\'w-full h-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-black rounded-lg\'>A</div>'">
                    </div>
                    <div>
                        <span class="font-bold tracking-wide uppercase text-sm">Панель Управління</span>
                        <div class="flex items-center gap-2 mt-0.5">
                            <div class="save-indicator"></div>
                            <span class="text-[10px] text-slate-400">Автозбереження</span>
                        </div>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <button onclick="exportData()" class="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors" title="Експорт">
                        <i class="ph-bold ph-download"></i>
                    </button>
                    <button onclick="window.open('index.html','_blank')" class="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors" title="Переглянути сайт">
                        <i class="ph-bold ph-eye"></i>
                    </button>
                    <button data-action="close-admin" class="text-slate-300 hover:text-white flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-lg transition-colors font-semibold text-sm" title="Повернутися на сайт">
                        <i class="ph-bold ph-house"></i> На сайт
                    </button>
                    <button onclick="adminSignOut()" class="text-rose-200 hover:text-white flex items-center gap-2 bg-rose-900/60 hover:bg-rose-700 px-3 py-2 rounded-lg transition-colors font-semibold text-sm" title="Вийти з облікового запису">
                        <i class="ph-bold ph-sign-out"></i> Вийти
                    </button>
                </div>
            </div>
        </div>

        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
            <!-- Tabs -->
            <div class="flex gap-2 mb-8 overflow-x-auto pb-2">
                <button data-admin-tab="dashboard" class="admin-tab active px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-slate-900 text-white">Дашборд</button>
                <button data-admin-tab="blocks" class="admin-tab px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-50">Блоки</button>
                <button data-admin-tab="news" class="admin-tab px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-50">Новини</button>
                <button data-admin-tab="media" class="admin-tab px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"><i class="ph-bold ph-crop mr-1"></i>Фото та кадрування</button>
                <button data-admin-tab="seo" class="admin-tab px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-50">SEO</button>
                <button data-admin-tab="colors" class="admin-tab px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-50">Кольори</button>
                <button data-admin-tab="settings" class="admin-tab px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-50">Налаштування</button>
                <button data-admin-tab="log" class="admin-tab px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-50">Журнал</button>
            </div>

            <!-- Tab: Dashboard -->
            <div id="tab-dashboard" class="admin-tab-content">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="font-black text-2xl text-slate-800">Дашборд</h2>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="document.querySelector('[data-admin-tab=blocks]').click()">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center"><i class="ph-bold ph-squares-four text-blue-600"></i></div>
                            <span class="text-xs font-bold text-slate-400">${appState.blocks.length} всього</span>
                        </div>
                        <div class="stat-num text-blue-600">${appState.blocks.filter(b => b.visible).length}</div>
                        <div class="stat-label">Активних блоків</div>
                    </div>
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="document.querySelector('[data-admin-tab=news]').click()">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center"><i class="ph-bold ph-newspaper text-purple-600"></i></div>
                        </div>
                        <div class="stat-num text-purple-600">${appState.siteNews.length}</div>
                        <div class="stat-label">Новин</div>
                    </div>
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="openFullEditor('testimonials')">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><i class="ph-bold ph-chat-circle-text text-amber-600"></i></div>
                        </div>
                        <div class="stat-num text-amber-600">${appState.testimonials.length}</div>
                        <div class="stat-label">Відгуки</div>
                    </div>
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="openFullEditor('team')">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center"><i class="ph-bold ph-users text-green-600"></i></div>
                        </div>
                        <div class="stat-num text-green-600">${(appState.blocks.find(b=>b.id==='teachers')||{}).data?.items?.length||0}</div>
                        <div class="stat-label">Викладачів</div>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <!-- Швидкий доступ до редакторів -->
                    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-pencil-ruler text-primary-500"></i> Редагування контенту</h3>
                        <div class="grid grid-cols-2 gap-2">
                            <button onclick="openFullEditor('testimonials')" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-chat-circle-text text-amber-500"></i> Відгуки</button>
                            <button onclick="openHeroEditor()" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-star text-yellow-500"></i> Головний банер</button>
                            <button onclick="openFullEditor('faq')" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-question text-blue-500"></i> FAQ</button>
                            <button onclick="openFullEditor('team')" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-users text-green-500"></i> Викладачі</button>
                            <button onclick="openFullEditor('graduates')" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-graduation-cap text-purple-500"></i> Випускники</button>
                            <button onclick="openFullEditor('stats')" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-chart-bar text-red-500"></i> Статистика</button>
                            <button onclick="openFullEditor('gallery')" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-images text-indigo-500"></i> Галерея</button>
                            <button onclick="openProfessionsEditor()" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-steering-wheel text-amber-500"></i> Професії</button>
                            <button onclick="openAboutEditor()" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-buildings text-indigo-500"></i> Про нас</button>
                            <button onclick="openContactsEditor()" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-phone text-green-500"></i> Контакти</button>
                            <button onclick="openVideoEditor()" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-video-camera text-red-500"></i> Відео</button>
                            <button onclick="openCountdownEditor()" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-timer text-amber-500"></i> Таймер</button>
                            <button onclick="openFullEditor('list')" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-list-bullets text-cyan-500"></i> Документи</button>
                            <button onclick="document.querySelector('[data-admin-tab=blocks]').click()" class="text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-all flex items-center gap-3 text-sm font-medium"><i class="ph-bold ph-squares-four text-slate-500"></i> Блоки</button>
                        </div>
                    </div>
                    
                    <!-- Швидкі дії -->
                    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-lightning text-amber-500"></i> Швидкі дії</h3>
                        <div class="space-y-2">
                            <button onclick="addBlockFromTemplate('article');document.querySelector('[data-admin-tab=blocks]').click()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-file-text"></i> Додати статтю</button>
                            <button onclick="document.querySelector('[data-admin-tab=news]').click()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-newspaper"></i> Нова новина</button>
                            <button onclick="document.querySelector('[data-admin-tab=colors]').click()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-palette"></i> Змінити кольори</button>
                            <button onclick="exportData()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-download"></i> Експорт JSON</button>
                        </div>
                    </div>
                </div>
                
                <!-- Стан сайту -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-chart-bar text-green-500"></i> Стан сайту</h3>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div class="text-center p-3 bg-slate-50 rounded-xl"><div class="text-2xl font-black text-primary-600">${appState.blocks.filter(b=>b.visible).length}</div><div class="text-xs text-slate-500 font-bold">Сторінок</div></div>
                        <div class="text-center p-3 bg-slate-50 rounded-xl"><div class="text-2xl font-black text-green-600">${appState.siteNews.length}</div><div class="text-xs text-slate-500 font-bold">Новин</div></div>
                        <div class="text-center p-3 bg-slate-50 rounded-xl"><div class="text-2xl font-black text-purple-600">${appState.faq.length}</div><div class="text-xs text-slate-500 font-bold">FAQ</div></div>
                        <div class="text-center p-3 bg-slate-50 rounded-xl"><div class="text-2xl font-black text-amber-600">${appState.testimonials.length}</div><div class="text-xs text-slate-500 font-bold">Відгуків</div></div>
                    </div>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="document.querySelector('[data-admin-tab=blocks]').click()">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center"><i class="ph-bold ph-squares-four text-blue-600"></i></div>
                            <span class="text-xs font-bold text-slate-400">${appState.blocks.length} всього</span>
                        </div>
                        <div class="stat-num text-blue-600">${appState.blocks.filter(b => b.visible).length}</div>
                        <div class="stat-label">Активних блоків</div>
                    </div>
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="document.querySelector('[data-admin-tab=news]').click()">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center"><i class="ph-bold ph-newspaper text-purple-600"></i></div>
                            <span class="text-xs font-bold text-slate-400">опубліковано</span>
                        </div>
                        <div class="stat-num text-purple-600">${appState.siteNews.length}</div>
                        <div class="stat-label">Новин</div>
                    </div>
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="document.querySelector('[data-admin-tab=seo]').click()">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><i class="ph-bold ph-question text-amber-600"></i></div>
                            <span class="text-xs font-bold text-slate-400">відповідей</span>
                        </div>
                        <div class="stat-num text-amber-600">${appState.faq.length}</div>
                        <div class="stat-label">FAQ</div>
                    </div>
                    <div class="stat-card cursor-pointer hover:border-primary-300" onclick="document.querySelector('[data-admin-tab=blocks]').click()">
                        <div class="flex items-center justify-between mb-2">
                            <div class="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center"><i class="ph-bold ph-users text-green-600"></i></div>
                            <span class="text-xs font-bold text-slate-400">колектив</span>
                        </div>
                        <div class="stat-num text-green-600">${(appState.blocks.find(b=>b.id==='teachers')||{}).data?.items?.length||0}</div>
                        <div class="stat-label">Викладачів</div>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-lightning text-amber-500"></i> Швидкі дії</h3>
                        <div class="space-y-2">
                            <button onclick="addBlockFromTemplate('article');document.querySelector('[data-admin-tab=blocks]').click()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-file-text"></i> Додати статтю</button>
                            <button onclick="addBlockFromTemplate('team');document.querySelector('[data-admin-tab=blocks]').click()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-users"></i> Додати команду</button>
                            <button onclick="document.querySelector('[data-admin-tab=news]').click()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-newspaper"></i> Нова новина</button>
                            <button onclick="document.querySelector('[data-admin-tab=colors]').click()" class="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center gap-3 font-medium text-sm"><i class="ph-bold ph-palette"></i> Змінити кольори</button>
                        </div>
                    </div>
                    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-clock text-blue-500"></i> Останні зміни</h3>
                        <div id="activity-preview">${(activityLog || []).slice(0, 6).map(a => `
                            <div class="activity-item">
                                <div class="activity-dot" style="background:${a.color || '#2563eb'}"></div>
                                <div class="flex-1"><p class="font-medium text-slate-700 text-sm">${a.text}</p><p class="activity-time">${a.time}</p></div>
                            </div>`).join('') || '<p class="text-slate-400 text-sm text-center py-4">Поки немає змін</p>'}</div>
                    </div>
                    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-chart-bar text-green-500"></i> Стан сайту</h3>
                        <div class="space-y-3">
                            <div class="flex justify-between items-center"><span class="text-sm text-slate-600">Сторінок</span><span class="font-bold text-slate-800">${appState.blocks.filter(b => b.visible).length}</span></div>
                            <div class="flex justify-between items-center"><span class="text-sm text-slate-600">Новин</span><span class="font-bold text-slate-800">${appState.siteNews.length}</span></div>
                            <div class="flex justify-between items-center"><span class="text-sm text-slate-600">FAQ</span><span class="font-bold text-slate-800">${appState.faq.length}</span></div>
                            <div class="flex justify-between items-center"><span class="text-sm text-slate-600">PDF-документів</span><span class="font-bold text-slate-800">17</span></div>
                            <div class="flex justify-between items-center"><span class="text-sm text-slate-600">Адміністрація</span><span class="font-bold text-slate-800">${(appState.blocks.find(b=>b.id==='administration')||{}).data?.items?.length||0}</span></div>
                            <div class="flex justify-between items-center"><span class="text-sm text-slate-600">Випускники</span><span class="font-bold text-slate-800">${(appState.blocks.find(b=>b.id==='graduates')||{}).data?.items?.length||0}</span></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tab: Blocks -->
            <div id="tab-blocks" class="admin-tab-content hidden">
                <div class="flex items-center justify-between mb-6">
                    <div class="flex items-center gap-3">
                        <h2 class="font-black text-2xl text-slate-800">Блоки</h2>
                        <div class="undo-redo">
                            <button onclick="undoAction()" title="Відмінити (Ctrl+Z)"><i class="ph-bold ph-arrow-u-up-left"></i></button>
                            <button onclick="redoAction()" title="Повторити (Ctrl+Y)"><i class="ph-bold ph-arrow-u-up-right"></i></button>
                        </div>
                    </div>
                    <div class="admin-search">
                        <i class="ph-bold ph-magnifying-glass"></i>
                        <input type="text" placeholder="Пошук блоків..." oninput="adminSearchBlocks(this.value)">
                    </div>
                </div>
                
                <!-- Шаблони блоків -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6">
                    <p class="text-xs font-bold text-slate-400 uppercase mb-3">Швидке додавання блоку</p>
                    <div class="flex gap-3 flex-wrap">
                        <div class="template-card" onclick="addBlockFromTemplate('article')"><div class="template-icon">📄</div><p class="text-xs font-bold text-slate-700">Стаття</p></div>
                        <div class="template-card" onclick="addBlockFromTemplate('team')"><div class="template-icon">👥</div><p class="text-xs font-bold text-slate-700">Команда</p></div>
                        <div class="template-card" onclick="addBlockFromTemplate('grid')"><div class="template-icon"> grid</div><p class="text-xs font-bold text-slate-700">Сітка</p></div>
                        <div class="template-card" onclick="addBlockFromTemplate('list')"><div class="template-icon">📋</div><p class="text-xs font-bold text-slate-700">Список</p></div>
                        <div class="template-card" onclick="addBlockFromTemplate('graduates')"><div class="template-icon">🎓</div><p class="text-xs font-bold text-slate-700">Випускники</p></div>
                        <div class="template-card" onclick="addBlockFromTemplate('faq')"><div class="template-icon">❓</div><p class="text-xs font-bold text-slate-700">FAQ</p></div>
                        <div class="template-card" onclick="addBlockFromTemplate('gallery')"><div class="template-icon">🖼️</div><p class="text-xs font-bold text-slate-700">Галерея</p></div>
                        <div class="template-card" onclick="addBlockFromTemplate('contact')"><div class="template-icon">✉️</div><p class="text-xs font-bold text-slate-700">Контакти</p></div>
                    </div>
                </div>

                <div class="flex items-center justify-between mb-4">
                    <span class="text-slate-500 text-sm font-medium">Всього: ${appState.blocks.length} блоків</span>
                    <span class="text-slate-500 text-sm font-medium">Стрілки для зміни порядку</span>
                </div>
                <div id="admin-blocks-container">${blocksHtml}</div>
            </div>

            <!-- Tab: News -->
            <div id="tab-news" class="admin-tab-content hidden">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="font-black text-2xl text-slate-800">Новини сайту</h2>
                    <button data-action="add-news" class="bg-primary-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-primary-700 transition-colors flex items-center gap-2">
                        <i class="ph-bold ph-plus"></i> Додати новину
                    </button>
                </div>
                <div id="admin-news-container">${newsHtml}</div>
            </div>

            <!-- Tab: Media -->
            <div id="tab-media" class="admin-tab-content hidden">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <div>
                        <h2 class="font-black text-2xl text-slate-800">Фото та кадрування усіх блоків</h2>
                        <p class="text-sm text-slate-500">Налаштовуйте центрування (X/Y), масштаб, режим cover/contain або замінюйте будь-яке фото на сайті. Зміни зберігаються в хмару.</p>
                    </div>
                    <button type="button" onclick="saveToFirebase()" class="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm shrink-0"><i class="ph-bold ph-cloud-arrow-up"></i> Зберегти в хмару</button>
                </div>
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-6">
                    <div id="media-manager-root"></div>
                </div>
            </div>

            <!-- Tab: SEO -->
            <div id="tab-seo" class="admin-tab-content hidden">
                <h2 class="font-black text-2xl text-slate-800 mb-6">SEO Налаштування</h2>
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
                    <h3 class="font-bold text-slate-800 mb-4">Google Preview</h3>
                    <div class="seo-preview">
                        <div class="seo-title" id="seo-preview-title">Делятинський МРЦ - Офіційний сайт</div>
                        <div class="seo-url">dmrc-4bi.pages.dev</div>
                        <div class="seo-desc" id="seo-preview-desc">Делятинський міжшкільний ресурсний центр. Професійна підготовка...</div>
                    </div>
                </div>
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <h3 class="font-bold text-slate-800 mb-4">Мета-теги</h3>
                    <div class="space-y-4">
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Title</label><input id="seo-title" value="Делятинський МРЦ - Офіційний сайт" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm" oninput="document.getElementById('seo-preview-title').textContent=this.value"><div class="flex justify-between mt-1"><span class="text-xs text-slate-400">${'Делятинський МРЦ - Офіційний сайт'.length}/60 символів</span><span class="seo-score seo-good">Добре</span></div></div>
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Description</label><textarea id="seo-desc" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm h-20" oninput="document.getElementById('seo-preview-desc').textContent=this.value">Делятинський міжшкільний ресурсний центр. Професійна підготовка: водій, кравець, оператор ПК, столяр.</textarea><div class="flex justify-between mt-1"><span class="text-xs text-slate-400">101/160 символів</span><span class="seo-score seo-good">Добре</span></div></div>
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Keywords</label><input value="МРЦ, ДМРЦ, міжшкільний ресурсний центр, Делятин, професійна освіта, водій, кравець" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm"></div>
                    </div>
                </div>
            </div>

            <!-- Tab: Log -->
            <div id="tab-log" class="admin-tab-content hidden">
                <h2 class="font-black text-2xl text-slate-800 mb-6">Журнал дій</h2>
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div id="activity-log-full">${(activityLog || []).map(a => `
                        <div class="activity-item">
                            <div class="activity-dot" style="background:${a.color || '#2563eb'}"></div>
                            <div class="flex-1"><p class="font-medium text-slate-700">${a.text}</p><p class="activity-time">${a.time}</p></div>
                        </div>`).join('') || '<p class="text-slate-400 text-sm text-center py-8">Журнал порожній</p>'}</div>
                </div>
            </div>

            <!-- Tab: Colors -->
            <div id="tab-colors" class="admin-tab-content hidden">
                <h2 class="font-black text-2xl text-slate-800 mb-6">Кольорова схема</h2>
                
                <!-- Готові теми -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
                    <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-palette text-xl text-slate-500"></i> Готові теми</h3>
                    <p class="text-sm text-slate-500 mb-4">Оберіть готову кольорову схему одним кліком</p>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <button onclick="applyPreset('ocean')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#0ea5e9"></div><div class="w-6 h-6 rounded-full" style="background:#06b6d4"></div><div class="w-6 h-6 rounded-full" style="background:#0891b2"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">Океан</p>
                        </button>
                        <button onclick="applyPreset('sunset')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#f97316"></div><div class="w-6 h-6 rounded-full" style="background:#ef4444"></div><div class="w-6 h-6 rounded-full" style="background:#ec4899"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">Захід</p>
                        </button>
                        <button onclick="applyPreset('forest')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#22c55e"></div><div class="w-6 h-6 rounded-full" style="background:#16a34a"></div><div class="w-6 h-6 rounded-full" style="background:#15803d"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">Ліс</p>
                        </button>
                        <button onclick="applyPreset('violet')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#8b5cf6"></div><div class="w-6 h-6 rounded-full" style="background:#a855f7"></div><div class="w-6 h-6 rounded-full" style="background:#d946ef"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">Фіолет</p>
                        </button>
                        <button onclick="applyPreset('coral')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#f43f5e"></div><div class="w-6 h-6 rounded-full" style="background:#fb7185"></div><div class="w-6 h-6 rounded-full" style="background:#fda4af"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">Корал</p>
                        </button>
                        <button onclick="applyPreset('midnight')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#1e293b"></div><div class="w-6 h-6 rounded-full" style="background:#334155"></div><div class="w-6 h-6 rounded-full" style="background:#6366f1"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">Ніч</p>
                        </button>
                        <button onclick="applyPreset('gold')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#eab308"></div><div class="w-6 h-6 rounded-full" style="background:#f59e0b"></div><div class="w-6 h-6 rounded-full" style="background:#d97706"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">Золото</p>
                        </button>
                        <button onclick="applyPreset('default')" class="p-4 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all text-left group">
                            <div class="flex gap-1 mb-3"><div class="w-6 h-6 rounded-full" style="background:#2563eb"></div><div class="w-6 h-6 rounded-full" style="background:#6366f1"></div><div class="w-6 h-6 rounded-full" style="background:#8b5cf6"></div></div>
                            <p class="text-sm font-bold text-slate-700 group-hover:text-primary-600">За замовч.</p>
                        </button>
                    </div>
                </div>

                <!-- Градієнти для фону -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
                    <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-squares-four text-xl text-slate-500"></i> Градієнти фону</h3>
                    <p class="text-sm text-slate-500 mb-4">Оберіть градієнт для фону сторінки та секцій</p>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <button onclick="applyBgGradient('linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)" title="Світло-сірий"></button>
                        <button onclick="applyBgGradient('linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)" title="Блакитний"></button>
                        <button onclick="applyBgGradient('linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)" title="Фіолетовий"></button>
                        <button onclick="applyBgGradient('linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" title="Зелений"></button>
                        <button onclick="applyBgGradient('linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)" title="Помаранчевий"></button>
                        <button onclick="applyBgGradient('linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)" title="Рожевий"></button>
                        <button onclick="applyBgGradient('linear-gradient(135deg, #1e293b 0%, #0f172a 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%)" title="Темний"></button>
                        <button onclick="applyBgGradient('linear-gradient(135deg, #fefce8 0%, #fef9c3 100%)')" class="h-20 rounded-xl border-2 border-slate-200 hover:border-primary-500 transition-all" style="background:linear-gradient(135deg, #fefce8 0%, #fef9c3 100%)" title="Жовтий"></button>
                    </div>
                    <div class="mt-4">
                        <label class="block text-sm font-bold text-slate-600 mb-2">Власний градієнт</label>
                        <input type="text" id="custom-bg-gradient" placeholder="linear-gradient(135deg, #color1 0%, #color2 100%)" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm">
                        <button onclick="applyBgGradient(document.getElementById('custom-bg-gradient').value)" class="mt-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary-700">Застосувати</button>
                    </div>
                </div>

                <!-- Градієнти для елементів -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
                    <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-paint-brush text-xl text-slate-500"></i> Градієнти елементів</h3>
                    <p class="text-sm text-slate-500 mb-4">Градієнти для кнопок, заголовків та карточок</p>
                    
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-bold text-slate-600 mb-2">Кнопки та CTA</label>
                            <div class="flex gap-2 flex-wrap">
                                <button onclick="applyElementGradient('btn', 'linear-gradient(135deg, #2563eb, #3b82f6)')" class="px-4 py-2 rounded-lg text-white text-sm font-bold" style="background:linear-gradient(135deg, #2563eb, #3b82f6)">Синій</button>
                                <button onclick="applyElementGradient('btn', 'linear-gradient(135deg, #7c3aed, #8b5cf6)')" class="px-4 py-2 rounded-lg text-white text-sm font-bold" style="background:linear-gradient(135deg, #7c3aed, #8b5cf6)">Фіолет</button>
                                <button onclick="applyElementGradient('btn', 'linear-gradient(135deg, #059669, #10b981)')" class="px-4 py-2 rounded-lg text-white text-sm font-bold" style="background:linear-gradient(135deg, #059669, #10b981)">Зелений</button>
                                <button onclick="applyElementGradient('btn', 'linear-gradient(135deg, #dc2626, #ef4444)')" class="px-4 py-2 rounded-lg text-white text-sm font-bold" style="background:linear-gradient(135deg, #dc2626, #ef4444)">Червоний</button>
                                <button onclick="applyElementGradient('btn', 'linear-gradient(135deg, #ea580c, #f97316)')" class="px-4 py-2 rounded-lg text-white text-sm font-bold" style="background:linear-gradient(135deg, #ea580c, #f97316)">Помаранч.</button>
                                <button onclick="applyElementGradient('btn', 'linear-gradient(135deg, #0f172a, #334155)')" class="px-4 py-2 rounded-lg text-white text-sm font-bold" style="background:linear-gradient(135deg, #0f172a, #334155)">Темний</button>
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-600 mb-2">Заголовки</label>
                            <div class="flex gap-2 flex-wrap">
                                <button onclick="applyElementGradient('heading', 'linear-gradient(135deg, #1e293b, #475569)')" class="px-4 py-2 rounded-lg text-sm font-bold text-white" style="background:linear-gradient(135deg, #1e293b, #475569)">Сірий</button>
                                <button onclick="applyElementGradient('heading', 'linear-gradient(135deg, #2563eb, #7c3aed)')" class="px-4 py-2 rounded-lg text-sm font-bold text-white" style="background:linear-gradient(135deg, #2563eb, #7c3aed)">Синьо-фіолет</button>
                                <button onclick="applyElementGradient('heading', 'linear-gradient(135deg, #0ea5e9, #06b6d4)')" class="px-4 py-2 rounded-lg text-sm font-bold text-white" style="background:linear-gradient(135deg, #0ea5e9, #06b6d4)">Блакитний</button>
                                <button onclick="applyElementGradient('heading', 'linear-gradient(135deg, #10b981, #059669)')" class="px-4 py-2 rounded-lg text-sm font-bold text-white" style="background:linear-gradient(135deg, #10b981, #059669)">Зелений</button>
                                <button onclick="applyElementGradient('heading', 'linear-gradient(135deg, #f43f5e, #e11d48)')" class="px-4 py-2 rounded-lg text-sm font-bold text-white" style="background:linear-gradient(135deg, #f43f5e, #e11d48)">Рожевий</button>
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-600 mb-2">Карточки (тінь)</label>
                            <div class="flex gap-2 flex-wrap">
                                <button onclick="applyElementGradient('card', '0 4px 20px rgba(37,99,235,0.1)')" class="px-4 py-2 rounded-lg text-sm font-bold bg-white border border-slate-200 shadow-[0_4px_20px_rgba(37,99,235,0.1)]">Синя</button>
                                <button onclick="applyElementGradient('card', '0 4px 20px rgba(124,58,237,0.1)')" class="px-4 py-2 rounded-lg text-sm font-bold bg-white border border-slate-200 shadow-[0_4px_20px_rgba(124,58,237,0.1)]">Фіолетова</button>
                                <button onclick="applyElementGradient('card', '0 4px 20px rgba(16,185,129,0.1)')" class="px-4 py-2 rounded-lg text-sm font-bold bg-white border border-slate-200 shadow-[0_4px_20px_rgba(16,185,129,0.1)]">Зелена</button>
                                <button onclick="applyElementGradient('card', '0 4px 20px rgba(244,63,94,0.1)')" class="px-4 py-2 rounded-lg text-sm font-bold bg-white border border-slate-200 shadow-[0_4px_20px_rgba(244,63,94,0.1)]">Рожева</button>
                                <button onclick="applyElementGradient('card', '0 4px 20px rgba(0,0,0,0.05)')" class="px-4 py-2 rounded-lg text-sm font-bold bg-white border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.05)]">Нейтральна</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Ручні кольори -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-eyedropper text-xl text-slate-500"></i> Ручний вибір</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-slate-600 mb-2">Основний колір</label>
                            <div class="flex items-center gap-3">
                                <input type="color" id="color-primary" value="${appState.colors.primary}" class="w-12 h-12 rounded-lg border-2 border-slate-200 cursor-pointer">
                                <input type="text" id="color-primary-hex" value="${appState.colors.primary}" class="flex-1 border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-600 mb-2">Другий колір</label>
                            <div class="flex items-center gap-3">
                                <input type="color" id="color-secondary" value="${appState.colors.secondary}" class="w-12 h-12 rounded-lg border-2 border-slate-200 cursor-pointer">
                                <input type="text" id="color-secondary-hex" value="${appState.colors.secondary}" class="flex-1 border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-600 mb-2">Акцентний колір</label>
                            <div class="flex items-center gap-3">
                                <input type="color" id="color-accent" value="${appState.colors.accent}" class="w-12 h-12 rounded-lg border-2 border-slate-200 cursor-pointer">
                                <input type="text" id="color-accent-hex" value="${appState.colors.accent}" class="flex-1 border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-600 mb-2">Фон</label>
                            <div class="flex items-center gap-3">
                                <input type="color" id="color-bg" value="${appState.colors.bg}" class="w-12 h-12 rounded-lg border-2 border-slate-200 cursor-pointer">
                                <input type="text" id="color-bg-hex" value="${appState.colors.bg}" class="flex-1 border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm">
                            </div>
                        </div>
                    </div>
                    <div class="mt-6 p-4 bg-slate-50 rounded-xl">
                        <p class="text-sm font-bold text-slate-600 mb-3">Попередній перегляд:</p>
                        <div class="flex gap-3 flex-wrap">
                            <div class="w-16 h-16 rounded-xl shadow-md" style="background: ${appState.colors.primary}"></div>
                            <div class="w-16 h-16 rounded-xl shadow-md" style="background: ${appState.colors.secondary}"></div>
                            <div class="w-16 h-16 rounded-xl shadow-md" style="background: ${appState.colors.accent}"></div>
                            <div class="w-16 h-16 rounded-xl shadow-md border border-slate-200" style="background: ${appState.colors.bg}"></div>
                        </div>
                    </div>
                    <div class="mt-6 flex gap-3">
                        <button data-action="save-colors" class="bg-slate-800 text-white px-6 py-2.5 rounded-lg hover:bg-slate-700 transition-colors font-bold">Зберегти кольори</button>
                        <button data-action="reset-colors" class="bg-slate-200 text-slate-700 px-6 py-2.5 rounded-lg hover:bg-slate-300 transition-colors font-bold">Скинути</button>
                    </div>
                </div>
            </div>

            <!-- Tab: Settings -->
            <div id="tab-settings" class="admin-tab-content hidden">
                <h2 class="font-black text-2xl text-slate-800 mb-6">Налаштування</h2>
                
                <!-- Export/Import -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
                    <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-database text-xl text-slate-500"></i> Дані сайту</h3>
                    <p class="text-sm text-slate-500 mb-4">Експортуйте або імпортуйте всі дані сайту для резервного копіювання.</p>
                    <div class="flex gap-3">
                        <button onclick="exportData()" class="export-btn text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2">
                            <i class="ph-bold ph-download-simple"></i> Експорт JSON
                        </button>
                        <button onclick="importData()" class="import-btn text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2">
                            <i class="ph-bold ph-upload-simple"></i> Імпорт JSON
                        </button>
                    </div>
                </div>

                <!-- Language -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
                    <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2"><i class="ph-bold ph-translate text-xl text-slate-500"></i> Мова</h3>
                    <div class="lang-switch">
                        <button onclick="setLang('uk')" class="lang-btn ${appState.lang === 'uk' ? 'active' : ''}">УКР</button>
                        <button onclick="setLang('en')" class="lang-btn ${appState.lang === 'en' ? 'active' : ''}">ENG</button>
                    </div>
                </div>

                <!-- Contacts -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div class="bg-slate-50 border-b border-slate-200 px-6 py-4">
                        <h3 class="font-bold text-slate-800 flex items-center gap-2"><i class="ph-bold ph-gear text-xl text-slate-500"></i> Контакти</h3>
                    </div>
                    <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Адреса</label><input type="text" id="set-address" value="${appState.settings.address}" class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 outline-none font-medium text-slate-700"></div>
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Email</label><input type="text" id="set-email" value="${appState.settings.email}" class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 outline-none font-medium text-slate-700"></div>
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Телефон 1</label><input type="text" id="set-phone1" value="${appState.settings.phone1}" class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 outline-none font-medium text-slate-700"></div>
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Телефон 2</label><input type="text" id="set-phone2" value="${appState.settings.phone2}" class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 outline-none font-medium text-slate-700"></div>
                        <div><label class="block text-sm font-bold text-slate-600 mb-1">Графік роботи</label><input type="text" id="set-schedule" value="${appState.settings.schedule}" class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 outline-none font-medium text-slate-700"></div>
                        <div class="md:col-span-2"><button data-action="save-settings" class="bg-slate-800 text-white px-6 py-2.5 rounded-lg hover:bg-slate-700 transition-colors font-bold">Зберегти налаштування</button></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
}

// ==========================================
// ОБРОБКА ПОДІЙ (EVENT LISTENERS & ANIMATIONS)
// ==========================================
function attachEventListeners() {
    const root = document.getElementById('app-root');
    root.onclick = handleClicks;
    root.onchange = handleChanges;
    
    if (appState.view === 'public') {
        initScrollAnimations();
        initCounters();
        initScrollProgress();
        initCursorGlow();
        initParallaxTilt();
        initParallaxBlobs();
        initTypewriter();
        setTimeout(attachLightboxToImages, 100);
        setTimeout(initColorPickers, 100);
        initLazyLoad();
        initParticles();
        initCustomCursor();
        initCountdown();
        startAutoSave();
        initLazyImages();
        initRevealEnhanced();
        initBackToTop();
        updateSEO(appState.page);
    }
    
    // Hide loader after render
    setTimeout(() => {
        const loader = document.getElementById('loader-overlay');
        if (loader) loader.classList.add('hidden');
    }, 100);
}

function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(element => {
        observer.observe(element);
    });
}

// === LAZY IMAGE LOADING ===
function initLazyImages() {
    const images = document.querySelectorAll('img:not(.lazy-loaded)');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                }
                img.classList.add('lazy-loaded');
                observer.unobserve(img);
            }
        });
    }, { rootMargin: '200px' });
    images.forEach(img => observer.observe(img));
}

// === ENHANCED REVEAL ANIMATIONS ===
function initRevealEnhanced() {
    const elements = document.querySelectorAll('.reveal-enhanced');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });
    elements.forEach(el => observer.observe(el));
}

// === BACK TO TOP ===
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 300);
    }, { passive: true });
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// НОВИЙ СКРИПТ: Логіка анімації лічильників
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    const observerOptions = { root: null, rootMargin: '0px', threshold: 0.5 };
    
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = +entry.target.getAttribute('data-target');
                let count = 0;
                // Швидкість анімації залежить від розміру числа
                const increment = target / 50; 
                
                const updateCount = () => {
                    if (count < target) {
                        count += increment;
                        entry.target.innerText = Math.ceil(count);
                        setTimeout(updateCount, 30);
                    } else {
                        entry.target.innerText = target;
                    }
                };
                updateCount();
                observer.unobserve(entry.target); // Запускаємо лише 1 раз
            }
        });
    }, observerOptions);

    counters.forEach(counter => observer.observe(counter));
}

// Scroll Progress Indicator
function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    const header = document.getElementById('header');
    if (!progressBar) return;
    
    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
        progressBar.style.width = progress + '%';
        
        // Header shadow on scroll
        if (header) {
            if (scrollTop > 20) {
                header.classList.add('shadow-lg');
                header.classList.remove('shadow-sm');
            } else {
                header.classList.remove('shadow-lg');
                header.classList.add('shadow-sm');
            }
        }
    }, { passive: true });
}

// Cursor Glow Effect (desktop only)
function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    if (!glow) return;
    
    document.addEventListener('mousemove', (e) => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
    }, { passive: true });
}

// Parallax Tilt on Profession Cards
function initParallaxTilt() {
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -3;
            const rotateY = ((x - centerX) / centerX) * 3;
            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
        });
    });
}

// Parallax Blobs — фонові елементи рухаються повільніше за контент
function initParallaxBlobs() {
    const blobs = document.querySelectorAll('.parallax-blob');
    if (blobs.length === 0) return;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        blobs.forEach(blob => {
            const speed = parseFloat(blob.dataset.speed) || 0.03;
            const rect = blob.getBoundingClientRect();
            const offset = (scrollY - blob.offsetTop + window.innerHeight) * speed;
            blob.style.transform = `translateY(${offset}px)`;
        });
    }, { passive: true });
}

// === TYPEWRITER EFFECT ===
function initTypewriter() {
    const el = document.getElementById('typewriter');
    if (!el) return;

    const words = ['Водій', 'Тракторист', 'Перукар-модельєр', 'Продавець', 'Оператор ПК', 'Кравець', 'Столяр'];
    let wordIndex = 0, charIndex = 0, isDeleting = false;

    function tick() {
        const currentWord = words[wordIndex];
        if (isDeleting) {
            el.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            el.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }

        let delay = isDeleting ? 60 : 120;

        if (!isDeleting && charIndex === currentWord.length + 1) {
            delay = 2000; // пауза перед видаленням
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            delay = 400; // пауза перед наступним словом
        }

        setTimeout(tick, delay);
    }
    tick();
}

// === LIGHTBOX GALLERY ===
let lightboxImages = [];
let lightboxIndex = 0;

function ensureLightbox() {
    let overlay = document.getElementById('lightbox');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'lightbox';
    overlay.className = 'lightbox-overlay';
    overlay.onclick = closeLightbox;
    overlay.innerHTML = `
        <button type="button" class="lightbox-close" onclick="closeLightbox(event)" aria-label="Закрити"><i class="ph-bold ph-x"></i></button>
        <button type="button" class="lightbox-nav lightbox-prev" onclick="navigateLightbox(event, -1)" aria-label="Попереднє"><i class="ph-bold ph-caret-left"></i></button>
        <button type="button" class="lightbox-nav lightbox-next" onclick="navigateLightbox(event, 1)" aria-label="Наступне"><i class="ph-bold ph-caret-right"></i></button>
        <img id="lightbox-img" src="" alt="">
        <div id="lightbox-caption" class="lightbox-caption"></div>`;
    document.body.appendChild(overlay);
    return overlay;
}

function openLightbox(src, caption, allImages) {
    const overlay = ensureLightbox();
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    if (!overlay || !img) return;

    lightboxImages = allImages || [{ src, caption }];
    lightboxIndex = lightboxImages.findIndex(i => i.src === src);
    if (lightboxIndex === -1) lightboxIndex = 0;

    img.src = lightboxImages[lightboxIndex].src;
    cap.textContent = lightboxImages[lightboxIndex].caption || '';
    cap.style.display = lightboxImages[lightboxIndex].caption ? '' : 'none';
    overlay.querySelectorAll('.lightbox-nav').forEach(btn => {
        btn.style.display = lightboxImages.length > 1 ? '' : 'none';
    });
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
    if (e.target.id !== 'lightbox' && !e.target.closest('.lightbox-close')) return;
    const overlay = document.getElementById('lightbox');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function navigateLightbox(e, dir) {
    e.stopPropagation();
    lightboxIndex = (lightboxIndex + dir + lightboxImages.length) % lightboxImages.length;
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    img.src = lightboxImages[lightboxIndex].src;
    cap.textContent = lightboxImages[lightboxIndex].caption || '';
    cap.style.display = lightboxImages[lightboxIndex].caption ? '' : 'none';
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    const overlay = document.getElementById('lightbox');
    if (!overlay || !overlay.classList.contains('active')) return;
    if (e.key === 'Escape') { overlay.classList.remove('active'); document.body.style.overflow = ''; }
    if (e.key === 'ArrowLeft') navigateLightbox(e, -1);
    if (e.key === 'ArrowRight') navigateLightbox(e, 1);
});

function isLightboxableImg(img) {
    if (!img || appState.view === 'admin' || appState.page === 'admin') return false;
    if (!img.closest('section, #news-reader-modal')) return false;
    if (img.closest('#lightbox, header, footer, .ig-reel-card, [data-team-card], #full-editor-modal, #edit-modal, #media-editor-modal, #news-modal')) return false;
    const raw = img.dataset.fullSrc || img.getAttribute('src') || '';
    if (!raw || raw.includes('logo.png') || raw.startsWith('data:image/gif')) return false;
    return img.naturalWidth > 0 || raw.startsWith('data:image/') || /^https?:|^images\//.test(raw);
}

window.openTeamLightbox = function(card) {
    const img = card && card.querySelector('img');
    if (!img) return;
    const scope = card.closest('section') || document;
    const items = Array.from(scope.querySelectorAll('[data-team-card] img')).map(el => ({
        src: el.dataset.fullSrc || el.currentSrc || el.src,
        caption: el.dataset.caption || el.alt || ''
    })).filter(it => it.src && !it.src.startsWith('data:image/gif'));
    const clickedSrc = img.dataset.fullSrc || img.currentSrc || img.src;
    if (!clickedSrc || clickedSrc.startsWith('data:image/gif')) return;
    openLightbox(clickedSrc, img.dataset.caption || img.alt || '', items.length ? items : [{ src: clickedSrc, caption: img.dataset.caption || img.alt || '' }]);
};

function attachLightboxToImages() {
    if (window._lightboxDelegated) return;
    window._lightboxDelegated = true;
    document.addEventListener('click', (e) => {
        if (e.target.closest('a, button, input, select, textarea, label, .lightbox-overlay')) return;
        const img = e.target.closest('img');
        if (!isLightboxableImg(img)) return;
        e.preventDefault();
        e.stopPropagation();
        const scope = img.closest('#news-reader-modal') || img.closest('.page-transition') || document;
        const items = Array.from(scope.querySelectorAll('img'))
            .filter(isLightboxableImg)
            .map(el => ({ src: el.dataset.fullSrc || el.currentSrc || el.src, caption: el.alt || '' }));
        const clickedSrc = img.dataset.fullSrc || img.currentSrc || img.src;
        openLightbox(clickedSrc, img.alt || '', items.length ? items : [{ src: clickedSrc, caption: img.alt || '' }]);
    }, true);
}

// Синхронізація кольорів
function initColorPickers() {
    ['primary', 'secondary', 'accent', 'bg'].forEach(key => {
        const colorInput = document.getElementById('color-' + key);
        const hexInput = document.getElementById('color-' + key + '-hex');
        if (colorInput && hexInput) {
            colorInput.addEventListener('input', () => { hexInput.value = colorInput.value; });
            hexInput.addEventListener('input', () => { if (/^#[0-9A-Fa-f]{6}$/.test(hexInput.value)) colorInput.value = hexInput.value; });
        }
    });
}

// === DARK MODE ===
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    document.querySelectorAll('.dark-toggle').forEach(t => t.classList.toggle('active', isDark));
}
// Відновлення теми
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}

// === SEARCH ===
function openSearch() {
    document.getElementById('search-modal').classList.add('active');
    setTimeout(() => document.getElementById('search-input').focus(), 100);
}
function closeSearch() {
    document.getElementById('search-modal').classList.remove('active');
    document.getElementById('search-input').value = '';
    document.getElementById('search-results').innerHTML = '';
}
function performSearch(query) {
    const results = document.getElementById('search-results');
    if (!query.trim()) { results.innerHTML = ''; return; }
    const q = query.toLowerCase();
    let matches = [];
    appState.blocks.forEach(b => {
        if (b.title.toLowerCase().includes(q) || (b.data.heading && b.data.heading.toLowerCase().includes(q)) || (b.data.content && b.data.content.toLowerCase().includes(q))) {
            matches.push({ title: b.data.heading || b.title, id: b.id, type: b.type });
        }
    });
    appState.siteNews.forEach(n => {
        if (n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q)) {
            matches.push({ title: n.title, id: 'news', type: 'new' });
        }
    });
    results.innerHTML = matches.length ? matches.slice(0, 8).map(m => `
        <div class="search-result-item" onclick="navigateTo('${m.id}');closeSearch()">
            <div class="font-bold text-slate-800">${m.title}</div>
            <div class="text-xs text-slate-400 uppercase">${m.type}</div>
        </div>
    `).join('') : '<div class="p-6 text-center text-slate-400">Нічого не знайдено</div>';
}
document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape') { closeSearch(); const modal = document.getElementById('edit-modal'); if (modal) modal.remove(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        const modal = document.getElementById('edit-modal');
        if (modal) {
            const saveBtn = modal.querySelector('button[onclick*="saveBlockEdit"]');
            if (saveBtn) saveBtn.click();
        }
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { if (appState.view === 'admin') { e.preventDefault(); undoAction(); } }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { if (appState.view === 'admin') { e.preventDefault(); redoAction(); } }
});

// === COOKIE CONSENT ===
function acceptCookies() {
    localStorage.setItem('cookiesAccepted', 'true');
    document.getElementById('cookie-banner')?.classList.remove('visible');
}
if (!localStorage.getItem('cookiesAccepted')) {
    setTimeout(() => document.getElementById('cookie-banner')?.classList.add('visible'), 2000);
}

// === BACK TO TOP ===
window.addEventListener('scroll', () => {
    const btn = document.getElementById('back-to-top');
    if (btn) btn.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

// === STICKY HEADER SHRINK ===
window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (header) header.classList.toggle('shrink', window.scrollY > 100);
}, { passive: true });

// === LAZY LOADING ===
function initLazyLoad() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) { img.src = img.dataset.src; img.classList.add('loaded'); }
                observer.unobserve(img);
            }
        });
    }, { rootMargin: '200px' });
    document.querySelectorAll('.lazy-img').forEach(img => observer.observe(img));
}

// === PARTICLES ===
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    
    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.x += this.speedX; this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
        }
        draw() {
            ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(37, 99, 235, ${this.opacity})`; ctx.fill();
        }
    }
    for (let i = 0; i < 50; i++) particles.push(new Particle());
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        // Draw lines between nearby particles
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(37, 99, 235, ${0.1 * (1 - dist / 150)})`;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
}

// === CUSTOM CURSOR ===
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor || !window.matchMedia('(hover: hover)').matches) return;
    document.addEventListener('mousemove', e => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a, button, .clickable-image, .tilt-card, .img-overlay').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
}

// === EXPORT/IMPORT ===
window.exportData = function() {
    const data = JSON.stringify(appState, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'mnvk-cms-export-' + new Date().toISOString().split('T')[0] + '.json';
    a.click(); URL.revokeObjectURL(url);
};

window.importData = function() {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            try {
                const data = JSON.parse(ev.target.result);
                Object.assign(appState, data);
                renderApp();
                alert('Дані імпортовано успішно!');
            } catch(err) { alert('Помилка файлу: ' + err.message); }
        };
        reader.readAsText(file);
    };
    input.click();
};

// === DRAG & DROP BLOCKS ===
let dragIndex = null;
window.startDrag = function(e, index) {
    dragIndex = index;
    e.target.closest('.admin-block-item').classList.add('block-dragging');
};
window.onDragOver = function(e) { e.preventDefault(); };
window.onDrop = function(e, targetIndex) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex) return;
    const item = appState.blocks.splice(dragIndex, 1)[0];
    appState.blocks.splice(targetIndex, 0, item);
    dragIndex = null;
    renderApp();
};
window.endDrag = function(e) {
    e.target.closest('.admin-block-item')?.classList.remove('block-dragging');
    dragIndex = null;
};

// === LANGUAGE ===
window.setLang = function(lang) {
    appState.lang = lang;
    renderApp();
};

// === BLOCK EDITOR ===
function esc(str) { return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

window.openBlockEditor = function(index) {
    const block = appState.blocks[index];
    const d = block.data;
    let fields = '';
    
    // Загальне
    fields += fieldInput('title', 'Назва блоку', block.title);
    if (d.heading !== undefined) fields += fieldInput('heading', 'Заголовок', d.heading);
    if (d.subheadline !== undefined) fields += fieldTextarea('subheadline', 'Підзаголовок', d.subheadline);
    if (d.btnText !== undefined) fields += fieldInput('btnText', 'Текст кнопки', d.btnText);
    if (d.content !== undefined) fields += fieldTextarea('content', 'Текст', d.content);
    if (d.imgUrl !== undefined) fields += fieldImage('imgUrl', 'Зображення', d.imgUrl) + `<button type="button" onclick="openMediaEditor('block:${escapeAttr(block.id)}', document.getElementById('edit-imgUrl')?.value || '', '${escapeAttr(block.title)}')" class="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold transition-colors"><i class="ph-bold ph-crop"></i> Кадрувати / Центрувати це фото</button>`;

    // Hero блок
    if (block.type === 'hero') {
        fields += `<div class="border-t border-slate-100 pt-4 mt-2"><p class="text-xs font-bold text-slate-400 uppercase mb-3">Hero блок</p>
            ${fieldInput('headline', 'Головний заголовок', d.headline)}
            ${fieldTextarea('subheadline', 'Підзаголовок', d.subheadline)}
            ${fieldInput('btnText', 'Текст кнопки', d.btnText)}
            <button type="button" onclick="openMediaEditor('hero:main')" class="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold transition-colors"><i class="ph-bold ph-crop"></i> Налаштувати / Замінити головне фото Hero</button></div>`;
    }

    // Статистика
    if (block.type === 'stats' && d.items) {
        fields += itemsEditor(index, d.items, 'stats', (item, i) => `
            <div class="grid grid-cols-3 gap-2 mb-2 p-2 bg-slate-50 rounded-lg items-center">
                <input data-idx="${i}" data-key="number" type="number" value="${item.number}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field">
                <input data-idx="${i}" data-key="suffix" value="${esc(item.suffix)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field">
                <input data-idx="${i}" data-key="text" value="${esc(item.text)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field">
            </div>`);
    }

    // Професії (grid)
    if (block.type === 'grid' && d.items) {
        fields += `<div class="mb-3 p-3 rounded-xl bg-primary-50 border border-primary-100 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-bold text-primary-700">Фотографії, деталі навчання та кадрування професій:</span>
            <button type="button" onclick="saveBlockEdit(${index});openProfessionsEditor()" class="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold inline-flex items-center gap-1"><i class="ph-bold ph-images"></i> Фото та деталі</button>
        </div>`;
        fields += itemsEditor(index, d.items, 'grid', (item, i) => `
            <div class="p-3 bg-slate-50 rounded-lg mb-2 space-y-2">
                <div class="grid grid-cols-2 gap-2">
                    <input data-idx="${i}" data-key="title" value="${esc(item.title)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="Назва">
                    <select data-idx="${i}" data-key="color" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field">
                        <option value="blue" ${item.color==='blue'?'selected':''}>Синій</option>
                        <option value="green" ${item.color==='green'?'selected':''}>Зелений</option>
                        <option value="rose" ${item.color==='rose'?'selected':''}>Рожевий</option>
                        <option value="purple" ${item.color==='purple'?'selected':''}>Фіолетовий</option>
                        <option value="amber" ${item.color==='amber'?'selected':''}>Жовтий</option>
                    </select>
                </div>
                <textarea data-idx="${i}" data-key="desc" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field w-full h-16" placeholder="Опис">${esc(item.desc)}</textarea>
                ${item.icon ? `<input data-idx="${i}" data-key="icon" value="${esc(item.icon)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field w-full" placeholder="ph-icon-name">` : ''}
            </div>`);
    }

    // Команда (team)
    if (block.type === 'team' && d.items) {
        fields += itemsEditor(index, d.items, 'team', (item, i) => `
            <div class="p-3 bg-slate-50 rounded-lg mb-2 space-y-2">
                <div class="grid grid-cols-2 gap-2">
                    <input data-idx="${i}" data-key="name" value="${esc(item.name)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="Ім'я">
                    <input data-idx="${i}" data-key="role" value="${esc(item.role)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="Посада">
                </div>
                <textarea data-idx="${i}" data-key="desc" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field w-full h-16" placeholder="Опис">${esc(item.desc)}</textarea>
                ${item.imgUrl ? `<div class="flex gap-2 items-center"><input data-idx="${i}" data-key="imgUrl" value="${esc(item.imgUrl)}" class="flex-1 border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="URL фото"><img ${imgSrcAttrs(item.imgUrl)} class="w-10 h-10 rounded-lg object-cover object-top border border-slate-200"><button type="button" onclick="openMediaEditor('${block.id === 'administration' ? 'admin' : 'teacher'}:${i}')" class="px-2.5 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold" title="Кадрувати фото"><i class="ph-bold ph-crop"></i></button></div>` : ''}
            </div>`);
    }

    // Випускники (graduates)
    if (block.type === 'graduates' && d.items) {
        fields += itemsEditor(index, d.items, 'graduates', (item, i) => `
            <div class="p-3 bg-slate-50 rounded-lg mb-2 space-y-2">
                <div class="grid grid-cols-3 gap-2">
                    <input data-idx="${i}" data-key="name" value="${esc(item.name)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="Ім'я">
                    <input data-idx="${i}" data-key="year" value="${esc(item.year)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="Рік">
                    <input data-idx="${i}" data-key="profession" value="${esc(item.profession)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="Професія">
                </div>
                <textarea data-idx="${i}" data-key="story" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field w-full h-16" placeholder="Історія">${esc(item.story)}</textarea>
                ${item.avatar ? `<div class="flex gap-2 items-center"><input data-idx="${i}" data-key="avatar" value="${esc(item.avatar)}" class="flex-1 border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field" placeholder="URL аватара"><img ${imgSrcAttrs(item.avatar)} class="w-10 h-10 rounded-full object-cover border border-slate-200"><button type="button" onclick="openMediaEditor('grad:${i}')" class="px-2.5 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold" title="Кадрувати фото"><i class="ph-bold ph-crop"></i></button></div>` : ''}
            </div>`);
    }

    // Список (list)
    if (block.type === 'list' && d.items) {
        fields += itemsEditor(index, d.items, 'list', (item, i) => `
            <div class="flex gap-2 mb-2 items-center">
                <span class="text-slate-400 text-sm font-bold">${i+1}.</span>
                <input data-idx="${i}" data-key="item" value="${esc(item)}" class="flex-1 border border-slate-200 rounded px-2 py-1 text-sm item-field-list modal-field">
                <button onclick="removeListItem(${index},${i})" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-x"></i></button>
            </div>`);
        fields += `<button onclick="addListItem(${index})" class="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 mt-2"><i class="ph-bold ph-plus"></i> Додати пункт</button>`;
    }

    // FAQ
    if (block.type === 'faq') {
        fields += `<div class="border-t border-slate-100 pt-4 mt-2">
            <div class="flex items-center justify-between mb-3">
                <p class="text-xs font-bold text-slate-400 uppercase">Питання та відповіді</p>
                <button onclick="addFaqItem()" class="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            <div id="faq-items-editor">${appState.faq.map((item, i) => `
                <div class="p-3 bg-slate-50 rounded-lg mb-2 space-y-2 faq-item-row">
                    <input data-faq-idx="${i}" data-faq-key="q" value="${esc(item.q)}" class="w-full border border-slate-200 rounded px-2 py-1 text-sm font-bold modal-field" placeholder="Питання">
                    <textarea data-faq-idx="${i}" data-faq-key="a" class="w-full border border-slate-200 rounded px-2 py-1 text-sm h-16 modal-field" placeholder="Відповідь">${esc(item.a)}</textarea>
                    <button onclick="removeFaqItem(${i})" class="text-xs text-red-500 hover:text-red-700 font-bold"><i class="ph-bold ph-trash"></i> Видалити</button>
                </div>`).join('')}
            </div>
        </div>`;
    }

    // Галерея
    if (block.type === 'gallery' && d.items) {
        fields += itemsEditor(index, d.items, 'gallery', (item, i) => `
            <div class="p-3 bg-slate-50 rounded-lg mb-2 grid grid-cols-3 gap-2 items-center">
                <input data-idx="${i}" data-key="url" value="${esc(item.url)}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field col-span-2" placeholder="URL зображення">
                <select data-idx="${i}" data-key="category" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field">
                    <option value="building" ${item.category==='building'?'selected':''}>Будівля</option>
                    <option value="workshop" ${item.category==='workshop'?'selected':''}>Майстерня</option>
                    <option value="process" ${item.category==='process'?'selected':''}>Навчання</option>
                    <option value="auto" ${item.category==='auto'?'selected':''}>Авто</option>
                    <option value="event" ${item.category==='event'?'selected':''}>Захід</option>
                </select>
                <input data-idx="${i}" data-key="alt" value="${esc(item.alt||'')}" class="border border-slate-200 rounded px-2 py-1 text-sm item-field modal-field col-span-2" placeholder="Підпис"><button type="button" onclick="openMediaEditor('gallery:${i}')" class="py-1.5 rounded-lg bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold flex items-center justify-center gap-1"><i class="ph-bold ph-crop"></i> Кадр</button>
            </div>`);
    }

    // Тестимоніали
    if (block.type === 'testimonials' && appState.testimonials) {
        fields += `<div class="border-t border-slate-100 pt-4 mt-2">
            <p class="text-xs font-bold text-slate-400 uppercase mb-3">Відгуки</p>
            ${appState.testimonials.map((item, i) => `
            <div class="p-3 bg-slate-50 rounded-lg mb-2 space-y-2">
                <div class="grid grid-cols-2 gap-2">
                    <input data-testimonial-idx="${i}" data-testimonial-key="name" value="${esc(item.name)}" class="border border-slate-200 rounded px-2 py-1 text-sm testimonial-field modal-field" placeholder="Ім'я">
                    <input data-testimonial-idx="${i}" data-testimonial-key="role" value="${esc(item.role)}" class="border border-slate-200 rounded px-2 py-1 text-sm testimonial-field modal-field" placeholder="Роль">
                </div>
                <textarea data-testimonial-idx="${i}" data-testimonial-key="text" class="border border-slate-200 rounded px-2 py-1 text-sm h-16 testimonial-field modal-field w-full" placeholder="Відгук">${esc(item.text)}</textarea>
                <div class="flex gap-2 items-center"><input data-testimonial-idx="${i}" data-testimonial-key="avatar" value="${esc(item.avatar)}" class="flex-1 border border-slate-200 rounded px-2 py-1 text-sm testimonial-field modal-field" placeholder="URL аватара"><img ${imgSrcAttrs(item.avatar)} class="w-8 h-8 rounded-full object-cover border border-slate-200"><button type="button" onclick="openMediaEditor('testimonial:${i}')" class="px-2.5 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white text-xs font-bold" title="Кадрувати фото"><i class="ph-bold ph-crop"></i></button></div>
            </div>`).join('')}
        </div>`;
    }

    // Благодійники
    if (block.type === 'benefactors') {
        const bItems = Array.isArray(d.items) ? d.items : [];
        fields += `<div class="border-t border-slate-100 pt-4 mt-2">
            <div class="flex items-center justify-between mb-3">
                <p class="text-xs font-bold text-slate-400 uppercase">Благодійники та партнери (${bItems.length})</p>
                <button type="button" onclick="addBenefactorItem(${index})" class="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${bItems.map((item, i) => `
            <div class="p-3 bg-slate-50 rounded-lg mb-2 space-y-2">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input data-benefactor-idx="${i}" data-benefactor-key="name" value="${esc(item.name)}" class="border border-slate-200 rounded px-2 py-1 text-sm font-bold benefactor-field modal-field" placeholder="Назва / ім'я">
                    <input data-benefactor-idx="${i}" data-benefactor-key="category" value="${esc(item.category)}" class="border border-slate-200 rounded px-2 py-1 text-sm benefactor-field modal-field" placeholder="Категорія">
                </div>
                <textarea data-benefactor-idx="${i}" data-benefactor-key="desc" class="w-full border border-slate-200 rounded px-2 py-1 text-sm h-16 benefactor-field modal-field" placeholder="Опис допомоги">${esc(item.desc)}</textarea>
                <div class="flex items-center justify-between gap-2">
                    <input data-benefactor-idx="${i}" data-benefactor-key="icon" value="${esc(item.icon || 'ph-handshake')}" class="border border-slate-200 rounded px-2 py-1 text-xs benefactor-field modal-field" placeholder="ph-handshake">
                    <button type="button" onclick="removeBenefactorItem(${index},${i})" class="text-xs text-red-500 hover:text-red-700 font-bold"><i class="ph-bold ph-trash"></i> Видалити</button>
                </div>
            </div>`).join('')}
        </div>`;
    }

    // Контактна форма
    if (block.type === 'contact') {
        fields += `<div class="border-t border-slate-100 pt-4 mt-2">
            <p class="text-xs font-bold text-slate-400 uppercase mb-3">Налаштування форми</p>
            <p class="text-sm text-slate-500">Форма зворотного зв'язку використовує загальні налаштування сайту (адреса, телефони, email).</p>
        </div>`;
    }

    const modal = document.createElement('div');
    modal.id = 'edit-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white shadow-lg shadow-primary-500/20"><i class="ph-bold ph-pencil-simple text-sm"></i></div>
                    <div><h3 class="text-lg font-bold text-slate-900">${esc(block.title)}</h3><span class="text-xs text-slate-400 font-medium">${block.type} / ${block.id}</span></div>
                </div>
                <div class="flex gap-1">
                    <button onclick="duplicateBlock(${index})" class="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Дублювати"><i class="ph-bold ph-copy"></i></button>
                    <button onclick="if(confirm('Видалити блок?'))deleteBlock(${index})" class="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Видалити"><i class="ph-bold ph-trash"></i></button>
                    <button onclick="document.getElementById('edit-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><i class="ph-bold ph-x"></i></button>
                </div>
            </div>
            <div class="overflow-y-auto flex-1 px-6 py-5 space-y-4">${fields}</div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button onclick="saveBlockEdit(${index})" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-primary-600/30 transition-all flex items-center justify-center gap-2"><i class="ph-bold ph-check"></i> Зберегти зміни</button>
                <button onclick="document.getElementById('edit-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-colors">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    if (typeof hydrateFbMedia === 'function') hydrateFbMedia(modal);
    
    // Auto-focus на перше поле
    setTimeout(() => {
        const firstInput = modal.querySelector('input, textarea');
        if (firstInput) firstInput.focus();
    }, 100);
};

function fieldInput(key, label, value) {
    return `<div><label class="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">${label}</label><input id="edit-${key}" value="${esc(value)}" class="modal-field w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"></div>`;
}
function fieldTextarea(key, label, value) {
    return `<div><label class="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">${label}</label><textarea id="edit-${key}" class="modal-field w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium h-28 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none">${esc(value)}</textarea></div>`;
}
function fieldImage(key, label, value) {
    return `<div>
        <label class="block text-xs font-bold text-slate-500 mb-1">${label}</label>
        <div class="flex flex-wrap gap-2 items-center">
            <label class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold cursor-pointer shrink-0 transition-colors">
                <i class="ph-bold ph-upload-simple"></i> <span>З ПК</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/*" class="hidden" onchange="uploadFieldImage(this, 'edit-${key}', 'img-preview-modal')">
            </label>
            <input id="edit-${key}" value="${esc(value)}" placeholder="images/... , https://... або завантажте з ПК" class="flex-1 min-w-[180px] border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary-500 outline-none" oninput="var p=document.getElementById('img-preview-modal');if(p){p.src=resolveImgSrc(this.value);p.style.display='block'}">
        </div>
    </div>
    <div class="rounded-xl overflow-hidden border border-slate-100 bg-slate-50 mt-2"><img id="img-preview-modal" ${imgSrcAttrs(value)} class="w-full h-32 object-cover" onerror="this.style.display='none'" onload="this.style.display='block'"></div>`;
}
function itemsEditor(blockIndex, items, type, renderItem) {
    return `<div class="border-t border-slate-100 pt-4 mt-2">
        <div class="flex items-center justify-between mb-3">
            <p class="text-xs font-bold text-slate-400 uppercase">Елементи (${items.length})</p>
            <button onclick="addNewItem(${blockIndex},'${type}')" class="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
        </div>
        <div id="items-editor-container">${items.map((item, i) => renderItem(item, i)).join('')}</div>
    </div>`;
}

window.addFaqItem = function() {
    appState.faq.push({ q: 'Нове питання', a: 'Відповідь' });
    const idx = appState.blocks.findIndex(b => b.type === 'faq');
    if (idx >= 0) openBlockEditor(idx);
};

window.removeFaqItem = function(i) {
    appState.faq.splice(i, 1);
    const idx = appState.blocks.findIndex(b => b.type === 'faq');
    if (idx >= 0) openBlockEditor(idx);
};

window.addListItem = function(blockIndex) {
    appState.blocks[blockIndex].data.items.push('Новий пункт');
    openBlockEditor(blockIndex);
};

window.removeListItem = function(blockIndex, itemIndex) {
    appState.blocks[blockIndex].data.items.splice(itemIndex, 1);
    openBlockEditor(blockIndex);
};

// === SEO META TAGS ===
const seoData = {
    home: { title: 'Делятинський МРЦ — Міжшкільний ресурсний центр | Офіційний сайт', desc: 'Делятинський міжшкільний ресурсний центр (ДМРЦ, Делятин). Професійна підготовка: водій B/C/C1, тракторист, кравець, оператор ПК, столяр, перукар-модельєр, продавець.' },
    professions: { title: 'Професії та напрямки підготовки — Делятинський МРЦ', desc: '7 напрямків професійної підготовки у Делятинському МРЦ: водій B/C/C1, кравець, оператор ПК, столяр, тракторист, перукар-модельєр, продавець.' },
    gallery: { title: 'Фотогалерея — Делятинський МРЦ', desc: 'Фотографії навчальних кабінетів, автокласу, майстерень та подій Делятинського МРЦ.' },
    news: { title: 'Новини та архів подій — Делятинський МРЦ', desc: 'Свіжі новини 2026 року та архів подій Делятинського міжшкільного ресурсного центру.' },
    history: { title: 'Історія становлення з 1982 року — Делятинський МРЦ', desc: 'Історія Делятинського МНВК / МРЦ з 1982 року: архівні світлини, філії, ліцензування та статистика випускників.' },
    administration: { title: 'Адміністрація — Делятинський МРЦ', desc: 'Керівництво Делятинського міжшкільного ресурсного центру.' },
    teachers: { title: 'Педагогічний колектив — Делятинський МРЦ', desc: 'Викладачі та майстри виробничого навчання Делятинського МРЦ.' },
    resources: { title: 'Матеріально-технічна база — Делятинський МРЦ', desc: 'Навчальні кабінети, майстерні, автопарк та технічні ресурси Делятинського МРЦ.' },
    documents: { title: 'Документи та звітність — Делятинський МРЦ', desc: 'Статут, ліцензії, акредитація та звіт директора Делятинського МРЦ за 2025–2026 н.р.' },
    'cyber-safety': { title: '«Кібер Брама» — безпека в Інтернеті — Делятинський МРЦ', desc: 'Цифрова безпека, кібергігієна та презентація «Кібер Брама».' },
    'occupational-safety': { title: 'Охорона праці — Делятинський МРЦ', desc: 'Навчальні тести та матеріали з охорони праці.' },
    legislation: { title: 'Основи законодавства — Делятинський МРЦ', desc: 'Контрольні завдання з основ законодавства.' },
    methodical: { title: 'Методична робота — Делятинський МРЦ', desc: 'Методичні теми та підвищення кваліфікації педагогів Делятинського МРЦ.' },
    procurement: { title: 'Публічні закупівлі (Prozorro) — Делятинський МРЦ', desc: 'Відкриті публічні закупівлі Делятинського МРЦ у системі Prozorro.' },
    'traffic-rules': { title: 'Правила дорожнього руху — Делятинський МРЦ', desc: 'Вивчення правил дорожнього руху та контрольні завдання з ПДР.' },
    'car-structure': { title: 'Будова автомобіля — Делятинський МРЦ', desc: 'Вивчення будови автомобіля та навчальні тести.' },
    'road-safety': { title: 'Основи безпеки дорожнього руху — Делятинський МРЦ', desc: 'Навчальні матеріали з безпеки дорожнього руху (ОБДР).' },
    psychology: { title: 'Психологічна служба — Делятинський МРЦ', desc: 'Психологічна підтримка учнів та батьків у Делятинському МРЦ.' },
    'anti-bullying': { title: 'Протидія булінгу — Делятинський МРЦ', desc: 'Документи, план заходів та контакти з протидії булінгу й насильству.' },
    'anti-trafficking': { title: 'Протидія торгівлі людьми — Делятинський МРЦ', desc: 'Інформаційні матеріали та контакти з протидії торгівлі людьми.' },
    'mental-health': { title: 'Ментальне здоров\'я — Делятинський МРЦ', desc: 'Програма підтримки ментального здоров\'я в освітньому процесі.' },
    'auto-courses': { title: 'Курси з автосправи — Делятинський МРЦ', desc: 'Навчання водіїв категорій B, C, C1 у Делятині.' },
    'career-guidance': { title: 'Профорієнтація — Делятинський МРЦ', desc: 'Профорієнтаційна робота та допомога у виборі професії.' },
    contests: { title: 'Конкурси — Делятинський МРЦ', desc: 'Конкурс фахової майстерності «Кращий з професії».' },
    benefactors: { title: 'Благодійники та партнери — Делятинський МРЦ', desc: 'Благодійники, прозора звітність, медійне охоплення та документальний супровід допомоги Делятинському МРЦ.' },
    admin: { title: 'Адмін-панель — Делятинський МРЦ', desc: 'Панель керування сайтом Делятинського МРЦ.', noindex: true }
};

function updateSEO(page) {
    let data = seoData[page];
    if (!data && typeof page === 'string' && page.startsWith('profession-')) {
        const idx = parseInt(page.slice(11), 10);
        const pb = appState.blocks.find(b => b.type === 'grid');
        const prof = pb && pb.data.items && pb.data.items[idx];
        if (prof) {
            data = {
                title: `${prof.title} — навчання у Делятинському МРЦ`,
                desc: `${prof.title} у Делятинському МРЦ: ${prof.desc}`
            };
        }
    }
    if (!data) data = seoData.home;
    const baseUrl = 'https://dmrc-4bi.pages.dev/';
    const pageUrl = (!page || page === 'home') ? baseUrl : `${baseUrl}#${page}`;
    document.title = data.title;
    const setMeta = (sel, val) => { const el = document.querySelector(sel); if (el) el.setAttribute('content', val); };
    setMeta('meta[name="description"]', data.desc);
    setMeta('meta[name="robots"]', data.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1');
    setMeta('meta[property="og:title"]', data.title);
    setMeta('meta[property="og:description"]', data.desc);
    setMeta('meta[property="og:url"]', pageUrl);
    setMeta('meta[name="twitter:title"]', data.title);
    setMeta('meta[name="twitter:description"]', data.desc);
}
window.toggleMobileMenu = function() {
    const menu = document.getElementById('mobile-menu');
    const btn = document.getElementById('mobile-menu-btn');
    if (menu.classList.contains('open')) {
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
    } else {
        menu.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
    }
};

window.closeMobileMenu = function() {
    const menu = document.getElementById('mobile-menu');
    const btn = document.getElementById('mobile-menu-btn');
    if (menu) menu.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
};

// === CONTACTS EDITOR ===
window.openContactsEditor = function() {
    const modal = document.createElement('div');
    modal.id = 'full-editor-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h3 class="text-lg font-bold text-slate-900">Редагування контактів</h3>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><i class="ph-bold ph-x"></i></button>
            </div>
            <div class="overflow-y-auto flex-1 px-6 py-5 space-y-4">
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-map-pin text-red-500"></i> Адреса</h4>
                    <input id="contact-address" value="${esc(appState.settings.address)}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field">
                </div>
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-phone text-green-500"></i> Телефони</h4>
                    <div class="grid grid-cols-2 gap-3">
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Телефон 1</label><input id="contact-phone1" value="${esc(appState.settings.phone1)}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field"></div>
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Телефон 2</label><input id="contact-phone2" value="${esc(appState.settings.phone2)}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field"></div>
                    </div>
                </div>
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-envelope text-blue-500"></i> Email</h4>
                    <input id="contact-email" value="${esc(appState.settings.email)}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field">
                </div>
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-clock text-amber-500"></i> Графік роботи</h4>
                    <input id="contact-schedule" value="${esc(appState.settings.schedule)}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field">
                </div>
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-globe text-purple-500"></i> Соціальні мережі</h4>
                    <div class="space-y-3">
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Facebook URL</label><input id="contact-facebook" value="${esc(appState.settings.facebook || 'https://www.facebook.com/delyatynmnvk')}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field"></div>
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Instagram URL</label><input id="contact-instagram" value="${esc(appState.settings.instagram || '')}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field"></div>
                    </div>
                </div>
            </div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button onclick="saveContactsEditor()" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all">Зберегти</button>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
};

window.saveContactsEditor = function() {
    appState.settings.address = document.getElementById('contact-address').value;
    appState.settings.phone1 = document.getElementById('contact-phone1').value;
    appState.settings.phone2 = document.getElementById('contact-phone2').value;
    appState.settings.email = document.getElementById('contact-email').value;
    appState.settings.schedule = document.getElementById('contact-schedule').value;
    appState.settings.facebook = document.getElementById('contact-facebook').value;
    appState.settings.instagram = document.getElementById('contact-instagram').value;
    document.getElementById('full-editor-modal').remove();
    logActivity('Оновлено контакти', '#22c55e');
    showToast('Контакти збережено', 'success');
    triggerAutoSave();
    renderApp();
};

// === VIDEO EDITOR ===
window.openVideoEditor = function() {
    const block = appState.blocks.find(b => b.type === 'video');
    if (!block) return showToast('Блок відео не знайдено', 'error');
    const modal = document.createElement('div');
    modal.id = 'full-editor-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h3 class="text-lg font-bold text-slate-900">Редагування відео-секції</h3>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><i class="ph-bold ph-x"></i></button>
            </div>
            <div class="overflow-y-auto flex-1 px-6 py-5 space-y-4">
                <div><label class="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">Заголовок</label><input id="video-heading" value="${esc(block.data.heading)}" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm modal-field"></div>
                <div><label class="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">YouTube URL</label><input id="video-url" value="${esc(block.data.videoUrl)}" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm modal-field" placeholder="https://www.youtube.com/embed/..."></div>
                <div class="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <p class="text-xs font-bold text-slate-400 mb-2">Попередній перегляд</p>
                    <div class="video-card aspect-video bg-slate-200 rounded-xl overflow-hidden">
                        <iframe id="video-preview" src="${esc(block.data.videoUrl)}" class="w-full h-full" allowfullscreen></iframe>
                    </div>
                </div>
            </div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button onclick="saveVideoEditor()" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all">Зберегти</button>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    document.getElementById('video-url').addEventListener('input', function() {
        document.getElementById('video-preview').src = this.value;
    });
};
window.saveVideoEditor = function() {
    const block = appState.blocks.find(b => b.type === 'video');
    if (!block) return;
    block.data.heading = document.getElementById('video-heading').value;
    block.data.videoUrl = document.getElementById('video-url').value;
    document.getElementById('full-editor-modal').remove();
    logActivity('Оновлено відео-секцію', '#22c55e');
    showToast('Відео збережено', 'success');
    triggerAutoSave();
    renderApp();
};

// === COUNTDOWN EDITOR ===
window.openCountdownEditor = function() {
    const block = appState.blocks.find(b => b.type === 'countdown');
    if (!block) return showToast('Таймер не знайдено', 'error');
    const modal = document.createElement('div');
    modal.id = 'full-editor-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h3 class="text-lg font-bold text-slate-900">Редагування таймера</h3>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><i class="ph-bold ph-x"></i></button>
            </div>
            <div class="overflow-y-auto flex-1 px-6 py-5 space-y-4">
                <div><label class="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">Заголовок</label><input id="countdown-heading" value="${esc(block.data.heading)}" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm modal-field"></div>
                <div><label class="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">Дата початку набору</label><input id="countdown-date" type="date" value="${esc(block.data.targetDate || '2025-09-01')}" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm modal-field"></div>
            </div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button onclick="saveCountdownEditor()" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all">Зберегти</button>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
};
window.saveCountdownEditor = function() {
    const block = appState.blocks.find(b => b.type === 'countdown');
    if (!block) return;
    block.data.heading = document.getElementById('countdown-heading').value;
    block.data.targetDate = document.getElementById('countdown-date').value;
    document.getElementById('full-editor-modal').remove();
    logActivity('Оновлено таймер', '#22c55e');
    showToast('Таймер збережено', 'success');
    triggerAutoSave();
    renderApp();
};

// === ABOUT US EDITOR ===
window.openAboutEditor = function() {
    const history = appState.blocks.find(b => b.id === 'history');
    const resources = appState.blocks.find(b => b.id === 'resources');
    const docs = appState.blocks.find(b => b.id === 'documents');
    
    const modal = document.createElement('div');
    modal.id = 'full-editor-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h3 class="text-lg font-bold text-slate-900">Редагування "Про нас"</h3>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><i class="ph-bold ph-x"></i></button>
            </div>
            <div class="overflow-y-auto flex-1 px-6 py-5 space-y-6">
                <!-- Історія -->
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-clock text-blue-500"></i> Історія ресурсного центру</h4>
                    <div class="space-y-3">
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Заголовок</label><input id="about-history-heading" value="${esc(history?.data?.heading || '')}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field"></div>
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Текст</label><textarea id="about-history-content" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm h-24 modal-field">${esc(history?.data?.content || '')}</textarea></div>
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">URL зображення</label><input id="about-history-img" value="${esc(history?.data?.imgUrl || '')}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field"></div>
                    </div>
                </div>
                
                <!-- Ресурси -->
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-buildings text-green-500"></i> Ресурси центру</h4>
                    <div class="space-y-3">
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Заголовок</label><input id="about-resources-heading" value="${esc(resources?.data?.heading || '')}" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm modal-field"></div>
                        <div><label class="text-xs font-bold text-slate-500 mb-1 block">Текст</label><textarea id="about-resources-content" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm h-24 modal-field">${esc(resources?.data?.content || '')}</textarea></div>
                    </div>
                </div>
                
                <!-- Документи -->
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 class="font-bold text-slate-800 mb-3 flex items-center gap-2"><i class="ph-bold ph-file-text text-purple-500"></i> Документи</h4>
                    <div class="space-y-2">
                        <label class="text-xs font-bold text-slate-500 mb-1 block">Список документів (кожен рядок — окремий документ)</label>
                        <textarea id="about-docs-items" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm h-32 modal-field font-mono">${docs?.data?.items?.join('\\n') || ''}</textarea>
                    </div>
                </div>
            </div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button onclick="saveAboutEditor()" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all">Зберегти</button>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
};

window.saveAboutEditor = function() {
    const history = appState.blocks.find(b => b.id === 'history');
    const resources = appState.blocks.find(b => b.id === 'resources');
    const docs = appState.blocks.find(b => b.id === 'documents');
    
    if (history) {
        history.data.heading = document.getElementById('about-history-heading').value;
        history.data.content = document.getElementById('about-history-content').value;
        history.data.imgUrl = document.getElementById('about-history-img').value;
    }
    if (resources) {
        resources.data.heading = document.getElementById('about-resources-heading').value;
        resources.data.content = document.getElementById('about-resources-content').value;
    }
    if (docs) {
        docs.data.items = document.getElementById('about-docs-items').value.split('\n').filter(l => l.trim());
    }
    
    document.getElementById('full-editor-modal').remove();
    logActivity('Оновлено "Про нас"', '#22c55e');
    showToast('Зміни збережено', 'success');
    triggerAutoSave();
    renderApp();
};

// === HERO EDITOR ===
window.openHeroEditor = function() {
    const block = appState.blocks.find(b => b.type === 'hero');
    if (!block) return showToast('Hero блок не знайдено', 'error');
    
    const modal = document.createElement('div');
    modal.id = 'full-editor-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h3 class="text-lg font-bold text-slate-900">Редагування головного банеру</h3>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><i class="ph-bold ph-x"></i></button>
            </div>
            <div class="overflow-y-auto flex-1 px-6 py-5 space-y-4">
                <div>
                    <label class="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">Головний заголовок</label>
                    <input id="hero-headline" value="${esc(block.data.headline)}" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium modal-field" placeholder="Назва закладу">
                    <p class="text-xs text-slate-400 mt-1">Слово "МРЦ" буде виділено кольором автоматично</p>
                </div>
                <div>
                    <label class="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">Підзаголовок</label>
                    <textarea id="hero-subheadline" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium h-24 modal-field" placeholder="Опис закладу">${esc(block.data.subheadline)}</textarea>
                </div>
                <div>
                    <label class="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">Текст кнопки</label>
                    <input id="hero-btnText" value="${esc(block.data.btnText)}" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium modal-field" placeholder="Текст CTA кнопки">
                </div>
                <div class="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <p class="text-xs font-bold text-slate-400 uppercase mb-2">Попередній перегляд</p>
                    <div class="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 text-white">
                        <h2 class="text-2xl font-black heading-display mb-2" id="hero-preview-title">${esc(block.data.headline)}</h2>
                        <p class="text-slate-300 text-sm mb-3" id="hero-preview-sub">${esc(block.data.subheadline).substring(0, 100)}...</p>
                        <div class="inline-block bg-white text-slate-900 px-4 py-2 rounded-lg text-sm font-bold" id="hero-preview-btn">${esc(block.data.btnText)}</div>
                    </div>
                </div>
            </div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button onclick="saveHeroEditor()" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all">Зберегти</button>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    
    // Live preview
    document.getElementById('hero-headline').addEventListener('input', function() {
        document.getElementById('hero-preview-title').textContent = this.value || 'Назва закладу';
    });
    document.getElementById('hero-subheadline').addEventListener('input', function() {
        document.getElementById('hero-preview-sub').textContent = (this.value || 'Опис').substring(0, 100) + '...';
    });
    document.getElementById('hero-btnText').addEventListener('input', function() {
        document.getElementById('hero-preview-btn').textContent = this.value || 'Кнопка';
    });
};

window.saveHeroEditor = function() {
    const block = appState.blocks.find(b => b.type === 'hero');
    if (!block) return;
    block.data.headline = document.getElementById('hero-headline').value;
    block.data.subheadline = document.getElementById('hero-subheadline').value;
    block.data.btnText = document.getElementById('hero-btnText').value;
    document.getElementById('full-editor-modal').remove();
    logActivity('Оновлено головний банер', '#22c55e');
    showToast('Банер збережено', 'success');
    triggerAutoSave();
    renderApp();
};

// === PROFESSION EDITOR ===
function syncProfEditorFields() {
    const block = appState.blocks.find(b => b.type === 'grid');
    if (!block) return;
    document.querySelectorAll('[data-prof-field]').forEach(el => {
        const [i, key] = el.dataset.profField.split('-');
        if (block.data.items[i]) block.data.items[i][key] = el.value;
    });
    document.querySelectorAll('[data-prof-detail]').forEach(el => {
        const [i, key] = el.dataset.profDetail.split('-');
        if (block.data.items[i]) {
            if (!block.data.items[i].detail) block.data.items[i].detail = {};
            block.data.items[i].detail[key] = el.value;
        }
    });
}

window.openProfessionsEditor = function() {
    const block = appState.blocks.find(b => b.type === 'grid');
    if (!block) return showToast('Блок професій не знайдено', 'error');

    const prevScroll = document.getElementById('prof-editor-scroll')?.scrollTop || 0;
    document.getElementById('full-editor-modal')?.remove();

    let content = `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">Професії (${block.data.items.length})</h4>
                <button type="button" onclick="syncProfEditorFields();addNewProfession()" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 bg-primary-50 px-3 py-1.5 rounded-lg"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${block.data.items.map((prof, i) => `
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100 mb-4">
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">${i+1}</span>
                            <input data-prof-field="${i}-title" value="${esc(prof.title)}" class="font-bold text-sm border border-slate-200 rounded px-2 py-1 w-64 modal-field" placeholder="Назва">
                            <select data-prof-field="${i}-color" class="border border-slate-200 rounded px-2 py-1 text-xs modal-field">
                                <option value="blue" ${prof.color==='blue'?'selected':''}>Синій</option>
                                <option value="green" ${prof.color==='green'?'selected':''}>Зелений</option>
                                <option value="rose" ${prof.color==='rose'?'selected':''}>Рожевий</option>
                                <option value="purple" ${prof.color==='purple'?'selected':''}>Фіолетовий</option>
                                <option value="amber" ${prof.color==='amber'?'selected':''}>Жовтий</option>
                            </select>
                        </div>
                        <button type="button" onclick="syncProfEditorFields();removeProfession(${i})" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-trash"></i></button>
                    </div>
                    <textarea data-prof-field="${i}-desc" class="w-full border border-slate-200 rounded px-3 py-2 text-sm h-16 mb-3 modal-field" placeholder="Короткий опис">${esc(prof.desc)}</textarea>
                    <div class="bg-white rounded-xl p-4 border border-slate-200">
                        <h5 class="text-xs font-bold text-slate-400 uppercase mb-3">Деталі сторінки</h5>
                        <div class="grid grid-cols-3 gap-2 mb-3">
                            <div><label class="text-xs font-bold text-slate-500 mb-1 block">Тривалість</label><input data-prof-detail="${i}-duration" value="${esc(prof.detail?.duration || '')}" class="w-full border border-slate-200 rounded px-2 py-1 text-xs modal-field"></div>
                            <div><label class="text-xs font-bold text-slate-500 mb-1 block">Вартість</label><input data-prof-detail="${i}-price" value="${esc(prof.detail?.price || '')}" class="w-full border border-slate-200 rounded px-2 py-1 text-xs modal-field"></div>
                            <div><label class="text-xs font-bold text-slate-500 mb-1 block">Свідоцтво</label><input data-prof-detail="${i}-certificate" value="${esc(prof.detail?.certificate || '')}" class="w-full border border-slate-200 rounded px-2 py-1 text-xs modal-field"></div>
                        </div>
                        <div class="mb-3"><label class="text-xs font-bold text-slate-500 mb-1 block">Повний текст</label><textarea data-prof-detail="${i}-content" class="w-full border border-slate-200 rounded px-3 py-2 text-sm h-24 modal-field">${esc(prof.detail?.content || '')}</textarea></div>
                        <div>
                            <label class="text-xs font-bold text-slate-500 mb-2 block">Фото (${prof.detail?.images?.length || 0})</label>
                            <div class="flex flex-wrap gap-2 mb-2">
                                ${(prof.detail?.images || []).map((img, j) => `
                                    <div class="relative group w-24 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                                        <img ${imgSrcAttrs(img)} class="w-full h-full object-cover" alt="">
                                        <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                                            <button type="button" onclick="openMediaEditor('prof:${i}:${j}')" class="w-6 h-6 bg-white text-primary-700 rounded-full text-xs flex items-center justify-center" title="Кадрувати / Замінити"><i class="ph-bold ph-crop"></i></button>
                                            <button type="button" onclick="syncProfEditorFields();removeProfImage(${i},${j})" class="w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center" title="Видалити"><i class="ph-bold ph-x"></i></button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="flex flex-wrap gap-2 items-center">
                                <label class="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold transition-colors shrink-0">
                                    <i class="ph-bold ph-upload-simple"></i> <span>З ПК</span>
                                    <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/*" class="hidden" onchange="handleProfImageUpload(${i}, this)">
                                </label>
                                <input id="prof-img-${i}" class="flex-1 min-w-[160px] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs modal-field" placeholder="Або URL / шлях images/...">
                                <button type="button" onclick="syncProfEditorFields();addProfImage(${i})" class="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-bold hover:bg-green-700 inline-flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>`;

    const modal = document.createElement('div');
    modal.id = 'full-editor-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h3 class="text-lg font-bold text-slate-900">Професії та напрямки</h3>
                <button type="button" onclick="document.getElementById('full-editor-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><i class="ph-bold ph-x"></i></button>
            </div>
            <div id="prof-editor-scroll" class="overflow-y-auto flex-1 px-6 py-5">${content}</div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button type="button" onclick="saveProfessionsEditor()" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all">Зберегти</button>
                <button type="button" onclick="document.getElementById('full-editor-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    const scroller = document.getElementById('prof-editor-scroll');
    if (scroller && prevScroll) scroller.scrollTop = prevScroll;
    if (typeof hydrateFbMedia === 'function') hydrateFbMedia(modal);
};

window.addNewProfession = function() {
    const block = appState.blocks.find(b => b.type === 'grid');
    if (!block) return;
    block.data.items.push({
        title: 'Нова професія', desc: 'Опис', icon: 'ph-star', color: 'blue',
        detail: { duration: '36 тижнів', price: 'за кошти держбюджету', certificate: 'Диплом', content: 'Опис...', images: [] }
    });
    openProfessionsEditor();
};
window.removeProfession = function(i) {
    if (!confirm('Видалити професію?')) return;
    const block = appState.blocks.find(b => b.type === 'grid');
    if (block) { block.data.items.splice(i, 1); openProfessionsEditor(); }
};
window.addProfImage = function(profIndex) {
    const input = document.getElementById('prof-img-' + profIndex);
    const block = appState.blocks.find(b => b.type === 'grid');
    const val = (input?.value || '').trim();
    if (!val) { showToast('Введіть URL/шлях або натисніть «З ПК»', 'error'); return; }
    if (!isSafeMediaUrl(val)) { showToast('Невірний URL (дозволено https://..., images/... або fbmedia://...)', 'error'); return; }
    if (block && block.data.items[profIndex]) {
        if (!block.data.items[profIndex].detail) block.data.items[profIndex].detail = {};
        if (!block.data.items[profIndex].detail.images) block.data.items[profIndex].detail.images = [];
        block.data.items[profIndex].detail.images.push(val);
        input.value = '';
        triggerAutoSave();
        openProfessionsEditor();
        showToast('Фото додано', 'success');
    }
};
window.removeProfImage = function(profIndex, imgIndex) {
    const block = appState.blocks.find(b => b.type === 'grid');
    if (block && block.data.items[profIndex]?.detail?.images) {
        block.data.items[profIndex].detail.images.splice(imgIndex, 1);
        triggerAutoSave();
        openProfessionsEditor();
    }
};
window.handleProfImageUpload = async function(profIndex, input) {
    const file = input && input.files ? input.files[0] : null;
    if (!file) return;
    const lbl = input.closest('label')?.querySelector('span');
    if (lbl) lbl.textContent = 'Завантаження...';
    try {
        syncProfEditorFields();
        const res = await uploadImageFileToFirestore(file, 1200);
        const block = appState.blocks.find(b => b.type === 'grid');
        if (block && block.data.items[profIndex]) {
            if (!block.data.items[profIndex].detail) block.data.items[profIndex].detail = {};
            if (!block.data.items[profIndex].detail.images) block.data.items[profIndex].detail.images = [];
            block.data.items[profIndex].detail.images.push(res.ref);
            triggerAutoSave();
            openProfessionsEditor();
            showToast(`Фото завантажено (${res.kbOrig} КБ → ${res.kbNew} КБ)`, 'success');
        }
    } catch (e) {
        console.error('Prof upload error:', e);
        showToast(e.message || 'Помилка завантаження фото', 'error');
    } finally {
        input.value = '';
        if (lbl) lbl.textContent = 'З ПК';
    }
};
window.saveProfessionsEditor = function() {
    syncProfEditorFields();
    document.getElementById('full-editor-modal')?.remove();
    logActivity('Оновлено професії', '#22c55e');
    showToast('Професії збережено', 'success');
    triggerAutoSave();
    renderApp();
};
function createImageUploader(fieldId, previewId) {
    return `
        <div class="flex gap-2 items-center">
            <label class="flex-1">
                <input type="file" accept="image/*" class="hidden" onchange="handleImageUpload(this, '${fieldId}', '${previewId}')">
                <div class="flex items-center gap-2 px-3 py-1.5 bg-primary-50 text-primary-600 rounded-lg cursor-pointer hover:bg-primary-100 transition-colors text-xs font-bold border border-primary-200">
                    <i class="ph-bold ph-upload"></i> Завантажити
                </div>
            </label>
            <input id="${fieldId}" type="text" class="flex-1 border border-slate-200 rounded px-2 py-1 text-xs modal-field" placeholder="Або URL зображення" oninput="document.getElementById('${previewId}').src=this.value">
            <img id="${previewId}" class="w-10 h-10 rounded-lg object-cover border border-slate-200" src="" onerror="this.style.display='none'" onload="this.style.display='block'">
        </div>`;
}

window.handleImageUpload = function(input, fieldId, previewId) {
    return uploadFieldImage(input, fieldId, previewId, 800);
};
window.openFullEditor = function(type) {
    let content = '';
    
    switch(type) {
        case 'testimonials':
            content = renderTestimonialsEditor();
            break;
        case 'faq':
            content = renderFAQEditor();
            break;
        case 'gallery':
            content = renderGalleryEditor();
            break;
        case 'team':
            content = renderTeamEditor();
            break;
        case 'graduates':
            content = renderGraduatesEditor();
            break;
        case 'stats':
            content = renderStatsEditor();
            break;
        case 'list':
            content = renderListEditor();
            break;
        default:
            showToast('Тип не підтримується', 'error');
            return;
    }
    
    const modal = document.createElement('div');
    modal.id = 'full-editor-modal';
    modal.className = 'fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h3 class="text-lg font-bold text-slate-900">Редагування: ${type}</h3>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><i class="ph-bold ph-x"></i></button>
            </div>
            <div class="overflow-y-auto flex-1 px-6 py-5">${content}</div>
            <div class="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 rounded-b-2xl">
                <button onclick="saveFullEditor('${type}')" class="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all">Зберегти</button>
                <button onclick="document.getElementById('full-editor-modal').remove()" class="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Скасувати</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
};

function renderTestimonialsEditor() {
    return `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">Відгуки (${appState.testimonials.length})</h4>
                <button onclick="appState.testimonials.push({name:'Новий',role:'Роль',text:'Відгук',avatar:'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&q=80'});openFullEditor('testimonials')" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${appState.testimonials.map((t, i) => `
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div class="flex items-start justify-between mb-3">
                        <div class="flex items-center gap-3">
                            <img src="${esc(t.avatar)}" class="w-12 h-12 rounded-full object-cover border-2 border-white shadow" onerror="this.src='https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&q=80'">
                            <div>
                                <input data-t-field="${i}-name" value="${esc(t.name)}" class="font-bold text-sm border border-slate-200 rounded px-2 py-1 w-40 modal-field">
                                <input data-t-field="${i}-role" value="${esc(t.role)}" class="text-xs text-slate-500 border border-slate-200 rounded px-2 py-1 w-40 mt-1 modal-field">
                            </div>
                        </div>
                        <button onclick="appState.testimonials.splice(${i},1);openFullEditor('testimonials')" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-trash"></i></button>
                    </div>
                    <textarea data-t-field="${i}-text" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm h-20 modal-field">${esc(t.text)}</textarea>
                            <div class="mt-2">
                        <label class="text-xs font-bold text-slate-500 mb-1 block">Аватар</label>
                        ${createImageUploader('t-avatar-'+i, 't-avatar-preview-'+i)}
                        <input data-t-field="${i}-avatar" id="t-avatar-${i}" value="${esc(t.avatar)}" class="hidden">
                    </div>
                </div>
            `).join('')}
        </div>`;
}

function renderFAQEditor() {
    return `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">FAQ (${appState.faq.length})</h4>
                <button onclick="appState.faq.push({q:'Нове питання',a:'Відповідь'});openFullEditor('faq')" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${appState.faq.map((q, i) => `
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div class="flex items-start justify-between mb-2">
                        <span class="text-xs font-bold text-slate-400">Питання ${i+1}</span>
                        <button onclick="appState.faq.splice(${i},1);openFullEditor('faq')" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-trash"></i></button>
                    </div>
                    <input data-fq-field="${i}-q" value="${esc(q.q)}" class="w-full border border-slate-200 rounded-lg px-3 py-2 font-bold text-sm mb-2 modal-field" placeholder="Питання">
                    <textarea data-fq-field="${i}-a" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm h-20 modal-field">${esc(q.a)}</textarea>
                </div>
            `).join('')}
        </div>`;
}

function renderTeamEditor() {
    const block = appState.blocks.find(b => b.id === 'teachers');
    if (!block) return '<p>Блок не знайдено</p>';
    return `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">Викладачі (${block.data.items.length})</h4>
                <button onclick="appState.blocks.find(b=>b.id==='teachers').data.items.push({name:"Новий викладач",role:"Посада",desc:"Опис",imgUrl:"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&q=80"});openFullEditor('team')" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${block.data.items.map((t, i) => `
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div class="flex items-start gap-3">
                        <img src="${esc(t.imgUrl)}" class="w-14 h-14 rounded-xl object-cover border border-slate-200" onerror="this.src='https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&q=80'">
                        <div class="flex-1 space-y-2">
                            <div class="grid grid-cols-2 gap-2">
                                <input data-team-field="${i}-name" value="${esc(t.name)}" class="border border-slate-200 rounded px-2 py-1 text-sm font-bold modal-field" placeholder="Ім'я">
                                <input data-team-field="${i}-role" value="${esc(t.role)}" class="border border-slate-200 rounded px-2 py-1 text-sm modal-field" placeholder="Посада">
                            </div>
                            <textarea data-team-field="${i}-desc" class="w-full border border-slate-200 rounded px-2 py-1 text-sm h-16 modal-field">${esc(t.desc)}</textarea>
                                ${createImageUploader('team-img-'+i, 'team-preview-'+i)}
                                <input data-team-field="${i}-imgUrl" id="team-img-${i}" value="${esc(t.imgUrl)}" class="hidden">
                        </div>
                        <button onclick="appState.blocks.find(b=>b.id==='teachers').data.items.splice(${i},1);openFullEditor('team')" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-trash"></i></button>
                    </div>
                </div>
            `).join('')}
        </div>`;
}

function renderGraduatesEditor() {
    const block = appState.blocks.find(b => b.id === 'graduates');
    if (!block) return '<p>Блок не знайдено</p>';
    return `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">Випускники (${block.data.items.length})</h4>
                <button onclick="appState.blocks.find(b=>b.id==='graduates').data.items.push({name:"Ім'я Прізвище",year:"Випуск 2024",profession:"Професія",story:"Історія...",avatar:"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&q=80"});openFullEditor('graduates')" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${block.data.items.map((g, i) => `
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div class="flex items-start gap-3">
                        <img src="${esc(g.avatar)}" class="w-12 h-12 rounded-full object-cover border border-slate-200" onerror="this.src='https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&q=80'">
                        <div class="flex-1 space-y-2">
                            <div class="grid grid-cols-3 gap-2">
                                <input data-grad-field="${i}-name" value="${esc(g.name)}" class="border border-slate-200 rounded px-2 py-1 text-sm font-bold modal-field" placeholder="Ім'я">
                                <input data-grad-field="${i}-year" value="${esc(g.year)}" class="border border-slate-200 rounded px-2 py-1 text-sm modal-field" placeholder="Рік">
                                <input data-grad-field="${i}-profession" value="${esc(g.profession)}" class="border border-slate-200 rounded px-2 py-1 text-sm modal-field" placeholder="Професія">
                            </div>
                            <textarea data-grad-field="${i}-story" class="w-full border border-slate-200 rounded px-2 py-1 text-sm h-16 modal-field">${esc(g.story)}</textarea>
                                <div class="mt-1">
                                <label class="text-xs font-bold text-slate-500 mb-1 block">Аватар</label>
                                ${createImageUploader('grad-avatar-'+i, 'grad-avatar-preview-'+i)}
                                <input data-grad-field="${i}-avatar" id="grad-avatar-${i}" value="${esc(g.avatar)}" class="hidden">
                            </div>
                        </div>
                        <button onclick="appState.blocks.find(b=>b.id==='graduates').data.items.splice(${i},1);openFullEditor('graduates')" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-trash"></i></button>
                    </div>
                </div>
            `).join('')}
        </div>`;
}

function renderStatsEditor() {
    const block = appState.blocks.find(b => b.type === 'stats');
    if (!block) return '<p>Блок не знайдено</p>';
    return `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">Статистика (${block.data.items.length})</h4>
                <button onclick="appState.blocks.find(b=>b.type==='stats').data.items.push({number:0,suffix:"",text:"Показник"});openFullEditor('stats')" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${block.data.items.map((s, i) => `
                <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                    <input data-stat-field="${i}-number" type="number" value="${s.number}" class="w-20 border border-slate-200 rounded px-2 py-1 text-sm font-bold modal-field text-center">
                    <input data-stat-field="${i}-suffix" value="${esc(s.suffix)}" class="w-12 border border-slate-200 rounded px-2 py-1 text-sm modal-field text-center" placeholder="суфікс">
                    <input data-stat-field="${i}-text" value="${esc(s.text)}" class="flex-1 border border-slate-200 rounded px-2 py-1 text-sm modal-field" placeholder="Текст">
                    <button onclick="appState.blocks.find(b=>b.type==='stats').data.items.splice(${i},1);openFullEditor('stats')" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-trash"></i></button>
                </div>
            `).join('')}
        </div>`;
}

function renderListEditor() {
    const block = appState.blocks.find(b => b.type === 'list');
    if (!block) return '<p>Блок не знайдено</p>';
    return `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">Документи (${block.data.items.length})</h4>
                <button onclick="appState.blocks.find(b=>b.type==='list').data.items.push("Новий документ");openFullEditor('list')" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            ${block.data.items.map((item, i) => `
                <div class="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span class="text-slate-400 font-bold text-sm w-8">${i+1}.</span>
                    <input data-list-field="${i}" value="${esc(item)}" class="flex-1 border border-slate-200 rounded px-3 py-1 text-sm modal-field">
                    <button onclick="appState.blocks.find(b=>b.type==='list').data.items.splice(${i},1);openFullEditor('list')" class="text-red-400 hover:text-red-600 p-1"><i class="ph-bold ph-trash"></i></button>
                </div>
            `).join('')}
        </div>`;
}

function renderGalleryEditor() {
    const block = appState.blocks.find(b => b.type === 'gallery');
    if (!block) return '<p>Блок не знайдено</p>';
    return `
        <div class="space-y-4">
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-bold text-slate-800">Галерея (${block.data.items.length})</h4>
                <button onclick="appState.blocks.find(b=>b.type==='gallery').data.items.push({url:'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&h=400&fit=crop',alt:'Фото',category:'process'});openFullEditor('gallery')" class="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"><i class="ph-bold ph-plus"></i> Додати</button>
            </div>
            <div class="grid grid-cols-2 gap-3">
                ${block.data.items.map((g, i) => `
                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <img src="${esc(g.url)}" class="w-full h-32 object-cover rounded-lg mb-2" onerror="this.src='https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&h=400&fit=crop'">
                        ${createImageUploader('gal-img-'+i, 'gal-preview-'+i)}
                        <input data-gal-field="${i}-url" id="gal-img-${i}" value="${esc(g.url)}" class="hidden">
                        <input data-gal-field="${i}-alt" value="${esc(g.alt||'')}" class="w-full border border-slate-200 rounded px-2 py-1 text-xs modal-field mb-1 mt-1" placeholder="Підпис">
                        <select data-gal-field="${i}-category" class="w-full border border-slate-200 rounded px-2 py-1 text-xs modal-field">
                            <option value="building" ${g.category==='building'?'selected':''}>Будівля</option>
                            <option value="workshop" ${g.category==='workshop'?'selected':''}>Майстерня</option>
                            <option value="process" ${g.category==='process'?'selected':''}>Навчання</option>
                            <option value="auto" ${g.category==='auto'?'selected':''}>Авто</option>
                            <option value="event" ${g.category==='event'?'selected':''}>Захід</option>
                        </select>
                        <button onclick="appState.blocks.find(b=>b.type==='gallery').data.items.splice(${i},1);openFullEditor('gallery')" class="text-red-400 hover:text-red-600 text-xs mt-1"><i class="ph-bold ph-trash"></i> Видалити</button>
                    </div>
                `).join('')}
            </div>
        </div>`;
}

function saveFullEditor(type) {
    switch(type) {
        case 'testimonials':
            document.querySelectorAll('[data-t-field]').forEach(el => {
                const [i, key] = el.dataset.tField.split('-');
                if (appState.testimonials[i]) appState.testimonials[i][key] = el.value;
            });
            break;
        case 'faq':
            document.querySelectorAll('[data-fq-field]').forEach(el => {
                const [i, key] = el.dataset.fqField.split('-');
                if (appState.faq[i]) appState.faq[i][key] = el.value;
            });
            break;
        case 'team':
            document.querySelectorAll('[data-team-field]').forEach(el => {
                const [i, key] = el.dataset.teamField.split('-');
                const block = appState.blocks.find(b => b.id === 'teachers');
                if (block && block.data.items[i]) block.data.items[i][key] = el.value;
            });
            break;
        case 'graduates':
            document.querySelectorAll('[data-grad-field]').forEach(el => {
                const [i, key] = el.dataset.gradField.split('-');
                const block = appState.blocks.find(b => b.id === 'graduates');
                if (block && block.data.items[i]) block.data.items[i][key] = el.value;
            });
            break;
        case 'stats':
            document.querySelectorAll('[data-stat-field]').forEach(el => {
                const [i, key] = el.dataset.statField.split('-');
                const block = appState.blocks.find(b => b.type === 'stats');
                if (block && block.data.items[i]) {
                    block.data.items[i][key] = key === 'number' ? parseInt(el.value) || 0 : el.value;
                }
            });
            break;
        case 'list':
            document.querySelectorAll('[data-list-field]').forEach(el => {
                const i = parseInt(el.dataset.listField);
                const block = appState.blocks.find(b => b.type === 'list');
                if (block && block.data.items[i] !== undefined) block.data.items[i] = el.value;
            });
            break;
        case 'gallery':
            document.querySelectorAll('[data-gal-field]').forEach(el => {
                const [i, key] = el.dataset.galField.split('-');
                const block = appState.blocks.find(b => b.type === 'gallery');
                if (block && block.data.items[i]) block.data.items[i][key] = el.value;
            });
            break;
    }
    
    document.getElementById('full-editor-modal').remove();
    logActivity(`Оновлено: ${type}`, '#22c55e');
    showToast('Зміни збережено', 'success');
    triggerAutoSave();
    renderApp();
}

// === COLOR PRESETS ===
const colorPresets = {
    ocean: { primary: '#0ea5e9', secondary: '#06b6d4', accent: '#0891b2', bg: '#f0f9ff' },
    sunset: { primary: '#f97316', secondary: '#ef4444', accent: '#ec4899', bg: '#fff7ed' },
    forest: { primary: '#22c55e', secondary: '#16a34a', accent: '#15803d', bg: '#f0fdf4' },
    violet: { primary: '#8b5cf6', secondary: '#a855f7', accent: '#d946ef', bg: '#faf5ff' },
    coral: { primary: '#f43f5e', secondary: '#fb7185', accent: '#fda4af', bg: '#fdf2f8' },
    midnight: { primary: '#6366f1', secondary: '#334155', accent: '#1e293b', bg: '#f8fafc' },
    gold: { primary: '#eab308', secondary: '#f59e0b', accent: '#d97706', bg: '#fefce8' },
    default: { primary: '#2563eb', secondary: '#6366f1', accent: '#8b5cf6', bg: '#f8fafc' }
};

window.applyPreset = function(name) {
    const p = colorPresets[name];
    if (!p) return;
    appState.colors = { ...p, text: '#1e293b' };
    applyColors();
    renderApp();
};

window.applyBgGradient = function(gradient) {
    document.body.style.background = gradient;
    appState.colors.bgGradient = gradient;
};

window.applyElementGradient = function(type, value) {
    if (type === 'btn') {
        document.documentElement.style.setProperty('--btn-gradient', value);
        appState.colors.btnGradient = value;
    } else if (type === 'heading') {
        document.documentElement.style.setProperty('--heading-gradient', value);
        appState.colors.headingGradient = value;
    } else if (type === 'card') {
        document.documentElement.style.setProperty('--card-shadow', value);
        appState.colors.cardShadow = value;
    }
};

// === TOAST NOTIFICATIONS ===
window.showToast = function(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success: 'ph-bold ph-check-circle', error: 'ph-bold ph-x-circle', info: 'ph-bold ph-info' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="${icons[type] || icons.info}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('toast-exit'); setTimeout(() => toast.remove(), 300); }, duration);
};

// === UNDO/REDO ===
let undoStack = [];
let redoStack = [];
function saveState() {
    undoStack.push(JSON.stringify(appState.blocks));
    if (undoStack.length > 30) undoStack.shift();
    redoStack = [];
}
window.undoAction = function() {
    if (undoStack.length === 0) return showToast('Нічого відміняти', 'info');
    redoStack.push(JSON.stringify(appState.blocks));
    appState.blocks = JSON.parse(undoStack.pop());
    renderApp();
    showToast('Дію відмінено', 'info');
};
window.redoAction = function() {
    if (redoStack.length === 0) return showToast('Нічого повторювати', 'info');
    undoStack.push(JSON.stringify(appState.blocks));
    appState.blocks = JSON.parse(redoStack.pop());
    renderApp();
    showToast('Дію повторено', 'info');
};

// === TESTIMONIALS CAROUSEL ===
window.testimonialIndex = 0;
window.moveTestimonial = function(dir) {
    const items = appState.testimonials || [];
    testimonialIndex = (testimonialIndex + dir + items.length) % items.length;
    const track = document.getElementById('testimonial-track');
    if (track) track.style.transform = `translateX(-${testimonialIndex * 100}%)`;
    document.querySelectorAll('.testimonial-dot').forEach((d, i) => d.classList.toggle('active', i === testimonialIndex));
};

// === COUNTDOWN ===
function initCountdown() {
    const target = document.getElementById('countdown-timer');
    if (!target) return;
    const block = appState.blocks.find(b => b.type === 'countdown');
    const targetDateStr = block?.data?.targetDate || '2025-09-01';
    const now = new Date();
    let targetDate = new Date(targetDateStr);
    if (now > targetDate) targetDate = new Date(now.getFullYear() + 1, 8, 1);
    function update() {
        const diff = targetDate - new Date();
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        target.innerHTML = `
            <div class="countdown-box"><div class="countdown-num">${d}</div><div class="countdown-label">Днів</div></div>
            <div class="countdown-box"><div class="countdown-num">${String(h).padStart(2,'0')}</div><div class="countdown-label">Годин</div></div>
            <div class="countdown-box"><div class="countdown-num">${String(m).padStart(2,'0')}</div><div class="countdown-label">Хвилин</div></div>
            <div class="countdown-box"><div class="countdown-num">${String(s).padStart(2,'0')}</div><div class="countdown-label">Секунд</div></div>`;
    }
    update();
    setInterval(update, 1000);
}

// === BLOCK TEMPLATES ===
window.addBlockFromTemplate = function(type) {
    saveState();
    const templates = {
        article: { id: 'article-'+Date.now(), type: 'article', title: 'Нова стаття', visible: true, data: { heading: 'Заголовок статті', content: 'Текст статті...', imgUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&h=500&fit=crop' } },
        team: { id: 'team-'+Date.now(), type: 'team', title: 'Нова команда', visible: true, data: { heading: 'Заголовок', items: [{ name: "Ім'я", role: 'Посада', desc: 'Опис', imgUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&h=128&fit=crop' }] } },
        grid: { id: 'grid-'+Date.now(), type: 'grid', title: 'Нова сітка', visible: true, data: { heading: 'Заголовок', items: [{ title: 'Елемент', desc: 'Опис', icon: 'ph-star', color: 'blue' }] } },
        list: { id: 'list-'+Date.now(), type: 'list', title: 'Новий список', visible: true, data: { heading: 'Заголовок', items: ['Пункт 1', 'Пункт 2'] } },
        graduates: { id: 'grad-'+Date.now(), type: 'graduates', title: 'Нові випускники', visible: true, data: { heading: 'Випускники', subheading: 'Наші гордості', items: [{ name: "Ім'я", year: '2024', profession: 'Професія', story: 'Історія...', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&h=128&fit=crop' }] } },
        faq: { id: 'faq-'+Date.now(), type: 'faq', title: 'FAQ', visible: true, data: { heading: 'Часті запитання' } },
        gallery: { id: 'gal-'+Date.now(), type: 'gallery', title: 'Галерея', visible: true, data: { heading: 'Галерея', items: [{ url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&h=400&fit=crop', alt: 'Фото', category: 'process' }] } },
        contact: { id: 'contact-'+Date.now(), type: 'contact', title: 'Контакти', visible: true, data: { heading: "Зв'яжіться з нами" } }
    };
    if (templates[type]) {
        appState.blocks.push(templates[type]);
        renderApp();
        showToast('Блок додано!', 'success');
    }
};

// === ADMIN SEARCH ===
window.adminSearchBlocks = function(query) {
    const q = query.toLowerCase();
    document.querySelectorAll('#admin-blocks-container > div').forEach(el => {
        const text = el.textContent.toLowerCase();
        el.style.display = text.includes(q) ? '' : 'none';
    });
};

// === ACTIVITY LOG ===
let activityLog = [];
function logActivity(text, color = '#2563eb') {
    const now = new Date();
    const time = now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    activityLog.unshift({ text, color, time });
    if (activityLog.length > 50) activityLog.pop();
}
logActivity('Сайт завантажено', '#22c55e');

// === AUTO-SAVE ===
function startAutoSave() {
    clearInterval(window._autoSaveTimer);
    if (appState.view !== 'admin' || !passwordVerified || !auth.currentUser) return;
    window._autoSaveTimer = setInterval(triggerAutoSave, 30000);
}

// === MEDIA LIBRARY ===
window.addMediaUrl = function() {
    const url = prompt('Введіть URL зображення:');
    if (url) { showToast('URL додано', 'success'); renderApp(); }
};

// === FIREBASE AUTHENTICATION (Email/Password) ===
let passwordVerified = false;
auth.onAuthStateChanged((user) => {
    passwordVerified = Boolean(user);
    if (!user && appState.view === 'admin') {
        appState.view = 'public';
        clearInterval(window._autoSaveTimer);
        renderApp();
    }
});
window.showPasswordModal = function() {
    if (passwordVerified || auth.currentUser) {
        passwordVerified = true;
        appState.view = 'admin';
        renderApp();
        return;
    }
    document.getElementById('password-overlay')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'password-overlay';
    overlay.className = 'password-overlay';
    overlay.innerHTML = `
        <div class="password-box relative">
            <button type="button" onclick="document.getElementById('password-overlay')?.remove()" class="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100" aria-label="Закрити"><i class="ph-bold ph-x text-lg"></i></button>
            <div class="w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden shadow-xl border-2 border-gold-500/70 bg-white">
                <img src="logo.png" alt="Делятинський МРЦ" class="w-full h-full object-contain" onerror="this.parentElement.innerHTML='<div class=\'w-full h-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-black rounded-2xl shadow-xl\'><i class=\'ph-bold ph-lock\'></i></div>'">
            </div>
            <h2 class="text-xl font-bold text-slate-900 mb-1">Вхід адміністратора</h2>
            <p class="text-slate-500 text-sm mb-5">Авторизація через Firebase Authentication</p>
            <input id="admin-email-input" type="email" autocomplete="username" class="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm mb-3 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Email адміністратора" onkeydown="if(event.key==='Enter')document.getElementById('admin-password-input')?.focus()">
            <input id="admin-password-input" type="password" autocomplete="current-password" class="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm mb-4 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Пароль" onkeydown="if(event.key==='Enter')verifyPassword()">
            <button id="admin-login-btn" onclick="verifyPassword()" class="w-full bg-primary-600 text-white py-3 rounded-xl font-bold hover:bg-primary-700 transition-colors">Увійти</button>
            <p id="password-error" class="text-red-500 text-sm mt-3 hidden"></p>
        </div>`;
    document.body.appendChild(overlay);
    setTimeout(() => document.getElementById('admin-email-input')?.focus(), 100);
};
window.verifyPassword = async function() {
    const emailEl = document.getElementById('admin-email-input');
    const passEl = document.getElementById('admin-password-input');
    const errEl = document.getElementById('password-error');
    const btnEl = document.getElementById('admin-login-btn');
    const email = (emailEl?.value || '').trim();
    const password = passEl?.value || '';
    if (!email || !password) {
        if (errEl) { errEl.textContent = 'Введіть email та пароль'; errEl.classList.remove('hidden'); }
        return;
    }
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = 'Вхід...'; }
    if (errEl) errEl.classList.add('hidden');
    try {
        await auth.signInWithEmailAndPassword(email, password);
        passwordVerified = true;
        document.getElementById('password-overlay')?.remove();
        appState.view = 'admin';
        renderApp();
        showToast('Доступ надано!', 'success');
    } catch (e) {
        const msgMap = {
            'auth/invalid-email': 'Некоректний формат email.',
            'auth/invalid-credential': 'Невірний email або пароль.',
            'auth/user-not-found': 'Користувача не знайдено.',
            'auth/wrong-password': 'Невірний пароль.',
            'auth/too-many-requests': 'Забагато спроб. Спробуйте пізніше.',
            'auth/operation-not-allowed': 'Вхід через Email/Password ще не активовано в Firebase Console.'
        };
        if (errEl) {
            errEl.textContent = msgMap[e.code] || ('Помилка входу: ' + (e.message || e.code));
            errEl.classList.remove('hidden');
        }
        if (passEl) { passEl.value = ''; passEl.focus(); }
    } finally {
        if (btnEl) { btnEl.disabled = false; btnEl.textContent = 'Увійти'; }
    }
};
window.adminSignOut = async function() {
    clearInterval(window._autoSaveTimer);
    try { await auth.signOut(); } catch (e) {}
    passwordVerified = false;
    appState.view = 'public';
    appState.page = 'home';
    window.location.hash = '';
    window.scrollTo(0, 0);
    renderApp();
    showToast('Ви вийшли з адмінки', 'info');
};

function handleClicks(e) {
    const btn = e.target.closest('button[data-action]');
    const tabBtn = e.target.closest('button[data-admin-tab]');
    
    if (e.target.tagName === 'A' && e.target.closest('#mobile-menu')) {
        document.getElementById('mobile-menu').classList.add('hidden');
    }

    // Admin Tabs
    if (tabBtn) {
        document.querySelectorAll('.admin-tab').forEach(t => { t.classList.remove('active', 'bg-slate-900', 'text-white'); t.classList.add('bg-white', 'text-slate-600', 'border', 'border-slate-200'); });
        tabBtn.classList.add('active', 'bg-slate-900', 'text-white');
        tabBtn.classList.remove('bg-white', 'text-slate-600', 'border', 'border-slate-200');
        document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.add('hidden'));
        document.getElementById('tab-' + tabBtn.dataset.adminTab).classList.remove('hidden');
        if (tabBtn.dataset.adminTab === 'media' && typeof renderMediaManager === 'function') renderMediaManager();
        return;
    }

    if (!btn) return;

    const action = btn.dataset.action;
    const index = parseInt(btn.dataset.index);

    if (action === 'open-admin') {
        if (!passwordVerified) { showPasswordModal(); return; }
        appState.view = 'admin';
        renderApp();
    } else if (action === 'close-admin') {
        appState.view = 'public';
        appState.page = 'home';
        window.location.hash = '';
        window.scrollTo(0, 0);
        renderApp();
    } else if (action === 'move-up' && index > 0) {
        saveState();
        [appState.blocks[index - 1], appState.blocks[index]] = [appState.blocks[index], appState.blocks[index - 1]];
        renderApp();
    } else if (action === 'move-down' && index < appState.blocks.length - 1) {
        saveState();
        [appState.blocks[index + 1], appState.blocks[index]] = [appState.blocks[index], appState.blocks[index + 1]];
        renderApp();
    } else if (action === 'save-settings') {
        appState.settings.address = document.getElementById('set-address').value;
        appState.settings.email = document.getElementById('set-email').value;
        appState.settings.phone1 = document.getElementById('set-phone1').value;
        appState.settings.phone2 = document.getElementById('set-phone2').value;
        appState.settings.schedule = document.getElementById('set-schedule').value;
        logActivity('Налаштування збережено', '#22c55e');
        showToast('Налаштування збережено!', 'success');
    } else if (action === 'save-colors') {
        appState.colors.primary = document.getElementById('color-primary').value;
        appState.colors.secondary = document.getElementById('color-secondary').value;
        appState.colors.accent = document.getElementById('color-accent').value;
        appState.colors.bg = document.getElementById('color-bg').value;
        applyColors();
        alert('Кольори збережено!');
    } else if (action === 'reset-colors') {
        appState.colors = { primary: '#2563eb', secondary: '#6366f1', accent: '#8b5cf6', bg: '#f8fafc', text: '#1e293b' };
        applyColors();
        renderApp();
    } else if (action === 'edit-block') {
        const block = appState.blocks[index];
        openBlockEditor(index);
    } else if (action === 'add-news') {
        const modal = `<div id="news-modal" class="fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4" onclick="if(event.target===this)this.remove()">
            <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
                <h3 class="text-xl font-bold text-slate-900 mb-4">Нова новина</h3>
                <div class="space-y-4">
                    <div><label class="block text-sm font-bold text-slate-600 mb-1">Заголовок</label><input id="news-title" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-medium"></div>
                    <div><label class="block text-sm font-bold text-slate-600 mb-1">Короткий опис</label><input id="news-excerpt" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-medium"></div>
                    <div><label class="block text-sm font-bold text-slate-600 mb-1">Повний текст</label><textarea id="news-content" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-medium h-32"></textarea></div>
                    <div>
                        <label class="block text-sm font-bold text-slate-600 mb-1">Зображення новини</label>
                        <div class="flex gap-2 items-center mb-2">
                            <label class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold cursor-pointer shrink-0">
                                <i class="ph-bold ph-upload-simple"></i> <span>З ПК</span>
                                <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/*" class="hidden" onchange="uploadFieldImage(this, 'news-img', 'news-img-preview')">
                            </label>
                            <input id="news-img" class="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium" placeholder="images/... або https://..." oninput="var p=document.getElementById('news-img-preview');if(p){p.src=resolveImgSrc(this.value);p.style.display='block'}">
                        </div>
                        <img id="news-img-preview" class="w-full h-32 object-cover rounded-lg border border-slate-200 hidden" onerror="this.style.display='none'">
                    </div>
                </div>
                <div class="flex gap-3 mt-6">
                    <button onclick="saveNewNews()" class="bg-primary-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-primary-700 transition-colors">Опублікувати</button>
                    <button onclick="this.closest('#news-modal').remove()" class="bg-slate-200 text-slate-700 px-5 py-2.5 rounded-lg font-bold hover:bg-slate-300 transition-colors">Скасувати</button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modal);
    } else if (action === 'edit-news') {
        const item = appState.siteNews[index];
        const modal = `<div id="news-modal" class="fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center p-4" onclick="if(event.target===this)this.remove()">
            <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
                <h3 class="text-xl font-bold text-slate-900 mb-4">Редагувати новину</h3>
                <div class="space-y-4">
                    <div><label class="block text-sm font-bold text-slate-600 mb-1">Заголовок</label><input id="news-title" value="${item.title.replace(/"/g, '&quot;')}" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-medium"></div>
                    <div><label class="block text-sm font-bold text-slate-600 mb-1">Короткий опис</label><input id="news-excerpt" value="${item.excerpt.replace(/"/g, '&quot;')}" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-medium"></div>
                    <div><label class="block text-sm font-bold text-slate-600 mb-1">Повний текст</label><textarea id="news-content" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-medium h-32">${item.content}</textarea></div>
                    <div>
                        <label class="block text-sm font-bold text-slate-600 mb-1">Зображення новини</label>
                        <div class="flex gap-2 items-center mb-2">
                            <label class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold cursor-pointer shrink-0">
                                <i class="ph-bold ph-upload-simple"></i> <span>З ПК</span>
                                <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/*" class="hidden" onchange="uploadFieldImage(this, 'news-img', 'news-img-preview')">
                            </label>
                            <input id="news-img" value="${escapeAttr(item.imgUrl)}" class="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium" placeholder="images/... або https://..." oninput="var p=document.getElementById('news-img-preview');if(p){p.src=resolveImgSrc(this.value);p.style.display='block'}">
                        </div>
                        <img id="news-img-preview" ${imgSrcAttrs(item.imgUrl)} class="w-full h-32 object-cover rounded-lg border border-slate-200" onerror="this.style.display='none'">
                    </div>
                </div>
                <div class="flex gap-3 mt-6">
                    <button onclick="saveEditNews(${index})" class="bg-primary-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-primary-700 transition-colors">Зберегти</button>
                    <button onclick="this.closest('#news-modal').remove()" class="bg-slate-200 text-slate-700 px-5 py-2.5 rounded-lg font-bold hover:bg-slate-300 transition-colors">Скасувати</button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modal);
        hydrateFbMedia(document.getElementById('news-modal'));
    } else if (action === 'delete-news') {
        if (confirm('Видалити цю новину?')) {
            appState.siteNews.splice(index, 1);
            renderApp();
        }
    }
}

// Допоміжні функції для модалок
window.saveBlockEdit = function(index) {
    const block = appState.blocks[index];
    const d = block.data;
    
    // Загальне
    const titleEl = document.getElementById('edit-title');
    if (titleEl) block.title = titleEl.value;
    ['heading', 'content', 'subheadline', 'btnText', 'imgUrl', 'excerpt'].forEach(key => {
        const el = document.getElementById('edit-' + key);
        if (el && d[key] !== undefined) d[key] = el.value;
    });

    // Збереження items (редактор з data-атрибутами)
    if (d.items && Array.isArray(d.items)) {
        document.querySelectorAll('.item-field').forEach(el => {
            const idx = parseInt(el.dataset.idx);
            const key = el.dataset.key;
            if (!isNaN(idx) && key && d.items[idx] !== undefined) {
                d.items[idx][key] = el.tagName === 'SELECT' ? el.value : (key === 'number' ? parseInt(el.value) || 0 : el.value);
            }
        });
        document.querySelectorAll('.item-field-list').forEach(el => {
            const idx = parseInt(el.dataset.idx);
            if (!isNaN(idx) && d.items[idx] !== undefined) {
                d.items[idx] = el.value;
            }
        });
    }

    // Благодійники зберігання
    if (block.type === 'benefactors') {
        document.querySelectorAll('[data-benefactor-idx]').forEach(el => {
            const idx = parseInt(el.dataset.benefactorIdx);
            const key = el.dataset.benefactorKey;
            if (Array.isArray(block.data.items) && block.data.items[idx] && key) {
                block.data.items[idx][key] = el.value;
            }
        });
    }

    // FAQ зберігання
    if (block.type === 'faq') {
        document.querySelectorAll('[data-faq-idx]').forEach(el => {
            const idx = parseInt(el.dataset.faqIdx);
            const key = el.dataset.faqKey;
            if (!isNaN(idx) && key && appState.faq[idx] !== undefined) {
                appState.faq[idx][key] = el.value;
            }
        });
    }

    // Testimonials зберігання
    if (block.type === 'testimonials') {
        document.querySelectorAll('.testimonial-field').forEach(el => {
            const idx = parseInt(el.dataset.testimonialIdx);
            const key = el.dataset.testimonialKey;
            if (!isNaN(idx) && key && appState.testimonials && appState.testimonials[idx] !== undefined) {
                appState.testimonials[idx][key] = el.value;
            }
        });
    }

    document.getElementById('edit-modal').remove();
    logActivity(`Збережено блок: ${block.title}`, '#22c55e');
    showToast('Зміни збережено', 'success');
    triggerAutoSave();
    renderApp();
};

window.duplicateBlock = function(index) {
    saveState();
    const clone = JSON.parse(JSON.stringify(appState.blocks[index]));
    clone.id = clone.id + '-copy-' + Date.now();
    clone.title = clone.title + ' (копія)';
    appState.blocks.splice(index + 1, 0, clone);
    logActivity(`Скопійовано блок: ${clone.title}`, '#6366f1');
    renderApp();
    showToast('Блок скопійовано', 'success');
};

window.deleteBlock = function(index) {
    if (confirm('Видалити блок "' + appState.blocks[index].title + '"?')) {
        saveState();
        const name = appState.blocks[index].title;
        appState.blocks.splice(index, 1);
        logActivity(`Видалено блок: ${name}`, '#ef4444');
        renderApp();
        showToast('Блок видалено', 'info');
    }
};

window.addNewItem = function(blockIndex, type) {
    const block = appState.blocks[blockIndex];
    if (type === 'team') {
        block.data.items.push({ name: 'Новий працівник', role: 'Посада', desc: 'Опис', imgUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80' });
    } else if (type === 'grid') {
        block.data.items.push({ title: 'Нова професія', desc: 'Опис професії', icon: 'ph-star', color: 'blue' });
    } else if (type === 'stats') {
        block.data.items.push({ number: 0, suffix: '', text: 'Показник' });
    } else if (type === 'graduates') {
        block.data.items.push({ name: "Ім'я Прізвище", year: "Випуск 2024", profession: "Професія", story: "Історія успіху...", avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80' });
    }
    renderApp();
};

window.saveNewNews = function() {
    const title = document.getElementById('news-title').value;
    const excerpt = document.getElementById('news-excerpt').value;
    const content = document.getElementById('news-content').value;
    const imgUrl = document.getElementById('news-img').value || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
    if (!title) return alert('Введіть заголовок!');
    appState.siteNews.unshift({
        id: 'sn' + Date.now(),
        title, excerpt, content, imgUrl,
        date: new Date().toISOString().split('T')[0]
    });
    document.getElementById('news-modal').remove();
    renderApp();
};

window.saveEditNews = function(index) {
    appState.siteNews[index].title = document.getElementById('news-title').value;
    appState.siteNews[index].excerpt = document.getElementById('news-excerpt').value;
    appState.siteNews[index].content = document.getElementById('news-content').value;
    appState.siteNews[index].imgUrl = document.getElementById('news-img').value;
    document.getElementById('news-modal').remove();
    renderApp();
};

// === FIREBASE SAVE/LOAD ===
const SITE_ID = 'mnvk-main';

window.saveToFirebase = async function() {
    if (!passwordVerified || !auth.currentUser) {
        showToast('Потрібен вхід адміністратора', 'error');
        return;
    }
    try {
        const data = {
            blocks: appState.blocks,
            settings: appState.settings,
            siteNews: appState.siteNews,
            faq: appState.faq,
            testimonials: appState.testimonials,
            colors: appState.colors,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        await db.collection('sites').doc(SITE_ID).set(data);
        showToast('Збережено в хмару', 'success');
        logActivity('Збережено в Firebase', '#22c55e');
    } catch(e) {
        console.error('Firebase save error:', e);
        showToast('Помилка збереження', 'error');
    }
};

window.loadFromFirebase = async function() {
    try {
        const doc = await db.collection('sites').doc(SITE_ID).get();
        if (doc.exists) {
            const data = doc.data();
            if (data.blocks) appState.blocks = data.blocks;
            if (data.settings) appState.settings = data.settings;
            if (data.siteNews) appState.siteNews = data.siteNews;
            if (data.faq) appState.faq = data.faq;
            if (data.testimonials) appState.testimonials = data.testimonials;
            if (data.colors) appState.colors = data.colors;
            showToast('Завантажено з хмари', 'success');
            renderApp();
            return true;
        }
        return false;
    } catch(e) {
        console.error('Firebase load error:', e);
        showToast('Помилка завантаження', 'error');
        return false;
    }
};

// Оновлений auto-save
function triggerAutoSave() {
    if (appState.view !== 'admin' || !passwordVerified || !auth.currentUser) return;
    const dot = document.querySelector('.autosave-dot');
    if (dot) { dot.classList.add('saving'); setTimeout(() => dot.classList.remove('saving'), 1000); }
    // Зберігаємо в localStorage як резерв
    try { localStorage.setItem('mnvk-autosave', JSON.stringify({ ...appState, stateVersion: 'mrc-2026-12-v3' })); } catch(e) {}
    // Зберігаємо в Firebase (з затримкою для економії)
    clearTimeout(window._firebaseSaveTimer);
    window._firebaseSaveTimer = setTimeout(() => saveToFirebase(), 3000);
}
function applyColors() {
    const c = appState.colors;
    document.documentElement.style.setProperty('--primary', c.primary);
    if (c.bgGradient) document.body.style.background = c.bgGradient;
    if (c.btnGradient) document.documentElement.style.setProperty('--btn-gradient', c.btnGradient);
    if (c.headingGradient) document.documentElement.style.setProperty('--heading-gradient', c.headingGradient);
    if (c.cardShadow) document.documentElement.style.setProperty('--card-shadow', c.cardShadow);
    tailwind.config = {
        theme: {
            extend: {
                fontFamily: { sans: ['Inter', 'sans-serif'], display: ['Playfair Display', 'serif'] },
                colors: {
                    primary: {
                        50: c.primary + '0d', 100: c.primary + '1a', 200: c.primary + '33', 400: c.primary + 'cc',
                        500: c.primary, 600: c.primary, 700: c.primary, 900: c.primary
                    },
                    gold: {
                        50: '#fcf8ec', 100: '#f7ecc8', 400: '#e2c46c',
                        500: '#d9b34d', 600: '#b89231', 700: '#8f6f20'
                    }
                },
                boxShadow: {
                    'soft': c.cardShadow || '0 4px 20px rgba(0, 0, 0, 0.05)',
                    'hover': '0 10px 40px rgba(0, 0, 0, 0.08)',
                    'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
                }
            }
        }
    };
}

function handleChanges(e) {
    const input = e.target.closest('input[data-action]');
    if (!input) return;

    const action = input.dataset.action;
    const index = parseInt(input.dataset.index);

    if (action === 'toggle-vis') {
        appState.blocks[index].visible = input.checked;
        renderApp();
    }
}

// Запуск додатку при завантаженні сторінки
// === QUIZ SYSTEM (вимкнено; quiz-data.js збережено в репо як резерв) ===
// Запуск додатку при завантаженні сторінки
document.addEventListener('DOMContentLoaded', async function() {
    // Спочатку завантажуємо з Firebase
    const loaded = await loadFromFirebase();
    if (!loaded) {
        // Якщо Firebase пустий — завантажуємо з localStorage
        try {
            const saved = localStorage.getItem('mnvk-autosave');
            if (saved) {
                const data = JSON.parse(saved);
                if (data.stateVersion === 'mrc-2026-12-v3') {
                    Object.assign(appState, data);
                } else {
                    localStorage.removeItem('mnvk-autosave');
                }
            }
        } catch(e) {}
    }
    renderApp();
});

