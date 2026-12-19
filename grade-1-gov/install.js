/* Installing the app from its link.
   Many families go on using the link in the browser and never get the app on the home screen. This puts the way to
   install in front of them: a bar at the top of the menu for as long as the app runs in a browser, one press where the
   browser offers its install window (Chrome, Edge, Samsung Internet), and drawn steps where it does not (iPhone and
   iPad, a browser that keeps quiet, a browser inside another app). After a code is accepted the same sheet is shown
   once more: that is when the parent is looking.
   On iPhone and iPad the installed app keeps its own storage, apart from Safari's: a code typed in Safari is not known
   to the installed app, and the one-device limit would count the app as a second device. So there the order is said
   plainly: install first, type the code inside the app.
   Used by the child's app (shell.html) and only when it is served from its link: the one-file copy never calls init(). */
const INST=(()=>{
  const ua=navigator.userAgent||'',el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  const ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/android/i.test(ua);
  let alone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  /* a browser inside another app cannot put an icon on the home screen; these are the ones that say who they are */
  let inapp=/FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Bytedance|Snapchat|Twitter|LinkedInApp|; wv\)/i.test(ua);
  const samsung=/SamsungBrowser/i.test(ua),phone=/iphone|ipod/i.test(ua),safari=ios&&!/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)&&!inapp;
  const link=location.origin+location.pathname;
  let dp=null,o={},ov=null,bar=null;
  const SHARE='<svg class="ins-g" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M7 11H5.5v9.5h13V11H17"/></svg>';
  const CSS=`.ins-bar{display:flex;align-items:center;gap:12px;width:100%;margin-top:16px;padding:10px 14px;border:4px solid var(--ink);border-radius:22px;background:linear-gradient(90deg,#2f8fe6,#5b6ef0);color:#fff;font:inherit;font-weight:800;text-align:start;cursor:pointer;box-shadow:0 6px 0 rgba(35,49,79,.2)}
.ins-bar[hidden]{display:none}.ins-bar:active{transform:translateY(3px);box-shadow:0 3px 0 rgba(35,49,79,.2)}
.ins-bar img{flex:none;width:54px;height:54px;border-radius:14px;border:2px solid #fff;background:#fff}
.ins-bar span{flex:1;min-width:0;font-size:19px;line-height:1.45}.ins-bar small{display:block;font-size:14px;font-weight:600;opacity:.95}
.ins-bar i{flex:none;font-style:normal;font-size:18px;line-height:1.3;padding:8px 16px;border-radius:14px;border:3px solid var(--ink);background:var(--sun);color:var(--ink)}
.ins-ov{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(14,22,38,.74);overflow:auto}
.ins-in{width:min(460px,100%);margin:auto;background:#fff;border:5px solid var(--ink);border-radius:28px;padding:18px 18px 16px;box-shadow:0 10px 0 rgba(0,0,0,.25);text-align:center}
.ins-in>img{width:76px;height:76px;border-radius:18px;box-shadow:0 5px 0 rgba(35,49,79,.18)}
.ins-in h2{font-size:23px;line-height:1.4;font-weight:800;margin-top:8px}.ins-in p{font-size:16px;line-height:1.7;color:#4b5873;margin-top:6px}
.ins-st{list-style:none;margin:12px 0 0;padding:0;text-align:start}
.ins-st li{display:flex;align-items:center;gap:12px;padding:10px 12px;margin-top:8px;border:3px solid var(--line);border-radius:18px;background:var(--paper);font-size:17px;line-height:1.6}
.ins-st li>b{flex:none;width:34px;height:34px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:17px}
.ins-st li>span{flex:1;min-width:0}.ins-st li span b{color:var(--ink)}
.ins-g{width:26px;height:26px;vertical-align:-6px;fill:none;stroke:#0a84ff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ins-k{display:inline-block;padding:0 9px;border-radius:9px;background:#eef1f6;color:var(--ink);font-weight:800;white-space:nowrap}
.ins-w{margin-top:12px!important;padding:10px 12px;border:3px dashed #e8590c;border-radius:16px;background:#fff4e6;color:#7a3a06!important;text-align:start}
.ins-o{margin-top:12px!important;padding:10px 12px;border-radius:16px;background:#e8f3ff;color:#16416e!important;text-align:start}
.ins-row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;justify-content:center}.ins-row .btn{flex:1 1 40%;font-size:18px;min-height:48px;padding:8px 14px}
.ins-in p.ins-s{font-size:14px;line-height:1.6}
.ins-row .btn.lite{background:#fff}.ins-m{min-height:1.6em;font-size:15px!important}
.ins-dn{position:fixed;left:0;right:0;bottom:8px;z-index:81;text-align:center;pointer-events:none;animation:insdn 1.1s ease-in-out infinite}
.ins-dn span{display:inline-block;padding:5px 18px 3px;border:3px solid #fff;border-radius:18px;background:var(--ink);color:#fff;font-size:15px;font-weight:800;line-height:1.35;box-shadow:0 4px 10px rgba(0,0,0,.35)}
.ins-dn b{display:block;font-size:24px;line-height:1}
.ins-ov.ins-low{padding-bottom:92px}
@keyframes insdn{50%{transform:translateY(8px)}}
.ins-note{margin-top:10px!important;padding:10px 12px;border:3px dashed #e8590c;border-radius:16px;background:#fff4e6;color:#7a3a06!important}
.ins-note button{margin-top:8px;font-size:16px;min-height:42px;padding:6px 14px}
.ins-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:82;max-width:92vw;padding:10px 18px;border:4px solid var(--ink);border-radius:18px;background:#eafff1;color:var(--ink);font-size:17px;font-weight:800;box-shadow:0 6px 0 rgba(35,49,79,.2)}
@media (max-width:420px){.ins-bar span{font-size:17px}.ins-bar i{padding:6px 12px;font-size:16px}.ins-st li{font-size:16px;padding:8px 10px;margin-top:6px}.ins-in{padding:14px 14px 12px}.ins-in h2{font-size:21px}}
@media (max-height:780px){.ins-in>img{display:none}}`;
  let styled=false;const style=()=>{if(styled)return;styled=true;document.head.append(el('style','',CSS))};
  const toast=t=>{style();const d=el('div','ins-toast',t);d.setAttribute('role','status');document.body.append(d);setTimeout(()=>d.remove(),6000)};
  const close=()=>{if(ov){ov.remove();ov=null}const a=document.querySelector('.ins-dn');if(a)a.remove()};
  const done=()=>{dp=null;close();if(bar)bar.hidden=true;toast('تم التثبيت. افتحوا التطبيق من أيقونته على الشاشة.')};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e});
  addEventListener('appinstalled',done);
  /* the browser's own install window; true when the family accepted */
  async function ask(){if(!dp)return false;const p=dp;dp=null;let r=null;try{p.prompt();r=await p.userChoice}catch(e){}return !!(r&&r.outcome==='accepted')}
  const K=s=>'<span class="ins-k">'+s+'</span>';
  function steps(){
    const code=o.code&&o.code();
    if(ios){const s=['اضغطوا زر المشاركة '+SHARE+' في شريط المتصفح (أو '+K('•••')+' أولًا إن لم يظهر).',
        'مرّروا القائمة واختاروا '+K('إضافة إلى الشاشة الرئيسية'),'اضغطوا '+K('إضافة')+'، فيظهر التطبيق بأيقونته على الشاشة.'];
      if(o.codes&&!code)s.push('افتحوا التطبيق من أيقونته، واكتبوا رمز التفعيل <b>هناك</b>.');
      return{t:'على آيفون وآيباد يُضاف التطبيق من المتصفح:',s,copy:true,
        more:'إن لم تجدوا «إضافة إلى الشاشة الرئيسية» فالصفحة مفتوحة داخل تطبيق آخر: انسخوا الرابط وافتحوه في Safari.',
        warn:o.codes&&code?'الرمز مفعَّل الآن في هذا المتصفح، وهو يعمل على جهاز واحد. التطبيق المثبَّت على آيفون وآيباد يُحسب جهازًا آخر: راسلونا على واتساب قبل التثبيت لننقل الرمز إليه.':''}}
    if(android)return{t:'إن لم تظهر نافذة التثبيت فالطريقة من قائمة المتصفح:',
      s:[samsung?'اضغطوا رمز التنزيل '+K('⤓')+' في شريط العنوان، أو القائمة '+K('≡')+' أسفل المتصفح.':'اضغطوا القائمة '+K('⋮')+' أعلى المتصفح.',
        'اختاروا '+K('تثبيت التطبيق')+' أو '+K('إضافة إلى الشاشة الرئيسية'),'اضغطوا '+K('تثبيت')],copy:true,open:inapp||!/Chrome\/\d/.test(ua)};
    return{t:'على الحاسوب يُثبَّت التطبيق من متصفح Chrome أو Edge:',
      s:['اضغطوا رمز التثبيت في طرف شريط العنوان، أو افتحوا قائمة المتصفح '+K('⋮')+'.','اختاروا '+K('تثبيت التطبيق')]}}
  /* the sheet: one big button where the browser can install by itself, the drawn steps where it cannot */
  function sheet(head,sub){style();close();
    const x=dp?{t:'بضغطة واحدة يصير التطبيق على شاشة الجهاز بأيقونته، ويعمل بلا إنترنت.',s:[]}:steps();
    ov=el('div','ins-ov');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','تثبيت التطبيق');
    const box=el('div','ins-in');ov.append(box);
    if(o.icon){const i=el('img');i.src=o.icon;i.alt='';box.append(i)}
    box.append(el('h2','',head||'ثبّتوا التطبيق على شاشة الجهاز'));
    if(sub)box.append(el('p','',sub));
    if(inapp)box.append(el('p','ins-o','هذه الصفحة مفتوحة داخل تطبيق آخر، ومنه لا يُثبَّت التطبيق. افتحوها في '+(ios?'Safari':'Chrome')+' أولًا: انسخوا الرابط بالزر في الأسفل'+(android?'، أو اضغطوا «فتح في Chrome».':'.')));
    box.append(el('p','',x.t));
    if(x.s.length)box.append(el('ol','ins-st',x.s.map((s,i)=>'<li><b>'+(i+1)+'</b><span>'+s+'</span></li>').join('')));
    if(x.more)box.append(el('p','ins-s',x.more));
    if(x.warn)box.append(el('p','ins-w',x.warn));
    const row=el('div','ins-row'),msg=el('p','ins-m');msg.setAttribute('role','status');
    if(dp){const b=el('button','btn go','📲 تثبيت الآن');b.onclick=async()=>{if(await ask())done();else{close();sheet(head,sub)}};row.append(b)}
    if(x.warn&&o.wa){const a=el('a','btn wa','💬 واتساب');a.href=o.wa();a.target='_blank';a.rel='noopener';a.style.textDecoration='none';row.append(a)}
    if(x.open){const a=el('a','btn go','فتح في Chrome');a.style.textDecoration='none';
      a.href='intent://'+location.host+location.pathname+'#Intent;scheme='+location.protocol.slice(0,-1)+';package=com.android.chrome;end';row.append(a)}
    if(x.copy||inapp){const b=el('button','btn lite','📋 نسخ الرابط');b.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(link);ok=true}catch(e){}
      msg.textContent=ok?'نُسخ الرابط. الصقوه في المتصفح.':'الرابط: '+link};row.append(b)}
    const c=el('button','btn lite',dp?'لاحقًا':'إغلاق');c.onclick=close;row.append(c);
    box.append(row,msg);ov.onclick=e=>{if(e.target===ov)close()};
    document.body.append(ov);
    /* Safari on iPhone keeps its bar at the foot of the screen: point at it */
    if(!dp&&phone&&safari&&!alone){ov.classList.add('ins-low');document.body.append(el('div','ins-dn','<span>من الشريط أسفل الشاشة<b>⬇</b></span>'))}}
  addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  /* a press on the bar (a press is what lets the browser open its window) */
  async function go(){if(alone)return;if(dp){if(await ask())done();return}sheet()}
  return{ios,android,alone,inapp,
    init(opts){o=opts||{};
      /* opts.mark (the grade pages only): the page's own installed app starts at ?app=<mark>. Outside iPhone and iPad a
         standalone window that did not start there is another installed app's window showing this page (on Android a
         link from the installed store opens in the store's own window: Hamza's phone, 2026-12-15). Nothing installs
         from there, so the bar stays, and its sheet opens the page in Chrome. */
      if(o.mark&&alone&&!ios){let me=new URLSearchParams(location.search).get('app')===o.mark;
        try{if(me)sessionStorage.setItem('ins-app',o.mark);else me=sessionStorage.getItem('ins-app')===o.mark}catch(e){}
        if(!me){alone=false;inapp=true}}},
    /* the bar at the top of the menu: there for as long as the app runs in a browser */
    bar(host){if(alone||!host)return;style();
      bar=el('button','ins-bar','<img alt=""><span>ثبّتوا التطبيق على شاشة الجهاز<small>يفتح بضغطة من أيقونته ويعمل بلا إنترنت</small></span><i>تثبيت</i>');
      bar.type='button';bar.id='insBar';if(o.icon)bar.firstChild.src=o.icon;bar.onclick=go;host.append(bar)},
    /* beside the code box, on iPhone and iPad in the browser, while no code is kept here: install first */
    note(host){if(!host||!ios||alone||!o.codes||(o.code&&o.code()))return;style();
      const p=el('p','ins-note','📱 على آيفون وآيباد: <b>ثبّتوا التطبيق أولًا</b>، ثم اكتبوا الرمز من داخله. الرمز يعمل على جهاز واحد، والتطبيق المثبَّت يُحسب جهازًا غير المتصفح.<br>');
      const b=el('button','btn','طريقة التثبيت');b.type='button';b.onclick=()=>sheet();p.append(b);host.append(p)},
    /* right after a code was accepted here (not on iPhone and iPad: there the code now belongs to the browser) */
    after(){if(alone||ios)return;sheet('✅ تم التفعيل. بقيت خطوة واحدة','ثبّتوا التطبيق على الشاشة ليفتحه طفلكم بضغطة من أيقونته.')},
    go,sheet,close};
})();

