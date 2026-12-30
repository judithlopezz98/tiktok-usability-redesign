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
  var navMap = { home: "home", stories: "home", shop: "shop", order: "shop", create: "create", inbox: "inbox", profile: "profile", accessibility: "profile" };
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
    buzz();
  }
  document.addEventListener("click", function (e) {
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
  var cart = 1;
  document.querySelectorAll(".add-cart").forEach(function (btn) {
    btn.addEventListener("click", function () {
      cart++;
      document.getElementById("cartCount").textContent = cart;
      var name = btn.closest(".product-card").querySelector("h3").textContent;
      showToast(name + " added to cart (" + cart + " items).");
      buzz();
    });
  });

  /* ---------- order ---------- */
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

  /* deep link: #shop, #inbox, #order, #stories, #accessibility, #create, #profile */
  var start = (location.hash || "").replace("#", "");
  if (navMap[start]) go(start);
})();
