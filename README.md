<p align="center">
  <strong>English</strong> · <a href="README_zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/assets/logo.png" width="112" height="112" alt="openMeow">
</p>

<h1 align="center">openMeow</h1>

<p align="center">Understand what your cat is actually trying to say—a multimodal cat intent translation system built around each cat’s personal dialect.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Architecture-v1.2-006C60?style=flat-square&amp;labelColor=132C42" alt="Architecture: v1.2">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-CC_BY_4.0-24579E?style=flat-square&amp;labelColor=132C42" alt="License: CC BY 4.0"></a>
  <img src="https://img.shields.io/badge/Cat--Ear_Safe-0_Speakers_%C2%B7_0_Vibration-006C60?style=flat-square&amp;labelColor=132C42" alt="Cat-Ear Safe: 0 Speakers · 0 Vibration">
  <img src="https://img.shields.io/badge/Audio_Backbone-ESP--AVES2_90M-6245A4?style=flat-square&amp;labelColor=132C42" alt="Audio Backbone: ESP-AVES2 90M">
</p>

<p align="center">
  <a href="#01-from-a-meow-to-a-meaningful-message">How It Works</a> ·
  <a href="#02-why-it-actually-learns-instead-of-guessing">Core Mechanisms</a> ·
  <a href="#03-benchmarks-why-we-rejected-two-shortcuts">Benchmarks</a> ·
  <a href="#04-progress-and-roadmap">Roadmap</a>
</p>

Most “cat translator” apps slice a lone meow out of context and pair it with a random cute caption. Anyone who lives with cats knows why that fails: the exact same vocalization can mean completely different things across different cats—or even from the same cat at different times of day. Walking up and meowing once might mean an empty bowl, a closed bedroom door, or a request for play.

**openMeow is a multimodal cat intent translation system built around individual feline differences.** Rather than forcing every cat into a static “universal cat dictionary,” it connects vocalizations, body posture and surrounding context along a single causal timeline—building a **personal dialect library** and **habit profile** for each cat. Every translation comes with a **3-second original audio clip** so you can hear the evidence, see the context, and teach new meanings in a single tap.

![openMeow system architecture whiteboard: from silent capture and bioacoustic understanding to original-audio translations.](docs/assets/en/01-system-architecture.png)

<p align="center"><a href="docs/assets/en/01-system-architecture.svg">Open full-size vector diagram (SVG)</a></p>

- **Zero-disturbance capture** — Nothing worn by the cat carries a speaker or vibration motor. Capture hardware stays completely silent; all playback happens on the human side.
- **A dialect library for every cat** — A 90M-parameter bioacoustic backbone provides shared “hearing,” while each cat builds its own lightweight voiceprint dictionary from just a few examples.
- **Zero-hardware entry to precision wearable** — Phone recordings, off-the-shelf room cameras and the lightweight cat vest all feed one unified data standard.
- **Privacy masked at the edge** — Human figures are blacked out and GPS/EXIF metadata is stripped locally before any frame can leave the capture layer.
- **Predict first, verify later** — Live translations are physically locked out of seeing post-call outcomes; an independent async judge checks what happened 60 seconds later, preventing hindsight cheating.
- **Honest translations, compact memory** — Speaks confidently when evidence aligns, offers choices or admits uncertainty when it doesn’t, and recycles redundant video to cut long-term storage by ~**96%**.

---

## 01 From a Meow to a Meaningful Message

Suppose a cat walks over to its food bowl and meows once. Tracing the architecture diagram above from top to bottom, openMeow turns that sound into a verifiable message in four steps:

1. **Silent capture** — A smartphone, a room camera or a lightweight cat vest captures the call together with 20 seconds of pre-call context and a 60-second post-call observation window.
2. **Time-aligned ingestion** — Regardless of which device recorded the event, privacy-sanitized tracks are aligned on one timeline and sealed into a standard `RawEpisodeEnvelope` (vest-free episodes explicitly mark missing tracks and cap confidence at **0.85**).
3. **Joint acoustic & posture interpretation** — The acoustic engine extracts denoised embeddings and 9-class call traits, searches this cat’s personal dialect prototypes, fuses 13 optional objective posture cues, and issues an immutable first translation **without seeing the 60-second post-call window**.
4. **Original audio delivery & instant teaching** — Your phone timeline or desktop companion receives the translation card paired with a 3-second audio clip. You can confirm or correct it right away while an async judge verifies what the cat actually did next.

To fit real life with cats, capture works smoothly across both **everyday vest-free setups** and **high-precision wearable sensing**:

