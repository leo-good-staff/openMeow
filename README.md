<p align="center">
  <strong>English</strong> · <a href="README_zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/assets/logo.png" width="76" height="76" alt="openMeow">
</p>

<h1 align="center">openMeow — Multimodal Cat Intent Translation</h1>

<p align="center">openMeow is a multimodal cat intent translation system tailored to each individual cat.</p>

<p align="center">
  <a href="https://leo-good-staff.github.io/openMeow/"><img src="https://img.shields.io/badge/%F0%9F%8E%A7-Live_Blind--Listening_Walkthrough-00796B?style=for-the-badge&amp;labelColor=163F3B" alt="🎧 Live Blind-Listening Walkthrough"></a>
</p>

Your cat walks up to the bowl, gives a short meow and looks back at you. It sounds just like the call you hear when a toy lands at your feet in the evening.

<details>
<summary><strong>Food or company? Make your guess, then expand to see how we check the next 60 seconds without peeking →</strong></summary>

**Example · At the end of the call**, the cat is crouched by the bowl. The last stable food weight was 42.0 g. Based on the cat’s familiar call and posture, we record “wants food” before seeing any later footage or readings.

**60 seconds later**, the scale settles at 38.4 g with no refill. The 3.6 g drop supports eating. It still leaves room for other reasons the cat called you over. The original prediction stays on record.

</details>

<p align="center"><a href="https://leo-good-staff.github.io/openMeow/"><strong>🎧 Live Blind-Listening Walkthrough · Hear three seconds and make your guess →</strong></a></p>

![A cat wearing the micro-saddle and Snap-Pod beside the room camera, magnetic dock, spare collar and bowl scale](docs/assets/04-home-and-wearable-ecosystem.jpg)

*Design illustration. The cat wears only the micro-saddle and pod. The room camera, dock and bowl scale stay nearby.*

openMeow lines up sound, posture and surroundings with **your cat’s own dialect and habits**. Each translation comes with **three seconds of original audio** you can replay, confirm or correct. When the clues are thin, you’ll see alternatives or a simple “I’m not sure.”

<p align="center">
  <img src="https://img.shields.io/badge/Architecture-v1.3-006C60?style=flat-square&amp;labelColor=132C42" alt="Architecture: v1.3">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-CC_BY_4.0-24579E?style=flat-square&amp;labelColor=132C42" alt="License: CC BY 4.0"></a>
  <img src="https://img.shields.io/badge/Cat--Ear_Safe-0_Speakers_%C2%B7_0_Vibration-006C60?style=flat-square&amp;labelColor=132C42" alt="Cat-Ear Safe: 0 Speakers · 0 Vibration">
</p>

<p align="center">
  <a href="#01-how-to-check-a-cat-translators-prediction">How It Works</a> ·
  <a href="#02-why-it-actually-learns-instead-of-guessing">Core Mechanisms</a> ·
  <a href="#03-benchmarks-why-we-rejected-two-shortcuts">Benchmarks</a> ·
  <a href="#04-progress-and-roadmap">Roadmap</a>
</p>

---

## 01 How to Check a Cat Translator’s Prediction

Start with a phone or a camera you already own. A wearable adds close-up sound, and a scale tracks changes in the bowl. Whatever the setup, the end of the call divides the timeline in two.

1. **Silent capture** — A phone or room camera records the call. Continuous capture keeps 20 seconds of context before the call and a separate 60-second window afterward. A worn Snap-Pod stores close-up sound offline.
2. **Time-aligned ingestion** — Audio, masked frames and available posture tracks are aligned as they arrive. Missing tracks are flagged. Without a wearable, confidence is capped at **0.85**.
3. **Joint acoustic and posture interpretation** — The interpreter compares nine call types against your cat’s dialect, using up to 13 observable visual cues and the last stable bowl weight before the call. It cannot see whether your cat ate afterward.
4. **Original audio and instant feedback** — Your phone or desktop companion might show “I’m hungry” with a three-second recording. Confirm or correct it right away. A separate judge checks the footage and weight change over the next 60 seconds.

![The openMeow system, from silent capture and acoustic analysis to a translation with the original audio](docs/assets/en/01-system-architecture.png)

<p align="center"><a href="docs/assets/en/01-system-architecture.svg">Open the full-size system diagram (SVG)</a></p>

### Start with zero custom hardware: phones and household cameras share one four-layer privacy pipeline

Hold the record button in a browser, choose a video on your phone or connect your existing camera. All three routes follow the same four steps.

