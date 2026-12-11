# Refrigeration Basics narration

Optional narration covers the overview and six teaching steps. It never plays on mount, narrates assessment answers, or changes lesson progress. The spoken script is separate from the displayed instructional text. Caption cues start at the corresponding position in the audio; the cooling model points out indoor then outdoor coils and the chart marks pressure then temperature. Leaving the step stops playback. Replay and pause use the same control.

The seven mono MP3s are generated from original Kelvin scripts with [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), using the American English `af_heart` voice and Kokoro ONNX. Scripts and clip-relative cue timestamps live in `src/basicsNarration*.json`. Encode at 24 kHz mono and 32 kbps; put the media in `public/lesson-audio`. Keep script, clips and timestamps in sync. Since the clips are generated ahead of time, the PWA does not call a voice provider or record learner speech. The service worker installs whole clips for offline listening and handles media range requests. The text is always available.

## Kelvin Guide

The existing Guide supports a short, opt-in welcome or return message. It chooses a next action from local progress: start Basics, resume Basics, review, open the next lesson, or practice briefly. Selected Quick Round and pressure-chart answers use the same narrator. The Guide plays verified, prepared clips; it does not listen, record, or generate technical answers remotely. Every narrated route works without listening.

## Core lessons and Reels

Read Aloud uses the same narrator in Core and Reels. Each teaching beat has a Learn and Exam recording of its title and lead text. Shop notes stay separately readable. The two surfaces share the recordings and playback control; switching lenses stops the old audio. Kelvin no longer invokes the browser’s speech synthesizer. The Guide and Basics are installed with the app; Core/Reel clips are saved as they are played online for subsequent offline playback, so they do not delay startup.

Generate speech-ready inputs from the 32 Core teaching beats with `node scripts/core-narration.mjs <output.json>`. Render with the same voice and mono MP3 settings above (24 kbps for Core); keep the output names in sync with beat IDs and lens.

## Save all audio

Settings → Offline audio downloads all lesson and Guide clips on demand (about 2.6 MB). Ordinary launch still prepares only the short Guide and Basics audio. A partial download retains completed files and retries only missing files. Audio has its own cache so a shell update alone does not discard it. Bump `AUDIO_CACHE` in the settings module and service worker when replacing an existing recording; the worker discards stale editions.
