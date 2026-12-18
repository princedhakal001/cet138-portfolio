"use strict";
const $ = (selector) => document.querySelector(selector);
const rooms = [...document.querySelectorAll(".room")];
const picker = $("#demo-picker");
const demoWork = $("#demo-work");
const menu = $("#navigation");
let selectedRoom = rooms[0];
const landing = [$("#entrance"), $("#map"), $("#about")];

function choose(group, active) {
  group
    .querySelectorAll("button")
    .forEach((button) => button.setAttribute("aria-pressed", button === active));
}

$("#menu").onclick = () => menu.showModal();
document.querySelectorAll("dialog").forEach((panel) => {
  panel.onclick = (event) => {
    if (event.target.closest("a,.dismiss") || event.target === panel) panel.close();
  };
});
$(".skip").onclick = (event) => {
  event.preventDefault();
  $("#main").focus();
};
rooms.forEach((room, i) => {
  const topic = room.getAttribute("aria-label");
  $(".directory").insertAdjacentHTML(
    "beforeend",
    `<a href="#${room.id}"><small>0${i + 1}</small> ${topic}</a>`,
  );
  const next = rooms[i + 1];
  room.insertAdjacentHTML(
    "beforeend",
    `<nav aria-label="Room navigation"><a href="#map">← Exhibitions</a>
    <a href="#${next ? next.id : "about"}">${next ? next.querySelector("h1").textContent : "Exit & about"} →</a></nav>`,
  );
});

function returnWork() {
  if (demoWork.firstElementChild) {
    selectedRoom.querySelector(":scope > details").before(demoWork.firstElementChild);
  }
}
function showDemo(room) {
  returnWork();
  selectedRoom = room;
  choose(picker, picker.querySelector(`[data-room="${room.id}"]`));
  $("#demo-title").textContent = room.querySelector("h1").textContent;
  $("#demo-room").href = "#" + room.id;
  demoWork.append(room.querySelector(".experiment"));
  reportGrid();
  measureTile();
}

