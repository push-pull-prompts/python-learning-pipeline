/* Daily Data Pipeline course: progress, streaks and runnable Python.
   Everything is stored in this browser only (localStorage). No login, no server. */

// ---- 1. The lesson list. To publish a new day: add a line here and a file in /days. ----
// status: "reference" = always-useful guide, "closed" = the group has finished it (still readable to catch up),
// "current" = the lesson the group is on right now. When a new day goes live, set the old "current" to "closed".
const LESSONS = [
  { id: "day-00", status: "reference", week: "Week 1: Setup and basics", title: "Day 0: The full toolbox (reference)", file: "days/day-00.html", blurb: "Every tool for the whole course, installed and checked. Come back here when stuck.", mins: 90 },
  { id: "day-01", status: "closed", closedOn: "7 Dec", week: "Week 1: Setup and basics", title: "Day 1: Python + VS Code, and your first line", file: "days/day-01.html", blurb: "Install two things, print one sentence, feel like a hacker.", mins: 30 },
  { id: "day-02", status: "closed", closedOn: "7 Dec", week: "Week 1: Setup and basics", title: "Day 2: Variables, lists, dicts, loops", file: "days/day-02.html", blurb: "Boxes, shopping lists, table rows in disguise, and a robot that repeats itself.", mins: 45 },
  { id: "day-03", status: "closed", closedOn: "9 Dec", week: "Week 1: Setup and basics", title: "Day 3: Functions", file: "days/day-03.html", blurb: "Teach Python your own reusable tricks. Write once, call forever.", mins: 45 },
  { id: "day-04", status: "closed", closedOn: "10 Dec", week: "Week 1: Setup and basics", title: "Day 4: Files", file: "days/day-04.html", blurb: "Give Python a memory: save a table, read it back, dodge the text trap.", mins: 45 },
  { id: "day-05", status: "closed", closedOn: "17 Dec", week: "Week 1: Setup and basics", title: "Day 5: JSON", file: "days/day-05.html", blurb: "Read the language websites talk in. Boxes inside boxes, explained slowly.", mins: 45 },
  { id: "day-06", status: "current", week: "Week 2: Extract", title: "Day 6: Ask the internet for the weather", file: "days/day-06.html", blurb: "Your code talks to a real weather website and brings back live data.", mins: 45 },
];
const COMING_SOON = [
  { week: "Week 2: Extract", title: "Day 7: More data, fewer surprises", blurb: "Fetch hourly forecasts and handle the days the internet misbehaves. Unlocks soon." },
];
const PYODIDE_VERSION = "314.0.8";
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const KEY = "ddp-progress-v1";

