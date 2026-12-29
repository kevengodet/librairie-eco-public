const field = document.getElementById("q");
const counter = document.getElementById("count");
const cards = [...document.querySelectorAll("#list .card")];
const initial = counter.textContent;

function normalize(text) {
  return text.toLowerCase().replaceAll("œ", "oe").normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function filter() {
  const words = normalize(field.value).split(" ").filter(Boolean);
  let visible = 0;
  for (const card of cards) {
    const keep = words.every((word) => card.dataset.search.includes(word));
    card.hidden = !keep;
    if (keep) visible++;
  }
  if (!words.length) counter.textContent = initial;
  else if (!visible) counter.textContent = "Aucun livre trouvé. Essayez avec le seul nom de l'auteur.";
  else counter.textContent = visible === 1 ? "1 livre trouvé" : `${visible} livres trouvés`;
}

field.value = new URLSearchParams(location.search).get("q") ?? "";
field.addEventListener("input", filter);
document.getElementById("search").addEventListener("submit", (e) => e.preventDefault());
filter();