picker.querySelectorAll("button").forEach((button) => {
  button.setAttribute("aria-controls", "demo-stage");
  button.onclick = () => {
    showDemo(document.getElementById(button.dataset.room));
    window.scrollTo(0, 0);
  };
});
$("#next-demo").onclick = () => {
  showDemo(rooms[(rooms.indexOf(selectedRoom) + 1) % rooms.length]);
  $("#demo-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
};

function navHighlight(id) {
  document.querySelectorAll(".topbar nav a").forEach((link) => {
    if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function updateScroll() {
  if ($("#entrance").hidden) return;
  const nearEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const active = landing.filter((page) => page.getBoundingClientRect().top <= innerHeight * 0.36).pop();
  navHighlight(nearEnd ? "about" : (active || landing[0]).id);
}
function visit() {
  const target = document.getElementById(location.hash.slice(1));
  const current = target?.matches("main > section") ? target : landing[0];
  const isHome = landing.includes(current);
  document
    .querySelectorAll("main > section")
    .forEach((page) => (page.hidden = isHome ? !landing.includes(page) : page !== current));
  if (current === $("#demos")) showDemo(selectedRoom);
  else {
    returnWork();
    if (rooms.includes(current)) selectedRoom = current;
  }
  document.title = (isHome ? "OFFSCRIPT®" : current.querySelector("h1").textContent) + " — Prince Dhakal";
  navHighlight(current.id);
  if (location.hash) {
    current.tabIndex = -1;
    current.focus({ preventScroll: true });
  }
  if (isHome && current !== landing[0]) current.scrollIntoView();
  else window.scrollTo(0, 0);
  reportGrid();
  measureTile();
}
window.addEventListener("hashchange", visit);
window.addEventListener("scroll", updateScroll, { passive: true });

document.querySelectorAll("#collection [data-room-link]").forEach((link) => {
  const roomLink = document.querySelector(`#floor-scene [data-room="${link.dataset.roomLink}"]`);
  const updateHighlight = () => {
    roomLink.classList.toggle("is-lit", link.matches(":hover, :focus-visible"));
  };
  for (const event of ["pointerenter", "pointerleave", "focus", "blur"]) {
    link.addEventListener(event, updateHighlight);
  }
});

const source = $("#source");
const scope = $("#scope");
const file = $("#source-file");
function displayCode() {
  const name = file.value;
  const text = gallerySource[name];
  const number = rooms.indexOf(selectedRoom) + 1;
  const start = name === "index.html" ? `<section hidden id="${selectedRoom.id}"` : `00${number}.`;
  const end = name === "index.html" ? "</section>" : `00${number + 1}.`;
  const at = text.indexOf(start);
  if (scope.getAttribute("aria-pressed") === "true" && at >= 0) {
    const stop = text.indexOf(end, at + 1);
    const beginLine = text.lastIndexOf("\n", at) + 1;
    const last =
      name === "index.html" ? stop + end.length : stop < 0 ? text.length : text.lastIndexOf("\n", stop);
    $("#listing").textContent = text.slice(beginLine, last).trimEnd();
  } else $("#listing").textContent = text;
  $("#copy-note").textContent =
    scope.getAttribute("aria-pressed") === "true"
      ? selectedRoom.getAttribute("aria-label")
      : "Complete file";
  $("#listing").parentNode.scrollTop = 0;
}
file.onchange = displayCode;
scope.onclick = () => {
  scope.setAttribute("aria-pressed", scope.getAttribute("aria-pressed") !== "true");
  displayCode();
};
document.querySelectorAll(".code-btn").forEach(
  (button) =>
    (button.onclick = () => {
      const inside = $("#entrance").hidden;
      scope.hidden = !inside;
      scope.setAttribute("aria-pressed", inside);
      file.value =
        !inside || selectedRoom.id === "html"
          ? "index.html"
          : selectedRoom.id === "css"
            ? "style.css"
            : "script.js";
      displayCode();
      source.showModal();
    }),
);
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#listing").textContent);
    $("#copy-note").textContent = "Copied to clipboard.";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren($("#listing"));
    $("#copy-note").textContent = "Code selected. Press Ctrl+C or ⌘C to copy.";
  }
};
document.querySelectorAll(".read-btn").forEach(
  (button) =>
    (button.onclick = () => {
      const copy = selectedRoom.querySelector(":scope > details").cloneNode(true);
      copy.querySelector("summary").remove();
      $("#reader-topic").textContent = selectedRoom.getAttribute("aria-label");
      $("#reader article").replaceChildren(...copy.children);
      $("#reader").showModal();
      $("#reader").scrollTop = 0;
    }),
);

const theme = $("#theme");
function setTheme(light) {
  document.documentElement.classList.toggle("light", light);
  theme.setAttribute("aria-pressed", light);
}
try {
  setTheme(localStorage.getItem("offscript-paper") === "light");
} catch {}
theme.onclick = () => {
  const light = theme.getAttribute("aria-pressed") !== "true";
  setTheme(light);
  try {
    localStorage.setItem("offscript-paper", light ? "light" : "dark");
  } catch {}
};

const sculptures = [
  ["Epikouros", "248475", "epi", 800, "translate(100 -62) rotate(11 300 365) scale(.91)"],
  ["Displacement", "248895", "youth", 775, "translate(52 -99) rotate(-13 332 393) scale(1.12)"],
  ["Athena", "251476", "athena", 800, "translate(123 -78) rotate(-9 275 395) scale(.92)"],
];
let slide = 0;
function showSlide(step) {
  slide = (slide + step + sculptures.length) % sculptures.length;
  const [name, id, clip, height, transform] = sculptures[slide];
  $("#stone").innerHTML =
    `<image href="assets/${id}.jpg" width="600" height="${height}" transform="${transform}" clip-path="url(#${clip})"/>`;
  $("#caption").textContent = `Fig. 0${slide + 1}   /   ${name}`;
}
$(".sculpture").onclick = (event) => {
  const button = event.currentTarget;
  const restored = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", restored);
  button.title = restored ? "Split sculpture" : "Reassemble sculpture";
};
$("#prev").onclick = () => showSlide(-1);
$("#next").onclick = () => showSlide(1);
showSlide(0);

let audio;
const sound = $("#sound");
sound.onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    const gain = audio.createGain();
    gain.gain.value = 0.023;
    gain.connect(audio.destination);
    for (const hz of [110, 164.81, 220.3, 261.63]) {
      const tone = audio.createOscillator();
      tone.frequency.value = hz;
      tone.connect(gain);
      tone.start();
    }
  }
  const on = sound.getAttribute("aria-pressed") !== "true";
  if (on) await audio.resume();
  else await audio.suspend();
  sound.setAttribute("aria-pressed", on);
  sound.title = on ? "Mute gallery" : "Play gallery sound";
};

