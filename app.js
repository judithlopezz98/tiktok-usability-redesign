(function () {
  "use strict";
  var phone = document.getElementById("phone");
  var toast = document.getElementById("toast");
  var toastTimer = null;
  var current = "home";
  var hapticsOn = false;

  function buzz() {
    if (hapticsOn && navigator.vibrate) navigator.vibrate(12);
  }
  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2600);
  }

  /* ---------- navigation ---------- */
  var navMap = { home: "home", stories: "home", shop: "shop", orders: "shop", order: "shop", cart: "shop", checkout: "shop", confirmation: "shop", create: "create", inbox: "inbox", profile: "profile", accessibility: "profile" };
  function go(name) {
    document.querySelectorAll(".screen").forEach(function (s) { s.hidden = true; });
    var target = document.getElementById("screen-" + name);
    if (!target) return;
    target.hidden = false;
    current = name;
    var nav = document.getElementById("bottomNav");
    nav.hidden = name === "create";
    nav.querySelectorAll("button").forEach(function (b) {
      var on = b.dataset.go === navMap[name];
      b.classList.toggle("is-on", on);
      if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    var scroller = target.querySelector(".scroll");
    if (scroller) scroller.scrollTop = 0;
    var heading = target.querySelector("h1");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    buzz();
  }
  document.addEventListener("click", function (e) {
    var orderBtn = e.target.closest("[data-open-order]");
    if (orderBtn) { openOrder(orderBtn.dataset.openOrder, orderBtn.dataset.return || "orders"); return; }
    var goBtn = e.target.closest("[data-go]");
    if (goBtn) { go(goBtn.dataset.go); return; }
    var toastBtn = e.target.closest("[data-toast]");
    if (toastBtn) showToast(toastBtn.dataset.toast);
  });

  /* ---------- home feed tabs ---------- */
  var feeds = {
    foryou: {
      media: "assets/matcha-hero.jpg",
      alt: "Elena Lin pouring steamed milk into an iced matcha latte in a modern kitchen",
      tag: "For You · #12",
      caption: "“Pour oat milk slowly over whisked ceremonial matcha so the layers stay crisp.”",
      handle: "@elenacooks", avatar: "assets/elena-face.jpg",
      title: "2-minute iced matcha latte", sound: "Original sound — Elena Lin"
    },
    following: {
      media: "assets/desk-setup.jpg",
      alt: "Calm creator desk with a ring light, monitor and microphone",
      tag: "Following · New",
      caption: "“Dim the ring light to 40 percent and the desk stops looking like a studio.”",
      handle: "@samchen", avatar: "assets/ring-light.jpg",
      title: "Calm desk lighting guide", sound: "Original sound — Sam Chen"
    },
    live: {
      media: "assets/headphones.jpg",
      alt: "Headphones beside a creator desk during a live session",
      tag: "LIVE · 2.4K watching",
      caption: "“Live now: building a synth loop from scratch, captions on.”",
      handle: "@marcuscole", avatar: "assets/headphones.jpg",
      title: "Live synth jam and Q&A", sound: "Live audio — Marcus Cole"
    }
  };
  document.querySelectorAll("[data-feed]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-feed]").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      var f = feeds[btn.dataset.feed];
      var media = document.getElementById("feedMedia");
      media.src = f.media; media.alt = f.alt;
      document.getElementById("feedTag").textContent = f.tag;
      document.getElementById("feedCaption").textContent = f.caption;
      document.getElementById("feedHandle").textContent = f.handle;
      document.getElementById("feedAvatar").src = f.avatar;
      document.getElementById("feedTitle").textContent = f.title;
      document.getElementById("feedSound").textContent = f.sound;
      buzz();
    });
  });

  /* like / save / follow */
  function togglePressed(btn, onText, offText, labelEl) {
    var on = btn.getAttribute("aria-pressed") !== "true";
    btn.setAttribute("aria-pressed", String(on));
    if (labelEl) labelEl.textContent = on ? onText : offText;
    return on;
  }
  var likeBtn = document.getElementById("likeBtn");
  likeBtn.addEventListener("click", function () {
    var on = togglePressed(likeBtn, "Liked · 42K", "Like · 42K", document.getElementById("likeLabel"));
    showToast(on ? "Liked. Find it later in Profile, Liked." : "Like removed.");
  });
  var saveBtn = document.getElementById("saveBtn");
  saveBtn.addEventListener("click", function () {
    var on = togglePressed(saveBtn, "Saved · 8.9K", "Save · 8.9K", document.getElementById("saveLabel"));
    showToast(on ? "Saved to your collection." : "Removed from saved.");
  });
  var followBtn = document.getElementById("followBtn");
  followBtn.addEventListener("click", function () {
    var on = togglePressed(followBtn, null, null, null);
    followBtn.textContent = on ? "Following" : "Follow";
    showToast(on ? "Following " + document.getElementById("feedHandle").textContent : "Unfollowed.");
  });

  /* ---------- stories filter ---------- */
  document.querySelectorAll("[data-story-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-story-filter]").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      var filter = btn.dataset.storyFilter, visible = 0;
      document.querySelectorAll(".story-card").forEach(function (card) {
        var show = filter === "all" || card.dataset.type === filter;
        card.hidden = !show;
        if (show) visible++;
      });
      document.getElementById("storyEmpty").hidden = visible > 0;
      buzz();
    });
  });

  /* ---------- shop: search, categories, cart ---------- */
  var activeCat = "all";
  function filterProducts() {
    var q = document.getElementById("shopSearch").value.trim().toLowerCase();
    var visible = 0;
    document.querySelectorAll(".product-card").forEach(function (card) {
      var catOk = activeCat === "all" || card.dataset.cat.split(" ").indexOf(activeCat) !== -1;
      var qOk = !q || card.dataset.name.indexOf(q) !== -1;
      card.hidden = !(catOk && qOk);
      if (catOk && qOk) visible++;
    });
    document.getElementById("productEmpty").hidden = visible > 0;
  }
  document.getElementById("shopSearch").addEventListener("input", filterProducts);
  document.querySelectorAll("[data-cat]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-cat]").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      activeCat = btn.dataset.cat;
      filterProducts();
      buzz();
    });
  });
  var products = {
    "ring-light": { name: "Studio Ring Light", seller: "Lumia Studio", price: 28.00, image: "assets/ring-light.jpg", alt: "Studio ring light glowing above a creator desk" },
    "barrier-serum": { name: "Barrier Serum", seller: "GlowLab", price: 22.50, image: "", alt: "Barrier serum bottle illustration" },
    "lumia-tripod": { name: "Lumia Mini Tripod", seller: "Lumia Studio", price: 34.99, image: "assets/tripod.jpg", alt: "Lumia magnetic mini tripod in matte black" },
    "audiocraft-headphones": { name: "AudioCraft Headphones", seller: "AudioCraft Official", price: 59.00, image: "assets/headphones.jpg", alt: "Wireless headphones resting beside a creator desk" }
  };
  var cartItems = { "ring-light": 1 };
  function money(value) { return "$" + value.toFixed(2); }
  function cartEntries() {
    return Object.keys(cartItems).filter(function (id) { return cartItems[id] > 0; }).map(function (id) {
      return { id: id, product: products[id], qty: cartItems[id] };
    });
  }
  function cartTotals() {
    var entries = cartEntries();
    var count = entries.reduce(function (sum, item) { return sum + item.qty; }, 0);
    var subtotal = entries.reduce(function (sum, item) { return sum + item.product.price * item.qty; }, 0);
    var method = document.querySelector('input[name="delivery"]:checked');
    var express = method && method.value === "express";
    var shipping = count === 0 ? 0 : express ? 9.99 : subtotal >= 50 ? 0 : 4.99;
    return { entries: entries, count: count, subtotal: subtotal, shipping: shipping, total: subtotal + shipping, express: express };
  }
  function productVisual(product) {
    if (product.image) {
      var img = document.createElement("img");
      img.src = product.image; img.alt = "";
      return img;
    }
    var visual = document.createElement("div");
    visual.className = "serum-visual"; visual.setAttribute("role", "img"); visual.setAttribute("aria-label", product.alt);
    visual.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="48" y="14" width="24" height="16" rx="3" fill="#262629"/><path d="M54 30h12v10H54z" fill="#9EAEAD"/><rect x="38" y="40" width="44" height="66" rx="10" fill="#123b3a"/><rect x="46" y="58" width="28" height="30" rx="4" fill="#FFF6E9"/><path d="M51 68h18M51 76h12" stroke="#123b3a" stroke-width="3" stroke-linecap="round"/></svg>';
    return visual;
  }
  function renderCart() {
    var totals = cartTotals();
    document.getElementById("cartCount").textContent = totals.count;
    document.getElementById("cartBtn").setAttribute("aria-label", "Open cart, " + totals.count + (totals.count === 1 ? " item" : " items"));
    document.getElementById("cartHeaderCount").textContent = totals.count + (totals.count === 1 ? " item" : " items");
    var wrap = document.getElementById("cartItems");
    wrap.innerHTML = "";
    totals.entries.forEach(function (item) {
      var article = document.createElement("article");
      article.className = "cart-item";
      article.appendChild(productVisual(item.product));
      var main = document.createElement("div"); main.className = "cart-item-main";
      var top = document.createElement("div"); top.className = "row-between";
      var title = document.createElement("h2"); title.textContent = item.product.name;
      var lineTotal = document.createElement("strong"); lineTotal.className = "price"; lineTotal.textContent = money(item.product.price * item.qty);
      top.appendChild(title); top.appendChild(lineTotal);
      var meta = document.createElement("p"); meta.className = "cart-item-meta";
      meta.textContent = item.product.seller + " · " + money(item.product.price) + " each";
      var actions = document.createElement("div"); actions.className = "cart-item-actions";
      var qty = document.createElement("div"); qty.className = "qty-control";
      qty.setAttribute("role", "group"); qty.setAttribute("aria-label", "Quantity for " + item.product.name);
      var minus = document.createElement("button"); minus.textContent = "−";
      minus.setAttribute("aria-label", "Decrease quantity of " + item.product.name);
      minus.disabled = item.qty <= 1;
      minus.addEventListener("click", function () { cartItems[item.id]--; renderCart(); renderCheckout(); buzz(); });
      var value = document.createElement("span"); value.className = "qty-value"; value.textContent = item.qty;
      value.setAttribute("aria-label", "Quantity " + item.qty);
      var plus = document.createElement("button"); plus.textContent = "+";
      plus.setAttribute("aria-label", "Increase quantity of " + item.product.name);
      plus.addEventListener("click", function () { cartItems[item.id]++; renderCart(); renderCheckout(); buzz(); });
      qty.appendChild(minus); qty.appendChild(value); qty.appendChild(plus);
      var remove = document.createElement("button"); remove.className = "remove-btn"; remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + item.product.name + " from cart");
      remove.addEventListener("click", function () {
        delete cartItems[item.id]; renderCart(); renderCheckout();
        showToast(item.product.name + " removed from cart."); buzz();
      });
      actions.appendChild(qty); actions.appendChild(remove);
      main.appendChild(top); main.appendChild(meta); main.appendChild(actions);
      article.appendChild(main); wrap.appendChild(article);
    });
    document.getElementById("cartEmpty").hidden = totals.count > 0;
    document.getElementById("cartSummary").hidden = totals.count === 0;
    document.getElementById("cartSubtotal").textContent = money(totals.subtotal);
    document.getElementById("cartShipping").textContent = totals.shipping === 0 ? "Free" : money(totals.shipping);
    document.getElementById("cartTotal").textContent = money(totals.total);
    document.getElementById("shippingNote").textContent = totals.subtotal >= 50 ?
      "Free standard shipping applied." :
      "Add " + money(50 - totals.subtotal) + " more for free standard shipping.";
    document.getElementById("cartLive").textContent = "Cart total " + money(totals.total) + " for " + totals.count + (totals.count === 1 ? " item." : " items.");
  }
  function renderCheckout() {
    var totals = cartTotals();
    var wrap = document.getElementById("checkoutItems");
    wrap.innerHTML = "";
    totals.entries.forEach(function (item) {
      var row = document.createElement("div"); row.className = "checkout-item";
      row.appendChild(productVisual(item.product));
      var text = document.createElement("span"); text.className = "checkout-item-text";
      var name = document.createElement("strong"); name.textContent = item.product.name;
      var meta = document.createElement("span"); meta.className = "muted";
      meta.textContent = item.product.seller + " · Qty " + item.qty;
      text.appendChild(name); text.appendChild(meta);
      var price = document.createElement("strong"); price.textContent = money(item.product.price * item.qty);
      row.appendChild(text); row.appendChild(price); wrap.appendChild(row);
    });
    document.getElementById("standardShippingPrice").textContent = totals.subtotal >= 50 ? "Free" : "$4.99";
    document.getElementById("checkoutSubtotal").textContent = money(totals.subtotal);
    document.getElementById("checkoutShipping").textContent = totals.shipping === 0 ? "Free" : money(totals.shipping);
    document.getElementById("checkoutTotal").textContent = money(totals.total);
    document.getElementById("checkoutLive").textContent = "Checkout total " + money(totals.total) + ".";
  }
  document.querySelectorAll(".add-cart").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.dataset.product;
      cartItems[id] = (cartItems[id] || 0) + 1;
      renderCart(); renderCheckout();
      showToast(products[id].name + " added to cart (" + cartTotals().count + " items).");
      buzz();
    });
  });
  document.querySelectorAll('input[name="delivery"]').forEach(function (radio) {
    radio.addEventListener("change", function () { renderCheckout(); buzz(); });
  });
  document.getElementById("goCheckout").addEventListener("click", function () {
    if (cartTotals().count === 0) return;
    renderCheckout(); go("checkout");
  });

  /* ---------- orders ---------- */
  var orders = {
    lumia: {
      image: "assets/tripod.jpg", alt: "Lumia Magnetic Mini Tripod in matte black",
      title: "Lumia Magnetic Mini Tripod", meta: "Matte Black · Qty 1 · $34.99",
      seller: "Lumia Studio · Order #TK-48291", status: "Out for delivery", listPrice: "$34.99", listStatus: "Out for delivery · Today by 8:00 PM", listDot: "",
      trackingLabel: "Tracking number (UPS)", tracking: "1Z999AA10123456784",
      timeline: [
        ["done", "✓", "Paid", "Dec 27, 10:14", ""],
        ["done", "✓", "Shipped", "Dec 28, 14:40", ""],
        ["current", "●", "Out for delivery", "Dec 30, 08:15", "Current step · Arriving today by 8:00 PM"],
        ["", "○", "Delivered", "Pending", ""]
      ]
    },
    audiocraft: {
      image: "assets/headphones.jpg", alt: "AudioCraft wireless headphones beside a creator desk",
      title: "AudioCraft Wireless Headphones", meta: "Charcoal · Qty 1 · $59.00",
      seller: "AudioCraft Official · Order #TK-47904", status: "Shipped", listPrice: "$59.00", listStatus: "Shipped · Arriving Friday", listDot: "shipped",
      trackingLabel: "Tracking number (DHL)", tracking: "00340434161094042557",
      timeline: [
        ["done", "✓", "Paid", "Dec 26, 18:42", ""],
        ["current", "●", "Shipped", "Dec 28, 09:20", "Current step · Arriving Friday"],
        ["", "○", "Out for delivery", "Pending", ""],
        ["", "○", "Delivered", "Pending", ""]
      ]
    }
  };
  var orderReturn = "orders";
  function openOrder(id, returnTo) {
    var order = orders[id] || orders.lumia;
    orderReturn = returnTo || "orders";
    var image = document.getElementById("orderImage");
    image.src = order.image; image.alt = order.alt;
    document.getElementById("orderTitle").textContent = order.title;
    document.getElementById("orderMeta").textContent = order.meta;
    document.getElementById("orderSeller").innerHTML = "";
    document.getElementById("orderSeller").appendChild(document.createTextNode(order.seller + " "));
    var verified = document.createElement("span");
    verified.className = "verified-word"; verified.textContent = "Verified seller";
    document.getElementById("orderSeller").appendChild(verified);
    document.getElementById("orderStatus").textContent = order.status;
    document.getElementById("trackingLabel").textContent = order.trackingLabel;
    document.getElementById("trackingNumber").textContent = order.tracking;
    var timeline = document.getElementById("orderTimeline");
    timeline.innerHTML = "";
    order.timeline.forEach(function (step) {
      var li = document.createElement("li");
      if (step[0]) li.className = step[0];
      if (step[0] === "current") li.setAttribute("aria-current", "step");
      var icon = document.createElement("span");
      icon.className = "tl-icon"; icon.setAttribute("aria-hidden", "true"); icon.textContent = step[1];
      var body = document.createElement("div");
      var strong = document.createElement("strong"); strong.textContent = step[2];
      var when = document.createElement("p"); when.textContent = step[3];
      body.appendChild(strong); body.appendChild(when);
      if (step[4]) {
        var note = document.createElement("p");
        note.className = "current-note"; note.textContent = step[4];
        body.appendChild(note);
      }
      li.appendChild(icon); li.appendChild(body); timeline.appendChild(li);
    });
    go("order");
  }
  document.getElementById("orderBack").addEventListener("click", function () { go(orderReturn); });
  document.getElementById("orderHelp").addEventListener("click", function () {
    showToast("Help for this order opens here");
  });
  function renderOrders() {
    var ids = Object.keys(orders);
    var wrap = document.getElementById("ordersList");
    wrap.innerHTML = "";
    ids.forEach(function (id) {
      var order = orders[id];
      var btn = document.createElement("button");
      btn.className = "order-list-card"; btn.setAttribute("role", "listitem");
      btn.setAttribute("aria-label", order.seller.replace(" · ", ", ") + ", " + order.title + ", " + order.listStatus);
      btn.addEventListener("click", function () { openOrder(id, "orders"); });
      var img = document.createElement("img"); img.src = order.image; img.alt = "";
      var text = document.createElement("span"); text.className = "order-list-text";
      var top = document.createElement("span"); top.className = "row-between";
      var title = document.createElement("strong"); title.textContent = order.title;
      var price = document.createElement("strong"); price.className = "price"; price.textContent = order.listPrice;
      top.appendChild(title); top.appendChild(price);
      var seller = document.createElement("span"); seller.className = "muted"; seller.textContent = order.seller;
      var status = document.createElement("span");
      status.className = "status-line" + (order.listDot === "shipped" ? " shipped-line" : "");
      var dot = document.createElement("span");
      dot.className = "status-dot" + (order.listDot ? " " + order.listDot : "");
      dot.setAttribute("aria-hidden", "true");
      status.appendChild(dot); status.appendChild(document.createTextNode(order.listStatus));
      text.appendChild(top); text.appendChild(seller); text.appendChild(status);
      var chev = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chev.setAttribute("class", "chev"); chev.setAttribute("viewBox", "0 0 24 24"); chev.setAttribute("aria-hidden", "true");
      chev.innerHTML = '<path d="m9.5 5 7 7-7 7"/>';
      btn.appendChild(img); btn.appendChild(text); btn.appendChild(chev);
      wrap.appendChild(btn);
    });
    var count = ids.length;
    document.getElementById("ordersCountLabel").textContent = count + " orders";
    document.getElementById("ordersIntro").textContent =
      (count === 2 ? "Two" : count) + " orders in progress. Open one to see tracking, delivery details and seller messages.";
    document.getElementById("ordersTitle").textContent = "My orders (" + count + ")";
    document.getElementById("ordersChip").textContent = count + " orders";
    document.querySelectorAll("[data-go='orders']").forEach(function (btn) {
      if (btn.textContent.indexOf("My orders") !== -1) btn.textContent = "My orders (" + count + ")";
      if (btn.getAttribute("aria-label") && btn.getAttribute("aria-label").indexOf("View all") === 0) {
        btn.setAttribute("aria-label", "View all " + count + " orders");
      }
    });
    var shopNav = document.querySelector(".bottom-nav [data-go='shop']");
    shopNav.setAttribute("aria-label", "Shop, " + count + " orders in progress");
    shopNav.querySelector(".nav-badge").textContent = count;
  }
  var lastOrderId = null;
  document.getElementById("placeOrder").addEventListener("click", function () {
    var totals = cartTotals();
    if (totals.count === 0) return;
    var first = totals.entries[0];
    var orderNumber = "TK-" + (48310 + Object.keys(orders).length - 2);
    lastOrderId = "order-" + orderNumber.toLowerCase();
    var arrival = totals.express ? "Arriving tomorrow" : "Arriving in 3-5 days";
    orders[lastOrderId] = {
      image: first.product.image || "assets/ring-light.jpg",
      alt: first.product.alt,
      title: totals.entries.length === 1 ? first.product.name : first.product.name + " + " + (totals.entries.length - 1) + " more",
      meta: "Qty " + totals.count + " · " + money(totals.total),
      seller: first.product.seller + " · Order #" + orderNumber,
      status: "Confirmed", listPrice: money(totals.total),
      listStatus: "Confirmed · " + arrival, listDot: "shipped",
      trackingLabel: "Tracking number", tracking: "Preparing shipment",
      timeline: [
        ["done", "✓", "Paid", "Just now", ""],
        ["current", "●", "Confirmed", "Just now", "Current step · " + arrival],
        ["", "○", "Shipped", "Pending", ""],
        ["", "○", "Delivered", "Pending", ""]
      ]
    };
    document.getElementById("confirmationText").textContent = "Order #" + orderNumber + " · " + arrival;
    document.getElementById("confirmationItems").textContent = totals.count;
    document.getElementById("confirmationTotal").textContent = money(totals.total);
    cartItems = {};
    renderCart(); renderCheckout(); renderOrders();
    go("confirmation");
    showToast("Order #" + orderNumber + " confirmed.");
  });
  document.getElementById("viewNewOrder").addEventListener("click", function () {
    if (lastOrderId) openOrder(lastOrderId, "orders");
  });
  renderCart();
  renderCheckout();
  renderOrders();

  /* ---------- order actions ---------- */
  document.getElementById("copyTracking").addEventListener("click", function () {
    var number = document.getElementById("trackingNumber").textContent;
    function done() { showToast("Tracking number copied: " + number); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(number).then(done, done);
    } else done();
  });
  document.getElementById("messageSeller").addEventListener("click", function () {
    go("inbox");
    selectInbox("shops");
    showToast("Seller messages live in Inbox, Shops.");
  });

  /* ---------- inbox tabs ---------- */
  function selectInbox(name) {
    document.querySelectorAll("[data-inbox]").forEach(function (b) {
      b.classList.toggle("is-on", b.dataset.inbox === name);
      b.setAttribute("aria-selected", b.dataset.inbox === name ? "true" : "false");
    });
    ["friends", "shops", "system"].forEach(function (key) {
      document.getElementById("panel-" + key).hidden = key !== name;
    });
  }
  document.querySelectorAll("[data-inbox]").forEach(function (btn) {
    btn.addEventListener("click", function () { selectInbox(btn.dataset.inbox); buzz(); });
  });

  /* ---------- create ---------- */
  var clipLength = 60, recording = false, elapsed = 0, recordInterval = null;
  function fmt(sec) {
    var m = String(Math.floor(sec / 60)).padStart(2, "0");
    var s = String(sec % 60).padStart(2, "0");
    return m + ":" + s;
  }
  function renderTimer() {
    document.getElementById("recordTimer").textContent = fmt(elapsed) + " / " + fmt(clipLength);
  }
  document.querySelectorAll("[data-length]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-length]").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      clipLength = parseInt(btn.dataset.length, 10);
      elapsed = 0; renderTimer(); buzz();
    });
  });
  var recordBtn = document.getElementById("recordBtn");
  recordBtn.addEventListener("click", function () {
    recording = !recording;
    recordBtn.setAttribute("aria-pressed", String(recording));
    recordBtn.setAttribute("aria-label", recording ? "Stop recording" : "Record");
    document.getElementById("recordLabel").textContent = recording ? "Recording… tap to stop" : "Record";
    if (recording) {
      recordInterval = setInterval(function () {
        elapsed++;
        if (elapsed >= clipLength) {
          elapsed = clipLength;
          recordBtn.click();
          showToast("Clip complete. Captions will be generated automatically.");
        }
        renderTimer();
      }, 1000);
      showToast("Recording with live captions.");
    } else {
      clearInterval(recordInterval);
      if (elapsed > 0 && elapsed < clipLength) showToast("Draft saved (" + fmt(elapsed) + ").");
    }
    buzz();
  });
  var flipBtn = document.getElementById("flipBtn");
  flipBtn.addEventListener("click", function () {
    var media = document.getElementById("createMedia");
    var flipped = media.classList.toggle("flipped");
    flipBtn.setAttribute("aria-pressed", String(flipped));
    showToast(flipped ? "Front camera." : "Back camera.");
  });
  document.getElementById("autoCaptions").addEventListener("change", function (e) {
    showToast(e.target.checked ? "Auto-captions on for new recordings." : "Auto-captions off. You can add them later.");
  });

  /* ---------- profile tabs ---------- */
  document.querySelectorAll("[data-profile-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-profile-tab]").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      var kind = btn.dataset.profileTab;
      document.querySelectorAll(".video-thumb").forEach(function (thumb) {
        thumb.hidden = thumb.dataset.kind.split(" ").indexOf(kind) === -1;
      });
      buzz();
    });
  });
  document.querySelectorAll(".video-thumb").forEach(function (thumb) {
    thumb.addEventListener("click", function () {
      go("home");
      showToast("Playing: " + thumb.querySelector("span:last-child").textContent);
    });
  });

  /* ---------- accessibility settings (live) ---------- */
  document.querySelectorAll("[data-textsize]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-textsize]").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      document.documentElement.style.setProperty("--base", btn.dataset.textsize + "px");
      document.getElementById("textPreview").style.fontSize = btn.dataset.textsize + "px";
      showToast("Text size set to " + btn.dataset.textsize + "px across the app.");
      buzz();
    });
  });
  document.getElementById("reduceMotion").addEventListener("change", function (e) {
    phone.classList.toggle("reduce-motion", e.target.checked);
    showToast(e.target.checked ? "Reduce motion on. Transitions are off." : "Reduce motion off.");
  });
  document.getElementById("captionsToggle").addEventListener("change", function (e) {
    phone.classList.toggle("captions-off", !e.target.checked);
    document.getElementById("captionsChip").lastChild.textContent = e.target.checked ? " Captions On" : " Captions Off";
    showToast(e.target.checked ? "Captions always on." : "Captions hidden. Turn them back on anytime.");
  });
  document.getElementById("contrastToggle").addEventListener("change", function (e) {
    phone.classList.toggle("high-contrast", e.target.checked);
    showToast(e.target.checked ? "High contrast on." : "High contrast off.");
  });
  document.getElementById("hapticToggle").addEventListener("change", function (e) {
    hapticsOn = e.target.checked;
    showToast(hapticsOn ? "Haptic feedback on." : "Haptic feedback off.");
    buzz();
  });
  document.getElementById("resetA11y").addEventListener("click", function () {
    document.documentElement.style.setProperty("--base", "16px");
    document.getElementById("textPreview").style.fontSize = "";
    document.querySelectorAll("[data-textsize]").forEach(function (b) {
      var on = b.dataset.textsize === "16";
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    ["reduceMotion", "contrastToggle", "hapticToggle"].forEach(function (id) {
      document.getElementById(id).checked = false;
    });
    document.getElementById("captionsToggle").checked = true;
    phone.classList.remove("reduce-motion", "high-contrast", "captions-off");
    hapticsOn = false;
    showToast("Accessibility settings reset to defaults.");
  });

  /* deep link: #shop, #cart, #checkout, #orders, #inbox, #order, #stories, #accessibility, #create, #profile */
  var start = (location.hash || "").replace("#", "");
  if (navMap[start]) go(start);
})();
