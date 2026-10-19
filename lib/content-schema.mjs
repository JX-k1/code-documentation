import { z } from "zod";

export const knowledgeFields = {
  module: z.string().min(1),
  chip: z.string().min(1),
  framework: z.string().min(1),
  sdkVersion: z.string().min(1),
  kind: z.enum([
    "overview", "source-map", "guide", "board", "troubleshooting", "example-index", "standard",
  ]),
  provenance: z.enum(["curated", "local-note", "official-excerpt"]),
  sources: z.array(z.string().min(1)).min(1),
  reviewStatus: z.enum(["source-checked", "needs-review"]),
};

export const docFields = {
  module: z.literal("knowledge-base"),
  kind: z.enum(["overview", "guide", "standard"]),
};

export const contentTypes = {
  doc: { facets: ["module", "kind"], frontmatter: docFields },
  knowledge: {
    facets: ["module", "chip", "framework", "sdkVersion", "kind", "provenance", "reviewStatus"],
    frontmatter: knowledgeFields,
  },
};

// Shared by the site and the repository checker. Blume validates its built-in fields.
export const documentMetadata = z.discriminatedUnion("type", [
  z.object({ title: z.string().min(1), description: z.string().min(1), type: z.literal("doc"), ...docFields }),
  z.object({ title: z.string().min(1), description: z.string().min(1), type: z.literal("knowledge"), ...knowledgeFields }),
]);
