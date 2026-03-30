import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

// Suno API endpoints (unofficial)
const SUNO_API_BASE = 'https://studio-api.suno.ai';
const API_KEY = 'op_mncxp7ngCrv4HdwwNTJjJPoHdrdLks4';

const headers = {
  'Authorization': `Bearer ${API_KEY}`,
  'Content-Type': 'application/json',
};

// Music prompts for each game theme
const musicPrompts = [
  {
    name: 'menu-theme',
    prompt: 'Retro 8-bit game menu music, cheerful and inviting, pixel art style, Nintendo sound chip, loopable, 90 seconds, upbeat intro melody with simple chord progression'
  },
  {
    name: 'overworld-theme', 
    prompt: 'Retro 8-bit adventure exploration music, open world discovery feel, pixel RPG overworld, Nintendo SNES style, peaceful yet exciting, loopable, 90 seconds'
  },
  {
    name: 'battle-theme',
    prompt: 'Retro 8-bit battle music, intense exciting combat, pixel RPG fighting, NES chiptune, dramatic battle theme, loopable, 90 seconds'
  },
  {
    name: 'victory-theme',
    prompt: 'Retro 8-bit victory fanfare, triumphant win celebration, pixel game success, short triumphant melody, Nintendo victory jingle style, 30 seconds'
  },
  {
    name: 'defeat-theme',
    prompt: 'Retro 8-bit defeat music, sad game over, pixel RPG failure, short somber melody, NES style sad tune, 20 seconds'
  }
];

async function generateMusic(prompt) {
  try {
    console.log(`Generating: ${prompt.name}...`);
    
    // Try Suno API
    const response = await fetch(`${SUNO_API_BASE}/api/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt: prompt.prompt,
        duration: 30,
        model: 'chirp-3.5'
      })
    });
    
    if (!response.ok) {
      throw new Error(`Suno API error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`Generated: ${prompt.name}`, data);
    return data;
  } catch (error) {
    console.error(`Failed to generate ${prompt.name}:`, error.message);
    return null;
  }
}

// Test API connection first
async function testConnection() {
  try {
    const response = await fetch(`${SUNO_API_BASE}/api/info`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`
      }
    });
    console.log('Connection test:', response.status);
    const data = await response.json();
    console.log('API Info:', data);
    return true;
  } catch (error) {
    console.error('Connection failed:', error.message);
    return false;
  }
}

// Main
console.log('Testing Suno API connection...');
testConnection().then(connected => {
  if (connected) {
    console.log('\nGenerating music...');
    musicPrompts.forEach(prompt => generateMusic(prompt));
  } else {
    console.log('\nSuno API not accessible. Use alternative method.');
  }
});
