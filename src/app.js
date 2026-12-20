"use strict";

const tauri = window.__TAURI__;
const invoke = tauri?.core?.invoke;
const channel = "BroadcastChannel" in window ? new BroadcastChannel("panondang-live") : null;

const uid = (prefix = "item") =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function sampleDatabase() {
  return {
    groups: [
      {
        id: "nyanyian-lokal",
        name: "Nyanyian Lokal",
        kind: "nyanyian",
        items: [
          {
            id: "lagu-contoh-lokal",
            title: "Nyanyian Contoh Lokal",
            subtitle: "Tambahkan lagu gereja sendiri di sini",
            slides: [
              { label: "Bait 1", text: "[Lirik bait 1 tampil di sini]" },
              { label: "Bait 2", text: "[Lirik bait 2 tampil di sini]" },
              { label: "Refrain", text: "[Refrain tampil di sini]" }
            ]
          }
        ]
      },
      {
        id: "kitab",
        name: "Kitab",
        kind: "kitab",
        items: [
          {
            id: "bacaan-contoh",
            title: "Bacaan Contoh",
            subtitle: "Tambahkan perikop atau ayat pilihan",
            slides: [
              { label: "Bagian 1", text: "[Isi ayat bagian pertama tampil di sini]" },
              { label: "Bagian 2", text: "[Isi ayat bagian kedua tampil di sini]" }
            ]
          }
        ]
      },
      {
        id: "background",
        name: "Background",
        kind: "background",
        items: []
      },
      {
        id: "musik",
        name: "Musik",
        kind: "musik",
        items: []
      }
    ]
  };
}

const sampleState = () => ({
  version: 2,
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
        kind: "Nyanyian Lokal",
        title: "Nyanyian Contoh Lokal",
        source: { type: "database", groupId: "nyanyian-lokal", itemId: "lagu-contoh-lokal" },
        selectedSlideIndexes: [0, 1, 2],
        slides: [
          { label: "Bait 1", text: "[Lirik bait 1 tampil di sini]" },
          { label: "Bait 2", text: "[Lirik bait 2 tampil di sini]" },
          { label: "Refrain", text: "[Refrain tampil di sini]" }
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
        slides: [{ label: "Pengumuman 1", text: "[Pengumuman pertama tampil di sini]" }]
      }
    ]
  },
  database: sampleDatabase(),
  settings: { churchName: "", theme: "navy", fontScale: 100 },
  selected: { item: 1, slide: 0 },
  selectedGroupId: "nyanyian-lokal",
  live: null
});


// --- Keamanan impor (Alpha 0.2.5) ---
// Semua berkas dari luar (backup, paket katalog, media) dianggap tidak
// tepercaya: batasi ukuran, periksa struktur, dan hanya terima jenis media
// yang aman ditampilkan. Teks selalu dirender lewat textContent.
const LIMITS = {
  backupBytes: 64 * 1024 * 1024,
  catalogueBytes: 64 * 1024 * 1024,
  mediaBytes: 25 * 1024 * 1024,
  scheduleItems: 500,
  slidesPerItem: 200,
  groups: 100,
  databaseItems: 5000,
  collections: 50,
  catalogueSongs: 20000,
  versesPerSong: 100,
  linesPerVerse: 50,
  titleChars: 300,
  labelChars: 120,
  textChars: 20000,
  mediaDataChars: 36 * 1024 * 1024
};
const THEMES = ["navy", "emerald", "maroon", "dawn", "contrast"];
const MEDIA_TYPES = [
  "image/png", "image/jpeg", "image/gif", "image/webp",
  "video/mp4", "video/webm",
  "audio/mpeg", "audio/ogg", "audio/wav", "audio/mp4", "audio/x-m4a"
];
const isText = (value, max) => typeof value === "string" && value.length <= max;
function safeTheme(theme) { return THEMES.includes(theme) ? theme : "navy"; }
function safeFontScale(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(140, Math.max(70, number)) : 100;
}
function safeMedia(mediaType, mediaData) {
  if (!MEDIA_TYPES.includes(mediaType) || typeof mediaData !== "string") return false;
  if (mediaData.length > LIMITS.mediaDataChars) return false;
  return mediaData.startsWith(`data:${mediaType};base64,`);
}
function validateSlide(slide) {
  if (!slide || typeof slide !== "object") throw new Error("Slide tidak valid");
  if (!isText(slide.label ?? "", LIMITS.labelChars)) throw new Error("Label slide terlalu panjang");
  if (!isText(slide.text ?? "", LIMITS.textChars)) throw new Error("Isi slide terlalu panjang");
  if (slide.mediaData != null && !safeMedia(slide.mediaType, slide.mediaData)) {
    throw new Error("Media pada slide tidak didukung atau tidak aman");
  }
}
function validateSlides(slides, allowEmpty = false) {
  if (!Array.isArray(slides) || (!allowEmpty && !slides.length) || slides.length > LIMITS.slidesPerItem) {
    throw new Error("Jumlah slide tidak valid");
  }
  slides.forEach(validateSlide);
}
function validateStateShape(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Format backup tidak dikenal");
  }
  if (parsed.version != null && ![1, 2].includes(parsed.version)) {
    throw new Error("Versi backup belum didukung");
  }
  const items = parsed.schedule?.items;
  if (!Array.isArray(items) || !items.length || items.length > LIMITS.scheduleItems) {
    throw new Error("Schedule pada backup tidak valid");
  }
  if (!isText(parsed.schedule.name ?? "", LIMITS.titleChars)) throw new Error("Nama schedule terlalu panjang");
  for (const item of items) {
    if (!item || typeof item !== "object") throw new Error("Item schedule tidak valid");
    if (!isText(item.id ?? "", LIMITS.labelChars) || !isText(item.kind ?? "", LIMITS.labelChars) ||
        !isText(item.title ?? "", LIMITS.titleChars)) throw new Error("Item schedule terlalu panjang");
    validateSlides(item.slides);
    if (item.overrideSlides != null) validateSlides(item.overrideSlides);
    if (item.selectedSlideIndexes != null &&
        (!Array.isArray(item.selectedSlideIndexes) ||
         item.selectedSlideIndexes.some((i) => !Number.isInteger(i) || i < 0 || i > LIMITS.slidesPerItem))) {
      throw new Error("Pilihan bait pada backup tidak valid");
    }
  }
  const groups = parsed.database?.groups;
  if (groups != null) {
    if (!Array.isArray(groups) || groups.length > LIMITS.groups) throw new Error("Database pada backup tidak valid");
    let total = 0;
    for (const group of groups) {
      if (!group || !isText(group.id ?? "", LIMITS.labelChars) ||
          !isText(group.name ?? "", LIMITS.titleChars) || !Array.isArray(group.items)) {
        throw new Error("Grup database tidak valid");
      }
      total += group.items.length;
      if (total > LIMITS.databaseItems) throw new Error("Isi database terlalu banyak");
      for (const entry of group.items) {
        if (!entry || !isText(entry.title ?? "", LIMITS.titleChars)) throw new Error("Isi database tidak valid");
        validateSlides(entry.slides, true);
      }
    }
  }
  return parsed;
}

