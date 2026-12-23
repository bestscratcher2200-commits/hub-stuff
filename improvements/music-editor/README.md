# Blockwave · Bloxd.io Music Studio

A lightweight, static browser sequencer for composing short loops with Bloxd.io's official sound-effect note bank and exporting them as World Code.

## Run

Open `index.html` directly, or serve this folder with any static file server. No build step or dependencies are required.

## Bloxd sound/API notes

Research source: [Bloxd.io Sounds & Music documentation](https://bloxd.io/docs/sounds) (464 sound effects and 49 music tracks; documentation consulted December 17, 2026).

- Sound effects are emitted with `api.playSound(playerId, soundName, volume, rate)` or `api.broadcastSound(soundName, volume, rate, posSettings?, exceptPlayerId?)`.
- `volume` ranges from 0 to 1. `rate` changes playback speed/pitch (1 is normal); optional position settings allow spatial attenuation.
- Numbered variants may be requested by a shared prefix, such as `grass` for a random grass variant.
- Long-form licensed/included tracks are separate from sound effects and played via `api.setClientOption(playerId, "music", trackName)`; replacing the music option replaces the current song.
- The sequencer focuses on the game's `note` family: `bass`, `bassattack`, `bd`, `bigDrumSwish1`–`3`, `drumSwish1`–`2`, `harp_pling`, `hat`, `levelup`, `lowDrum1`–`3`, `snare`, `sonarBeep`, `trumpetFlare`, and `trumpetNote1`–`3`. Its eight curated playable lanes are Harp, Bass, Bass pluck, Beep, Trumpet, Snare, Hi-hat, and Kick.
- The complete and authoritative catalog of all effects and songs is maintained in the official docs linked above; effects span ambient, vehicles, crowd, horror, digging, weapons, liquids, creatures, notes, UI, police, RPG, footsteps, town, weather, and more.
- Export is plain World Code JavaScript; it uses `api.broadcastSound` so the notes can be heard by the whole world. World Code is opened with F8. Keep custom World Code below the game's documented 16,000-character limit.

The in-browser preview is intentionally a local synthesized approximation; Bloxd's own sound assets play in the game after export. No sound files are redistributed by this project.

## Local variant: focused review

Partial Apache-2.0 derivative of `EPICOO00000/Bmusic-V2` at `6d1ec4f77d0d708156ac2fee15e205845536f83e`; the original remains unchanged. The local version fixes the bar length for expanded grids and selected layout issues, marks unsupported controls, escapes catalog labels before rendering, matches synthesized preview pitch to the exported event rate for a given step, and accepts bare or slash-prefixed run/stop commands in generated code. `scripts/test-music-editor-browser.cjs` covers catalog markup, preview/event pitch and generated commands in Chromium with a mocked audio API; other browser tests cover selected grid/export behavior.

This remains experimental. The external sound catalog is untrusted; escaping a few rendering paths is not a complete security review. Preview timbre is synthesized and can differ from game audio; timing drift, skipped late events, input limits and native APIs are unverified. Exported code installs global callbacks, broadcasts sound to players, and currently lets any player with command access start or stop the loop. Integrate with existing World Code, configure your own authorization if needed, and test in a disposable world.
