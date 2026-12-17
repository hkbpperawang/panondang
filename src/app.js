"use strict";

const tauri = window.__TAURI__;
const invoke = tauri?.core?.invoke;
const channel = "BroadcastChannel" in window ? new BroadcastChannel("panondang-live") : null;

const sampleState = () => ({
  schedule: {
    name: "Ibadah Minggu",
    items: [
      {
        id: "pembuka",
        kind: "Pembuka",
        title: "Selamat Datang",
        slides: [
          { label: "Sampul", text: "Selamat Datang\nIbadah Minggu" },
          { label: "Awal ibadah", text: "Mohon telepon genggam\ndinonaktifkan selama ibadah" }
        ]
      },
      {
        id: "lagu-contoh",
        kind: "Lagu • Koleksi contoh",
        title: "Nyanyian Contoh",
        slides: [
          { label: "Bait 1", text: "[Lirik bait 1 tampil di sini]\nHuruf besar, terbaca dari belakang" },
          { label: "Bait 2", text: "[Lirik bait 2 tampil di sini]" },
          { label: "Refrain", text: "[Refrain tampil di sini]" }
        ]
      },
      {
        id: "bacaan",
        kind: "Bacaan Alkitab",
        title: "Bacaan Contoh",
        slides: [
          { label: "Bagian 1", text: "[Isi ayat bagian pertama tampil di sini]" },
          { label: "Bagian 2", text: "[Isi ayat bagian kedua tampil di sini]" }
        ]
      },
      {
        id: "firman",
        kind: "Firman / Khotbah",
        title: "Tema Ibadah",
        slides: [
          { label: "Tema", text: "TEMA IBADAH\ntampil di sini" },
          { label: "Nats", text: "[Referensi nats tampil di sini]" }
        ]
      },
      {
        id: "pengumuman",
        kind: "Pengumuman",
        title: "Pengumuman Gereja",
        slides: [
          { label: "Pengumuman 1", text: "[Pengumuman pertama tampil di sini]" }
        ]
      }
    ]
  },
  settings: {
    churchName: "",
    theme: "navy",
    fontScale: 100
  },
  selected: { item: 1, slide: 0 },
  live: null
});

let state = sampleState();
let saveTimer = null;

const $ = (id) => document.getElementById(id);
const els = {
  scheduleName: $("scheduleName"),
  churchName: $("churchName"),
  theme: $("theme"),
  fontScale: $("fontScale"),
  search: $("search"),
  scheduleList: $("scheduleList"),
  slideList: $("slideList"),
  itemKind: $("itemKind"),
  itemTitle: $("itemTitle"),
  slideLabel: $("slideLabel"),
  slideText: $("slideText"),
  preview: $("preview"),
  live: $("live"),
  saveStatus: $("saveStatus")
};

