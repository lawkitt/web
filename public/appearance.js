// Set the stored appearance before first paint, including on static pages.
(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const key = "lawkitt-theme";
  function readChoice() {
    try {
      const choice = localStorage.getItem(key);
      if (choice === "light" || choice === "dark") root.dataset.theme = choice;
      else delete root.dataset.theme;
    } catch {
      /* Storage can be disabled. */
    }
  }
  readChoice();
  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".appearance");
    const dark = () =>
      root.dataset.theme ? root.dataset.theme === "dark" : system.matches;
    function update() {
      const label = dark() ? "Switch to light mode" : "Switch to dark mode";
      toggle.title = label;
      toggle.setAttribute("aria-label", label);
      toggle.dataset.dark = String(dark());
    }
    toggle.onclick = () => {
      const theme = dark() ? "light" : "dark";
      if ((theme === "dark") === system.matches) delete root.dataset.theme;
      else root.dataset.theme = theme;
      try {
        if (root.dataset.theme) localStorage.setItem(key, theme);
        else localStorage.removeItem(key);
      } catch {
        /* Use the selection for this page. */
      }
      update();
    };
    update();
    toggle.hidden = false;
    system.addEventListener("change", update);
    const sync = () => {
      readChoice();
      update();
    };
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) sync();
    });
    window.addEventListener("storage", (event) => {
      if (event.key === key || event.key === null) sync();
    });
  });
})();
