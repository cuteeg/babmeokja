"use strict";

/* =========================================================
   1. 데이터 — 나중에 데이터베이스 테이블로 옮길 부분
   ========================================================= */

// 상품 분류
const CATEGORIES = [
  { name: "기본 김밥", tone: "yellow", desc: "매일 먹어도 편한 맛" },
  { name: "든든 김밥", tone: "red", desc: "고기와 참치로 꽉 채운" },
  { name: "샌드위치", tone: "blue", desc: "자리에서 한 손으로" },
  { name: "점심 세트", tone: "black", desc: "반반으로, 팀으로 함께" }
];

// 상품
const PRODUCTS = [
  { id: 1, name: "밥먹자 기본 김밥", category: "기본 김밥", price: 4500, stock: 30, image: "img/product-1.svg", size: "1줄", desc: "다섯 가지 속재료를 담은 기본 한 줄", ingredients: "단무지, 햄, 계란, 당근, 시금치, 우엉", allergy: "계란, 돼지고기, 대두, 밀" },
  { id: 2, name: "계란 듬뿍 김밥", category: "기본 김밥", price: 5000, stock: 25, image: "img/product-2.svg", size: "1줄", desc: "가늘게 썬 계란 지단을 가득 넣은 김밥", ingredients: "계란 지단, 당근, 오이, 단무지", allergy: "계란, 대두" },
  { id: 3, name: "참치마요 김밥", category: "든든 김밥", price: 5500, stock: 25, image: "img/product-3.svg", size: "1줄", desc: "깻잎으로 감싼 고소한 참치마요", ingredients: "참치, 마요네즈, 깻잎, 단무지, 당근", allergy: "계란, 대두" },
  { id: 4, name: "불고기 김밥", category: "든든 김밥", price: 6000, stock: 20, image: "img/product-4.svg", size: "1줄", desc: "달콤 짭짤하게 볶은 소불고기 김밥", ingredients: "소불고기, 시금치, 당근, 단무지", allergy: "쇠고기, 대두, 밀" },
  { id: 5, name: "햄에그 샌드위치", category: "샌드위치", price: 5800, stock: 20, image: "img/product-5.svg", size: "2조각", desc: "햄과 삶은 계란, 치즈를 겹겹이", ingredients: "식빵, 햄, 계란, 치즈, 토마토, 양상추", allergy: "계란, 우유, 돼지고기, 토마토, 밀" },
  { id: 6, name: "닭가슴살 샌드위치", category: "샌드위치", price: 6500, stock: 20, image: "img/product-6.svg", size: "1개", desc: "닭가슴살과 아삭한 오이로 담백하게", ingredients: "식빵, 닭가슴살, 토마토, 치즈, 오이, 양상추", allergy: "닭고기, 우유, 토마토, 밀" },
  { id: 7, name: "김밥 샌드위치 반반 세트", category: "점심 세트", price: 8500, stock: 15, image: "img/product-7.svg", size: "1인분", desc: "고르기 어려운 날, 둘 다 담은 도시락", ingredients: "기본 김밥 6조각, 햄에그 샌드위치 2조각", allergy: "계란, 우유, 돼지고기, 토마토, 대두, 밀" },
  { id: 8, name: "팀 점심 모둠 박스", category: "점심 세트", price: 32000, stock: 10, image: "img/product-8.svg", size: "4인분", desc: "회의실에서 나눠 먹는 4인 박스", ingredients: "기본·참치마요·불고기 김밥 18조각, 샌드위치 3조각", allergy: "계란, 우유, 돼지고기, 쇠고기, 닭고기, 토마토, 대두, 밀" }
];

// 회원 등급: minSpent(지금까지 결제한 금액) 이상이면 해당 등급, rate(%)만큼 적립
const GRADES = [
  { id: 1, name: "한입", rate: 1, minSpent: 0, tone: "yellow" },
  { id: 2, name: "한줄", rate: 3, minSpent: 50000, tone: "red" },
  { id: 3, name: "한판", rate: 5, minSpent: 150000, tone: "blue" },
  { id: 4, name: "한상", rate: 7, minSpent: 300000, tone: "black" }
];

const SIGNUP_POINT = 3000;
const DELIVERY_TIMES = ["11:00", "11:30", "12:00", "12:30", "13:00", "18:00"];

