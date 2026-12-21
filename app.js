import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig, TITLES } from "./config.js";

const $ = id => document.getElementById(id);
const say = text => { $("msg").textContent = text; $("msg").hidden = !text; };
const code = new URLSearchParams(location.search).get("c");
const db = getFirestore(initializeApp(firebaseConfig));
let names = [], selects = [];

function fill(select, first) {
  select.add(new Option(first, ""));
  names.forEach((n, i) => select.add(new Option(n, i)));
}

function refresh() {
  const me = $("me").value;
  if (me !== "") selects.forEach(s => { if (s.value === me) s.value = ""; });
  // Өөрөөсөө бусад 26 хүүхэд, 27 асуулт: зөвхөн нэг нэрийг хоёр удаа сонгож болно
  selects.forEach(s => {
    const times = {};
    selects.forEach(x => { if (x !== s && x.value !== "") times[x.value] = (times[x.value] || 0) + 1; });
    const doubled = Object.values(times).some(n => n > 1);
    [...s.options].forEach(o => {
      const n = times[o.value] || 0;
      o.disabled = o.value !== "" && o.value !== s.value && (o.value === me || n > 1 || (n === 1 && doubled));
    });
  });
  selects.forEach(s => s.closest(".card").classList.toggle("done", s.value !== ""));
  $("count").textContent = `${selects.filter(s => s.value !== "").length} / ${TITLES.length}`;
}

async function start() {
  if (!code) return say("Холбоос буруу байна. Багшаасаа зөв холбоос аваарай.");
  const snap = await getDoc(doc(db, "classes", code));
  if (!snap.exists()) return say("Ийм анги олдсонгүй.");
  names = snap.data().names;
  fill($("me"), "— нэрээ сонго —");
  TITLES.forEach((title, i) => {
    const label = document.createElement("label");
    label.className = "card";
    label.textContent = `#${i + 1} ${title}`;
    const select = document.createElement("select");
    fill(select, "— сонгох —");
    select.required = true;
    label.append(select);
    $("questions").append(label);
    selects.push(select);
  });
  $("form").addEventListener("change", refresh);
  refresh();
  say("");
  $("form").hidden = false;
}

$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const picks = {};
  selects.forEach((s, i) => { if (s.value !== "") picks[i] = Number(s.value); });
  if (Object.keys(picks).length < TITLES.length) return alert("Бүх асуултад хариулаарай.");
  if (!confirm(`${names[$("me").value]} нэрээр илгээх үү? Дараа нь өөрчлөх боломжгүй.`)) return;
  const button = e.target.querySelector("button");
  button.disabled = true;
  try {
    await setDoc(doc(db, "classes", code, "votes", $("me").value), { picks, at: serverTimestamp() });
    $("form").hidden = true;
    say("Баярлалаа! Чиний санал илгээгдлээ 🎉");
    scrollTo(0, 0);
  } catch (err) {
    button.disabled = false;
    alert(err.code === "permission-denied"
      ? "Энэ нэрээр санал аль хэдийн илгээсэн байна. Багшид хэлээрэй."
      : "Илгээж чадсангүй. Интернетээ шалгаад дахин оролдоорой.");
  }
});

start().catch(() => say("Ачаалж чадсангүй. Хуудсаа дахин ачаалаарай."));
