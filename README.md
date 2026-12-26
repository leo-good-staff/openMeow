<p align="center">
  <strong>English</strong> · <a href="README_zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/assets/logo.png" width="112" height="112" alt="openMeow">
</p>

<h1 align="center">openMeow</h1>

<p align="center">Learn what each cat’s meow might mean from sound, movement and context.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-v1.1_Prototype_Verified-006C60?style=flat-square&amp;labelColor=132C42" alt="Status: v1.1 Prototype Verified">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-CC_BY_4.0-24579E?style=flat-square&amp;labelColor=132C42" alt="License: CC BY 4.0"></a>
  <img src="https://img.shields.io/badge/Cat--Ear_Safe-0_Speakers_%C2%B7_0_Vibration-006C60?style=flat-square&amp;labelColor=132C42" alt="Cat-Ear Safe: 0 Speakers · 0 Vibration">
  <img src="https://img.shields.io/badge/Audio_Backbone-ESP--AVES2_90M-6245A4?style=flat-square&amp;labelColor=132C42" alt="Audio Backbone: ESP-AVES2 90M">
</p>

<p align="center">
  <a href="#01-architecture">Architecture</a> ·
  <a href="#02-data-loop-time-lock-and-eviction">Data Loop</a> ·
  <a href="#module-layering">Modules</a> ·
  <a href="#current-progress-and-roadmap">Roadmap</a>
</p>

**What did that meow mean?** openMeow puts a cat’s voice, movement and surroundings on one timeline. You can replay the sound, question the interpretation and teach the system what that call means for your cat.

![openMeow system architecture whiteboard showing four planes, two orthogonal buses (Bus A and Bus B), and the home dual-node topology (Home Server and Local GPU Node).](docs/assets/en/01-system-architecture.png)

<p align="center"><a href="docs/assets/en/01-system-architecture.svg">Open full-size vector diagram (SVG)</a></p>

> **v1.1 prototype, verified** · The core services and the two-node multimodal loop pass **696** automated tests against a real database in the prototype environment. This public repository publishes the continuously updated architecture notes, benchmark results and hand-drawn Excalidraw diagrams only (no source code or installable packages).

- **Silent vest** — The wearable only records. It has no speaker or vibration motor.
- **Four planes, two buses** — Sensors and client apps can change independently.
- **One shared audio encoder** — A 90-million-parameter model turns calls into vectors. Each cat has its own dialect library.
- **Three roles, one time-lock** — The first prediction can’t use later evidence. Reviews preserve the original.
- **Four storage tiers** — At the assumed workload, steady-state storage is about **96.8%** lower than keeping a full year of recordings.
- **Four ways to respond** — Each interpretation comes with three seconds of original audio. When the system is unsure, you can teach it on the spot.

## 01 Architecture

A cat meows by the food bowl. Is it hungry, or does it want you to follow it? If the system sees the cat eat before it predicts “I’m hungry,” there’s no way to tell how much it learned from the meow. openMeow stores **the initial prediction** and **the later outcome** separately.

### Why mount the sensors on the back?

A collar can rotate when a cat lowers its head to drink. The proposed **Snap-Pod** sits along the spine just behind the shoulder blades. It has a target weight of **under 28 g** and detaches so the vest can be washed.

An outward-facing microphone captures calls. A second microphone against the back picks up fabric noise, and an inertial measurement unit (IMU) tracks posture. Only a human-facing client or a separate desktop companion plays recordings or optional voiceovers.

Without the vest, a room sensor can mask people locally. The upload console also accepts WAV or FLAC recordings with optional snapshots. The system marks missing tracks explicitly and caps confidence at **0.85** when the cat isn’t wearing the vest.

### Without the vest: four capture layers, one pipeline (in development)

Cats spend more time without the vest than with it. The v1.1 design turns room cameras and phones into capture devices through four layers: declarative camera profiles, source-agnostic normalization and slicing, standalone privacy masking for single frames, and one shared upload exit. The specification is frozen and implementation is underway.

- **Camera profiles.** Common home camera brands get read-only RTSP connection profiles. Credentials stay in the local keychain.
- **Normalization and slicing.** The pipeline checks the original audio track first. A sample rate below 16 kHz raises a telephone-quality warning, because thin calls may lose their high frequencies. Video is cut into one-second independently decodable groups of pictures (GOP) and kept in a 30-second ring buffer.
- **Privacy masking.** People are masked locally, or the owner draws a box to keep only the cat. The pipeline then strips every EXIF, GPS and text block and hashes the pixels.
- **One exit.** Approved audio and frames are packed into a standard `RawEpisodeEnvelope`. Device addresses, brands and original sample rates never enter the envelope, so downstream interpretation needs no special cases for any device.

