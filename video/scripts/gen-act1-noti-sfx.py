"""Generate stereo notification overload SFX strictly synced to Act1_01_NotiStorm.tsx.

Outputs: d:/Coding/Project/lyra/video/public/audio/act1_01_noti_storm.wav
Format:  48 kHz, 16-bit PCM stereo, 4.20 s (252 frames @ 60 fps)
"""

import math
import os
import struct
import wave

SAMPLE_RATE = 48000
DURATION_SEC = 4.20
NUM_SAMPLES = int(round(SAMPLE_RATE * DURATION_SEC))

TWO_PI = 2.0 * math.pi


def clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


def js_rand(seed: float) -> float:
    s = math.sin(seed * 127.1 + 311.7) * 43758.5453123
    return s - math.floor(s)


def build_cards() -> list[tuple[float, float]]:
    """Return list of (spawn_sec, center_x) matching Act1_01_NotiStorm.tsx."""
    cols, rows = 6, 6
    order: list[tuple[int, int]] = [(c, r) for r in range(rows) for c in range(cols)]

    def sort_key(cr: tuple[int, int]) -> float:
        c, r = cr
        return math.hypot(c - 2.5, r - 2.5) + (js_rand(c * 7 + r * 13) - 0.5) * 1.8

    order.sort(key=sort_key)

    cards: list[tuple[float, float]] = []
    t = 1.0
    for i, (c, r) in enumerate(order):
        progress = i / (len(order) - 1)
        cell_w = 1920.0 / cols
        w = 440 + math.floor(js_rand(i * 3.1 + 1) * 140 + 0.5)
        cx = (c + 0.5) * cell_w + (js_rand(i * 5.7 + 2) - 0.5) * 90.0
        cards.append((t, cx))
        dt = 0.175 * math.pow(1.0 - progress, 1.55) + 0.022
        t += dt

    # Exact SEALER_CARDS from Act1_01_NotiStorm.tsx
    sealers = [
        (-40, 540, 3.08),
        (460, 560, 3.14),
        (960, 560, 3.20),
        (1450, 540, 3.25),
        (-30, 560, 3.30),
        (440, 580, 3.34),
        (980, 560, 3.38),
        (1430, 540, 3.42),
        (-40, 560, 3.46),
        (-35, 560, 3.50),
        (-35, 540, 3.54),
        (480, 580, 3.58),
        (960, 560, 3.61),
        (1430, 540, 3.64),
        (410, 560, 3.67),
        (990, 560, 3.70),
        (640, 620, 3.73),
        (260, 560, 3.76),
        (1120, 560, 3.79),
    ]
    for x, w, spawn_sec in sealers:
        cards.append((spawn_sec, x + w * 0.5))

    cards.sort(key=lambda item: item[0])
    return cards


def pan_gains(pan: float) -> tuple[float, float]:
    """Equal-power stereo panning for pan in [-1, 1]."""
    angle = (clamp(pan, -1.0, 1.0) + 1.0) * (math.pi * 0.25)
    return math.cos(angle), math.sin(angle)


def add_sample(buf_l: list[float], buf_r: list[float], idx: int, mono: float, gl: float, gr: float) -> None:
    if 0 <= idx < NUM_SAMPLES:
        buf_l[idx] += mono * gl
        buf_r[idx] += mono * gr


