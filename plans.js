/* =====================================================================
   FLOOR PLANS AND PAYMENT TERMS
   Keep these in step with the architect's plans and your payment terms.
   ===================================================================== */

/* 1. PAYMENT TERMS ---------------------------------------------------- */
window.PAYMENT = {
  down: 20,          // down payment, percent of the price
  downMin: 10, downMax: 50,
  handover: 30,      // paid at possession, percent of the price
  handoverMin: 0, handoverMax: 50,
  every: 1           // instalments: 1 = monthly, 3 = every three months
  // The instalments run from next month to the possession date in floors.js
};

/* 2. FLOOR PLANS ------------------------------------------------------
   One plan per apartment type, using the same names as TYPES in floors.js.
   All measures are in feet, from the top left corner of the home.
     width, depth  outside size. width x depth = the size of the home
     rooms         [name, x, y, width, depth, kind]
                   kind: living, bed, wet, kitchen, hall or store
     doors         [x, y, direction, width]  h = in a level wall, v = in an upright wall
                   add 'open' for an opening without a door
     windows       [x, y, direction, length] */
window.PLANS = {
  'two-bed': { width: 50, depth: 29,
    rooms: [
      ['Living and dining', 0, 0, 22, 15, 'living'], ['Main bedroom', 22, 0, 15, 15, 'bed'], ['Bedroom 2', 37, 0, 13, 15, 'bed'],
      ['Kitchen', 0, 15, 12, 14, 'kitchen'], ['Hall', 12, 15, 38, 4, 'hall'], ['Entrance', 12, 19, 9, 10, 'hall'],
      ['Powder room', 21, 19, 5, 10, 'wet'], ['Laundry', 26, 19, 6, 10, 'store'], ['Bathroom 1', 32, 19, 9, 10, 'wet'], ['Bathroom 2', 41, 19, 9, 10, 'wet'] ],
    doors: [[13, 15, 'h', 7, 'open'], [3, 15, 'h', 6, 'open'], [23, 15, 'h', 3], [38, 15, 'h', 3], [13, 19, 'h', 7, 'open'], [14.5, 29, 'h', 4], [22, 19, 'h', 2.8], [27.5, 19, 'h', 3], [33, 19, 'h', 3], [42, 19, 'h', 3]],
    windows: [[2, 0, 'h', 18], [24, 0, 'h', 11], [39, 0, 'h', 9], [0, 2, 'v', 11], [0, 18, 'v', 8], [50, 2, 'v', 11]] },

  'three-bed': { width: 50, depth: 43,
    rooms: [
      ['Living and dining', 0, 0, 30, 18, 'living'], ['Main bedroom', 30, 0, 20, 18, 'bed'], ['Kitchen', 0, 18, 14, 13, 'kitchen'],
      ['Hall', 14, 18, 22, 5, 'hall'], ['Dressing room', 36, 18, 14, 5, 'store'], ['Main bathroom', 36, 23, 14, 8, 'wet'],
      ['Powder room', 14, 23, 7, 8, 'wet'], ['Laundry', 21, 23, 7, 8, 'store'], ['Entrance hall', 28, 23, 8, 20, 'hall'],
      ['Bedroom 2', 0, 31, 19, 12, 'bed'], ['Passage', 19, 31, 9, 3.5, 'hall'], ['Bathroom 2', 19, 34.5, 9, 8.5, 'wet'], ['Bedroom 3', 36, 31, 14, 12, 'bed'] ],
    doors: [[16, 18, 'h', 8, 'open'], [4, 18, 'h', 6, 'open'], [31.5, 18, 'h', 3.2], [38, 18, 'h', 3], [38, 23, 'h', 3], [16, 23, 'h', 2.8], [23, 23, 'h', 3], [28, 23, 'h', 8, 'open'], [28, 31, 'v', 3.5, 'open'], [19, 31.3, 'v', 3], [21, 34.5, 'h', 3], [36, 33, 'v', 3.2], [30, 43, 'h', 4]],
    windows: [[2, 0, 'h', 26], [32, 0, 'h', 16], [0, 3, 'v', 12], [0, 21, 'v', 7], [0, 33, 'v', 8], [50, 3, 'v', 12], [50, 25, 'v', 4], [50, 33, 'v', 8]] },

  'four-bed': { width: 60, depth: 50,
    rooms: [
      ['Living and dining', 0, 0, 34, 20, 'living'], ['Main bedroom', 34, 0, 17, 20, 'bed'], ['Dressing room', 51, 0, 9, 9, 'store'], ['Main bathroom', 51, 9, 9, 11, 'wet'],
      ['Kitchen', 0, 20, 16, 15, 'kitchen'], ['Hall', 16, 20, 28, 5, 'hall'], ['Bedroom 2', 44, 20, 16, 15, 'bed'], ['Powder room', 16, 25, 6, 10, 'wet'],
      ['Entrance hall', 22, 25, 12, 25, 'hall'], ['Bathroom 2', 34, 25, 10, 10, 'wet'], ['Bedroom 3', 0, 35, 15, 15, 'bed'], ['Passage 1', 15, 35, 7, 4, 'hall'], ['Bathroom 3', 15, 39, 7, 11, 'wet'],
      ['Passage 2', 34, 35, 11, 4, 'hall'], ['Bathroom 4', 34, 39, 6, 11, 'wet'], ['Laundry', 40, 39, 5, 11, 'store'], ['Bedroom 4', 45, 35, 15, 15, 'bed'] ],
    doors: [[18, 20, 'h', 10, 'open'], [4, 20, 'h', 8, 'open'], [36, 20, 'h', 3.2], [51, 3, 'v', 3], [51, 13, 'v', 3], [44, 21, 'v', 3.2], [17.5, 25, 'h', 2.8], [22, 25, 'h', 12, 'open'], [44, 28, 'v', 3], [22, 35, 'v', 4, 'open'], [15, 35.5, 'v', 3], [17, 39, 'h', 3], [34, 35, 'v', 4, 'open'], [45, 35.5, 'v', 3], [35.5, 39, 'h', 3], [41, 39, 'h', 3], [26, 50, 'h', 4]],
    windows: [[2, 0, 'h', 30], [36, 0, 'h', 13], [0, 3, 'v', 14], [0, 23, 'v', 9], [0, 38, 'v', 9], [60, 2, 'v', 5], [60, 12, 'v', 5], [60, 23, 'v', 9], [60, 38, 'v', 9]] },

  'sky-villa': { width: 80, depth: 57.5,
    rooms: [
      ['Living room', 0, 0, 34, 22, 'living'], ['Dining room', 34, 0, 16, 22, 'living'], ['Main bedroom', 50, 0, 20, 22, 'bed'], ['Dressing room', 70, 0, 10, 10, 'store'], ['Main bathroom', 70, 10, 10, 12, 'wet'],
      ['Kitchen', 0, 22, 20, 16, 'kitchen'], ['Gallery', 20, 22, 44, 6, 'hall'], ['Bedroom 2', 64, 22, 16, 16, 'bed'], ['Powder room', 20, 28, 7, 10, 'wet'], ['Laundry', 27, 28, 8, 10, 'store'],
      ['Entrance hall', 35, 28, 14, 29.5, 'hall'], ['Cloakroom', 49, 28, 6, 10, 'store'], ['Bathroom 2', 55, 28, 9, 10, 'wet'], ['Family room', 0, 38, 19, 19.5, 'living'], ['Passage 1', 19, 38, 16, 4.5, 'hall'],
      ['Staff room', 19, 42.5, 8, 15, 'store'], ['Staff bathroom', 27, 42.5, 8, 15, 'wet'], ['Passage 2', 49, 38, 15, 4.5, 'hall'], ['Storage', 49, 42.5, 7, 15, 'store'], ['Bathroom 3', 56, 42.5, 8, 15, 'wet'], ['Bedroom 3', 64, 38, 16, 19.5, 'bed'] ],
    doors: [[22, 22, 'h', 10, 'open'], [34, 6, 'v', 10, 'open'], [38, 22, 'h', 8, 'open'], [52, 22, 'h', 3.5], [70, 4, 'v', 3], [70, 14, 'v', 3], [20, 23, 'v', 4, 'open'], [64, 23.5, 'v', 3.5], [22, 28, 'h', 3], [29, 28, 'h', 3], [35, 28, 'h', 14, 'open'], [49, 31, 'v', 3], [64, 31, 'v', 3], [35, 38, 'v', 4.5, 'open'], [19, 38.7, 'v', 3.2], [21, 42.5, 'h', 3], [29, 42.5, 'h', 3], [49, 38, 'v', 4.5, 'open'], [64, 38.7, 'v', 3.2], [51, 42.5, 'h', 3], [58, 42.5, 'h', 3], [40, 57.5, 'h', 5]],
    windows: [[2, 0, 'h', 30], [36, 0, 'h', 12], [52, 0, 'h', 16], [0, 3, 'v', 16], [0, 25, 'v', 10], [0, 41, 'v', 13], [80, 2, 'v', 6], [80, 13, 'v', 6], [80, 25, 'v', 10], [80, 41, 'v', 13]] }
};
