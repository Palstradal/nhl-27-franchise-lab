"use strict";
(() => {
  const active = location.pathname.split("/").pop() || "./#topics";
  const nav = document.querySelector('.links a[href="'+(active === "./#topics" ? "./#topics" : active.replace(/[^a-z0-9.-]/gi,""))+'"]');
  if (nav) nav.setAttribute("aria-current","page");

  // Keep search results directly below the search field, even with the chapter directory.
  const search = document.getElementById("search"), topics = document.getElementById("topics");
  if (search && topics) {
    function refresh() { topics.hidden = Boolean(search.value.trim()); }
    search.addEventListener("input",refresh);
    document.getElementById("reset").addEventListener("click",refresh);
    document.querySelectorAll('a[href="./#topics"]').forEach(a=>a.addEventListener("click",()=>{
      if (topics.hidden) {search.value="";search.dispatchEvent(new Event("input"));}
    }));
    refresh();
  }

  const bar = document.querySelector(".tabbar");
  if (!bar) return;
  const tabs = Array.from(bar.querySelectorAll("a"));
  const panels = tabs.map(t=>document.getElementById(t.hash.slice(1)));
  bar.setAttribute("role","tablist");
  bar.setAttribute("aria-label","Further reading");
  tabs.forEach((tab,i)=>{
    tab.setAttribute("role","tab");
    tab.setAttribute("aria-controls",panels[i].id);
    panels[i].setAttribute("role","tabpanel");
    panels[i].setAttribute("aria-labelledby",tab.id);
    panels[i].tabIndex=0;
  });
  function select(i,focus=false) {
    tabs.forEach((t,j)=>{
      t.setAttribute("aria-selected",String(i===j));
      t.tabIndex=i===j ? 0 : -1;
      panels[j].hidden=i!==j;
    });
    if(focus) tabs[i].focus({preventScroll:true});
  }
  function activate(i,focus=false) {
    select(i,focus);
    if(location.hash!==tabs[i].hash) history.pushState(null,"",tabs[i].hash);
    bar.scrollIntoView({block:"start"});
  }
  function sync() {
    const i=tabs.findIndex(t=>t.hash===location.hash);
    select(Math.max(0,i));
    if(i>=0) bar.scrollIntoView({block:"start"});
  }
  tabs.forEach((t,i)=>{
    t.addEventListener("click",e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();activate(i,true);
    });
    t.addEventListener("keydown",e=>{
      const n=tabs.length;
      const keys={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1};
      if(Object.hasOwn(keys,e.key)){e.preventDefault();activate(keys[e.key],true);}
    });
  });
  const jump=document.createElement("div");
  jump.className="jump";
  tabs.forEach((t,i)=>{
    const a=document.createElement("a");
    a.href=t.hash;a.textContent=t.textContent+" ↓";
    a.addEventListener("click",e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();activate(i,true);
    });
    jump.append(a);
  });
  (document.querySelector(".entry .lead") || document.querySelector(".entry h1")).after(jump);
  window.addEventListener("hashchange",sync);
  window.addEventListener("pageshow",sync);
  sync();
})();
