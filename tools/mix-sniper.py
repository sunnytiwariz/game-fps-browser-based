"""Edit the original CC0 samples already packed by pack-shots.py.
Requires Python with numpy, scipy, plus FFmpeg with libmp3lame.
"""
from pathlib import Path
import base64
import re
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

rate = 44100
src = Path(__file__).resolve().parents[1] / 'src'
clips = re.findall(r"'([A-Za-z0-9+/=]{5000,})'", (src / 'recordings.js').read_text())

def ff(args, data):
    return subprocess.check_output(['ffmpeg', '-v', 'error', *args, '-'], input=data)

def take(index):
    raw = ff(['-i', 'pipe:', '-ac', '1', '-ar', str(rate), '-f', 'f32le'], base64.b64decode(clips[index]))
    x = np.frombuffer(raw, '<f4')
    return x[max(0, np.argmax(abs(x) > .022) - 88):].astype(float)

def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], fs=rate, btype='bandpass', output='sos'), x)

def trim(x, peak):
    return x * peak / max(abs(x))

def layer(target, source, ms):
    start = round(ms * rate / 1000)
    n = min(len(target)-start, len(source))
    target[start:start+n] += source[:n]

# Remove infrasonic rumble. Keep the sharp center mono for laptop speakers.
rifle = take(2)
direct = trim(band(rifle, 48, 15500), 1.0)
direct += trim(band(rifle, 1950, 9600), .53)
body = trim(band(resample_poly(rifle, 5, 4), 68, 235), .65)
# Reuse only the first transient of the close shotgun mic underneath the rifle.
near = band(take(3)[:3200], 420, 11000)
near *= np.linspace(1, 0, len(near))**2
layer(direct, trim(near, .37), 1)
layer(direct, body, 6)
# Outdoor reflections get progressively darker, keeping the center impact clear.
wall = band(direct, 170, 4500)
channels = []
for taps in [[(37,.23),(94,.124),(158,.069),(263,.052)],[(44,.22),(81,.13),(174,.073),(247,.045)]]:
    mix = np.pad(direct, (0, 12500))
    for delay,level in taps:
        layer(mix, wall * level, delay)
    mix[-6000:] *= np.linspace(1, 0, 6000)
    channels.append(np.tanh(mix * 2.65) * .84)
pcm = np.column_stack(channels).astype('<f4')
data = ff(['-f','f32le','-ar',str(rate),'-ac','2','-i','pipe:','-c:a','libmp3lame',
           '-b:a','160k','-write_xing','0','-id3v2_version','0','-f','mp3'], pcm.tobytes())
(src/'sniper.js').write_text('// First-person field recording mix. Rebuild with tools/mix-sniper.py.\n'
    + 'const sniperClose = "' + base64.b64encode(data).decode() + '";\n')
