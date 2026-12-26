"""Generate Act 1 Part 2 (overload peak) and Part 3 (red-lines drum slams + REC beep) SFX.

Outputs:
  - d:/Coding/Project/lyra/video/public/audio/act1_02_overload_peak.wav (2.30s, 48kHz stereo 16-bit)
  - d:/Coding/Project/lyra/video/public/audio/act1_03_redlines_drums.wav (3.50s, 48kHz stereo 16-bit)
"""

import math
import os
import struct
import wave

SAMPLE_RATE = 48000
TWO_PI = 2.0 * math.pi


def clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


def js_rand(seed: float) -> float:
    s = math.sin(seed * 127.1 + 311.7) * 43758.5453123
    return s - math.floor(s)


def pan_gains(pan: float) -> tuple[float, float]:
    angle = (clamp(pan, -1.0, 1.0) + 1.0) * (math.pi * 0.25)
    return math.cos(angle), math.sin(angle)


def write_stereo_wav(path: str, buf_l: list[float], buf_r: list[float], drive: float = 1.0, ceiling: float = 0.92, tail_fade_ms: float = 10.0) -> float:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    n = len(buf_l)
    fade_samples = max(1, int(round((tail_fade_ms / 1000.0) * SAMPLE_RATE)))
    norm = 1.0 / math.tanh(drive) if drive > 0 else 1.0
    frames = bytearray(n * 4)
    peak = 0.0
    for i in range(n):
        rem = n - 1 - i
        tail = rem / fade_samples if rem < fade_samples else 1.0
        l = (math.tanh(buf_l[i] * drive) * norm if drive > 0 else buf_l[i]) * ceiling * tail
        r = (math.tanh(buf_r[i] * drive) * norm if drive > 0 else buf_r[i]) * ceiling * tail
        peak = max(peak, abs(l), abs(r))
        struct.pack_into(
            "<hh",
            frames,
            i * 4,
            int(round(clamp(l, -1.0, 1.0) * 32767.0)),
            int(round(clamp(r, -1.0, 1.0) * 32767.0)),
        )
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(frames)
    return peak


def gen_overload_peak(out_dir: str) -> None:
    duration = 2.30
    n_samples = int(round(duration * SAMPLE_RATE))
    buf_l = [0.0] * n_samples
    buf_r = [0.0] * n_samples

    # 1. Escalating chaotic notification pings + vibration buzzes
    t = 0.02
    idx = 0
    freqs = [784.0, 987.77, 1174.66, 1318.51, 880.0, 1046.5, 1479.98]
    while t < 2.22:
        prog = clamp(t / 2.22, 0.0, 1.0)
        pan = (js_rand(idx * 4.7 + 1.3) - 0.5) * 1.5
        gl, gr = pan_gains(pan)
        f1 = freqs[idx % len(freqs)] * (1.0 + 0.06 * prog)
        amp = 0.24 + 0.14 * prog
        decay = 0.14 * (1.0 - 0.35 * prog)
        start = int(round(t * SAMPLE_RATE))
        length = int(round(decay * 1.8 * SAMPLE_RATE))
        for k in range(length):
            pos = start + k
            if pos >= n_samples:
                break
            tt = k / SAMPLE_RATE
            att = tt / 0.002 if tt < 0.002 else 1.0
            env = att * math.exp(-tt / decay)
            s = (0.65 * math.sin(TWO_PI * f1 * tt) + 0.35 * math.sin(TWO_PI * f1 * 1.5 * tt)) * env * amp
            buf_l[pos] += s * gl
            buf_r[pos] += s * gr

        if idx % 3 == 1:
            v_start = int(round(t * SAMPLE_RATE))
            v_len = int(round(0.11 * SAMPLE_RATE))
            for k in range(v_len):
                pos = v_start + k
                if pos >= n_samples:
                    break
                tt = k / SAMPLE_RATE
                env = min(1.0, tt / 0.008) * min(1.0, (0.11 - tt) / 0.015)
                buzz = (0.7 * math.sin(TWO_PI * 150.0 * tt) + 0.3 * math.sin(TWO_PI * 305.0 * tt)) * env * (0.28 + 0.14 * prog)
                buf_l[pos] += buzz * gl
                buf_r[pos] += buzz * gr

        t += 0.115 * (1.0 - 0.62 * prog) + 0.025
        idx += 1

    # 2. Swelling low-end overload rumble rising toward 2.25s, hard-cut cleanly at 2.30s
    for i in range(n_samples):
        tt = i / SAMPLE_RATE
        prog = clamp(tt / 2.24, 0.0, 1.0)
        swell = (0.18 + 0.82 * (prog ** 2.1)) * 0.68
        f_sub = 48.0 + 42.0 * (prog ** 1.4)
        f_mid = 110.0 + 280.0 * (prog ** 2.2)
        jitter = 0.82 + 0.18 * math.sin(TWO_PI * (7.0 + 18.0 * prog) * tt)
        # Subtle high-tension shimmer in final 0.8s
        shimmer = math.sin(TWO_PI * (920.0 + 640.0 * prog) * tt) * (max(0.0, prog - 0.55) / 0.45) ** 2 * 0.16
        val = (0.68 * math.sin(TWO_PI * f_sub * tt) + 0.32 * math.sin(TWO_PI * f_mid * tt)) * swell * jitter + shimmer
        buf_l[i] += val
        buf_r[i] += val

    path = os.path.join(out_dir, "act1_02_overload_peak.wav")
    peak = write_stereo_wav(path, buf_l, buf_r, drive=2.35, ceiling=0.90, tail_fade_ms=6.0)
    print(f"Generated {path} ({duration:.2f}s, peak={peak:.3f})")


