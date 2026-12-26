<p align="center">
  <strong>English</strong> · <a href="README_zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/assets/logo.png" width="112" height="112" alt="openMeow">
</p>

<h1 align="center">openMeow</h1>

<p align="center">Translate what your cat is trying to say—locally at home, from calls, posture and what happens next.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-v1.1_Prototype_Verified-006C60?style=flat-square&amp;labelColor=132C42" alt="Status: v1.1 Prototype Verified">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-CC_BY_4.0-24579E?style=flat-square&amp;labelColor=132C42" alt="License: CC BY 4.0"></a>
  <img src="https://img.shields.io/badge/Cat--Ear_Safe-0_Speakers_%C2%B7_0_Vibration-006C60?style=flat-square&amp;labelColor=132C42" alt="Cat-Ear Safe: 0 Speakers · 0 Vibration">
  <img src="https://img.shields.io/badge/Audio_Backbone-ESP--AVES2_90M-6245A4?style=flat-square&amp;labelColor=132C42" alt="Audio Backbone: ESP-AVES2 90M">
</p>

<p align="center">
  <a href="#01-from-a-meow-to-a-message">How It Works</a> ·
  <a href="#02-data-loop-time-lock-and-eviction">Data Loop</a> ·
  <a href="#03-disprove-first-then-fine-tune">Benchmarks</a> ·
  <a href="#04-module-layering">Modules</a> ·
  <a href="#05-current-progress-and-roadmap">Roadmap</a>
</p>

The same “meow” rarely means the same thing across different cats—or even from the same cat at different moments. Feeding an isolated audio clip into a fixed classifier cannot tell whether a cat is asking for food, play or an open door, nor can it verify whether the guess matched what the cat actually did afterward.

**openMeow is a local-first cat intent translation system that adapts to each individual cat.** Instead of relying on a hardcoded “universal cat dictionary,” it puts vocalizations, body motion and room context on one causal timeline to build a personal call library and habit profile for each cat. Every interpretation includes a **3-second original audio clip** so you can replay the sound, question the guess and correct it on the spot.

![openMeow system architecture whiteboard showing four planes, two orthogonal buses (Bus A and Bus B), and the home dual-node topology (Home Server and Local GPU Node).](docs/assets/en/01-system-architecture.png)

<p align="center"><a href="docs/assets/en/01-system-architecture.svg">Open full-size vector diagram (SVG)</a></p>

> **v1.1 prototype, verified** · The core services and the two-node multimodal loop pass **696** automated tests against a real database in the prototype environment. This public repository publishes the continuously updated architecture notes, benchmark results and hand-drawn Excalidraw diagrams only (no source code or installable packages).

- **Cat-ear safe** — Capture devices only record. Nothing worn by the cat carries a speaker or vibration motor.
- **Four planes, two buses** — Capture hardware and human-facing clients are decoupled by frozen schemas and can evolve independently.
- **One shared 90M audio encoder** — A single resident bioacoustic model extracts embeddings while each cat’s dialect lives in lightweight vector prototypes.
- **Three roles, one physical time-lock** — The initial interpreter is blocked from seeing post-call outcomes; async reviews append linked records without rewriting first verdicts.
- **Four-tier tombstone eviction** — Under the default home workload model, steady-state storage is about **96.8%** smaller than keeping a full year of raw media.
- **Four honest response modes** — When evidence is thin or conflicting, the system lists candidates or abstains so you can teach or forget meanings cleanly.

---

## 01 From a Meow to a Message

Following the architecture whiteboard above from top to bottom, suppose a cat walks over to its food bowl and meows once. openMeow processes that event in four steps:

1. **Silent capture (`Plane A`)** — A room camera, a phone/browser recorder or a lightweight cat vest captures the vocalization (the signal core) together with 20 seconds of pre-call context and a 60-second post-call observation window.
2. **Unified envelope ingestion (`Bus A`)** — Regardless of whether the cat is wearing the vest or which camera brand recorded the stream, approved tracks are clock-aligned and packed into a standard `RawEpisodeEnvelope` (missing tracks stay explicitly `null`, and no-vest episodes cap confidence at **0.85**).
3. **Acoustic perception and causal interpretation (`Plane B` + `Plane C`)** — The local GPU extracts denoised acoustic embeddings and 9-class call scores; the always-on home server searches this cat’s dialect prototypes, fuses 13 optional objective visual slots, and writes an immutable first prediction **without seeing the 60-second post-call window**.
4. **Evidence delivery and feedback (`Bus B` + `Plane D`)** — The chat timeline or an off-body desktop companion receives an `IntentDecisionEvent` paired with a 3-second audio capsule. Owners can confirm or teach inline while an independent judge later verifies the 60-second outcome.

