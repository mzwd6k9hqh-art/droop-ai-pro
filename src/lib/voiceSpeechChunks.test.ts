import { describe, expect, it } from 'vitest';
import { createVoiceSpeechChunks } from './voiceSpeechChunks';
import { readVoiceStream } from './voiceStream';

describe('early voice speech', () => {
  it('speaks the first ready sentence before the response completes', async () => {
    const spoken: string[] = [];
    const chunks = createVoiceSpeechChunks(text => spoken.push(text));
    let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
    const response = new Response(new ReadableStream<Uint8Array>({ start(value) { controller = value; } }));
    const encode = (text: string) => new TextEncoder().encode(`data: ${JSON.stringify({ type: 'response.output_text.delta', delta: text })}\n\n`);
    const reading = readVoiceStream(response, chunks.push);
    controller?.enqueue(encode('Start with a clear headline. '));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(spoken).toEqual(['Start with a clear headline.']);
    controller?.enqueue(encode('Then test it.'));
    controller?.close();
    await reading;
    chunks.finish();
    expect(spoken).toEqual(['Start with a clear headline.', 'Then test it.']);
  });
  it('drains every sentence from a single delta without duplicate words', () => {
    const spoken: string[] = [];
    const chunks = createVoiceSpeechChunks(text => spoken.push(text));
    chunks.push('Ready? Yes! Let us begin. ');
    expect(spoken).toEqual(['Ready?', 'Yes!', 'Let us begin.']);
    chunks.finish();
    expect(spoken).toHaveLength(3);
  });
  it('starts long sentences at a natural clause', () => {
    const spoken: string[] = [];
    const chunks = createVoiceSpeechChunks(text => spoken.push(text));
    chunks.push('For your next product launch focus on the headline, then ');
    expect(spoken).toEqual(['For your next product launch focus on the headline,']);
  });
  it('keeps split decimal numbers intact', () => {
    const spoken: string[] = [];
    const chunks = createVoiceSpeechChunks(text => spoken.push(text));
    chunks.push('Try $1.');
    expect(spoken).toEqual([]);
    chunks.push('50 today. ');
    expect(spoken).toEqual(['Try $1.50 today.']);
  });
  it('supports Arabic punctuation and flushes a final unpunctuated phrase once', () => {
    const spoken: string[] = [];
    const chunks = createVoiceSpeechChunks(text => spoken.push(text));
    chunks.push('هل أنت جاهز؟ لنبدأ');
    expect(spoken).toEqual(['هل أنت جاهز؟']);
    chunks.finish();
    chunks.finish();
    expect(spoken).toEqual(['هل أنت جاهز؟', 'لنبدأ']);
  });
});