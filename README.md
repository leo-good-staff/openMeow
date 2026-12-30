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

In the morning, your cat crouches by an empty bowl and gives a short meow. Time for a refill. That evening, you close the bedroom door. The same cat trots after you, sits down outside the door and gives the same short meow. This time, she wants in.

Play the two recordings back and you might struggle to tell them apart. **The clue is what happened in the ten or fifteen seconds before each call.** openMeow puts your cat’s movements and yours in order, then compares the call with others you’ve heard from her. You can replay **three seconds of the original audio**, see what led to the translation and talk back to her. If openMeow got it wrong, you can tell it what happened.

<details>
<summary><strong>There’s still food in the bowl. How do we check a translation of “I’m hungry”?</strong></summary>

In the listening demo, the cat crouches beside the bowl. When the call ends, the last steady reading on the scale is 42.0 g. The call and posture suggest “I’m hungry.” That prediction goes on record first.

After 60 seconds, the scale settles at 38.4 g. Nobody refilled the bowl. A drop of 3.6 g fits the prediction. To say she ate those 3.6 g, we’d need to see who was at the bowl and whether anyone touched it. The scale can’t tell us if she wanted company while she ate, either.

</details>

<p align="center"><a href="https://leo-good-staff.github.io/openMeow/"><strong>🎧 Live Blind-Listening Walkthrough · Hear three seconds and make your guess →</strong></a></p>

![A cat wearing the micro-saddle and Snap-Pod beside the room camera, magnetic dock, spare collar and bowl scale](docs/assets/04-home-and-wearable-ecosystem.jpg)

*Design illustration. The cat wears just the micro-saddle and pod. The camera, magnetic dock and bowl scale stay in the room.*

<p align="center">
  <img src="https://img.shields.io/badge/Architecture-v1.6-006C60?style=flat-square&amp;labelColor=132C42" alt="Architecture: v1.6">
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

All you need is a phone or computer. Introduce your cat the way you would to a friend. “Chestnut is usually quiet, but the moment I close the door, she comes running.” There’s no form to fill out or list of personality types to choose from. If you leave out her age or sex, openMeow marks it as unknown.

**A name is enough to start.** If that’s all openMeow knows, it leaves her personality field blank. Your cat speaks in the first person, in plain words and a neutral voice. You can add details or ask for a change like “Speak a little slower.” Over time, her calls, daily movements and your corrections shape both the way she phrases things and a synthesized voice matched by sex and age group from **12 feline voice presets** (with no real human voice recordings). **Pitch and speaking speed adjust independently**, so raising or lowering the voice doesn’t speed it up or slow it down. The clues from the scene still determine what she means.

Hold the record button in your browser or choose a video on your phone. Even a short meow will do. If she uses it for several things, you’ll see the possibilities side by side. If you switch on automatic playback on your phone or computer, **only new translations marked “Confirmed” on the first try are read aloud**. Old messages, later revisions, uncertain translations, timeline updates and answers to your questions stay quiet.

### Talk back in your own voice

Record up to **15 seconds** of yourself calling her over the way you usually do. Say “Come here,” tap play and she’ll hear your own voice. You can pair a text reply with your usual recorded call. If you haven’t recorded one yet, openMeow asks you to do that first. It never generates an imitation of your voice. Replying leaves the translation alone.

Once your phone or a companion speaker in the room confirms the recording finished playing, the reply is marked complete. If your cat walks over, heads to her bowl or calls back afterward, those reactions go onto the same timeline as ordinary observations, right when they happen, with no separate post-playback notice added.

### What a camera can tell you before the meow

A camera you already own can help fill in the sequence of events. It connects in read-only mode over the Real Time Streaming Protocol (RTSP). The password stays in the device’s keychain. The camera never streams the whole day’s footage out of your home. While your cat sleeps and the room is still, the device saves no new clips and runs no models.

1. **Someone moves.** When the camera detects a clear change in position, the device first records an action such as “someone approached the door” or “someone got up and left.” It does this locally, without identifying anyone. It then blacks out faces and bodies and removes image metadata, including EXIF and location tags. On a phone, you can draw a box around your cat to hide everything else. Only clips that pass the masking check can leave the device, over an encrypted connection.
2. **The weight of the food changes.** The scale filters out bumps and subtracts the bowl’s weight. It logs a change of **at least 1.5 g** once it holds steady for **5 seconds**. The weight alone can’t tell you which cat ate.
3. **Your cat calls.** Until then, the movements and readings simply go on your cat’s timeline. A meow wakes the translator. It lines up the sound and posture with what just happened. It flags any missing recordings or movement data. Without a wearable, confidence tops out at **0.85**.
4. **You can ask a question, too.** “How much did she eat today? How many meals was that? Did she drink any water afterward?” The answers draw only on records for the time you asked about. If there’s no record, openMeow says so. Asking leaves the voiceprint dictionary untouched.