// ---- 2. Progress storage ----
function load() {
  try { return Object.assign({ done: {}, active: [], passed: {}, best: 0 }, JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch { return { done: {}, active: [], passed: {}, best: 0 }; }
}
function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
function today(offset = 0) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function streak(s) {
  const days = new Set(s.active);
  let start = days.has(today()) ? 0 : days.has(today(-1)) ? -1 : null;
  if (start === null) return { n: 0, alive: false, today: false };
  let n = 0; while (days.has(today(start - n))) n++;
  return { n, alive: true, today: start === 0 };
}
function markActive() {
  const s = load();
  const before = streak(s).n;
  if (!s.active.includes(today())) s.active.push(today());
  s.active = s.active.slice(-400);
  const st = streak(s);
  s.best = Math.max(s.best || 0, st.n);
  save(s); renderStats();
  if (st.n > before && st.n > 1) toast(`🔥 ${st.n}-day streak! Your future self says thanks.`);
  else if (st.n > before && st.n === 1) toast("🔥 Streak started. Day 1 of many.");
}
function percent(s) {
  const n = LESSONS.filter(l => s.done[l.id]).length;
  return { n, total: LESSONS.length, pct: Math.round((100 * n) / LESSONS.length) };
}

// ---- 3. Header stats ----
const ROOT = document.body.dataset.root || ".";
function renderStats() {
  const s = load(), st = streak(s), p = percent(s);
  const box = document.querySelector(".stats");
  if (box) box.innerHTML =
    `<span class="pill" title="${st.alive && !st.today ? "Do something today to keep it alive!" : "Days in a row you ran code or finished a lesson"}">🔥 <b>${st.n}</b> day streak${st.alive && !st.today ? " (at risk!)" : ""}</span>` +
    `<span class="pill">✅ <b>${p.n}/${p.total}</b> done</span><span class="bar"><i style="width:${p.pct}%"></i></span>`;
  document.querySelectorAll("[data-stat]").forEach(el => {
    const k = el.dataset.stat;
    el.textContent = k === "streak" ? st.n : k === "best" ? Math.max(s.best || 0, st.n) : k === "done" ? `${p.n}/${p.total}` : k === "pct" ? p.pct + "%" : "";
  });
  document.querySelectorAll(".hero .bar>i").forEach(i => (i.style.width = p.pct + "%"));
  const nudge = document.querySelector("[data-nudge]");
  if (nudge) nudge.textContent = !st.alive ? "No streak yet. Run any code cell today to light the fire. 🔥"
    : !st.today ? "Your streak is alive but hungry. Run one cell today or it starves at midnight."
    : "You have fed the streak today. It is purring. 🐱";
}

// ---- 4. Course map (index page) ----
const BADGE = {
  closed: l => `<span class="badge closed">🏁 Group finished ${l.closedOn || ""} · catch up anytime</span>`,
  current: () => `<span class="badge current">📍 Group is here now</span>`,
  reference: () => `<span class="badge ref">📖 Reference</span>`,
};
function renderMap() {
  const map = document.getElementById("map"); if (!map) return;
  const s = load(); let html = "", lastWeek = "";
  const all = [...LESSONS.map(l => ({ ...l, open: true })), ...COMING_SOON.map(l => ({ ...l, open: false }))];
  all.forEach((l, i) => {
    if (l.week !== lastWeek) { html += `<div class="week">${l.week}</div>`; lastWeek = l.week; }
    const done = l.open && s.done[l.id];
    const badge = l.open && BADGE[l.status] ? BADGE[l.status](l) : "";
    if (l.open) html += `<a class="lesson${done ? " done" : ""} ${l.status || ""}" href="${l.file}"><span class="tick">${done ? "✓" : i}</span><span><div class="t">${l.title}</div><div class="b">${l.blurb}</div>${badge}</span><span class="m">${l.mins} min</span></a>`;
    else html += `<div class="lesson locked"><span class="tick">🔒</span><span><div class="t">${l.title}</div><div class="b">${l.blurb}</div></span></div>`;
  });
  map.innerHTML = html;
  const cur = LESSONS.find(l => l.status === "current");
  const next = cur && !s.done[cur.id] ? cur : LESSONS.find(l => l.status !== "reference" && !s.done[l.id]);
  const btn = document.getElementById("continue");
  if (btn) { btn.href = next ? next.file : LESSONS[LESSONS.length - 1].file; btn.textContent = next ? `${next === cur ? "Today's lesson" : "Catch up"}: ${next.title.split(":")[0]} →` : "All caught up. Review the latest →"; }
}
function renderStatusBanner() {
  const id = document.body.dataset.lesson; if (!id) return;
  const l = LESSONS.find(x => x.id === id); if (!l || l.status !== "closed") return;
  const cur = LESSONS.find(x => x.status === "current");
  const el = document.createElement("div"); el.className = "callout closedbanner";
  el.innerHTML = `<p>🏁 <b>The group finished this lesson${l.closedOn ? " on " + l.closedOn : ""}.</b> It stays here so anyone joining later can catch up at their own pace. Everything still runs, and ticking it still counts.${cur ? ` The group is now on <a href="${ROOT}/${cur.file}">${cur.title.split(":")[0]} →</a>` : ""}</p>`;
  const h1 = document.querySelector("main h1"); h1 && h1.parentNode.insertBefore(el, h1);
}

// ---- 5. Lesson page: finish button and prev/next ----
function renderFinish() {
  const id = document.body.dataset.lesson; if (!id) return;
  const box = document.getElementById("finish"); if (!box) return;
  const i = LESSONS.findIndex(l => l.id === id);
  const s = load(), done = !!s.done[id];
  box.className = "finish" + (done ? " done" : "");
  box.innerHTML = done
    ? `<h3>✅ Done on ${s.done[id]}</h3><p>Look at you. Screenshot this and brag in #study.</p><button id="undo">Oops, untick it</button>`
    : `<h3>Finished today's mission?</h3><p>Tick it off. It moves your progress bar and feeds your streak.</p><button class="primary" id="tick">✓ I did this</button>`;
  const prev = LESSONS[i - 1], next = LESSONS[i + 1];
  box.innerHTML += `<div class="pager">${prev ? `<a href="${ROOT}/${prev.file}">← ${prev.title.split(":")[0]}</a>` : "<span></span>"}<a href="${ROOT}/index.html">Course map</a>${next ? `<a href="${ROOT}/${next.file}">${next.title.split(":")[0]} →</a>` : "<span></span>"}</div>`;
  const t = document.getElementById("tick");
  if (t) t.onclick = () => { const s = load(); s.done[id] = today(); save(s); markActive(); confetti(); renderFinish(); renderStats(); };
  const u = document.getElementById("undo");
  if (u) u.onclick = () => { const s = load(); delete s.done[id]; save(s); renderFinish(); renderStats(); };
}

// ---- 6. Pyodide (real Python in the browser) ----
let pyReady = null;
function getPython(statusEl) {
  if (!pyReady) {
    pyReady = new Promise((resolve, reject) => {
      statusEl && (statusEl.innerHTML = `<span class="sys">Warming up the Python engine (first run only, about 5 to 15 seconds)...</span>\n`);
      const sc = document.createElement("script");
      sc.src = PYODIDE_URL + "pyodide.js";
      sc.onload = async () => { try { resolve(await loadPyodide({ indexURL: PYODIDE_URL })); } catch (e) { reject(e); } };
      sc.onerror = () => reject(new Error("Could not download Python. Check your internet, then refresh."));
      document.head.appendChild(sc);
    });
    pyReady.catch(() => (pyReady = null));
  }
  return pyReady;
}
const FRIENDLY = [
  [/____/, () => `There is still a <code>____</code> blank in your code. Replace each one with the right word or number, then run again.`],
  [/NameError: name '(.+?)' is not defined/, m => `Python has never heard of <b>${m[1]}</b>. Typo? Missing quotes? Or you used it before creating it.`],
  [/IndentationError|unexpected indent|expected an indented block/, () => `Spacing problem. Lines inside a <code>for</code> or <code>if</code> need 4 spaces in front. Python is fussier about neat spacing than your strictest school teacher.`],
  [/SyntaxError: unterminated string|EOL while scanning/, () => `A quote was opened and never closed. Every <code>"</code> needs a partner.`],
  [/SyntaxError: '\(' was never closed|was never closed/, () => `A bracket was opened and never closed. Count your <code>(</code> and <code>)</code>.`],
  [/SyntaxError: expected ':'/, () => `Missing colon. Lines starting with <code>for</code>, <code>if</code> or <code>def</code> end with <code>:</code>.`],
  [/SyntaxError/, () => `Python could not read that line. Look for missing quotes, brackets, colons or commas near the arrow.`],
  [/FileNotFoundError|No such file or directory/, () => `Python looked for that file and found nothing. Check the spelling, and make sure the code that <b>writes</b> the file ran first. (On this page, refreshing wipes the pretend disk.)`],
  [/HTTPError: 429|KeyError: 'current'/, () => `The website didn't send the weather this time. Often that's status <b>429</b>: the free weather site has a daily limit per internet connection, and a shared network (office, college, VPN) can use it up. Print <code>response.status_code</code> and <code>response.json()</code> to read its reason. Try again later or on another network, or run it in VS Code.`],
  [/HTTPError: (\d+)/, m => `The smoke alarm went off: the website answered with status <b>${m[1]}</b>, which means something in your order was wrong. Print <code>response.json()</code> before <code>raise_for_status()</code> to read the website's reason.`],
  [/ConnectionError|NetworkError|Failed to fetch|Failed to execute 'send'/, () => `Could not reach the website. Check your internet connection and the link's spelling, then run again.`],
  [/JSONDecodeError|Expecting value/, () => `The answer was not JSON, so <code>.json()</code> could not open it. Check the link: is it the API address, not a normal web page?`],
  [/KeyError: (.+)/, m => `That dictionary has no key called <b>${m[1]}</b>. Check spelling and capitals: it must match the column name exactly.`],
  [/IndexError/, () => `You asked for a list position that does not exist. Remember: counting starts at 0.`],
  [/'NoneType' object is not subscriptable|NoneType/, () => `Something gave back <b>None</b> (Python's word for "nothing"). Did your function forget to <code>return</code> its answer? A function that only prints is a waiter who tells you about the food but never brings it.`],
  [/string indices must be integers/, () => `You tried to open <b>text</b> like a dict. Text is just a sentence, so it has no labels inside. If it is JSON text, turn it into a dict first with <code>json.loads()</code>.`],
  [/list indices must be integers or slices, not str/, () => `You used a column name like <code>["city"]</code> on a whole <b>list</b> (a table). Column names only work on <b>one row</b> (a dict). Did your function return the whole table when it should return a single row?`],
  [/missing \d+ required positional argument/, () => `You called a function without giving it all its inputs. Check the brackets: one value for each name in its <code>def</code> line.`],
  [/TypeError: can only concatenate str/, () => `You tried to glue text and a number with <code>+</code>. Use an f-string like <code>f"{x}"</code> or wrap the number in <code>str()</code>.`],
  [/TypeError/, () => `Wrong type of thing used here, like adding a word to a number.`],
];
function friendly(msg) {
  for (const [re, fn] of FRIENDLY) { const m = msg.match(re); if (m) return fn(m); }
  return "";
}
function esc(t) { return t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }
function setupCells() {
  document.querySelectorAll("pre.py").forEach((pre, idx) => {
    const code = pre.textContent.replace(/^\n/, "").replace(/\s+$/, "") + (pre.dataset.expect ? "\n" : "");
    const cell = document.createElement("div"); cell.className = "cell";
    const ta = document.createElement("textarea"); ta.value = code; ta.spellcheck = false; ta.setAttribute("aria-label", "Python code");
    const label = document.createElement("div"); label.className = "label"; label.innerHTML = `<span>${pre.dataset.title || "python"}</span><span>editable ✏️</span>`;
    const btns = document.createElement("div"); btns.className = "btns";
    const run = document.createElement("button"); run.className = "run"; run.textContent = "▶ Run";
    const reset = document.createElement("button"); reset.className = "ghost"; reset.textContent = "↺ Reset";
    const copy = document.createElement("button"); copy.className = "ghost"; copy.textContent = "📋 Copy";
    const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = "Ctrl + Enter also runs";
    btns.append(run, reset, copy, hint);
    const vs = document.createElement("div"); vs.className = "vsnote";
    vs.innerHTML = "💻 Want the real thing? Copy this code, paste it into a <code>.py</code> file in VS Code, and press ▷ Run. Same Python, your own computer.";
    const out = document.createElement("pre"); out.className = "out";
    const verdict = document.createElement("div"); verdict.className = "verdict";
    cell.append(label, ta, btns, out, verdict, vs);
    pre.replaceWith(cell);
    const grow = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; };
    ta.addEventListener("input", grow); requestAnimationFrame(grow);
    ta.addEventListener("keydown", e => {
      if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); grow(); }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run.click(); }
    });
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); document.execCommand("copy"); }
      copy.textContent = "✅ Copied"; setTimeout(() => (copy.textContent = "📋 Copy"), 1500);
    };
    reset.onclick = () => { ta.value = code; grow(); out.className = "out"; out.textContent = ""; verdict.className = "verdict"; };
    run.onclick = async () => {
      run.disabled = true; run.textContent = "⏳ Running"; out.className = "out show"; out.innerHTML = "";
      verdict.className = "verdict";
      try {
        const py = await getPython(out);
        const { text, err } = await runQuiet(py, ta.value);
        let html = esc(text) || (err ? "" : `<span class="sys">(Ran fine, printed nothing. Code only shows output when you print().)</span>`);
        if (err) {
          const lines = err.trim().split("\n"); const last = lines[lines.length - 1];
          const tip = friendly(err);
          html += `<span class="err">❌ ${esc(last)}</span>` + (tip ? `\n<span class="sys">💡 ${tip}</span>` : "");
        } else markActive();
        out.innerHTML = html;
        await check(pre, text, err, verdict, ta.value, py);
      } catch (e) {
        out.innerHTML = `<span class="err">${esc(String(e.message || e))}</span>`;
      }
      run.disabled = false; run.textContent = "▶ Run";
    };
  });
}
// A cell with data-expect="a|b|c" passes when the output contains every piece.
// data-twist="old=>new|old=>new" + data-twist-expect: we secretly change the data and run again,
// so printing a hard-coded answer does not pass (Python has to actually FIND it).
async function runQuiet(py, src) {
  let text = "", err = "";
  py.setStdout({ batched: s => (text += s + "\n") });
  py.setStderr({ batched: s => (text += s + "\n") });
  const g = py.globals.get("dict")();
  try { await py.loadPackagesFromImports(src, { messageCallback: () => {}, errorCallback: () => {} }); } catch (e) { /* unknown imports surface as a normal error below */ }
  try { await py.runPythonAsync(src, { globals: g }); } catch (e) { err = String(e.message || e); }
  g.destroy();
  return { text, err };
}
async function check(pre, text, err, verdict, src, py) {
  const want = pre.dataset.expect; if (!want || err) return;
  const id = document.body.dataset.lesson + ":" + (pre.dataset.check || "c");
  const missing = want.split("|").filter(w => !text.includes(w));
  if (missing.length) {
    verdict.className = "verdict fail";
    verdict.textContent = "Not quite yet. Compare your output with what the challenge asks for, character by character. " + (pre.dataset.failHint || "Open a hint if you are stuck.");
    return;
  }
  if (pre.dataset.twist) {
    let twisted = src;
    for (const pair of pre.dataset.twist.split("|")) { const [a, b] = pair.split("=>"); twisted = twisted.split(a).join(b); }
    const r = await runQuiet(py, twisted);
    if (!pre.dataset.twistExpect.split("|").every(w => r.text.includes(w))) {
      verdict.className = "verdict fail";
      verdict.textContent = "🕵️ Plot twist: we secretly changed the temperatures and ran your code again, and it gave the old answer. Is the answer typed into your code? Make Python find it, not a sticky note.";
      return;
    }
  }
  verdict.className = "verdict pass";
  verdict.textContent = "🏆 Challenge passed! " + (pre.dataset.twist ? "It even survived our secret data swap. " : "") + (pre.dataset.win || "Beautiful.");
  const s = load(); if (!s.passed[id]) { s.passed[id] = today(); save(s); confetti(); }
}

// ---- 7. Little joys ----
function toast(msg) {
  let t = document.querySelector(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.append(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 3200);
}
function confetti() {
  const bits = ["🎉", "🐍", "⭐", "🔥", "✅", "📊"];
  for (let i = 0; i < 26; i++) {
    const c = document.createElement("span"); c.className = "confetti"; c.textContent = bits[i % bits.length];
    c.style.left = Math.random() * 100 + "vw"; c.style.animationDelay = Math.random() * 0.5 + "s";
    document.body.append(c); setTimeout(() => c.remove(), 2600);
  }
}
function setupReset() {
  const b = document.getElementById("reset-progress"); if (!b) return;
  b.onclick = () => { if (confirm("Wipe all your ticks and your streak on this browser? This cannot be undone.")) { localStorage.removeItem(KEY); location.reload(); } };
}

renderStats(); renderMap(); renderStatusBanner(); renderFinish(); setupCells(); setupReset();
