/**
 * World Configuration
 * Defines multiple maps/worlds that cycle through as player progresses
 */

export interface WorldConfig {
  key: string;           // Map key for Phaser
  tilesetName: string;    // Tileset name in Tiled
  tilesKey: string;       // Texture key for Phaser
  layers: {
    below: string | null;    // Below player layer
    world: string;           // Collision/world layer
    above: string | null;    // Above player layer
    objects: string | null;   // Object layer
  };
  spawnableTileIds?: number[];  // Allowed tile IDs for NPC spawning
  segmentHeight: number;       // Height of each segment (in tiles)
  segmentsPerWorld: number;    // Number of segments per world
  music?: string;              // Background music key
}

// Single map shared across all worlds initially
// Map dimensions: 80x120 tiles, segmentHeight: 40 means 3 segments
export const MAIN_MAP_KEY = 'pokelenny-large-map';

export const WORLD_CONFIGS: WorldConfig[] = [
  // World 1: Tier 1-3
  {
    key: MAIN_MAP_KEY,
    tilesetName: 'tuxmon-sample-32px-extruded',
    tilesKey: 'tiles',
    layers: {
      below: 'Below Player',
      world: 'World',
      above: 'Above Player',
      objects: null
    },
    spawnableTileIds: [149, 150, 151, 173, 175, 198],
    segmentHeight: 40,
    segmentsPerWorld: 3,  // Tier 1, 2, 3
    music: 'overworld'
  },
  // World 2: Tier 4-6 (same map, different visual theme via segment)
  {
    key: MAIN_MAP_KEY,
    tilesetName: 'tuxmon-sample-32px-extruded',
    tilesKey: 'tiles',
    layers: {
      below: 'Below Player',
      world: 'World',
      above: 'Above Player',
      objects: null
    },
    spawnableTileIds: [149, 150, 151, 173, 175, 198],
    segmentHeight: 40,
    segmentsPerWorld: 3,  // Tier 4, 5, 6
    music: 'overworld'
  },
  // World 3: Tier 7-8
  {
    key: MAIN_MAP_KEY,
    tilesetName: 'tuxmon-sample-32px-extruded',
    tilesKey: 'tiles',
    layers: {
      below: 'Below Player',
      world: 'World',
      above: 'Above Player',
      objects: null
    },
    spawnableTileIds: [149, 150, 151, 173, 175, 198],
    segmentHeight: 40,
    segmentsPerWorld: 2,  // Tier 7, 8
    music: 'overworld'
  }
];

/**
 * Get world config by index (cycles through worlds)
 */
export function getWorldConfig(worldIndex: number): WorldConfig {
  const normalizedIndex = ((worldIndex % WORLD_CONFIGS.length) + WORLD_CONFIGS.length) % WORLD_CONFIGS.length;
  return WORLD_CONFIGS[normalizedIndex];
}

/**
 * Get total segments across all worlds
 */
export function getTotalSegments(): number {
  return WORLD_CONFIGS.reduce((sum, world) => sum + world.segmentsPerWorld, 0);
}

/**
 * Get world and segment index for a given level
 * Level is 1-indexed
 */
export function getWorldAndSegmentForLevel(level: number): { worldIndex: number; segmentIndex: number } {
  let remainingLevel = level - 1; // Convert to 0-indexed

  for (let worldIndex = 0; worldIndex < WORLD_CONFIGS.length; worldIndex++) {
    const world = WORLD_CONFIGS[worldIndex];
    if (remainingLevel < world.segmentsPerWorld) {
      return { worldIndex, segmentIndex: remainingLevel };
    }
    remainingLevel -= world.segmentsPerWorld;
  }

  // If beyond configured worlds, cycle back
  const totalConfigured = WORLD_CONFIGS.reduce((sum, w) => sum + w.segmentsPerWorld, 0);
  const cycleLevel = ((level - 1) % totalConfigured) + 1;
  return getWorldAndSegmentForLevel(cycleLevel);
}

/**
 * Get the level number for a given world and segment
 */
export function getLevelForWorldAndSegment(worldIndex: number, segmentIndex: number): number {
  let level = 1;

  for (let w = 0; w < worldIndex; w++) {
    level += WORLD_CONFIGS[w].segmentsPerWorld;
  }

  level += segmentIndex;
  return level;
}
