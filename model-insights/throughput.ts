import type { AssistantMessage, TranscriptItem } from '@earendil-works/pi-roam/v1/web';

export type Source = {
 subscribe: (listener: () => void) => () => void;
 items(): readonly TranscriptItem[];
 live?: {
  get(key: 'answer'): AssistantMessage | undefined;
  subscribe(key: 'answer', listener: () => void): () => void;
 };
};
export type Rate = {
 label: string;
 model: string;
 rows: [string, string][];
 note: string;
};
type Point = { at: number; chars: number };
type Sample = { key: string; first: Point; last: Point; count: number; window: Point[] };
const keyOf = (m: AssistantMessage) => JSON.stringify([m.timestamp, m.provider, m.model]);
const seconds = (ms: number) => `${(ms / 1000).toFixed(2)} s`;
const speed = (n: number, ms: number) => `${(1000 * n / ms).toFixed(1)} t/s`;

function latest(items: readonly TranscriptItem[]) {
 for (let i = items.length - 1; i >= 0; --i) {
  const item = items[i]!;
  if (item.kind !== 'entry') break;
  const answer = item.entry.model?.findLast(m => m.role === 'assistant');
  if (answer?.role === 'assistant') return answer;
 }
}

// A tool's arguments aren't visible prose. Don't assign their tokens to the text interval.
function lengthOf(message: AssistantMessage) {
 let chars = 0;
 for (const part of message.content) {
  if (part.type === 'text') chars += part.text.length;
  else if (part.type !== 'thinking') return 0;
 }
 return chars;
}

function completed(m: AssistantMessage, sample: Sample | undefined, now: number): Rate | undefined {
 const { durationMs: ms, usage, model } = m;
 const tokens = usage?.output;
 if (!ms || ms <= 0 || !Number.isFinite(ms) || !Number.isFinite(tokens) || tokens <= 0) return;
 const effective = speed(tokens, ms);
 const stats: Rate['rows'] = [
  ['Request average', effective], ['Request duration', seconds(ms)],
  ['Output tokens', tokens.toLocaleString()], ['Reasoning tokens', usage.reasoning?.toLocaleString() ?? 'Not reported'],
 ];
 const fallback = { label: effective, model, rows: stats, note: 'Includes time waiting for the first token.' };
 if (!sample || sample.key !== keyOf(m) || sample.count < 3 || m.stopReason === 'aborted' || m.stopReason === 'error') return fallback;
 const chars = lengthOf(m);
 const visible = tokens - (usage.reasoning ?? 0) - (usage.imageOutput ?? 0);
 if (chars < sample.last.chars || !(visible > 0) || visible > tokens || sample.first.chars > chars * .35) return fallback;
 if (usage.reasoning == null && m.content.some(p => p.type === 'thinking')) return fallback;
 // A final commit can contain the tail of the text. If not, ignore post-stream bookkeeping.
 const end = chars > sample.last.chars ? now : sample.last.at;
 const span = end - sample.first.at;
 if (span < 500 || span > ms + 100) return fallback;
 // The first batch was already on screen at t=0. Remove its estimated share of tokens.
 const rate = speed(visible * (chars - sample.first.chars) / chars, span);
 const wait = Math.max(0, ms - (now - sample.first.at));
 return {
  label: `≈${rate}`, model,
  rows: [['Estimated text speed', rate], ['First visible text', `~${seconds(wait)}`],
   ['Observed stream', seconds(span)], ...stats],
  note: usage.reasoning == null ? 'No reasoning breakdown; speed may include hidden tokens.' : 'Excludes reported reasoning and image tokens from text speed.',
 };

}

// One subscription per mounted footer. Only lengths and times survive a frame.
export function watchRate(source: Source, show: (rate?: Rate) => void) {
 const live = source.live;
 let last = latest(source.items());
 let saved = last && completed(last, undefined, performance.now());
 let sample: Sample | undefined;
 // Attaching mid-response cannot measure its start.
 function activeKey() {
  const m = live?.get?.('answer');
  return m && keyOf(m);
 }
 let skip = activeKey();
 let painted = 0;
 let timer: ReturnType<typeof setTimeout> | undefined;
 function reset() {
  clearTimeout(timer);
  sample = undefined;
  show(saved);
 }
 function commit() {
  const next = latest(source.items());
  if (next === last || (next && last && keyOf(next) === keyOf(last))) return;
  last = next;
  saved = next && completed(next, sample, performance.now());
  reset();
 }
 function stream() {
  const m = live?.get?.('answer');
  if (!m) {
   // Committed entries and live slices can arrive a frame apart.
   if (sample) { clearTimeout(timer); timer = setTimeout(reset, 1000); }
   return;
  }
  const key = keyOf(m);
  if (key === skip || (last && keyOf(last) === key)) return;
  if (sample && sample.key !== key) reset();
  const chars = lengthOf(m);
  if (!chars || document.hidden || (sample && chars < sample.last.chars)) {
   if (sample) { skip = key; reset(); }
   return;
  }
  const at = performance.now();
  const point = { at, chars };
  if (!sample) {
   sample = { key, first: point, last: point, count: 1, window: [point] };
   return;
  }
  if (chars === sample.last.chars) return;
  sample.last = point;
  sample.count++;
  const points = sample.window;
  points.push(point);
  while (points.length > 2 && points[1]!.at < at - 3000) points.shift();
  const from = points[0]!;
  if (at - from.at < 650 || sample.count < 3 || at - painted < 350) return;
  painted = at;
  // Partial usage isn't final. Never use the character heuristic for completed rates.
  const rate = speed((chars - from.chars) / 4, at - from.at);
  show({ label: `≈${rate}`, model: m.model, rows: [['Live estimate', rate]],
   note: 'Assumes about four characters per token. Recalculated from usage on completion.' });
  clearTimeout(timer);
  timer = setTimeout(() => show(saved), 3500);
 }
 function visibility() {
  if (document.hidden) { skip = sample?.key; reset(); }
  else skip = activeKey() ?? skip;
 }
 show(saved);
 const off = source.subscribe(commit);
 const unwatch = live?.subscribe?.('answer', stream);
 document.addEventListener('visibilitychange', visibility);
 return () => {
  off(); unwatch?.(); clearTimeout(timer);
  document.removeEventListener('visibilitychange', visibility);
 };
}
