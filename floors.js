/* =====================================================================
   HUNZA ASSOCIATES: ALL PROJECT DETAILS LIVE IN THIS ONE FILE
   Edit the values below, save, and refresh the page. Nothing else to do.
   Keep the quotes and commas as they are.
   ===================================================================== */


/* 1. PROJECT DETAILS -------------------------------------------------- */
window.PROJECT = {
  name: 'Hunza Associates',
  location: 'Islamabad',
  builder: 'Hunza Associates Builders',
  residentialFloors: 45,
  possession: '1 June 2028',
  currency: 'PKR',

  whatsapp: '923456787644',        // country code first, digits only
  phone: '+92 345 6787644',        // as shown on the page
  email: '',                       // empty = hidden. Example: 'sales@yourdomain.com'
  permitNumber: ''                 // your advertising permit. Empty = not shown
};


/* 2. IMAGES ----------------------------------------------------------- */
window.IMAGES = {
  // These three must be the same size and line up exactly.
  evening: 'images/building-evening.jpg',   // a few lights on
  lit:     'images/building-lit.jpg',       // all lights on
  off:     'images/building-off.jpg',       // all lights off. Use '' if you have none

  // the pictures in "Inside the apartment". The first is shown largest
  rooms: [
    { src: 'images/photos/library.webp',  text: 'Living room' },
    { src: 'images/photos/kitchen.webp',  text: 'Kitchen and island' },
    { src: 'images/photos/bath.webp',     text: 'Main bathroom' },
    { src: 'images/photos/bedroom2.webp', text: 'Main bedroom' },
    { src: 'images/photos/kitchen2.webp', text: 'Breakfast bar' },
    { src: 'images/photos/bedroom.jpg',   text: 'Guest bedroom' },
    { src: 'images/photos/bath2.webp',    text: 'Bathroom with a view' }
  ]
};


/* 2b. 3D TOWER --------------------------------------------------------
   Visitors can turn the tower. The building
   picture above is still used while the 3D loads, and instead of it on
   devices that are too slow for 3D. */
window.VIEW3D = {
  on: true                         // false = always use the building picture
};


/* 3. INSIDE VIEWS (360 panoramas) -------------------------------------
   Each picture must be a 2:1 equirectangular panorama.
     src      full size, best 8192 x 4096
     small    the same picture at 4096 x 2048, used on phones
     offline  copy used only when index.html is opened by double-click.
              Make it with tools/make-offline-copy.html
     startAt  direction to face first: 0 is the middle of the picture,
              90 is a quarter turn right, -90 a quarter turn left
   Visitors can walk between all the rooms listed here. The "interior" line of
   each type below decides which room opens first. */
window.INTERIORS = {
  living: {
    name: 'Living room', startAt: 68,
    src: 'images/tour-living.jpg', small: 'images/tour-living-small.jpg', offline: 'images/tour-living-offline.js'
  },
  bedroom: {
    name: 'Bedroom', startAt: 100,
    src: 'images/tour-bedroom.jpg', small: 'images/tour-bedroom-small.jpg', offline: 'images/tour-bedroom-offline.js'
  },
  bathroom: {
    name: 'Bathroom', startAt: -34,
    src: 'images/tour-bathroom.jpg', small: 'images/tour-bathroom-small.jpg', offline: 'images/tour-bathroom-offline.js'
  }
};


/* 4. APARTMENT TYPES ---------------------------------------------------
   size is square feet per home. "From" prices are worked out from the
   floor list below. */
window.TYPES = {
  'two-bed':   { name: 'Two-bedroom',   size: 1450, interior: 'living', photo: 'images/photos/sofa.jpg' },
  'three-bed': { name: 'Three-bedroom', size: 2150, interior: 'living', photo: 'images/photos/corner.webp' },
  'four-bed':  { name: 'Four-bedroom',  size: 3000, interior: 'living', photo: 'images/photos/dining.webp' },
  'sky-villa': { name: 'Sky villa',     size: 4600, interior: 'living', photo: 'images/photos/seating.webp' }
};


/* 5. FLOORS ------------------------------------------------------------
   One line per floor.
     floorSize  total floor size in square feet
     homes      homes on the floor
     available  homes still for sale (0 = sold out)
     price      starting price in rupees, digits only (10000000 = 1 crore) */