let state = sampleState();
let saveTimer = null;
let catalogue = null;
let selectedCatalogue = null;
let inputStream = null;

const $ = (id) => document.getElementById(id);
const els = {
  scheduleName: $("scheduleName"),
  churchName: $("churchName"),
  theme: $("theme"),
  fontScale: $("fontScale"),
  search: $("search"),
  scheduleList: $("scheduleList"),
  groupList: $("groupList"),
  stageKind: $("stageKind"),
  stageTitle: $("stageTitle"),
  stageMeta: $("stageMeta"),
  slideGrid: $("slideGrid"),
  itemKind: $("itemKind"),
  itemTitle: $("itemTitle"),
  slideLabel: $("slideLabel"),
  slideText: $("slideText"),
  overrideBadge: $("overrideBadge"),
  preview: $("preview"),
  live: $("live"),
  saveStatus: $("saveStatus"),
  databaseSearch: $("databaseSearch"),
  databaseStrip: $("databaseStrip"),
  mediaMeta: $("mediaMeta"),
  catalogueModal: $("catalogueModal"),
  catalogueStatus: $("catalogueStatus"),
  catalogueCollection: $("catalogueCollection"),
  catalogueSearch: $("catalogueSearch"),
  catalogueResults: $("catalogueResults"),
  catalogueDetail: $("catalogueDetail"),
  inputDevice: $("inputDevice"),
  inputPreview: $("inputPreview"),
  audioPlayer: $("audioPlayer"),
  audioTitle: $("audioTitle")
};

function migrateState(parsed) {
  const base = sampleState();
  const migrated = { ...base, ...parsed, version: 2 };
  migrated.settings = { ...base.settings, ...(parsed.settings || {}) };
  migrated.settings.theme = safeTheme(migrated.settings.theme);
  migrated.settings.fontScale = safeFontScale(migrated.settings.fontScale);
  migrated.settings.churchName = isText(migrated.settings.churchName, LIMITS.titleChars)
    ? migrated.settings.churchName : "";
  migrated.selected = { ...base.selected, ...(parsed.selected || {}) };
  if (!migrated.database?.groups?.length) migrated.database = sampleDatabase();
  if (!migrated.selectedGroupId) migrated.selectedGroupId = migrated.database.groups[0].id;
  return migrated;
}

function currentItem() {
  return state.schedule.items[state.selected.item];
}

function findCatalogueSong(collectionId, songId) {
  const collection = catalogue?.collections?.find((item) => item.id === collectionId);
  const song = collection?.songs?.find((item) => item.id === songId);
  return collection && song ? { collection, song } : null;
}

function findDatabaseItem(groupId, itemId) {
  const group = state.database.groups.find((item) => item.id === groupId);
  const item = group?.items?.find((entry) => entry.id === itemId);
  return group && item ? { group, item } : null;
}

function verseLabel(verse, index) {
  if (verse.type === "reff" || verse.type === "refrain") return "Refrain";
  if (verse.label) return String(verse.label).replace(/:$/, "");
  if (verse.number) return `Bait ${verse.number}`;
  return `Bagian ${index + 1}`;
}

function sourceSlides(item) {
  if (item?.source?.type === "catalogue") {
    const found = findCatalogueSong(item.source.collectionId, item.source.songId);
    if (found) {
      return found.song.verses.map((verse, index) => ({
        label: verseLabel(verse, index),
        text: verse.lines.join("\n")
      }));
    }
  }
  if (item?.source?.type === "database") {
    const found = findDatabaseItem(item.source.groupId, item.source.itemId);
    if (found) return found.item.slides.map((slide) => ({ ...slide }));
  }
  return (item?.slides || []).map((slide) => ({ ...slide }));
}

function includedIndexes(item) {
  const total = sourceSlides(item).length;
  const selected = Array.isArray(item.selectedSlideIndexes)
    ? item.selectedSlideIndexes.filter((index) => index >= 0 && index < total)
    : Array.from({ length: total }, (_, index) => index);
  return selected.length ? [...new Set(selected)].sort((a, b) => a - b) : [0];
}

function effectiveSlides(item) {
  const source = sourceSlides(item);
  if (!Array.isArray(item.overrideSlides)) return source;
  return source.map((slide, index) => ({ ...slide, ...(item.overrideSlides[index] || {}) }));
}