// 001. Full stack architecture
{
  const levels = ["Frontend", "Web server", "Backend", "Database"];
  const elevation = (level) => 139 + 116 * level;
  const stone = ["#e9e4d8", "#aaa698", "#5b5851"];
  const glass = ["#87877e", "#393a36", "#242421"];
  const red = ["#fd896d", "#db533a", "#8b3828"];

  function block(x, y, width, depth, height, lift = 0, paint = stone) {
    const top = 0.35 * (x + y) - lift - height;
    const u = width,
      v = depth,
      a = 0.35 * u,
      b = 0.35 * v;
    return `<g transform="translate(${x - y} ${top})">
      <path fill="${paint[0]}" d="M0 0l${u} ${a} -${v} ${b} -${u} -${a}Z"/>
      <path fill="${paint[1]}" d="M-${v} ${b}l${u} ${a}v${height}l-${u} -${a}Z"/>
      <path fill="${paint[2]}" d="M${u} ${a}l-${v} ${b}v${height}l${v} -${b}Z"/>
    </g>`;
  }
  function structure(level) {
    let plan = block(-92, -92, 184, 184, 9, -9);
    if (level === 0) {
      plan += block(-77, -62, 143, 110, 57, 0, glass);
      for (let i = 0; i <= 14; i++) plan += block(-78 + 10 * i, 48, 2, 5, 57);
      for (let i = 0; i <= 10; i++) plan += block(66, -56 + 10 * i, 4, 2, 57);
      plan += block(-86, -78, 166, 145, 6, 57);
      plan += block(-52, -41, 98, 65, 3, 63, glass);
      for (let i = 0; i < 9; i++) plan += block(-48 + 11 * i, -41, 2, 65, 2, 66);
      plan += block(-10, 54, 26, 23, 4, 0, red);
    } else if (level === 1) {
      plan += block(-13, -89, 26, 177, 2, 0, red);
      for (let y = -70; y <= 70; y += 28) {
        plan += block(-55, y, 12, 9, 55);
        plan += block(43, y, 12, 9, 55);
        plan += block(-55, y, 110, 9, 9, 55);
      }
    } else if (level === 2) {
      plan += block(-65, -76, 132, 69, 53, 0, glass);
      for (let x = -70; x <= 58; x += 8) plan += block(x, -36, 4, 47, 55);
      for (let i = 0; i < 9; i++) plan += block(-26, 11 + 8 * i, 58, 8, 50 - 5.4 * i);
      plan += block(52, 19, 22, 57, 35, 0, red);
    } else {
      for (let y = -76; y < 60; y += 53) {
        plan += block(-70, y, 139, 32, 50, 0, glass);
        for (let h = 0; h <= 50; h += 10) plan += block(-74, y - 3, 147, 38, 3, h);
      }
    }
    return plan;
  }
  for (let n = 3; n >= 0; n--) {
    $("#stack-floors").insertAdjacentHTML(
      "beforeend",
      `
      <g id="stack-floor-${n}" transform="translate(224 ${elevation(n)})">
        ${structure(n)}
        <path class="stack-rim" fill="#635f55" d="M-184 7L0 71.4 184 7v4L0 75.4 -184 11Z"/>
        <path d="M184 4h45" stroke="#eae6dc" />
        <circle cx="214" cy="0" r="4" fill="#eae6dc"/>
        <text x="243" y="9">${levels[n]}</text>
      </g>`,
    );
  }

  const catalogue = new Map([
    [1, "Displacement"],
    [2, "Epikouros"],
    [3, "Athena"],
  ]);
  const saved = new Set();
  function handle(method, id) {
    if (method === "GET") return [200, { ids: [...saved] }];
    if (!catalogue.has(id)) return [404, { error: "Unknown work" }];
    if (method === "POST") {
      if (saved.has(id)) return [409, { error: "Already saved" }];
      saved.add(id);
      return [201, { saved: id }];
    }
    if (!saved.delete(id)) return [404, { error: "Not saved" }];
    return [200, { removed: id }];
  }

  const method = $("#stack-method"),
    work = $("#stack-choice");
  const run = $("#stack-run"),
    step = $("#stack-step");
  const path = [0, 1, 2, 3, 2, 1, 0];
  let position = -1,
    timer = null,
    status,
    body;

  function prepare() {
    position = -1;
    work.disabled = method.value === "GET";
    const suffix = method.value === "DELETE" ? "/" + work.value : "";
    const payload = method.value === "POST" ? '\n{"workId":' + work.value + "}" : "";
    $("#stack-query").textContent = method.value + " /api/collection" + suffix + payload;
    $("#stack-phase").textContent = "Ready";
    $("#stack-note").textContent = "Run the full journey or select Step to inspect each floor.";
    $("#stack-reply").textContent = "Awaiting response";
    displayFloor(0);
    displaySaved();
  }
  function displayFloor(n) {
    levels.forEach((_, i) => $("#stack-floor-" + i).classList.toggle("stack-lit", i === n));
    $("#stack-packet").style.transform = `translate(438px, ${elevation(n)}px)`;
  }
  function displaySaved() {
    const names = [...saved].map((id) => catalogue.get(id)).join(", ");
    $("#stack-saved").textContent = "Saved (" + saved.size + "/3) · " + (names || "Empty collection");
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    run.textContent = position < 0 ? "Run" : "Resume";
    step.disabled = false;
  }
  function advance() {
    if (position < 0) {
      method.disabled = work.disabled = true;
      $("#stack-reply").textContent = "Awaiting response";
    }
    const floor = path[++position];
    displayFloor(floor);
    if (position === 3) [status, body] = handle(method.value, Number(work.value));
    if (position === 5) $("#stack-reply").textContent = "HTTP " + status + "\n" + JSON.stringify(body);
    const notes = [
      "The browser sends the " + method.value + " request.",
      "The web server routes the path to the collection API.",
      "The backend selects a handler for this method.",
      status >= 400
        ? "The record check fails. Nothing changes."
        : method.value === "GET"
          ? "The database reads the stored IDs."
          : "The database updates the collection.",
      "The backend encodes the result as JSON.",
      "The web server sends HTTP " + status + " and the response body.",
      body?.error || "The frontend displays the updated collection.",
    ];
    $("#stack-phase").textContent = position + 1 + " / 7 · " + levels[floor];
    $("#stack-note").textContent = notes[position];
    if (position === path.length - 1) {
      displaySaved();
      position = -1;
      pause();
      method.disabled = false;
      work.disabled = method.value === "GET";
    } else if (timer === null) run.textContent = "Resume";
  }
  run.onclick = () => {
    if (timer !== null) return pause();
    run.textContent = "Pause";
    step.disabled = true;
    timer = setInterval(advance, 900);
    advance();
  };
  step.onclick = advance;
  method.onchange = work.onchange = prepare;
  $("#stack-reset").onclick = () => {
    pause();
    saved.clear();
    method.disabled = false;
    method.value = "POST";
    work.value = "1";
    prepare();
    run.textContent = "Run";
  };
  prepare();
}