### What travels over the two buses?

**Bus A** packages an episode in a `RawEpisodeEnvelope`. The window starts 20 seconds before the call, includes the call itself and extends 60 seconds beyond it. The vest can buffer recordings offline. On upload, two synchronization points help estimate offset and drift in the real-time clock (RTC). The interpreter can only read evidence available at prediction time.

**Bus B** delivers the first prediction and any revisions as `IntentDecisionEvent` messages. Clients return confirmations or corrections through `FeedbackPort`. Chat, profiles and desktop devices share the same decision. Each client chooses how to display it and where to play audio.

### Nine call types and thirteen visual slots

One clip often holds more than one kind of sound. Purring, trills, short meows, thin squeaks, long yowls, teeth chattering at birds, hisses, growls and shrieks can overlap. v1.1 therefore uses a multi-label probe head to mark these nine call types instead of forcing each clip into a single class. Audio played by a device and non-cat noise are flagged separately. A bird at the window is only a nearby visual anchor. It is not evidence that the cat is chattering.

Vision is optional. A keyframe goes any further only after the owner confirms that it is masked, its capture time is no later than `t_offset` (clock error included), all privacy metadata has been stripped and the pixel hash matches. Tool `T1.3` then runs five checks before a separate vision channel sends the frame out. The vision model can only answer **13 objective slots**: how many cats are visible, the lighting, whether the target cat is visible, its location, its height, nearby anchors, its action, its overall posture, and the state of its ears, tail, eyelids, mouth and fur. Image bytes, paths and URLs never appear in text prompts sent to the language model. For frames that are unconfirmed, unmasked or outside the time-lock, the number of requests sent to an external vision model is exactly **0**, and the system falls back to audio alone.

### What if the vest uploads late?

Bus A assembles tracks using seven states. The initial wait starts when the call ends. The late-upload deadline is measured from the end of the 60-second observation window.

![Bus A checks late uploads for up to 24 hours. Valid chunks add a revision, disputed chunks go to review, and the first prediction stays intact.](docs/assets/en/03-late-merge-state-machine.png)

<p align="center"><a href="docs/assets/en/03-late-merge-state-machine.svg">Open full-size vector diagram (SVG)</a></p>

Uploading the same chunk with the same digest leaves both state and revision unchanged. Chunks from uncalibrated clocks go into quarantine. Multiple uploads can arrive up to and including the 24-hour deadline. After that, the episode is sealed. New evidence triggers an independent review and leaves the original prediction intact.

## 02 Data loop, time-lock and eviction

![openMeow core data loop whiteboard covering the three-role physical time-lock at t_offset, dual-loop learning (per-cat feedback and bi-weekly shared training), and four-tier two-phase tombstone eviction.](docs/assets/en/02-data-loop-and-timelock.png)

<p align="center"><a href="docs/assets/en/02-data-loop-and-timelock.svg">Open full-size vector diagram (SVG)</a></p>

### How three roles enforce the time-lock

The agents can run in a declarative runtime or use native tool calling. Both paths enforce the same database role-based access control (RBAC) and tool permissions.

1. **Real-time interpreter.** A database security-barrier view hides everything after `t_offset`, the instant the call ends. The interpreter can only use `decide()` to record the first prediction. That record is immutable.
2. **Outcome judge.** In a separate session, the judge checks the next 60 seconds or the owner’s feedback. Only the judge can update S3 from verified outcomes. If late evidence changes the conclusion, a revision links back to the original. When clocks are poorly aligned, the judge records the review without updating S3.
3. **Memory curator.** It takes verified observations from at least three independent sessions to add a learned habit to S4. Owner-defined house rules stay separate and can’t override present evidence. The curator also handles eviction and requests to forget a dialect.

### Four ways to answer at the food bowl

Every interpretation includes **three seconds of original audio**. Listen before you decide whether to correct it.

| Response | What the evidence supports |
| --- | --- |
| `CONFIRMED` | “I’m hungry.” The call matches a familiar prototype, and movement and context agree. |
| `CANDIDATES` | “Feed me” and “Follow me” are both plausible. The owner can pick one. |
| `CONFLICT` | “I hear purring, but the cat is backing away from the bowl.” Report both observations and pause learning. The system makes no medical diagnosis. |
| `ABSTAIN` | “I’m not sure yet.” The owner can teach the meaning now. Confirmed playback from another device is excluded from training. |

