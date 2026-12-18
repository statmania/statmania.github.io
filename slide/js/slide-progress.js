// Google sign-in and per-slide "Mark as read" for the lecture decks (revealjs).
// Needs the table slide_reads (supabase/003_slide_reads.sql in the SAT repo). Same Supabase project as the SAT site,
// and the same origin (www.statmania.info), so a student signed in there is signed in here.
// URL and key are the public (publishable) ones; row level security protects the data.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://nxcpwpomuwzgdvlmpzlk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_LlDrcebiWGbRBcDoJJlITA_wpQSqJwk";
const DECK = (location.pathname.split("/").pop() || "index").replace(/\.html?$/, "");
const RETURN = "sm-slide-return";

if (!/print-pdf|view=scroll/.test(location.search)) start();

async function start() {
  const Reveal = await whenReady();
  if (!Reveal) return;
  const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: "pkce" } });
  let user = (await db.auth.getSession()).data.session?.user || null;
  let read = new Set();

  // come back to the slide the student was on before the Google redirect
  try {
    const back = sessionStorage.getItem(RETURN);
    if (back) { sessionStorage.removeItem(RETURN); const [p, h] = back.split("#"); if (p === location.pathname && h && !location.hash) location.hash = "#" + h; }
  } catch {}

  // ----- slide keys: the slide's id (from its heading) or its position -----
  const all = () => Reveal.getSlides();
  const keyOf = (el) => (el && el.id) || "s" + Math.max(0, all().indexOf(el));
  const current = () => Reveal.getCurrentSlide();

  // ----- widget -----
  const box = document.createElement("div");
  box.id = "sm-progress";
  document.body.appendChild(box);
  const css = document.createElement("style");
  css.textContent = `
  #sm-progress{position:fixed;left:10px;bottom:10px;z-index:30;display:flex;align-items:center;gap:6px;font:600 13px/1 system-ui,sans-serif}
  #sm-progress button,#sm-progress .cnt{border:1px solid rgba(255,255,255,.45);background:rgba(15,23,42,.78);color:#fff;border-radius:999px;padding:7px 11px;font:inherit;cursor:pointer;backdrop-filter:blur(4px)}
  #sm-progress .cnt{cursor:default;font-weight:500}
  #sm-progress em{font-style:normal}
  #sm-progress button:hover{background:rgba(13,110,253,.9)}
  #sm-progress button.on{background:rgba(25,135,84,.92);border-color:#7ee2a8}
  #sm-progress .out{opacity:.8;font-weight:500}
  .reveal.overview section.sm-read::after{content:"\\2713";position:absolute;top:6px;right:10px;color:#22c55e;font:700 28px/1 system-ui;text-shadow:0 0 4px #000}
  @media (max-width:600px){#sm-progress{top:8px;bottom:auto;left:50%;transform:translateX(-50%);font-size:12px;white-space:nowrap}}
  @media print{#sm-progress{display:none}}`;
  document.head.appendChild(css);

  const mk = (tag, cls, html, fn) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (fn) n.onclick = fn; return n; };

  function paint() {
    box.textContent = "";
    if (!user) {
      const b = mk("button", "", '<b>G</b> <em class="lbl">Sign in to track progress</em>', signIn);
      b.title = "Sign in with Google to track which slides you have read"; box.appendChild(b); return;
    }
    const el = current(), isRead = read.has(keyOf(el));
    const b = mk("button", isRead ? "on" : "", isRead ? "&#10003; <em class='lbl'>Read</em>" : "&#9744; <em class='lbl'>Mark as read</em>", toggle);
    b.title = isRead ? "Marked as read. Click to undo." : "Mark this slide as read";
    box.appendChild(b);
    box.appendChild(mk("span", "cnt", read.size + " / " + all().length + " read"));
    const o = mk("button", "out", "Sign out", () => db.auth.signOut());
    o.title = "Sign out"; box.appendChild(o);
    all().forEach((s) => s.classList.toggle("sm-read", read.has(keyOf(s))));
  }

  async function toggle() {
    const el = current(), k = keyOf(el), was = read.has(k);
    was ? read.delete(k) : read.add(k); paint();
    const { error } = was
      ? await db.from("slide_reads").delete().eq("deck", DECK).eq("slide", k)
      : await db.from("slide_reads").insert({ deck: DECK, slide: k });
    if (error && error.code !== "23505") {          // 23505 = already marked: fine
      console.error(error); was ? read.add(k) : read.delete(k); paint();
    }
  }

  function signIn() {
    try { sessionStorage.setItem(RETURN, location.pathname + location.hash); } catch {}
    db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
  }

  async function load() {
    read = new Set();
    if (user) {
      const { data, error } = await db.from("slide_reads").select("slide").eq("deck", DECK).limit(2000);
      if (error) console.error(error); else read = new Set(data.map((r) => r.slide));
    }
    paint();
  }

  Reveal.on("slidechanged", paint);
  Reveal.on("overviewshown", paint);
  db.auth.onAuthStateChange((_e, session) => {
    const next = session?.user || null;
    if ((next?.id || null) === (user?.id || null)) return;
    user = next; setTimeout(load);                 // no Supabase calls inside this callback
  });
  await load();
}

function whenReady() {
  return new Promise((resolve) => {
    let tries = 0;
    (function check() {
      const R = window.Reveal;
      if (R && R.isReady && R.isReady()) return resolve(R);
      if (R && R.on && !R._smWaiting) { R._smWaiting = true; R.on("ready", () => resolve(R)); }
      if (++tries > 100) return resolve(null);
      setTimeout(check, 100);
    })();
  });
}