// 002. HTML poster editor
const poster = $("#poster");
const labelForm = $("#label-form");
$("#poster a").onclick = () => {
  $("#credits").open = true;
};
const caption = $("#work-text");
const nameField = $("#work-name");
const parts = [...["h2", "p", "img", "a"].map((tag) => poster.querySelector(tag)), labelForm];
function inspect(i) {
  const part = parts[i];
  $(".label-studio .selected")?.classList.remove("selected");
  $("#markup").textContent = part.outerHTML;
  part.classList.add("selected");
  choose($("#tags"), $("#tags").children[i]);
}
[...$("#tags").children].forEach((button, i) => {
  button.onclick = () => inspect(i);
  if (i < 3) parts[i].onclick = () => inspect(i);
});
labelForm.oninput = () => {
  caption.setCustomValidity("");
  $("#label-status").textContent = "";
};
labelForm.onsubmit = (event) => {
  event.preventDefault();
  const text = caption.value.trim();
  if (text.length < 8) {
    caption.setCustomValidity("Use at least eight characters after trimming spaces.");
    caption.reportValidity();
    return;
  }
  parts[0].textContent = nameField.value.trim();
  parts[1].textContent = text;
  $("#label-status").textContent = "Poster updated locally.";
  inspect(1);
};
labelForm.onreset = () => {
  caption.setCustomValidity("");
  parts[0].textContent = nameField.defaultValue;
  parts[1].textContent = caption.defaultValue;
  $("#label-status").textContent = "Original label restored.";
  inspect(0);
};
inspect(0);