### Start with zero custom hardware: phones and household cameras share one four-layer privacy pipeline

Cats spend most of their time unvested, and most owners start with a smartphone or a camera already sitting in the living room. openMeow channels browser hold-to-record clips, raw phone videos and household IP cameras through one four-layer pipeline:

- **Plug-and-play camera profiles** — Built-in read-only RTSP profiles cover mainstream household cameras while keeping credentials locked inside the local system keychain.
- **Smart audio health check & ring slicing** — Streams are inspected before resampling; narrowband `8 kHz` telephone-grade audio raises a gentle alert that high-pitched kitten harmonics may be lost. Live video rolls through a 30-second ring buffer in 1-second closed groups of pictures (GOP), ignoring steady AC hum and appliance beeps until a real vocalization arrives.
- **On-device single-frame privacy masking** — Faces and human silhouettes are masked offline automatically—or you simply draw a box around your cat—blacking out everything outside and stripping all EXIF and GPS tags.
- **One clean exit** — Camera brands, local IPs and raw sample rates stop at the capture boundary, so the core translation engine stays completely hardware-agnostic.

### Precision wearable sensing: why design a `< 28 g` cat vest instead of a collar?

In multi-cat rooms, noisy living rooms, or subtle purring moments, far-field microphones alone can miss quiet signals. For high-precision sensing, openMeow pairs a washable fabric vest with a snap-off sensor pod, **Snap-Pod** (target weight **under 28 g**).

Moving the sensor from a collar to **the spinal midline just behind the shoulder blades** solves a basic physical flaw: collars spin freely around a cat’s neck and flip upside down whenever the cat lowers its head to eat, drink or groom, scrambling posture axes and microphone orientation. Anchored along the spine:
- The **outward microphone** keeps a stable acoustic angle on vocalizations;
- The **inward back-facing microphone** isolates fabric friction so the denoiser can subtract rubbing noise while preserving low-frequency purrs;
- The **spinal IMU** captures true posture transitions—crouching, arching, walking or resting;
- Unclipping `Snap-Pod` lets the fabric vest go straight into the wash.

### Hearing layered calls and seeing objective body language

Real cat vocalizations rarely stay in neat single-class boxes—a cat often layers a greeting trill over a purr, shifts a short meow into a long yowl, chatters its teeth at birds outside, or mixes a hiss with a low growl. openMeow scores **9 feline call types** simultaneously (purr, trill, short meow, soft squeak, yowl, chatter, hiss, growl and shriek) while filtering out fake cat sounds played from TVs or phones.

When an episode includes a confirmed masked keyframe, a dedicated vision channel extracts **13 strictly objective physical cues**—visible cat count, lighting, surface and height, nearby landmarks (bowl, window, litter box), action, overall posture, and ear, tail, eyelid, mouth and coat states. The vision model is forbidden from guessing emotions from pictures: a bird outside the window is logged only as a nearby landmark, never hallucinated into “chattering audio.” Unconfirmed or out-of-window frames trigger **0** external vision calls.

### Offline buffering and 24-hour sync: what if the vest uploads hours later?

Two dedicated data buses keep observations and conclusions cleanly separated even across offline gaps: **Bus A** transports wide causal windows (`20s pre-context + call core + 60s outcome`), while **Bus B** delivers translations and owner feedback across mobile, profile and desktop surfaces.

To save battery and eliminate constant radio transmission on the cat’s back, `Snap-Pod` can record silently offline and batch-upload on its charging dock, using undock and redock timestamps to calibrate clock drift automatically. Below is the seven-state `Bus A` late-merge workflow:

![Bus A checks late uploads for up to 24 hours. Valid chunks add a revision, disputed chunks go to review, and the first prediction stays intact.](docs/assets/en/03-late-merge-state-machine.png)

<p align="center"><a href="docs/assets/en/03-late-merge-state-machine.svg">Open full-size vector diagram (SVG)</a></p>

Duplicate uploads deduplicate cleanly, corrupted or uncalibrated blocks quarantine safely, and valid late tracks arriving within 24 hours trigger an independent async review—while preserving the original real-time prediction for transparent comparison.

---

## 02 Why It Actually Learns Instead of Guessing

Turning cat translation from a novelty toy into a system that genuinely understands your cat over months of companionship requires solving three hard problems: **no peeking at outcomes**, **no forgetting old calls when learning new ones**, and **no drowning in terabytes of raw video**. Below are openMeow’s three closed loops:

![openMeow core data loop whiteboard covering the three-role physical time-lock at t_offset, dual-loop learning (per-cat feedback and bi-weekly shared training), and four-tier two-phase tombstone eviction.](docs/assets/en/02-data-loop-and-timelock.png)