/* =========================================================
   2. 저장소 — 지금은 브라우저에 저장, 나중에 DB 호출로 교체
      users    회원   { id, name, email, salt, passwordHash, createdAt }
      orders   주문   { id, userId, items, subtotal, usedPoint, paid, ... }
      points   포인트 { id, userId, type, amount, orderId, createdAt }
      carts    장바구니 { 회원id 또는 "guest": { 상품id: 수량 } }
      sold     판매 수량 { 상품id: 수량 }
      session  로그인한 회원 id
   ========================================================= */
const memory = {}; // 브라우저 저장이 막혀 있을 때 쓰는 임시 공간
const db = {
  get(key, empty) {
    try {
      const raw = localStorage.getItem("babmeokja." + key);
      if (raw !== null) return JSON.parse(raw);
    } catch (e) { /* 아래에서 임시 공간 사용 */ }
    return key in memory ? memory[key] : empty;
  },
  set(key, value) {
    memory[key] = value;
    try { localStorage.setItem("babmeokja." + key, JSON.stringify(value)); } catch (e) { /* 임시 공간에만 저장 */ }
  }
};

/* ---------- 도우미 ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const won = (n) => n.toLocaleString("ko-KR") + "원";
const pt = (n) => n.toLocaleString("ko-KR") + "P";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const dateText = (iso) => new Date(iso).toLocaleString("ko-KR", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
const toneOf = (category) => (CATEGORIES.find((c) => c.name === category) || CATEGORIES[0]).tone;
const productsUrl = (category, q) => {
  const p = new URLSearchParams();
  if (category) p.set("category", category);
  if (q) p.set("q", q);
  return "#/products" + (p.toString() ? "?" + p : "");
};

/* =========================================================
   3. 회원 · 포인트 · 등급
   ========================================================= */
const currentUser = () => db.get("users", []).find((u) => u.id === db.get("session", null)) || null;

// 비밀번호는 원문 대신 되돌릴 수 없게 바꾼 값(해시)만 저장한다
async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(salt + password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const ordersOf = (userId) => db.get("orders", []).filter((o) => o.userId === userId);
const pointsOf = (userId) => db.get("points", []).filter((p) => p.userId === userId);
const pointBalance = (userId) => pointsOf(userId).reduce((sum, p) => sum + p.amount, 0);
const spentOf = (userId) => ordersOf(userId).reduce((sum, o) => sum + o.paid, 0);
const gradeFor = (spent) => [...GRADES].reverse().find((g) => spent >= g.minSpent);

function addPoint(userId, type, amount, orderId) {
  if (!amount) return;
  db.set("points", [...db.get("points", []), { id: newId(), userId, type, amount, orderId: orderId || null, createdAt: new Date().toISOString() }]);
}

function startSession(user) {
  // 로그인 전에 담은 상품을 회원 장바구니로 옮긴다
  const carts = db.get("carts", {});
  const mine = carts[user.id] || {};
  for (const [id, qty] of Object.entries(carts.guest || {})) mine[id] = (mine[id] || 0) + qty;
  carts[user.id] = mine;
  delete carts.guest;
  db.set("carts", carts);
  db.set("session", user.id);
}

/* =========================================================
   4. 재고 · 장바구니
   ========================================================= */
const stockOf = (product) => Math.max(0, product.stock - (db.get("sold", {})[product.id] || 0));
const cartKey = () => db.get("session", null) || "guest";

// 재고보다 많이 담긴 수량은 재고에 맞춘다
function cartLines() {
  const cart = db.get("carts", {})[cartKey()] || {};
  return Object.entries(cart)
    .map(([id, qty]) => ({ product: findProduct(id), qty }))
    .filter((l) => l.product)
    .map((l) => ({ product: l.product, qty: Math.min(l.qty, stockOf(l.product)) }))
    .filter((l) => l.qty > 0);
}
const cartTotal = (lines) => lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

function setCartQty(productId, qty) {
  const carts = db.get("carts", {});
  const cart = carts[cartKey()] || {};
  if (qty > 0) cart[productId] = qty; else delete cart[productId];
  carts[cartKey()] = cart;
  db.set("carts", carts);
  updateHeader();
}

function addToCart(productId, qty) {
  const product = findProduct(productId);
  const line = cartLines().find((l) => l.product.id === product.id);
  const before = line ? line.qty : 0;
  const after = Math.min(before + qty, stockOf(product));
  if (after === before) {
    toast(`남은 수량 ${before}개를 이미 모두 담았어요`, "#/cart", "장바구니 보기");
    return;
  }
  setCartQty(product.id, after);
  toast(`${product.name} ${after - before}개를 담았어요`, "#/cart", "장바구니 보기");
}

/* =========================================================
   5. 화면 그리기
   ========================================================= */
let toastTimer;
function toast(message, href, linkText) {
  const el = $("#toast");
  el.innerHTML = `<span>${esc(message)}</span>` + (href ? `<a href="${href}">${linkText}</a>` : "");
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 4000);
}

