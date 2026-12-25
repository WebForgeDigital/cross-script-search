import type { DatasetSource } from "../../types";

export const SYNTHETIC_SOURCE = "challenge-manual-synthetic-v1";

export const challengeSources: readonly DatasetSource[] = [
  {
    id: SYNTHETIC_SOURCE,
    description:
      "Manually authored synthetic entity-name fixtures and search variants. Not production search logs or verified identity records.",
    license: "MIT",
  },
];
