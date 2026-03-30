/**
 * Advanced Game Music Generator
 * Creates high-quality procedural music for LennyRPG
 * Uses multiple oscillators, ADSR envelopes, and drum synthesis
 */

const fs = require('fs');
const path = require('path');

// Audio context parameters
const SAMPLE_RATE = 44100;

// Helper functions
function createWavHeader(dataLength) {
  const buffer = Buffer.alloc(44);
  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataLength, 4);
  buffer.write('WAVE', 8);
  // fmt chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  // data chunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataLength, 40);
  return buffer;
}

function applyADSR(samples, attack, decay, sustain, release, sampleIndex, noteLength) {
  const totalSamples = samples.length;
  const attackSamples = Math.floor(attack * SAMPLE_RATE);
  const decaySamples = Math.floor(decay * SAMPLE_RATE);
  const releaseSamples = Math.floor(release * SAMPLE_RATE);
  const sustainStart = attackSamples + decaySamples;
  const sustainEnd = totalSamples - releaseSamples;

  for (let i = 0; i < totalSamples; i++) {
    let env = 0;
    if (i < attackSamples) {
      env = i / attackSamples;
    } else if (i < sustainStart) {
      env = 1 - (1 - sustain) * ((i - attackSamples) / decaySamples);
    } else if (i < sustainEnd) {
      env = sustain;
    } else {
      env = sustain * (1 - (i - sustainEnd) / releaseSamples);
    }
    samples[i] *= env;
  }
  return samples;
}

// Oscillators
function sineWave(freq, duration, volume = 0.5) {
  const samples = new Float32Array(Math.floor(duration * SAMPLE_RATE));
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.sin(2 * Math.PI * freq * i / SAMPLE_RATE) * volume;
  }
  return samples;
}

function squareWave(freq, duration, volume = 0.3) {
  const samples = new Float32Array(Math.floor(duration * SAMPLE_RATE));
  for (let i = 0; i < samples.length; i++) {
    const period = SAMPLE_RATE / freq;
    samples[i] = ((i % period) < (period / 2)) ? volume : -volume;
    // Soften the square wave
    samples[i] *= 0.9 + 0.1 * Math.sin(2 * Math.PI * freq * i / SAMPLE_RATE);
  }
  return samples;
}

function triangleWave(freq, duration, volume = 0.4) {
  const samples = new Float32Array(Math.floor(duration * SAMPLE_RATE));
  for (let i = 0; i < samples.length; i++) {
    const period = SAMPLE_RATE / freq;
    const pos = (i % period) / period;
    samples[i] = (pos < 0.5 ? pos * 4 - 1 : 3 - pos * 4) * volume;
  }
  return samples;
}

function sawtoothWave(freq, duration, volume = 0.3) {
  const samples = new Float32Array(Math.floor(duration * SAMPLE_RATE));
  for (let i = 0; i < samples.length; i++) {
    const period = SAMPLE_RATE / freq;
    samples[i] = ((i % period) / period * 2 - 1) * volume;
  }
  return samples;
}

// Add harmonics for richer sound
function harmonizedSquare(freq, duration, volume = 0.25) {
  const samples1 = squareWave(freq, duration, volume);
  const samples2 = squareWave(freq * 2, duration, volume * 0.3);
  const samples3 = sineWave(freq * 3, duration, volume * 0.15);

  for (let i = 0; i < samples1.length; i++) {
    samples1[i] += samples2[i] + samples3[i];
  }
  return samples1;
}

// Percussion
function kickDrum(duration) {
  const samples = new Float32Array(Math.floor(duration * SAMPLE_RATE));
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 150 * Math.exp(-t * 20) + 40;
    const amp = Math.exp(-t * 15);
    samples[i] = Math.sin(2 * Math.PI * freq * t) * amp * 0.8;
  }
  return samples;
}

function snareDrum(duration) {
  const samples = new Float32Array(Math.floor(duration * SAMPLE_RATE));
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const tone = Math.sin(2 * Math.PI * 200 * t) * Math.exp(-t * 30) * 0.4;
    const noise = (Math.random() * 2 - 1) * Math.exp(-t * 20) * 0.5;
    samples[i] = tone + noise;
  }
  return samples;
}