// 003. CSS live print studio
const sheet = document.createElement("style");
document.head.append(sheet);
const tiles = $("#print");
const boxSwitch = $("#boxes");
function measureTile() {
  if (!tiles.offsetWidth) return;
  const tile = tiles.firstElementChild;
  const style = getComputedStyle(tile);
  const pad = parseFloat(style.paddingLeft);
  const width = tile.getBoundingClientRect().width;
  $("#measure").textContent =
    `One tile · ${(width - 2 * pad - 4).toFixed(1)}px content + ${2 * pad}px padding + 4px border = ${width.toFixed(1)}px`;
}
function paint() {
  const ink = $("#ink").value;
  const rgb = ink.match(/[a-f0-9]{2}/gi).map((pair) => parseInt(pair, 16) / 255);
  const light = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * light[0] + 0.7152 * light[1] + 0.0722 * light[2];
  const show = boxSwitch.getAttribute("aria-pressed") === "true";
  document.querySelectorAll("#styles output").forEach((output) => {
    const id = output.getAttribute("for");
    output.value = $("#" + id).value + (id === "radius" ? "%" : "px");
  });
  const tracks = Number($("#cols").value);
  const gapShare = (Number($("#gap").value) * (tracks - 1)) / tracks;
  const occupied = 2 * Number($("#pad").value) + 4 + gapShare;
  sheet.textContent = `#print {
  display: grid;
  grid-template-columns: repeat(${$("#cols").value}, minmax(0, 1fr));
  gap: ${$("#gap").value}px;
}
#print span {
  box-sizing: border-box;
  aspect-ratio: 1;
  font-size: min(${tracks === 4 ? 14 : 32}cqw, calc(${100 / tracks}cqw - ${occupied}px));
  padding: ${$("#pad").value}px;
  border: 2px solid ${show ? "#eae6dc" : "transparent"};
  border-radius: ${$("#radius").value}%;
  background: ${ink};
  background-clip: ${show ? "content-box" : "border-box"};
  color: ${luminance > 0.179 ? "#000000" : "#ffffff"};
  font-family: ${$("#face").value};
}`;
  $("#rules").textContent = sheet.textContent;
  measureTile();
}
$("#styles").oninput = paint;
boxSwitch.onclick = () => {
  boxSwitch.setAttribute("aria-pressed", boxSwitch.getAttribute("aria-pressed") !== "true");
  paint();
};
$("#styles").onreset = () => {
  boxSwitch.setAttribute("aria-pressed", "false");
  setTimeout(paint, 0);
};
window.addEventListener("resize", measureTile);
paint();

