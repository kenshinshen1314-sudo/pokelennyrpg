/**
 * 8-bit Game Music Generator
 * Generates NES-style chiptune music as WAV files
 */

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

// WAV file writer
function createWavFile(samples, sampleRate = 22050, numChannels = 1, bitsPerSample = 16) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  const dataSize = samples.length * 2;
  
  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  
  // fmt chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // chunk size
  buffer.writeUInt16LE(1, 20); // audio format (PCM)
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * numChannels * bitsPerSample / 8, 28);
  buffer.writeUInt16LE(numChannels * bitsPerSample / 8, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  
  // data chunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.floor(s * 32767), 44 + i * 2);
  }
  
  return buffer;
}

// Generate square wave
function squareWave(freq, time, volume = 0.3) {
  const period = 1 / freq;
  const phase = (time % period) / period;
  const wave = phase < 0.5 ? 1 : -1;
  
  // Add some harmonic content for richer sound
  const harmonics = Math.sin(2 * Math.PI * freq * time) * 0.5 + 
                   Math.sin(4 * Math.PI * freq * time) * 0.25;
  
  return wave * volume * 0.7 + harmonics * volume * 0.3;
}

// ADSR envelope
function envelope(time, attack, decay, sustain, release, duration) {
  if (time < attack) return time / attack;
  if (time < attack + decay) return 1 - (1 - sustain) * (time - attack) / decay;
  if (time < duration - release) return sustain;
  if (time < duration) return sustain * (1 - (time - (duration - release)) / release);
  return 0;
}

// Generate melody notes
function playNotes(notes, sampleRate, bpm = 120) {
  const beatDuration = 60 / bpm;
  const samples = [];
  
  for (const note of notes) {
    const duration = (note.beats || 1) * beatDuration;
    const freq = note.freq || 0;
    const attack = note.attack || 0.01;
    const decay = note.decay || 0.1;
    const sustain = note.sustain || 0.7;
    const release = note.release || 0.1;
    
    const numSamples = Math.floor(duration * sampleRate);
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const env = envelope(t, attack, decay, sustain, release, duration);
      const wave = freq > 0 ? squareWave(freq, t, env * 0.4) : 0;
      samples.push(wave);
    }
  }
  
  return samples;
}

// Menu theme - cheerful intro
const menuNotes = [
  { freq: 523, beats: 0.5 }, { freq: 659, beats: 0.5 }, { freq: 784, beats: 1 },
  { freq: 659, beats: 0.5 }, { freq: 523, beats: 1 }, { freq: 392, beats: 1 },
  { freq: 440, beats: 0.5 }, { freq: 523, beats: 0.5 }, { freq: 659, beats: 1 },
  { freq: 784, beats: 1.5 },
  // Repeat
  { freq: 523, beats: 0.5 }, { freq: 659, beats: 0.5 }, { freq: 784, beats: 1 },
  { freq: 659, beats: 0.5 }, { freq: 523, beats: 1 }, { freq: 392, beats: 1 },
  { freq: 440, beats: 0.5 }, { freq: 523, beats: 0.5 }, { freq: 392, beats: 1 },
  { freq: 523, beats: 2 },
];

// Battle theme - intense combat
const battleNotes = [
  { freq: 196, beats: 0.25 }, { freq: 196, beats: 0.25 }, { freq: 196, beats: 0.5 },
  { freq: 247, beats: 0.5 }, { freq: 262, beats: 0.5 }, { freq: 294, beats: 0.5 },
  { freq: 247, beats: 1 }, { freq: 196, beats: 1 },
  // Intense section
  { freq: 330, beats: 0.25 }, { freq: 392, beats: 0.25 }, { freq: 440, beats: 0.25 },
  { freq: 392, beats: 0.25 }, { freq: 330, beats: 0.5 }, { freq: 294, beats: 0.5 },
  { freq: 262, beats: 1 }, { freq: 247, beats: 1 },
];

// Victory theme - triumphant
const victoryNotes = [
  { freq: 523, beats: 0.5 }, { freq: 523, beats: 0.5 }, { freq: 523, beats: 1 },
  { freq: 659, beats: 1 }, { freq: 784, beats: 1.5 },
  { freq: 659, beats: 0.5 }, { freq: 784, beats: 2 },
];

// Defeat theme - sad
const defeatNotes = [
  { freq: 392, beats: 1 }, { freq: 349, beats: 1 }, { freq: 311, beats: 1 },
  { freq: 262, beats: 2 }, { freq: 294, beats: 1 }, { freq: 262, beats: 2 },
];

// Overworld theme - adventure exploration
const overworldNotes = [
  { freq: 392, beats: 1 }, { freq: 440, beats: 1 }, { freq: 523, beats: 1 },
  { freq: 440, beats: 0.5 }, { freq: 392, beats: 0.5 }, { freq: 349, beats: 1 },
  { freq: 392, beats: 0.5 }, { freq: 440, beats: 0.5 }, { freq: 523, beats: 1 },
  { freq: 659, beats: 1 }, { freq: 523, beats: 2 },
];

// Generate all music files
const sampleRate = 22050;
const outputDir = '/Users/kenshin/Projects/lennyrpg/public/assets/audio/music';

mkdirSync(outputDir, { recursive: true });

console.log('Generating 8-bit game music...\n');

const tracks = [
  { name: 'menu-theme.wav', notes: menuNotes, bpm: 140 },
  { name: 'battle-theme.wav', notes: battleNotes, bpm: 180 },
  { name: 'victory-fanfare.wav', notes: victoryNotes, bpm: 120 },
  { name: 'defeat-theme.wav', notes: defeatNotes, bpm: 80 },
  { name: 'overworld-theme.wav', notes: overworldNotes, bpm: 100 },
];

for (const track of tracks) {
  console.log(`Generating ${track.name}...`);
  const samples = playNotes(track.notes, sampleRate, track.bpm);
  const wav = createWavFile(samples, sampleRate);
  writeFileSync(join(outputDir, track.name), wav);
  console.log(`  Saved to ${outputDir}/${track.name}`);
}

console.log('\n✓ All music generated!');
console.log('Note: These are WAV files. Convert to OGG using:');
console.log('  ffmpeg -i input.wav -acodec libvorbis output.ogg');
