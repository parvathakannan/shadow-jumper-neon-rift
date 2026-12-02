/**
 * levels.js
 * Six handcrafted, playable levels with increasing difficulty, moving platforms,
 * plasma spikes, timed rift challenges, and mirrored shadow switch puzzles.
 */

window.ShadowLevels = (function () {
  const LEVELS = [
    {
      id: 1,
      name: 'Neon Awakening',
      difficulty: 'Tutorial',
      description: 'Learn the Mirrored Shadow mechanic: move Right to guide your Shadow Left onto the Pink Switch.',
      hint: 'Move Right (D / →) to guide your blue Shadow Left onto the Pink Switch, then enter the Portal!',
      worldWidth: 1200,
      worldHeight: 675,
      timeLimit: null,
      parTime: 25,
      playerSpawn: { x: 140, y: 534 },
      shadowSpawn: { x: 1028, y: 534 },
      platforms: [
        // Main base floor
        { x: 0, y: 580, w: 1200, h: 95 },
        // Left step platforms for player
        { x: 240, y: 510, w: 140, h: 20 },
        { x: 410, y: 472, w: 140, h: 22 },
        // Center-right elevated switch platform for shadow
        { x: 580, y: 472, w: 160, h: 22 },
        { x: 800, y: 510, w: 140, h: 20 },
        // Right portal platform
        { x: 980, y: 460, w: 170, h: 24 }
      ],
      spikes: [],
      switches: [
        { x: 638, y: 458, width: 44, height: 14 }
      ],
      portal: { x: 1046, y: 386, width: 48, height: 74 }
    },
    {
      id: 2,
      name: 'Twin Spires',
      difficulty: 'Easy',
      description: 'Leap over plasma spikes simultaneously and climb mirrored tiers to reach the upper rift switch.',
      hint: 'Jump over the plasma spikes in sync and climb to the upper center ledge!',
      worldWidth: 1300,
      worldHeight: 675,
      timeLimit: null,
      parTime: 32,
      playerSpawn: { x: 100, y: 534 },
      shadowSpawn: { x: 1168, y: 534 },
      platforms: [
        // Floors with central gaps
        { x: 0, y: 580, w: 460, h: 95 },
        { x: 530, y: 580, w: 240, h: 95 },
        { x: 840, y: 580, w: 460, h: 95 },
        // Left ascent (non-overlapping tiers)
        { x: 240, y: 495, w: 140, h: 20 },
        { x: 400, y: 415, w: 150, h: 20 },
        // Right ascent (mirrored with Left ascent)
        { x: 888, y: 495, w: 140, h: 20 },
        { x: 718, y: 415, w: 150, h: 20 },
        // Upper center switch platform (no overhang over Tier 2)
        { x: 580, y: 340, w: 140, h: 20 },
        // Right portal spire
        { x: 960, y: 395, w: 180, h: 22 }
      ],
      spikes: [
        { x: 300, y: 564, w: 64, h: 16 },
        { x: 936, y: 564, w: 64, h: 16 }
      ],
      switches: [
        { x: 628, y: 326, width: 44, height: 14 }
      ],
      portal: { x: 1070, y: 321, width: 48, height: 74 }
    },
    {
      id: 3,
      name: 'Kinetic Drift',
      difficulty: 'Medium',
      description: 'Ride horizontal shuttles and vertical elevators across a wide scrolling rift sector.',
      hint: 'Cross the moving shuttles to the center island, then ride the elevator while guiding Shadow left!',
      worldWidth: 1500,
      worldHeight: 675,
      timeLimit: null,
      parTime: 40,
      playerSpawn: { x: 120, y: 534 },
      shadowSpawn: { x: 1348, y: 534 },
      platforms: [
        { x: 0, y: 580, w: 380, h: 95 },
        { x: 640, y: 540, w: 220, h: 135 },
        { x: 1120, y: 580, w: 380, h: 95 },
        // Left & Right horizontal shuttles
        { x: 400, y: 530, w: 130, h: 20, moveType: 'horizontal', rangeX: 110, speed: 1.55 },
        { x: 970, y: 530, w: 130, h: 20, moveType: 'horizontal', rangeX: -110, speed: 1.55 },
        // Right elevator for player ascent
        { x: 890, y: 470, w: 130, h: 20, moveType: 'vertical', rangeY: -110, speed: 1.5 },
        // Left mid platforms for shadow to climb to switch
        { x: 450, y: 450, w: 160, h: 20 },
        { x: 260, y: 370, w: 170, h: 20 },
        // Upper right platforms for player to reach portal
        { x: 1050, y: 360, w: 140, h: 20 },
        { x: 1230, y: 320, w: 180, h: 22 }
      ],
      spikes: [
        { x: 240, y: 564, w: 48, h: 16 },
        { x: 1212, y: 564, w: 48, h: 16 }
      ],
      switches: [
        { x: 324, y: 356, width: 44, height: 14 }
      ],
      portal: { x: 1300, y: 246, width: 48, height: 74 }
    },
    {
      id: 4,
      name: 'Chrono Rift',
      difficulty: 'Challenging',
      description: 'Beat the 50-second Rift Collapse timer across spike-guarded bridges and high-altitude ledges.',
      hint: 'Timed Challenge (50s)! Meet at the center bridge, then climb opposite towers!',
      worldWidth: 1500,
      worldHeight: 675,
      timeLimit: 50,
      parTime: 35,
      playerSpawn: { x: 100, y: 534 },
      shadowSpawn: { x: 1368, y: 534 },
      platforms: [
        { x: 0, y: 580, w: 340, h: 95 },
        { x: 410, y: 520, w: 220, h: 155 },
        { x: 870, y: 520, w: 220, h: 155 },
        { x: 1160, y: 580, w: 340, h: 95 },
        // Shared center bridge
        { x: 640, y: 440, w: 220, h: 20 },
        // Left high switch platform
        { x: 350, y: 355, w: 200, h: 20 },
        // Right climb & portal tower
        { x: 940, y: 355, w: 200, h: 20 },
        { x: 1210, y: 280, w: 200, h: 22 }
      ],
      spikes: [
        { x: 500, y: 504, w: 48, h: 16 },
        { x: 952, y: 504, w: 48, h: 16 }
      ],
      switches: [
        { x: 428, y: 341, width: 44, height: 14 }
      ],
      portal: { x: 1290, y: 206, width: 48, height: 74 }
    },
    {
      id: 5,
      name: 'Rift Paradox',
      difficulty: 'Hard',
      description: 'Dual Pink Switches! Guide your Shadow right first, then swing left to unlock the upper portal.',
      hint: 'Activate BOTH Pink Switches (Right sector first, then Upper-Left) before riding the shuttle!',
      worldWidth: 1600,
      worldHeight: 675,
      timeLimit: null,
      parTime: 48,
      playerSpawn: { x: 100, y: 534 },
      shadowSpawn: { x: 1468, y: 534 },
      platforms: [
        { x: 0, y: 580, w: 420, h: 95 },
        { x: 1180, y: 580, w: 420, h: 95 },
        // Lower mid steps
        { x: 460, y: 510, w: 160, h: 20 },
        { x: 980, y: 500, w: 160, h: 20 },
        // Center bridge (symmetric around mirror axis)
        { x: 660, y: 430, w: 280, h: 20 },
        // Upper-left switch deck & upper-right bridge
        { x: 440, y: 350, w: 170, h: 20 },
        { x: 990, y: 360, w: 170, h: 20 },
        // Moving shuttle to final portal
        { x: 1180, y: 340, w: 120, h: 20, moveType: 'horizontal', rangeX: 70, speed: 1.7 },
        { x: 1360, y: 300, w: 200, h: 22 }
      ],
      spikes: [
        { x: 260, y: 564, w: 48, h: 16 },
        { x: 1292, y: 564, w: 48, h: 16 }
      ],
      switches: [
        { x: 1038, y: 486, width: 44, height: 14 },
        { x: 468, y: 336, width: 44, height: 14 }
      ],
      portal: { x: 1440, y: 226, width: 48, height: 74 }
    },
    {
      id: 6,
      name: 'Core Singularity',
      difficulty: 'Master',
      description: 'Final Gauntlet: 65-second countdown, dual switches, elevators, shuttles, and plasma traps.',
      hint: 'Final Sector (65s)! Hit Switch 1 at Mid-Right, ride the center elevator for Switch 2, then breach the Portal!',
      worldWidth: 1800,
      worldHeight: 675,
      timeLimit: 65,
      parTime: 50,
      playerSpawn: { x: 90, y: 534 },
      shadowSpawn: { x: 1678, y: 534 },
      platforms: [
        { x: 0, y: 580, w: 360, h: 95 },
        { x: 1440, y: 580, w: 360, h: 95 },
        // Moving entry shuttles
        { x: 380, y: 525, w: 130, h: 20, moveType: 'horizontal', rangeX: 100, speed: 1.85 },
        { x: 1290, y: 525, w: 130, h: 20, moveType: 'horizontal', rangeX: -100, speed: 1.85 },
        // Mid islands
        { x: 580, y: 470, w: 190, h: 22 },
        { x: 1030, y: 470, w: 190, h: 22 },
        // Shared center elevator
        { x: 825, y: 410, w: 150, h: 20, moveType: 'vertical', rangeY: -95, speed: 1.6 },
        // Upper wing decks
        { x: 520, y: 290, w: 190, h: 20 },
        { x: 1090, y: 290, w: 190, h: 20 },
        // Final moving bridge & portal spire
        { x: 1330, y: 250, w: 130, h: 20, moveType: 'horizontal', rangeX: 80, speed: 1.75 },
        { x: 1540, y: 210, w: 200, h: 24 }
      ],
      spikes: [
        { x: 220, y: 564, w: 48, h: 16 },
        { x: 1532, y: 564, w: 48, h: 16 }
      ],
      switches: [
        { x: 1103, y: 456, width: 44, height: 14 },
        { x: 593, y: 276, width: 44, height: 14 }
      ],
      portal: { x: 1620, y: 136, width: 48, height: 74 }
    }
  ];

  function getCount() {
    return LEVELS.length;
  }

  function getAllMeta() {
    return LEVELS.map((lvl) => ({
      id: lvl.id,
      name: lvl.name,
      difficulty: lvl.difficulty,
      description: lvl.description,
      timeLimit: lvl.timeLimit
    }));
  }

  function cloneLevel(index) {
    const src = LEVELS[index];
    if (!src) return null;

    return {
      id: src.id,
      name: src.name,
      difficulty: src.difficulty,
      description: src.description,
      hint: src.hint,
      worldWidth: src.worldWidth,
      worldHeight: src.worldHeight,
      timeLimit: src.timeLimit,
      parTime: src.parTime,
      playerSpawn: { ...src.playerSpawn },
      shadowSpawn: { ...src.shadowSpawn },
      platforms: src.platforms.map((p) => ({
        ...p,
        baseX: p.x,
        baseY: p.y,
        dx: 0,
        dy: 0
      })),
      spikes: src.spikes.map((s) => ({ ...s })),
      switches: src.switches.map((sw, idx) => ({
        ...sw,
        id: idx + 1,
        activated: false,
        pulse: 0
      })),
      portal: {
        ...src.portal,
        isOpen: false,
        openAnim: 0
      }
    };
  }

  return {
    getCount,
    getAllMeta,
    cloneLevel
  };
})();
