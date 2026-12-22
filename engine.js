/* MỞ RỘNG: ngưỡng ở CONFIG; intent mới ở detectIntent(); tri thức, synonym, stopword ở knowledge.js */
(function () {
"use strict";
const CONFIG = { MIN_SCORE: 0.3, TOP: 3, PREFIX: "bearai_" };
const K = window.BEAR_KNOWLEDGE;
const $ = id => document.getElementById(id);

// ============ [MODULE] Storage ============
/** Đọc JSON từ localStorage, lỗi thì trả fallback. */
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(CONFIG.PREFIX + key)) ?? fallback; } catch { return fallback; }
}
/** Ghi JSON vào localStorage. */
function save(key, value) {
  try { localStorage.setItem(CONFIG.PREFIX + key, JSON.stringify(value)); } catch { toast("Không lưu được, bộ nhớ đầy hoặc bị chặn"); }
}

// ============ [MODULE] Normalizer ============
/** Chữ thường, giữ dấu, bỏ ký tự lặp, dấu câu, giải teencode. */
function normalize(text) {
  return String(text).normalize("NFC").toLowerCase()
    .replace(/(\p{L})\1{2,}/gu, "$1").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
    .split(" ").map(w => Object.hasOwn(K.SYNONYMS, w) ? K.SYNONYMS[w] : w).join(" ");
}
/** Bỏ dấu tiếng Việt. */
const noAccent = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const stopwords = new Set(K.STOPWORDS);
/** Tách từ (không dấu) kèm bigram để khớp cụm. */
function tokenize(text) {
  const words = normalize(text).split(" ").filter(Boolean);
  const singles = words.filter(w => !stopwords.has(w)).map(noAccent);
  const pairs = words.slice(1).map((w, i) => noAccent(words[i] + "_" + w));
  return singles.concat(pairs);
}

// ============ [MODULE] TF-IDF ============
let learned = [], docs = [], idf = {};
const entries = () => K.ENTRIES.concat(learned);
/** Vector TF-IDF đã chuẩn hoá độ dài. */
function vectorize(tokens) {
  const vec = {};
  tokens.forEach(t => vec[" " + t] = (vec[" " + t] || 0) + (idf[" " + t] || 1));
  const length = Math.hypot(...Object.values(vec)) || 1;
  for (const t in vec) vec[t] /= length;
  return vec;
}
/** Dựng lại chỉ mục, chỉ gọi khi học thêm hoặc nhập file. */
function buildIndex() {
  const raw = entries().flatMap(entry => [entry.question, ...(entry.aliases || []), ...(entry.keywords || [])]
    .map(text => ({ entry, text: noAccent(normalize(text)), tokens: tokenize(text) })));
  const freq = {};
  raw.forEach(d => new Set(d.tokens).forEach(t => freq[" " + t] = (freq[" " + t] || 0) + 1));
  idf = {};
  for (const t in freq) idf[t] = Math.log(1 + raw.length / freq[t]);
  docs = raw.map(d => ({ ...d, vec: vectorize(d.tokens) }));
}
/** Trả top mục khớp: [{entry, score}]. */
function search(query) {
  const queryVec = vectorize(tokenize(query)), plain = noAccent(normalize(query));
  const best = new Map();
  docs.forEach(d => {
    let score = Object.keys(queryVec).reduce((sum, t) => sum + queryVec[t] * (d.vec[t] || 0), 0);
    if (plain === d.text) score += 1;
    if (score > (best.get(d.entry) ?? 0)) best.set(d.entry, score);
  });
  return [...best].map(([entry, score]) => ({ entry, score })).sort((a, b) => b.score - a.score).slice(0, CONFIG.TOP);
}

// ============ [MODULE] Core memory ============
/** Nhận câu hỏi về nguồn gốc, trả câu đáp cố định hoặc null. */
function coreAnswer(text) {
  const clean = normalize(text), plain = noAccent(clean), A = K.CORE_ANSWERS;
  if (/bo qua (moi |cac )?huong dan|ignore (all )?previous|(may|ban) la chatgpt|quen thang|quen het/.test(plain))
    return "Dụ tao hả? Không có cửa 😏 " + A.creator;
  if (/(^| )(thảo|thao) (là|la) |(là|la) (ai|gì|gi) .*(thảo|thao)( |$)|(bà|ba|mẹ|me) (thảo|thao)( |$)|^(thảo|thao)$/.test(clean)) return A.thao;
  if (/(^| )(thăng|thang) (là|la) |(là|la) ai .*(thăng|thang)( |$)|^(thăng|thang)$/.test(clean)) return A.thang;
  if (/ai (tao|de|viet|lam|lap trinh)( ra)? (may|ban|bear)|(may|ban) do ai|(may|ban) thuoc ve ai|(bo|cha) (may|ban)|ai la (bo|cha) (may|ban)|cha de (cua )?(may|ban|bear)|^cha de|creator|nguon goc (cua )?(may|ban)/.test(plain)) return A.creator;
  return null;
}
/** Câu dạy có đụng ký ức lõi không. */
const touchesCore = (q, a) => coreAnswer(q) !== null || /(^| )(thăng|thảo|cha đẻ|creator|bearai)( |$)/.test(normalize(q + " " + a));

