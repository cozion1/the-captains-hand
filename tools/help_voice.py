"""Record the Hebrew "How to play" answers of the three team games with Google's Gemini text-to-speech (paid API key), and listen to them with Whisper.

Until 13/12/2026 the recordings came from Edge TTS (edge-tts). Its use outside the browser has no clear licence, so we moved to the Gemini API, whose output is ours to use.

The screen shows the text with nikud. The voice reads plain full spelling, because it reads full nikud worse;
only the words in SAY_AS get vowel marks or another spelling (see hatzer_anim_voice.py).

    python BEZEN/tools/help_voice.py <lines.json> <out folder>     # lines.json: a list of plain lines. New and changed lines only.
    python BEZEN/tools/help_voice.py <lines.json> <out folder> listen
"""
import asyncio, hashlib, io, json, os, re, subprocess, sys
import base64, urllib.request

MODEL, VOICE = 'gemini-2.5-flash-preview-tts', 'Kore'
KEY_FILE = os.environ.get('GEMINI_KEY_FILE', os.path.expanduser('~/.secrets/KIPI.txt'))   # the key stays outside the code
# (plain, what the voice is given). Longer ones first.
SAY_AS = [
    ('ל-1,000', 'לאלף'), ('100 נקודות', 'מאה נקודות'), ('20 נקודות', 'עשרים נקודות'), ('10 נקודות', 'עשר נקודות'), ('60 נקודות', 'שישים נקודות'), ('40 שניות', 'ארבעים שניות'), ('של 4 חברים', 'של ארבעה חברים'), ('"', ''),
]
EXTRA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'help_voice_words.json')   # whole word or phrase -> spoken form
if os.path.exists(EXTRA): SAY_AS += [tuple(x) for x in json.load(io.open(EXTRA, encoding='utf-8'))]


def spoken(t):
    for a, b in SAY_AS: t = re.sub('(?<![א-ת\u05b0-\u05c7])' + re.escape(a) + '(?![א-ת\u05b0-\u05c7])', lambda m: b, t)
    return t


def name(t): return 'hg_' + hashlib.sha1(spoken(t).encode('utf-8')).hexdigest()[:10] + '.mp3'


def gemini(text, k=0):   # k: which attempt; short lines sometimes come back without audio, so later attempts ask differently
    key = open(KEY_FILE, encoding='utf-8').read().strip()
    body = {'contents': [{'parts': [{'text': ['Read aloud in Hebrew, warm, calm and clear, at a relaxed pace: ', 'Say in Hebrew, calmly: ', 'Speak this Hebrew sentence slowly and warmly: '][k % 3] + text}]}],
            'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOICE}}}}}
    req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent' % (MODEL if k < 3 else 'gemini-2.5-pro-preview-tts'), data=json.dumps(body).encode(),
                                 headers={'x-goog-api-key': key, 'Content-Type': 'application/json'})
    return base64.b64decode(json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['inlineData']['data'])   # 24 kHz 16-bit mono PCM


async def record(t, out, sem):
    p = os.path.join(out, name(t))
    if os.path.exists(p): return 0
    async with sem:
        for k in range(6):
            try:
                pcm = await asyncio.to_thread(gemini, spoken(t), k)
                if len(pcm) > 20000:
                    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '64k', p], input=pcm, check=True); return 1
            except Exception as e: print('retry', type(e).__name__, str(e)[:120])
            await asyncio.sleep(5 + 10 * k)
    print('NO RECORDING (the game reads this line in the browser voice):', ascii(t[:40])); return 0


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
        sem = asyncio.Semaphore(1); print('new recordings:', sum(await asyncio.gather(*[record(t, out, sem) for t in lines])), 'of', len(lines))
    asyncio.run(main())
    keep = {name(t) for t in lines} if 'listen' not in sys.argv else set(x for x in os.listdir(out))   # listening to a few lines never deletes the others
    for f in os.listdir(out):
        if f.startswith(('he_', 'hg_')) and f not in keep: os.remove(os.path.join(out, f))
    if 'listen' in sys.argv: listen(lines, out, os.path.join(os.path.dirname(sys.argv[1]), 'heard.txt'))