Within that pipeline, `Plane A` supports both **everyday vest-free capture** and **on-body wearable capture**, feeding the exact same perception and late-merge contracts:

### Everyday vest-free capture: room cameras and phones share one four-layer pipeline (in development)

Cats spend most of the day without wearing anything, and most homes start with just a smartphone or an off-the-shelf IP camera. `Plane A` funnels room cameras, raw phone videos and hold-to-record browser clips through a single four-layer capture pipeline (specification frozen, implementation underway):

- **Layer 1 · Declarative camera profiles** — Built-in read-only RTSP profiles cover common household cameras while keeping device credentials inside the local OS keychain.
- **Layer 2 · Source-agnostic normalization and ring slicing** — Incoming streams are probed before resampling; sample rates below `16 kHz` (typical `8 kHz` telephone-grade streams) trigger a narrowband warning because high-pitched harmonics may be lost. Live video is normalized into 1-second closed groups of pictures (GOP) inside a 30-second ring buffer while steady AC hum and electronic beeps are rejected.
- **Layer 3 · Single-frame privacy sanitization** — Faces and human figures are masked offline on-device—or the owner draws a box keeping only the cat—before all EXIF, GPS and text blocks are stripped and an RGB24 pixel hash is computed.
- **Layer 4 · Single Bus A exit** — Approved audio and masked keyframes exit as a standard `RawEpisodeEnvelope`. Camera brands, IP addresses and raw sample rates never enter the envelope, keeping downstream reasoning free of device-specific branches.

### Wearable capture: why mount sensors on a back vest instead of a collar?

In noisy rooms, multi-cat households or quiet purring episodes, far-field room microphones alone can miss subtle signals. For high-precision capture, openMeow specifies a washable cat vest carrying a detachable sensor pod, **Snap-Pod** (target weight **under 28 g**).

Why put the pod along **the spinal midline behind the shoulder blades** rather than on a collar? A collar rotates freely around the neck and flips angle whenever a cat lowers its head to eat or drink, corrupting posture axes and acoustic reference geometry. Anchored along the spine, the outward microphone captures vocalizations consistently, the inward back-facing microphone records fabric friction for noise subtraction, and the inertial measurement unit (IMU) tracks true spinal pitch and posture transitions. Detaching `Snap-Pod` lets the fabric vest go straight into the wash, and all audio playback stays strictly off-body on human devices.

### Perception boundaries: nine multi-label call types and thirteen objective visual slots

A single cat clip often layers multiple vocal components—purring, greeting trills, short meows, thin squeaks, long yowls, bird-watching teeth chatters, hisses, growls and shrieks can overlap. v1.1 scores all **9 feline call types** with a multi-label probe head instead of forcing a single-class label, while flagging speaker playback and non-cat background noise separately.

Vision remains optional and strictly gated for privacy. A keyframe reaches the isolated vision channel only after the owner confirms masking, tool `T1.3` verifies that capture time is no later than `t_offset` (including clock error), all privacy metadata blocks are gone, and the pixel digest matches. Even then, the vision model may only populate **13 objective physical slots** (visible cat count, lighting, target visibility, surface, vertical height, nearby anchor, action, body posture, and ear, tail, eyelid, mouth and fur states)—never subjective intent guesses, and never raw image bytes or URLs inside text LLM prompts. A bird outside the window is recorded only as a nearby visual anchor, never as proof of chattering audio. Unconfirmed, unmasked or out-of-window frames generate **0** external vision requests and fall back cleanly to audio-only interpretation.

### Dual buses and offline sync: what happens when the vest uploads hours later?

The two buses separate raw observations from domain conclusions: **Bus A** carries `RawEpisodeEnvelope` causal windows (`[-20s pre-context, signal core, +60s outcome]`), while **Bus B** delivers `IntentDecisionEvent` verdicts and receives owner corrections via `FeedbackPort` across chat, profile and desktop clients.