For live video, the camera keeps the last 30 seconds on the device in one-second blocks. That leaves room to look back 20 seconds before a call. The system extracts a 16 kHz audio track. If the source is below 16 kHz, such as an 8 kHz recording, a warning tells you that higher notes may already be missing.

![How openMeow matches actions, audio and bowl readings to this cat’s voiceprints and routines](docs/assets/en/01-system-architecture.png)

<p align="center"><a href="docs/assets/en/01-system-architecture.svg">Open the full-size system diagram (SVG)</a></p>

### One 12.4 g pod fits on the back or under the chin

![Two ways to wear the same Snap-Pod, behind the shoulders on the left and under the chin on the right](docs/assets/05-all-season-dual-carriers.jpg)

*Left, the 17.5 g micro-saddle lets the pod track spinal movement. Right, the 15.8 g collar brings the microphones closer to the throat. Both target weights include the pod.*

Some cats already wear a collar. Others tolerate narrow straps across the back more readily. **Snap-Pod** holds all the electronics, so you can remove it and wash either carrier at **40 °C**. A swap takes about a second. The pod reads the polarity of the magnets in the mount to tell which carrier it’s on.

The design calls for a **34 × 24 × 10.4 mm** pod weighing **12.4 g**. That’s about 0.41% of a 3 kg adult cat’s weight, under 0.45%. The battery target is about **8 days** per charge. The micro-saddle, collar and pod have **no speakers or vibration motors**. Nothing on the cat transmits radio signals or flashes.

We still need to measure the weights, fitting times and release forces on physical prototypes.

- **Air-ribbon micro-saddle (5.1 g, 17.5 g with the pod).** The 8 mm stretch bands leave about 96% of the coat on the back exposed to air. Magnetic buckles on both sides let you fit it without pulling it over the cat’s head. The target is about 5 seconds to put it on and a release force of 1.5–2.5 kgf (kilograms-force) if it snags. The pod sits over the spine just behind the shoulder blades. One microphone faces out to pick up calls. The other faces the back to help separate fabric noise from purring. A three-axis motion sensor tracks the cat getting up, lying down or arching her back.
- **Under-chin breakaway collar (3.4 g, 15.8 g with the pod).** The soft 10 mm band has a target release force of 1.5–2.2 kgf. For cats used to collars, the goal is 0 extra days of adjustment. Microphones close to the throat pick up quiet calls and **20–55 Hz** purrs. Fitting the collar turns off spinal tracking so a shift in the band won’t count as a turn of the body.

### The pod syncs when it returns to the dock

![Modular hardware layout showing the pod’s microphone grille and five gold contacts inside the magnetic ring, both carriers, walnut dock, camera and bowl scale](docs/assets/06-hardware-modular-design.jpg)

![Hardware, firmware and cloud software sketch showing carrier detection, dock sync, local masking, home workspace pairing and translation](docs/assets/en/07-hardware-firmware-cloud-sketch.png)

<p align="center"><a href="docs/assets/en/07-hardware-firmware-cloud-sketch.svg">Open the full-size hardware, firmware and cloud software sketch (SVG)</a></p>

**Pair the devices.** On the website, generate a separate single-use code for the camera, scale and dock. Each code is valid for 10 minutes and links the device to the same home account. The devices open encrypted connections to the cloud over HTTPS. Your router needs no port forwarding. The first time a new pod docks, the site asks which cat wears it.

**Charge and transfer.** The pod records offline in **20 ms** frames. Two Hall sensors in the five-pin magnetic dock check that the pod is seated before charging and data transfer start. The dock cuts power if the contacts shift or you lift the pod. It relays encrypted data without opening it and resumes interrupted transfers in **64 KiB** chunks. The pod writes model updates to a spare slot so the old version survives a power cut.

**Match two recordings of the same call.** The system corrects for clock drift using the times the pod left and returned to the dock. It also accounts for temperature changes. Each clock check uses four timestamps and requires a round trip of **100 ms or less**. This helps line up a close recording with the camera’s audio even if the pod docks hours later.