def synth_ting(
    buf_l: list[float],
    buf_r: list[float],
    start_sec: float,
    pan: float,
    amp: float,
    f1: float,
    f2: float,
    decay_sec: float = 0.26,
    add_ping: bool = True,
) -> None:
    """Clean glass notification 'ting' chime."""
    start_idx = int(round(start_sec * SAMPLE_RATE))
    length = int(round((decay_sec * 1.9) * SAMPLE_RATE))
    gl, gr = pan_gains(pan)
    attack_sec = 0.003
    f3 = f1 * 3.0

    for n in range(length):
        idx = start_idx + n
        if idx >= NUM_SAMPLES:
            break
        tt = n / SAMPLE_RATE
        env_att = tt / attack_sec if tt < attack_sec else 1.0
        env1 = env_att * math.exp(-tt / decay_sec)
        env2 = env_att * math.exp(-tt / (decay_sec * 0.65))
        s = (
            0.62 * math.sin(TWO_PI * f1 * tt) * env1
            + 0.30 * math.sin(TWO_PI * f2 * tt) * env2
        )
        if add_ping:
            env3 = env_att * math.exp(-tt / 0.032)
            s += 0.14 * math.sin(TWO_PI * f3 * tt) * env3
        add_sample(buf_l, buf_r, idx, s * amp, gl, gr)


def synth_double_pop(
    buf_l: list[float],
    buf_r: list[float],
    start_sec: float,
    pan: float,
    amp: float,
    f_low: float,
    f_high: float,
) -> None:
    """Messaging double-pop / two-note notification chime."""
    synth_ting(buf_l, buf_r, start_sec, pan, amp * 0.85, f_low, f_low * 1.5, decay_sec=0.11, add_ping=False)
    synth_ting(buf_l, buf_r, start_sec + 0.055, pan, amp, f_high, f_high * 1.25, decay_sec=0.18, add_ping=True)


def synth_vibrate(
    buf_l: list[float],
    buf_r: list[float],
    start_sec: float,
    pan: float,
    amp: float,
    duration_sec: float = 0.115,
) -> None:
    """Short phone haptic/table vibration buzz."""
    start_idx = int(round(start_sec * SAMPLE_RATE))
    length = int(round(duration_sec * SAMPLE_RATE))
    gl, gr = pan_gains(pan)

    for n in range(length):
        idx = start_idx + n
        if idx >= NUM_SAMPLES:
            break
        tt = n / SAMPLE_RATE
        # Smooth rounded box envelope
        if tt < 0.008:
            env = tt / 0.008
        elif tt > duration_sec - 0.018:
            env = (duration_sec - tt) / 0.018
        else:
            env = 1.0
        # Slight amplitude modulation like a real ERM motor
        mod = 0.78 + 0.22 * math.sin(TWO_PI * 38.0 * tt)
        buzz = (
            0.68 * math.sin(TWO_PI * 155.0 * tt)
            + 0.26 * math.sin(TWO_PI * 310.0 * tt)
            + 0.08 * math.sin(TWO_PI * 465.0 * tt)
        )
        add_sample(buf_l, buf_r, idx, buzz * env * mod * amp, gl, gr)


def add_overload_riser(buf_l: list[float], buf_r: list[float]) -> None:
    """Subtle low-end tension swell & subtle shimmer rising from 2.8s to 4.2s."""
    start_idx = int(round(2.75 * SAMPLE_RATE))
    for idx in range(start_idx, NUM_SAMPLES):
        tt = idx / SAMPLE_RATE
        prog = clamp((tt - 2.75) / (DURATION_SEC - 2.75), 0.0, 1.0)
        swell = prog * prog * 0.24
        freq_low = 55.0 + 48.0 * prog
        freq_mid = 110.0 + 190.0 * (prog * prog)
        # Subtle pulse mirroring the final 0.5s red/blue overload glow
        pulse = 0.85 + 0.15 * math.sin(TWO_PI * (4.0 + 10.0 * prog) * tt)
        val = (
            0.72 * math.sin(TWO_PI * freq_low * tt)
            + 0.28 * math.sin(TWO_PI * freq_mid * tt)
        ) * swell * pulse
        buf_l[idx] += val
        buf_r[idx] += val


