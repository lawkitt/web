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
    const picker = document.querySelector(".appearance select");
    function update() {
      picker.value = root.dataset.theme || "system";
      picker.title = `Theme (${picker.selectedOptions[0].text})`;
    }
    picker.onchange = () => {
      apply(picker.value);
      try {
        if (root.dataset.theme) localStorage.setItem(key, picker.value);
        else localStorage.removeItem(key);
      } catch {
        /* Use the selection for this page. */
      }
      update();
    };
    update();
    picker.parentElement.hidden = false;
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