In a cat’s profile, you can **change a meaning and keep the example** or correct individual memories. Confirming a request to forget a custom dialect removes its prototypes, updates related habits and queues eligible audio for deletion. Deleting local records can’t undo training the shared model has already completed.

### One shared encoder, a vector library for each cat

Swapping low-rank adaptation (LoRA) weights for each cat complicates scheduling on the graphics processing unit (GPU). With only a few teaching examples, fine-tuning can also erode earlier skills. The GPU keeps one copy of **ESP-AVES2**, a contrastively trained audio encoder from avex with about **90 million parameters**. The audio pipeline suppresses fabric noise while preserving purrs at **20–55 Hz**. Each clip becomes a **768-dimensional unit vector**.

Suppose you confirm that the call meant “Take me to my bowl.” That example goes into your cat’s dialect library. PostgreSQL 17 with `pgvector` stores the examples and a prototype for each intent. The **centroid** represents a typical call and the **radius** captures how much calls vary. Next time, openMeow looks up examples from this cat first, then weighs posture and context.

The only neural network specific to each cat is a **20 KB** one-dimensional convolutional network (1D CNN) for spinal motion. When the vest goes back on, weight space programming (WSP) recalibrates just the rotation matrix in the first layer. Before updating either the motion model or the acoustic prototypes, the system replays past examples. If recall for any existing intent drops by more than **2.0%**, it keeps the previous version.

### Try to disprove first, then fine-tune

Every model change in v1.1 starts with an experiment that could prove it wrong. Three results from the offline experiments are below. They use public datasets and ran on a local graphics processing unit (GPU).

- **The frozen acoustic encoder does learn.** On 2,717 public cat and confusable clips, split so that clips from the same source stay on one side (327 clips form the official held-out test set), a linear probe over the valid time blocks of a frozen `ESP-AVES2` reached a macro F1 of **0.5653**. The strongest shortcut, 64-dimensional spectral statistics, scored **0.3740**. The gap is **0.1913**, with a cluster-bootstrap 95% confidence interval of `[+0.1261, +0.2560]`. The public labels are weak and single-label, though. On the held-out set, precision and recall for purrs reached only **81.4% / 76.1%**, below the release gate of `>= 95%` precision and `>= 80%` recall. The nine-class probe head therefore stays off by default online, and a call type that has not passed the gate is left empty rather than guessed.
- **General-purpose denoising erases purrs.** An open-source bioacoustic denoiser, at its default mix of `0.1`, cut real cat purrs in the `20–55 Hz` band by about **13.2 dB**. Only 251 of 774 purr clips kept an envelope correlation of at least `0.90`. Keeping a bypass of the original low-frequency spectrum restored all **774 / 774**. The live pipeline therefore keeps its existing Wiener denoiser instead of the neural model.
- **An end-to-end omni model did not pass.** We audited an open-source 9B omni-modal model with `249 × 7` per-track permutations. On a forced choice among four answers, the model was right on **55.0%** of the items when given the real cat sound. That is not significantly different from silence or white noise, and far below the **85.5%** scored by a word-frequency prior that never sees the media.

These results point to the same choice: keep the frozen acoustic encoder, per-cat vector prototypes and 13 objective visual slots. We will not fine-tune an end-to-end large model until a synchronized blind test in real homes passes.

### Updating the shared model every two weeks

An encoder upgrade can move the same sound to a different point in vector space. Old vectors alone can’t reliably reconstruct a dialect. The raw media tier, **S1**, therefore keeps up to **25 clean clips of 3–5 seconds per intent per cat**. These anchors include typical calls, borderline cases and examples the owner taught. For 16 intents, they take an estimated **40 MB per cat**, plus space for custom dialects.

The plan is to train across cats every two weeks. Before switching versions, the new encoder processes the anchors again to build a shadow index alongside the live one. Three checks test whether it generalizes to a held-out cat, works on later days and still distinguishes familiar intents for cats it already knows.

If all three pass, a single database transaction, `flip()`, switches the active version. The previous version stays available for **14 days** for rollback. The database switch is atomic, but reloading the model can still interrupt service.

On the same compute node, **real-time inference** takes priority over **per-cat feedback**, followed by **bi-weekly shared training**. Jobs within a priority level run in arrival order. Lower-priority jobs yield between batches.

### Four-tier eviction

| Tier | Default policy |
| --- | --- |
| S1 · Raw media | Keep video for 7 days, long audio and motion tracks for 14 days, and ordinary evidence clips for 30 days. Anchor protection covers only the necessary audio excerpts. |
| S2 · Temporary vectors | Clear vectors when the question is resolved or after 48 hours without a reply. |
| S3 · Dialect prototypes | Above 25 examples per intent, prune redundant examples near the center first. Remove old vectors after the rollback window closes. |
| S4 · Habit profiles | Gradually reduce the weight of learned habits after 60 days without a recurrence. Owners can edit or delete entries and disable habit-based suggestions. |