def main() -> None:
    buf_l = [0.0] * NUM_SAMPLES
    buf_r = [0.0] * NUM_SAMPLES

    # 1. Hero single crisp glass "ting" at t = 0.08s (center)
    synth_ting(
        buf_l,
        buf_r,
        start_sec=0.08,
        pan=0.0,
        amp=0.62,
        f1=987.77,   # B5
        f2=1318.51,  # E6
        decay_sec=0.34,
        add_ping=True,
    )

    # Musical chime pairs so the pileup sounds bright, realistic, and urgent
    ting_pitches = [
        (1046.50, 1567.98),  # C6 / G6
        (1174.66, 1760.00),  # D6 / A6
        (880.00, 1318.51),   # A5 / E6
        (739.99, 1108.73),   # F#5 / C#6
    ]
    pop_pitches = [
        (587.33, 880.00),    # D5 -> A5
        (659.25, 987.77),    # E5 -> B5
    ]

    # 2. Schedule stereo-panned notification SFX for every card in ALL_STORM_CARDS
    cards = build_cards()
    for i, (spawn_sec, center_x) in enumerate(cards):
        pan = clamp((center_x / 1920.0) * 2.0 - 1.0, -0.75, 0.75)
        progress = i / max(1, len(cards) - 1)
        # Slightly lower per-hit gain during ultra-dense burst so mix stays clean while swelling
        base_amp = 0.34 * (1.0 - 0.32 * progress)
        detune = 1.0 + (js_rand(i * 11.3 + 5) - 0.5) * 0.025  # subtle natural variation

        mode = i % 3
        if mode == 0:
            f1, f2 = ting_pitches[(i // 3) % len(ting_pitches)]
            decay = 0.22 if spawn_sec < 2.8 else 0.16
            synth_ting(buf_l, buf_r, spawn_sec, pan, base_amp, f1 * detune, f2 * detune, decay_sec=decay)
        elif mode == 1:
            fl, fh = pop_pitches[(i // 3) % len(pop_pitches)]
            synth_double_pop(buf_l, buf_r, spawn_sec, pan, base_amp * 0.92, fl * detune, fh * detune)
        else:
            f1, f2 = ting_pitches[(i + 1) % len(ting_pitches)]
            synth_ting(buf_l, buf_r, spawn_sec, pan, base_amp * 0.85, f1 * detune, f2 * detune, decay_sec=0.17)

        # Layer phone vibration buzz on every ~4th card
        if i % 4 == 2:
            vib_amp = 0.26 + 0.10 * progress
            synth_vibrate(buf_l, buf_r, spawn_sec, pan, vib_amp, duration_sec=0.115)

    # 3. Escalating overload tension swell from 2.75s -> 4.20s
    add_overload_riser(buf_l, buf_r)

    # 4. Gentle soft-clipping (tanh) + 15ms tail fade to prevent click
    fade_samples = int(round(0.015 * SAMPLE_RATE))
    drive = 1.25
    norm = 1.0 / math.tanh(drive)
    ceiling = 0.92

    out_path = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "public",
        "audio",
        "act1_01_noti_storm.wav",
    )
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    frames = bytearray(NUM_SAMPLES * 4)
    peak = 0.0
    for idx in range(NUM_SAMPLES):
        tail = 1.0
        rem = NUM_SAMPLES - 1 - idx
        if rem < fade_samples:
            tail = rem / fade_samples

        l = math.tanh(buf_l[idx] * drive) * norm * ceiling * tail
        r = math.tanh(buf_r[idx] * drive) * norm * ceiling * tail

        peak = max(peak, abs(l), abs(r))
        li = int(round(clamp(l, -1.0, 1.0) * 32767.0))
        ri = int(round(clamp(r, -1.0, 1.0) * 32767.0))
        struct.pack_into("<hh", frames, idx * 4, li, ri)

    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(frames)

    print(f"Generated {out_path}")
    print(f"Cards synced: {len(cards)} (first={cards[0][0]:.3f}s, last={cards[-1][0]:.3f}s)")
    print(f"Samples: {NUM_SAMPLES} ({DURATION_SEC:.2f}s @ {SAMPLE_RATE}Hz), peak={peak:.3f}")


if __name__ == "__main__":
    main()

