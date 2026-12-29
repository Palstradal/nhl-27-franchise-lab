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
const articles=shortIndex.filter(e=>e[2]==='Subject');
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
const synonyms={pk:'penalty kill',pp:'power play',toi:'ice time',ovr:'overall',gems:'gem',busts:'bust',goalies:'goalie',goalie:'goalie',goaltenders:'goalie',goaltender:'goalie',rookies:'rookie',prospects:'prospect',coaches:'coach',badges:'badge',drafting:'draft',shootouts:'shootout',xfactor:'x factor',xfactors:'x factor',factors:'factor',waivers:'waiver',assists:'assist',sim:'simulation',sims:'simulation',vs:'versus',growth:'growth',grow:'growth',progression:'growth',develop:'growth',developing:'growth',develops:'growth',development:'growth',scorers:'scoring',calculated:'calculation',players:'player',defence:'defense',defencemen:'defensemen',ratings:'rating',statistics:'stats',powerplay:'power play'};
function clean(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').map(t=>Object.hasOwn(synonyms,t)?synonyms[t]:t).join(' ')}
const tokensOf=s=>clean(s).split(' ').filter(t=>t&&!['a','an','the','to','on','for','should','i','do','my','how','can','is','what','and','or','does','are','it','them','you','of','in','your','need','needs','needed','get','works','work','affect','affects','when','why','many','much','with'].includes(t));
const has=(text,words)=>words.every(word=>text.includes(word))
let db,idx
function use(items){
 db=items
 idx=items.map(([u,title,type,terms,desc])=>[clean(title),clean(terms+' '+desc+' '+type)])
}
use(typeof entries==='undefined'?shortIndex:entries)
let loading=false
function loadStudies(){
 if(loading||db!==shortIndex)return
 loading=true
 const src=document.createElement('script')
 src.src='index-data.js'
 src.onload=()=>{use(entries);if(document.activeElement===q&&q.value.trim()&&!options.hidden&&selected===-1)suggest()}
 src.onerror=()=>{loading=false}
 document.head.append(src)
}
function rank(query,deep){
 const s=clean(query)
 if(!s)return []
 const tokens=tokensOf(s)
 if(!tokens.length)tokens.push(s)
 const matches=[]
 db.forEach((e,i)=>{
   const [title,body]=idx[i],text=title+' '+body;
   const inMeta=has(text,tokens)
   if(!inMeta&&!(deep&&fullText[e[0]]&&tokens.every(t=>text.includes(t)||fullText[e[0]].includes(t))))return
   let score=(inMeta?110:0)+(title===s?125:title.startsWith(s+' ')?64:title.includes(s)?34:0)+tokens.filter(t=>title.includes(t)).length*9
   score+=({Guide:38,Section:30,Subject:36,Tool:15,Code:-25}[e[2]]||0)
   if(has(title,tokens))score+=28
   if(e[0]==='gems-and-busts.html'&&tokens.some(t=>['gem','badge','bust'].includes(t)))score+=54
   if(e[0]==='signing.html'&&tokens.some(t=>['sign','unsigned'].includes(t)))score+=42
   if(e[0]==='topic-1-5.html'&&s==='teaching')score+=48
   if(e[0]==='topic-3-3.html'&&tokens.includes('goalie')&&tokens.includes('games'))score+=55
   if(e[0]==='topic-1-4.html'&&tokens.includes('skater')&&tokens.includes('games'))score+=55
   if(e[2]==='Code'&&(/0x[0-9a-f]{4,}/.test(s)||tokens.includes('code')))score+=65
   matches.push([score,e])
 })
 return matches.sort((a,b)=>b[0]-a[0]).map(v=>v[1])
}
function folders(){
 const bar=document.querySelector('.filterbar')
 if(bar){
   const box=bar.querySelector('input'),label=bar.querySelector('span')
   const sections=[...document.querySelectorAll('.indexgroup,#library .batch:not(#history)')].map(area=>{
      const group=area.querySelector('h2 a')?.textContent||''
      const links=[...area.querySelectorAll('li,.directory a')].map(n=>[n,clean(group+' '+n.textContent+' '+(n.dataset.terms||'')+' '+(n.querySelector('a')?.getAttribute('href')||'').replace(/-(\d+)\.html/,' s$1'))])
      return {area,links,open:area.open}
   })
   const issues=[...document.querySelectorAll('.issue')].map(n=>[n,clean(n.textContent)])
   const update=()=>{
     let count=0
     const words=tokensOf(box.value)
     for(const {area,links,open} of sections){
       let hits=0
       for(const [node,text] of links){
         node.hidden=!has(text,words)
         if(!node.hidden)hits++
       }
       area.hidden=!hits;count+=hits
       if(area.tagName==='DETAILS')area.open=words.length?hits>0:open
     }
     for(const [node,text] of issues){
       node.hidden=!has(text,words)
       if(!node.hidden)count++
     }
     if(get('issue-index'))get('issue-index').hidden=!!words.length
     if(issues.length){
       const tabs=document.querySelector('.further')
       if(tabs)tabs.hidden=!!words.length
     }
     const nav=document.querySelector('main .jump')
     if(nav)nav.hidden=!!words.length
     if(get('history'))get('history').hidden=!!words.length
     label.textContent=words.length?(count?count+' found':'No matches. Try another term.'):''
   }
   bar.hidden=false
   box.addEventListener('input',update)
   update()
 }
 for(const box of document.querySelectorAll('.archive')){
   const li=[...box.querySelectorAll('li')],field=box.querySelector('input'),more=box.querySelector('button'),info=box.querySelector('span')
   const records=li.map(n=>[n,clean(n.dataset.ref+' '+n.textContent)])
   let limit=7
   function update(){
     const words=tokensOf(field.value)
     let n=0
     for(const [node,text] of records)node.hidden=!has(text,words)||++n>limit
     info.textContent=n?Math.min(n,limit)+' of '+n:'No matches'
     more.hidden=n<=limit
     more.textContent='Show '+Math.min(15,Math.max(0,n-limit))+' more'
   }
   if(li.length>7)box.querySelector('.filters').hidden=false
   field.oninput=()=>{limit=7;update()}
   more.onclick=()=>{limit+=15;update()}
   update()
 }
}
folders()
function el(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
let selected=-1
function close(){options.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');selected=-1}
function go(){if(q.value.trim())location.href='search.html?q='+encodeURIComponent(q.value.trim());else q.focus()}
get('go').onclick=go
function suggest(){
 selected=-1;q.removeAttribute('aria-activedescendant');options.replaceChildren()
 if(!q.value.trim())return close()
 for(const [url,name,type] of rank(q.value,false).slice(0,7)){
  const a=el('a',name);a.href=url;a.append(el('small',type));options.append(a)
 }
 const link=el('a','Search full text for “'+q.value.trim().slice(0,40)+'”');link.href='search.html?q='+encodeURIComponent(q.value.trim());options.append(link)
 Array.from(options.children).forEach((a,i)=>{a.id='suggest-'+i;a.setAttribute('role','option')})
 options.hidden=false;q.setAttribute('aria-expanded','true')
 loadStudies()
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
   q.setAttribute('aria-activedescendant','suggest-'+selected)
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
 const all=rank(q.value,true),types=get('types')
 const filters=[['All',()=>true],['Pages',e=>['Section','Guide','Subject','Index','Tool','Reference'].includes(e[2])],['Studies',e=>e[2]==='Study'],['Code',e=>e[2]==='Code'],['Issues',e=>e[2]==='Issue']]
 let offset=0,results=[]
 function display(label,test){
    results=all.filter(test);offset=0;get('matches').replaceChildren()
    for(const b of types.children)b.setAttribute('aria-pressed',b.dataset.label===label)
    get('match').textContent=results.length+' results for “'+q.value+'”'+(!results.length?' — try a shorter term or browse All subjects.':'')
    more()
 }
 for(const [label,test] of filters){
    const n=all.filter(test).length
    if(!n)continue
    const b=el('button',label+' ('+n+')')
    b.type='button';b.dataset.label=label;b.onclick=()=>display(label,test);types.append(b)
 }
 types.hidden=types.children.length<2
 function more(){
   for(const [url,name,type,,desc] of results.slice(offset,offset+20)){
    const box=el('section','');box.className='item'; const a=el('a',name);a.href=url;const h=el('h3','');h.append(a)
    box.append(el('small',type),h,el('p',desc));get('matches').append(box)
   }
   offset+=20;get('more').hidden=offset>=results.length
 }
 get('more').onclick=more;display(...filters[0])
}
})();
