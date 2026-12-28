// Kokoro TTS timeline (written by pipelines/*/tts.py): one entry per scene, sentence times relative to the scene.
export type Sentence = { text: string; start: number; end: number };
export type Scene = { key: string; title: string; start: number; dur: number; sents: Sentence[] };
export type Timeline = Scene[];
export type Word = { text: string; start: number; end: number };

export const totalSeconds = (tl: Timeline) => {
  const last = tl[tl.length - 1];
  return last.start + last.dur;
};

// Spread each sentence's time over its words (weighted by length), like pipelines/*/main.js.
export const toWords = (tl: Timeline): Word[] => {
  const out: Word[] = [];
  for (const sc of tl) {
    for (const se of sc.sents) {
      const ws = se.text.split(/\s+/).filter(Boolean);
      const tot = ws.reduce((a, w) => a + w.length + 2, 0);
      let t = sc.start + se.start;
      const d = se.end - se.start;
      for (const w of ws) {
        const dd = (d * (w.length + 2)) / tot;
        out.push({ text: w, start: t, end: t + dd });
        t += dd;
      }
    }
  }
  return out;
};
