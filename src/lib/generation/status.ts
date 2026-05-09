/**
 * Integration boundary for AI generation.
 *
 * Generation needs a model API key. Without the key the studio shows a
 * configuration state and never pretends that a draft was produced.
 */

export type GenerationStatus = {
  configured: boolean;
  provider: string;
  envVar: string;
  model: string;
  note: string;
};

export function generationStatus(): GenerationStatus {
  const key = process.env.ANTHROPIC_API_KEY;
  return {
    configured: Boolean(key && key.trim().length > 0),
    provider: "Anthropic Messages API",
    envVar: "ANTHROPIC_API_KEY",
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5",
    note: key
      ? "A server route will call the model with the design specification and return one HTML document. The document is rendered in a sandboxed iframe."
      : "Add ANTHROPIC_API_KEY to .env.local to turn on drafting. Until then the preview and the handoff brief are the source of truth.",
  };
}