// 004. Bootstrap collection
const works = [
  [
    45434,
    "Under the Wave off Kanagawa",
    "Katsushika Hokusai",
    "ca. 1830–32",
    "Print",
    "Cresting wave above fishing boats and distant Mount Fuji",
  ],
  [
    248475,
    "Marble head of Epikouros",
    "Roman",
    "2nd century CE",
    "Sculpture",
    "Bearded marble portrait of Epikouros",
  ],
  [
    436535,
    "Wheat Field with Cypresses",
    "Vincent van Gogh",
    "1889",
    "Painting",
    "Windswept golden field beneath a swirling blue sky",
  ],
  [
    399996,
    "Elevation of the Pantheon",
    "Anonymous",
    "1549",
    "Architecture",
    "A detailed elevation of the Roman temple",
  ],
  [
    251476,
    "Marble head and torso of Athena",
    "Roman",
    "1st–2nd century CE",
    "Sculpture",
    "Athena in a deeply folded garment",
  ],
  [
    36490,
    "South Wind, Clear Sky",
    "Katsushika Hokusai",
    "ca. 1830–32",
    "Print",
    "Red Mount Fuji against a blue sky",
  ],
  [
    392948,
    "The Great Hall, Bank of England",
    "Thomas Rowlandson",
    "1808",
    "Architecture",
    "A crowd in a bright vaulted hall",
  ],
  [10497, "The Oxbow", "Thomas Cole", "1836", "Painting", "The Connecticut River after a storm"],
  [
    755151,
    "Pantheon Rome",
    "Anonymous, Italian",
    "ca. 1530–50",
    "Architecture",
    "Cutaway drawing of a domed temple",
  ],
  [436575, "View of Toledo", "El Greco", "ca. 1599–1600", "Painting", "Hillside city beneath dark clouds"],
  [248895, "Marble head of a youth", "Roman", "117–161 CE", "Sculpture", "Marble portrait with wavy hair"],
  [
    37094,
    "Sudden Shower over Shin-Ōhashi Bridge and Atake",
    "Utagawa Hiroshige",
    "1857",
    "Print",
    "People crossing a bridge in heavy rain",
  ],
];
const row = $("#mosaic .row");
const autoClasses = row.className;
const picked = new Set();
const shortlist = $("#shortlist");
const modal = $("#object-modal");
let currentWork;
const metUrl = (id) => "https://www.metmuseum.org/art/collection/search/" + id;
for (const [id, title] of works) {
  $("#credits-list").insertAdjacentHTML("beforeend", `<li><a href="${metUrl(id)}">${title}</a></li>`);
}

