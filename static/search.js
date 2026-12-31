// The list of all books: filtered, sorted and drawn from books.json, a page at a time.
const form = document.getElementById("search");
const list = document.getElementById("list");
const counter = document.getElementById("count");
const more = document.getElementById("more");
const facets = ["theme", "show", "opinion", "year"];
const PAGE = 24;
let books = [];
let shown = PAGE;

function normalize(text) {
  return text.toLowerCase().replaceAll("œ", "oe").normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// The same stand-in as the cover macro of blocks.html.
function standIn(book) {
  const [name, ...rest] = book.title.split(" : ");
  const size = name.length > 60 ? " long" : name.length > 22 ? " medium" : "";
  const face = element("span", "face");
  face.append(element("span", `face-title${size}`, name));
  if (rest.length) face.append(element("span", "face-sub", rest.join(" : ")));
  face.append(element("span", "face-author", book.authors));
  const cover = element("span", "cover cover-empty");
  cover.setAttribute("aria-hidden", "true");
  cover.append(face);
  return cover;
}

function card(book) {
  const item = element("li", "card");
  const link = element("a");
  link.href = `${encodeURIComponent(book.id).replace(/^/, "../livre/")}/`;
  const frame = element("span", "frame");
  if (book.cover) {
    const image = element("img", "cover");
    image.src = `../covers/${encodeURIComponent(book.cover)}`;
    image.alt = `Couverture de ${book.title}`;
    image.loading = "lazy";
    frame.append(image);
  } else {
    frame.append(standIn(book));
  }
  link.append(frame, element("span", "card-title", book.title), element("span", "card-author", book.authors));
  if (book.show.length > 1) link.append(element("span", "card-price", `${book.show.length} émissions`));
  else if (book.price) link.append(element("span", "card-price", book.price));
  if (book.likes) {
    const likes = element("span", "card-likes");
    likes.append(document.getElementById("smiley").content.cloneNode(true), ` ${book.likes}`);
    link.append(likes);
  }
  item.append(link);
  return item;
}

// The boxes ticked in one facet add up; the facets narrow each other down.
function found() {
  const words = normalize(form.elements.q.value).split(" ").filter(Boolean);
  const chosen = facets.map((name) => [name, [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((box) => box.value)])
    .filter(([, values]) => values.length);
  const kept = books.filter((book) => words.every((word) => book.search.includes(word))
    && chosen.every(([name, values]) => values.some((value) => [book[name]].flat().includes(value))));
  const sort = form.elements.sort.value;
  if (sort !== "latest") kept.sort((a, b) => b[sort] - a[sort]);
  return kept;
}

function draw() {
  const kept = found();
  list.replaceChildren(...kept.slice(0, shown).map(card));
  more.hidden = kept.length <= shown;
  counter.textContent = kept.length === 0 ? "Aucun livre trouvé" : kept.length === 1 ? "1 livre" : `${kept.length} livres`;
}

function remember() {
  const parameters = new URLSearchParams();
  for (const [name, value] of new FormData(form)) if (value && !(name === "sort" && value === "latest")) parameters.append(name, value);
  history.replaceState(null, "", parameters.size ? `?${parameters}` : location.pathname);
}

const parameters = new URLSearchParams(location.search);
form.elements.q.value = parameters.get("q") ?? "";
if (parameters.has("sort")) form.elements.sort.value = parameters.get("sort");
for (const name of facets) {
  for (const box of form.querySelectorAll(`input[name="${name}"]`)) box.checked = parameters.getAll(name).includes(box.value);
}
if (matchMedia("(max-width: 52rem)").matches) form.querySelector("details.facets").open = false;

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", (event) => {
  if (event.target.id === "show-filter") {
    const wanted = normalize(event.target.value);
    for (const label of form.querySelectorAll(".show-choice")) label.hidden = !normalize(label.textContent).includes(wanted);
    return;
  }
  shown = PAGE;
  remember();
  draw();
});
more.addEventListener("click", () => {
  shown += PAGE;
  draw();
});
fetch("books.json").then((response) => response.json()).then((data) => {
  books = data;
  draw();
});
