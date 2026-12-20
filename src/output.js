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
  font_scale: 100,
  media_type: null,
  media_data: null,
  input_device_id: null
};


const THEMES = ["navy", "emerald", "maroon", "dawn", "contrast"];
const MEDIA_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp", "video/mp4", "video/webm"];
function safeMedia(mediaType, mediaData) {
  return MEDIA_TYPES.includes(mediaType) && typeof mediaData === "string" &&
    mediaData.length <= 36 * 1024 * 1024 &&
    mediaData.startsWith(`data:${mediaType};base64,`);
}

let inputStream = null;
let inputDeviceId = null;

async function paint(live) {
  const current = { ...fallbackLive, ...(live || {}) };
  screen.className =
    `screen output-screen theme-${current.theme || "navy"}` +
    (current.mode === "black" ? " black" : "") +
    (current.media_data || current.mode === "input" ? " has-media" : "");
  screen.style.setProperty("--font-scale", String((current.font_scale || 100) / 100));
  screen.replaceChildren();

  if (current.mode !== "input" && inputStream) {
    inputStream.getTracks().forEach((track) => track.stop());
    inputStream = null;
    inputDeviceId = null;
  }

  if (current.mode === "input") {
    const video = document.createElement("video");
    video.className = "media";
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    screen.append(video);
    try {
      if (!inputStream || inputDeviceId !== current.input_device_id) {
        inputStream?.getTracks().forEach((track) => track.stop());
        inputStream = await navigator.mediaDevices.getUserMedia({
          video: current.input_device_id
            ? { deviceId: { exact: current.input_device_id } }
            : true,
          audio: false
        });
        inputDeviceId = current.input_device_id;
      }
      video.srcObject = inputStream;
    } catch (error) {
      console.error(error);
    }
    return;
  }

  if (mediaOk && current.media_type.startsWith("image/")) {
    const image = document.createElement("img");
    image.className = "media";
    image.src = current.media_data;
    image.alt = "";
    screen.append(image);
  } else if (mediaOk && current.media_type.startsWith("video/")) {
    const video = document.createElement("video");
    video.className = "media";
    video.src = current.media_data;
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    screen.append(video);
  }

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