function hihat(duration, open = false) {
  const samples = new Float32Array(Math.floor(duration * SAMPLE_RATE));
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const decay = open ? 8 : 25;
    samples[i] = (Math.random() * 2 - 1) * Math.exp(-t * decay) * 0.3;
  }
  return samples;
}

// Utility functions
function concatenateSamples(...arrays) {
  const totalLength = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const result = new Float32Array(totalLength);
  let offset = 0;
  for (const arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }
  return result;
}

function mixSamples(...arrays) {
  const maxLength = Math.max(...arrays.map(a => a.length));
  const result = new Float32Array(maxLength);
  for (const arr of arrays) {
    for (let i = 0; i < arr.length; i++) {
      result[i] += arr[i];
    }
  }
  // Normalize - avoid spread on large arrays
  let maxVal = 0;
  for (let i = 0; i < result.length; i++) {
    const absVal = Math.abs(result[i]);
    if (absVal > maxVal) maxVal = absVal;
  }
  if (maxVal > 1) {
    const scale = 1 / maxVal;
    for (let i = 0; i < result.length; i++) {
      result[i] *= scale;
    }
  }
  return result;
}

function repeatSamples(samples, times) {
  let result = new Float32Array(0);
  for (let i = 0; i < times; i++) {
    result = concatenateSamples(result, samples);
  }
  return result;
}

function silence(duration) {
  return new Float32Array(Math.floor(duration * SAMPLE_RATE));
}

function note(freq, duration, waveFunc, volume = 0.4) {
  const raw = waveFunc(freq, duration);
  return applyADSR(raw, 0.01, 0.1, 0.7, 0.2, 0, duration);
}

// Music generators
function generateMenuMusic() {
  console.log('Generating menu music...');
  const bpm = 100;
  const beatDuration = 60 / bpm;
  const barDuration = beatDuration * 4;

  // Chord progressions (C major feel)
  const chordProgression = [
    [261.63, 329.63, 392.00], // C major
    [293.66, 369.99, 440.00], // D minor
    [329.63, 415.30, 493.88], // E minor
    [349.23, 440.00, 523.25], // F major
  ];

  // Melody notes (pentatonic for mystical feel)
  const melodyNotes = [
    523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25,
    587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25
  ];

  let music = new Float32Array(0);

  // Loop for ~8 bars
  for (let bar = 0; bar < 8; bar++) {
    let barMusic = new Float32Array(0);

    // Bass line (root notes)
    const bassNotes = [261.63, 293.66, 329.63, 349.23];
    const bassFreq = bassNotes[bar % 4];
    const bassNote = note(bassFreq / 2, beatDuration * 0.9, triangleWave, 0.35);
    const bassRest = silence(beatDuration * 0.1);
    barMusic = concatenateSamples(barMusic, bassNote, bassRest);

    // Pad chord (arpeggiated)
    const chord = chordProgression[bar % 4];
    const eighth = beatDuration / 2;
    for (let i = 0; i < 4; i++) {
      const noteTime = eighth;
      const arpNote1 = note(chord[0] * (i % 2 === 0 ? 1 : 2), noteTime * 0.9, sineWave, 0.15);
      const arpNote2 = note(chord[1] * (i % 2 === 0 ? 1 : 2), noteTime * 0.9, sineWave, 0.12);
      const arpNote3 = note(chord[2] * (i % 2 === 0 ? 1 : 2), noteTime * 0.9, sineWave, 0.1);
      barMusic = concatenateSamples(barMusic, mixSamples(arpNote1, arpNote2, arpNote3));
    }

    // Melody (every 2 bars)
    if (bar % 2 === 0) {
      const sixteenth = beatDuration / 4;
      for (let i = 0; i < 16; i++) {
        const melodyNote = note(melodyNotes[i % melodyNotes.length], sixteenth * 0.8, (f, d) => harmonizedSquare(f, d, 0.3), 0.25);
        barMusic = concatenateSamples(barMusic, melodyNote, silence(sixteenth * 0.2));
      }
    } else {
      barMusic = concatenateSamples(barMusic, silence(barDuration));
    }

    // Soft percussion
    const kick = kickDrum(0.15);
    const hat = hihat(0.1);
    for (let beat = 0; beat < 4; beat++) {
      const offset = beat * beatDuration;
      const paddedBar = concatenateSamples(silence(Math.floor(offset * SAMPLE_RATE)), barMusic);
    }

    // Add ambient percussion
    let percussion = new Float32Array(barMusic.length);
    for (let beat = 0; beat < 4; beat++) {
      const kickPos = Math.floor(beat * beatDuration * SAMPLE_RATE);
      if (kickPos + kick.length < percussion.length) {
        for (let i = 0; i < kick.length; i++) {
          percussion[kickPos + i] += kick[i];
        }
      }
      if (beat % 2 === 1) {
        const hatPos = Math.floor((beat * beatDuration + beatDuration * 0.5) * SAMPLE_RATE);
        if (hatPos + hat.length < percussion.length) {
          for (let i = 0; i < hat.length; i++) {
            percussion[hatPos + i] += hat[i];
          }
        }
      }
    }
    barMusic = mixSamples(barMusic, percussion);

    music = concatenateSamples(music, barMusic);
  }

  // Fade out
  const fadeLength = Math.floor(SAMPLE_RATE * 2);
  for (let i = 0; i < fadeLength && i < music.length; i++) {
    music[music.length - 1 - i] *= (1 - i / fadeLength);
  }

  return music;
}

