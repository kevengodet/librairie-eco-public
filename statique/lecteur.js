// Chapitres et minutages : sauter dans la vidéo (ou le podcast), et écouter une critique seule.
"use strict";

const video = document.getElementById("video");
const audio = document.getElementById("audio");

function aller(secondes, lire) {
  if (video) {
    const adresse = new URL("https://geo.dailymotion.com/player.html");
    adresse.searchParams.set("video", video.dataset.video);
    adresse.searchParams.set("startTime", secondes);
    video.src = adresse;
  } else if (audio) {
    audio.src = audio.src.split("#")[0] + "#t=" + secondes;
    if (lire) audio.play().catch(() => {});
  }
}

for (const bouton of document.querySelectorAll("[data-aller]")) {
  bouton.addEventListener("click", () => {
    aller(Number(bouton.dataset.aller), true);
    document.querySelector(".ecran").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

const t = Number(new URLSearchParams(location.search).get("t"));
if ((video || audio) && Number.isInteger(t) && t > 0) aller(t, false);

// Une seule critique à la fois, arrêtée à la fin du passage.
let ecoute = null;
let enCours = null;

function arreter() {
  if (!ecoute) return;
  ecoute.pause();
  enCours.textContent = "▶ Écouter cette critique";
  ecoute = enCours = null;
}

for (const bouton of document.querySelectorAll(".ecouter")) {
  bouton.addEventListener("click", () => {
    const meme = enCours === bouton;
    arreter();
    if (meme) return;
    const { audio: source, debut, fin } = bouton.dataset;
    const son = new Audio(source + "#t=" + debut);
    ecoute = son;
    enCours = bouton;
    bouton.textContent = "■ Arrêter";
    son.addEventListener("timeupdate", () => { if (son === ecoute && son.currentTime >= Number(fin)) arreter(); });
    son.addEventListener("ended", arreter);
    son.play().catch(() => { if (son === ecoute) arreter(); });
  });
}