window.FLOORS = [
  { floor: 45, type: 'sky-villa',  floorSize: 10200, homes: 2, available: 1, price: 216000000 },
  { floor: 44, type: 'sky-villa',  floorSize: 10200, homes: 2, available: 2, price: 211500000 },
  { floor: 43, type: 'sky-villa',  floorSize: 10200, homes: 2, available: 0, price: 207000000 },
  { floor: 42, type: 'sky-villa',  floorSize: 10200, homes: 2, available: 1, price: 202500000 },
  { floor: 41, type: 'four-bed',   floorSize: 10200, homes: 3, available: 2, price: 113500000 },
  { floor: 40, type: 'four-bed',   floorSize: 10200, homes: 3, available: 0, price: 112000000 },
  { floor: 39, type: 'four-bed',   floorSize: 10200, homes: 3, available: 1, price: 111000000 },
  { floor: 38, type: 'four-bed',   floorSize: 10200, homes: 3, available: 2, price: 110000000 },
  { floor: 37, type: 'four-bed',   floorSize: 10200, homes: 3, available: 3, price: 108500000 },
  { floor: 36, type: 'four-bed',   floorSize: 10200, homes: 3, available: 0, price: 107500000 },
  { floor: 35, type: 'four-bed',   floorSize: 10200, homes: 3, available: 1, price: 106000000 },
  { floor: 34, type: 'four-bed',   floorSize: 10200, homes: 3, available: 2, price: 105000000 },
  { floor: 33, type: 'four-bed',   floorSize: 10200, homes: 3, available: 1, price: 104000000 },
  { floor: 32, type: 'four-bed',   floorSize: 10200, homes: 3, available: 3, price: 102500000 },
  { floor: 31, type: 'four-bed',   floorSize: 10200, homes: 3, available: 0, price: 101500000 },
  { floor: 30, type: 'four-bed',   floorSize: 10200, homes: 3, available: 2, price: 100000000 },
  { floor: 29, type: 'four-bed',   floorSize: 10200, homes: 3, available: 1, price:  99000000 },
  { floor: 28, type: 'three-bed',  floorSize: 10200, homes: 4, available: 3, price:  70000000 },
  { floor: 27, type: 'three-bed',  floorSize: 10200, homes: 4, available: 0, price:  69000000 },
  { floor: 26, type: 'three-bed',  floorSize: 10200, homes: 4, available: 2, price:  68500000 },
  { floor: 25, type: 'three-bed',  floorSize: 10200, homes: 4, available: 4, price:  67500000 },
  { floor: 24, type: 'three-bed',  floorSize: 10200, homes: 4, available: 1, price:  67000000 },
  { floor: 23, type: 'three-bed',  floorSize: 10200, homes: 4, available: 3, price:  66000000 },
  { floor: 22, type: 'three-bed',  floorSize: 10200, homes: 4, available: 0, price:  65500000 },
  { floor: 21, type: 'three-bed',  floorSize: 10200, homes: 4, available: 2, price:  64500000 },
  { floor: 20, type: 'three-bed',  floorSize: 10200, homes: 4, available: 1, price:  64000000 },
  { floor: 19, type: 'three-bed',  floorSize: 10200, homes: 4, available: 4, price:  63000000 },
  { floor: 18, type: 'three-bed',  floorSize: 10200, homes: 4, available: 2, price:  62500000 },
  { floor: 17, type: 'three-bed',  floorSize: 10200, homes: 4, available: 0, price:  61500000 },
  { floor: 16, type: 'three-bed',  floorSize: 10200, homes: 4, available: 3, price:  61000000 },
  { floor: 15, type: 'three-bed',  floorSize: 10200, homes: 4, available: 1, price:  60000000 },
  { floor: 14, type: 'two-bed',    floorSize: 10200, homes: 6, available: 4, price:  40500000 },
  { floor: 13, type: 'two-bed',    floorSize: 10200, homes: 6, available: 0, price:  40000000 },
  { floor: 12, type: 'two-bed',    floorSize: 10200, homes: 6, available: 6, price:  39500000 },
  { floor: 11, type: 'two-bed',    floorSize: 10200, homes: 6, available: 2, price:  39000000 },
  { floor: 10, type: 'two-bed',    floorSize: 10200, homes: 6, available: 1, price:  38500000 },
  { floor:  9, type: 'two-bed',    floorSize: 10200, homes: 6, available: 3, price:  38500000 },
  { floor:  8, type: 'two-bed',    floorSize: 10200, homes: 6, available: 5, price:  38000000 },
  { floor:  7, type: 'two-bed',    floorSize: 10200, homes: 6, available: 0, price:  37500000 },
  { floor:  6, type: 'two-bed',    floorSize: 10200, homes: 6, available: 2, price:  37000000 },
  { floor:  5, type: 'two-bed',    floorSize: 10200, homes: 6, available: 4, price:  36500000 },
  { floor:  4, type: 'two-bed',    floorSize: 10200, homes: 6, available: 1, price:  36000000 },
  { floor:  3, type: 'two-bed',    floorSize: 10200, homes: 6, available: 3, price:  35500000 },
  { floor:  2, type: 'two-bed',    floorSize: 10200, homes: 6, available: 0, price:  35000000 },
  { floor:  1, type: 'two-bed',    floorSize: 10200, homes: 6, available: 2, price:  35000000 },
];


/* 6. WHERE EACH FLOOR IS IN THE PICTURE -------------------------------
   Measured from the slab lines in building-lit.jpg (2576 x 1449 pixels).
   Change this only if you change the building pictures.

   The picture shows 41 rows of windows, not 45. Floors 1 to 41 each have
   their own row. Floors 42 to 45 share the glass crown at the top. If the
   artist sends a picture with 45 rows, add the four extra rows to "rows". */
window.TOWER = {
  imageWidth: 2576, imageHeight: 1449,
  left: 1740, right: 2236,                 // outer edges of the tower
  glassLeft: 1778, glassRight: 2211,       // edges of the windows
  top: 28, base: 1372,                     // tip of the crown, ground level

  // [top, bottom] of every window row, starting from floor 1
  rows: [
    [1207,1223], [1183,1199], [1160,1174], [1135,1150], [1112,1126], [1086,1102], [1063,1078],   // floors 1 to 7
    [1038,1053], [1014,1029], [990,1005], [967,981], [941,957], [917,933], [893,909],   // floors 8 to 14
    [869,885], [845,860], [821,836], [797,812], [773,788], [749,764], [724,739],   // floors 15 to 21
    [700,716], [677,691], [653,667], [629,643], [603,619], [579,595], [555,570],   // floors 22 to 28
    [532,546], [507,522], [484,498], [459,474], [434,450], [411,426], [387,402],   // floors 29 to 35
    [362,377], [338,353], [315,329], [290,305], [265,281], [243,257],   // floors 36 to 41
  ],

  // Shared by every floor above the last row
  crown: { top: 28, bottom: 233,
           shape: [[1740,28],[2234,143],[2234,233],[1740,233]] }
};
