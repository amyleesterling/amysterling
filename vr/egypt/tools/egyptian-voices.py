"""Re-create the spoken lines offline. Pass a local Kokoro model folder.
Usage: python3 tools/egyptian-voices.py /path/to/Kokoro-82M-v1.0-ONNX [menkaure ...]
Requires NumPy, SciPy, ONNX Runtime and FFmpeg. No runtime downloads.
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np
import onnxruntime as ort
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.signal import butter, resample_poly, sosfilt

# These are instructions to an English speech model for our imagined readings.
# For historical spellings and meanings see voices/lines.js and HANDOFF.md.
# Role, voice, phonetic input, delivery speed, final playback rate.
CAST = {
    'menkaure': ('am_michael', 'ˈiːjuː, ɛm hˈoːtɛp.', .81, .919),
    'envoy': ('af_bella', 'ˈɑːnk, wɛʤˈɑː, sˈɛnɛb!', .95, .944),
    'potter': ('af_sarah', 'hˈɛnuː nˈɛfɛr! hˈɛnuː ɛn mˈuː!', .97, .94),
    'jeweler': ('am_eric', 'nˈɛbuː, hˈɛʤ! nˈɛbuː!', .98, 1),
    'lady': ('bf_emma', 'sˈɛʃɛr? bˈɛdɛt?', .95, 1),
    'grainseller': ('bf_isabella', 'bˈɛdɛt! sˈɛʃɛr nˈɛfɛr!', .98, .938),
    'steward': ('af_kore', 'mˈɛnhɛt nˈɛfɛrɛt!', .96, .982),
    'baker': ('af_heart', 'tˈɛ! tˈɛ nˈɛfɛr!', .95, .971),
    'captain': ('bm_daniel', 'dˈɛpɛt nˈɛfɛɾɛt!', .92, 1.022),
    'dockworker': ('bm_george', 'dˈɛpɛt hɛr itˈɛruː!', .98, .904),
}
RATE = 24000


def master(samples, speed):
    # Quantize the take before mastering so a saved 16-bit take can be reused.
    take = samples / np.abs(samples).max() * 10 ** (-2 / 20)
    x = resample_poly(np.int16(take * 32767) / 32768, 1000, round(1000 * speed))
    x = sosfilt(butter(2, 72, fs=RATE, btype='highpass', output='sos'), x)
    voiced = np.where(np.abs(x) > .0021)[0]
    x = x[max(0, voiced[0] - 1550):voiced[-1] + 2700]
    x[:330] *= np.linspace(0, 1, 330)
    x[-1550:] *= np.linspace(1, 0, 1550)
    x += .09 * sosfilt(butter(2, [1740, 5800], fs=RATE, btype='bandpass', output='sos'), x)
    # Match the level of active speech without boosting room tone or silence.
    envelope = gaussian_filter1d(maximum_filter1d(np.abs(x), 1600)[::48], 10)
    env = np.interp(np.arange(len(x)), np.arange(len(envelope)) * 48, envelope).clip(.13, 1)
    x /= env ** .58
    use = maximum_filter1d(abs(x), size=1440) > .05
    x *= .13 / np.sqrt((x[use] ** 2).mean())
    return np.int16(.768 * np.tanh(x / .768) * 32767)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path)
    parser.add_argument('roles', nargs='*')
    args = parser.parse_args()
    roles = args.roles or CAST
    for role in roles:
        if role not in CAST:
            parser.error('Unknown role ' + role)
    out = Path('rendered-voices')
    out.mkdir(exist_ok=True)
    vocab = json.loads((args.model / 'tokenizer.json').read_text())['model']['vocab']
    model = args.model / 'onnx' / 'model.onnx'
    if not model.exists():
        model = args.model / 'model.onnx'
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    opts.inter_op_num_threads = 1
    session = ort.InferenceSession(str(model), opts, providers=['CPUExecutionProvider'])
    for role in roles:
        voice, text, speed, rate = CAST[role]
        style = np.fromfile(args.model / 'voices' / (voice + '.bin'), np.float32).reshape(-1, 256)
        samples, = session.run(None, {
            'input_ids': np.array([[0, *[vocab[c] for c in text], 0]], np.int64),
            'style': style[len(text) - 1][None, :],
            'speed': np.array([speed], np.float32),
        })
        pcm = master(samples[0], rate)
        path = out / (role + '.mp3')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(RATE),
                        '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', '80k', str(path)],
                       check=True, input=pcm.astype('<i2').tobytes())
        print(path, round(len(pcm) / RATE, 2), 'seconds')


if __name__ == '__main__':
    main()