<p align="center"><a href="docs/assets/en/02-data-loop-and-timelock.svg">Open full-size vector diagram (SVG)</a></p>

### ① Physical time-lock and four honest ways to answer

If a cat eats 30 seconds after meowing and the system sees “it ate” before logging its prediction, accuracy numbers become meaningless hindsight.

openMeow enforces a hard permission boundary across three isolated roles:

1. **Real-Time Interpreter (Role 1)** — Physically locked to evidence at or before the call ends (`<= t_offset`). Blind to future frames or outcomes, it writes an immutable first prediction.
2. **Async Outcome Judge (Role 2)** — Reviews the subsequent 60 seconds (or your tap feedback) in an isolated session and holds exclusive permission to update the cat’s dialect prototypes. Device playback or poorly synced clips are logged without polluting the dictionary.
3. **Long-Term Memory Curator (Role 3)** — Promotes a recurring pattern into the cat’s habit profile only after verified evidence across **at least 3 independent sessions** (for example, short meows by the bedroom door at 7 a.m.). Owner-written house rules live alongside learned habits without overriding live signals.

Every card you receive pairs its translation with a **3-second original audio clip** across four evidence-graded modes:

| Response mode | When openMeow uses it (food-bowl example) |
| --- | --- |
| `CONFIRMED` | Matches a known prototype for this cat with aligned posture and context—speaks directly in the first person: “I’m hungry.” |
| `CANDIDATES` | Two meanings score closely—presents both “Feed me” and “Follow me” for a one-tap choice. |
| `CONFLICT` | “Purring detected, yet backing away from the bowl.” Reports both observations, pauses dialect updates, and avoids medical claims. |
| `ABSTAIN` | “I haven’t learned this call yet.” Invites you to teach it on the spot and adds it to this cat’s personal vocabulary. |

In each cat’s profile, you can **rename any custom meaning while keeping all its collected audio clips**, or **forget** a custom dialect in one click.

### ②-A Teach a new call in a few taps: shared 90M backbone + personal dialect vectors

Fine-tuning a heavyweight neural network separately for each cat demands heavy compute and easily overwrites last week’s vocabulary after two or three new examples.

openMeow keeps **one resident ~90M-parameter contrastive bioacoustic encoder (`ESP-AVES2`)** as a shared auditory backbone—suppressing friction noise while preserving **20–55 Hz** purr rhythms and turning each call into a **768-dimensional voiceprint vector**. Each cat maintains a lightweight vector prototype library plus a tiny **20 KB** spinal posture network that self-calibrates its orientation layer whenever the vest is put back on. Before any newly taught call goes live, the system replays the cat’s historical anchor clips—**automatically rejecting any update that drops recall on an existing meaning by more than `2.0%`**.

### ②-B Upgrades without amnesia: golden audio anchors and atomic shadow swaps

When the shared auditory backbone improves, vector coordinates shift; storing old vectors alone would break a cat’s vocabulary on every model upgrade.

openMeow automatically pins up to **25 representative 3–5 second clean audio clips per meaning per cat** (**golden anchors**, ~**40 MB** across 16 core intents). Whenever a new encoder is ready, it re-indexes those golden clips into a background **shadow dictionary** and verifies **new-cat generalization, cross-day stability, and zero confusion on known cats** before atomically swapping versions—keeping a 14-day instant-rollback window. Compute jobs prioritize **`Live translation > Per-cat teaching > Periodic shared training`** so background evolution never slows down live replies.

### ③ Keep the memories, shed ~96% of the storage weight

Continuous guardianship shouldn’t mean hoarding hundreds of gigabytes of idle video. Four memory tiers age data gracefully:

| Memory tier | Retention & auto-compaction policy |
| --- | --- |
| `S1` · Raw media | Recycle context video after 7 days, full audio/motion tracks after 14 days, and routine 3s clips after 30 days; **golden audio anchors and owner favorites are kept permanently**. |
| `S2` · Active context | Cleared as soon as a follow-up question resolves or after 48 hours idle. |
| `S3` · Dialect library | Beyond 25 examples per meaning, trim redundant center points while preserving core and boundary calls. |
| `S4` · Habit profile | Smoothly decay one-off habits after 60 quiet days; edit, delete or toggle habit context anytime. |

Two-phase tombstone cleanup records deletions transactionally before unlinking files, cutting steady-state storage by ~**96.8%** compared with keeping a full year of raw recordings while preserving every meaningful vocal memory.

---

## 03 Benchmarks: Why We Rejected Two “Shortcuts”

