/*
 * The gallery: every decoration stands on a shelf with a live preview.
 * In the app, "Put on desktop" opens it as a desktop window; in a browser it opens a preview tab.
 */
(function () {
  "use strict";

  const DD = window.DeskDecor;
  const $ = (id) => document.getElementById(id);
  const shelves = $("shelves");
  let mounted = [];

  function applyTexts() {
    document.documentElement.lang = DD.lang();
    document
      .querySelectorAll("[data-i18n]")
      .forEach((el) => (el.textContent = DD.t(el.dataset.i18n)));
    document
      .querySelectorAll("[data-lang]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.lang === DD.lang())),
      );
  }

  function render() {
    for (const m of mounted) m.destroy();
    mounted = [];
    shelves.textContent = "";
    $("empty").hidden = DD.decorations.length > 0;

    for (const def of DD.decorations) {
      const item = document.createElement("article");
      item.className = "item";

      const display = document.createElement("div");
      display.className = "display";
      // Keep the decoration's proportions inside the display case.
      display.style.aspectRatio = `${def.size.width} / ${def.size.height}`;
      item.appendChild(display);

      const name = document.createElement("h2");
      name.textContent = DD.text(def.name);
      const desc = document.createElement("p");
      desc.textContent = DD.text(def.description);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "put";
      btn.textContent = DD.app.available
        ? DD.t("putOnDesktop")
        : DD.t("preview");
      btn.addEventListener("click", () => {
        if (DD.app.available) DD.app.addToDesktop(def.id).then(refreshStatus);
        else
          window.open(
            `decoration.html?id=${encodeURIComponent(def.id)}`,
            "_blank",
          );
      });

      const label = document.createElement("div");
      label.className = "label";
      label.append(name, desc, btn);
      item.appendChild(label);
      shelves.appendChild(item);

      mounted.push(DD.mount(display, def.id));
    }
  }

  function refreshStatus() {
    if (!DD.app.available) {
      $("status").textContent = "";
      return;
    }
    DD.app.listOnDesktop().then((list) => {
      $("status").textContent = DD.t("onDesktopCount")(list.length);
      $("remove-all").hidden = list.length === 0;
    });
  }

  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => {
      DD.setLang(b.dataset.lang);
      applyTexts();
      render();
      refreshStatus();
    }),
  );
  $("remove-all").addEventListener("click", () =>
    DD.app.removeAll().then(refreshStatus),
  );
  DD.app.onChange(refreshStatus);

  applyTexts();
  DD.loadDecorations()
    .then(() => {
      render();
      refreshStatus();
    })
    .catch((err) => console.error(err));
})();
