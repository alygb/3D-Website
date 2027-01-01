HUNZA ASSOCIATES WEBSITE

CHECK BEFORE YOU PUBLISH: prices, availability, plans, amenities and the plot position
were written as examples. Nothing on the page says so, so replace them with the real
ones before buyers see the site.

PUT IT ONLINE
Upload everything in this folder to your hosting's public folder (often called
public_html), keeping the folders as they are. There is nothing to install.
To look at it on your computer, double-click index.html.

CHANGE DETAILS
Open floors.js in any text editor. Project details, prices, availability,
image paths and floor positions are all there, with notes.

FLOOR PLANS AND PAYMENTS
Both are in plans.js.

LOCATION AND AMENITIES
Both are in area.js. Paste the real position of your plot there and the map,
distances and drive times update by themselves.
Roads are from OpenStreetMap: keep the small credit line on the map.

APPROVALS, PROGRESS, EARLIER PROJECTS, SITE VISITS
All in company.js. Approvals, progress and earlier projects stay hidden until you fill
them in. Visit requests go to your WhatsApp: nothing is stored on the website.

AVAILABLE FLOORS AND BROCHURE
"Show available floors" colours the tower from the "available" numbers in floors.js.
The brochure of each floor is made from the same data files, so there is no separate
file to keep up to date.

DESIGN
The look is in css/studio.css, on top of css/design.css and css/style.css.

FINDER, SAVED FLOORS, GALLERY, QUESTIONS
All in js/extras.js. Gallery pictures are listed under IMAGES in floors.js. Saved floors
are kept in the visitor's own browser only.

COLOURS
The colours are in css/colours.css. Six schemes are ready: midnight, blue, ink, wine, copper
and green. Choose one at the top of index.html: <html data-colours="midnight">

3D TOWER
Visitors can drag to turn the tower. It is 3D (js/tower3d.js), with all 45 floors, and
stands in a photograph made from the building pictures in images/ (js/scene-night.js).
Slow devices see the building picture instead. Turn 3D off under VIEW3D in floors.js.
The position of the tower in the photo is illustrative, not its real plot, and the
tower is not the architect's model.

BEFORE GOING LIVE
1. Replace the example types, sizes, homes, availability and prices in floors.js
2. Confirm the possession date and the WhatsApp number.
3. Add your email, and the approval or permit number if one applies.
4. The building picture shows 41 rows of windows, not 45. Floors 42 to 45 share
   the glass crown. Ask your 3D artist for a 45-row picture, or confirm the count.
5. Replace the three tour pictures (images/tour-*.jpg) with 360 photos of your own show
   apartment, 8192 x 4096, 2:1, with a 4096 x 2048 copy named -small. For double-click
   use, make the offline copy with tools/make-offline-copy.html. Rooms are listed under
   INTERIORS in floors.js, and you can add more.

Fonts: Marcellus and Figtree, free under the SIL Open Font License (see fonts/).

PHOTOS
In images/photos, with their sources in CREDITS.txt. They are stock photos that show a
style, not your building. Replace them with your own as soon as you have them.
