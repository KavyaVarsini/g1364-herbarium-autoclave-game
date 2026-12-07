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
    },
    {
      id: 6,
      code: 'L6',
      title: 'Sovereign Arboretum: Apex Synthesis',
      difficulty: 'Master',
      isFinal: true,
      subtitle: 'Paired sequence locks, erratic tides & full manifold synthesis',
      objective: 'Sterilize Stage 1 Chambers (I & II) together to unlock Stage 2 (III & IV) under erratic tides.',
      tutorialHints: [
        'Seal exposed Chambers II, III & IV immediately, and shield windward lanes as erratic tides flip.',
        'Sterilize both Stage 1 chambers (I & II) first to unlock Stage 2 (III & IV); keep Emergency Blow-Off ready!'
      ],
      timeLimit: 165,
      tide: {
        enabled: true,
        initialPhase: 'FLOOD',
        ebbDuration: 9.5,
        floodDuration: 9.5,
        strength: 1.2,
        unpredictable: true,
        jitterRange: 2.2,
        seed: 61364
      },
      contamination: {
        baseRate: 0.48,
        sporeCount: 72,
        sporeSpeed: 82
      },
      hasCentralValve: true,
      initialCentralMode: 'EQUALIZE',
      hasEmergencyValve: true,
      emergencyCooldown: 7.0,
      maxActiveBarriers: 2,
      pipes: [
        [0, 1, 0.09],
        [1, 2, 0.09],
        [2, 3, 0.09]
      ],
      chambers: [
        {
          id: 'c1',
          label: 'I',
          specimenName: 'Stage 1 · Blue Lotus',
          specimenType: 'lotus',
          initialPressure: 46,
          safeMin: 58,
          safeMax: 88,
          criticalMax: 140,
          ebbDrift: -2.9,
          floodDrift: 3.0,
          sterilizeDuration: 14,
          sealed: true,
          sequenceOrder: 1
        },
        {
          id: 'c2',
          label: 'II',
          specimenName: 'Stage 1 · Bamboo',
          specimenType: 'bamboo',
          initialPressure: 36,
          safeMin: 70,
          safeMax: 100,
          criticalMax: 142,
          ebbDrift: 2.7,
          floodDrift: -2.8,
          sterilizeDuration: 14,
          sealed: false,
          sequenceOrder: 1
        },
        {
          id: 'c3',
          label: 'III',
          specimenName: 'Stage 2 · Hibiscus',
          specimenType: 'hibiscus',
          initialPressure: 32,
          safeMin: 82,
          safeMax: 112,
          criticalMax: 146,
          ebbDrift: -2.8,
          floodDrift: 2.9,
          sterilizeDuration: 14,
          sealed: false,
          sequenceOrder: 2
        },
        {
          id: 'c4',
          label: 'IV',
          specimenName: 'Stage 2 · Cypress',
          specimenType: 'ginkgo',
          initialPressure: 28,
          safeMin: 92,
          safeMax: 122,
          criticalMax: 148,
          ebbDrift: 3.0,
          floodDrift: -2.9,
          sterilizeDuration: 14,
          sealed: false,
          sequenceOrder: 2
        }
      ]
    }
  ];

  const SPECIMEN_FIELD_NOTES = {
    '1:c1': {
      displayName: 'Dryopteris Fern',
      latinName: 'Dryopteris filix-mas',
      notes: 'Resilient woodland frond used to calibrate glass conservatory seals under gentle Ebb drift.'
    },
    '2:c1': {
      displayName: 'Rosa Gallica',
      latinName: 'Rosa gallica var. officinalis',
      notes: 'Pressed apothecary rose petals that retain pigment only when held steady through opposing tidal shifts.'
    },
    '2:c2': {
      displayName: 'Lavandula Sprig',
      latinName: 'Lavandula angustifolia',
      notes: 'Aromatic alpine spike requiring elevated autoclave pressure to arrest moisture-borne spores.'
    },
    '3:c1': {
      displayName: 'Ginkgo Biloba',
      latinName: 'Ginkgo biloba',
      notes: 'Fan-shaped living fossil leaf sensitive to sudden surges from linked manifold neighbors.'
    },
    '3:c2': {
      displayName: 'Camellia Leaf',
      latinName: 'Camellia japonica',
      notes: 'Waxy evergreen specimen balancing mid-manifold pressure between flanking conservatory chambers.'
    },
    '3:c3': {
      displayName: 'Eucalyptus',
      latinName: 'Eucalyptus globulus',
      notes: 'High-pressure oil-rich foliage best stabilized by biasing manifold flow before isolating pipes.'
    },
    '4:c1': {
      displayName: 'Maidenhair Fern',
      latinName: 'Adiantum capillus-veneris',
      notes: 'Delicate Stage 1 precursor frond; sterilizing it clears the containment sequence for downstream trays.'
    },
    '4:c2': {
      displayName: 'Nightshade Blossom',
      latinName: 'Atropa belladonna',
      notes: 'Volatile Stage 2 alkaloid specimen delivered unsealed—requires immediate sealing and spore shielding.'
    },
    '4:c3': {
      displayName: 'White Lotus',
      latinName: 'Nymphaea alba',
      notes: 'Stage 3 aquatic bloom demanding the highest safe pressure band once Stages 1 and 2 are complete.'
    },
    '5:c1': {
      displayName: 'Monstera Frond',
      latinName: 'Monstera deliciosa',
      notes: 'Broad fenestrated tropical leaf anchored at the windward western flank of the Grand Herbarium.'
    },
    '5:c2': {
      displayName: 'Crimson Rosa',
      latinName: 'Rosa chinensis',
      notes: 'Deep-crimson conservatory hybrid vulnerable to erratic Flood reversals along central copper pipes.'
    },
    '5:c3': {
      displayName: 'Moon Orchid',
      latinName: 'Phalaenopsis amabilis',
      notes: 'Rare nocturnal epiphyte arriving unsealed; thrives under dual-barrier protection during spore storms.'
    },
    '5:c4': {
      displayName: 'Sacred Lotus',
      latinName: 'Nelumbo nucifera',
      notes: 'Crown jewel of the G1364 archive—requires master-grade pressure control at 90–120 kPa.'
    },
    '6:c1': {
      displayName: 'Blue Waterlily',
      latinName: 'Nymphaea caerulea',
      notes: 'Stage 1 aquatic emblem anchored at the western manifold; unlocks downstream synthesis once sterilized.'
    },
    '6:c2': {
      displayName: 'Golden Bamboo',
      latinName: 'Phyllostachys aurea',
      notes: 'Segmented Stage 1 culm arriving unsealed—requires rapid sealing and steady Flood compensation.'
    },
    '6:c3': {
      displayName: 'Scarlet Hibiscus',
      latinName: 'Hibiscus rosa-sinensis',
      notes: 'Stage 2 tropical calyx awaiting both Stage 1 chambers before high-pressure sterilization engages.'
    },
    '6:c4': {
      displayName: 'Sovereign Cypress',
      latinName: 'Cupressus sempervirens',
      notes: 'Apex evergreen specimen of the Sovereign Arboretum, demanding 92–122 kPa under unpredictable gales.'
    }
  };

  const SPECIMEN_CATALOG = [];
  for (const lvl of LEVELS) {
    for (const ch of lvl.chambers) {
      const key = `${lvl.id}:${ch.id}`;
      const meta = SPECIMEN_FIELD_NOTES[key] || {};
      SPECIMEN_CATALOG.push({
        key,
        levelId: lvl.id,
        levelCode: lvl.code,
        levelTitle: lvl.title,
        chamberId: ch.id,
        chamberLabel: ch.label,
        specimenName: ch.specimenName,
        displayName: meta.displayName || ch.specimenName,
        latinName: meta.latinName || 'Herbarium specimen',
        specimenType: ch.specimenType,
        safeMin: ch.safeMin,
        safeMax: ch.safeMax,
        notes: meta.notes || 'Pressed botanical specimen preserved in the conservatory archive.'
      });
    }
  }

  function getLevelConfig(levelId) {
    const found = LEVELS.find((l) => l.id === Number(levelId));
    return found ? JSON.parse(JSON.stringify(found)) : null;
  }

  const root = (global.Herbarium = global.Herbarium || {});
  root.LEVELS = LEVELS;
  root.getLevelConfig = getLevelConfig;
  root.SPECIMEN_CATALOG = SPECIMEN_CATALOG;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LEVELS, getLevelConfig, SPECIMEN_CATALOG };
  }
})(typeof window !== 'undefined' ? window : globalThis);
