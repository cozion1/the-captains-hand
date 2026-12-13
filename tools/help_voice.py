"""Record the Hebrew "How to play" answers of the three team games with Edge TTS, and listen to them with Whisper.

The screen shows the text with nikud. The voice reads plain full spelling, because it reads full nikud worse;
only the words in SAY_AS get vowel marks or another spelling (see hatzer_anim_voice.py).

    python BEZEN/tools/help_voice.py <lines.json> <out folder>     # lines.json: a list of plain lines. New and changed lines only.
    python BEZEN/tools/help_voice.py <lines.json> <out folder> listen
"""
import asyncio, hashlib, io, json, os, re, subprocess, sys
import edge_tts

VOICE, RATE, PITCH = 'he-IL-HilaNeural', '-8%', '+0Hz'
# (plain, what the voice is given). Longer ones first.
SAY_AS = [
    ('ל-1,000', 'לאלף'), ('100 נקודות', 'מאה נקודות'), ('20 נקודות', 'עשרים נקודות'), ('10 נקודות', 'עשר נקודות'), ('60 נקודות', 'שישים נקודות'), ('40 שניות', 'ארבעים שניות'), ('של 4 חברים', 'של ארבעה חברים'), ('"', ''),
]
EXTRA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'help_voice_words.json')   # whole word or phrase -> spoken form
if os.path.exists(EXTRA): SAY_AS += [tuple(x) for x in json.load(io.open(EXTRA, encoding='utf-8'))]


def spoken(t):
    for a, b in SAY_AS: t = re.sub('(?<![א-ת\u05b0-\u05c7])' + re.escape(a) + '(?![א-ת\u05b0-\u05c7])', lambda m: b, t)
    return t


def name(t): return 'he_' + hashlib.sha1(spoken(t).encode('utf-8')).hexdigest()[:10] + '.mp3'


async def record(t, out, sem):
    p = os.path.join(out, name(t))
    if os.path.exists(p): return 0
    async with sem:
        for k in range(3):
            try:
                buf = b''
                async for c in edge_tts.Communicate(spoken(t), VOICE, rate=RATE, pitch=PITCH).stream():
                    if c.get('type') == 'audio': buf += c['data']
                if len(buf) > 2000:
                    open(p, 'wb').write(buf); return 1
            except Exception as e: print('retry', type(e).__name__)
            await asyncio.sleep(1 + k)
    raise SystemExit('FAILED: ' + ascii(t[:40]))


def listen(lines, out, report):
    import numpy as np
    from faster_whisper import WhisperModel
    model = WhisperModel('medium', device='cpu', compute_type='int8')
    plain = lambda t: ' '.join(re.sub('[^א-ת ]', ' ', re.sub('[\u0591-\u05c7]', '', t)).split())
    loose = lambda w: re.sub('[יוהא]', '', w)
    with io.open(report, 'w', encoding='utf-8') as f:
        for t in lines:
            raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(out, name(t)), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
            segs, _ = model.transcribe(np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0, language='he', beam_size=5)
            heard = plain(' '.join(s.text for s in segs)); hw = {loose(w) for w in heard.split()}
            miss = [w for w in plain(spoken(t)).split() if loose(w) not in hw]
            f.write('TEXT:  %s\nHEARD: %s\nSUSPECT: %s\n\n' % (spoken(t), heard, ', '.join(miss) or '-')); f.flush()


if __name__ == '__main__':
    lines = json.load(io.open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    async def main():
        sem = asyncio.Semaphore(4); print('new recordings:', sum(await asyncio.gather(*[record(t, out, sem) for t in lines])), 'of', len(lines))
    asyncio.run(main())
    keep = {name(t) for t in lines} if 'listen' not in sys.argv else set(x for x in os.listdir(out))   # listening to a few lines never deletes the others
    for f in os.listdir(out):
        if f.startswith('he_') and f not in keep: os.remove(os.path.join(out, f))
    if 'listen' in sys.argv: listen(lines, out, os.path.join(os.path.dirname(sys.argv[1]), 'heard.txt'))