function generateOverworldMusic() {
  console.log('Generating overworld music...');
  const bpm = 120;
  const beatDuration = 60 / bpm;
  const barDuration = beatDuration * 4;

  // Peaceful exploration theme - G major pentatonic
  const scale = [392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 987.77];

  // Folk-style melody
  const melody = [
    0, 2, 4, 2, 0, 2, 4, 7,
    0, 2, 4, 5, 4, 2, 0, -1
  ];

  // Bass pattern
  const bassPattern = [0, 0, 2, 2, 0, 0, 2, 4];

  let music = new Float32Array(0);

  // Loop for 16 bars
  for (let bar = 0; bar < 16; bar++) {
    let barMusic = new Float32Array(0);

    // Footstep rhythm - steady quarter notes
    const rootFreq = 196.00; // G3
    const bassFreq = rootFreq * (bar % 4 < 2 ? 1 : 1.5);

    // Melody (varied per 4 bars)
    const sixteenth = beatDuration / 4;
    const melodyVariation = bar % 4;
    for (let i = 0; i < 16; i++) {
      let noteIndex = melody[(i + melodyVariation * 2) % melody.length];
      if (noteIndex >= 0 && noteIndex < scale.length) {
        const freq = scale[noteIndex];
        const duration = (i % 4 === 0 && bar % 2 === 0) ? sixteenth * 2 : sixteenth * 0.7;
        const melodyNote = note(freq, duration, (f, d) => harmonizedSquare(f, d, 0.25), 0.2);
        barMusic = concatenateSamples(barMusic, melodyNote, silence(sixteenth * 0.3));
      }
    }

    // Bass (walking bass feel)
    for (let beat = 0; beat < 8; beat++) {
      const bassNote = rootFreq / (bassPattern[beat % 8] === 0 ? 2 : 4);
      const bassSample = note(bassNote, beatDuration / 2 * 0.8, triangleWave, 0.3);
      barMusic = concatenateSamples(barMusic, bassSample, silence(beatDuration / 2 * 0.2));
    }

    // Gentle percussion
    let percussion = new Float32Array(barMusic.length);
    for (let beat = 0; beat < 4; beat++) {
      const hatPos = Math.floor(beat * beatDuration * SAMPLE_RATE);
      const openHat = hihat(0.2, true);
      if (hatPos + openHat.length < percussion.length) {
        for (let i = 0; i < openHat.length; i++) {
          percussion[hatPos + i] += openHat[i];
        }
      }
    }
    barMusic = mixSamples(barMusic, percussion);

    // Nature sounds (simulated with filtered noise)
    if (bar % 8 === 7) {
      const windDuration = barDuration;
      const wind = new Float32Array(Math.floor(windDuration * SAMPLE_RATE));
      for (let i = 0; i < wind.length; i++) {
        const t = i / SAMPLE_RATE;
        wind[i] = (Math.random() * 2 - 1) * Math.exp(-t * 0.5) * 0.05;
      }
      barMusic = concatenateSamples(barMusic.slice(0, barMusic.length - wind.length), wind);
    }

    music = concatenateSamples(music, barMusic);
  }

  return music;
}