1. **Connect the source.** Read-only Real Time Streaming Protocol (RTSP) profiles connect household cameras. Camera credentials stay in the local keychain.
2. **Select the event.** A phone or device in the home checks the source audio before extracting a 16 kHz event track. An 8 kHz stream triggers a warning about lost high frequencies. For live video, a rolling buffer holds 30 seconds in one-second groups and saves a clip when it detects a call.
3. **Mask people locally.** The device blacks out faces and silhouettes, or you can draw a box around your cat to mask everything else. It removes image metadata, including EXIF and GPS tags. Unconfirmed frames stay on the device.
4. **Upload only the masked event.** The clip travels over an encrypted HTTPS connection to your paired home workspace. The full-day recording never leaves home.

### All-season zero-sensation wearables: one 12.4 g silent pebble across an air-ribbon micro-saddle and a breakaway collar

![Two ways to wear the same Snap-Pod, behind the shoulders on the left and under the chin on the right](docs/assets/05-all-season-dual-carriers.jpg)

*Left, the 17.5 g micro-saddle keeps the pod aligned with the spine. Right, the 15.8 g collar brings the microphones close to the throat. Both weights include the pod.*

Broad fabric panels trap heat in summer and flatten the undercoat in winter. Some cats already wear a collar. Others are more comfortable with narrow straps across the back. All the electronics fit inside **Snap-Pod**, a pebble-shaped recorder. Both fabric carriers are free of circuitry and washable at **40 °C** with the pod removed. Switching takes about a second. The pod reads the magnetic polarity of the mount to identify the carrier.

The pod is designed to measure **34 × 24 × 10.4 mm** and weigh **12.4 g**. For a 3 kg adult cat, that comes to about 0.41% of body weight, under 0.45%. The battery target is **about eight days** per charge. There is **no radio, speaker, vibration or visible flashing light** on the cat. The weights, fitting times and release forces below are design targets.

- **Air-ribbon micro-saddle (5.1 g, 17.5 g with the pod).** Slim 8 mm cooling stretch bands leave **96% of the coat on the back exposed to air** year-round. Magnetic buckles on both sides let you fit it in about five seconds without pulling it over the head. They are designed to release at 1.5–2.5 kgf (kilograms-force) if snagged. The pod sits on the spinal midline just behind the shoulder blades. One microphone faces outward to catch calls, the other helps remove rubbing noise while preserving purrs, and a three-axis motion sensor tracks changes in posture.
- **Under-chin breakaway collar (3.4 g, 15.8 g with the pod).** A soft 10 mm band releases at a target of 1.5–2.2 kgf. For cats used to collars, the goal is **0 extra days of adjustment**. Close placement under the chin improves the signal-to-noise ratio for quiet calls and **20–55 Hz** purrs. Detecting the collar disables the spinal posture channel so a rotating collar cannot be mistaken for a turn of the body.

### Hardware, firmware and cloud software design

![Modular hardware layout showing the pod’s microphone grille and five gold contacts inside the magnetic ring, both carriers, walnut dock, camera and bowl scale](docs/assets/06-hardware-modular-design.jpg)

![Hardware, firmware and cloud software sketch showing carrier detection, dock sync, local masking, home workspace pairing and translation](docs/assets/en/07-hardware-firmware-cloud-sketch.png)

<p align="center"><a href="docs/assets/en/07-hardware-firmware-cloud-sketch.svg">Open the full-size hardware, firmware and cloud software sketch (SVG)</a></p>

**① Modular wearable and tabletop hardware.** The silent pod fits either washable carrier. The room camera records the scene and the bowl scale weighs the food. Two Hall sensors on the **5-Pin magnetic charging dock** check that the pod is seated before charging and transfer start together. The dock cuts power if contact becomes unstable or the pod is lifted.

**② Two-layer firmware and privacy at the edge.** The pod separates chip drivers from a core written in pure C that manages device state. It processes **20 ms** frames and writes updates to a second slot so the previous model survives a power loss. The dock relays encrypted audio and models without unpacking them, resuming interrupted transfers in **64 KiB** chunks. Clock alignment uses four timestamps from exchanges with a public-network round-trip time (RTT) of **100 ms or less**, with temperature compensation for oscillator drift. The camera masks people locally. The scale filters out bumps, waits for **5 seconds** of stable readings and subtracts the bowl weight.

**③ Outbound HTTPS and home workspace pairing.** The service can run on a public cloud server. The dock, scale and camera initiate every HTTPS connection, so the router needs **no port forwarding**. Generate a **single-use claim code valid for 10 minutes** on the web for each device to join the same home workspace. The first time a new pod docks, a prompt asks which cat wears it. Model updates return over device-initiated connections. Adapters handle hardware and carrier differences so the translation engine sees consistent audio, posture and context.

### Hearing layered calls and seeing objective body language

