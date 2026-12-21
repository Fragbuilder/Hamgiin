import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig, TITLES } from "./config.js";
import { tally, assign } from "./assign.js";

const $ = id => document.getElementById(id);
const say = text => { $("msg").textContent = text; $("msg").hidden = !text; };
const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
let code, names, votes = [], counts, chosen;
const fail = e => say(e.code === "permission-denied" ? "Эрх алга. firestore.rules доторх имэйлээ шалгаарай." : "Алдаа: " + e.message);
const el = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
const key = () => "manual-" + code;
const manual = () => { try { return JSON.parse(localStorage.getItem(key())) || {}; } catch { return {}; } };
const keep = m => { try { localStorage.setItem(key(), JSON.stringify(m)); } catch {} };

$("login").onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(fail);
onAuthStateChanged(auth, user => { if (user) { $("login").hidden = true; load().catch(fail); } });

async function load() {
  say("");
  const classes = await getDocs(collection(db, "classes"));
  $("setup").hidden = !classes.empty;
  $("results").hidden = classes.empty;
  if (classes.empty) return;
  code = classes.docs[0].id;
  names = classes.docs[0].data().names;
  const snap = await getDocs(collection(db, "classes", code, "votes"));
  votes = snap.docs.map(d => ({ voter: Number(d.id), picks: d.data().picks }));
  render();
}

$("create").onclick = async () => {
  const list = $("names").value.split("\n").map(s => s.trim()).filter(Boolean);
  if (list.length < 2) return say("Нэрсээ оруулна уу.");
  const id = crypto.randomUUID().replaceAll("-", "").slice(0, 12);
  await setDoc(doc(db, "classes", id), { names: list }).then(load).catch(fail);
};

function render() {
  const url = new URL("index.html?c=" + code, location.href).href;
  $("link").href = $("link").textContent = url;

  const voted = new Set(votes.map(v => v.voter));
  const status = $("status");
  status.replaceChildren(el("b", `${voted.size} / ${names.length} сурагч санал өгсөн`));
  names.forEach((n, i) => {
    if (!voted.has(i)) return;
    const b = el("button", n + " ✕");
    b.className = "chip";
    b.title = "Саналыг устгах";
    b.onclick = () => confirm(n + "-ийн саналыг устгах уу?") &&
      deleteDoc(doc(db, "classes", code, "votes", String(i))).then(load).catch(fail);
    status.append(b);
  });
  status.append(el("p", "Өгөөгүй: " + (names.filter((_, i) => !voted.has(i)).join(", ") || "байхгүй")));

  counts = tally(votes, TITLES.length, names.length);
  // гараар сонгосныг эхэлж тогтоогоод, үлдсэнийг автоматаар хуваарилна
  const m = manual(), taken = new Set(Object.values(m).filter(k => k >= 0));
  const free = counts.map((row, t) => row.map((c, k) => (t in m || taken.has(k)) ? 0 : c));
  chosen = assign(free).map((k, t) => t in m ? m[t] : k);

  $("rows").replaceChildren(...TITLES.map((title, t) => {
    const tr = document.createElement("tr");
    const select = document.createElement("select");
    select.add(new Option("— өөрөө сонгох —", -1));
    names.forEach((n, i) => select.add(new Option(n, i)));
    select.value = chosen[t] ?? -1;
    select.onchange = () => { keep({ ...manual(), [t]: Number(select.value) }); render(); };
    const top = counts[t].map((c, i) => [c, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 3)
      .map(([c, i]) => `${names[i]} (${c})`).join(", ");
    const pick = document.createElement("td");
    pick.append(select);
    if (chosen[t] >= 0 && chosen.filter(k => k === chosen[t]).length > 1) tr.className = "dup";
    tr.append(el("td", `#${t + 1} ${title}`), pick, el("td", top || "санал алга"));
    return tr;
  }));
  $("left").textContent = "Цолгүй үлдсэн сурагчид: " + (names.filter((_, i) => !chosen.includes(i)).join(", ") || "байхгүй");
}

$("reload").onclick = () => load().catch(fail);
$("reset").onclick = () => { keep({}); render(); };
$("csv").onclick = () => {
  const lines = [["Цол", "Сурагч"], ...TITLES.map((t, i) => [t, names[chosen[i]] || ""])];
  const csv = "\ufeff" + lines.map(r => r.map(x => `"${x.replaceAll('"', '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "hamgiin.csv";
  a.click();
};
