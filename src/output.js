"use strict";

const tauri = window.__TAURI__;
const invoke = tauri?.core?.invoke;
const screen = document.getElementById("outputScreen");

const fallbackLive = {
  mode: "slide",
  item_index: 0,
  slide_index: 0,
  kind: "Panondang",
  title: "Output Proyektor",
  label: "Siap",
  text: "Menunggu operator…",
  church_name: "Gereja",
  theme: "navy",
  font_scale: 100
};

function paint(live) {
  const current = { ...fallbackLive, ...(live || {}) };
  screen.className =
    `screen output-screen theme-${current.theme || "navy"}` +
    (current.mode === "black" ? " black" : "");
  screen.style.setProperty("--font-scale", String((current.font_scale || 100) / 100));
  screen.replaceChildren();

  const content = document.createElement("div");
  content.className = "content";
  const kind = document.createElement("div");
  kind.className = "screen-kind";
  const body = document.createElement("div");
  body.className = "screen-body";

  if (current.mode === "logo") {
    kind.textContent = current.church_name || "Gereja";
    body.textContent = "✦";
  } else {
    kind.textContent = [current.kind, current.title].filter(Boolean).join(" • ");
    body.textContent = current.text || "";
  }

  content.append(kind, body);
  screen.append(content);
}

async function loadInitial() {
  paint(fallbackLive);
  try {
    if (invoke) {
      const live = await invoke("get_live");
      if (live) paint(live);
    } else {
      const saved = localStorage.getItem("panondang-live");
      if (saved) paint(JSON.parse(saved));
    }
  } catch (error) {
    console.error(error);
  }
}

if (tauri?.event?.listen) {
  tauri.event.listen("live-state", (event) => paint(event.payload));
}

if ("BroadcastChannel" in window) {
  const channel = new BroadcastChannel("panondang-live");
  channel.addEventListener("message", (event) => paint(event.data));
}

window.addEventListener("storage", (event) => {
  if (event.key === "panondang-live" && event.newValue) {
    try {
      paint(JSON.parse(event.newValue));
    } catch (error) {
      console.error(error);
    }
  }
});

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
    }
  } catch (error) {
    console.error(error);
  }
}

document.getElementById("fullscreen").addEventListener("click", toggleFullscreen);
screen.addEventListener("dblclick", toggleFullscreen);
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "f") toggleFullscreen();
});

loadInitial();
