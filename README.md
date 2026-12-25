<p align="center">
  <strong>English</strong> · <a href="README_zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/assets/logo.png" width="112" height="112" alt="openMeow">
</p>

<h1 align="center">openMeow</h1>

<p align="center">Learn what each cat’s meow might mean from sound, movement and context.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Architecture_Preview-006C60?style=flat-square&amp;labelColor=132C42" alt="Status: Architecture Preview">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-CC_BY_4.0-24579E?style=flat-square&amp;labelColor=132C42" alt="License: CC BY 4.0"></a>
  <img src="https://img.shields.io/badge/Cat--Ear_Safe-0_Speakers_%C2%B7_0_Vibration-006C60?style=flat-square&amp;labelColor=132C42" alt="Cat-Ear Safe: 0 Speakers · 0 Vibration">
  <img src="https://img.shields.io/badge/Audio_Backbone-ESP--AVES2_90M-6245A4?style=flat-square&amp;labelColor=132C42" alt="Audio Backbone: ESP-AVES2 90M">
</p>

<p align="center">
  <a href="#01-architecture">Architecture</a> ·
  <a href="#02-dual-loop-learning">Dual-Loop Learning</a> ·
  <a href="#03-time-lock-and-expression">Time-Lock &amp; Expression</a> ·
  <a href="#module-layering">Modules</a> ·
  <a href="#current-progress-and-roadmap">Roadmap</a>
</p>

**What did that meow mean?** openMeow puts a cat’s voice, movement and surroundings on one timeline. You can replay the sound, question the interpretation and teach the system what that call means for your cat.

> **Architecture preview** · This repository contains the design and high-resolution diagrams. We plan to release the code in stages. There’s no installable package yet.

- **Silent vest** — The wearable only records. It has no speaker or vibration motor.
- **Four planes, two buses** — Sensors and client apps can change independently.
- **One shared audio encoder** — A 90-million-parameter model turns calls into vectors. Each cat has its own dialect library.
- **Three roles, one time-lock** — The first prediction can’t use later evidence. Reviews preserve the original.
- **Four storage tiers** — At the assumed workload, steady-state storage is about **96.8%** lower than keeping a full year of recordings.
- **Four ways to respond** — Each interpretation comes with three seconds of original audio. When the system is unsure, you can teach it on the spot.

## 01 Architecture

A cat meows by the food bowl. Is it hungry, or does it want you to follow it? If the system sees the cat eat before it predicts “I’m hungry,” there’s no way to tell how much it learned from the meow. openMeow stores **the initial prediction** and **the later outcome** separately.

![Capture devices send evidence over Bus A. The recognition and learning planes exchange evidence. Bus B delivers decisions to clients and carries feedback back to the system.](docs/assets/en/01-four-plane-architecture.png)

[View the four-plane architecture in detail (SVG)](docs/assets/en/01-four-plane-architecture.svg)

### Why mount the sensors on the back?

A collar can rotate when a cat lowers its head to drink. The proposed **Snap-Pod** sits along the spine just behind the shoulder blades. It has a target weight of **under 28 g** and detaches so the vest can be washed.

An outward-facing microphone captures calls. A second microphone against the back picks up fabric noise, and an inertial measurement unit (IMU) tracks posture. Only a human-facing client or a separate desktop companion plays recordings or optional voiceovers.

Without the vest, a room sensor can mask people locally. The upload console also accepts WAV or FLAC recordings with optional snapshots. The system marks missing tracks explicitly and caps confidence at **0.85** when the cat isn’t wearing the vest.

### What travels over the two buses?

**Bus A** packages an episode in a `RawEpisodeEnvelope`. The window starts 20 seconds before the call, includes the call itself and extends 60 seconds beyond it. The vest can buffer recordings offline. On upload, two synchronization points help estimate offset and drift in the real-time clock (RTC). The interpreter can only read evidence available at prediction time.

**Bus B** delivers the first prediction and any revisions as `IntentDecisionEvent` messages. Clients return confirmations or corrections through `FeedbackPort`. Chat, profiles and desktop devices share the same decision. Each client chooses how to display it and where to play audio.

### What if the vest uploads late?