To save battery, the vest can buffer recordings offline and upload them on the charging dock, using undock and redock anchors to fit real-time clock (RTC) offset and thermal drift. Below is the seven-state `Bus A` late-merge state machine (the initial grace timer starts at call end; the 24-hour late-upload deadline starts at the end of the `+60s` observation window):

![Bus A checks late uploads for up to 24 hours. Valid chunks add a revision, disputed chunks go to review, and the first prediction stays intact.](docs/assets/en/03-late-merge-state-machine.png)

<p align="center"><a href="docs/assets/en/03-late-merge-state-machine.svg">Open full-size vector diagram (SVG)</a></p>

Duplicate chunks with matching digests are idempotent, while uncalibrated clocks or hash mismatches are quarantined. Valid late blocks arriving within 24 hours append a new revision and wake the async judge for an independent review—leaving the original real-time prediction untouched.

---

## 02 Data Loop, Time-Lock and Eviction

Turning daily meows into trustworthy long-term memory requires solving three engineering traps at once: **peeking at future outcomes during prediction**, **forgetting old dialects when learning a new call**, and **filling up local disks with 24/7 recordings**. The whiteboard below maps all three closed loops:

![openMeow core data loop whiteboard covering the three-role physical time-lock at t_offset, dual-loop learning (per-cat feedback and bi-weekly shared training), and four-tier two-phase tombstone eviction.](docs/assets/en/02-data-loop-and-timelock.png)

<p align="center"><a href="docs/assets/en/02-data-loop-and-timelock.svg">Open full-size vector diagram (SVG)</a></p>

### ① Three-role physical time-lock and four honest response modes

Suppose a cat eats from its bowl 30 seconds after meowing. If the same agent could see “it ate 30 seconds later” before writing the prediction, there would be no way to separate genuine vocal understanding from hindsight leakage.

openMeow therefore splits reasoning and verification across three isolated sessions enforced by PostgreSQL role-based access control (RBAC) and tool whitelists (identical constraints apply whether agents run in a declarative runtime or native tool-calling mode):

1. **Role 1 · Real-Time Interpreter** — Restricted by a database security-barrier view to evidence at or before call end (`<= t_offset`), able only to record an immutable first prediction via `decide()`.
2. **Role 2 · Async Outcome Judge** — Inspects the `+60s` outcome window or owner feedback in a separate session and holds exclusive write access to per-cat dialect prototypes (`S3`). If late evidence shifts the conclusion, it emits a linked revision without mutating the first verdict; weak clock alignment or device-playback noise logs a review without touching `S3`.
3. **Role 3 · Long-Term Curator** — Requires verified evidence across at least **3 independent sessions** before promoting a learned habit into `S4`. Owner-written house rules are stored separately so they cannot override live evidence, and this role alone executes eviction and dialect-forget requests.

Every interpretation card pairs its message with a **3-second original audio capsule** and stays bounded to four evidence-graded modes:

| Mode | What the evidence supports (food-bowl example) |
| --- | --- |
| `CONFIRMED` | “I’m hungry.” The call falls inside a known prototype for this cat, and posture and context agree. |
| `CANDIDATES` | “Feed me” and “Follow me” score closely; both are shown so the owner can tap one. |
| `CONFLICT` | “Purring detected, yet the cat is backing away from the bowl.” State both facts, pause dialect updates and avoid medical claims. |
| `ABSTAIN` | “Not sure what this call means yet.” The owner can teach it inline; confirmed device playback is excluded from training. |

From a cat’s profile page, owners can **relabel a dialect meaning while keeping its collected audio examples**, or trigger a one-click forget on any custom dialect (removing its prototypes, updating linked habits and queuing its audio for tombstone cleanup; local deletion cannot unwind prior offline training of the shared backbone).

### ②-A Fast per-cat teaching: one shared 90M encoder + per-cat vector libraries

Maintaining and hot-swapping separate low-rank adaptation (LoRA) weights per cat complicates GPU scheduling and risks catastrophic forgetting from just two or three owner examples. Instead, the GPU hosts **one resident ~90M-parameter contrastive bioacoustic encoder (`ESP-AVES2`)**: the denoiser suppresses fabric friction while preserving **20–55 Hz** purr envelopes, mapping each clip to a **768-dimensional unit vector**.