function effectiveSlide(item, index) {
  return effectiveSlides(item)[index] || { label: "Slide", text: "" };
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
  const total = sourceSlides(currentItem()).length || 1;
  state.selected.slide = Math.min(Math.max(0, state.selected.slide || 0), total - 1);
  if (!state.database.groups.some((group) => group.id === state.selectedGroupId)) {
    state.selectedGroupId = state.database.groups[0]?.id;
  }
}

function makeLive(mode = "slide", extra = {}) {
  const item = currentItem();
  const slide = effectiveSlide(item, state.selected.slide);
  return {
    mode,
    item_index: state.selected.item,
    slide_index: state.selected.slide,
    kind: item.kind,
    title: item.title,
    label: slide.label || "",
    text: slide.text || "",
    church_name: state.settings.churchName || "Gereja",
    theme: state.settings.theme,
    font_scale: Number(state.settings.fontScale) || 100,
    media_type: slide.mediaType || null,
    media_data: slide.mediaData || null,
    input_device_id: extra.inputDeviceId || null
  };
}

function paintScreen(element, live) {
  const mediaOk = safeMedia(live.media_type, live.media_data);
  element.className =
    `screen theme-${safeTheme(live.theme)}` +
    (live.mode === "black" ? " black" : "") +
    (mediaOk ? " has-media" : "");
  element.style.setProperty("--font-scale", String(safeFontScale(live.font_scale) / 100));
  element.replaceChildren();

  if (mediaOk && live.media_type.startsWith("image/")) {
    const image = document.createElement("img");
    image.className = "media";
    image.src = live.media_data;
    image.alt = "";
    element.append(image);
  } else if (mediaOk && live.media_type.startsWith("video/")) {
    const video = document.createElement("video");
    video.className = "media";
    video.src = live.media_data;
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    element.append(video);
  }

  const content = document.createElement("div");
  content.className = "content";
  const kind = document.createElement("div");
  kind.className = "screen-kind";
  const body = document.createElement("div");
  body.className = "screen-body";

  if (live.mode === "logo") {
    kind.textContent = live.church_name || "Gereja";
    body.textContent = "✦";
  } else if (live.mode === "input") {
    kind.textContent = "Input Kamera";
    body.textContent = "●";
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
    const included = includedIndexes(item).length;
    const total = sourceSlides(item).length;
    meta.textContent =
      `${included} dari ${total} slide aktif` +
      (item.source ? " • database" : "") +
      (item.overrideSlides ? " • override" : "");
    button.append(kind, title, meta);
    button.addEventListener("click", () => {
      state.selected = { item: index, slide: includedIndexes(item)[0] || 0 };
      render();
      queueSave();
    });
    els.scheduleList.append(button);
  });
}

function allDatabaseGroups() {
  const catalogueGroups = (catalogue?.collections || []).map((collection) => ({
    id: `catalogue:${collection.id}`,
    name: `${collection.short} — ${collection.name}`,
    kind: "nyanyian",
    catalogueCollection: collection,
    items: collection.songs.map((song) => ({
      id: song.id,
      title: `${collection.short} ${song.number} — ${song.title}`,
      subtitle: `${song.verses.length} bait/bagian${song.key ? ` • ${song.key}` : ""}`,
      catalogue: { collection, song }
    }))
  }));
  return [...catalogueGroups, ...state.database.groups];
}

function renderGroups() {
  els.groupList.replaceChildren();
  for (const group of allDatabaseGroups()) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = group.id === state.selectedGroupId ? "active" : "";
    const kind = document.createElement("span");
    kind.className = "kind";
    kind.textContent = group.kind;
    const title = document.createElement("div");
    title.textContent = group.name;
    const meta = document.createElement("small");
    meta.textContent = `${group.items.length.toLocaleString("id-ID")} isi offline`;
    button.append(kind, title, meta);
    button.addEventListener("click", () => {
      state.selectedGroupId = group.id;
      renderGroups();
      renderDatabaseStrip();
      queueSave();
    });
    els.groupList.append(button);
  }
}

function renderStage() {
  const item = currentItem();
  const slides = effectiveSlides(item);
  const included = new Set(includedIndexes(item));
  els.stageKind.textContent = item.kind || "Schedule";
  els.stageTitle.textContent = item.title || "Tanpa judul";
  els.stageMeta.textContent =
    `${included.size} dari ${slides.length} slide aktif. ` +
    "Klik kartu untuk preview, klik dua kali untuk live, tombol ✓/× memilih bait yang dinyanyikan.";
  els.slideGrid.replaceChildren();

  slides.forEach((slide, index) => {
    const card = document.createElement("div");
    card.className =
      "slide-card" +
      (index === state.selected.slide ? " active" : "") +
      (included.has(index) ? "" : " excluded");
    card.tabIndex = 0;

    const screen = document.createElement("div");
    paintScreen(screen, {
      ...makeLive("slide"),
      slide_index: index,
      label: slide.label || "",
      text: slide.text || "",
      media_type: slide.mediaType || null,
      media_data: slide.mediaData || null
    });

    const foot = document.createElement("div");
    foot.className = "slide-card-foot";
    const label = document.createElement("strong");
    label.textContent = `${index + 1}. ${slide.label || `Slide ${index + 1}`}`;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "include-toggle";
    toggle.textContent = included.has(index) ? "✓" : "×";
    toggle.title = included.has(index) ? "Matikan bait ini" : "Aktifkan bait ini";
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const next = new Set(includedIndexes(item));
      if (next.has(index)) {
        if (next.size <= 1) return;
        next.delete(index);
      } else {
        next.add(index);
      }
      item.selectedSlideIndexes = [...next].sort((a, b) => a - b);
      state.selected.slide = index;
      render();
      queueSave();
    });
    foot.append(label, toggle);
    card.append(screen, foot);

    card.addEventListener("click", () => {
      state.selected.slide = index;
      render();
      queueSave();
    });
    card.addEventListener("dblclick", () => {
      state.selected.slide = index;
      render();
      publishLive("slide");
    });
    els.slideGrid.append(card);
  });
}