function uid() {
  return `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function currentItem() {
  return state.schedule.items[state.selected.item];
}

function currentSlide() {
  return currentItem()?.slides[state.selected.slide];
}

function clampSelection() {
  if (!state.schedule.items.length) {
    state.schedule.items.push({
      id: uid(),
      kind: "Item",
      title: "Item Baru",
      slides: [{ label: "Slide 1", text: "Isi slide" }]
    });
  }
  state.selected.item = Math.min(
    Math.max(0, state.selected.item || 0),
    state.schedule.items.length - 1
  );
  const item = currentItem();
  if (!item.slides.length) item.slides.push({ label: "Slide 1", text: "Isi slide" });
  state.selected.slide = Math.min(
    Math.max(0, state.selected.slide || 0),
    item.slides.length - 1
  );
}

function makeLive(mode = "slide") {
  const item = currentItem();
  const slide = currentSlide();
  return {
    mode,
    item_index: state.selected.item,
    slide_index: state.selected.slide,
    kind: item.kind,
    title: item.title,
    label: slide.label,
    text: slide.text,
    church_name: state.settings.churchName || "Gereja",
    theme: state.settings.theme,
    font_scale: Number(state.settings.fontScale) || 100
  };
}

function paintScreen(element, live) {
  element.className = `screen theme-${live.theme || "navy"}${live.mode === "black" ? " black" : ""}`;
  element.style.setProperty("--font-scale", String((live.font_scale || 100) / 100));
  element.replaceChildren();

  const content = document.createElement("div");
  content.className = "content";
  const kind = document.createElement("div");
  kind.className = "screen-kind";
  const body = document.createElement("div");
  body.className = "screen-body";

  if (live.mode === "logo") {
    kind.textContent = live.church_name || "Gereja";
    body.textContent = "✦";
  } else {
    kind.textContent = [live.kind, live.title].filter(Boolean).join(" • ");
    body.textContent = live.text || "";
  }

  content.append(kind, body);
  element.append(content);
}

function renderSchedule() {
  const query = els.search.value.trim().toLowerCase();
  els.scheduleList.replaceChildren();

  state.schedule.items.forEach((item, index) => {
    const haystack = `${item.kind} ${item.title}`.toLowerCase();
    if (query && !haystack.includes(query)) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = index === state.selected.item ? "active" : "";

    const kind = document.createElement("span");
    kind.className = "kind";
    kind.textContent = item.kind || "Item";
    const title = document.createElement("div");
    title.textContent = item.title || "Tanpa judul";
    const meta = document.createElement("small");
    meta.textContent = `${item.slides.length} slide`;

    button.append(kind, title, meta);
    button.addEventListener("click", () => {
      state.selected = { item: index, slide: 0 };
      render();
      queueSave();
    });
    els.scheduleList.append(button);
  });
}

function renderSlides() {
  const item = currentItem();
  els.slideList.replaceChildren();

  item.slides.forEach((slide, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = index === state.selected.slide ? "active" : "";

    const label = document.createElement("strong");
    label.textContent = slide.label || `Slide ${index + 1}`;
    const preview = document.createElement("small");
    preview.textContent = slide.text;

    button.append(label, preview);
    button.addEventListener("click", () => {
      state.selected.slide = index;
      render();
      queueSave();
    });
    button.addEventListener("dblclick", () => {
      state.selected.slide = index;
      render();
      publishLive("slide");
    });
    els.slideList.append(button);
  });
}

function renderEditor() {
  const item = currentItem();
  const slide = currentSlide();
  if (document.activeElement !== els.scheduleName) els.scheduleName.value = state.schedule.name;
  if (document.activeElement !== els.churchName) els.churchName.value = state.settings.churchName;
  els.theme.value = state.settings.theme;
  els.fontScale.value = state.settings.fontScale;
  if (document.activeElement !== els.itemKind) els.itemKind.value = item.kind;
  if (document.activeElement !== els.itemTitle) els.itemTitle.value = item.title;
  if (document.activeElement !== els.slideLabel) els.slideLabel.value = slide.label;
  if (document.activeElement !== els.slideText) els.slideText.value = slide.text;
}

function render() {
  clampSelection();
  renderSchedule();
  renderSlides();
  renderEditor();
  paintScreen(els.preview, makeLive("slide"));
  paintScreen(els.live, state.live || makeLive("slide"));
}

async function saveNow() {
  els.saveStatus.textContent = "Menyimpan lokal…";
  const json = JSON.stringify(state);
  try {
    if (invoke) {
      await invoke("save_state", { stateJson: json });
    } else {
      localStorage.setItem("panondang-state", json);
    }
    els.saveStatus.textContent = "Tersimpan lokal";
  } catch (error) {
    console.error(error);
    els.saveStatus.textContent = "Gagal menyimpan";
  }
}

function queueSave() {
  els.saveStatus.textContent = "Ada perubahan…";
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(saveNow, 350);
}

async function publishLive(mode = "slide") {
  state.live = makeLive(mode);
  paintScreen(els.live, state.live);
  channel?.postMessage(state.live);
  localStorage.setItem("panondang-live", JSON.stringify(state.live));
  try {
    if (invoke) await invoke("publish_live", { live: state.live });
  } catch (error) {
    console.error(error);
  }
  queueSave();
}

function move(delta) {
  const flat = state.schedule.items.flatMap((item, itemIndex) =>
    item.slides.map((_, slideIndex) => [itemIndex, slideIndex])
  );
  let position = flat.findIndex(
    ([itemIndex, slideIndex]) =>
      itemIndex === state.selected.item && slideIndex === state.selected.slide
  );
  position = Math.min(flat.length - 1, Math.max(0, position + delta));
  [state.selected.item, state.selected.slide] = flat[position];
  render();
  publishLive("slide");
}

function bindEditor() {
  els.scheduleName.addEventListener("input", () => {
    state.schedule.name = els.scheduleName.value;
    queueSave();
  });
  els.churchName.addEventListener("input", () => {
    state.settings.churchName = els.churchName.value;
    if (state.live?.mode === "logo") publishLive("logo");
    queueSave();
  });
  els.theme.addEventListener("change", () => {
    state.settings.theme = els.theme.value;
    render();
    publishLive(state.live?.mode || "slide");
  });
  els.fontScale.addEventListener("input", () => {
    state.settings.fontScale = Number(els.fontScale.value);
    render();
    publishLive(state.live?.mode || "slide");
  });
  els.search.addEventListener("input", renderSchedule);
  els.itemKind.addEventListener("input", () => {
    currentItem().kind = els.itemKind.value;
    renderSchedule();
    paintScreen(els.preview, makeLive("slide"));
    queueSave();
  });
  els.itemTitle.addEventListener("input", () => {
    currentItem().title = els.itemTitle.value;
    renderSchedule();
    paintScreen(els.preview, makeLive("slide"));
    queueSave();
  });
  els.slideLabel.addEventListener("input", () => {
    currentSlide().label = els.slideLabel.value;
    renderSlides();
    queueSave();
  });
  els.slideText.addEventListener("input", () => {
    currentSlide().text = els.slideText.value;
    renderSlides();
    paintScreen(els.preview, makeLive("slide"));
    queueSave();
  });
}

function bindActions() {
  $("addItem").addEventListener("click", () => {
    state.schedule.items.splice(state.selected.item + 1, 0, {
      id: uid(),
      kind: "Item",
      title: "Item Baru",
      slides: [{ label: "Slide 1", text: "Isi slide" }]
    });
    state.selected = { item: state.selected.item + 1, slide: 0 };
    render();
    queueSave();
    els.itemTitle.focus();
    els.itemTitle.select();
  });

  $("deleteItem").addEventListener("click", () => {
    if (state.schedule.items.length <= 1) return;
    state.schedule.items.splice(state.selected.item, 1);
    state.selected.item = Math.max(0, state.selected.item - 1);
    state.selected.slide = 0;
    render();
    queueSave();
  });

  const moveItem = (delta) => {
    const from = state.selected.item;
    const to = from + delta;
    if (to < 0 || to >= state.schedule.items.length) return;
    [state.schedule.items[from], state.schedule.items[to]] =
      [state.schedule.items[to], state.schedule.items[from]];
    state.selected.item = to;
    render();
    queueSave();
  };
  $("moveItemUp").addEventListener("click", () => moveItem(-1));
  $("moveItemDown").addEventListener("click", () => moveItem(1));

  $("addSlide").addEventListener("click", () => {
    const item = currentItem();
    item.slides.splice(state.selected.slide + 1, 0, {
      label: `Slide ${item.slides.length + 1}`,
      text: "Isi slide"
    });
    state.selected.slide += 1;
    render();
    queueSave();
    els.slideText.focus();
    els.slideText.select();
  });

  $("deleteSlide").addEventListener("click", () => {
    const item = currentItem();
    if (item.slides.length <= 1) return;
    item.slides.splice(state.selected.slide, 1);
    state.selected.slide = Math.max(0, state.selected.slide - 1);
    render();
    queueSave();
  });

  $("goLive").addEventListener("click", () => publishLive("slide"));
  $("black").addEventListener("click", () => publishLive("black"));
  $("logo").addEventListener("click", () => publishLive("logo"));
  $("next").addEventListener("click", () => move(1));
  $("previous").addEventListener("click", () => move(-1));

  $("openOutput").addEventListener("click", async () => {
    try {
      if (invoke) {
        await invoke("open_output");
      } else {
        window.open("output.html", "panondang-output", "width=1280,height=720");
      }
      await publishLive(state.live?.mode || "slide");
    } catch (error) {
      console.error(error);
      els.saveStatus.textContent = "Output gagal dibuka";
    }
  });

  $("backup").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `panondang-backup-${date}.json`;
    link.click();
    URL.revokeObjectURL(url);
  });

  $("importFile").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      if (!imported?.schedule?.items?.length) throw new Error("Format backup tidak dikenal");
      state = imported;
      clampSelection();
      render();
      await saveNow();
      await publishLive(state.live?.mode || "slide");
    } catch (error) {
      console.error(error);
      els.saveStatus.textContent = "Impor gagal";
    } finally {
      event.target.value = "";
    }
  });

  $("resetSample").addEventListener("click", async () => {
    state = sampleState();
    render();
    await saveNow();
    await publishLive("slide");
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target.matches("input, textarea, select") || target.isContentEditable) return;
    if (event.code === "Space" || event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") {
      move(-1);
    } else if (event.key === "Enter") {
      publishLive("slide");
    } else if (event.key.toLowerCase() === "b") {
      publishLive("black");
    } else if (event.key.toLowerCase() === "l") {
      publishLive("logo");
    }
  });
}

async function loadState() {
  try {
    let json = null;
    if (invoke) {
      json = await invoke("load_state");
    } else {
      json = localStorage.getItem("panondang-state");
    }
    if (json) {
      const parsed = JSON.parse(json);
      if (parsed?.schedule?.items?.length) state = parsed;
    }
  } catch (error) {
    console.error(error);
  }
  clampSelection();
  if (!state.live) state.live = makeLive("slide");
  render();
  els.saveStatus.textContent = invoke ? "Data lokal dimuat" : "Mode browser";
}

bindEditor();
bindActions();
loadState();
