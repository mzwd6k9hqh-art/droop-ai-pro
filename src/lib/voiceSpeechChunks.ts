/** Drain complete spoken thoughts without waiting for the model to finish. */
export function createVoiceSpeechChunks(onChunk: (text: string) => void) {
  let pending = '';
  const drain = () => {
    while (pending) {
      // A trailing period waits for one more token so split decimals stay intact.
      const sentence = /[!?؟。！?]|\.(?=\s|$)/g;
      let boundary = 0;
      for (const match of pending.matchAll(sentence)) {
        const end = (match.index ?? 0) + match[0].length;
        if (match[0] !== '.' || end < pending.length) { boundary = end; break; }
      }
      // Long sentences can start at a natural clause instead of waiting for a full stop.
      if (!boundary) {
        const clause = /[,،;؛:—](?=\s)/g;
        for (const match of pending.matchAll(clause)) {
          const end = (match.index ?? 0) + match[0].length;
          if (end >= 40) { boundary = end; break; }
        }
      }
      if (!boundary) return;
      const text = pending.slice(0, boundary).trim();
      pending = pending.slice(boundary);
      if (text) onChunk(text);
    }
  };
  return {
    push(delta: string) { pending += delta; drain(); },
    finish() { const text = pending.trim(); pending = ''; if (text) onChunk(text); },
  };
}