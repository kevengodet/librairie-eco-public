const champ = document.getElementById("q");
const compte = document.getElementById("compte");
const cartes = [...document.querySelectorAll("#liste .carte")];
const initial = compte.textContent;

function normaliser(texte) {
  return texte.toLowerCase().replaceAll("œ", "oe").normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function filtrer() {
  const mots = normaliser(champ.value).split(" ").filter(Boolean);
  let visibles = 0;
  for (const carte of cartes) {
    const garde = mots.every((mot) => carte.dataset.recherche.includes(mot));
    carte.hidden = !garde;
    if (garde) visibles++;
  }
  if (!mots.length) compte.textContent = initial;
  else if (!visibles) compte.textContent = "Aucun livre trouvé. Essayez avec le seul nom de l'auteur.";
  else compte.textContent = visibles === 1 ? "1 livre trouvé" : `${visibles} livres trouvés`;
}

champ.value = new URLSearchParams(location.search).get("q") ?? "";
champ.addEventListener("input", filtrer);
document.getElementById("recherche").addEventListener("submit", (e) => e.preventDefault());
filtrer();