When you confirm that a call meant “Take me to my bowl,” PostgreSQL 17 (`pgvector`) adds that embedding to the cat’s `S3` library and updates the intent’s **centroid** and **radius**. The only per-cat neural network is a **20 KB** 1D convolutional network (1D-CNN) for spinal motion, which uses weight space programming (WSP) to recalibrate just its first-layer rotation matrix when the vest is put back on. Every prototype or motion update replays historical anchors first—**if recall on any existing intent drops by more than `2.0%`, the update is rejected automatically**.

### ②-B Bi-weekly shared upgrades: S1 golden anchors and atomic shadow re-indexing

Upgrading the shared audio encoder shifts where the same audio lands in vector space; storing old vectors alone would invalidate every cat’s learned dialect library on upgrade.

To prevent that, raw storage `S1` pins up to **25 clean 3–5 second clips per intent per cat** (golden anchors spanning core calls, boundary cases and owner-taught clips—roughly **40 MB per cat** across 16 standard intents). Before activating a newly trained encoder, a background job re-embeds all golden anchors into a parallel **shadow index** and checks three gates: **held-out cat generalization, future-day stability, and zero confusion across existing intents on known cats**. Only when all three pass does a single database transaction (`flip()`) swap the active version while keeping the previous index for **14 days** for rollback. On the GPU node, jobs run in three-tier FIFO order—**`Real-time inference > Per-cat teaching > Bi-weekly shared training`**—yielding cleanly at batch boundaries.

### ③ Four-tier two-phase tombstone eviction (~96.8% steady-state savings)

| Tier | Default retention & compaction policy |
| --- | --- |
| `S1` · Raw media | Keep video 7 days, full audio/IMU 14 days and regular capsules 30 days; golden-anchor clips are permanently protected. |
| `S2` · Temp vectors | Cleared once a follow-up question resolves or expires after 48 hours idle. |
| `S3` · Prototypes | Above 25 examples per intent, prune interior points near the centroid first; purge retired versions after the 14-day rollback window. |
| `S4` · Habit profile | Decay auto-learned habits after 60 days without recurrence; owners can edit, delete or disable habit injection anytime. |

**Write the tombstone first, unlink second.** Expired tracks still pass four safety guards (episode sealed, consumed by training or highly redundant, not a pinned anchor/favorite/watched clip, and not referenced by an active job). Phase 1 atomically records a tombstone row and nulls the track URI in PostgreSQL; Phase 2 unlinks the file idempotently so crashes never leave dangling pointers.

**Where does 96.8% come from?** At 40 episodes per cat per day (80-second causal window, 26.192 MB each), keeping everything for a year would consume **382.4 GB**. Rolling eviction holds roughly 12.37 GB of active media plus 0.04 GB of golden anchors, stabilizing near **12.41 GB per cat** (`1 − 12.41 ÷ 382.4 ≈ 96.8%`; actual footprint varies with activity, favorites and custom dialects).

---

## 03 Disprove First, Then Fine-Tune

Why combine a frozen bioacoustic encoder, per-cat vector prototypes and 13 isolated visual slots rather than dropping in an off-the-shelf neural denoiser or fine-tuning an end-to-end omni-modal model? Every v1.1 modeling choice started with a local GPU experiment designed to falsify it:

- **The frozen `ESP-AVES2` backbone learns genuine feline structure, though weak public labels aren’t sharp enough to turn on fine call-type flags live.** Across 2,717 source-isolated public cat and confusable clips (327 clips in the official held-out test split), a linear probe over valid time blocks of frozen `ESP-AVES2` reached **0.5653** macro-F1 versus **0.3740** for the strongest 64-feature spectral shortcut (**+0.1913**, 10,000-resample cluster-bootstrap 95% CI `[+0.1261, +0.2560]`). Because public sets carry noisy single-label annotations, held-out purr precision and recall reached **81.4% / 76.1%**—below our live release gate (`>= 95%` precision, `>= 80%` recall). The 9-class probe head therefore stays off by default online until dual-blind home labels clear that bar.
- **A general bioacoustic neural denoiser wipes out cat purrs.** At its default `0.1` dry/wet mix, an open-source bioacoustic denoiser attenuated real cat purrs in `20–55 Hz` by **13.2 dB**, leaving only 251 of 774 purr clips above `0.90` envelope correlation. Restoring `774 / 774` required bypassing low-frequency complex spectra, and overall detection precision still trailed our existing purr-preserving Wiener filter—so the Wiener pipeline stays in production.
- **An open-source 9B end-to-end omni-modal model failed per-track permutation checks.** Across `249 × 7` track-permutation forward passes on forced four-choice items, feeding real cat audio yielded **55.0%** accuracy—statistically indistinguishable from silence or white noise, and well below an **85.5%** text-only answer-frequency prior that never inspects the media. Fine-tuning an end-to-end multimodal LLM before collecting synchronized dual-blind home gold data would mainly overfit prompt shortcuts.

