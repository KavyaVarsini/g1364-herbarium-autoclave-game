(function (global) {
  'use strict';

  const LEVELS = [
    {
      id: 1,
      code: 'L1',
      title: 'Botanical Initiation',
      difficulty: 'Easy',
      subtitle: 'Single-chamber pressure alignment',
      objective: 'Bring Chamber I into its safe pressure band (65–95 kPa) and hold until sterilization finishes.',
      tutorialHints: [
        'Use + / - valves (or Up / Down) to adjust chamber pressure into the green zone.',
        'Hold steady inside 65–95 kPa to sterilize the pressed fern before spores build up.'
      ],
      timeLimit: null,
      tide: {
        enabled: true,
        initialPhase: 'EBB',
        ebbDuration: 22,
        floodDuration: 22,
        strength: 0.85,
        unpredictable: false
      },
      contamination: {
        baseRate: 0.36,
        sporeCount: 16,
        sporeSpeed: 38
      },
      hasCentralValve: false,
      hasEmergencyValve: false,
      maxActiveBarriers: 0,
      pipes: [],
      chambers: [
        {
          id: 'c1',
          label: 'I',
          specimenName: 'Dryopteris Fern',
          specimenType: 'fern',
          initialPressure: 32,
          safeMin: 65,
          safeMax: 95,
          criticalMax: 140,
          ebbDrift: -1.1,
          floodDrift: 1.2,
          sterilizeDuration: 13,
          sealed: true
        }
      ]
    },
    {
      id: 2,
      code: 'L2',
      title: 'Divided Conservatory',
      difficulty: 'Easy–Medium',
      subtitle: 'Dual lanes & alternating tidal currents',
      objective: 'Sterilize both chambers while adapting valves to alternating Ebb and Flood tide reversals.',
      tutorialHints: [
        'Ebb and Flood tides push opposite pressure drifts on Chambers I and II.',
        'Watch the tide countdown bar and pre-adjust your valves before the current flips.'
      ],
      timeLimit: 95,
      tide: {
        enabled: true,
        initialPhase: 'EBB',
        ebbDuration: 12,
        floodDuration: 12,
        strength: 1.05,
        unpredictable: false
      },
      contamination: {
        baseRate: 0.72,
        sporeCount: 30,
        sporeSpeed: 54
      },
      hasCentralValve: false,
      hasEmergencyValve: false,
      maxActiveBarriers: 0,
      pipes: [],
      chambers: [
        {
          id: 'c1',
          label: 'I',
          specimenName: 'Rosa Gallica',
          specimenType: 'rose',
          initialPressure: 34,
          safeMin: 60,
          safeMax: 90,
          criticalMax: 140,
          ebbDrift: -2.4,
          floodDrift: 2.6,
          sterilizeDuration: 22,
          sealed: true
        },
        {
          id: 'c2',
          label: 'II',
          specimenName: 'Lavandula Sprig',
          specimenType: 'lavender',
          initialPressure: 44,
          safeMin: 75,
          safeMax: 105,
          criticalMax: 140,
          ebbDrift: 2.5,
          floodDrift: -2.4,
          sterilizeDuration: 22,
          sealed: true
        }
      ]
    },
    {
      id: 3,
      code: 'L3',
      title: 'Tidal Pressure Chambers',
      difficulty: 'Medium',
      subtitle: 'Interconnected manifold & central regulator',
      objective: 'Coordinate all three linked chambers using the Central Regulator without overpressurizing Chamber I.',
      tutorialHints: [
        'Use the Central Regulator (ISOLATED / EQUALIZE / BIAS) to route pressure across copper pipes.',
        'Isolate pipes once a chamber locks into its safe zone so neighbors do not pull it off-target.'
      ],
      timeLimit: 105,
      tide: {
        enabled: true,
        initialPhase: 'FLOOD',
        ebbDuration: 10.5,
        floodDuration: 10.5,
        strength: 1.18,
        unpredictable: false
      },
      contamination: {
        baseRate: 0.65,
        sporeCount: 40,
        sporeSpeed: 60
      },
      hasCentralValve: true,
      initialCentralMode: 'EQUALIZE',
      hasEmergencyValve: false,
      maxActiveBarriers: 0,
      pipes: [
        [0, 1, 0.11],
        [1, 2, 0.11]
      ],
      chambers: [
        {
          id: 'c1',
          label: 'I',
          specimenName: 'Ginkgo Biloba',
          specimenType: 'ginkgo',
          initialPressure: 48,
          safeMin: 55,
          safeMax: 85,
          criticalMax: 135,
          ebbDrift: -2.7,
          floodDrift: 2.9,
          sterilizeDuration: 24,
          sealed: true
        },
        {
          id: 'c2',
          label: 'II',
          specimenName: 'Camellia Leaf',
          specimenType: 'camellia',
          initialPressure: 36,
          safeMin: 70,
          safeMax: 100,
          criticalMax: 140,
          ebbDrift: 1.8,
          floodDrift: -1.9,
          sterilizeDuration: 24,
          sealed: true
        },
        {
          id: 'c3',
          label: 'III',
          specimenName: 'Eucalyptus',
          specimenType: 'eucalyptus',
          initialPressure: 30,
          safeMin: 85,
          safeMax: 115,
          criticalMax: 145,
          ebbDrift: 2.9,
          floodDrift: -2.7,
          sterilizeDuration: 24,
          sealed: true
        }
      ]
    },
    {
      id: 4,
      code: 'L4',
      title: 'Spore Containment Protocol',
      difficulty: 'Medium–Hard',
      subtitle: 'Sequenced sterilization, barriers & emergency blow-off',
      objective: 'Seal exposed trays, shield against spore drift, and sterilize Chambers I -> II -> III in order.',
      tutorialHints: [
        'Exposed trays (II & III) leak high contamination—seal them (click Seal or press E) right away.',
        'Move the Containment Barrier to the lane facing incoming spores, and use Emergency Release if pressures surge.'
      ],
      timeLimit: 115,
      tide: {
        enabled: true,
        initialPhase: 'EBB',
        ebbDuration: 9.5,
        floodDuration: 9.5,
        strength: 1.25,
        unpredictable: false
      },
      contamination: {
        baseRate: 0.78,
        sporeCount: 50,
        sporeSpeed: 68
      },
      hasCentralValve: false,
      hasEmergencyValve: true,
      emergencyCooldown: 8.0,
      maxActiveBarriers: 1,
      pipes: [],
      chambers: [
        {
          id: 'c1',
          label: 'I',
          specimenName: 'Stage 1 · Maidenhair',
          specimenType: 'fern',
          initialPressure: 42,
          safeMin: 60,
          safeMax: 90,
          criticalMax: 140,
          ebbDrift: -2.8,
          floodDrift: 3.1,
          sterilizeDuration: 14,
          sealed: true,
          sequenceOrder: 1
        },
        {
          id: 'c2',
          label: 'II',
          specimenName: 'Stage 2 · Nightshade',
          specimenType: 'orchid',
          initialPressure: 36,
          safeMin: 72,
          safeMax: 102,
          criticalMax: 140,
          ebbDrift: 2.4,
          floodDrift: -2.7,
          sterilizeDuration: 14,
          sealed: false,
          sequenceOrder: 2
        },
        {
          id: 'c3',
          label: 'III',
          specimenName: 'Stage 3 · White Lotus',
          specimenType: 'lotus',
          initialPressure: 28,
          safeMin: 84,
          safeMax: 114,
          criticalMax: 145,
          ebbDrift: -3.0,
          floodDrift: 3.2,
          sterilizeDuration: 14,
          sealed: false,
          sequenceOrder: 3
        }
      ]
    },
    {
      id: 5,
      code: 'L5',
      title: 'Grand Herbarium: Final Sterilization',
      difficulty: 'Hard',
      subtitle: 'Four-chamber master protocol under erratic tides',
      objective: 'Master all four interconnected chambers, unpredictable tides, and dual barriers before time expires.',
      tutorialHints: [
        'Seal exposed Chambers III & IV immediately and deploy both Containment Barriers onto windward lanes.',
        'Balance the Central Regulator across all 4 chambers and keep Emergency Release ready for sudden tide flips.'
      ],
      timeLimit: 150,
      tide: {
        enabled: true,
        initialPhase: 'EBB',
        ebbDuration: 11.0,
        floodDuration: 11.0,
        strength: 1.15,
        unpredictable: true,
        jitterRange: 2.0,
        seed: 91364
      },
      contamination: {
        baseRate: 0.56,
        sporeCount: 64,
        sporeSpeed: 76
      },
      hasCentralValve: true,
      initialCentralMode: 'EQUALIZE',
      hasEmergencyValve: true,
      emergencyCooldown: 7.5,
      maxActiveBarriers: 2,
      pipes: [
        [0, 1, 0.085],
        [1, 2, 0.085],
        [2, 3, 0.085]
      ],
      chambers: [
        {
          id: 'c1',
          label: 'I',
          specimenName: 'Monstera Frond',
          specimenType: 'fern',
          initialPressure: 44,
          safeMin: 56,
          safeMax: 86,
          criticalMax: 140,
          ebbDrift: -2.7,
          floodDrift: 2.8,
          sterilizeDuration: 18,
          sealed: true
        },
        {
          id: 'c2',
          label: 'II',
          specimenName: 'Crimson Rosa',
          specimenType: 'rose',
          initialPressure: 38,
          safeMin: 68,
          safeMax: 98,
          criticalMax: 142,
          ebbDrift: 2.5,
          floodDrift: -2.6,
          sterilizeDuration: 18,
          sealed: true
        },
        {
          id: 'c3',
          label: 'III',
          specimenName: 'Moon Orchid',
          specimenType: 'orchid',
          initialPressure: 32,
          safeMin: 80,
          safeMax: 110,
          criticalMax: 146,
          ebbDrift: -2.6,
          floodDrift: 2.7,
          sterilizeDuration: 18,
          sealed: false
        },
        {
          id: 'c4',
          label: 'IV',
          specimenName: 'Sacred Lotus',
          specimenType: 'lotus',
          initialPressure: 26,
          safeMin: 90,
          safeMax: 120,
          criticalMax: 148,
          ebbDrift: 2.8,
          floodDrift: -2.8,
          sterilizeDuration: 18,
          sealed: false
        }
      ]
    }
  ];

  function getLevelConfig(levelId) {
    const found = LEVELS.find((l) => l.id === Number(levelId));
    return found ? JSON.parse(JSON.stringify(found)) : null;
  }

  const root = (global.Herbarium = global.Herbarium || {});
  root.LEVELS = LEVELS;
  root.getLevelConfig = getLevelConfig;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LEVELS, getLevelConfig };
  }
})(typeof window !== 'undefined' ? window : globalThis);