function renderEditor() {
  const item = currentItem();
  const slide = effectiveSlide(item, state.selected.slide);
  if (document.activeElement !== els.scheduleName) els.scheduleName.value = state.schedule.name;
  if (document.activeElement !== els.churchName) els.churchName.value = state.settings.churchName;
  els.theme.value = state.settings.theme;
  els.fontScale.value = state.settings.fontScale;
  if (document.activeElement !== els.itemKind) els.itemKind.value = item.kind;
  if (document.activeElement !== els.itemTitle) els.itemTitle.value = item.title;
  if (document.activeElement !== els.slideLabel) els.slideLabel.value = slide.label || "";
  if (document.activeElement !== els.slideText) els.slideText.value = slide.text || "";
  const overridden = Array.isArray(item.overrideSlides);
  els.overrideBadge.textContent = item.source
    ? overridden
      ? "Override schedule"
      : "Terhubung database"
    : "Item schedule lokal";
  els.overrideBadge.className = `badge${overridden ? " override" : ""}`;
  $("resetOverride").disabled = !overridden;
}

function databaseCard(group, entry) {
  const card = document.createElement("div");
  card.className = "database-card";
  const main = document.createElement("button");
  main.type = "button";
  main.style.cssText = "border:0;background:transparent;padding:0;text-align:left;justify-content:flex-start;flex-direction:column;align-items:stretch;width:100%";

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  const firstSlide = entry.slides?.[0];
  if (safeMedia(firstSlide?.mediaType, firstSlide?.mediaData) && firstSlide.mediaType.startsWith("image/")) {
    const image = document.createElement("img");
    image.src = firstSlide.mediaData;
    image.alt = "";
    thumb.append(image);
  } else if (safeMedia(firstSlide?.mediaType, firstSlide?.mediaData) && firstSlide.mediaType.startsWith("video/")) {
    const video = document.createElement("video");
    video.src = firstSlide.mediaData;
    video.muted = true;
    thumb.append(video);
  } else {
    thumb.textContent =
      group.kind === "musik" ? "♫" :
      group.kind === "background" ? "▦" :
      group.kind === "kitab" ? "✦" : "♪";
  }
  const title = document.createElement("strong");
  title.textContent = entry.title;
  const subtitle = document.createElement("small");
  subtitle.textContent = entry.subtitle || `${entry.slides?.length || 0} slide`;
  main.append(thumb, title, subtitle);
  main.addEventListener("click", () => addDatabaseEntryToSchedule(group, entry));
  card.append(main);

  if (!entry.catalogue) {
    const actions = document.createElement("div");
    actions.className = "row-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editDatabaseEntry(group, entry));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = "Hapus";
    remove.addEventListener("click", () => {
      group.items = group.items.filter((item) => item.id !== entry.id);
      render();
      queueSave();
    });
    actions.append(edit, remove);
    card.append(actions);
  }
  return card;
}

function renderDatabaseStrip() {
  const groups = allDatabaseGroups();
  const group = groups.find((item) => item.id === state.selectedGroupId) || groups[0];
  if (!group) return;
  state.selectedGroupId = group.id;
  const query = els.databaseSearch.value.trim().toLowerCase();
  const entries = group.items
    .filter((entry) => !query || `${entry.title} ${entry.subtitle || ""}`.toLowerCase().includes(query))
    .slice(0, 80);
  els.mediaMeta.textContent =
    `${group.name} • ${group.items.length.toLocaleString("id-ID")} isi offline` +
    (group.catalogueCollection ? " • klik lagu untuk memilih bait" : " • klik isi untuk menambah ke schedule");
  els.databaseStrip.replaceChildren();
  if (!entries.length) {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Belum ada isi. Tambahkan isi database atau impor gambar/video/musik.";
    els.databaseStrip.append(hint);
    return;
  }
  for (const entry of entries) els.databaseStrip.append(databaseCard(group, entry));
}

function render() {
  clampSelection();
  renderSchedule();
  renderGroups();
  renderStage();
  renderEditor();
  renderDatabaseStrip();
  paintScreen(els.preview, makeLive("slide"));
  paintScreen(els.live, state.live || makeLive("slide"));
}

