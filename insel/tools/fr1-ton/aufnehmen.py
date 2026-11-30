#!/usr/bin/env python3
# Aufnahmen für TEST-FR1 („Prêt pour le test !“): jeder Satz, den das Training vorliest, mit einer freien Piper-Stimme
# (fr_FR-siwis-medium, etwas langsamer), gegengehört mit faster-whisper (bis zu 3 Versuche, die deutlichste bleibt).
# Ergebnis: src/lycee/kurs/fr1-ton.js  { Schlüssel-Hash: MP3 als Base64 }  – wird ins Spiel eingebaut (läuft auch offline).
# Aufruf (Python-Umgebung mit piper-tts und faster-whisper, wie tools/hefte/audio.py):
#   node tools/fr1-ton/texte.mjs > tools/fr1-ton/texte.json
#   HF_HUB_DISABLE_XET=1 /home/user/tts/venv/bin/python tools/fr1-ton/aufnehmen.py
import sys, os, json, base64, subprocess, tempfile, wave
HIER = os.path.dirname(os.path.abspath(__file__))
INSEL = os.path.abspath(os.path.join(HIER, '..', '..'))
sys.path.insert(0, os.path.abspath(os.path.join(INSEL, '..', 'tools', 'hefte')))
import audio as A   # Stimmen, Aussprache, Gegenhören – dieselben wie bei den Hörteilen der Modulhefte
import numpy as np

ZWISCHEN = os.path.join(INSEL, '..', 'tmp', 'fr1-ton')
os.makedirs(ZWISCHEN, exist_ok=True)
EXTRA = {r'Esch-sur-Alzette': 'Èche-sur-Alzette', r'\b5P\b': 'cinquième P', r'\b6P\b': 'sixième P', r'\b7P\b': 'septième P'}

def ton_name(k):   # wie tonName() in fr1.js (FNV-1a über Unicode-Zeichen)
    h = 0x811c9dc5
    for c in k:
        h ^= ord(c); h = (h * 0x01000193) & 0xffffffff
    return format(h, '08x')

def mp3(a, ziel):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        tmp = f.name
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(A.RATE); w.writeframes(a.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-ar', '22050', '-b:a', '32k', ziel], check=True)
    os.unlink(tmp)

def main():
    saetze = json.load(open(os.path.join(HIER, 'texte.json'), encoding='utf-8'))
    neu = '--neu' in sys.argv
    daten, bericht = {}, []
    for i, k in enumerate(saetze):
        name = ton_name(k); datei = os.path.join(ZWISCHEN, name + '.mp3')
        if neu or not os.path.exists(datei):
            text = k if k.endswith(('?', '!')) else k + '.'
            vorher = len(A.STATISTIK['schwach'])
            a = A.sprich(text, 'fr', 'erz', EXTRA, pruefen=True)
            a = A.lautstaerke(np.concatenate([A.pause(0.12), a, A.pause(0.1)]))
            mp3(a, datei)
            schwach = A.STATISTIK['schwach'][vorher:]
            bericht.append({'satz': k, 'datei': name, 'schwach': schwach})
            print(f"{i + 1}/{len(saetze)} {name} {'⚠ ' + str(schwach) if schwach else '✓'} {k}", flush=True)
        daten[name] = base64.b64encode(open(datei, 'rb').read()).decode('ascii')
    with open(os.path.join(INSEL, 'src', 'lycee', 'kurs', 'fr1-ton.js'), 'w', encoding='utf-8') as f:
        f.write('// Erzeugt von tools/fr1-ton/aufnehmen.py – nicht von Hand ändern. Stimme: Piper fr_FR-siwis-medium (frei).\n')
        f.write('export const FR1_TON = ' + json.dumps(daten, separators=(',', ':')) + ';\n')
    json.dump(bericht, open(os.path.join(ZWISCHEN, 'bericht.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    gesamt = sum(len(v) for v in daten.values())
    print(f"FERTIG {len(daten)} Sätze, {gesamt // 1024} KB Base64, schwach: {len(A.STATISTIK['schwach'])}, wiederholt: {A.STATISTIK['wiederholt']}")

if __name__ == '__main__':
    main()