function updateHeader() {
  const user = currentUser();
  $$("[data-guest]").forEach((el) => { el.hidden = !!user; });
  $$("[data-member]").forEach((el) => { el.hidden = !user; });
  const count = cartLines().reduce((sum, l) => sum + l.qty, 0);
  $("#cartCount").hidden = count === 0;
  $("#cartCount").textContent = count;
}

function productCard(p) {
  const soldOut = stockOf(p) === 0;
  return `<li class="item">
    <a class="item-link" href="#/product/${p.id}">
      <img src="${p.image}" alt="" width="800" height="800" loading="lazy">
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.desc)}</p>
    </a>
    <div class="item-buy">
      <span class="price">${won(p.price)}</span>
      <button class="btn btn-line" type="button" data-add="${p.id}" aria-label="${esc(p.name)} ${soldOut ? "품절" : "담기"}" ${soldOut ? "disabled" : ""}>${soldOut ? "품절" : "담기"}</button>
    </div>
  </li>`;
}

const stepper = (qty, max, attr) => `<div class="stepper" role="group" aria-label="수량">
    <button type="button" ${attr} data-step="-1" aria-label="하나 빼기" ${qty <= 1 ? "disabled" : ""}>−</button>
    <output>${qty}</output>
    <button type="button" ${attr} data-step="1" aria-label="하나 더하기" ${qty >= max ? "disabled" : ""}>+</button>
  </div>`;

const sumRow = (label, value, cls = "") => `<div class="sum-row ${cls}"><dt>${label}</dt><dd>${value}</dd></div>`;

