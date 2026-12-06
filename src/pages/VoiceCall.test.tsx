import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import VoiceCall from './VoiceCall';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), recognition: { current: null as unknown }, spoken: [] as string[], audio: [] as { onended: (() => void) | null }[] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, functions: { invoke: mocks.invoke } } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { plan: 'free' } }) }));
vi.mock('@/components/ZyraMark', () => ({ ZyraMark: () => null }));
vi.mock('@/lib/storeStats', () => ({ getStoreStats: () => ({}) }));
vi.mock('@/lib/speechLanguage', () => ({ initialSpeechLanguage: () => 'en-US', detectSpeechLanguage: async () => 'en-US' }));
vi.mock('@/lib/uiLanguage', () => ({ selectedAssistantLanguage: () => true }));

class Recognition {
  onresult?: (event: unknown) => void;
  onend: (() => void) | null = null;
  start() { mocks.recognition.current = this; }
  stop() {}
}
class Utterance {
  onstart?: () => void;
  onend?: () => void;
  constructor(public text: string) {}
}

let stream: ReadableStreamDefaultController<Uint8Array> | undefined;
const delta = (text: string) => stream?.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'response.output_text.delta', delta: text })}\n\n`));

beforeEach(() => {
  mocks.spoken.length = 0;
  mocks.audio.length = 0;
  mocks.invoke.mockReset().mockResolvedValue({ data: { audioContent: 'YQ==' } });
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
  vi.stubGlobal('speechSynthesis', {
    getVoices: () => [{ lang: 'en-US' }], cancel: vi.fn(),
    speak: (u: Utterance) => { mocks.spoken.push(u.text); u.onstart?.(); u.onend?.(); },
  });
  vi.stubGlobal('SpeechRecognition', Recognition);
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
  vi.stubGlobal('fetch', vi.fn(async () => new Response(new ReadableStream<Uint8Array>({ start(c) { stream = c; } }), { headers: { 'Content-Type': 'text/event-stream' } })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

async function startTurn() {
  render(<MemoryRouter><VoiceCall /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Start call' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Listening'));
  const rec = mocks.recognition.current;
  if (!(rec instanceof Recognition)) throw new Error('Recognition did not start');
  act(() => rec.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: 'Help me improve my headline' }], { isFinal: true })] }));
  await waitFor(() => expect(fetch).toHaveBeenCalled());
}

describe('voice call streaming playback', () => {
  it('speaks before the response ends and resumes listening only after completion', async () => {
    await startTurn();
    act(() => delta('Use a clear benefit. '));
    await waitFor(() => expect(mocks.spoken).toEqual(['Use a clear benefit.']));
    expect(screen.getByRole('status')).not.toHaveTextContent('Listening');
    act(() => { delta('Keep it short.'); stream?.close(); });
    await waitFor(() => expect(mocks.spoken).toEqual(['Use a clear benefit.', 'Keep it short.']));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Listening'));
  });
  it('starts hosted fallback before completion and plays chunks in order without overlap', async () => {
    window.speechSynthesis.getVoices = () => [];
    vi.stubGlobal('Audio', class {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor() { mocks.audio.push(this); }
      async play() {}
      pause() {}
    });
    await startTurn();
    act(() => delta('Use a clear benefit. '));
    await waitFor(() => expect(mocks.audio).toHaveLength(1));
    expect(mocks.invoke).toHaveBeenCalledWith('voice-tts', { body: { text: 'Use a clear benefit.' } });
    act(() => { delta('Keep it short.'); stream?.close(); });
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
    act(() => mocks.audio[0].onended?.());
    await waitFor(() => expect(mocks.audio).toHaveLength(2));
    expect(mocks.invoke).toHaveBeenLastCalledWith('voice-tts', { body: { text: 'Keep it short.' } });
    act(() => mocks.audio[1].onended?.());
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Listening'));
  });
  it('does not speak more streamed text after ending the call', async () => {
    await startTurn();
    act(() => delta('Use a clear benefit. '));
    await waitFor(() => expect(mocks.spoken).toHaveLength(1));
    fireEvent.click(screen.getByRole('button', { name: 'End call' }));
    act(() => { delta('Keep it short. '); stream?.close(); });
    await act(async () => { await Promise.resolve(); });
    expect(mocks.spoken).toEqual(['Use a clear benefit.']);
  });
});