In the diagram, **Bus A** collects the 20 seconds before a call, the call itself and the next 60 seconds. **Bus B** carries translations, revisions and your feedback. The system skips duplicates and sets damaged or poorly timed clips aside for review. Valid recordings that arrive within 24 hours of the observation window closing can prompt a fresh check. You can still read the first prediction.

![Bus A checks late uploads for up to 24 hours. Valid chunks add a revision, disputed chunks go to review, and the first prediction stays intact.](docs/assets/en/03-late-merge-state-machine.png)

<p align="center"><a href="docs/assets/en/03-late-merge-state-machine.svg">Open full-size vector diagram (SVG)</a></p>

### What the microphone hears and the camera sees

A cat can trill over a purr or draw a short meow out into a yowl. A clip can carry several of **9 sound labels** at once. They cover purrs, trills, short meows, soft squeaks, yowls, chatter, hisses, growls and shrieks. Calls played on a phone or TV and background noise stay out of your cat’s dictionary.

The camera supplies **13 visible clues**, including the number of cats, lighting, location, height, nearby objects, movement, posture and the state of the ears, tail, eyelids, mouth and coat. A bird outside the window tells us there’s a bird nearby. It takes audio to tell whether your cat chattered at it. Unconfirmed or unmasked frames and any frames past the cutoff stay out of the external vision model.

---

## 02 Why It Actually Learns Instead of Guessing

Once you open the door and your cat slips inside and goes quiet, it’s easy to say she wanted in. To check the translation, you need to know **what it said before you opened the door**.

![How a prediction is checked, how one call gains a new meaning and which records the system keeps](docs/assets/en/02-data-loop-and-timelock.png)

<p align="center"><a href="docs/assets/en/02-data-loop-and-timelock.svg">Open full-size vector diagram (SVG)</a></p>

### ① Save the first prediction, then check what happened

1. **The translator stops at the end of the call.** That instant is `t_offset` in the diagram. Even when the translator looks back through the timeline, it can only use what was known by then. What your cat just did carries more weight than her usual dinner hour.
2. **A separate check follows the next 1 to 5 minutes.** At the bowl, it looks for a drop in the stable weight reading within **60 seconds**. For a door or a game, it follows the sequence for **3 to 5 minutes**. Did your cat walk in and stop calling when you opened the door? Did she chase the feather wand when you took it out? If another cat joins in or someone adds food, the system immediately stops linking the outcome to that call. It records checks and your feedback separately, leaving the first prediction intact.
3. **A routine takes several days to establish.** Say your cat goes for a drink **5–15 minutes** after eating dry food. That pattern needs confirmation on **at least 3 local calendar days** and in **at least 3 separate sessions** before it goes into her routine. Three meals on the same day won’t do. House rules you add yourself stay separate.

Each translation includes a **3-second recording**. Your cat speaks in the first person, and you can hear how well the clues fit.

| Response | What you’ll see |
| --- | --- |
| `CONFIRMED` | “I’m at the door. Will you let me in?” It’s dinnertime, but she followed you to the bedroom and sat by the door you just closed. Her call and movements agree. |
| `CANDIDATES` | “Can you tell if I want dinner or if I want you to open the door?” With just a short meow and no lead-up, both choices stay side by side. Dinnertime alone can’t settle it. |
| `CONFLICT` | “I’m still purring, but I’m backing away from my bowl.” Both clues stay on record. The dictionary stays as it was, and openMeow draws no medical conclusions. |
| `ABSTAIN` | “I couldn’t make out that sound.” If the source is unclear or it sounds like phone playback, openMeow won’t invent a request or add the clip to her dictionary. |

**“So how much did she eat today?”** Think back to the bowl. Before counting grams or meals for this cat, openMeow checks for a steady drop in food weight, with no one refilling, emptying or moving the bowl and no other cat interfering. The camera also has to show her alone at the bowl. If any of that is missing, you’ll hear only what the scale can tell you. “My bowl is 3.6 grams lighter. I can’t tell who ate it.”

“Today” means the local calendar day. If she comes back for another bite less than 30 minutes later, it counts as the same meal.

### ②-A Will teaching “open the door” erase “feed me”?

Suppose the meow at the door came through as “I’m hungry.” Tap **“Wrong translation”** to hear the **3-second clip**, read what led up to it and look through up to **4 snapshots** from the **20 seconds** before the meow, all on one screen. The images appear in order, with people’s faces and bodies masked. A single photo, an audio-only recording or expired footage is clearly labeled. No animation fills the gaps.

You write, “She followed me when I shut the door and slipped inside as soon as I opened it.” Submit that once and you can check three things.

