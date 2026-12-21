import icon from "../assets/mdoc-logo.svg";
import { latestMdocRelease, mdocAvailability } from "./releases";

export const mdoc = {
  name: "mdoc",
  source: "https://github.com/lawkitt/mdoc",
  issues: "https://github.com/lawkitt/mdoc/issues",
  license: "GPL-3.0-or-later",
  release: latestMdocRelease,
  availability: mdocAvailability,
  icon,
} as const;