def add_drum_slam(buf_l: list[float], buf_r: list[float], start_sec: float, amp: float = 0.88, pitch_start: float = 118.0, pitch_end: float = 36.0) -> None:
    start_idx = int(round(start_sec * SAMPLE_RATE))
    dur = 0.62
    length = int(round(dur * SAMPLE_RATE))
    phase = 0.0
    for k in range(length):
        pos = start_idx + k
        if pos >= len(buf_l):
            break
        tt = k / SAMPLE_RATE
        # Exponential pitch drop for punchy cinematic sub-boom
        freq = pitch_end + (pitch_start - pitch_end) * math.exp(-tt / 0.065)
        phase += TWO_PI * freq / SAMPLE_RATE
        att = tt / 0.004 if tt < 0.004 else 1.0
        body_env = att * math.exp(-tt / 0.24)
        # Subtle woody/thud transient click
        click_env = att * math.exp(-tt / 0.018)
        thud = (
            0.84 * math.sin(phase) * body_env
            + 0.22 * math.sin(TWO_PI * 195.0 * tt) * click_env
            + 0.14 * math.sin(TWO_PI * 62.0 * tt) * body_env
        )
        # Slight stereo spread on lower tail for theater weight
        s = thud * amp
        buf_l[pos] += s * 1.0
        buf_r[pos] += s * 0.98


def gen_redlines_drums(out_dir: str) -> None:
    duration = 3.50
    n_samples = int(round(duration * SAMPLE_RATE))
    buf_l = [0.0] * n_samples
    buf_r = [0.0] * n_samples

    # 3 deep cinematic sub-bass drum slams matching RED_LINES in Act1_03_RedLinesToRec.tsx
    add_drum_slam(buf_l, buf_r, start_sec=0.15, amp=0.86, pitch_start=118.0, pitch_end=38.0)
    add_drum_slam(buf_l, buf_r, start_sec=0.82, amp=0.90, pitch_start=112.0, pitch_end=35.0)
    add_drum_slam(buf_l, buf_r, start_sec=1.48, amp=0.96, pitch_start=106.0, pitch_end=31.0)

    # Subtle dot-glide airy whoosh at 2.60s -> 3.22s (band-passed noise approximation via modulated sines)
    w_start = int(round(2.60 * SAMPLE_RATE))
    w_dur = 0.62
    w_len = int(round(w_dur * SAMPLE_RATE))
    for k in range(w_len):
        pos = w_start + k
        if pos >= n_samples:
            break
        tt = k / SAMPLE_RATE
        prog = tt / w_dur
        env = math.sin(math.pi * prog) ** 1.4
        f_sweep = 260.0 + 720.0 * prog
        s = (
            0.55 * math.sin(TWO_PI * f_sweep * tt)
            + 0.30 * math.sin(TWO_PI * (f_sweep * 1.49) * tt)
            + 0.15 * math.sin(TWO_PI * (f_sweep * 2.13) * tt)
        ) * env * 0.14
        gl, gr = pan_gains(interpolate_pan := -0.1 + (-0.55) * prog)
        buf_l[pos] += s * gl
        buf_r[pos] += s * gr

    # Crisp subtle camera REC beep at 3.25s (clean sine pip)
    b_start = int(round(3.25 * SAMPLE_RATE))
    b_dur = 0.085
    b_len = int(round(b_dur * SAMPLE_RATE))
    gl, gr = pan_gains(-0.55)
    for k in range(b_len):
        pos = b_start + k
        if pos >= n_samples:
            break
        tt = k / SAMPLE_RATE
        att = tt / 0.004 if tt < 0.004 else 1.0
        rel = (b_dur - tt) / 0.012 if tt > b_dur - 0.012 else 1.0
        env = att * rel
        pip = (0.85 * math.sin(TWO_PI * 1046.5 * tt) + 0.15 * math.sin(TWO_PI * 2093.0 * tt)) * env * 0.24
        buf_l[pos] += pip * gl
        buf_r[pos] += pip * gr

    path = os.path.join(out_dir, "act1_03_redlines_drums.wav")
    peak = write_stereo_wav(path, buf_l, buf_r, drive=1.18, ceiling=0.92, tail_fade_ms=18.0)
    print(f"Generated {path} ({duration:.2f}s, peak={peak:.3f})")


def main() -> None:
    out_dir = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "public",
        "audio",
    )
    gen_overload_peak(out_dir)
    gen_redlines_drums(out_dir)


if __name__ == "__main__":
    main()

