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
    $("#count").textContent = count + (count === 1 ? " report" : " reports");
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
  radio(".segments button",calculate);
  $("#gp").addEventListener("input",calculate);
  calculate(); filter();
}
