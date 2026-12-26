"""Slice 5 paragraph voiceover recordings into 8 clean per-scene .m4a clips.

Uses Remotion's bundled ffmpeg strictly for decode/encode (no -af filters, since
Remotion's compositor ffmpeg is compiled with --disable-filters) and performs
exact sample-level slicing + cosine fade-in/out directly in Python.
"""

import math
import os
import struct
import subprocess
import tempfile
import wave

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(BASE_DIR, "raw")
OUT_DIR = os.path.join(BASE_DIR, "public", "audio", "vo")
FFMPEG = os.path.join(
    BASE_DIR,
    "node_modules",
    "@remotion",
    "compositor-win32-x64-msvc",
    "ffmpeg.exe",
)
FFPROBE = os.path.join(
    BASE_DIR,
    "node_modules",
    "@remotion",
    "compositor-win32-x64-msvc",
    "ffprobe.exe",
)

SAMPLE_RATE = 48000
CHANNELS = 2
SAMPLE_WIDTH = 2  # 16-bit PCM
FADE_IN_SEC = 0.020
FADE_OUT_SEC = 0.040

SLICES = [
    ("vo_scene01.m4a", "rec_paragraph1.m4a", 0.65, 8.95),
    ("vo_scene02.m4a", "rec_paragraph1.m4a", 9.15, 30.70),
    ("vo_scene03.m4a", "rec_paragraph2.m4a", 0.75, 15.80),
    ("vo_scene04.m4a", "rec_paragraph2.m4a", 16.05, 36.45),
    ("vo_scene05.m4a", "rec_paragraph3.m4a", 0.75, 13.70),
    ("vo_scene06.m4a", "rec_paragraph3.m4a", 13.75, 50.25),
    ("vo_scene07.m4a", "rec_paragraph4.m4a", 0.40, 26.20),
    ("vo_scene08.m4a", "rec_paragraph5.m4a", 1.00, 7.65),
]


def apply_fades_pcm16(raw_bytes: bytes, n_frames: int, fade_in_frames: int, fade_out_frames: int) -> bytes:
    """Apply smooth cosine fade-in and fade-out to interleaved 16-bit stereo PCM."""
    buf = bytearray(raw_bytes)
    frame_stride = CHANNELS * SAMPLE_WIDTH

    fi = min(fade_in_frames, n_frames)
    for i in range(fi):
        gain = 0.5 * (1.0 - math.cos(math.pi * (i / fi)))
        base = i * frame_stride
        for ch in range(CHANNELS):
            off = base + ch * 2
            sample = struct.unpack_from("<h", buf, off)[0]
            struct.pack_into("<h", buf, off, int(round(sample * gain)))

    fo = min(fade_out_frames, n_frames)
    start_out = n_frames - fo
    for k in range(fo):
        i = start_out + k
        gain = 0.5 * (1.0 + math.cos(math.pi * (k / fo)))
        base = i * frame_stride
        for ch in range(CHANNELS):
            off = base + ch * 2
            sample = struct.unpack_from("<h", buf, off)[0]
            struct.pack_into("<h", buf, off, int(round(sample * gain)))

    return bytes(buf)


def probe_duration(path: str) -> float:
    res = subprocess.run(
        [
            FFPROBE,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    fade_in_frames = int(round(FADE_IN_SEC * SAMPLE_RATE))
    fade_out_frames = int(round(FADE_OUT_SEC * SAMPLE_RATE))

    with tempfile.TemporaryDirectory() as tmp:
        decoded_cache: dict[str, tuple[int, bytes]] = {}

        for out_name, src_name, start_sec, end_sec in SLICES:
            if src_name not in decoded_cache:
                src_path = os.path.join(RAW_DIR, src_name)
                tmp_wav = os.path.join(tmp, f"{src_name}.wav")
                subprocess.run(
                    [
                        FFMPEG,
                        "-y",
                        "-i",
                        src_path,
                        "-vn",
                        "-ar",
                        str(SAMPLE_RATE),
                        "-ac",
                        str(CHANNELS),
                        "-c:a",
                        "pcm_s16le",
                        tmp_wav,
                    ],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    check=True,
                )
                with wave.open(tmp_wav, "rb") as wf:
                    sr = wf.getframerate()
                    ch = wf.getnchannels()
                    sw = wf.getsampwidth()
                    assert sr == SAMPLE_RATE and ch == CHANNELS and sw == SAMPLE_WIDTH, (
                        f"Unexpected WAV format for {src_name}: sr={sr}, ch={ch}, sw={sw}"
                    )
                    total_frames = wf.getnframes()
                    data = wf.readframes(total_frames)
                decoded_cache[src_name] = (total_frames, data)

            total_frames, data = decoded_cache[src_name]
            start_frame = max(0, int(round(start_sec * SAMPLE_RATE)))
            end_frame = min(total_frames, int(round(end_sec * SAMPLE_RATE)))
            n_frames = end_frame - start_frame
            assert n_frames > 0, f"Empty slice for {out_name}"

            stride = CHANNELS * SAMPLE_WIDTH
            slice_bytes = data[start_frame * stride : end_frame * stride]
            faded_bytes = apply_fades_pcm16(slice_bytes, n_frames, fade_in_frames, fade_out_frames)

            sliced_wav = os.path.join(tmp, f"{out_name}.wav")
            with wave.open(sliced_wav, "wb") as wf_out:
                wf_out.setnchannels(CHANNELS)
                wf_out.setsampwidth(SAMPLE_WIDTH)
                wf_out.setframerate(SAMPLE_RATE)
                wf_out.writeframes(faded_bytes)

            out_m4a = os.path.join(OUT_DIR, out_name)
            subprocess.run(
                [
                    FFMPEG,
                    "-y",
                    "-i",
                    sliced_wav,
                    "-c:a",
                    "aac",
                    "-b:a",
                    "192k",
                    "-f",
                    "mp4",
                    "-movflags",
                    "+faststart",
                    out_m4a,
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True,
            )

            target_dur = end_sec - start_sec
            actual_dur = probe_duration(out_m4a)
            print(f"{out_name}: {src_name} [{start_sec:.2f} -> {end_sec:.2f}] target={target_dur:.2f}s actual={actual_dur:.3f}s")


if __name__ == "__main__":
    main()