async function saveNow() {
  els.saveStatus.textContent = "Menyimpan lokal…";
  const json = JSON.stringify(state);
  try {
    if (invoke) await invoke("save_state", { stateJson: json });
    else localStorage.setItem("panondang-state", json);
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

async function publishLive(mode = "slide", extra = {}) {
  state.live = makeLive(mode, extra);
  paintScreen(els.live, state.live);
  channel?.postMessage(state.live);
  try {
    localStorage.setItem("panondang-live", JSON.stringify(state.live));
  } catch (error) {
    console.warn("Live state terlalu besar untuk localStorage", error);
  }
  try {
    if (invoke) await invoke("publish_live", { live: state.live });
  } catch (error) {
    console.error(error);
  }
  queueSave();
}

function move(delta) {
  const flat = [];
  state.schedule.items.forEach((item, itemIndex) => {
    for (const slideIndex of includedIndexes(item)) flat.push([itemIndex, slideIndex]);
  });
  let position = flat.findIndex(
    ([itemIndex, slideIndex]) =>
      itemIndex === state.selected.item && slideIndex === state.selected.slide
  );
  if (position < 0) position = 0;
  position = Math.min(flat.length - 1, Math.max(0, position + delta));
  [state.selected.item, state.selected.slide] = flat[position];
  render();
  publishLive("slide");
}

function ensureOverride(item) {
  if (!Array.isArray(item.overrideSlides)) {
    item.overrideSlides = effectiveSlides(item).map((slide) => ({ ...slide }));
  }
  return item.overrideSlides;
}

function addScheduleItem(item) {
  state.schedule.items.splice(state.selected.item + 1, 0, item);
  state.selected = {
    item: state.selected.item + 1,
    slide: includedIndexes(item)[0] || 0
  };
  render();
  queueSave();
}

function addDatabaseEntryToSchedule(group, entry) {
  if (entry.catalogue) {
    selectedCatalogue = entry.catalogue;
    els.catalogueModal.hidden = false;
    renderCatalogueResults();
    renderCatalogueDetail();
    return;
  }
  if (group.kind === "musik") {
    playAudio(entry);
    return;
  }
  addScheduleItem({
    id: uid(),
    kind: group.name,
    title: entry.title,
    source: { type: "database", groupId: group.id, itemId: entry.id },
    selectedSlideIndexes: entry.slides.map((_, index) => index),
    slides: entry.slides.map((slide) => ({ ...slide }))
  });
}

function parseSlidesText(text) {
  const blocks = text.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  return blocks.map((block, index) => {
    const lines = block.split("\n");
    if (lines[0].startsWith("## ")) {
      return { label: lines[0].slice(3).trim(), text: lines.slice(1).join("\n").trim() };
    }
    return { label: `Bagian ${index + 1}`, text: block };
  });
}

function slidesToText(slides) {
  return slides
    .map((slide) => `## ${slide.label || "Bagian"}\n${slide.text || ""}`)
    .join("\n\n");
}

function editDatabaseEntry(group, entry) {
  const title = window.prompt("Judul database", entry.title);
  if (title === null) return;
  const subtitle = window.prompt("Keterangan database", entry.subtitle || "");
  if (subtitle === null) return;
  const text = window.prompt(
    "Isi database. Pisahkan slide/bait dengan baris kosong. Awali label dengan ##.",
    slidesToText(entry.slides)
  );
  if (text === null) return;
  entry.title = title.trim() || entry.title;
  entry.subtitle = subtitle.trim();
  entry.slides = parseSlidesText(text);
  render();
  queueSave();
}

function playAudio(entry) {
  const slide = entry.slides?.find((item) => safeMedia(item.mediaType, item.mediaData) && item.mediaType.startsWith("audio/"));
  if (!slide) return;
  els.audioPlayer.src = slide.mediaData;
  els.audioTitle.textContent = entry.title;
  els.audioPlayer.play().catch((error) => console.error(error));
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
  els.databaseSearch.addEventListener("input", renderDatabaseStrip);

  els.itemKind.addEventListener("input", () => {
    currentItem().kind = els.itemKind.value;
    renderSchedule();
    renderStage();
    paintScreen(els.preview, makeLive("slide"));
    queueSave();
  });
  els.itemTitle.addEventListener("input", () => {
    currentItem().title = els.itemTitle.value;
    renderSchedule();
    renderStage();
    paintScreen(els.preview, makeLive("slide"));
    queueSave();
  });
  els.slideLabel.addEventListener("input", () => {
    const item = currentItem();
    ensureOverride(item)[state.selected.slide].label = els.slideLabel.value;
    renderStage();
    renderEditor();
    queueSave();
  });
  els.slideText.addEventListener("input", () => {
    const item = currentItem();
    ensureOverride(item)[state.selected.slide].text = els.slideText.value;
    renderStage();
    renderEditor();
    paintScreen(els.preview, makeLive("slide"));
    queueSave();
  });
}

function bindActions() {
  $("addItem").addEventListener("click", () => {
    addScheduleItem({
      id: uid(),
      kind: "Item",
      title: "Item Baru",
      slides: [{ label: "Slide 1", text: "Isi slide" }]
    });
    els.itemTitle.focus();
    els.itemTitle.select();
  });
  $("deleteItem").addEventListener("click", () => {
    if (state.schedule.items.length <= 1) return;
    state.schedule.items.splice(state.selected.item, 1);
    state.selected.item = Math.max(0, state.selected.item - 1);
    state.selected.slide = includedIndexes(currentItem())[0] || 0;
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
    const override = ensureOverride(item);
    override.push({ label: `Slide ${override.length + 1}`, text: "Isi slide" });
    item.selectedSlideIndexes = [...includedIndexes(item), override.length - 1];
    state.selected.slide = override.length - 1;
    render();
    queueSave();
    els.slideText.focus();
    els.slideText.select();
  });
  $("deleteSlide").addEventListener("click", () => {
    const item = currentItem();
    const override = ensureOverride(item);
    if (override.length <= 1) return;
    override.splice(state.selected.slide, 1);
    item.selectedSlideIndexes = includedIndexes(item)
      .filter((index) => index !== state.selected.slide)
      .map((index) => index > state.selected.slide ? index - 1 : index);
    state.selected.slide = Math.max(0, state.selected.slide - 1);
    render();
    queueSave();
  });
  $("resetOverride").addEventListener("click", () => {
    delete currentItem().overrideSlides;
    render();
    queueSave();
  });

  $("addGroup").addEventListener("click", () => {
    const name = window.prompt("Nama grup database baru, mis. NKB, PKJ, Alkitab TB, Background Natal");
    if (!name?.trim()) return;
    const kindAnswer = window.prompt(
      "Jenis grup: nyanyian, kitab, background, atau musik",
      "nyanyian"
    );
    const kind = ["nyanyian", "kitab", "background", "musik"].includes(kindAnswer?.trim().toLowerCase())
      ? kindAnswer.trim().toLowerCase()
      : "nyanyian";
    const group = { id: uid("group"), name: name.trim(), kind, items: [] };
    state.database.groups.push(group);
    state.selectedGroupId = group.id;
    render();
    queueSave();
  });

  $("addDatabaseItem").addEventListener("click", () => {
    let group = state.database.groups.find((item) => item.id === state.selectedGroupId);
    if (!group) {
      group = state.database.groups[0];
      state.selectedGroupId = group.id;
    }
    const title = window.prompt(`Judul isi database ${group.name}`);
    if (!title?.trim()) return;
    const text = window.prompt(
      "Isi slide/bait/ayat. Pisahkan dengan baris kosong. Awali label dengan ##.",
      "## Bagian 1\nIsi tampil di sini"
    );
    if (text === null) return;
    group.items.push({
      id: uid("db"),
      title: title.trim(),
      subtitle: group.name,
      slides: parseSlidesText(text)
    });
    render();
    queueSave();
  });

  $("mediaFile").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > LIMITS.mediaBytes) {
      els.saveStatus.textContent = "Media lebih dari 25 MB belum didukung alpha";
      event.target.value = "";
      return;
    }
    if (!MEDIA_TYPES.includes(file.type)) {
      els.saveStatus.textContent = "Jenis media tidak didukung (pakai PNG/JPG/GIF/WebP, MP4/WebM, atau MP3/OGG/WAV)";
      event.target.value = "";
      return;
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const isAudio = file.type.startsWith("audio/");
    const groupKind = isAudio ? "musik" : "background";
    let group = state.database.groups.find((item) => item.kind === groupKind);
    if (!group) {
      group = { id: uid("group"), name: isAudio ? "Musik" : "Background", kind: groupKind, items: [] };
      state.database.groups.push(group);
    }
    group.items.push({
      id: uid("media"),
      title: file.name.replace(/\.[^.]+$/, ""),
      subtitle: file.type,
      slides: [{
        label: isAudio ? "Musik" : "Background",
        text: "",
        mediaType: file.type,
        mediaData: dataUrl
      }]
    });
    state.selectedGroupId = group.id;
    render();
    queueSave();
    event.target.value = "";
  });

  $("goLive").addEventListener("click", () => publishLive("slide"));
  $("black").addEventListener("click", () => publishLive("black"));
  $("logo").addEventListener("click", () => publishLive("logo"));
  $("next").addEventListener("click", () => move(1));
  $("previous").addEventListener("click", () => move(-1));

  $("openOutput").addEventListener("click", async () => {
    try {
      if (invoke) await invoke("open_output");
      else window.open("output.html", "panondang-output", "width=1280,height=720");
      await publishLive(state.live?.mode || "slide", {
        inputDeviceId: state.live?.input_device_id || null
      });
    } catch (error) {
      console.error(error);
      els.saveStatus.textContent = "Output gagal dibuka";
    }
  });

  $("checkUpdate").addEventListener("click", async () => {
    if (!invoke) {
      els.saveStatus.textContent = "Update hanya di aplikasi desktop";
      return;
    }
    const button = $("checkUpdate");
    button.disabled = true;
    els.saveStatus.textContent = "Mengecek update…";
    try {
      const version = await invoke("check_update");
      if (!version) {
        els.saveStatus.textContent = "Panondang sudah versi terbaru";
        return;
      }
      const approved = window.confirm(
        `Panondang ${version} tersedia. Unduh dan pasang sekarang? Aplikasi akan restart.`
      );
      if (!approved) {
        els.saveStatus.textContent = `Update ${version} tersedia`;
        return;
      }
      els.saveStatus.textContent = `Mengunduh update ${version}…`;
      await saveNow();
      await invoke("install_update");
    } catch (error) {
      console.error(error);
      els.saveStatus.textContent = "Cek update gagal / rilis belum tersedia";
    } finally {
      button.disabled = false;
    }
  });

  $("backup").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `panondang-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  });
  $("importFile").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > LIMITS.backupBytes) throw new Error("Berkas backup terlalu besar");
      const imported = validateStateShape(JSON.parse(await file.text()));
      state = migrateState(imported);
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

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target.matches("input, textarea, select") || target.isContentEditable) return;
    if (event.code === "Space" || event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") move(-1);
    else if (event.key === "Enter") publishLive("slide");
    else if (event.key.toLowerCase() === "b") publishLive("black");
    else if (event.key.toLowerCase() === "l") publishLive("logo");
  });
}

function catalogueSongCount() {
  return catalogue?.collections?.reduce(
    (total, collection) => total + collection.songs.length,
    0
  ) || 0;
}

function validateCatalogue(pack) {
  if (pack?.format !== "panondang-catalogue" || pack?.version !== 1) {
    throw new Error("Format paket katalog tidak dikenal");
  }
  if (!Array.isArray(pack.collections) || !pack.collections.length ||
      pack.collections.length > LIMITS.collections) {
    throw new Error("Paket katalog tidak berisi koleksi yang valid");
  }
  let totalSongs = 0;
  for (const collection of pack.collections) {
    if (!collection || !isText(collection.id, LIMITS.labelChars) ||
        !isText(collection.name, LIMITS.titleChars) ||
        !isText(collection.short, LIMITS.labelChars) ||
        !Array.isArray(collection.songs)) {
      throw new Error("Koleksi katalog tidak valid");
    }
    totalSongs += collection.songs.length;
    if (totalSongs > LIMITS.catalogueSongs) throw new Error("Paket katalog terlalu besar");
    for (const song of collection.songs) {
      if (!song || !isText(song.id, LIMITS.labelChars) ||
          !isText(song.number, LIMITS.labelChars) || !song.number ||
          !isText(song.title, LIMITS.titleChars) || !song.title ||
          !Array.isArray(song.verses) || !song.verses.length ||
          song.verses.length > LIMITS.versesPerSong) {
        throw new Error("Lagu katalog tidak valid");
      }
      for (const verse of song.verses) {
        if (!verse || !Array.isArray(verse.lines) || !verse.lines.length ||
            verse.lines.length > LIMITS.linesPerVerse ||
            verse.lines.some((line) => !isText(line, LIMITS.textChars))) {
          throw new Error("Bait katalog tidak valid");
        }
      }
    }
  }
}

function renderCatalogueStatus() {
  if (!catalogue) {
    els.catalogueStatus.textContent =
      "Belum ada paket lagu. Impor paket BN, BE, dan KJ sekali, lalu pencarian bekerja offline.";
    return;
  }
  const parts = catalogue.collections.map(
    (collection) => `${collection.short} ${collection.songs.length}`
  );
  els.catalogueStatus.textContent =
    `${catalogueSongCount().toLocaleString("id-ID")} lagu tersimpan lokal (${parts.join(" • ")}). ` +
    "Edit database lagu akan memengaruhi schedule yang terhubung.";
}

function catalogueMatches() {
  if (!catalogue) return [];
  const collectionId = els.catalogueCollection.value;
  const query = els.catalogueSearch.value.trim().toLowerCase();
  const results = [];
  for (const collection of catalogue.collections) {
    if (collectionId && collection.id !== collectionId) continue;
    for (const song of collection.songs) {
      const haystack =
        `${collection.short} ${song.number} ${song.title} ${song.original_title || ""}`.toLowerCase();
      if (!query || haystack.includes(query)) {
        results.push({ collection, song });
        if (results.length >= 100) return results;
      }
    }
  }
  return results;
}

async function saveCatalogue() {
  const json = JSON.stringify(catalogue);
  if (invoke) await invoke("save_catalogue", { catalogueJson: json });
  else localStorage.setItem("panondang-catalogue", json);
}

function renderCatalogueDetail() {
  els.catalogueDetail.replaceChildren();
  if (!selectedCatalogue) {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = catalogue
      ? "Pilih lagu untuk memilih bait, mengedit database, atau menambahkannya ke schedule."
      : "Impor paket katalog terlebih dahulu.";
    els.catalogueDetail.append(hint);
    return;
  }

  const { collection, song } = selectedCatalogue;
  const heading = document.createElement("h3");
  heading.textContent = `${collection.short} ${song.number} — ${song.title}`;
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = [
    collection.name,
    collection.language,
    song.key ? `Nada dasar ${song.key}` : "",
    song.original_title || ""
  ].filter(Boolean).join(" • ");
  els.catalogueDetail.append(heading, meta);

  const checkboxes = [];
  song.verses.forEach((verse, index) => {
    const label = document.createElement("label");
    label.className = "verse-choice";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = true;
    checkbox.dataset.index = String(index);
    checkboxes.push(checkbox);
    const content = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = verseLabel(verse, index);
    const text = document.createElement("p");
    text.textContent = verse.lines.join("\n");
    content.append(title, text);
    label.append(checkbox, content);
    els.catalogueDetail.append(label);
  });

  const add = document.createElement("button");
  add.type = "button";
  add.className = "primary catalogue-add";
  add.textContent = "Tambahkan bait terpilih ke schedule";
  add.addEventListener("click", () => {
    const chosen = checkboxes
      .filter((checkbox) => checkbox.checked)
      .map((checkbox) => Number(checkbox.dataset.index));
    if (!chosen.length) return;
    addScheduleItem({
      id: uid(),
      kind: `${collection.short} • ${collection.name}`,
      title: `${collection.short} ${song.number} — ${song.title}`,
      source: { type: "catalogue", collectionId: collection.id, songId: song.id },
      selectedSlideIndexes: chosen,
      slides: chosen.map((index) => ({
        label: verseLabel(song.verses[index], index),
        text: song.verses[index].lines.join("\n")
      }))
    });
    els.catalogueModal.hidden = true;
  });
  els.catalogueDetail.append(add);

  const editBox = document.createElement("div");
  editBox.className = "database-edit";
  const editTitle = document.createElement("h2");
  editTitle.textContent = "Edit Database Lagu";
  const titleLabel = document.createElement("label");
  titleLabel.textContent = "Judul";
  const titleInput = document.createElement("input");
  titleInput.value = song.title;
  titleLabel.append(titleInput);
  const versesLabel = document.createElement("label");
  versesLabel.textContent = "Bait / refrain";
  const versesInput = document.createElement("textarea");
  versesInput.rows = 12;
  versesInput.value = song.verses
    .map((verse, index) => `## ${verseLabel(verse, index)}\n${verse.lines.join("\n")}`)
    .join("\n\n");
  versesLabel.append(versesInput);
  const saveEdit = document.createElement("button");
  saveEdit.type = "button";
  saveEdit.textContent = "Simpan Edit Database";
  saveEdit.addEventListener("click", async () => {
    song.title = titleInput.value.trim() || song.title;
    song.verses = parseSlidesText(versesInput.value).map((slide) => {
      const refrain = /refrain|reff/i.test(slide.label);
      const number = slide.label.match(/\d+/)?.[0] || null;
      return {
        type: refrain ? "reff" : "bait",
        label: refrain ? "Ref:" : null,
        number: refrain ? null : number,
        lines: slide.text.split("\n").map((line) => line.trim()).filter(Boolean)
      };
    });
    try {
      await saveCatalogue();
      render();
      renderCatalogueResults();
      renderCatalogueDetail();
      els.catalogueStatus.textContent = "Database lagu tersimpan. Schedule terhubung sudah diperbarui.";
    } catch (error) {
      console.error(error);
      els.catalogueStatus.textContent = "Edit database gagal disimpan.";
    }
  });
  editBox.append(editTitle, titleLabel, versesLabel, saveEdit);
  els.catalogueDetail.append(editBox);
}

