
(()=>{const params=new URLSearchParams(location.search);
const valid=v=>v==='zh'||v==='en';
let saved;try{saved=localStorage.getItem('pipday-language')}catch{}
const browser=(navigator.languages||[navigator.language||'']).find(Boolean)||'';
let lang=valid(params.get('lang'))?params.get('lang'):valid(saved)?saved:location.protocol==='file:'?'zh':/^zh(?:-|$)/i.test(browser)?'zh':'en';
function render(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 document.querySelectorAll('[data-en][data-zh]').forEach(el=>{el.innerHTML=el.dataset[lang];if(el.tagName==="SMALL")el.lang=document.documentElement.lang});
 ['alt','aria-label','title'].forEach(attr=>document.querySelectorAll('[data-'+attr+'-'+lang+']').forEach(el=>el.setAttribute(attr,el.getAttribute('data-'+attr+'-'+lang))));
 const button=document.querySelector('.lang-switch');button.textContent=lang==='zh'?'EN':'中文';button.setAttribute('aria-label',lang==='zh'?'Switch to English':'切换为中文');button.title=button.getAttribute('aria-label');
 document.title=lang==='zh'?'Pipday — 日常生活里的小小创作空间':'Pipday — A little creative space for everyday life';
 document.querySelector('meta[name="description"]').content=lang==='zh'?'把照片变成贴纸，自由拼贴属于自己的手账，重新发现生活中的小美好。':'Turn your photos into stickers, create your own scrapbooks, and rediscover the little moments you love.';
 document.querySelectorAll('.demo-video video').forEach(v=>{const b=v.parentElement.querySelector('button');b.setAttribute('aria-label',(lang==='zh'?(v.paused?'播放':'暂停'):(v.paused?'Play ':'Pause '))+v.getAttribute('aria-label'))});
}
render();
document.querySelector('.lang-switch').addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';try{localStorage.setItem('pipday-language',lang)}catch{};try{const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url)}catch{};render()});
})();


(()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)'), videos=[...document.querySelectorAll('.demo-video video')], ratios=new Map(), manual=new WeakSet();
const sync=(v)=>{const b=v.parentElement.querySelector('button');b.textContent=v.paused?'▶':'Ⅱ';b.setAttribute('aria-label',(document.documentElement.lang==='zh-CN'?(v.paused?'播放':'暂停'):(v.paused?'Play ':'Pause '))+v.getAttribute('aria-label'));};
function play(v){v.muted=true;v.play().catch(()=>sync(v));}
function update(){if(reduced.matches||document.hidden){videos.forEach(v=>v.pause());return;}const chosen=videos.filter(v=>!manual.has(v)&&(ratios.get(v)||0)>=.4).sort((a,b)=>(ratios.get(b)||0)-(ratios.get(a)||0))[0];videos.forEach(v=>{if(v===chosen){if(v.paused)play(v)}else v.pause()});}
videos.forEach(v=>{v.addEventListener('play',()=>sync(v));v.addEventListener('pause',()=>sync(v));v.parentElement.querySelector('button').addEventListener('click',()=>{if(v.paused){manual.delete(v);videos.filter(w=>w!==v).forEach(w=>w.pause());play(v)}else{manual.add(v);v.pause()}});sync(v)});
if('IntersectionObserver' in window){const obs=new IntersectionObserver(es=>{es.forEach(e=>ratios.set(e.target,e.intersectionRatio));update()},{threshold:[0,.4,.6,.8,1]});videos.forEach(v=>obs.observe(v));}
document.addEventListener('visibilitychange',update);reduced.addEventListener?.('change',update);
})();


(()=>{if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const cards=[...document.querySelectorAll('.gallery-grid .work-card')];
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const card=entry.target;card.style.setProperty('--gallery-delay',(cards.indexOf(card)%3)*65+'ms');card.classList.add('gallery-enter');observer.unobserve(card)}},{threshold:.12});
cards.forEach(card=>observer.observe(card));
})();
