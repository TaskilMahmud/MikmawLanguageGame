Soft Rooms BGM Loops
8 seamless chill background-music loops for games - OGG + WAV - CC0
by Sheetwise Studio

TRACKS
No  Title           BPM  Key       Bars  Length (s)  Samples   Feel / suggested use
01  Velvet Hour      78  C major      8    24.615   1085538   lo-fi keys + soft drums: hub, cafe, title
02  Floating Menu    70  D major      8    27.429   1209600   ambient pad + plucks, no drums: menu, map
03  Lantern Steps    80  C major      8    24.000   1058400   plucked arpeggio: puzzle, exploration
04  Rain on Glass    76  A minor      8    25.263   1114105   sparse electric piano: sad scene, night
05  Corner Shop      88  D minor      8    21.818    962182   light groove: shop, inventory, crafting
06  Deep Cellar      70  D minor      8    27.429   1209600   low pad + pulsing bass: cave, dungeon
07  Sunday Walk      72  C major      8    26.667   1176000   brushed drums + keys: village, walking
08  Homeward         74  D major      8    25.946   1144216   warm pad + keys: ending, credits, rest

All files: 44.1 kHz, stereo. Each loop is 8 bars of 4/4 (a 4-bar chord
progression played twice; the second pass adds a part).

FILES
OGG/  Ogg Vorbis, small - use these in your game.
WAV/  16-bit PCM - for editing. Each WAV also has a "smpl" loop chunk that
      marks the whole file as one loop (some tools read it, most ignore it).

HOW TO LOOP
The loop point is the file itself: play the whole file and jump from the last
sample straight back to the first. There is no silence or fade at either end,
and notes that ring past the end are already folded into the start.
- Godot 4: select the .ogg in the FileSystem dock, Import tab, turn Loop on,
  click Reimport.
- Unity: AudioSource with Loop checked (OGG or WAV).
- GameMaker: audio_play_sound(snd, 0, true).
- HTML5 / Web Audio: AudioBufferSourceNode with loop = true (decode first).
  An HTML <audio loop> tag may leave a tiny gap in some browsers.
- Do not convert the loops to MP3: MP3 encoders add silence at the start and
  end, which breaks the seamless loop.

LICENSE
CC0 1.0 (public domain dedication). Use anywhere, including commercial
projects, no credit required. See LICENSE.txt.
If you want to credit: "Music: Soft Rooms BGM Loops by Sheetwise Studio (CC0)".

HOW IT WAS MADE
Every sound is synthesized from sine waves and noise in code. No sound fonts,
samples, recordings or generative audio models were used. An AI coding
assistant helped write that code and this text.
