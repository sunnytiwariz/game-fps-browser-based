"""Pack CC0 field recordings into the offline sound bank. See README for sources.
Usage: python3 tools/pack-shots.py /path/to/directory/with/wavs
Requires FFmpeg with libmp3lame. This does not run at page load.
"""
import array
import base64
import pathlib
import subprocess
import sys

# Offset, duration and level before soft limiting. Entries 0–4 match guns[].
takes = [
    ('C_28P.wav', .609, .59, 2.5),
    ('G_31P.wav', .308, .46, 2),
    ('W_29P.wav', .575, 1., 1.38),
    ('K_22P.wav', .840, .75, 1.75),
    ('X_39P.wav', 1.405, .5, 3.5),
    ('shotguncock_0.wav', .042, .43, .62),
]
sources = pathlib.Path(sys.argv[1])
output = pathlib.Path(__file__).resolve().parents[1] / 'src' / 'recordings.js'
bank = []
for name, start, length, gain in takes:
    # Read only the selected take, leaving out subsequent shots and room tone.
    path = next(sources.rglob(name))
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path), '-ss', str(start), '-t', str(length),
           '-ac', '1', '-ar', '44100', '-f', 'f32le', '-']
    samples = array.array('f', subprocess.check_output(cmd))
    if sys.byteorder != 'little':
        samples.byteswap()
    if len(samples) < length * 44100 - 4:
        raise ValueError('Incomplete take in ' + name)
    # Gently lift the natural outdoor tails without hard clipping the transient.
    import math
    for i, value in enumerate(samples):
        fade = min(1, (len(samples) - i) / 3450)
        samples[i] = .86 * math.tanh(value * gain) * fade
    if sys.byteorder != 'little':
        samples.byteswap()
    cmd = ['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', '44100',
           '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '128k',
           '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-']
    mp3 = subprocess.check_output(cmd, input=samples.tobytes())
    bank.append(' // ' + name + "\n '" + base64.b64encode(mp3).decode('ascii') + "',")
output.write_text('// CC0 recordings. See README and tools/pack-shots.py.\nconst shotSamples=[\n'
                  + '\n'.join(bank) + '\n];\n')