Real cat vocalizations rarely stay in neat single-class boxes—a cat often layers a greeting trill over a purr, shifts a short meow into a long yowl, chatters its teeth at birds outside, or mixes a hiss with a low growl. openMeow scores **9 feline call types** simultaneously (purr, trill, short meow, soft squeak, yowl, chatter, hiss, growl and shriek) while filtering out fake cat sounds played from TVs or phones.

When an episode includes a confirmed masked keyframe, a dedicated vision channel extracts **13 strictly objective physical cues**—visible cat count, lighting, surface and height, nearby landmarks (bowl, window, litter box), action, overall posture, and ear, tail, eyelid, mouth and coat states. The vision model is forbidden from guessing emotions from pictures: a bird outside the window is logged only as a nearby landmark, never hallucinated into “chattering audio.” Unconfirmed or out-of-window frames trigger **0** external vision calls.

### Offline buffering and automatic sync when the pod docks hours later

While the cat wears Snap-Pod, the close-up audio and any posture data stay on the pod. Your phone or camera can send the meow by the bowl right away. When the pod returns to its dock, the system uses the undocking and docking times to correct clock drift and match the close-up recording to the same call.

**Bus A** brings together the 20 seconds before the call, the call itself and the following 60 seconds. **Bus B** carries translations and owner feedback. The diagram shows the seven states an observation can pass through as tracks arrive.

![Bus A checks late uploads for up to 24 hours. Valid chunks add a revision, disputed chunks go to review, and the first prediction stays intact.](docs/assets/en/03-late-merge-state-machine.png)

<p align="center"><a href="docs/assets/en/03-late-merge-state-machine.svg">Open full-size vector diagram (SVG)</a></p>

The system ignores duplicates and sets aside damaged or poorly timed recordings. Valid tracks received within 24 hours of the observation window closing create a new revision for independent review. You can compare it with the first translation, which stays intact.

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
| `ABSTAIN` | “I’m not sure about that sound.” A new call from a known cat can be taught. Possible speaker playback or an unknown source stays out of the cat’s dictionary. |

In each cat’s profile, you can **rename any custom meaning while keeping all its collected audio clips**, or **forget** a custom dialect in one click.

### ②-A Teach a new call in a few taps: shared 90M backbone + personal dialect vectors

Fine-tuning a heavyweight neural network separately for each cat demands heavy compute and easily overwrites last week’s vocabulary after two or three new examples.

openMeow keeps **one resident ~90M-parameter contrastive bioacoustic encoder (`ESP-AVES2`)** as a shared auditory backbone—suppressing friction noise while preserving **20–55 Hz** purr rhythms and turning each call into a **768-dimensional voiceprint vector**. Each cat has its own library of voiceprints. A **20 KB** spinal posture model recalibrates its orientation each time the micro-saddle goes back on. The collar disables that channel. Before any newly taught call goes live, the system replays the cat’s historical anchor clips—**automatically rejecting any update that drops recall on an existing meaning by more than `2.0%`**.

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

<p align="center">
  <img src="https://img.shields.io/badge/Audio_Backbone-ESP--AVES2_90M-6245A4?style=flat-square&amp;labelColor=132C42" alt="Audio Backbone: ESP-AVES2 90M">
</p>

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
- [x] **All-season dual-carrier and cloud architecture defined** — Industrial design for the 12.4 g Snap-Pod, 17.5 g air-ribbon micro-saddle and 15.8 g breakaway collar (both totals include the pod), two-layer firmware and outbound HTTPS home workspace pairing
- [ ] **Blind trials in multi-cat homes** — Validate nine call types and generalization across cats using natural calls and the following 60 seconds of behavior
- [ ] **Lightweight engineering prototypes and desktop companion** — Build the Snap-Pod circuit board, measure weight and battery life on the bench, and prototype an off-body desktop voice companion designed for sensitive feline ears

If you live with cats or study them, we’d love to hear about real situations that could throw off the +60 s check or call classification, like cats swapping bowls, pawing food onto the floor or meowing by the bowl for attention. Please share your example on [GitHub Issues](https://github.com/leo-good-staff/openMeow/issues) in text only, without personal details or identifiable photos or videos of your home.

Which calls will be hardest to tell apart in multi-cat blind trials? How much will the Snap-Pod prototype weigh, and how long will a charge last? Use **Star** at the top right to bookmark this whitepaper for the results, or choose **Watch → Custom → Releases** for milestone updates.

---

## License & Note

This public repository serves as the continuously updated product architecture, benchmark and roadmap whitepaper for **openMeow**. The documentation, diagrams and static walkthrough page, including its code, are licensed under [CC BY 4.0](LICENSE). The four third-party recordings are dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). See the [audio credits](https://leo-good-staff.github.io/openMeow/#credits) for each creator and source.