Bus A assembles tracks using seven states. The initial wait starts when the call ends. The late-upload deadline is measured from the end of the 60-second observation window.

```mermaid
stateDiagram-v2
    state "Waiting for tracks" as AWAITING_TRACKS
    state "Complete first revision" as READY_REV1
    state "Partial first revision" as DEGRADED_REV1
    state "Checking late data" as VALIDATING_LATE
    state "New revision appended" as MERGED_REV_N
    state "Quarantined" as QUARANTINED
    state "Sealed" as SEALED_FINAL
    [*] --> AWAITING_TRACKS
    AWAITING_TRACKS --> READY_REV1 : All tracks within 5 s
    AWAITING_TRACKS --> DEGRADED_REV1 : Timeout or no vest
    READY_REV1 --> VALIDATING_LATE : New chunk
    DEGRADED_REV1 --> VALIDATING_LATE : New chunk
    VALIDATING_LATE --> MERGED_REV_N : Valid, notify judge
    MERGED_REV_N --> VALIDATING_LATE : Another chunk
    VALIDATING_LATE --> QUARANTINED : Digest mismatch or unclear source
    QUARANTINED --> MERGED_REV_N : Manual resolution
    READY_REV1 --> SEALED_FINAL : After 24 h
    DEGRADED_REV1 --> SEALED_FINAL : After 24 h
    MERGED_REV_N --> SEALED_FINAL : After 24 h
```

Uploading the same chunk with the same digest leaves both state and revision unchanged. Chunks from uncalibrated clocks go into quarantine. Multiple uploads can arrive up to and including the 24-hour deadline. After that, the episode is sealed. New evidence triggers an independent review and leaves the original prediction intact.

## 02 Dual-loop learning

![Real-time inference and individual feedback take priority over shared training. Short reference clips let the system rebuild each cat’s index. Four retention policies limit storage.](docs/assets/en/02-dual-loop-and-eviction.png)

[View the two learning loops and eviction policies in detail (SVG)](docs/assets/en/02-dual-loop-and-eviction.svg)

### One shared encoder, a vector library for each cat

Swapping low-rank adaptation (LoRA) weights for each cat complicates scheduling on the graphics processing unit (GPU). With only a few teaching examples, fine-tuning can also erode earlier skills. The GPU keeps one copy of **ESP-AVES2**, a contrastively trained audio encoder from avex with about **90 million parameters**. The audio pipeline suppresses fabric noise while preserving purrs at **20–55 Hz**. Each clip becomes a **768-dimensional unit vector**.

Suppose you confirm that the call meant “Take me to my bowl.” That example goes into your cat’s dialect library. PostgreSQL 17 with `pgvector` stores the examples and a prototype for each intent. The **centroid** represents a typical call and the **radius** captures how much calls vary. Next time, openMeow looks up examples from this cat first, then weighs posture and context.

The only neural network specific to each cat is a **20 KB** one-dimensional convolutional network (1D CNN) for spinal motion. When the vest goes back on, weight space programming (WSP) recalibrates just the rotation matrix in the first layer. Before updating either the motion model or the acoustic prototypes, the system replays past examples. If recall for any existing intent drops by more than **2.0%**, it keeps the previous version.

### Updating the shared model every two weeks

An encoder upgrade can move the same sound to a different point in vector space. Old vectors alone can’t reliably reconstruct a dialect. The raw media tier, **S1**, therefore keeps up to **25 clean clips of 3–5 seconds per intent per cat**. These anchors include typical calls, borderline cases and examples the owner taught. For 16 intents, they take an estimated **40 MB per cat**, plus space for custom dialects.

The plan is to train across cats every two weeks. Before switching versions, the new encoder processes the anchors again to build a shadow index alongside the live one. Three checks test whether it generalizes to a held-out cat, works on later days and still distinguishes familiar intents for cats it already knows.

If all three pass, a single database transaction, `flip()`, switches the active version. The previous version stays available for **14 days** for rollback. The database switch is atomic, but reloading the model can still interrupt service.

On the same compute node, **P0 real-time inference** takes priority over **P1 individual feedback**, followed by **P2 shared training**. Jobs within a priority level run in arrival order. Lower-priority jobs yield between batches.

