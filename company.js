/* =====================================================================
   APPROVALS, PROGRESS, PAST PROJECTS AND SITE VISITS
   Each block stays hidden on the page until you fill it in. Enter only
   facts you can prove: buyers will check them.
   ===================================================================== */

/* 1. APPROVALS ---------------------------------------------------------
   number: the reference on the document   by: who issued it
   file:   optional scan, for example 'documents/building-plan.pdf'
   Copy this line for each document, without the two slashes:
   // { name: 'Building plan approval', number: '', by: '', date: '', file: '' },  */
window.APPROVALS = [
];

/* 2. CONSTRUCTION PROGRESS ---------------------------------------------
   status: 'done', 'now' or '' (not started)
   Shown once at least one stage has a status. */
window.PROGRESS = {
  updated: '',                           // date of the last update, for example '1 March 2027'
  stages: [
    { name: 'Design', status: '', date: '' },
    { name: 'Foundation', status: '', date: '' },
    { name: 'Structure', status: '', date: '' },
    { name: 'Glass and outside walls', status: '', date: '' },
    { name: 'Interiors',  status: '', date: '' }
  ],                       // possession comes last, with the date from floors.js
  photos: []               // { src: 'images/site-march.jpg', text: 'Foundation, March 2027' },
};

/* 3. PAST PROJECTS -----------------------------------------------------
   { name: 'Project name', place: 'Sector, city', year: '2021', photo: 'images/project-1.jpg' } */
window.PAST = [
];

/* 4. SITE VISITS -------------------------------------------------------- */
window.VISIT = {
  place: 'Choose a time. We send you the meeting point when we confirm.',
  closed: [0],             // days without visits: 0 = Sunday, 1 = Monday ... 5 = Friday, 6 = Saturday
  daysAhead: 14,           // how many days visitors can choose from, starting tomorrow
  times: ['10:00 am', '11:30 am', '2:30 pm', '4:00 pm', '5:30 pm'],
  maxPeople: 6
};