**Expiry starts a check.** The episode must have ended or been sealed. The sample must have been used for training or closely match another example of the same intent. Anchors, favorites, items under observation and tracks in active jobs are protected. A database transaction records the pending deletion as a tombstone and clears the track’s file address. A worker then deletes the file and can safely retry after an interruption.

**Where does 96.8% come from?** Assume 40 episodes per cat per day, each lasting 80 seconds and taking 26.192 MB. Keeping everything for a year takes about 382.4 GB. Rolling storage uses about 12.37 GB plus 0.04 GB for anchors, or **12.41 GB per cat** at steady state. The estimated saving is `1 − 12.41 ÷ 382.4 ≈ 96.8%`. Actual usage depends on activity, favorites and custom dialects.

## Module layering

An always-on home node handles ingestion, the database and media. A local GPU node runs compute jobs. Eight Python packages communicate through data contracts and tool interfaces.

| Package | Responsibility |
| --- | --- |
| `contracts` | Defines messages for both buses, feedback types and lifecycles without accessing external storage. |
| `ingest` | Handles uploads, aligns clocks, assembles late data and marks missing tracks. Room audio and masked keyframes captured without the vest are packed here as well. |
| `storage` | Manages media, database permissions, vector prototypes, profile versions and tombstone cleanup. |
| `queue_worker` | Schedules inference, individual feedback and shared training at three priority levels. |
| `tools` | Exposes 11 domain tools across L1 perception, L2 retrieval, L3 writes and L4 model evolution. |
| `agents` | Adapts the runtime, separates role sessions and enforces the four response modes. |
| `api_web` | Connects uploads, chat, evidence playback, feedback and profile editing. |
| `eval` | Groups clips that share a source, runs zero-leak evaluations across households, cats and sessions, and computes confidence intervals from 10,000 cluster bootstrap resamples. |

## Current progress and roadmap

### What works in the prototype

- **Shared audio encoder.** On a local GPU, the open-source ESP-AVES2 bioacoustics model takes about **100 ms** to extract an embedding after warm-up. With synthetic fabric noise, the recovered **20–55 Hz** purr signal had a correlation **above 0.97** with the clean reference. A new purr modulation check stops pure tones and white noise from being read as purrs. A versioned probe head for nine call types is in place and stays off by default until its gate passes.
- **Two nodes, three roles, isolated vision.** An always-on home node and a local GPU node run the three roles between them, and a real online vision model is connected. When the owner confirms that a frame is masked, the system strips metadata such as EXIF and sends the frame through a separate vision channel to extract 13 objective slots. Unconfirmed frames are never sent to an external vision model. Audio played by a device and non-cat noise are blocked: they do not enter dialect prototypes or shared training. The automated suite uses a fixed vision stand-in. The real model has been checked on a small number of live cases, and its latency and cost have not been measured systematically.
- **Editable per-cat memory.** Owners can teach, relabel and forget calls. Updates replay old examples and limit the recall drop for each existing intent to **2.0%**. The prototype also implements all four eviction tiers.
- **Web experience.** Upload a recording, read the interpretation, replay three seconds of audio, then edit or forget the meaning in the cat’s profile.
- **Automated tests.** Against a real PostgreSQL 17.11 database, **659** service tests and **37** deployment runtime tests pass with **0** skipped. The browser tests cover both a phone and a desktop viewport.

### Roadmap

- [x] Design the four planes and two buses (`v1.1`), and prototype acoustic memory and four-tier tombstone eviction
- [x] Run the shared 90M encoder with the purr modulation check and the nine-class probe runtime
- [x] Fuse 13 objective visual slots in the three-role loop and build the zero-leak evaluator
- [ ] **Easy home capture and masked camera input (in development).** Record on a phone or in the browser, upload raw video, mask by drawing a box, label by swiping dual-blind cards, and connect common RTSP camera brands
- [ ] **Blind test in real multi-cat homes.** Check the nine-call-type gates, generalization across cats and the `+60s` outcome on natural calls
- [ ] **Hardware.** Prototype the under-28 g Snap-Pod vest module and firmware, and a separate desktop companion.

The project is at the `v1.1` prototype-verification stage. Accuracy in real multi-cat homes and the physical vest prototype are still in progress.

## License

The text and architecture diagrams in this repository are licensed under [CC BY 4.0](LICENSE).
