/* «الضغطة الذهبية» — طبقة تفاعل مشتركة للمتجر وتطبيقات Learning is Fun (2026-12-21). الشرح في golden-press.css.
   يعمل بلا إعداد: يكفي <script src=".../golden-press.js" defer> (يجلب golden-press.css من المجلد نفسه إن لم يُربط).
   سمات اختيارية على وسم السكربت:
     data-skip="محدِّدات"  عناصر لها تفاعلها الخاص فلا تُمسّ (تأخذ data-gp="off").
   ما يفعله:
   - العنصر يُجهَّز عند أول مرور أو ضغط أو تركيز فقط (لا مسح للصفحة): زر، رابط بشكل زر، خيار، تبويب،
     ملخّص <summary>، أو أي صندوق مؤشره يد (cursor: pointer) كخيارات الوحدات.
   - لا يُجهَّز عنصر له تحويل transform وهو ساكن (مكانه أو حركته من تصميمه)، ولا ما بداخل svg أو video،
     ولا رابط نصي داخل فقرة، ولا صندوق مؤشر يد أكبر من ٨٠٪ من الشاشة (الأزرار الحقيقية بأي عرض).
   - الميلان والضوء يتبعان الفأرة؛ الموجة عند الضغط بأي مؤشر؛ لا ميلان ولا موجة مع تقليل الحركة.
   - النوافذ (dialog، role=dialog، aria-modal) تظهر بارتفاع لطيف.
   - الإطارات من الأصل نفسه (وحدات التطبيقات في srcdoc) تأخذ الطبقة نفسها. */