function generateBattleMusic() {
  console.log('Generating battle music...');
  const bpm = 140;
  const beatDuration = 60 / bpm;
  const barDuration = beatDuration * 4;

  // Intense battle theme - minor key with driving rhythm
  const bassNotes = [130.81, 155.56, 146.83, 164.81]; // C, Eb, D, Eb minor
  const melodyNotes = [261.63, 311.13, 349.23, 392.00, 349.23, 311.13, 261.63, 233.08];

  let music = new Float32Array(0);

  // Loop for 8 bars of intense battle
  for (let bar = 0; bar < 8; bar++) {
    let barMusic = new Float32Array(0);

    // Heavy bass line
    const bassFreq = bassNotes[bar % 4];
    const bassNote = note(bassFreq, beatDuration * 0.8, sawtoothWave, 0.4);
    barMusic = concatenateSamples(bassNote, bassNote, bassNote, bassNote);

    // Driving drums
    const kick = kickDrum(0.1);
    const snare = snareDrum(0.15);
    const closedHat = hihat(0.08);
    let percussion = new Float32Array(barMusic.length);
    for (let beat = 0; beat < 8; beat++) {
      const eighthDur = beatDuration / 2;
      // Kick on every beat
      const kickPos = Math.floor(beat * eighthDur * SAMPLE_RATE);
      if (kickPos + kick.length < percussion.length) {
        for (let i = 0; i < kick.length; i++) {
          percussion[kickPos + i] += kick[i];
        }
      }
      // Snare on 2 and 6
      if (beat === 2 || beat === 6) {
        const snarePos = Math.floor(beat * eighthDur * SAMPLE_RATE);
        if (snarePos + snare.length < percussion.length) {
          for (let i = 0; i < snare.length; i++) {
            percussion[snarePos + i] += snare[i];
          }
        }
      }
      // Hi-hat on every eighth
      const hatPos = Math.floor(beat * eighthDur * SAMPLE_RATE);
      if (hatPos + closedHat.length < percussion.length) {
        for (let i = 0; i < closedHat.length; i++) {
          percussion[hatPos + i] += closedHat[i];
        }
      }
    }
    barMusic = mixSamples(barMusic, percussion);

    // Aggressive melody (power chords)
    const sixteenth = beatDuration / 4;
    for (let i = 0; i < 16; i++) {
      const melodyIdx = (bar * 2 + i) % melodyNotes.length;
      const freq = melodyNotes[melodyIdx];
      const powerChord = mixSamples(
        note(freq, sixteenth * 0.6, squareWave, 0.2),
        note(freq * 1.5, sixteenth * 0.6, squareWave, 0.15)
      );
      barMusic = concatenateSamples(barMusic, powerChord, silence(sixteenth * 0.4));
    }

    // Build up intensity on bar 4 and 8
    if (bar === 3 || bar === 7) {
      const climax = new Float32Array(Math.floor(barDuration * SAMPLE_RATE));
      for (let i = 0; i < climax.length; i++) {
        climax[i] = Math.sin(2 * Math.PI * 880 * i / SAMPLE_RATE) * Math.exp(-i / climax.length * 10) * 0.3;
      }
      barMusic = concatenateSamples(barMusic, climax);
    }

    music = concatenateSamples(music, barMusic);
  }

  return music;
}

