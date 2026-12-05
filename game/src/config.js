'use strict';
/* Starlight Chart — configuration: world size, palette, site definitions.
   Everything the other files need lives here, so the game is tuned in one place. */

var SC = {
  WORLD_W: 3400,
  WORLD_H: 2600,
  VIEW_W: 1440,
  VIEW_H: 900,

  FUEL_MAX: 100,
  THRUST_FUEL: 0.9,      /* fuel per second of thrust */
  BRAKE_FUEL: 0.3,       /* fuel per second of braking */
  SCAN_FUEL: 4,          /* fuel per scan pulse */
  THRUST_ACCEL: 250,     /* px per second squared */
  TURN_RATE: 3.4,        /* radians per second */
  DRAG: 0.35,            /* velocity damping per second */
  MAX_SPEED: 430,

  CLOCK_MINUTES: 720,    /* 12-hour expedition window */
  SURVEY_MINUTES: 20,    /* mission time a survey costs */
  REFUEL_MINUTES: 15,    /* mission time a refuel costs */
  SCAN_MINUTES: 5,       /* mission time a scan costs */
  TUG_MINUTES: 30,       /* mission time a rescue tow costs */
  TUG_ORE_COST: 10,
  SCAN_RADIUS: 470,
  SCAN_REVEAL_SECONDS: 14,
  SCAN_COOLDOWN: 3,
  DOCK_RADIUS: 82,
  DOCK_SPEED_MAX: 48,
  SURVEY_SECONDS: 2.5,

  /* The nine sites of the Vermilion Reach. Resources are what a survey brings home. */
  SITES: [
    { id: 'halcyon', name: 'Waystation Halcyon', kind: 'station', x: 1700, y: 1300, r: 46,
      color: '#ffd98a', ring: false, resource: { ore: 0, water: 0, data: 5 },
      blurb: 'Fuel, repairs and a warm bunk. The Reach feels smaller from here.' },
    { id: 'ember', name: 'Ember Cauldron', kind: 'planet', x: 620, y: 520, r: 74,
      color: '#ff7a3c', ring: false, resource: { ore: 40, water: 0, data: 10 },
      blurb: 'Rivers of molten basalt. The ore here is almost pure.' },
    { id: 'tideglass', name: 'Tideglass', kind: 'planet', x: 2680, y: 620, r: 66,
      color: '#4fb8ff', ring: false, resource: { ore: 0, water: 35, data: 10 },
      blurb: 'A world of shallow seas under a pale sun. Water, clean and still.' },
    { id: 'thornvault', name: 'Thornvault', kind: 'planet', x: 2920, y: 1880, r: 80,
      color: '#58d68a', ring: true, resource: { ore: 10, water: 15, data: 20 },
      blurb: 'Canopy three kilometres deep. Something sings in the green.' },
    { id: 'choir', name: 'Pale Choir', kind: 'planet', x: 560, y: 1980, r: 60,
      color: '#cfe8ff', ring: false, resource: { ore: 0, water: 10, data: 25 },
      blurb: 'Crystal spires hum when the wind crosses them. Data sings back.' },
    { id: 'rust', name: 'Rust Garden', kind: 'planet', x: 1750, y: 420, r: 58,
      color: '#d98a4f', ring: false, resource: { ore: 15, water: 0, data: 30 },
      blurb: 'Ruins older than any chart. Their machines still count the stars.' },
    { id: 'night', name: 'The Long Night', kind: 'anomaly', x: 1060, y: 1060, r: 52,
      color: '#8a6fd6', ring: false, resource: { ore: 0, water: 0, data: 20 },
      blurb: 'A pocket of dark that swallows starlight — and gives back whispers.' },
    { id: 'mawar', name: 'Derelict "Mawar"', kind: 'anomaly', x: 2360, y: 1420, r: 48,
      color: '#e8b4c8', ring: false, resource: { ore: 10, water: 0, data: 35 },
      blurb: 'A colony ship, adrift for eighty years. Her log is intact.' },
    { id: 'sari', name: 'Comet Sari', kind: 'anomaly', x: 1420, y: 2260, r: 40,
      color: '#9fe8e0', ring: false, resource: { ore: 0, water: 25, data: 5 },
      blurb: 'Ancient ice, rich and cold. The crew will drink well.' }
  ]
};
