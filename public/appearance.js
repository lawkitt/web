// With no override, CSS follows the system even before first paint.
(() => {
  const root = document.documentElement;
  const key = "lawkitt-theme";
  function apply(choice) {
    if (choice === "light" || choice === "dark") root.dataset.theme = choice;
    else delete root.dataset.theme;
  }
  function readChoice() {
    try {
      apply(localStorage.getItem(key));
    } catch {
      /* Storage can be disabled. Keep the current page's choice. */
    }
  }
  readChoice();
  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".appearance");
    const system = matchMedia("(prefers-color-scheme: dark)");
    const systemTheme = () => (system.matches ? "dark" : "light");
    const current = () => root.dataset.theme || systemTheme();
    const next = () => (current() === "dark" ? "light" : "dark");

    function update() {
      const theme = next();
      const hint = theme === systemTheme() ? " and follow the system" : "";
      toggle.title = `Switch to ${theme} mode${hint}`;
      toggle.setAttribute("aria-label", toggle.title);
      toggle.dataset.dark = String(current() === "dark");
    }
    toggle.onclick = () => {
      const theme = next();
      apply(theme === systemTheme() ? null : theme);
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