function generateVictoryFanfare() {
  console.log('Generating victory fanfare...');
  const bpm = 160;
  const beatDuration = 60 / bpm;
  const barDuration = beatDuration * 4;

  // HIGH ENERGY victory theme - D major (bright, triumphant)
  const chordProgression = [
    [293.66, 369.99, 440.00], // D major
    [349.23, 440.00, 523.25], // E major
    [392.00, 493.88, 587.33], // F# minor
    [293.66, 369.99, 440.00], // D major (return)
  ];

  // Epic ascending melody
  const epicMelody = [
    587.33, 659.25, 739.99, 783.99, 880.00, 987.77, 1046.50, 1174.66,
    1318.51, 1396.91, 1567.98, 1760.00, 1975.53, 2093.00, 2349.32, 2637.02
  ];

  // 16th note rhythm pattern for intense energy
  const rhythm16 = [1, 0.5, 0.5, 0, 1, 0.5, 0.5, 0, 1, 0.5, 0.5, 0, 1, 1, 0.5, 0];

  let music = new Float32Array(0);

  // === INTRO: Explosive fanfare burst ===
  const introFrequencies = [
    587.33, 739.99, 880.00, 1174.66, // D major arpeggio
    739.99, 880.00, 1046.50, 1396.91, // E major arpeggio
    880.00, 1046.50, 1174.66, 1567.98, // F# minor arpeggio
    1174.66, 1567.98, 1760.00, 2349.32  // D major climax
  ];
  for (let i = 0; i < introFrequencies.length; i++) {
    const freq = introFrequencies[i];
    const duration = beatDuration / 8;
    const introNote = note(freq, duration, (f, d) => squareWave(f, d, 0.5), 0.35);
    const attack = sineWave(freq, duration, 0.3);
    music = concatenateSamples(music, mixSamples(introNote, attack));
  }

  // Short break
  music = concatenateSamples(music, silence(beatDuration / 4));

  // === MAIN SECTION: High-energy loop (4 bars with building intensity) ===
  for (let bar = 0; bar < 4; bar++) {
    let barMusic = new Float32Array(0);
    const intensity = bar / 3; // 0, 0.33, 0.66, 1.0

    // Power bass line with driving rhythm
    const bassFreq = 146.83; // D3
    const sixteenth = beatDuration / 4;
    const eighth = beatDuration / 2;

    // Intense 16th note bass pattern
    const bassPattern = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0];
    for (let i = 0; i < 16; i++) {
      if (bassPattern[i] > 0) {
        const vol = 0.3 + intensity * 0.15;
        const bassNote = note(bassFreq, sixteenth * bassPattern[i] * 0.9, sawtoothWave, vol);
        barMusic = concatenateSamples(barMusic, bassNote, silence(sixteenth * (1 - bassPattern[i]) * 0.9));
      } else {
        barMusic = concatenateSamples(barMusic, silence(sixteenth));
      }
    }

    // Intense drum pattern
    const kick = kickDrum(0.08);
    const snare = snareDrum(0.06);
    const closedHat = hihat(0.03);
    const openHat = hihat(0.04, true);
    let percussion = new Float32Array(barMusic.length);

    // 16th note drum pattern - very intense
    // K=kick, S=snare, H=closed hat, O=open hat
    const drumPattern = 'K H S H K H S O K H S H K S K H';
    const beatDur = beatDuration / 16;

    for (let i = 0; i < drumPattern.length; i += 2) {
      const type = drumPattern[i];
      const pos = Math.floor(i * beatDur * SAMPLE_RATE / 2);
      let sound;
      let vol = 1;

      switch (type) {
        case 'K': sound = kick; vol = 1.2; break;
        case 'S': sound = snare; vol = 1.0; break;
        case 'H': sound = closedHat; vol = 0.7; break;
        case 'O': sound = openHat; vol = 0.8; break;
        default: continue;
      }

      if (pos + sound.length < percussion.length) {
        for (let j = 0; j < sound.length; j++) {
          percussion[pos + j] += sound[j] * vol * (0.7 + intensity * 0.3);
        }
      }
    }
    barMusic = mixSamples(barMusic, percussion);

    // Epic melody line
    const chord = chordProgression[bar % 4];
    for (let i = 0; i < 16; i++) {
      if (rhythm16[i] > 0) {
        const melodyIdx = (bar * 4 + i) % epicMelody.length;
        const freq = epicMelody[melodyIdx] * (chord[i % 3] / 440);
        const vol = 0.25 + intensity * 0.1;
        const melodyNote = note(freq, sixteenth * rhythm16[i] * 1.2, (f, d) => harmonizedSquare(f, d, 0.4), vol);
        barMusic = concatenateSamples(barMusic, melodyNote, silence(sixteenth * (1 - rhythm16[i]) * 1.2));
      } else {
        barMusic = concatenateSamples(barMusic, silence(sixteenth));
      }
    }

    // Power chord stabs on off-beats for extra energy
    if (bar >= 2) {
      const stabPattern = [0, 0, 1, 0, 0, 1, 0, 0];
      for (let i = 0; i < 8; i++) {
        if (stabPattern[i] > 0) {
          const stabFreq = chord[i % 2 === 0 ? 0 : 1];
          const stab = mixSamples(
            note(stabFreq, eighth * 0.7, sawtoothWave, 0.2),
            note(stabFreq * 2, eighth * 0.7, squareWave, 0.15)
          );
          barMusic = concatenateSamples(barMusic, stab, silence(eighth * 0.3));
        } else {
          barMusic = concatenateSamples(barMusic, silence(eighth));
        }
      }
    }

    music = concatenateSamples(music, barMusic);
  }

  // === BUILD-UP: Tension before climax ===
  let buildup = new Float32Array(0);
  const buildNotes = [293.66, 293.66, 293.66, 349.23, 392.00, 440.00];

  for (let i = 0; i < buildNotes.length; i++) {
    const freq = buildNotes[i];
    const dur = beatDuration / 4 * (i === 5 ? 1.5 : 1);
    const buildNote = note(freq, dur, sawtoothWave, 0.25 + i * 0.05);
    buildup = concatenateSamples(buildup, buildNote);
  }

  // Drum roll
  const rollKick = kickDrum(0.05);
  for (let i = 0; i < 8; i++) {
    const pos = Math.floor(i * beatDuration / 8 * SAMPLE_RATE);
    if (pos + rollKick.length < buildup.length) {
      for (let j = 0; j < rollKick.length; j++) {
        buildup[pos + j] += rollKick[j] * (0.5 + i * 0.1);
      }
    }
  }
  music = concatenateSamples(music, buildup);

  // === CLIMAX: Maximum energy finale ===
  // Explosive drum fill
  const climaxKick = kickDrum(0.06);
  const climaxSnare = snareDrum(0.05);
  const climaxHat = hihat(0.03);
  let climaxDrums = new Float32Array(Math.floor(beatDuration * 2 * SAMPLE_RATE));
  for (let i = 0; i < 16; i++) {
    const pos = Math.floor(i * beatDuration / 16 * SAMPLE_RATE);
    const drum = i % 4 === 0 ? climaxSnare : i % 2 === 0 ? climaxKick : climaxHat;
    if (pos + drum.length < climaxDrums.length) {
      for (let j = 0; j < drum.length; j++) {
        climaxDrums[pos + j] += drum[j];
      }
    }
  }

  // Power chord blasts
  const powerChords = [293.66, 349.23, 392.00, 440.00, 293.66];
  let climaxMusic = new Float32Array(0);

  for (const root of powerChords) {
    const powerChord = mixSamples(
      note(root, beatDuration * 0.8, sawtoothWave, 0.35),
      note(root * 1.5, beatDuration * 0.8, squareWave, 0.25),
      note(root * 2, beatDuration * 0.8, triangleWave, 0.2)
    );
    climaxMusic = concatenateSamples(climaxMusic, powerChord, silence(beatDuration * 0.2));
  }

  climaxMusic = mixSamples(climaxMusic, climaxDrums);

  // Final rising intensity
  const finaleNotes = [587.33, 739.99, 880.00, 1046.50, 1318.51, 1567.98, 1975.53, 2349.32, 2637.02, 3135.96];
  for (let i = 0; i < finaleNotes.length; i++) {
    const freq = finaleNotes[i];
    const dur = beatDuration / 4 * (1 + i * 0.1);
    const noteSustain = 1.5 - i * 0.08;
    const finaleNote = mixSamples(
      note(freq, dur, squareWave, 0.35),
      note(freq * 2, dur, sineWave, 0.2)
    );
    climaxMusic = concatenateSamples(climaxMusic, finaleNote);
  }

  // Ultimate D major power chord
  const ultimateChord = mixSamples(
    note(293.66, beatDuration * 4, sawtoothWave, 0.4),
    note(369.99, beatDuration * 4, sawtoothWave, 0.35),
    note(440.00, beatDuration * 4, sawtoothWave, 0.3),
    note(587.33, beatDuration * 4, triangleWave, 0.25),
    note(739.99, beatDuration * 4, sineWave, 0.2),
    note(880.00, beatDuration * 4, sineWave, 0.15)
  );
  climaxMusic = concatenateSamples(climaxMusic, ultimateChord);

  music = concatenateSamples(music, climaxMusic);

  return music;
}

