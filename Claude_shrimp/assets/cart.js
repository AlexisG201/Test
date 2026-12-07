/* Little Table Shrimp: demo cart. Runs only in this page. Stores nothing, sends nothing. */
(function () {
  "use strict";

  var ITEMS = {
    A: { zh: "示範包A", en: "Demo Pack A", weight: "600 g", price: 400 },
    B: { zh: "示範包B", en: "Demo Pack B", weight: "300 g", price: 220 }
  };
  var STEPS = ["cart", "details", "review", "pay", "result"];
  var MAX_QTY = 99;

  var cart = [];          // [{ id: "A", raw: "1" }]
  var step = "cart";
  var payChosen = false;

  var $ = function (id) { return document.getElementById(id); };
  var panel = $("cart-panel");
  if (!panel) { return; }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    var i;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "text") { el.textContent = attrs[k]; }
        else if (k === "class") { el.className = attrs[k]; }
        else { el.setAttribute(k, attrs[k]); }
      });
    }
    for (i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined) { continue; }
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return el;
  }

  function money(n) { return "NT$" + n.toLocaleString("en-US"); }

  // A quantity is valid only if it is a whole number from 1 to MAX_QTY.
  function parseQty(raw) {
    var s = String(raw).trim();
    if (!/^[0-9]+$/.test(s)) { return null; }
    var n = parseInt(s, 10);
    if (n < 1 || n > MAX_QTY) { return null; }
    return n;
  }

  function find(id) {
    for (var i = 0; i < cart.length; i++) { if (cart[i].id === id) { return cart[i]; } }
    return null;
  }

  function anyInvalid() {
    return cart.some(function (it) { return parseQty(it.raw) === null; });
  }

  function subtotal() {
    return cart.reduce(function (sum, it) {
      var q = parseQty(it.raw);
      return sum + (q === null ? 0 : q * ITEMS[it.id].price);
    }, 0);
  }

  function say(el, zh, en) { el.textContent = zh ? zh + " / " + en : ""; }

  /* ---------- add from product cards or from the cart ---------- */
  function add(id) {
    var it = find(id);
    var msg;
    if (it) {
      var q = parseQty(it.raw);
      it.raw = String(q === null ? 1 : Math.min(MAX_QTY, q + 1));
    } else {
      it = { id: id, raw: "1" };
      cart.push(it);
    }
    msg = "已加入" + ITEMS[id].zh + "，目前 " + it.raw + " 件 / Added " + ITEMS[id].en + ", now " + it.raw;
    document.querySelectorAll("[data-add-status]").forEach(function (s) { s.textContent = ""; });
    var own = document.querySelector('[data-add-status="' + id + '"]');
    if (own) { own.textContent = msg; }
    $("cart-live").textContent = msg;
    renderCart();
    setStep("cart", false);
  }

  function remove(id) {
    cart = cart.filter(function (it) { return it.id !== id; });
    $("cart-live").textContent = "已移除 / Removed " + ITEMS[id].en;
    renderCart();
  }

  /* ---------- screen 1: cart ---------- */
  function renderCart() {
    var list = $("cart-list");
    list.textContent = "";
    if (cart.length === 0) {
      list.appendChild(h("p", { "class": "cart-empty", text: "購物車是空的，請先加入商品。 / Your cart is empty. Please add an item." }));
    }
    cart.forEach(function (it) {
      var info = ITEMS[it.id];
      var inputId = "qty-" + it.id;
      var err = h("p", { "class": "err", id: "err-" + it.id, hidden: "", role: "alert" });
      var input = h("input", {
        id: inputId, type: "number", inputmode: "numeric", step: "1", min: "1", max: String(MAX_QTY),
        "aria-describedby": "err-" + it.id
      });
      input.value = it.raw;
      var line = h("div", { "class": "line", id: "line-" + it.id });
      var row = h("div", { "class": "cart-item" },
        h("div", null,
          h("div", { "class": "name", text: info.zh + " " + info.en + "（" + info.weight + "）" }),
          h("div", { "class": "meta", text: "示範價格（非真實售價）每包 " + money(info.price) + " / Demo price (not a real selling price) " + money(info.price) + " each" })
        ),
        line,
        h("div", { "class": "qty-row" },
          h("label", { "for": inputId, text: "數量 / Quantity" }),
          input,
          h("button", { type: "button", "class": "link-btn", "data-remove": it.id, "aria-label": "移除 / Remove " + info.en, text: "移除 / Remove" })
        ),
        err
      );
      input.addEventListener("input", function () { it.raw = input.value; refreshRow(it); refreshTotals(); });
      list.appendChild(row);
      refreshRow(it);
    });
    refreshTotals();
    $("cart-msg").textContent = "";
  }

  function refreshRow(it) {
    var q = parseQty(it.raw);
    var input = $("qty-" + it.id);
    var err = $("err-" + it.id);
    var line = $("line-" + it.id);
    if (!input) { return; }
    if (q === null) {
      input.setAttribute("aria-invalid", "true");
      err.hidden = false;
      err.textContent = "請輸入 1 到 " + MAX_QTY + " 的整數（不可為負數、小數或空白）。 / Enter a whole number from 1 to " + MAX_QTY + " (no negatives, decimals or blanks).";
      line.textContent = "-";
    } else {
      input.removeAttribute("aria-invalid");
      err.hidden = true;
      err.textContent = "";
      line.textContent = money(q * ITEMS[it.id].price);
    }
  }

  function refreshTotals() {
    var bad = anyInvalid();
    $("subtotal-amt").textContent = bad ? "-" : money(subtotal());
  }

  /* ---------- steps ---------- */
  function setStep(name, focus) {
    step = name;
    STEPS.forEach(function (s) {
      $("screen-" + s).hidden = (s !== name);
    });
    var idx = STEPS.indexOf(name);
    document.querySelectorAll("#stepper li").forEach(function (li, i) {
      li.className = i === idx ? "now" : (i < idx ? "done" : "");
      if (i === idx) { li.setAttribute("aria-current", "step"); } else { li.removeAttribute("aria-current"); }
    });
    if (name === "review") { renderReview(); }
    if (name === "pay") { payChosen = false; $("pay-mock").setAttribute("aria-pressed", "false"); $("pay-confirm").disabled = true; }
    if (focus !== false) {
      var head = $("screen-" + name).querySelector("h3");
      if (head) { head.setAttribute("tabindex", "-1"); head.focus(); }
    }
  }

  function tryLeaveCart() {
    var msg = $("cart-msg");
    if (cart.length === 0) {
      msg.textContent = "購物車是空的，無法繼續。請先加入商品。 / Your cart is empty, so you cannot continue. Please add an item first.";
      return;
    }
    if (anyInvalid()) {
      msg.textContent = "請先修正數量，才能繼續。 / Please fix the quantities before you continue.";
      return;
    }
    msg.textContent = "";
    setStep("details");
  }

  function renderReview() {
    var body = $("review-body");
    body.textContent = "";
    cart.forEach(function (it) {
      var q = parseQty(it.raw);
      var info = ITEMS[it.id];
      body.appendChild(h("tr", null,
        h("td", { text: info.zh + " " + info.en + "（" + info.weight + "）× " + q }),
        h("td", { text: money(q * info.price) })
      ));
    });
    $("review-subtotal").textContent = money(subtotal());
  }

  /* ---------- wire up ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-add]");
    if (t) { add(t.getAttribute("data-add")); return; }
    t = e.target.closest("[data-remove]");
    if (t) { remove(t.getAttribute("data-remove")); return; }
    t = e.target.closest("[data-go]");
    if (t) {
      var to = t.getAttribute("data-go");
      if (step === "cart" && to === "details") { tryLeaveCart(); } else { setStep(to); }
      return;
    }
    t = e.target.closest("[data-ask]");
    if (t) {
      var box = $("ask-box");
      box.hidden = !box.hidden;
      t.setAttribute("aria-expanded", String(!box.hidden));
      return;
    }
  });

  $("pay-mock").addEventListener("click", function () {
    payChosen = !payChosen;
    this.setAttribute("aria-pressed", String(payChosen));
    $("pay-confirm").disabled = !payChosen;
  });

  $("restart").addEventListener("click", function () {
    cart = [];
    renderCart();
    setStep("cart");
  });

  renderCart();
  setStep("cart", false);
})();