function reportGrid() {
  if (!row.offsetWidth || !row.firstElementChild) return;
  const shown = row.querySelector(".col:not([hidden])");
  const columns = shown ? Math.round(row.offsetWidth / shown.offsetWidth) : 0;
  const visible = row.querySelectorAll(".col:not([hidden])").length;
  const rows = visible ? Math.ceil(visible / columns) : 0;
  $("#count").textContent = visible
    ? `${innerWidth}px viewport · ${visible} ${visible === 1 ? "work" : "works"} · ${columns} columns · ${rows} ${rows === 1 ? "row" : "rows"}`
    : "No matching works";
  $("#gridCode").textContent = `<div class="container-fluid px-0">
  <div class="${row.className}">
    <div class="col">
      <button data-bs-toggle="modal" data-bs-target="#object-modal">…</button>
    </div>
    <!-- Repeat the column for each artwork -->
  </div>
</div>`;
}
function filterWall() {
  const group = $("#filter").value;
  const query = $("#work-search").value.trim().toLocaleLowerCase();
  const onlySaved = shortlist.getAttribute("aria-pressed") === "true";
  [...row.children].forEach((cell, i) => {
    const [id, title, artist, , type] = works[i];
    cell.hidden =
      (group !== "All works" && group !== type) ||
      (onlySaved && !picked.has(id)) ||
      !`${title} ${artist}`.toLocaleLowerCase().includes(query);
    cell.querySelector("button").classList.toggle("saved", picked.has(id));
  });
  $("#empty").hidden = !!row.querySelector(".col:not([hidden])");
  shortlist.textContent = `My selection (${picked.size})`;
  reportGrid();
}
works.forEach(([id, title], i) => {
  row.insertAdjacentHTML(
    "beforeend",
    `<div class="col">
    <button class="fragment" data-bs-toggle="modal" data-bs-target="#object-modal" data-index="${i}">
      <img src="assets/${id}.jpg" alt="" loading="lazy">
      <span>${title}</span>
    </button></div>`,
  );
});
function saveLabel() {
  $("#save-work").textContent = picked.has(currentWork) ? "Remove from selection" : "Add to selection";
  $("#save-work").setAttribute("aria-pressed", picked.has(currentWork));
}
modal.addEventListener("show.bs.modal", (event) => {
  const [id, title, artist, date, type, description] = works[event.relatedTarget.dataset.index];
  currentWork = id;
  $("#object-title").textContent = title;
  $("#object-photo").src = `assets/${id}.jpg`;
  $("#object-photo").alt = description;
  $("#object-info").textContent = `${artist} · ${date} · ${type}`;
  $("#object-link").href = metUrl(id);
  saveLabel();
});
$("#save-work").onclick = () => {
  if (picked.has(currentWork)) picked.delete(currentWork);
  else picked.add(currentWork);
  saveLabel();
};
modal.addEventListener("hidden.bs.modal", () => {
  filterWall();
  if (!document.activeElement?.offsetWidth || document.activeElement === document.body) shortlist.focus();
});
$("#filter").onchange = filterWall;
$("#work-search-form").onsubmit = (event) => {
  event.preventDefault();
  filterWall();
};
$("#work-search-form").onreset = () => setTimeout(filterWall, 0);
shortlist.onclick = () => {
  shortlist.setAttribute("aria-pressed", shortlist.getAttribute("aria-pressed") !== "true");
  filterWall();
};
$("#layouts").onclick = (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const n = parseInt(button.textContent);
  row.className = n ? "row row-cols-" + n + " g-2" : autoClasses;
  choose($("#layouts"), button);
  reportGrid();
};
window.addEventListener("resize", reportGrid);
filterWall();