function renderCatalogueResults() {
  renderCatalogueStatus();
  els.catalogueResults.replaceChildren();
  if (!catalogue) {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Paket katalog belum diimpor ke PC ini.";
    els.catalogueResults.append(hint);
    renderCatalogueDetail();
    return;
  }
  const matches = catalogueMatches();
  if (!matches.length) {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Lagu tidak ditemukan.";
    els.catalogueResults.append(hint);
    return;
  }
  for (const match of matches) {
    const { collection, song } = match;
    const button = document.createElement("button");
    button.type = "button";
    button.className =
      selectedCatalogue?.collection.id === collection.id &&
      selectedCatalogue?.song.id === song.id ? "active" : "";
    const kind = document.createElement("span");
    kind.className = "kind";
    kind.textContent = `${collection.short} ${song.number}`;
    const title = document.createElement("div");
    title.textContent = song.title;
    const meta = document.createElement("small");
    meta.textContent = `${song.verses.length} bait/bagian${song.key ? ` • ${song.key}` : ""}`;
    button.append(kind, title, meta);
    button.addEventListener("click", () => {
      selectedCatalogue = match;
      renderCatalogueResults();
      renderCatalogueDetail();
    });
    els.catalogueResults.append(button);
  }
}

async function loadCatalogue() {
  try {
    const json = invoke
      ? await invoke("load_catalogue")
      : localStorage.getItem("panondang-catalogue");
    if (json) {
      const pack = JSON.parse(json);
      validateCatalogue(pack);
      catalogue = pack;
    }
  } catch (error) {
    console.error(error);
  }
  render();
  renderCatalogueResults();
}

