export const CONSTANTS = {
  // Earth's standard gravitational parameter
  MU: 398600.4418,                    // km³/s²
  
  // Earth's equatorial radius
  RE: 6378.137,                       // km
  
  // J2 zonal harmonic coefficient (oblateness)
  J2: 1.08263e-3,                     // dimensionless
  
  // Standard gravity at sea level
  G0: 9.80665,                        // m/s²
  
  // Spacecraft parameters (identical for all satellites)
  DRY_MASS: 500.0,                    // kg
  INITIAL_FUEL_MASS: 50.0,            // kg
  INITIAL_WET_MASS: 550.0,            // kg (500 + 50)
  ISP: 300.0,                         // seconds (specific impulse)
  MAX_DELTA_V_PER_BURN: 15.0,         // m/s per individual burn command
  THERMAL_COOLDOWN: 600,              // seconds between burns (same satellite)
  
  // Conjunction thresholds
  COLLISION_THRESHOLD: 0.100,         // km (= 100 meters)
  WARNING_THRESHOLD_YELLOW: 5.0,      // km
  WARNING_THRESHOLD_RED: 1.0,         // km
  STATION_KEEPING_RADIUS: 10.0,       // km (drift tolerance)
  
  // Communication
  SIGNAL_DELAY: 10,                   // seconds
  
  // Fuel critical threshold for EOL
  FUEL_CRITICAL_PERCENT: 0.05,        // 5% of initial fuel
  
  // Propagation
  PREDICTION_HORIZON: 86400,          // 24 hours in seconds
  TRAIL_DURATION: 5400,               // 90 minutes in seconds (historical trail)
  PREDICTION_TRAIL: 5400,             // 90 minutes in seconds (predicted trajectory)
};
