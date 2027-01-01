/* =====================================================================
   LOCATION AND AMENITIES 
   ===================================================================== */

/* 1. YOUR PLOT ---------------------------------------------------------
   In Google Maps, right-click your plot. The two numbers at the top are
   lat and lon. Paste them here: the map, the distances and the drive
   times all update by themselves. */
window.PLOT = {
  lat: 33.7135, lon: 73.0520,
  address: 'Near Faisal Avenue, Islamabad',
  exact: false            // change to true once lat and lon are your exact plot.
                          // This shows the "Open in Google Maps" button.
};

/* 2. PLACES NEARBY ------------------------------------------------------
   These are real places with real positions.
   minutes: leave it out to get an estimate, or add your own, for example
            minutes: 8
   side:    where the name sits on the map: r, l, t (above) or b (below) */
window.PLACES = [
  { name: 'Faisal Mosque',          group: 'Landmarks', lat: 33.7300, lon: 73.0373, side: 'l' },
  { name: 'Daman-e-Koh',            group: 'Landmarks', lat: 33.7393, lon: 73.0556, side: 'r' },
  { name: 'Parliament House',       group: 'Landmarks', lat: 33.7301, lon: 73.0970, side: 'r' },
  { name: 'Pakistan Monument',      group: 'Landmarks', lat: 33.6934, lon: 73.0683, side: 'r' },
  { name: 'Lok Virsa Museum',       group: 'Landmarks', lat: 33.6886, lon: 73.0726, side: 'r' },
  { name: 'The Centaurus Mall',     group: 'Shopping',  lat: 33.7079, lon: 73.0499, side: 'l' },
  { name: 'Jinnah Super Market',    group: 'Shopping',  lat: 33.7205, lon: 73.0563, side: 'r' },
  { name: 'Kohsar Market',          group: 'Shopping',  lat: 33.7356, lon: 73.0783, side: 'r' },
  { name: 'PIMS Hospital',          group: 'Hospitals', lat: 33.7023, lon: 73.0525, side: 'r' },
  { name: 'Shifa International Hospital', group: 'Hospitals', lat: 33.6759, lon: 73.0665, side: 'l' },
  { name: 'Fatima Jinnah Park (F-9)', group: 'Parks',   lat: 33.7016, lon: 73.0221, side: 'b' },
  { name: 'Islamabad International Airport', group: 'Travel', lat: 33.5490, lon: 72.8257 }   // outside the map, so only in the list
];

/* 3. AMENITIES ----------------------------------------------------------
   level: crown, homes, lobby, garden or basement. It decides which part of
          the tower lights up. */
window.LEVELS = {
  crown:    'Top of the tower',
  homes:    'In every home',
  lobby:    'Lobby level',
  garden:   'Garden',
  basement: 'Basement'
};
window.AMENITIES = [
  { level: 'crown',    name: 'Sky lounge',        text: 'A shared lounge under the glass crown, facing the Margalla Hills.' },
  { level: 'crown',    name: 'Gym and pool',      text: 'Heated indoor pool, with separate hours for women.' },
  { level: 'homes',    name: 'Full backup power', text: 'Generators carry the whole home, air conditioning included.' },
  { level: 'homes',    name: 'Gas, water and fibre', text: 'Filtered water and fibre internet are ready on moving day.' },
  { level: 'lobby',    name: 'Reception, day and night', text: 'Staffed at all hours, with parcel storage.' },
  { level: 'lobby',    name: 'Prayer room',       text: 'Separate areas for men and women, with wudu facilities.' },
  { level: 'lobby',    name: 'Community hall',    text: 'Room for 150 guests, for family events.' },
  { level: 'garden',   name: 'Play area and walking track', text: 'A fenced play area inside a 400 metre track.' },
  { level: 'basement', name: 'Parking on three levels', text: 'Two spaces for each home, with charging points.' },
  { level: 'basement', name: 'Security',          text: 'Number plate entry, cameras and guards at each gate.' }
];