function bindCatalogue() {
  $("openCatalogue").addEventListener("click", () => {
    els.catalogueModal.hidden = false;
    renderCatalogueResults();
    els.catalogueSearch.focus();
  });
  $("closeCatalogue").addEventListener("click", () => {
    els.catalogueModal.hidden = true;
  });
  els.catalogueModal.addEventListener("click", (event) => {
    if (event.target === els.catalogueModal) els.catalogueModal.hidden = true;
  });
  els.catalogueCollection.addEventListener("change", renderCatalogueResults);
  els.catalogueSearch.addEventListener("input", renderCatalogueResults);
  $("catalogueFile").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > LIMITS.catalogueBytes) throw new Error("Paket katalog terlalu besar");
      els.catalogueStatus.textContent = "Mengimpor katalog ke PC ini…";
      const json = await file.text();
      const pack = JSON.parse(json);
      validateCatalogue(pack);
      catalogue = pack;
      await saveCatalogue();
      selectedCatalogue = null;
      render();
      renderCatalogueResults();
      renderCatalogueDetail();
    } catch (error) {
      console.error(error);
      els.catalogueStatus.textContent =
        "Impor katalog gagal. Pastikan berkasnya paket katalog Panondang yang benar.";
    } finally {
      event.target.value = "";
    }
  });
}

