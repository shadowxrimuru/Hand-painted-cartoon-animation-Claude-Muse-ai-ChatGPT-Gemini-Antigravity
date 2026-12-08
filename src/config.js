// src/config.js — project settings for Hand-Painted Cartoon Animation v1.
// Edit duration/bpm/fill here; the scene code reads PROJECT, never hard-codes it.
const PROJECT = {
  duration: 10,        // seconds (set your video's length here)
  fps: 24,             // frames per second for --clip
  bpm: 96,             // beats per minute: every idle, bounce and dance locks to this
  offset: 0,           // seconds: time of the first downbeat (music, if any)
  fill: 'flat',        // 'flat' (default, FAST: watercolour fills render as flat wash)
                       // 'wash' (watercolour-style layered fills; slower, opt-in)
  audio: null,         // e.g. 'assets/song.mp3' — muxed in by --clip/--encode
};