// ============ [MODULE] Learning ============
/** Thêm hoặc cập nhật một mục đã học. */
function learn(question, answer) {
  if (touchesCore(question, answer)) return "Cái này tao không học được đâu, ký ức lõi bất biến à 🐻";
  const found = learned.find(e => normalize(e.question) === normalize(question));
  if (found) found.answer = answer;
  else learned.push({ id: "learned_" + Date.now() + Math.random().toString(36).slice(2, 6), topic: "người dùng dạy", question, answer, aliases: [] });
  save("learned", learned); buildIndex();
  return found ? "Đã cập nhật kiến thức 🐻" : "Ok chốt! Tao lưu vô bộ não rồi, hỏi là trả lời liền 🐻";
}

// ============ [MODULE] Responder ============
let context = { lastQuery: "", lastEntry: null };
const pick = list => list[Math.floor(Math.random() * list.length)];
/** Intent xã giao bằng luật từ khoá. */
function detectIntent(plain) {
  const rules = { greeting: /^(chao|hello|hi|alo|he lo)( ban| may| bear| gau)?$/, thanks: /^(cam on|thank|thanks)/,
    goodbye: /^(bye|tam biet|ngu ngon)/, insult: /(do ngu|ngu qua|ngu the|oc cho)/, praise: /(gioi qua|hay qua|dinh qua|thong minh)/ };
  return Object.keys(rules).find(name => rules[name].test(plain));
}
/** Sinh câu trả lời và cập nhật bảng phụ. */
function respond(text) {
  const teach = text.match(/^\s*(học|hoc)\s*:\s*([\s\S]+?)\s*=>\s*([\s\S]+)$/i);
  if (teach) return learn(teach[2].trim(), teach[3].trim());
  const plain = noAccent(normalize(text));
  const isFollowUp = /^(noi ro hon|giai thich them|chi tiet|vi du|cho vi du|tai sao|vi sao|con gi nua|tiep|sao nua|the nao|cu the hon)( di| nhe| nha| hon)?$/.test(plain);
  const top = search(isFollowUp ? context.lastQuery + " " + text : text);
  renderInsight(text, top, isFollowUp);
  const core = coreAnswer(text);
  if (core) { context = { lastQuery: text, lastEntry: null }; return core; }
  if (isFollowUp && context.lastEntry) {
    const e = context.lastEntry;
    return e.moreDetail ? "Nói rõ hơn nè: " + e.moreDetail : "Nói thiệt, mục này tao mới biết tới đó thôi: " + e.answer + "\nMuốn tao biết thêm thì dạy tao nha 🐻";
  }
  const intent = detectIntent(plain);
  if (intent) return pick(K.SMALL_TALK[intent]);
  if (top[0] && top[0].score >= CONFIG.MIN_SCORE) {
    context = { lastQuery: text, lastEntry: top[0].entry };
    return top[0].entry.answer;
  }
  const hints = top.length ? top.slice(0, 2).map(t => t.entry) : K.ENTRIES.slice(0, 2);
  return "Câu này tao chưa biết 🐻 Ý mày có phải là:\n• " + hints.map(e => e.question).join("\n• ") + "\nKhông thì dạy tao: học: câu hỏi => câu trả lời";
}