const views = {
  home() {
    $("#catBands").innerHTML = CATEGORIES.map((c) => `<a class="tone-${c.tone}" href="${productsUrl(c.name)}"><strong>${c.name}</strong><span>${c.desc}</span></a>`).join("");
    // 분류마다 하나씩 보여준다
    $("#homeProducts").innerHTML = CATEGORIES.map((c) => PRODUCTS.find((p) => p.category === c.name)).filter(Boolean).map(productCard).join("");
    $("#gradeIntro").textContent = `가입하면 바로 ${pt(SIGNUP_POINT)}를 드려요. 지금까지 결제한 금액에 따라 등급이 오르고, 주문할 때마다 결제 금액의 ${GRADES[0].rate}%에서 ${GRADES[GRADES.length - 1].rate}%까지 쌓여요.`;
    $("#gradeList").innerHTML = GRADES.map((g) => `<li><strong>${g.name}</strong><div class="grade-track">
        <span class="grade-bar tone-${g.tone}" style="--rate:${g.rate}">${g.rate}%</span>
        <span class="grade-cond">${g.minSpent ? won(g.minSpent) + "부터" : "가입하면 바로"}</span></div></li>`).join("");
  },

  products(param, query) {
    const category = CATEGORIES.some((c) => c.name === query.get("category")) ? query.get("category") : "";
    const q = (query.get("q") || "").trim();
    if ($("#searchInput").value.trim() !== q) $("#searchInput").value = q;

    $("#filters").innerHTML = [{ name: "", label: "전체" }, ...CATEGORIES].map((c) =>
      `<button type="button" data-filter="${c.name}" aria-pressed="${c.name === category}">${c.tone ? `<i class="tone-${c.tone}"></i>` : ""}${c.label || c.name}</button>`).join("");

    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = PRODUCTS.filter((p) => {
      const text = [p.name, p.category, p.desc, p.ingredients].join(" ").toLowerCase();
      return (!category || p.category === category) && words.every((w) => text.includes(w));
    });
    $("#resultText").textContent = q ? `‘${q}’ 검색 결과 ${list.length}개` : `메뉴 ${list.length}개`;
    $("#productList").innerHTML = list.map(productCard).join("");
    if (!list.length) {
      $("#productList").innerHTML = `<li class="empty" style="grid-column:1/-1"><p>찾는 메뉴가 없어요. 다른 재료나 이름으로 검색해 보세요.</p><a class="btn btn-black" href="#/products">전체 메뉴 보기</a></li>`;
    }
  },

  product(id) {
    const p = findProduct(id);
    if (!p) return "notfound";
    const stock = stockOf(p);
    document.title = `${p.name} | 밥먹자`;
    $("#productDetail").innerHTML = `
      <a class="text-link back" href="${productsUrl(p.category)}">${p.category} 더 보기</a>
      <div class="detail">
        <img class="detail-img" src="${p.image}" alt="${esc(p.name)} 그림" width="800" height="800">
        <div>
          <span class="tag tone-${toneOf(p.category)}">${p.category}</span>
          <h1 tabindex="-1">${esc(p.name)}</h1>
          <p class="lead">${esc(p.desc)}</p>
          <span class="price">${won(p.price)}</span>
          <dl class="spec">
            <div><dt>양</dt><dd>${esc(p.size)}</dd></div>
            <div><dt>재료</dt><dd>${esc(p.ingredients)}</dd></div>
            <div><dt>알레르기</dt><dd>${esc(p.allergy)} 포함</dd></div>
            <div><dt>남은 수량</dt><dd>${stock ? stock + "개" : "품절"}</dd></div>
          </dl>
          ${stock ? `<div class="buy-row" id="buyRow" data-qty="1">${stepper(1, stock, "data-detail-step")}<button class="btn btn-black" type="button" data-add="${p.id}" data-from-detail>장바구니에 담기</button></div>`
            : `<button class="btn btn-black btn-wide" type="button" disabled>품절</button>`}
        </div>
      </div>`;
  },

  cart() {
    const lines = cartLines();
    if (!lines.length) {
      $("#cartBody").innerHTML = `<div class="empty"><p>아직 담은 메뉴가 없어요.</p><a class="btn btn-black" href="#/products">메뉴 보기</a></div>`;
      return;
    }
    $("#cartBody").innerHTML = `<div class="two-col">
      <ul class="cart-list">${lines.map(({ product: p, qty }) => `<li class="cart-item">
        <a href="#/product/${p.id}" tabindex="-1" aria-hidden="true"><img src="${p.image}" alt="" width="800" height="800"></a>
        <div><h2><a href="#/product/${p.id}">${esc(p.name)}</a></h2><span class="unit">${won(p.price)}</span></div>
        <span class="price">${won(p.price * qty)}</span>
        <div class="cart-ctrl">${stepper(qty, stockOf(p), `data-cart-step="${p.id}"`)}<button class="link-btn" type="button" data-remove="${p.id}" aria-label="${esc(p.name)} 삭제">삭제</button></div>
      </li>`).join("")}</ul>
      <aside class="summary" aria-label="장바구니 합계">
        <dl>${sumRow("상품 수량", lines.reduce((s, l) => s + l.qty, 0) + "개")}${sumRow("합계", won(cartTotal(lines)), "total")}</dl>
        <a class="btn btn-black" href="#/checkout">주문하기</a>
      </aside></div>`;
  },

  checkout() {
    const user = currentUser();
    if (!cartLines().length) return go("#/cart");
    if (!user) {
      afterLogin = "#/checkout";
      toast("로그인하면 주문을 이어갈 수 있어요");
      return go("#/login");
    }
    const last = ordersOf(user.id).pop();
    $("#coName").value = last ? last.receiver : user.name;
    $("#coPhone").value = last ? last.phone : "";
    $("#coAddr").value = last ? last.address : "";
    $("#coTime").innerHTML = DELIVERY_TIMES.map((t) => `<option ${t === "12:00" ? "selected" : ""}>${t}</option>`).join("");
    $("#coPoint").value = "0";
    $("#coBalance").textContent = `(가진 포인트 ${pt(pointBalance(user.id))})`;
    clearErrors("#checkoutForm");
    drawSummary();
  },

  order(id) {
    const user = currentUser();
    const o = user && ordersOf(user.id).find((x) => x.id === id);
    if (!user) { afterLogin = "#/order/" + id; return go("#/login"); }
    if (!o) return "notfound";
    const isNew = justOrdered && justOrdered.id === id;
    $("#orderDetail").innerHTML = `
      <h1 tabindex="-1">${isNew ? "주문을 남겼어요" : "주문 내역"}</h1>
      ${isNew ? `<p class="lead" style="margin-top:12px">${o.earnedPoint ? pt(o.earnedPoint) + "가 쌓였어요." : ""}${justOrdered.newGrade ? ` 등급이 ‘${justOrdered.newGrade}’(으)로 올랐어요!` : ""}</p>` : ""}
      <div class="order-box"><h2>주문번호 ${o.orderNo}</h2><dl>
        ${o.items.map((i) => sumRow(`${esc(i.name)} ${i.qty}개`, won(i.price * i.qty))).join("")}
        ${sumRow("상품 합계", won(o.subtotal))}
        ${sumRow("포인트 사용", o.usedPoint ? "−" + pt(o.usedPoint) : pt(0))}
        ${sumRow("체험 결제 금액", won(o.paid), "total")}
        ${sumRow(`적립 포인트 (${o.gradeName} ${o.rate}%)`, pt(o.earnedPoint))}</dl></div>
      <div class="order-box"><h2>받는 곳</h2><dl>
        ${sumRow("받는 분", esc(o.receiver))}${sumRow("연락처", esc(o.phone))}
        ${sumRow("받을 시간", o.time)}${sumRow("주문한 때", dateText(o.createdAt))}</dl>
        <p style="margin-top:6px">${esc(o.address)}</p></div>
      <div class="order-actions"><a class="btn btn-black" href="#/mypage">마이페이지로</a><a class="btn btn-line" href="#/products">메뉴 보기</a></div>`;
  },

  login() {
    if (currentUser()) return go("#/mypage");
    $("#loginForm").reset();
    $("#loginErr").textContent = "";
  },

  signup() {
    if (currentUser()) return go("#/mypage");
    $("#signupForm").reset();
    clearErrors("#signupForm");
    $("#signupLead").textContent = `가입하면 바로 쓸 수 있는 ${pt(SIGNUP_POINT)}를 드려요.`;
  },

  mypage() {
    const user = currentUser();
    if (!user) { afterLogin = "#/mypage"; return go("#/login"); }
    const spent = spentOf(user.id);
    const grade = gradeFor(spent);
    const next = GRADES.find((g) => g.minSpent > spent);
    const percent = next ? Math.floor((spent - grade.minSpent) / (next.minSpent - grade.minSpent) * 100) : 100;
    const orders = ordersOf(user.id).reverse();
    const points = pointsOf(user.id).reverse();
    $("#mypageBody").innerHTML = `
      <div class="my-top"><h1 tabindex="-1">${esc(user.name)}님, 밥 먹을까요?</h1><button class="btn btn-line" type="button" id="logoutBtn">로그아웃</button></div>
      <div class="my-cards">
        <div class="my-grade">내 등급<strong class="big">${grade.name}</strong>결제 금액의 ${grade.rate}%가 포인트로 쌓여요.
          <div class="bar" role="progressbar" aria-label="다음 등급까지" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><i style="width:${percent}%"></i></div>
          ${next ? `${won(next.minSpent - spent)} 더 결제하면 ‘${next.name}’ 등급, ${next.rate}% 적립` : "가장 높은 등급이에요."}</div>
        <div class="my-point">가진 포인트<strong class="big" id="myPoint">${pt(pointBalance(user.id))}</strong>1P를 1원처럼 주문할 때 쓸 수 있어요.</div>
      </div>
      <div class="my-cols">
        <section><h2>주문 내역</h2>${orders.length ? `<ul class="rows">${orders.map((o) => `<li><a class="row" href="#/order/${o.id}"><span><b>${esc(o.items[0].name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}가지` : ""}</b><small>${dateText(o.createdAt)}</small></span><span>${won(o.paid)}</span></a></li>`).join("")}</ul>`
          : `<div class="empty"><p>아직 주문이 없어요.</p><a class="btn btn-black" href="#/products">메뉴 보기</a></div>`}</section>
        <section><h2>포인트 내역</h2><ul class="rows">${points.map((p) => `<li class="row"><span><b>${p.type}</b><small>${dateText(p.createdAt)}</small></span><span class="${p.amount < 0 ? "minus" : ""}">${p.amount > 0 ? "+" : "−"}${pt(Math.abs(p.amount))}</span></li>`).join("")}</ul></section>
      </div>`;
  },

  notfound() {}
};

/* ---------- 결제 요약 ---------- */
function checkoutNumbers() {
  const user = currentUser();
  const lines = cartLines();
  const subtotal = cartTotal(lines);
  const typed = Number($("#coPoint").value.replace(/\D/g, "")) || 0;
  const usedPoint = Math.min(typed, pointBalance(user.id), subtotal);
  const paid = subtotal - usedPoint;
  const grade = gradeFor(spentOf(user.id));
  return { user, lines, subtotal, usedPoint, paid, grade, earnedPoint: Math.floor(paid * grade.rate / 100) };
}
function drawSummary() {
  const n = checkoutNumbers();
  $("#checkoutSummary").innerHTML = `<h2>주문 요약</h2><dl>
    ${n.lines.map((l) => sumRow(`${esc(l.product.name)} ${l.qty}개`, won(l.product.price * l.qty))).join("")}
    ${sumRow("포인트 사용", n.usedPoint ? "−" + pt(n.usedPoint) : pt(0))}
    ${sumRow("체험 결제 금액", won(n.paid), "total")}
    ${sumRow(`쌓일 포인트 (${n.grade.name} ${n.grade.rate}%)`, pt(n.earnedPoint))}</dl>
    <button class="btn btn-black" type="submit">체험 결제하기</button>`;
}

/* ---------- 입력 오류 표시 ---------- */
function setError(id, message) {
  const input = $("#" + id);
  $("#" + id + "Err").textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  input.setAttribute("aria-describedby", id + "Err");
}
function clearErrors(form) {
  $$(form + " .error").forEach((e) => { e.textContent = ""; });
  $$(form + " [aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
}
// { 입력칸id: 오류 문구 } 를 표시하고, 모두 통과하면 true
function showErrors(errors) {
  Object.entries(errors).forEach(([id, msg]) => setError(id, msg));
  const first = Object.keys(errors).find((id) => errors[id]);
  if (first) $("#" + first).focus();
  return !first;
}

/* =========================================================
   6. 화면 이동 (주소의 # 뒤를 보고 화면을 바꾼다)
   ========================================================= */
let afterLogin = null;   // 로그인 뒤 돌아갈 화면
let justOrdered = null;  // 방금 끝난 주문
const TITLES = { products: "메뉴", cart: "장바구니", checkout: "체험 결제", order: "주문 내역", login: "로그인", signup: "회원가입", mypage: "마이페이지", notfound: "없는 페이지" };

function go(hash) { location.replace(hash); return "stop"; }

function render(moveFocus) {
  if (location.hash && !location.hash.startsWith("#/")) return;
  const [path, queryText] = location.hash.replace(/^#\/?/, "").split("?");
  let [name, param] = path.split("/");
  name = name || "home";
  if (!Object.prototype.hasOwnProperty.call(views, name)) name = "notfound";
  if (!["login", "signup", "checkout"].includes(name)) afterLogin = null;
  document.title = TITLES[name] ? `${TITLES[name]} | 밥먹자` : "밥먹자 | 김밥과 샌드위치";

  const result = views[name](param, new URLSearchParams(queryText || ""));
  if (result === "stop") return;
  if (result === "notfound") { name = "notfound"; document.title = "없는 페이지 | 밥먹자"; }
  if (name !== "order") justOrdered = null;

  $$("[data-view]").forEach((v) => { v.hidden = v.dataset.view !== name; });
  $$("[data-nav]").forEach((a) => {
    const on = a.dataset.nav === name || (a.dataset.nav === "products" && name === "product");
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  updateHeader();
  slider.setActive(name === "home");
  if (moveFocus) {
    window.scrollTo(0, 0);
    const title = $(`[data-view="${name}"] h1`);
    if (title) title.focus({ preventScroll: true });
  }
}

// 검색·필터는 화면을 맨 위로 올리지 않고 목록만 바꾼다
function updateList(category, q) {
  history.replaceState(null, "", productsUrl(category, q));
  render(false);
}
const selectedCategory = () => { const b = $('#filters [aria-pressed="true"]'); return b ? b.dataset.filter : ""; };

/* =========================================================
   7. 첫 화면 슬라이드 (6초마다 교차)
   ========================================================= */
const slider = (() => {
  const SECONDS = 6;
  const slides = $$(".slide");
  let index = 0, timer = null, paused = false, active = false;
  $("#slideDots").innerHTML = slides.map((s, i) => `<button type="button" data-slide="${i}" aria-label="${i + 1}번째 슬라이드"></button>`).join("");

  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle("is-on", n === index));
    $$("#slideDots button").forEach((d, n) => { if (n === index) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
  }
  function restart() {
    clearInterval(timer);
    if (active && !paused) timer = setInterval(() => show(index + 1), SECONDS * 1000);
  }
  $("#slideDots").addEventListener("click", (e) => {
    const b = e.target.closest("[data-slide]");
    if (b) { show(Number(b.dataset.slide)); restart(); }
  });
  $("#slidePause").addEventListener("click", (e) => {
    paused = !paused;
    e.currentTarget.classList.toggle("is-paused", paused);
    e.currentTarget.setAttribute("aria-label", paused ? "슬라이드 다시 넘기기" : "슬라이드 멈추기");
    restart();
  });
  show(0);
  return { setActive(on) { if (on !== active) { active = on; restart(); } } };
})();

/* =========================================================
   8. 버튼과 입력 처리
   ========================================================= */
document.addEventListener("click", (e) => {
  const t = e.target.closest("button, a");
  if (!t) return;
  if (t.matches(".skip")) { e.preventDefault(); $("#main").focus(); return; }
  if (t.closest("#toast")) $("#toast").classList.remove("is-on");

  if (t.dataset.add) {
    const row = "fromDetail" in t.dataset ? $("#buyRow") : null;
    addToCart(t.dataset.add, row ? Number(row.dataset.qty) : 1);
  } else if ("detailStep" in t.dataset) {
    const row = $("#buyRow");
    const max = stockOf(findProduct($("#buyRow [data-add]").dataset.add));
    const qty = Math.min(max, Math.max(1, Number(row.dataset.qty) + Number(t.dataset.step)));
    row.dataset.qty = qty;
    row.querySelector("output").textContent = qty;
    row.querySelector('[data-step="-1"]').disabled = qty <= 1;
    row.querySelector('[data-step="1"]').disabled = qty >= max;
  } else if (t.dataset.cartStep) {
    const id = Number(t.dataset.cartStep), step = t.dataset.step;
    const line = cartLines().find((l) => l.product.id === id);
    if (line) setCartQty(id, Math.max(1, Math.min(line.qty + Number(step), stockOf(line.product))));
    views.cart();
    const same = $(`[data-cart-step="${id}"][data-step="${step}"]:not(:disabled)`) || $(`[data-cart-step="${id}"]:not(:disabled)`);
    if (same) same.focus();
  } else if (t.dataset.remove) {
    setCartQty(Number(t.dataset.remove), 0);
    views.cart();
    $('[data-view="cart"] h1').focus();
    toast("장바구니에서 뺐어요");
  } else if ("filter" in t.dataset) {
    updateList(t.dataset.filter, $("#searchInput").value.trim());
    $('#filters [aria-pressed="true"]').focus();
  } else if (t.id === "useAllPoint") {
    const n = checkoutNumbers();
    $("#coPoint").value = Math.min(pointBalance(n.user.id), n.subtotal);
    drawSummary();
  } else if (t.id === "logoutBtn") {
    db.set("session", null);
    toast("로그아웃했어요");
    location.hash = "#/";
  }
});

$("#searchForm").addEventListener("submit", (e) => { e.preventDefault(); updateList(selectedCategory(), $("#searchInput").value.trim()); });
$("#searchInput").addEventListener("input", (e) => updateList(selectedCategory(), e.target.value.trim()));

$("#coPoint").addEventListener("input", drawSummary);
$("#coPoint").addEventListener("change", (e) => { e.target.value = checkoutNumbers().usedPoint; });

// 오류가 난 칸을 고치기 시작하면 오류 문구를 지운다
document.addEventListener("input", (e) => {
  if (e.target.getAttribute("aria-invalid") === "true") setError(e.target.id, "");
});

let busy = false; // 가입 버튼을 연달아 눌러도 한 번만 처리
$("#signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy) return;
  const name = $("#suName").value.trim(), email = $("#suEmail").value.trim().toLowerCase();
  const pw = $("#suPw").value, pw2 = $("#suPw2").value;
  const users = db.get("users", []);
  const ok = showErrors({
    suName: name ? "" : "이름을 넣어 주세요.",
    suEmail: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "이메일을 name@company.com 형태로 넣어 주세요."
      : users.some((u) => u.email === email) ? "이미 가입한 이메일이에요. 로그인해 주세요." : "",
    suPw: pw.length >= 8 ? "" : "비밀번호를 8자 이상 넣어 주세요.",
    suPw2: pw === pw2 ? "" : "위에 넣은 비밀번호와 달라요."
  });
  if (!ok) return;
  busy = true;
  try {
    const salt = newId();
    const user = { id: newId(), name, email, salt, passwordHash: await hashPassword(pw, salt), createdAt: new Date().toISOString() };
    db.set("users", [...users, user]);
    addPoint(user.id, "가입 축하", SIGNUP_POINT);
    startSession(user);
    toast(`가입했어요. ${pt(SIGNUP_POINT)}를 드렸어요`);
    location.hash = afterLogin || "#/mypage";
  } catch (err) {
    setError("suPw2", "이 주소에서는 가입할 수 없어요. https로 시작하는 주소로 열어 주세요.");
  } finally { busy = false; }
});

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = $("#liEmail").value.trim().toLowerCase(), pw = $("#liPw").value;
  const user = db.get("users", []).find((u) => u.email === email);
  let match = false;
  try { match = !!user && user.passwordHash === await hashPassword(pw, user.salt); } catch (err) { /* 아래 안내로 처리 */ }
  if (!match) {
    $("#loginErr").textContent = "이메일이나 비밀번호가 맞지 않아요. 다시 확인해 주세요.";
    $("#liPw").focus();
    return;
  }
  startSession(user);
  toast(`${user.name}님, 반가워요`);
  location.hash = afterLogin || "#/";
});

$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!currentUser() || !cartLines().length) { render(true); return; }
  const receiver = $("#coName").value.trim(), phone = $("#coPhone").value.trim(), address = $("#coAddr").value.trim();
  const ok = showErrors({
    coName: receiver ? "" : "받는 분 이름을 넣어 주세요.",
    coPhone: /^0\d{8,10}$/.test(phone.replace(/[\s-]/g, "")) ? "" : "연락처를 010-0000-0000 형태로 넣어 주세요.",
    coAddr: address ? "" : "받을 주소와 층을 넣어 주세요."
  });
  if (!ok) return;

  const n = checkoutNumbers();
  const now = new Date();
  const ymd = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((v) => String(v).padStart(2, "0")).join("");
  const orders = db.get("orders", []);
  const order = {
    id: newId(), orderNo: `${ymd}-${String(orders.length + 1).padStart(4, "0")}`, userId: n.user.id,
    items: n.lines.map((l) => ({ productId: l.product.id, name: l.product.name, price: l.product.price, qty: l.qty })),
    subtotal: n.subtotal, usedPoint: n.usedPoint, paid: n.paid,
    gradeName: n.grade.name, rate: n.grade.rate, earnedPoint: n.earnedPoint,
    receiver, phone, address, time: $("#coTime").value, createdAt: now.toISOString()
  };
  db.set("orders", [...orders, order]);
  addPoint(n.user.id, "주문에 사용", -n.usedPoint, order.id);
  addPoint(n.user.id, "주문 적립", n.earnedPoint, order.id);

  const sold = db.get("sold", {});
  n.lines.forEach((l) => { sold[l.product.id] = (sold[l.product.id] || 0) + l.qty; });
  db.set("sold", sold);
  const carts = db.get("carts", {});
  delete carts[n.user.id];
  db.set("carts", carts);

  const newGrade = gradeFor(spentOf(n.user.id));
  justOrdered = { id: order.id, newGrade: newGrade.id > n.grade.id ? newGrade.name : null };
  location.replace("#/order/" + order.id);
});

/* ---------- 시작 ---------- */
$$("[data-cat-link]").forEach((a) => { a.href = productsUrl(a.dataset.catLink); });
window.addEventListener("hashchange", () => render(true));
// 다른 탭에서 바뀐 내용 반영 (입력 중인 화면은 건드리지 않는다)
window.addEventListener("storage", () => {
  if (/^#\/(cart|mypage|products)/.test(location.hash)) render(false); else updateHeader();
});
render(false);
