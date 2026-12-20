// The two fans are the edges of a stack of pages. Draw them once with
// the brand assets so the browser can cache one illustration across all three pages.
/** @param {boolean} right */
function fan(right) {
  const lines = Array.from({ length: 58 }, (_, i) => {
    const t = i / 57;
    const lift = Math.sin(t * Math.PI);
    const points = [
      -30,
      65 + 390 * t,
      205,
      30 + 450 * t,
      232 + 84 * t,
      517 - 220 * t,
      535,
      492 + 54 * t,
      680,
      481 + 50 * t,
      690,
      525 + 80 * t,
      900,
      590,
    ].map(Math.round);
    return (
      '<path opacity="' +
      (0.22 + lift * 0.68).toFixed(2) +
      '" d="M' +
      points.slice(0, 2).join(" ") +
      "C" +
      points.slice(2).join(" ") +
      '"/>'
    );
  });
  return (
    '<g transform="' +
    (right ? "translate(1600 2) scale(-1 1)" : "translate(0 40)") +
    '">' +
    lines.join("") +
    "</g>"
  );
}
export const folios = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 710" preserveAspectRatio="none" fill="none" stroke-width=".85" stroke="url(#ink)">
  <defs><linearGradient id="ink" x2="1" y2=".2"><stop stop-color="#648bfa" stop-opacity=".32"/><stop offset=".27" stop-color="#7d9aff" stop-opacity=".67"/><stop offset=".75" stop-color="#678aff" stop-opacity="0"/></linearGradient></defs>
  ${fan(false)}${fan(true)}</svg>`;
