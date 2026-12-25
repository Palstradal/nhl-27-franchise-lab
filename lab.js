"use strict";
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
function radio(selector, onChange) {
  const options = all(selector);
  options.forEach(btn => btn.addEventListener("click", () => {
    options.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    onChange(btn.textContent);
  }));
}
if ($("#search")) {
  const search = $("#search");
  let topic = "All";
  const cards = all(".card");
  function filter() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    cards.forEach(card => {
      card.hidden = (topic !== "All" && card.dataset.topic !== topic) ||
        !words.every(word => card.dataset.find.includes(word));
      if (!card.hidden) count++;
    });
    $("#count").textContent = count + ($("#lookup") ? " note" : " report") + (count===1 ? "" : "s");
    $("#empty").hidden = count > 0;
  }
  radio(".filters button", value => { topic = value; filter(); });
  search.addEventListener("input", filter);
  $("#reset").onclick = () => { search.value = ""; $(".filters button").click(); search.focus(); };
  document.addEventListener("keydown", e => {
    if (e.key === "/" && document.activeElement !== search && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault(); search.focus();
    }
    if (e.key === "Enter" && document.activeElement === search) $("#library").scrollIntoView();
  });
  function calculate() {
    const goalie = $('.segments button[aria-pressed="true"]').textContent === "Goalie";
    const played = Number($("#gp").value);
    $("#games").textContent = played;
    const gain = goalie ? 45 : 50, loss = goalie ? 30 : 50;
    for (const [id, needed] of [["up",gain],["down",loss]]) {
      const el = $("#"+id);
      el.classList.toggle("yes", played >= needed);
      el.textContent = played >= needed ? "Eligible" : "Ineligible";
      $("#"+id+"min").textContent = needed + " games";
    }
    const left = n => (n-played) + (n-played === 1 ? " more game" : " more games");
    $("#explain").textContent = played >= gain ? "Both minimums met. A change is still conditional." :
      !goalie ? left(gain) + " to reach both minimums." :
      played < loss ? left(loss) + " to qualify for a loss, " + left(gain) + " for a gain." :
      "Only a loss is possible here. " + left(gain) + " to qualify for a gain.";
  }
  if ($("#gp")) {
    radio(".segments button",calculate);
    $("#gp").addEventListener("input",calculate);
    calculate();
  }
  filter();
}
function lookupOffsets(data) {
  const res=$("#resource"), tab=$("#table"), col=$("#column"), box=$("#location");
  function update(){
    const tables=data[res.value], row=tables[tab.value];
    tab.max=Object.keys(tables).length-1;
    col.max=row ? row[6].length-1 : 0;
    box.replaceChildren();
    if(!row || !Object.hasOwn(row[6],col.value)){
      box.textContent=row ? "Select a column from 0 to "+col.max+"." : "Select a table from 0 to "+tab.max+".";
      return;
    }
    const [key,encoding,record,ptr,start,cas,sizes]=row;
    const width={u8:1,i8:1,i16:2,i32:4}[encoding];
    const jump=sizes.slice(0,Number(col.value)).reduce((s,v)=>s+v,0)*width;
    function line(label,value){
      const el=document.createElement("div"), name=document.createElement("span"), detail=document.createElement("b");
      el.className="result";
      name.textContent=label;
      detail.textContent=value;
      el.append(name,detail);
      box.append(el);
    }
    const offset=v=>v+" · 0x"+v.toString(16);
    line("Directory key",key);
    line("Elements", sizes[col.value]+" × "+encoding);
    line("BRK record",offset(record));
    line("BRK index",offset(ptr+Number(col.value)*2));
    line("BRK data",offset(start+jump));
    line("CAS 09 data",offset(cas+jump));
  }
  [res,tab,col].forEach(el=>el.addEventListener("input",update));
  update();
}
if($("#lookup") || location.pathname.split("/").pop().startsWith("raw")){
  $('.links a[href="findings.html"]').setAttribute("aria-current","page");
}
for(const pre of all("article pre")){
  const btn=document.createElement("button");
  btn.className="copy";
  btn.textContent="Copy";
  btn.onclick=async()=>{
    try{await navigator.clipboard.writeText(pre.querySelector("code")?.textContent ?? pre.textContent);btn.textContent="Copied";}
    catch{const range=document.createRange();range.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent="Selected";}
    setTimeout(()=>btn.textContent="Copy",1800);
  };
  const group=document.createElement("div");
  group.className="snippet";
  pre.replaceWith(group);group.append(btn,pre);
}