Two questions come up naturally when designing a cat translator today: **“Why not plug in an off-the-shelf AI denoiser?”** and **“Why not just fine-tune an end-to-end omni-modal LLM to listen to cats?”**

Before locking in the architecture, we tested every modeling assumption on real GPUs with experiments designed to disprove shortcuts:

- **A specialized bioacoustic backbone captures real feline vocal structure—and stays gated where public labels fall short.** Across **2,717** source-isolated public cat and confusable clips (including 327 official held-out test clips), a valid-block probe on frozen `ESP-AVES2` achieved **0.5653** macro-F1, outperforming the strongest 64-feature spectral baseline (**0.3740**) by **+0.1913**. Because public datasets rely on coarse single-label tags, held-out purr precision and recall (**81.4% / 76.1%**) fell short of our live release bar (`>= 95%` precision, `>= 80%` recall)—so fine call-type flags remain gated off until dual-blind real-cat gold labels clear the threshold.
- **Generic bioacoustic neural denoisers erase cat purrs.** Running an open-source bioacoustic neural denoiser at its default mix across **774** real purr recordings wiped out **13.2 dB** in the `20–55 Hz` purr band, stripping clear purr rhythm envelopes from more than two-thirds of the clips unless bypassed with raw low-frequency complex spectra. That finding drove our custom purr-preserving denoiser and dual-half-window rhythm check—keeping real purrs intact while stopping `500 Hz` appliance beeps or white noise from ever being misread as purring.
- **An open-source 9B end-to-end omni-modal model wasn’t actually listening to the cat.** In a `249 × 7` track-permutation audit on forced four-choice questions, feeding **real cat audio** into a 9B omni-modal cat model yielded **55.0%** accuracy—virtually identical to feeding **pure silence** or **white noise**, and far below an **85.5%** text-only frequency guess that never inspects audio or video at all. Without causally aligned home data, end-to-end black-box models memorize prompt patterns rather than feline acoustics—confirming why **a dedicated bioacoustic backbone + personal vector dialects + 13 controlled visual cues** is the right foundation.

---

## 04 Progress and Roadmap

### Capabilities verified to date

- **90M bioacoustic perception & anti-hallucination guardrails** — `ESP-AVES2` extracts voiceprints in ~**100 ms** while preserving `20–55 Hz` purr envelopes at **> 0.97** correlation under fabric friction, with carrier and modulation checks eliminating false purr triggers on beeps and background noise.
- **Three-role time-lock & 13-cue privacy vision** — Live translation, async outcome judging and long-term habit curation run end-to-end with live vision understanding; confirmed masked frames extract 13 objective posture cues after metadata stripping, unmasked frames make zero outbound calls, and speaker playback is excluded from training.
- **Teachable, editable, forgettable individual memory** — One-tap inline teaching, audio-preserving meaning edits, one-click dialect forgetting, `≤ 2.0%` historical-recall protection, and four-tier storage compaction are all operational.
- **Zero-threshold capture & dual-blind dataset co-creation** — Browser hold-to-record, one-swipe cat box-masking on phone videos, read-only RTSP household camera profiles (with `< 16 kHz` narrowband audio alerts and 30-second closed-GOP ring slicing), and blind-listen-first swipe cards exporting zero-leakage gold vocal bundles all run end-to-end.
- **Interactive web experience** — Responsive chat timeline, 3-second original audio playback, and individual cat profiles work end-to-end across mobile and desktop screens.

### Roadmap

- [x] Decoupled multimodal core architecture, personal voiceprint dialect store and four-tier storage compaction
- [x] 90M `ESP-AVES2` auditory backbone, purr-preserving anti-hallucination checks and 9-class multi-label call probe engine
- [x] Three-role physical time-lock, 13-cue privacy-first visual fusion and zero-leakage grouped evaluation framework
- [x] **Zero-threshold capture & multi-brand camera onboarding** — Browser hold-to-record, one-swipe cat box-masking on phone videos, plug-and-play household RTSP camera profiles, and dual-blind swipe cards for gold-standard vocal datasets
- [ ] **Multi-cat blind trials** — Unlock high-precision 9-class call badges and validate cross-cat generalization plus `+60s` behavioral outcome agreement on natural recordings
- [ ] **Lightweight wearable & off-body companion hardware** — Under-28 g spinal **Snap-Pod** vest prototype and a cat-ear-safe desktop voice companion

---

## License & Note

This public repository serves as the continuously updated product architecture, benchmark and roadmap whitepaper for **openMeow**. Text and hand-drawn diagrams are published under [CC BY 4.0](LICENSE).