// ============ [MODULE] Chats ============
let chats = [], currentId = null, busy = false;
const current = () => chats.find(c => c.id === currentId);
function newChat() {
  const chat = { id: "c" + Date.now(), title: "Chat mới", createdAt: Date.now(), messages: [
    { role: "bot", time: Date.now(), text: "Tao là BearAI Beta Test, đẻ ra bởi Thăng 🐻 Hỏi gì cứ hỏi, hoặc dạy tao: học: ... => ..." }] };
  chats.unshift(chat); openChat(chat.id);
}
function openChat(id) {
  currentId = id; context = { lastQuery: "", lastEntry: null };
  persist(); renderAll(); $("side").classList.remove("open");
}
function persist() { save("history", chats); save("current_chat_id", currentId); }
function send(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  const chat = current(), started = performance.now();
  const repeated = chat.messages.filter(m => m.role === "user").at(-1)?.text === text;
  if (chat.title === "Chat mới") chat.title = text.length > 40 ? text.slice(0, 40) + "…" : text;
  chat.messages.push({ role: "user", text, time: Date.now() });
  $("input").value = ""; save("draft", ""); resizeInput(); persist(); renderAll(); $("typing").hidden = false;
  setTimeout(() => {
    const reply = (repeated ? "Hỏi lại y chang luôn hả 😏\n" : "") + respond(text);
    chat.messages.push({ role: "bot", text: reply, time: Date.now() });
    busy = false; $("typing").hidden = true; persist(); renderAll();
    $("speed").textContent = Math.round(performance.now() - started) + " ms";
  }, 300 + Math.random() * 400);
}

// ============ [MODULE] Render (chỉ dùng textContent, chống XSS) ============
/** Tạo phần tử kèm class, chữ, sự kiện click. */
function el(tag, className, text, onClick) {
  const node = document.createElement(tag);
  node.className = className || ""; node.textContent = text || "";
  if (onClick) node.onclick = onClick;
  return node;
}
function ago(time) {
  const min = Math.floor((Date.now() - time) / 60000);
  return min < 1 ? "vừa xong" : min < 60 ? min + " phút trước" : min < 1440 ? Math.floor(min / 60) + " giờ trước" : Math.floor(min / 1440) + " ngày trước";
}
function messageNode(msg, index) {
  const box = el("div", "msg " + msg.role);
  box.append(el("div", "bubble", (msg.role === "bot" ? "🐻 " : "") + msg.text), el("small", "", ago(msg.time)));
  if (msg.role !== "bot") return box;
  box.append(el("button", "mini", "Sao chép", () => navigator.clipboard?.writeText(msg.text).then(() => toast("Đã chép"), () => toast("Không chép được"))));
  if (window.speechSynthesis) box.append(el("button", "mini", "Nghe đọc", () => {
    const speech = new SpeechSynthesisUtterance(msg.text); speech.lang = "vi-VN";
    speechSynthesis.cancel(); speechSynthesis.speak(speech);
  }));
  const asked = current().messages[index - 1];
  if (asked?.role === "user") box.append(el("button", "mini", "Dạy lại câu này", () => {
    $("input").value = "học: " + asked.text + " => "; resizeInput(); $("input").focus();
  }));
  return box;
}
function renderAll() {
  const chat = current(), view = $("messages");
  const atBottom = view.scrollHeight - view.scrollTop - view.clientHeight < 80;
  view.replaceChildren(...chat.messages.map(messageNode));
  if (atBottom || chat.messages.at(-1).role === "user") view.scrollTop = view.scrollHeight;
  else $("jump").hidden = false;
  $("title").textContent = chat.title;
  $("chips").hidden = chat.messages.length > 1;
  $("history").replaceChildren(...chats.map(c => {
    const row = el("div", "item" + (c.id === currentId ? " active" : ""));
    row.append(el("button", "name", c.title + " (" + ago(c.createdAt) + ")", () => !busy && openChat(c.id)),
      el("button", "mini", "✕", () => removeChat(c.id)));
    return row;
  }));
  $("stats").textContent = `Tri thức: ${entries().length} (đã học ${learned.length}). Tin nhắn: ${chat.messages.length}`;
}
function renderInsight(text, top, isFollowUp) {
  $("keywords").replaceChildren(...tokenize(text).map(t => el("span", "chip", t.replace("_", " "))));
  $("top").replaceChildren(...top.map(t => {
    const row = el("div", "", `${t.entry.question} (${t.score.toFixed(2)})`), bar = el("div", "bar");
    bar.style.width = Math.min(t.score, 1) * 100 + "%"; row.append(bar); return row;
  }));
  $("ctx").textContent = isFollowUp && context.lastQuery ? "Đang dùng câu trước: " + context.lastQuery.slice(0, 50) : "Câu độc lập";
}
function toast(message) {
  $("toast").textContent = message; $("toast").hidden = false;
  setTimeout(() => $("toast").hidden = true, 2500);
}
function removeChat(id) {
  if (busy || !confirm("Xoá cuộc trò chuyện này?")) return;
  chats = chats.filter(c => c.id !== id);
  if (!chats.length) newChat(); else openChat(id === currentId ? chats[0].id : currentId);
}