- **The translation** now reads “I want to come in.” Expand it to see the original “I’m hungry.”
- **The voiceprint dictionary** adds a meaning to this group of calls only if it passes both checks below. Otherwise the dictionary stays as it was.
- **House rules** record only what you explicitly ask openMeow to remember. One trip through the door doesn’t mean she always wants in.

You can correct a translation on your own. In a blind evaluation, two listeners label each clip independently. The two sets of records stay separate.

Everyday onboarding and voice-tuning chats answer directly in one step. When you first submit a “Wrong translation” report, openMeow runs a read-only check of the original audio, movements, masked snapshots and voiceprints available up to the end of that call (`t_offset`), without peeking at later outcomes or changing records, before starting the revision checks above. When updating personality and voice notes in the background, it separately makes a read-only look at the cat’s recent calls, voiceprint clusters, house rules and completed corrections.

What happens the next time she uses that meow to ask for dinner? openMeow groups **similar calls from the same cat** into a voiceprint cluster. One cluster of short meows can mean food, an open door or a game. Each meaning needs an example you’ve confirmed or an outcome the system has verified.

All cats share one audio model, `ESP-AVES2`, with about **90 million parameters**. It turns a call into a list of **768 numbers**, a voiceprint that lets the system compare recordings. Each cat has her own clusters and meanings. A separate **20 KB** posture model recalibrates each time you fit the micro-saddle. Switching to the collar turns it off.

Before adding a meaning, openMeow replays your cat’s past recordings and checks two things.

- **Recall for each existing cluster may drop by at most 2.0%.** Recall measures how many recordings from a group the system still puts back in that group.
- **The cluster must keep 100% of its verified meanings.** Even if every clip lands in the right group, losing “feed me” would stop the update.

In your cat’s profile, you can reword an entry and keep the recordings, or ask the system to forget a custom entry.

### ②-B A new audio model can use the old recordings

A new model may assign different numbers to the same sound. For each meaning, openMeow keeps up to **25 recordings of 3–5 seconds each** per cat. That takes about **40 MB** for 16 common meanings.

The plan is to train a new model every two weeks and use those clips to calculate fresh voiceprints. Before switching models, we check calls from unfamiliar cats, compare results across days and check that familiar cats’ meanings stay distinct. The old version remains available for 14 days. Live translation comes first, then new dictionary entries, then training.

### ③ What stays on the timeline as the weeks go by?

As the conversation grows, openMeow automatically summarizes earlier observations. The summary covers the latest scene, unfinished interactions, recent meals and drinks, and evidence already checked. “She drank ten minutes after eating dry food” is an observation. “She always does that” is still a guess. **The summary keeps guesses separate from facts and leaves the original event records intact.**

Recordings and temporary data have their own time limits.

| Data | What stays |
| --- | --- |
| `S1` Media | Routine video stays for 7 days, full audio and motion tracks for 14 days and everyday 3-second clips for 30 days. Representative clips and your favorites stay on file. |
| `S2` Recent events | You can trace a summary back to the original records. When the system asks you to identify a new call, it clears the temporary voiceprint once you reply or after 48 hours without a reply. |
| `S3` Voiceprints | Beyond 25 clips per meaning, the system trims duplicates first and keeps both typical calls and those that are hard to tell apart. |
| `S4` Routines | A habit carries less weight after 60 days without a repeat. You can edit or delete entries or turn off the use of routines. |

When a file expires, the system records the pending deletion and clears the path before removing the file. It can resume after a power cut. At 40 events per cat per day and 26.192 MB per event, a year of full recordings would take about 382.4 GB. Under these rules, storage levels off at about 12.4 GB, a **96.8%** saving.

---

## 03 Benchmarks: Why We Rejected Two “Shortcuts”

<p align="center">
  <img src="https://img.shields.io/badge/Audio_Backbone-ESP--AVES2_90M-6245A4?style=flat-square&amp;labelColor=132C42" alt="Audio Backbone: ESP-AVES2 90M">
</p>

How much does the sound itself tell us? We tested how well we could tell sounds apart, then tried two shortcuts.

**First, can we identify the sound?** We grouped **2,717** public recordings of cats and similar sounds by source to keep the same source out of both training and testing. The official test set contained **327 clips**. We held `ESP-AVES2` fixed and trained a classifier on the usable parts of each recording. F1 combines precision and recall. Averaging F1 across classes with equal weight gave a macro F1 of **0.5653**. The best baseline using 64 spectral features scored **0.3740**, a difference of **+0.1913**.

