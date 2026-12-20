
(()=>{const params=new URLSearchParams(location.search);
const valid=v=>v==='zh'||v==='en';
let saved;try{saved=localStorage.getItem('pipday-language')}catch{}
const browser=(navigator.languages||[navigator.language||'']).find(Boolean)||'';
let lang=valid(params.get('lang'))?params.get('lang'):/\/en\/(?:index\.html)?$/.test(location.pathname)?'en':valid(saved)?saved:location.protocol==='file:'?'zh':/^zh(?:-|$)/i.test(browser)?'zh':'en';
function render(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 document.querySelectorAll('[data-en][data-zh]').forEach(el=>{el.innerHTML=el.dataset[lang];if(el.tagName==="SMALL")el.lang=document.documentElement.lang});
 ['alt','aria-label','title'].forEach(attr=>document.querySelectorAll('[data-'+attr+'-'+lang+']').forEach(el=>el.setAttribute(attr,el.getAttribute('data-'+attr+'-'+lang))));
 const button=document.querySelector('.lang-switch');button.textContent=lang==='zh'?'EN':'中文';button.setAttribute('aria-label',lang==='zh'?'Switch to English':'切换为中文');button.title=button.getAttribute('aria-label');
 const seo=lang==='zh'
  ? {title:'Pipday — 贴纸制作与自由拼贴手账 App',description:'将照片变成专属贴纸，自由创作拼贴手账，收藏生活中的小美好。适用于 iPhone。',locale:'zh_CN'}
  : {title:'Pipday — Stickers & Scrapbook',description:'Turn your photos into personal stickers, create unique scrapbooks, and rediscover the little moments you love. Available on iPhone.',locale:'en_US'};
 const publicUrl=lang==='en'?'https://crissmcc.github.io/pipday-site/en/':'https://crissmcc.github.io/pipday-site/';
 document.querySelector('link[rel="canonical"]').href=publicUrl;
 document.querySelector('meta[property="og:url"]').content=publicUrl;
 document.title=seo.title;
 document.querySelector('meta[name="description"]').content=seo.description;
 for(const name of ['twitter:title'])document.querySelector(`meta[name="${name}"]`).content=seo.title;
 for(const name of ['twitter:description'])document.querySelector(`meta[name="${name}"]`).content=seo.description;
 for(const [property,content] of [['og:title',seo.title],['og:description',seo.description],['og:locale',seo.locale]])document.querySelector(`meta[property="${property}"]`).content=content;
 document.querySelectorAll('.demo-video video').forEach(v=>{const b=v.parentElement.querySelector('button');b.setAttribute('aria-label',(lang==='zh'?(v.paused?'播放':'暂停'):(v.paused?'Play ':'Pause '))+v.getAttribute('aria-label'))});
}
render();
document.querySelector('.lang-switch').addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';try{localStorage.setItem('pipday-language',lang)}catch{};try{const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url)}catch{};render()});
})();


(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const videos=[...document.querySelectorAll('.demo-video video')];
 const hero=videos[0], ratios=new Map(), nearby=new Set();
 const loaded=new WeakSet(), manualPaused=new WeakSet(), manualPlaying=new WeakSet(), pending=new WeakSet();
 let staticReady=false;
 const sync=v=>{const b=v.parentElement.querySelector('button');b.textContent=v.paused?'▶':'Ⅱ';b.setAttribute('aria-label',(document.documentElement.lang==='zh-CN'?(v.paused?'播放':'暂停'):(v.paused?'Play ':'Pause '))+v.getAttribute('aria-label'));};
 function load(v,retry=false){
  if(v.dataset.poster&&!v.poster)v.poster=v.dataset.poster;
  if(loaded.has(v)){if(retry&&v.error)v.load();return;}
  const source=v.querySelector('source');v.preload='auto';source.src=source.dataset.src;
  loaded.add(v);v.load();
 }
 function buffered(v){
  if(v.readyState>=4)return true;
  if(v.readyState<3)return false;
  for(let i=0;i<v.buffered.length;i++)if(v.buffered.start(i)<=v.currentTime&&v.buffered.end(i)-v.currentTime>=Math.min(2,Number.isFinite(v.duration)?v.duration-v.currentTime:2))return true;
  return false;
 }
 function play(v,manual=false){
  if(pending.has(v))return;
  load(v,manual);v.muted=true;pending.add(v);
  v.play().then(()=>pending.delete(v)).catch(()=>{pending.delete(v);if(!manual)manualPaused.add(v);sync(v)});
 }
 function update(){
  if(document.hidden){videos.forEach(v=>v.pause());return;}
  const manualChoice=videos.find(v=>manualPlaying.has(v)&&ratios.get(v)!==0);
  const chosen=manualChoice||videos.filter(v=>!manualPaused.has(v)&&(ratios.get(v)||0)>=.4).sort((a,b)=>(ratios.get(b)||0)-(ratios.get(a)||0))[0];
  videos.forEach(v=>{
   if(v!==chosen){v.pause();manualPlaying.delete(v);return;}
   if(reduced.matches){if(!manualPlaying.has(v))v.pause();return;}
   if(!staticReady||manualPlaying.has(v))return;
   load(v);if(v.paused&&buffered(v))play(v);
  });
 }
 videos.forEach(v=>{
  v.addEventListener('play',()=>sync(v));v.addEventListener('pause',()=>sync(v));
  for(const event of ['canplay','progress'])v.addEventListener(event,update);
  v.addEventListener('error',()=>sync(v));
  v.parentElement.querySelector('button').addEventListener('click',()=>{
   if(v.paused){manualPaused.delete(v);manualPlaying.add(v);videos.filter(w=>w!==v).forEach(w=>{w.pause();manualPlaying.delete(w)});play(v,true)}
   else{manualPaused.add(v);manualPlaying.delete(v);v.pause()}
  });
  sync(v);
 });
 if('IntersectionObserver' in window){
  const visibility=new IntersectionObserver(entries=>{entries.forEach(e=>ratios.set(e.target,e.intersectionRatio));update()},{threshold:[0,.4,.6,.8,1]});
  videos.forEach(v=>visibility.observe(v));
  const approaching=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){nearby.add(e.target);if(staticReady&&!reduced.matches)load(e.target);else if(e.target.dataset.poster)e.target.poster=e.target.dataset.poster;approaching.unobserve(e.target)}},{rootMargin:'200px 0px'});
  videos.filter(v=>v!==hero).forEach(v=>approaching.observe(v));
 }
 function startAfterStatic(){staticReady=true;if(!reduced.matches)nearby.forEach(v=>load(v));update()}
 if(document.readyState==='complete')startAfterStatic();else window.addEventListener('load',startAfterStatic,{once:true});
 document.addEventListener('visibilitychange',update);reduced.addEventListener?.('change',()=>{if(!reduced.matches&&staticReady)nearby.forEach(v=>load(v));update()});
})();


(()=>{if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const cards=[...document.querySelectorAll('.gallery-grid .work-card')];
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const card=entry.target;card.style.setProperty('--gallery-delay',(cards.indexOf(card)%3)*65+'ms');card.classList.add('gallery-enter');observer.unobserve(card)}},{threshold:.12});
cards.forEach(card=>observer.observe(card));
})();
