// Chapters and timestamps: jump within the video (or the podcast), and play a single review.
"use strict";

const video = document.getElementById("video");
const audio = document.getElementById("audio");

function seek(seconds, play) {
  if (video) {
    const url = new URL("https://geo.dailymotion.com/player.html");
    url.searchParams.set("video", video.dataset.video);
    url.searchParams.set("startTime", seconds);
    video.src = url;
  } else if (audio) {
    audio.src = audio.src.split("#")[0] + "#t=" + seconds;
    if (play) audio.play().catch(() => {});
  }
}

for (const button of document.querySelectorAll("[data-seek]")) {
  button.addEventListener("click", () => {
    seek(Number(button.dataset.seek), true);
    document.querySelector(".screen").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

const t = Number(new URLSearchParams(location.search).get("t"));
if ((video || audio) && Number.isInteger(t) && t > 0) seek(t, false);

// One review at a time, stopped at the end of its passage.
let sound = null;
let active = null;

function stop() {
  if (!sound) return;
  sound.pause();
  active.textContent = "▶ Écouter cette critique";
  sound = active = null;
}

for (const button of document.querySelectorAll(".listen")) {
  button.addEventListener("click", () => {
    const same = active === button;
    stop();
    if (same) return;
    const { audio: source, start, end } = button.dataset;
    const player = new Audio(source + "#t=" + start);
    sound = player;
    active = button;
    button.textContent = "■ Arrêter";
    player.addEventListener("timeupdate", () => { if (player === sound && player.currentTime >= Number(end)) stop(); });
    player.addEventListener("ended", stop);
    player.play().catch(() => { if (player === sound) stop(); });
  });
}
