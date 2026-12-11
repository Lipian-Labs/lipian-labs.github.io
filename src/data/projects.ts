export interface Project {
  name: string;
  summary: string;
  tags: string[];
  /** Where the source lives, or null while there is no public link. */
  sourceUrl: string | null;
  /** Where the project's documentation is published, or null while it has none. */
  docsUrl: string | null;
}

export const projects: Project[] = [
  {
    name: "ERPCraft",
    summary:
      "An open-source ERP suite written in Rust. It is a port of ERPNext, with a ledger backed by formal proofs in Lean 4, Verus and Kani.",
    tags: ["Rust", "ERP", "AGPL-3.0-only"],
    sourceUrl: "https://github.com/lipian-labs/erpcraft",
    docsUrl: "https://lipian-labs.github.io/erpcraft/",
  },
  {
    name: "This website",
    summary:
      "The page you are reading. One static page built with Astro, with colour themes and font sets to switch between, no trackers and no third-party scripts.",
    tags: ["Astro", "Static", "MIT"],
    sourceUrl: "https://github.com/lipian-labs/lipian-labs.github.io",
    docsUrl: null,
  },
];