For purrs, precision and recall were **81.4% / 76.1%**. Precision tells us how often a reported purr was real. Recall tells us how many real purrs we caught. Both fell short of our minimums of 95% and 80%, so detailed sound labels are off by default.

**The first shortcut was to use a ready-made noise filter.** We ran **774** real purr recordings through an open-source filter for animal sounds at its default settings. The median loss in the **20–55 Hz** band was **13.2 dB**. Only 251 clips kept a rhythm that correlated with the original at 0.90 or above. Keeping the original low frequencies brought all 774 up to that mark. openMeow also checks the rhythm in each half of a clip. In our tests, neither a `500 Hz` beep nor white noise registered as a purr.

**The second shortcut was to ask one model to pick the cat’s intent.** We gave an open-source multimodal model with about 9 billion parameters (9B) **249 four-choice questions**, each with seven sets of inputs (`249 × 7`). It got 137 right with real cat audio (**55.0%**), 138 with silence and 140 with white noise. Simply choosing the option that appeared most often in the training data, with no sound or video, got 213 right (**85.5%**). On these questions, the score alone tells us little about how much the sound helped. For that meow at the door, we still want to know where the cat went before she called and what she did when the door opened.

---

## 04 Progress and Roadmap

**What we’ve tested**

- [x] On a phone or computer, you can replay a call and pick a meaning. Two listeners can label a recording independently before checking later footage.
- [x] Tested one-sentence onboarding, first-person translations, automatic playback, and **12 feline voice presets** matched by sex and age group with independent pitch and speed controls (human listening comfort on speakers is still to be evaluated). Software tests confirmed that once the owner’s recording finishes playing, an observed approach to the bowl is logged on the same timeline as other activity, with no separate post-playback prompt added.
- [x] Tested the full correction flow: reviewing pre-call snapshots, running a read-only check of pre-call clues before a first “Wrong translation” report, and checking the translation, dictionary and house rules after one edit. Also verified that background personality and voice updates separately read recent calls, voiceprint clusters, house rules and completed corrections; everyday onboarding and voice chats stay single-step, and individual corrections stay out of the two-listener blind evaluation set.
- [x] The audio model took about **100 ms** to extract a voiceprint. In synthetic tests with fabric noise mixed in, purr rhythms correlated with the originals at **> 0.97**.
- [x] In offline tests, the actions leading up to a meow helped distinguish its meanings. Interruptions stopped automatic checks. Long conversations produced summaries, questions about food and water drew only on recorded facts, and routines required checks across days and sessions.
- [x] We finished the mechanical designs for Snap-Pod, the micro-saddle and collar. We tested device pairing, dock transfers and bowl weight checks in software.

**What comes next**

- [ ] Run blind tests of all 9 sound types with natural calls from homes with several cats. Follow individual cats across days to check records of door requests, play and drinks after meals. Look for mix-ups when cats swap bowls or someone adds food.
- [ ] Build the Snap-Pod circuit board and both wearable prototypes. Measure weight, battery life and release force, then prototype a desktop voice companion.

**100% Full-Stack Open-Source Commitment**

openMeow is committed to releasing **100% of its software and hardware as open source**, including:

- the multimodal translation and individual memory software, along with the multi-voice synthesis and web interaction app;
- circuit schematics and bills of materials (BOM) for the 12.4 g Snap-Pod, magnetic dock and bowl scale;
- 3D structural CAD drawings for both washable carriers (the air-ribbon micro-saddle and breakaway collar) and the waterproof enclosure;
- low-level firmware for the pod, dock and scale.

**From Cats to All-Animal Intent Recognition**

Understanding each individual cat is the starting point. From there, openMeow will keep iterating and extending the method — sound, pre-call movements and checking later real reactions — together with lightweight, unobtrusive capture to canine companions, birds and exotic pets, eventually growing into a cross-species open-source community for all-animal intent recognition.

Does your cat paw food onto the floor or wait for you to sit down before eating? Tell us what happened on [GitHub Issues](https://github.com/leo-good-staff/openMeow/issues). Please use text only and leave out personal details and identifiable images of your home.

Use **Star** to bookmark this whitepaper for trial results, prototypes, open-source releases and cross-species updates, or **Watch → Custom → Releases** to get notified.

---

## License & Note

The openMeow whitepaper, diagrams and static demo page, including its code, use [CC BY 4.0](LICENSE). The creators of the four third-party recordings dedicated them to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). See the [audio credits](https://leo-good-staff.github.io/openMeow/#credits) for names and sources.
