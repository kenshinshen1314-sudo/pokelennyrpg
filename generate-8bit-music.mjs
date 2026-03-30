/**
 * 8-bit Chiptune Music Generator
 * Uses Web Audio API concepts to generate NES-style game music
 */

// Note frequencies (Hz)
const NOTES = {
  'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00,
  'A3': 220.00, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63,
  'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25,
  'REST': 0
};

// Simple square wave generator using Web Audio API concepts
function createWavePCM(frequency, duration, sampleRate = 44100) {
  const samples = Math.floor(sampleRate * duration);
  const buffer = Buffer.alloc(samples * 2); // 16-bit mono
  
  for (let i = 0; i < samples; i++) {
    // Square wave approximation
    const t = i / sampleRate;
    const wave = Math.sign(Math.sin(2 * Math.PI * frequency * t));
    const amplitude = 0.3 * Math.exp(-t * 2); // Envelope
    const sample = Math.floor(wave * amplitude * 32767);
    buffer.writeInt16LE(sample, i * 2);
  }
  return buffer;
}

// Generate a simple melody pattern
function generateMelody(notes, tempo = 120) {
  const beatDuration = 60 / tempo;
  const samples = [];
  
  notes.forEach(note => {
    const duration = note.duration || beatDuration;
    if (note.freq > 0) {
      samples.push(...createWavePCM(note.freq, duration).split(''));
    } else {
      // Rest
      const restSamples = Math.floor(44100 * duration);
      samples.push(...Buffer.alloc(restSamples * 2).split(''));
    }
  });
  
  return Buffer.from(samples);
}

// Music patterns
const menuMelody = [
  { freq: 523.25, duration: 0.2 }, { freq: 659.25, duration: 0.2 },
  { freq: 783.99, duration: 0.4 }, { freq: 659.25, duration: 0.2 },
  { freq: 523.25, duration: 0.4 }, { freq: 392.00, duration: 0.4 },
  { freq: 440.00, duration: 0.2 }, { freq: 523.25, duration: 0.2 },
  { freq: 659.25, duration: 0.4 }, { freq: 783.99, duration: 0.6 }
];

const battleMelody = [
  { freq: 392.00, duration: 0.1 }, { freq: 392.00, duration: 0.1 },
  { freq: 392.00, duration: 0.2 }, { freq: 311.13, duration: 0.2 },
  { freq: 349.23, duration: 0.2 }, { freq: 392.00, duration: 0.2 },
  { freq: 311.13, duration: 0.4 }, { freq: 261.63, duration: 0.4 }
];

const victoryMelody = [
  { freq: 523.25, duration: 0.15 }, { freq: 523.25, duration: 0.15 },
  { freq: 523.25, duration: 0.3 }, { freq: 659.25, duration: 0.3 },
  { freq: 783.99, duration: 0.6 }
];

const defeatMelody = [
  { freq: 392.00, duration: 0.3 }, { freq: 349.23, duration: 0.3 },
  { freq: 311.13, duration: 0.3 }, { freq: 261.63, duration: 0.6 }
];

console.log('8-bit music generator ready!');
console.log('This script generates simple melodies.');
console.log('For full audio files, we need a different approach.');
console.log('\nOptions:');
console.log('1. Use a free chiptune generator like BeepBox.co');
console.log('2. Use Suno/Udio with browser automation');
console.log('3. Use a Node.js audio library');