function generateDefeatMusic() {
  console.log('Generating defeat music...');
  const bpm = 60;
  const beatDuration = 60 / bpm;

  // Sad, dramatic defeat theme - minor key, slow tempo
  const sadMelody = [
    392.00, 369.99, 349.23, 329.63, // G F E D
    311.13, 293.66, 261.63, 246.94  // D C Bb A
  ];

  let music = new Float32Array(0);

  // Slow, melancholic melody (4 bars)
  for (let bar = 0; bar < 4; bar++) {
    for (let i = 0; i < 8; i++) {
      const freq = sadMelody[i] * (bar < 2 ? 1 : 0.8);
      const duration = beatDuration * (i === 0 || i === 4 ? 1.5 : 0.75);
      const noteSample = note(freq, duration, (f, d) => sineWave(f, d, 0.4), 0.3);
      music = concatenateSamples(music, noteSample, silence(beatDuration * 0.2));
    }
  }

  // Diminished chord descent
  const dimChord = mixSamples(
    note(233.08, beatDuration * 4, sineWave, 0.2), // A
    note(277.18, beatDuration * 4, sineWave, 0.18), // C#
    note(349.23, beatDuration * 4, sineWave, 0.15)  // F
  );
  music = concatenateSamples(music, dimChord);

  // Final fading note
  const fadeNote = note(196.00, beatDuration * 4, sineWave, 0.4);
  music = concatenateSamples(music, fadeNote);

  // Long fade out
  const fadeLength = Math.floor(SAMPLE_RATE * 3);
  for (let i = 0; i < fadeLength && i < music.length; i++) {
    music[music.length - 1 - i] *= (1 - i / fadeLength);
  }

  return music;
}

// Save to WAV file
function saveWav(filename, samples) {
  // Convert Float32 to 16-bit PCM
  const int16Buffer = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    const int16 = Math.round(clamped * 32767);
    int16Buffer.writeInt16LE(int16, i * 2);
  }
  const header = createWavHeader(int16Buffer.length);
  const wav = Buffer.concat([header, int16Buffer]);
  fs.writeFileSync(filename, wav);
  console.log(`Saved: ${filename} (${(wav.length / 1024).toFixed(1)} KB)`);
}

// Main
const outputDir = path.join(__dirname, 'public', 'assets', 'audio', 'music');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

console.log('=== LennyRPG Music Generator ===\n');

saveWav(path.join(outputDir, 'menu-theme.wav'), generateMenuMusic());
saveWav(path.join(outputDir, 'overworld-theme.wav'), generateOverworldMusic());
saveWav(path.join(outputDir, 'battle-theme.wav'), generateBattleMusic());
saveWav(path.join(outputDir, 'victory-fanfare.wav'), generateVictoryFanfare());
saveWav(path.join(outputDir, 'defeat-theme.wav'), generateDefeatMusic());

console.log('\n=== Done! ===');
