const field = document.getElementById("q");
const counter = document.getElementById("count");
const cards = [...document.querySelectorAll("#list .card")];
const initial = counter.textContent;

function normalize(text) {
  return text.toLowerCase().replaceAll("œ", "oe").normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

const selects = [...document.querySelectorAll("#search select")];
const parameters = new URLSearchParams(location.search);

function filter() {
  const words = normalize(field.value).split(" ").filter(Boolean);
  const chosen = selects.filter((select) => select.value);
  let visible = 0;
  for (const card of cards) {
    // A card lists its shows and kinds of mention separated by spaces.
    const keep = words.every((word) => card.dataset.search.includes(word))
      && chosen.every(({ name, value }) => name === "theme" ? card.dataset.theme === value
        : card.dataset[name].split(" ").includes(value));
    card.hidden = !keep;
    if (keep) visible++;
  }
  if (!words.length && !chosen.length) counter.textContent = initial;
  else if (!visible) counter.textContent = "Aucun livre trouvé. Essayez avec moins de critères.";
  else counter.textContent = visible === 1 ? "1 livre trouvé" : `${visible} livres trouvés`;
}

field.value = parameters.get("q") ?? "";
for (const select of selects) {
  select.value = parameters.get(select.name) ?? "";
  select.addEventListener("change", filter);
}
field.addEventListener("input", filter);
document.getElementById("search").addEventListener("submit", (e) => e.preventDefault());
filter();
