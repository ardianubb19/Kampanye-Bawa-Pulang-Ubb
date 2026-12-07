(() => {
  "use strict";
  const root = document.documentElement;
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");

  if (menuButton && nav) {
    const closeMenu = (restoreFocus = false) => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Buka menu navigasi");
      nav.classList.remove("is-open");
      if (restoreFocus) menuButton.focus();
    };
    menuButton.addEventListener("click", () => {
      const opening = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(opening));
      menuButton.setAttribute("aria-label", opening ? "Tutup menu navigasi" : "Buka menu navigasi");
      nav.classList.toggle("is-open", opening);
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") closeMenu(true);
    });
    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
  }

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("js");
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
  }

  const pledgeCheck = document.querySelector("#pledge-check");
  const joinButton = document.querySelector("#join-pledge");
  const copyButton = document.querySelector("#copy-pledge");
  const shareButton = document.querySelector("#share-campaign");
  const resetButton = document.querySelector("#reset-pledge");
  const status = document.querySelector("#pledge-status");
  const pledgeKey = "bawaUlangUbbPledge";
  const pledgeText = "Saya berkomitmen mencoba tantangan tujuh hari Bawa Ulang UBB: membawa tumbler, wadah makan, dan alat makan sendiri; menolak sedotan atau kantong yang tidak diperlukan; serta memilah sampah sesuai fasilitas.";

  if (pledgeCheck && joinButton && status && copyButton && shareButton && resetButton) {
    const announce = (message) => { status.textContent = message; };
    const updateJoinState = () => { joinButton.disabled = !pledgeCheck.checked; };
    const readSavedPledge = () => {
      try { return window.localStorage.getItem(pledgeKey) === "1"; }
      catch (_) { return false; }
    };
    const setSavedState = (saved) => {
      resetButton.hidden = !saved;
      pledgeCheck.checked = saved;
      updateJoinState();
    };
    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand("copy"); }
      finally { field.remove(); }
      if (!copied) throw new Error("Clipboard tidak tersedia");
      return true;
    };

    setSavedState(readSavedPledge());
    if (readSavedPledge()) announce("Komitmen tersimpan di perangkat ini. Data belum dikirim ke penyelenggara.");
    pledgeCheck.addEventListener("change", updateJoinState);
    joinButton.addEventListener("click", () => {
      if (!pledgeCheck.checked) return;
      try {
        window.localStorage.setItem(pledgeKey, "1");
        setSavedState(true);
        announce("Komitmen tersimpan di perangkat ini. Data belum dikirim ke penyelenggara.");
      } catch (_) {
        announce("Penyimpanan lokal tidak diizinkan browser. Komitmen belum tersimpan.");
      }
    });
    copyButton.addEventListener("click", async () => {
      try {
        await copyText(pledgeText);
        announce("Teks komitmen berhasil disalin.");
      } catch (_) {
        announce("Clipboard tidak tersedia di browser ini. Silakan salin teks komitmen secara manual.");
      }
    });
    shareButton.addEventListener("click", async () => {
      const shareData = {
        title: "Bawa Ulang UBB",
        text: "Pakai ulang dulu. Kurangi yang sekali pakai. Ikut tantangan tujuh hari Bawa Ulang UBB!",
        url: window.location.href
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          announce("Menu berbagi dibuka.");
        } catch (error) {
          if (error && error.name !== "AbortError") announce("Berbagi tidak tersedia. Coba salin tautan kampanye.");
        }
      } else {
        try {
          await copyText(`${shareData.text} ${shareData.url}`);
          announce("Teks dan tautan kampanye disalin untuk dibagikan.");
        } catch (_) {
          announce("Fitur berbagi dan clipboard tidak tersedia di browser ini.");
        }
      }
    });
    resetButton.addEventListener("click", () => {
      try {
        window.localStorage.removeItem(pledgeKey);
        setSavedState(false);
        announce("Komitmen lokal sudah di-reset. Kamu bisa memulai lagi kapan saja.");
      } catch (_) {
        announce("Browser tidak mengizinkan reset penyimpanan lokal.");
      }
    });
  }
})();