(() => {
    'use strict';
    const W = window, D = document;
    if (W.__goldenPress) return;
    W.__goldenPress = 1;

    const me = D.currentScript;
    const JS_URL = me ? me.src : '';
    const CSS_URL = JS_URL ? JS_URL.replace(/\.js(\?|#|$)/, '.css$1') : '';
    const SKIP = (me && me.dataset.skip) || '';
    const RM = W.matchMedia('(prefers-reduced-motion: reduce)');
    let cur = null;                      /* العنصر تحت المؤشر */
    const FINE = W.matchMedia('(hover: hover) and (pointer: fine)');

    const SEL = 'button, summary, a[href], [role="button"], [role="tab"], [role="option"], [role="radio"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="menuitemradio"], .pill, label:has(> input[type="radio"]), label:has(> input[type="checkbox"])';
    const DIALOG = 'dialog, [role="dialog"], [role="alertdialog"], [aria-modal="true"]';

    function ensureCss(doc) {
        if (!CSS_URL || doc.querySelector('link[data-gp], link[href*="golden-press.css"]')) return;
        const l = doc.createElement('link');
        l.rel = 'stylesheet'; l.href = CSS_URL; l.dataset.gp = '1';
        (doc.head || doc.documentElement).appendChild(l);
    }
    ensureCss(D);
    D.documentElement.classList.add('gp-on');

    function markSkip() {
        if (!SKIP) return;
        try { D.querySelectorAll(SKIP).forEach(e => { if (!e.hasAttribute('data-gp')) e.setAttribute('data-gp', 'off'); }); } catch (e) { /* محدِّد غير صالح */ }
    }

    /* ── اختيار العنصر ── */
    const off = el => !!el.closest('[data-gp="off"], svg, video, audio, iframe, select, textarea, input:not([type="radio"]):not([type="checkbox"])');
    const boxy = cs => {
        const bg = cs.backgroundColor, bw = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        return (bg && !/rgba\(.*,\s*0\)$|transparent/.test(bg)) || cs.backgroundImage !== 'none' || (bw > 0 && cs.borderTopStyle !== 'none') || parseFloat(cs.borderTopLeftRadius) >= 6 || cs.boxShadow !== 'none';
    };
    function pointerRoot(t) {
        /* أعلى عنصر في سلسلة «مؤشر اليد» (الخاصية تُورَث، فأوّلها من فوق هو العنصر القابل للنقر) */
        let el = null;
        for (let n = t; n && n.nodeType === 1 && n !== D.body && n !== D.documentElement; n = n.parentElement) {
            if (getComputedStyle(n).cursor === 'pointer') el = n; else if (el) break;
        }
        return el;
    }
    function candidate(t) {
        if (!t || t.nodeType !== 1) t = t && t.parentElement;
        if (!t || !t.closest) return null;
        let el = t.closest(SEL), sem = !!el;
        if (!el) el = pointerRoot(t);
        if (!el || off(el)) return null;
        if (el.__gp === false) return null;
        if (el.__gp) return el;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        let ok = r.width >= 16 && r.height >= 16 && cs.display !== 'inline' && cs.display !== 'contents'
            && smallTf(cs.transform) && cs.visibility !== 'hidden'
            && (sem || (r.width < innerWidth * 0.8 + 1 && r.height < innerHeight * 0.8));
        /* الروابط وصناديق مؤشر اليد: فقط ما يبدو زرًّا أو بطاقة، لا رابط نصي */
        if (ok && !el.matches('button, summary, [role], .pill, label') && !boxy(cs)) ok = false;
        if (el.matches('summary') && cs.display === 'list-item' && !boxy(cs)) ok = !!el.closest('details');
        /* مؤشر صغير شفاف بلا نص (نقاط شريط العرض): رسمه في ::before، فرفعه يصنع كبسولة ثقيلة حوله */
        if (ok && Math.max(r.width, r.height) <= 48 && (!(el.innerText || '').trim() || parseFloat(cs.fontSize) < 1) && !el.querySelector('img, svg')
            && /rgba\(.*,\s*0\)$|transparent/.test(cs.backgroundColor) && cs.backgroundImage === 'none'
            && !(parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none')) ok = false;
        el.__gp = ok;
        if (!ok) return null;
        prepare(el, cs, r);
        return el;
    }
    /* تحويل صغير (رفعة مرور أو ضغطة من تصميم العنصر) يُستبدل؛ أما التوسيط بـtranslate أو الدوران فمكان العنصر نفسه */
    function smallTf(tf) {
        if (!tf || tf === 'none') return true;
        const m = /^matrix\(([^)]+)\)$/.exec(tf); if (!m) return false;
        const [a, b, c, d, e, f] = m[1].split(',').map(Number);
        return Math.abs(b) < 0.01 && Math.abs(c) < 0.01 && a > 0.88 && a < 1.15 && d > 0.88 && d < 1.15 && Math.abs(e) <= 8 && Math.abs(f) <= 8;
    }
    const lum = c => {
        const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || '');
        if (!m) return { l: 1, a: 0 };
        return { l: (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255, a: m[4] === undefined ? 1 : +m[4] };
    };
    function prepare(el, cs, r) {
        el.classList.add('gp');
        const pb = getComputedStyle(el, '::before').content, pa = getComputedStyle(el, '::after').content;
        if ((pb === 'none' || pb === 'normal') && (pa === 'none' || pa === 'normal')) el.classList.add('gp-ps');
        else el.__fx = true;
        if (cs.position === 'static') el.style.position = 'relative';
        size(el, r);
        tone(el);
    }
    function size(el, r) {
        const m = Math.max(r.width, r.height);
        el.style.setProperty('--gp-s', (1 + Math.min(0.09, 10 / m)).toFixed(3));
        el.__tilt = Math.min(1, 140 / m);
        el.classList.toggle('gp-big', m > 220);
    }
    function tone(el) {
        /* اللون الحقيقي يُقرأ بلا صنف gp-light (فخلفية المرور الكريمية لا تخدع القراءة)، والمراقب موقوف أثناءها */
        if (watch) watch.disconnect();
        const had = el.classList.contains('gp-light');
        if (had) el.classList.remove('gp-light');
        /* بلا انتقال أثناء القراءة، وإلا قُرئ اللون القديم في أول الانتقال */
        const tr = el.style.transition;
        el.style.transition = 'none';
        const cs = getComputedStyle(el), c = lum(cs.backgroundColor), ink = lum(cs.color);
        el.style.transition = tr;
        /* فاتح: خلفية فاتحة، أو شفافة ونصّها داكن (زر شفاف على خلفية داكنة نصّه أبيض فلا يُبيَّض) */
        const light = c.l > 0.82 && c.a >= 0.15 || c.a < 0.15 && ink.l < 0.5;
        if (light) el.classList.add('gp-light');
        if (watch && el === cur) watch.observe(el, WATCH);
    }
    /* الخيار تحت المؤشر يتغيّر لونه بعد الإجابة (أخضر/أحمر): يُعاد تقديره فورًا فلا تغطيه الخلفية الكريمية */
    const WATCH = { attributes: true, attributeOldValue: true, attributeFilter: ['class', 'disabled', 'aria-disabled', 'aria-pressed', 'aria-checked', 'aria-selected', 'aria-current'] };
    const own = s => (s || '').split(/\s+/).filter(c => c && c !== 'is-live' && !/^gp(-|$)/.test(c)).sort().join(' ');
    const watch = typeof MutationObserver === 'function' ? new MutationObserver(list => {
        /* أصناف الطبقة نفسها (is-live، gp-tap...) لا تعني تغيّر حال العنصر */
        if (cur && list.some(m => m.attributeName !== 'class' || own(m.oldValue) !== own(m.target.getAttribute('class')))) tone(cur);
    }) : null;
    function fx(el) {
        /* طبقة الضوء الفارغة، عند الحاجة فقط (العنصر يستعمل ::before أو ::after بنفسه) */
        if (!el.__fx) return el;
        let s = el.__fxEl;
        if (!s || s.parentNode !== el) { s = D.createElement('span'); s.className = 'gp-fx'; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); el.__fxEl = s; }
        return el;
    }

    /* ── المؤشر ── */
    function point(el, e, wave) {
        const r = el.getBoundingClientRect(); if (!r.width) return;
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (wave) { el.style.setProperty('--wx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--wy', (y * 100).toFixed(1) + '%'); }
        return { x, y };
    }
    /* مكان الزر وهو ساكن: إذا كان المؤشر خارجه فالزر المرفوع يغطي جاره (بطاقة تكبر فوق طرف التي فوقها)،
       فيعود فورًا إلى حجمه (gp-out) حتى تصل النقرة إلى الجار لا إليه */
    function restBox(el) {
        el.classList.add('gp-out'); const r = el.getBoundingClientRect(); el.classList.remove('gp-out');
        return r;
    }
    function guard(el, e) {
        const b = el.__box || (el.__box = restBox(el));
        const out = e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
        if (out !== el.classList.contains('gp-out')) el.classList.toggle('gp-out', out);
        return out;
    }
    function rest(el) {
        el.classList.remove('is-live', 'gp-out'); el.__box = null;
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--mx', '50%'); el.style.setProperty('--my', '50%');
    }
    D.addEventListener('pointerover', e => {
        const el = candidate(e.target);
        if (!el || el === cur) return;
        if (cur) rest(cur);
        cur = el; fx(el); size(el, el.getBoundingClientRect()); tone(el);   /* tone يبدأ مراقبة cur */
        if (e.pointerType === 'mouse') guard(el, e);
    }, true);
    /* التمرير يغيّر مكان الزر على الشاشة: يُعاد حسابه عند الحركة التالية */
    D.addEventListener('scroll', () => { if (cur) cur.__box = null; }, { capture: true, passive: true });
    D.addEventListener('pointermove', e => {
        if (!cur || e.pointerType !== 'mouse' || !cur.contains(e.target)) return;
        if (guard(cur, e)) return;
        const p = point(cur, e); if (!p || RM.matches) return;
        const t = cur.__tilt || 1;
        if (!cur.classList.contains('is-live')) cur.classList.add('is-live');
        /* الطرف الذي تحت المؤشر يقترب من العين لا يبتعد: فلا ينكمش من تحته فتضيع نقرة الحافة */
        cur.style.setProperty('--ry', ((0.5 - p.x) * 22 * t).toFixed(1) + 'deg');
        cur.style.setProperty('--rx', ((p.y - 0.5) * 26 * t).toFixed(1) + 'deg');
    }, { capture: true, passive: true });
    D.addEventListener('pointerout', e => {
        if (!cur || (e.relatedTarget && cur.contains(e.relatedTarget))) return;
        if (!cur.contains(e.target) && e.target !== cur) return;
        rest(cur); cur = null; if (watch) watch.disconnect();
    }, true);
    D.addEventListener('pointerdown', e => {
        const el = candidate(e.target); if (!el) return;
        fx(el); point(el, e, true);
        /* مع تقليل الحركة يبقى الصنف (ومضة الضغط على الهاتف) ويُلغي CSS الموجة */
        el.classList.remove('gp-tap'); void el.offsetWidth; el.classList.add('gp-tap');
        clearTimeout(el.__tapT); el.__tapT = setTimeout(() => el.classList.remove('gp-tap'), 600);
    }, { capture: true, passive: true });
    D.addEventListener('focusin', e => {
        const el = candidate(e.target); if (!el) return;
        fx(el); if (el !== cur) rest(el);
    }, true);
    D.addEventListener('touchstart', () => {}, { passive: true });   /* :active في سفاري آيفون */

    /* ── النوافذ: ارتفاع لطيف عند الظهور ── */
    const shown = new WeakSet();
    const visible = el => el.checkVisibility ? el.checkVisibility() : !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    function pop(dlg) {
        if (off(dlg)) return;
        const v = visible(dlg);
        if (!v) { shown.delete(dlg); return; }
        if (shown.has(dlg)) return;
        shown.add(dlg);
        if (RM.matches || !dlg.animate) return;
        /* نافذة تغطي الشاشة كلها (خلفية معتمة): يرتفع لوحها الداخلي لا الخلفية */
        let panel = dlg;
        const r = dlg.getBoundingClientRect();
        if (r.width > innerWidth * 0.92 && r.height > innerHeight * 0.92) {
            panel = [...dlg.children].find(c => { const q = c.getBoundingClientRect(); return q.width > 120 && q.height > 80 && q.width < r.width * 0.98; }) || null;
            dlg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
        }
        if (panel) panel.animate([{ opacity: 0, translate: '0 10px', scale: '0.96' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 320, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    }
    function scanDialogs(root) {
        if (root.nodeType !== 1) return;
        if (root.matches(DIALOG)) pop(root);
        root.querySelectorAll && root.querySelectorAll(DIALOG).forEach(pop);
    }

    /* ── الإطارات من الأصل نفسه ── */
    function frame(f) {
        try {
            const d = f.contentDocument;
            if (!d || !d.documentElement || !JS_URL || d.querySelector('script[data-gp]')) return;
            const s = d.createElement('script'); s.src = JS_URL; s.dataset.gp = '1';
            (d.head || d.documentElement).appendChild(s);
        } catch (e) { /* أصل آخر */ }
    }
    D.addEventListener('load', e => { if (e.target && e.target.tagName === 'IFRAME') frame(e.target); }, true);

    function start() {
        markSkip();
        D.querySelectorAll('iframe').forEach(frame);
        scanDialogs(D.documentElement);
        new MutationObserver(list => {
            for (const m of list) {
                if (m.type === 'childList') { m.addedNodes.forEach(n => { if (n.nodeType === 1) { scanDialogs(n); if (n.tagName === 'IFRAME') frame(n); } }); }
                else if (m.target.matches && m.target.matches(DIALOG)) pop(m.target);
                else if (m.target.querySelectorAll && m.attributeName !== 'class') m.target.querySelectorAll(DIALOG).forEach(pop);
            }
        }).observe(D.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'open', 'aria-hidden', 'class'] });
    }
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