async function refreshInputs(requestPermission = false) {
  if (!navigator.mediaDevices?.enumerateDevices) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Input kamera tidak didukung";
    els.inputDevice.replaceChildren(option);
    return;
  }
  try {
    if (requestPermission) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      stream.getTracks().forEach((track) => track.stop());
    }
    const devices = (await navigator.mediaDevices.enumerateDevices())
      .filter((device) => device.kind === "videoinput");
    els.inputDevice.replaceChildren();
    if (!devices.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "Belum ada kamera terdeteksi";
      els.inputDevice.append(option);
      return;
    }
    devices.forEach((device, index) => {
      const option = document.createElement("option");
      option.value = device.deviceId;
      option.textContent = device.label || `Kamera / HDMI Capture ${index + 1}`;
      els.inputDevice.append(option);
    });
  } catch (error) {
    console.error(error);
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Izin kamera belum diberikan";
    els.inputDevice.replaceChildren(option);
  }
}

async function startInputPreview() {
  stopInputPreview();
  const deviceId = els.inputDevice.value;
  inputStream = await navigator.mediaDevices.getUserMedia({
    video: deviceId ? { deviceId: { exact: deviceId } } : true,
    audio: false
  });
  els.inputPreview.srcObject = inputStream;
  await refreshInputs(false);
  if (deviceId) els.inputDevice.value = deviceId;
}

function stopInputPreview() {
  inputStream?.getTracks().forEach((track) => track.stop());
  inputStream = null;
  els.inputPreview.srcObject = null;
}

function bindInput() {
  $("refreshInputs").addEventListener("click", () => refreshInputs(true));
  $("startInput").addEventListener("click", async () => {
    try {
      await startInputPreview();
    } catch (error) {
      console.error(error);
      els.saveStatus.textContent = "Input kamera gagal dibuka";
    }
  });
  $("showInput").addEventListener("click", async () => {
    try {
      if (!inputStream) await startInputPreview();
      await publishLive("input", { inputDeviceId: els.inputDevice.value || null });
    } catch (error) {
      console.error(error);
      els.saveStatus.textContent = "Input kamera gagal ditampilkan";
    }
  });
  $("stopInput").addEventListener("click", stopInputPreview);
  navigator.mediaDevices?.addEventListener?.("devicechange", () => refreshInputs(false));
  refreshInputs(false);
}

async function loadState() {
  try {
    const json = invoke
      ? await invoke("load_state")
      : localStorage.getItem("panondang-state");
    if (json) {
      const parsed = JSON.parse(json);
      if (parsed?.schedule?.items?.length) state = migrateState(validateStateShape(parsed));
    }
  } catch (error) {
    console.error(error);
  }
  clampSelection();
  if (!state.live) state.live = makeLive("slide");
  render();
  els.saveStatus.textContent = invoke ? "Data lokal dimuat" : "Mode browser";
}

function bindMenu() {
  const button = $("menuButton");
  const menu = $("mainMenu");
  if (!button || !menu) return;
  const setOpen = (open) => {
    menu.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
  };
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(menu.hidden);
  });
  menu.addEventListener("click", () => setOpen(false));
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !menu.contains(event.target) && event.target !== button) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      setOpen(false);
      button.focus();
    }
  });
}

bindMenu();
bindEditor();
bindActions();
bindCatalogue();
bindInput();
loadState();
loadCatalogue();
