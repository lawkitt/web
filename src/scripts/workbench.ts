import { names, type Name } from "../lib/letter";

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

// A single clock drives every animated value, including the pointer.
// Pausing freezes the exact frame. Direct edits paint a settled frame without
// waiting for animations or timeouts to finish.
function mount(root: HTMLElement) {
  const all = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(s));
  const compact = root.classList.contains("compact");
  const windowEl = root.querySelector<HTMLElement>(".window")!;
  const documentEl = root.querySelector<HTMLElement>(".letter")!;
  const answer = root.querySelector<HTMLElement>(".answer")!;
  const roster = root.querySelector<HTMLElement>(".roster");
  const pointer = root.querySelector<HTMLElement>(".pointer");
  const status = root.querySelector<HTMLElement>("[data-status]");
  const list = root.querySelector<HTMLButtonElement>(".show-list");
  const play = root.querySelector<HTMLButtonElement>("[data-play]")!;
  const chapters = all("[data-chapter]");
  const views = all("[data-view]");
  const actions = all("[data-action]");
  const mentions = all(".mention").map((el) => ({
    el,
    id: el.dataset.id as Name,
    reply: !!el.closest(".answer"),
    original: el.querySelector<HTMLElement>(".real")!,
    alias: el.querySelector<HTMLElement>(".alias")!,
  }));
  const rows = all("[data-row]");
  const paragraphs = all(".response > *");
  const off = new Set<Name>();
  const durations = compact ? [3200, 3200, 4100] : [3600, 2550, 3250, 4600];
  const last = durations.length - 1;
  let stage = 0,
    elapsed = 0,
    frame = 0,
    previous = 0,
    revision = 0;
  let started = false,
    playing = false,
    paused = false,
    finished = false,
    looped = false,
    manualCopy = false;
  let wait = 0;
  let ratio = 0;
  const firstReply = mentions.findIndex((m) => m.reply);
  const external = () => !compact && stage === 2;
  const result = () => stage === last || external();
  const updatePlay = () => {
    const label = playing
      ? "Pause"
      : paused
        ? "Resume"
        : finished
          ? "Replay"
          : "Play";
    play.dataset.icon = playing ? "pause" : finished ? "replay" : "play";
    play.querySelector("span")!.textContent = label;
    play.setAttribute("aria-label", label + " example");
    root.classList.toggle("guided", playing || paused);
  };
  function listOpen(open: boolean) {
    root.classList.toggle("list-open", open);
    if (!list) return;
    list.textContent = open ? "Back to letter" : "Review list";
    list.setAttribute("aria-expanded", String(open));
  }
  function message() {
    if (!status) return;
    if (external())
      status.textContent = off.size
        ? "Kept details are visible in the AI chat."
        : "The sample chat sees the text with aliases.";
    else if (result())
      status.textContent = "mdoc restores the names on your computer.";
    else if (off.size)
      status.textContent =
        off.size + " kept. These details will be visible to the AI.";
    else
      status.textContent =
        stage === 0
          ? "Select an underlined detail to keep it."
          : "Check the whole text before sharing.";
  }
  // The layers share a grid cell. Only their clipping changes, so the
  // longest label reserves the same space through the whole interaction.
  function aliasAmount(id: Name, reply: boolean, change: number) {
    if (off.has(id)) return 0;
    if (reply) return external() ? 1 : compact ? 0 : 1 - change;
    if (stage === 0) return 0;
    return stage === 1 ? change : 1;
  }
  function paint(t: number, settled = false) {
    const step = motion.matches || settled;
    const reviewing = stage === 0 && !compact && !step;
    const progress = clamp(t / durations[stage]!);
    chapters[stage]!.style.setProperty(
      "--progress",
      String(step ? 0 : progress),
    );
    for (const [i, item] of mentions.entries()) {
      const { el, id, reply, original, alias } = item;
      const reveal = reviewing ? ease((t - 250 - i * 250) / 330) : 1;
      const delay = reply ? i - firstReply : i;
      const change = step
        ? 1
        : ease((t - 130 - delay * (compact ? 225 : 165)) / 440);
      const amount = aliasAmount(id, reply, change);
      el.style.setProperty("--amount", amount * 100 + "%");
      el.style.setProperty("--light", String(reveal));
      const masked = amount >= 0.5;
      if (original.getAttribute("aria-hidden") !== String(masked)) {
        original.setAttribute("aria-hidden", String(masked));
        alias.setAttribute("aria-hidden", String(!masked));
      }
      if (reviewing && rows[i])
        rows[i]!.style.opacity = String(0.46 + reveal * 0.54);
    }
    if (compact) {
      const fade = step
        ? 1
        : stage === last
          ? Math.min(ease(t / 320), ease((durations[last]! - t) / 320))
          : stage === 0
            ? looped
              ? ease(t / 320)
              : 1
            : ease((durations[1]! - t) / 320);
      documentEl.style.opacity = answer.style.opacity = String(fade);
      return;
    }
    paragraphs.forEach((p, i) => {
      const amount = !step && external() ? ease((t - 330 - i * 330) / 280) : 1;
      p.style.opacity = String(amount);
      p.style.transform = "translateY(" + (1 - amount) * 5 + "px)";
    });
    if (pointer) {
      const end = durations[stage]! - t;
      const pressing = !step && (stage === 0 || external()) && end < 850;
      pointer.style.opacity = pressing
        ? String(ease((850 - end) / 140) * ease(end / 120))
        : "0";
      pointer.style.transform =
        "translate(" +
        -88 * ease((end - 370) / 480) +
        "px," +
        48 * ease((end - 370) / 480) +
        "px) scale(" +
        (pressing && end < 260 && end > 115 ? 0.82 : 1) +
        ")";
      for (const a of actions)
        a.classList.toggle("pressing", pressing && end < 260 && end > 115);
    }
  }
  function show(next: number, settled = true) {
    revision++;
    stage = next;
    root.dataset.stage = String(stage);
    root.classList.toggle("external", external());
    root.classList.toggle("result", result());
    listOpen(false);
    documentEl.setAttribute("aria-hidden", String(result()));
    roster?.setAttribute("aria-hidden", String(result()));
    answer.setAttribute("aria-hidden", String(!result()));
    const action =
      stage === 0
        ? "copy"
        : stage === 1 && manualCopy
          ? "ask"
          : stage === 1
            ? "copy"
            : external()
              ? "restore"
              : "raw";
    const transferFocus = actions.includes(
      document.activeElement as HTMLElement,
    );
    for (const a of actions) a.hidden = a.dataset.action !== action;
    if (transferFocus)
      actions.find((a) => !a.hidden)?.focus({ preventScroll: true });
    views.forEach((v, i) =>
      v.setAttribute("aria-pressed", String(i === Math.min(stage, 2))),
    );
    chapters.forEach((c, i) => {
      c.setAttribute("aria-pressed", String(i === stage));
      c.style.removeProperty("--progress");
    });
    rows.forEach((r) => {
      r.style.removeProperty("opacity");
      r.setAttribute("aria-pressed", String(!off.has(r.dataset.row as Name)));
    });
    mentions.forEach(({ el, id }) => {
      el.classList.toggle("kept", off.has(id));
      if (el instanceof HTMLButtonElement)
        el.setAttribute("aria-pressed", String(!off.has(id)));
    });
    message();
    paint(elapsed, settled);
  }
  function freeze() {
    clearTimeout(wait);
    cancelAnimationFrame(frame);
    frame = previous = 0;
  }
  function tick(now: number) {
    if (previous) elapsed += Math.min(100, now - previous);
    previous = now;
    if (elapsed >= durations[stage]!) {
      elapsed = 0;
      if (stage === last && (!compact || motion.matches)) {
        playing = false;
        finished = true;
        freeze();
        show(last);
        updatePlay();
        return;
      }
      if (stage === last) looped = true;
      show((stage + 1) % durations.length, false);
    } else if (!motion.matches) paint(elapsed);
    frame = requestAnimationFrame(tick);
  }
  function run() {
    if (playing && ratio >= 0.5 && !document.hidden && !frame)
      frame = requestAnimationFrame(tick);
  }
  function start() {
    freeze();
    started = playing = true;
    manualCopy = finished = false;
    if (!paused) {
      looped = false;
      elapsed = 0;
      show(0, false);
    }
    paused = false;
    updatePlay();
    run();
  }
  function settle() {
    freeze();
    revision++;
    started = true;
    playing = paused = finished = manualCopy = false;
    elapsed = 0;
    updatePlay();
  }
  play.onclick = () => {
    if (playing) {
      freeze();
      playing = false;
      paused = true;
      updatePlay();
    } else start();
  };
  chapters.forEach(
    (el, i) =>
      (el.onclick = () => {
        settle();
        show(i);
      }),
  );
  views.forEach(
    (el, i) =>
      (el.onclick = () => {
        settle();
        show(i === 2 ? last : i);
      }),
  );
  function toggle(id: Name) {
    const open = root.classList.contains("list-open");
    settle();
    if (off.has(id)) off.delete(id);
    else off.add(id);
    show(stage);
    if (open) listOpen(true);
  }
  // Trace a selection between the document and the review list.
  for (const row of rows) {
    const id = row.dataset.row as Name;
    const word = mentions.find((m) => m.id === id && !m.reply)!.el;
    for (const [control, match] of [
      [row, word],
      [word, row],
    ] as const) {
      control.onclick = () => toggle(id);
      control.onmouseenter = () => match.classList.add("linked");
      control.onmouseleave = () => match.classList.remove("linked");
      control.onfocus = () => match.classList.add("linked-focus");
      control.onblur = () => match.classList.remove("linked-focus");
    }
  }
  for (const reset of all("[data-reset]"))
    reset.onclick = () => {
      settle();
      off.clear();
      show(0);
      play.focus({ preventScroll: true });
    };
  if (list)
    list.onclick = () => {
      const open = !root.classList.contains("list-open");
      settle();
      show(stage);
      listOpen(open);
    };
  // Build plain text from only the selected layer. Autoplay never touches
  // the clipboard and a late permission result cannot update a newer view.
  for (const a of actions)
    a.onclick = async () => {
      settle();
      if (a.dataset.action === "copy") {
        manualCopy = true;
        show(1);
        const request = revision;
        const copy = documentEl.cloneNode(true) as HTMLElement;
        for (const m of copy.querySelectorAll<HTMLElement>(".mention")) {
          const id = m.dataset.id as Name;
          m.replaceWith(names[id][off.has(id) ? 0 : 1]);
        }
        const text =
          "Keep all aliases exactly as written in your reply.\n\n" +
          Array.from(copy.children, (c) =>
            c.textContent?.trim().replace(/\s+/g, " "),
          ).join("\n\n");
        try {
          await navigator.clipboard.writeText(text);
          if (request === revision && status)
            status.textContent = off.size
              ? "Copied with " + off.size + " kept. Check before sharing."
              : "Copied the sample with aliases.";
        } catch {
          if (request === revision && status)
            status.textContent =
              "Clipboard unavailable. You can still try the sample reply.";
        }
      } else show(a.dataset.action === "restore" ? last : 2);
    };
  function visibility() {
    freeze();
    if (document.hidden) return;
    if (!started && ratio >= 0.88 && !motion.matches)
      wait = window.setTimeout(start, 750);
    else run();
  }
  // Observe the whole window, including its controls. On a short screen
  // manual Play is still available even if the demo cannot fit.
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      const before = ratio;
      ratio = entry.intersectionRatio;
      const threshold = started ? 0.5 : 0.88;
      const wasVisible = before >= threshold;
      const isVisible = ratio >= threshold;
      if (wasVisible !== isVisible) visibility();
    },
    { threshold: [0, 0.5, 0.88, 1] },
  );
  observer.observe(windowEl);
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", () => {
    settle();
    show(stage);
  });
  root.addEventListener("focusin", (e) => {
    if (!(e.target instanceof HTMLButtonElement)) return;
    if (playing && e.target !== play && e.target.matches(":focus-visible")) {
      settle();
      show(stage);
    }
    if (!started) {
      clearTimeout(wait);
      started = true;
    }
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("list-open")) {
      listOpen(false);
      list?.focus();
    }
  });
  show(0);
  updatePlay();
}
document.querySelectorAll<HTMLElement>(".bench").forEach(mount);