---

## 04 Module Layering

An always-on **Home Server** (ingestion, PostgreSQL 17, media lifecycle and web UI) pairs with a **Local GPU Node** (priority queue inference, replay checks and shared training) across eight orthogonal Python packages:

| Package | Single responsibility |
| --- | --- |
| `contracts` | Frozen `Bus A`, `Bus B`, feedback and eviction schemas with zero external storage IO. |
| `ingest` | File/stream normalization, clock fitting, 7-state late merging and vest-free room envelope packing. |
| `storage` | External-volume `S1` append-only blobs, PG17 3-role RBAC, `pgvector` prototypes, `S4` profiles and two-phase tombstone cleanup. |
| `queue_worker` | Three-tier GPU scheduling (`Real-time > Per-cat teach > Bi-weekly train`), acoustic embedding/probe extraction and replay gates. |
| `tools` | Eleven domain tools spanning L1 perception, L2 retrieval, L3 guarded writes and L4 shadow evolution. |
| `agents` | Dual runtime adapters (declarative and native tool-calling), strict three-role isolation and four-mode expression guardrails. |
| `api_web` | Single-page chat timeline, 3-second capsule playback, capture/masking workbench, inline teaching and cat profile APIs. |
| `eval` | Zero-leak connected-component grouping across homes, cats, sessions and source clips with 10,000-resample cluster bootstrap CIs. |

---

## 05 Current Progress and Roadmap

### Verified in the v1.1 prototype

- **Shared audio backbone & purr-hallucination fix** — `ESP-AVES2` (~90M parameters) runs resident on the local GPU at ~**100 ms** per embedding after warm-up, preserving **20–55 Hz** purr envelopes at **> 0.97** correlation under synthetic fabric friction. Carrier plus dual-half-window modulation checks eliminate false “purring” hallucinations on `500 Hz` pure tones and white noise; the versioned 9-class probe runtime is wired and gated off by default.
- **Two-node three-role loop with 13-slot isolated vision** — The home node and local GPU node run all three isolated roles online with a live vision model connected. Owner-confirmed masked frames are EXIF-stripped and routed through a dedicated vision channel returning 13 objective slots; unconfirmed frames trigger **0** external vision calls; speaker playback and non-cat noise are blocked from both `S3` prototypes and shared training (automated CI uses a deterministic vision stand-in while live vision latency and token cost await larger-sample logging).
- **Editable, forgettable per-cat memory** — Inline teaching, sample-preserving relabeling and one-click dialect forgetting are live, guarded by the **≤ 2.0%** historical-recall replay gate and four-tier tombstone eviction.
- **End-to-end web console & real-DB test suite** — Upload-to-chat interpretation cards, 3-second audio playback and profile editing pass **659** service tests plus **37** deployment runtime tests (**696** total, **0** skipped) against real PostgreSQL 17.11 across mobile and desktop viewports.

### Roadmap

- [x] Four-plane dual-bus `v1.1` architecture, `pgvector` dialect store and four-tier two-phase tombstone eviction
- [x] Resident 90M `ESP-AVES2` audio backbone, purr modulation anti-hallucination gate and 9-class valid-block probe runtime
- [x] Live two-node three-role loop with 13-slot isolated visual fusion and zero-leak cluster evaluator
- [ ] **Zero-threshold home capture & multi-brand RTSP masking (in development)** — Hold-to-record browser audio, raw phone video upload, offline human masking + cat box-crop, dual-blind swipe cards for gold bundles and declarative household RTSP camera profiles
- [ ] **Multi-cat blind evaluation in real homes** — Validate 9-class call gates, cross-cat generalization and `+60s` behavioral outcome agreement on natural home recordings
- [ ] **Wearable & off-body hardware prototypes** — Under-28 g spinal **Snap-Pod** vest mechanics/firmware and an off-body desktop voice companion

---

## License

The text and hand-drawn architecture diagrams in this repository are licensed under [CC BY 4.0](LICENSE).
