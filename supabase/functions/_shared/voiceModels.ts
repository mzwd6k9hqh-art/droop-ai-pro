export function voiceModelProfile(model: unknown) {
  if (model === 'openai/gpt-5.6-luna') return {
    model, effort: 'low', sentences: 2,
    direction: 'Zero 1.6: prioritize the fastest useful answer. Use one or two short sentences; solve simple tasks directly without preamble.',
  };
  if (model === 'openai/gpt-5.6-sol') return {
    model, effort: 'low', sentences: 3,
    direction: 'Rot 1.0: handle complex problems carefully, but keep spoken answers to one to three short sentences. Give the useful conclusion first; offer more detail only if requested.',
  };
  return {
    model: 'openai/gpt-5.6-terra', effort: 'low', sentences: 3,
    direction: 'Ano 2.2: give a balanced everyday answer in one or two short natural sentences, up to three only when necessary. Lead with useful information, not a greeting.',
  };
}