// 005. JavaScript art generator
{
  const generator = $("#generator");
  const phrase = $("#phrase");
  const drawing = $("#drawing");
  const mode = $("#art-mode");
  const ink = $("#art-ink");
  const flip = $("#flip");
  let currentText = "OFFSCRIPT";
  let inverted = false;

  function hash(text) {
    let seed = 7;
    for (const letter of text) {
      seed = (seed * 31 + letter.codePointAt(0)) % 1000003;
    }
    return seed;
  }

  function shape(name, attributes) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(attributes)) {
      node.setAttribute(key, value);
    }
    drawing.append(node);
  }

  function draw() {
    const seed = hash(currentText);
    const phase = (((seed * 137.508) % 360) * Math.PI) / 180;
    const tone = ink.value;
    const paper = inverted ? "#eae6dc" : "#10100f";
    const line = inverted ? "#171715" : "#eae6dc";
    const { sin, cos, round } = Math;
    drawing.replaceChildren();
    shape("rect", { width: 960, height: 448, fill: paper });

    if (mode.value === "Orbit") {
      shape("circle", { cx: 620 + 70 * cos(phase), cy: 172, r: 133, fill: tone });
      for (let i = 0; i < 180; i++) {
        const t = i / 179;
        const a = 2 * Math.PI * t;
        const x = 197 + 566 * t;
        const y = 224 + 42 * sin(a + phase);
        const tilt = round(45 * sin(a + phase) + t * (345 + (seed % 145)));
        shape("ellipse", {
          cx: x,
          cy: y,
          rx: 152 + 17 * sin(2 * a),
          ry: 47 + 15 * cos(3 * a + phase),
          transform: `rotate(${tilt} ${x} ${y})`,
          stroke: line,
          "stroke-opacity": 0.75,
          "stroke-width": 1.25,
          fill: "none",
        });
      }
    } else if (mode.value === "Strata") {
      shape("circle", { cx: 480 + 204 * cos(phase), cy: 158, r: 113, fill: tone });
      for (let i = 0; i < 58; i++) {
        let d = "M-10 455";
        for (let x = -10; x <= 970; x += 10) {
          const a = x / 118 + phase + i * 0.052;
          const y = 197 + i * 6 + 49 * sin(a) + 23 * cos(a * 2.1 - i * 0.094) + 11 * sin(x / 35 + i * 0.12);
          d += ` L${x} ${round(y)}`;
        }
        shape("path", {
          d: d + " L970 455Z",
          stroke: i % 14 === 10 ? tone : line,
          "stroke-width": 1.25,
          fill: paper,
        });
      }
    } else {
      for (let i = 0; i < 30; i++) {
        const x = 58 + i * 27;
        const y = round(140 + 73 * sin(phase + i * 0.22) + 14 * cos(i * 0.7));
        const h = round(159 + 34 * cos(i * 0.36 + phase));
        const ridge = y - 33;
        shape("polygon", {
          points: `${x},${y} ${x + 38},${ridge} ${x + 38},${ridge + h} ${x},${y + h}`,
          fill: i % 12 < 4 ? tone : line,
          stroke: paper,
        });
        shape("polygon", {
          points: `${x + 38},${ridge} ${x + 60},${y} ${x + 60},${y + h} ${x + 38},${ridge + h}`,
          fill: paper,
          stroke: line,
        });
      }
    }

    drawing.setAttribute("aria-label", mode.value + " print, seed " + seed);
    $("#result").textContent = `“${currentText}” · ${mode.value} · Seed ${seed}`;
  }

  generator.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = phrase.value.trim();
    if (!text || text.length > 48) {
      $("#art-error").textContent = "Enter 1–48 characters. Spaces alone are empty.";
      phrase.setAttribute("aria-invalid", "true");
      phrase.focus();
      return;
    }
    $("#art-error").textContent = "";
    phrase.removeAttribute("aria-invalid");
    currentText = text;
    draw();
  });
  mode.onchange = ink.onchange = draw;
  flip.onclick = () => {
    inverted = !inverted;
    flip.setAttribute("aria-pressed", inverted);
    draw();
  };
  generator.onreset = () => {
    currentText = "OFFSCRIPT";
    inverted = false;
    flip.setAttribute("aria-pressed", false);
    $("#art-error").textContent = "";
    phrase.removeAttribute("aria-invalid");
    setTimeout(draw, 0);
  };
  $("#save-print").onclick = () => {
    const print = drawing.cloneNode(true);
    print.setAttribute("width", "1920");
    print.setAttribute("height", "896");
    const data = new XMLSerializer().serializeToString(print);
    const url = URL.createObjectURL(new Blob([data], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `offscript-${mode.value}-${hash(currentText)}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  draw();
}

// 006. Initialize the gallery
visit();