/* NZ-COUNT — counting installs and code requests (2026-12-19, Hamza).
   The store's panel shows how many times an app was put on a device and how many times the WhatsApp button was pressed
   inside the apps, for each grade, from GitHub and from Stellar. This sends the store two words and nothing else: the
   kind (install | code) and the app's folder name; where it came from is the page's own address, which the browser adds.
   Nothing about the person or the device is sent or kept, and nothing in the app waits for the answer.
   - install: when the browser says the app was installed (appinstalled). iPhone and iPad never say it, so there the
     first time the installed app is opened from its icon is counted, once (its own storage remembers).
   - code: a press on any WhatsApp link of the page.
   Only on the two published addresses; the one-file copy and any other address send nothing. The same block is at the
   end of every app's install.js (grade-bundle/src/count-snippet.js is the one text; tools/count-apply.mjs puts it in). */
(()=>{try{
  const H=location.hostname,T=H==='localhost'||H==='127.0.0.1';
  if(H!=='hhnizwa-a11y.github.io'&&H!=='apps.nizwadeveloper-store.com'&&!T)return;
  const U=T?(window.NZ_COUNT_URL||''):'https://nizwadeveloper-store.com/count.php';if(!U||!navigator.sendBeacon)return;
  const seg=location.pathname.split('/').filter(Boolean);if(seg.length&&seg[seg.length-1].includes('.'))seg.pop();
  const app=seg.pop()||'';if(!app)return;
  const send=k=>{try{const d=new URLSearchParams({k,a:app});if(T&&window.NZ_COUNT_SRC)d.set('src',window.NZ_COUNT_SRC);navigator.sendBeacon(U,d)}catch(e){}};
  const K='nz-count-ins',got=()=>{try{return localStorage.getItem(K)==='1'}catch(e){return true}},keep=()=>{try{localStorage.setItem(K,'1')}catch(e){}};
  addEventListener('appinstalled',()=>{keep();send('install')});
  const ua=navigator.userAgent||'',ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios&&navigator.standalone===true&&!got()){keep();send('install')}
  addEventListener('click',e=>{const a=e.target&&e.target.closest&&e.target.closest('a[href*="wa.me/"],a[href*="api.whatsapp.com/"]');if(a)send('code')},true);
}catch(e){}})();
/* /NZ-COUNT */