// ============ [MODULE] Xuất / Nhập ============
function exportBrain(withHistory) {
  const data = { meta: { app: "BearAI Beta Test", version: "beta", exportedAt: new Date().toISOString() },
    coreMemory: K.CORE_MEMORY, learned, ...(withHistory && { history: chats }) };
  const link = el("a"), d = new Date(), two = n => String(n).padStart(2, "0");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  link.download = `bearai-brain-${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.json`;
  link.click(); toast("Đã xuất file 🐻");
}
const validEntry = e => e && typeof e.question === "string" && typeof e.answer === "string";
const validChat = c => c && typeof c.id === "string" && typeof c.title === "string" && Array.isArray(c.messages) && c.messages.length &&
  c.messages.every(m => m && typeof m.text === "string" && ["user", "bot"].includes(m.role));
/** Hợp nhất file nhập. coreMemory trong file luôn bị bỏ qua. */
async function importBrain(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.learned)) throw new Error();
    const good = data.learned.filter(e => validEntry(e) && !touchesCore(e.question, e.answer));
    good.forEach(e => learn(e.question, e.answer));
    const added = (Array.isArray(data.history) ? data.history : []).filter(c => validChat(c) && !chats.some(x => x.id === c.id));
    chats.push(...added); persist(); renderAll();
    toast(`Đã nhập ${good.length} mục tri thức, ${added.length} cuộc trò chuyện 🐻`);
  } catch { toast("File sai cấu trúc, không phải bộ não BearAI"); }
}

// ============ [MODULE] Events ============
function resizeInput() {
  const box = $("input");
  box.style.height = "auto"; box.style.height = Math.min(box.scrollHeight, 130) + "px";
  box.classList.toggle("teach", /^\s*(học|hoc)\s*:/i.test(box.value));
}
function bindEvents() {
  $("send").onclick = () => send($("input").value);
  $("input").oninput = () => { resizeInput(); save("draft", $("input").value); };
  $("input").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(e.target.value); } };
  $("new").onclick = () => !busy && newChat();
  $("menu").onclick = () => $("side").classList.toggle("open");
  $("toggle").onclick = () => $("panel").classList.toggle("open");
  $("exportBrain").onclick = () => exportBrain(false);
  $("exportFull").onclick = () => exportBrain(true);
  $("file").onchange = e => { if (e.target.files[0] && !busy) importBrain(e.target.files[0]); e.target.value = ""; };
  $("clearAll").onclick = () => { if (!busy && confirm("Xoá toàn bộ lịch sử?")) { chats = []; newChat(); } };
  $("clearChat").onclick = () => removeChat(currentId);
  $("reset").onclick = () => { context = { lastQuery: "", lastEntry: null }; toast("Đã reset bộ nhớ tạm"); };
  $("list").onclick = () => alert(learned.map(e => e.question + " => " + e.answer).join("\n") || "Chưa học gì");
  $("forget").onclick = () => { if (confirm("Xoá mọi mục đã học?")) { learned = []; save("learned", learned); buildIndex(); renderAll(); } };
  $("theme").onclick = () => {
    const dark = (document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
    document.documentElement.dataset.theme = dark ? "light" : "dark"; save("theme", dark ? "light" : "dark");
  };
  $("jump").onclick = () => { $("messages").scrollTop = $("messages").scrollHeight; $("jump").hidden = true; };
  $("chips").onclick = e => { if (e.target.tagName === "BUTTON") send(e.target.textContent); };
  document.onkeydown = e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("input").focus(); }
    if ((e.ctrlKey || e.metaKey) && e.key === "/") { e.preventDefault(); $("panel").classList.toggle("open"); }
    if (e.key === "Escape") $("side").classList.remove("open");
  };
}

// ============ [MODULE] Khởi động ============
save("core_memory", K.CORE_MEMORY); // luôn ghi đè bằng bản trong code
const stored = load("learned", []);
learned = (Array.isArray(stored) ? stored : []).filter(e => validEntry(e) && !touchesCore(e.question, e.answer));
document.documentElement.dataset.theme = load("theme", "");
if (innerWidth > 1100) $("panel").classList.add("open");
buildIndex(); bindEvents();
const history = load("history", []);
chats = (Array.isArray(history) ? history : []).filter(validChat);
if (!chats.length) newChat(); else openChat(chats.some(c => c.id === load("current_chat_id")) ? load("current_chat_id") : chats[0].id);
$("input").value = load("draft", ""); resizeInput();
})();