### Four-tier eviction

| Tier | Default policy |
| --- | --- |
| S1 · Raw media | Keep video for 7 days, long audio and motion tracks for 14 days, and ordinary evidence clips for 30 days. Anchor protection covers only the necessary audio excerpts. |
| S2 · Temporary vectors | Clear vectors when the question is resolved or after 48 hours without a reply. |
| S3 · Dialect prototypes | Above 25 examples per intent, prune redundant examples near the center first. Remove old vectors after the rollback window closes. |
| S4 · Habit profiles | Gradually reduce the weight of learned habits after 60 days without a recurrence. Owners can edit or delete entries and disable habit-based suggestions. |

**Expiry starts a check.** The episode must have ended or been sealed. The sample must have been used for training or closely match another example of the same intent. Anchors, favorites, items under observation and tracks in active jobs are protected. A database transaction records the pending deletion as a tombstone and clears the track’s file address. A worker then deletes the file and can safely retry after an interruption.

**Where does 96.8% come from?** Assume 40 episodes per cat per day, each lasting 80 seconds and taking 26.192 MB. Keeping everything for a year takes about 382.4 GB. Rolling storage uses about 12.37 GB plus 0.04 GB for anchors, or **12.41 GB per cat** at steady state. The estimated saving is `1 − 12.41 ÷ 382.4 ≈ 96.8%`. Actual usage depends on activity, favorites and custom dialects.

## 03 Time-lock and expression

![The interpreter commits a prediction when the call ends. A judge checks later evidence, and a curator learns habits across sessions. Four response modes show what the evidence supports.](docs/assets/en/03-three-role-timelock-expression.png)

[View the time-lock and four response modes in detail (SVG)](docs/assets/en/03-three-role-timelock-expression.svg)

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

## Module layering

An always-on home node handles ingestion, the database and media. A local GPU node runs compute jobs. Seven Python packages communicate through data contracts and tool interfaces.

| Package | Responsibility |
| --- | --- |
| `contracts` | Defines messages for both buses, feedback types and lifecycles without accessing external storage. |
| `ingest` | Handles uploads, aligns clocks, assembles late data and marks missing tracks. |
| `storage` | Manages media, database permissions, vector prototypes, profile versions and tombstone cleanup. |
| `queue_worker` | Schedules inference, individual feedback and shared training at three priority levels. |
| `tools` | Exposes 11 domain tools across L1 perception, L2 retrieval, L3 writes and L4 model evolution. |
| `agents` | Adapts the runtime, separates role sessions and enforces the four response modes. |
| `api_web` | Connects uploads, chat, evidence playback, feedback and profile editing. |

## Current progress and roadmap

### What works in the prototype

- **Shared audio encoder.** On a local GPU, the open-source ESP-AVES2 bioacoustics model takes about **100 ms** to extract an embedding after warm-up. With synthetic fabric noise, the recovered **20–55 Hz** purr signal had a correlation **above 0.97** with the clean reference.
- **Editable per-cat memory.** Owners can teach, relabel and forget calls. Updates replay old examples and limit the recall drop for each existing intent to **2.0%**. The prototype also implements all four eviction tiers.
- **Web experience.** Upload a recording, read the interpretation, replay three seconds of audio, then edit or forget the meaning in the cat’s profile.

### Open-source roadmap

- [x] Design the four planes and two buses, and prototype acoustic memory and eviction.
- [x] Run the shared 90M encoder and verify low-frequency purr preservation.
- [ ] **Multi-cat households.** Evaluate generalization on natural calls and check predictions against the next 60 seconds of behavior.
- [ ] **Multimodal responses.** Connect hosted and local models, refine how the three roles communicate and measure running costs.
- [ ] **Code releases.** Publish documentation, interface examples and runnable services in stages.
- [ ] **Hardware.** Prototype the under-28 g Snap-Pod vest module and firmware, a room camera with local privacy masking and a separate desktop companion.

The project is still at the architecture and prototype stage. Performance in real multi-cat homes and the physical vest design remain open questions.

## License

The text and diagrams in this preview are licensed under [CC BY 4.0](LICENSE). Future code releases will specify their own licenses.
