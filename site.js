'use strict';
(()=>{
const legacy={'index.html#calculator':'calculator.html','index.html#library':'updates.html','findings.html#lookup':'lookup.html'};
const dest=legacy[(location.pathname.split('/').pop()||'index.html')+location.hash];
if(typeof dest==='string'){location.replace(dest);return}
const get=id=>document.getElementById(id), q=get('q'), options=get('options'), menu=get('menu');
function toggleMenu(show){document.body.classList.toggle('open',show);menu.setAttribute('aria-expanded',show)}
menu.onclick=()=>toggleMenu(!document.body.classList.contains('open'));
function font(on){
 document.documentElement.classList.toggle('large',on);get('font').setAttribute('aria-pressed',on)
 try{localStorage.setItem('wikiLarge',on?'yes':'no')}catch{}
}
get('font').onclick=()=>font(!document.documentElement.classList.contains('large'))
try{if(localStorage.getItem('wikiLarge')==='yes')font(true)}catch{}
const articles=entries.filter(e=>e[2]==='Study');
get('random').href=articles[Math.floor(Math.random()*articles.length)][0];
for(const a of document.querySelectorAll('.bar nav a')){
 if(a.href.split('#')[0]===location.href.split('#')[0])a.setAttribute('aria-current','page');
}
const tablinks=[...document.querySelectorAll('.further nav a')];
function activate(){
 let sel=tablinks.find(a=>a.hash===location.hash)||tablinks[0]
 for(const a of tablinks){
   get(a.hash.slice(1)).hidden=a!==sel;
   if(a===sel)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 }
 if(sel&&sel.hash===location.hash)sel.parentElement.scrollIntoView({block:'nearest'})
}
activate();window.addEventListener('hashchange',activate)
function clean(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
const idx=entries.map(([u,title,type,terms,desc])=>[clean(title),clean(terms+' '+desc+' '+type)]);
function rank(query,deep){
 const aliases={'pk':'penalty kill','pp':'power play','toi':'ice time','ovr':'overall','gems':'gem','busts':'bust','goalies':'goalie','rookies':'rookie','prospects':'prospect','coaches':'coach','badges':'badge','drafting':'draft','unsigned':'unsigned','coaching':'coaching'};
 const s=clean(query).split(' ').map(t=>Object.hasOwn(aliases,t)?aliases[t]:t).join(' ');
 if(!s)return [];
 const tokens=s.split(' ').filter(t=>!['a','an','the','to','on','for','should','i','do','my','how','can','is','what','and','or','does','are','it','them','you','of','in','your'].includes(t))
 if(!tokens.length)tokens.push(s);
 const matches=[]
 entries.forEach((e,i)=>{
   const [title,body]=idx[i],text=title+' '+body;
   const inMeta=tokens.every(t=>text.includes(t));
   if(!inMeta&&!(deep&&fullText[e[0]]&&tokens.every(t=>text.includes(t)||fullText[e[0]].includes(t))))return
   const score=(inMeta?100:0)+(title===s?90:title.includes(s)?40:0)+tokens.filter(t=>title.includes(t)).length*8+({Guide:34,Section:28,Subject:14,Tool:10,Code:-14}[e[2]]||0)+(e[0]==='trust-037.html'&&tokens.some(t=>['gem','badge','bust'].includes(t))?35:0)
   matches.push([score,e])
 })
 return matches.sort((a,b)=>b[0]-a[0]).map(v=>v[1])
}
function el(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
let selected=-1
function close(){options.hidden=true;selected=-1}
function go(){if(q.value.trim())location.href='search.html?q='+encodeURIComponent(q.value.trim());else q.focus()}
get('go').onclick=go
function suggest(){
 selected=-1;options.replaceChildren()
 if(!q.value.trim())return close()
 for(const [url,name,type] of rank(q.value,false).slice(0,7)){
  const a=el('a',name);a.href=url;a.append(el('small',type));options.append(a)
 }
 const link=el('a','Search full text for “'+q.value.trim().slice(0,40)+'”');link.href='search.html?q='+encodeURIComponent(q.value.trim());options.append(link)
 options.hidden=false
}
q.addEventListener('input',suggest);q.addEventListener('focus',suggest)
q.addEventListener('keydown',e=>{
 if(e.key==='Enter'){
   e.preventDefault()
   if(selected>=0)options.children[selected].click();else go()
 }
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   if(options.hidden)suggest()
   if(!options.children.length)return
   e.preventDefault()
   selected=(selected+(e.key==='ArrowUp'?-1:1)+options.children.length)%options.children.length
   Array.from(options.children).forEach((a,i)=>a.classList.toggle('picked',selected===i))
   options.children[selected].scrollIntoView({block:'nearest'})
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){close();toggleMenu(false);q.blur()}
 if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!['INPUT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();q.focus();q.select()}
})
document.addEventListener('click',e=>{
 if(!e.target.closest('.find'))close()
 if(!e.target.closest('#sidebar,#menu'))toggleMenu(false)
})
document.addEventListener('focusin',e=>{if(!e.target.closest('.find'))close()})
if(get('matches')){
 q.value=new URLSearchParams(location.search).get('q')||''
 const results=rank(q.value,true)
 get('match').textContent=results.length+' results for “'+q.value+'”'+(!results.length?' — try a shorter term or browse All topics.':'')
 let offset=0
 function more(){
   for(const [url,name,type,,desc] of results.slice(offset,offset+20)){
    const box=el('section','');box.className='item'; const a=el('a',name);a.href=url;const h=el('h3','');h.append(a)
    box.append(el('small',type),h,el('p',desc));get('matches').append(box)
   }
   offset+=20;get('more').hidden=offset>=results.length
 }
 get('more').onclick=more;more()
}
})();
