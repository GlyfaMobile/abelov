# Abelov 3D — Animation Script

**Concept: "One device, three doors."**
Abelov is one company with three sides: **Sales**, **Engineering** (repairs) and the
**IT Academy** (digital skills training and a coworking space with solar power and Starlink).
Scrolling the page follows one laptop through all three: it is **bought** in Sales,
**repaired** in Engineering, and used to **learn and work** in the Academy, where it runs on
solar power and Starlink internet.

One continuous 3D scene sits behind the page (fixed canvas). Scroll drives a single
GSAP timeline. The camera moves along a spline through a stylised Abelov building, and HTML
copy fades in over it. There are no hard cuts, only camera moves.

---

## The building

The scene is one low-poly toy building cut open like a dollhouse, with three wings around a
small courtyard. Each wing is one side of the business and has its own accent colour.

| Wing | What's inside | Accent (placeholder) |
|---|---|---|
| **Sales** (street front) | A glass shopfront, shelves of laptops, phones and accessories, a counter, an open sign | Blue `#2f6bff` |
| **Engineering** (side wing) | A workbench under a lamp, open laptop, tools, a phone with a cracked screen, parts trays, a "Ready for pickup" shelf | Orange `#ff7a1a` |
| **IT Academy** (back wing + roof) | A classroom with a screen and desks, plus a coworking hall with long tables, plugs at every seat and a coffee corner. **On the roof: solar panels, a battery cabinet and a Starlink dish.** | Green `#22c55e` |

The **Abelov brand colour** ties the wings together: the sign, the logo, the route the laptop
travels and the call-to-action buttons. Placeholder: deep navy `#0f1b3d` with the three wing
accents. Replace these once the brand colours are confirmed.

---

## Page structure

One page, scrolled top to bottom, with anchor links in the header for each side:
**Sales · Engineering · IT Academy · Workspace · Contact**. Clicking a link flies the camera
to that wing (about 1.2s) instead of jumping.

| Scene | Scroll | Section |
|---|---|---|
| 0 | time-based | Splash / load |
| 1 | 0–12% | Hero: the whole building |
| 2 | 12–30% | Sales |
| 3 | 30–50% | Engineering |
| 4 | 50–68% | IT Academy (courses) |
| 5 | 68–84% | Workspace (solar + Starlink) |
| 6 | 84–92% | Why Abelov / testimonials |
| 7 | 92–100% | Contact + CTA |
| — | — | Footer |

---

## Visual world

| Element | Direction |
|---|---|
| Building | Low-poly and matte, with clean blocks and warm off-white walls. The front wall of each wing is removed so the camera can see inside. Plants in the courtyard. Small HTML labels name each wing in the wide shots. |
| Light | Light mode: bright midday sun, which also shows the solar panels working. Dark mode: night, lit windows, the coworking hall glowing (it still has power and internet when the street is dark). The theme toggle crossfades lighting and fog. The geometry stays the same. |
| The laptop | The hero object, built in code: a simple low-poly laptop with an Abelov sticker on the lid. It changes over the story: new in a box → cracked screen → repaired → open with a course on screen. |
| Power and signal | Two visual threads in Scene 5: **sunlight → panels → battery → plugs** as a glowing line through the walls, and **satellite → dish → Wi-Fi rings** across the hall. |
| Type | Text is HTML, never rendered in WebGL, so it stays accessible, sharp and translatable. |

---

## Scene 0 — Splash / load (0–3s, time-based, not scroll)

- Plain background. The Abelov logo draws in at the centre.
- Three short lines grow out of the logo in the three wing colours. Together they show the
  loading progress.
- **Transition:** the logo shrinks and becomes the sign on the building roof. The camera is
  already looking at the building from above.

## Scene 1 — Hero: "Sell. Fix. Teach." (0–12%)

- **Camera:** high three-quarter view of the whole building, slowly orbiting (about 1°/s).
- **Action:** the three wings light up one after another in their accent colours, then the
  roof's solar panels catch the sun.
- **Mouse:** subtle parallax. The camera tilts a few degrees toward the cursor.
- **Copy (left):** *Everything tech, under one roof.* · "Buy your devices, get them repaired,
  and learn the digital skills to use them, all at Abelov." · three buttons:
  **Shop** · **Book a repair** · **Join a class**.
- **Scroll out:** the camera descends toward the Sales shopfront.

## Scene 2 — Sales (12–30%)

- **Camera:** pushes through the glass door into the shop.
- **Beats (one per card):**
  1. **Laptops, phones and accessories.** The camera passes the shelves. Products turn
     slowly as it goes by.
  2. **Genuine products, with warranty.** A small shield badge pops above one laptop.
  3. **Help choosing the right device.** The laptop slides off the shelf onto the counter,
     goes into a box, and the box gets an Abelov sticker.
- **Copy:** cards slide in from the right, one per beat. Button: **See what's in stock** /
  **Ask about a device**.
- **Hand-off:** the boxed laptop slides along the counter and out a side door toward
  Engineering. Time passes: the box opens and the laptop now has a cracked screen.

## Scene 3 — Engineering (30–50%) — *pinned section*

The section pins while the repair plays out over a long scroll.

| Step | Camera | 3D action |
|---|---|---|
| 1. Bring it in | Low view across the workbench | The cracked laptop lands on the bench. A repair ticket pops up above it. |
| 2. We diagnose it | Top-down over the bench | The laptop opens up. Parts lift out and float in an exploded view, and the faulty screen glows orange. |
| 3. We fix it | Close-up | The new screen drops in, the parts settle back, and the lid closes. |
| 4. Ready for pickup | Pull back | The laptop slides onto the "Ready for pickup" shelf and the ticket turns green. |

- **Copy:** *We fix laptops, phones and more.* A list of services (screens, batteries, charging
  ports, software and virus removal, data recovery — confirm the real list) plus
  **Book a repair**.
- Step numbers count up as each step activates. Scrolling backward reverses the repair
  (scrubbed timeline, `scrub: 1`).
- **Hand-off:** the repaired laptop is picked up and carried through to the Academy.

## Scene 4 — IT Academy: courses (50–68%)

- **Camera:** enters the classroom from the back row, looking toward the screen.
- **Action:** the laptop lands on a desk and opens. Its screen shows the course for each beat,
  and the big classroom screen matches it.
- **Beats (one per course card, placeholders until the course list is confirmed):**
  1. **Computer basics and digital literacy**
  2. **Web and app development**
  3. **Graphic design and digital marketing**
  4. **Hardware and repair** (links back to Engineering: the parts tray from Scene 3 appears)
- **Copy:** course cards with length, level and mode (in person / online), plus
  **Join a class**. When a card is active, the empty desks fill with low-poly students, one
  row at a time.

## Scene 5 — Workspace: always on (68–84%) — *the solar + Starlink moment*

- **Camera:** moves from the classroom into the coworking hall, then rises through the
  ceiling to the roof and comes back down. This is the most memorable camera move on the page.
- **Beats:**
  1. **A desk, a plug and fast internet.** Wide shot of the hall: people working at long
     tables, laptops open.
  2. **Solar power, so no outages.** The camera rises to the roof. Sunlight hits the panels,
     and a glowing line runs down through the walls to the battery cabinet and out to every
     plug in the hall. Then the street outside goes dark (a power cut). The street lights
     go out, but the hall stays lit.
  3. **Starlink internet.** A small satellite crosses the sky and sends a beam to the dish.
     Wi-Fi rings spread across the hall.
  4. **Daily, weekly or monthly passes.** The camera settles back down at a free desk with
     a "Reserved" card on it.
- **Copy:** *Work without interruptions.* · "Reliable solar power and Starlink internet, so
  you can keep working when the grid goes down." · pass prices (to confirm) and
  **Book a desk**.

## Scene 6 — Why Abelov (84–92%)

- **Camera:** pulls out of the building into a slow, high orbit. There is little motion so
  people can read.
- **Copy:** a few numbers on a frosted panel (devices sold, repairs done, students trained,
  to confirm), plus 2–3 short testimonials, one per side. No 3D beats here on purpose.

## Scene 7 — Contact + CTA (92–100%)

- **Camera:** comes down to the front of the building at street level. The sign lights up,
  and the three wings glow in their colours one last time.
- **Copy:** *Come see us.* Address, opening hours, phone and WhatsApp, and a map link.
  Three buttons, one per side: **Shop** · **Book a repair** · **Join a class / Book a desk**.
- **Form:** a short enquiry form with a "What do you need?" choice
  (Buy a device / Repair / Course / Workspace). On success, the sign flashes once and the
  three lines from the splash wrap around the building. Copy: *We'll be in touch.*

## Footer

- The canvas fades to the background colour. The footer is plain HTML: links to each side,
  socials and contact details.

---

## Motion rules

- **Easing:** `power2.inOut` for the camera, `back.out(1.6)` for badges, tickets and cards
  popping in, `none` for scrubbed movement.
- **One thing moves at a time** in the foreground. Ambient people in the coworking hall and
  slowly rotating products in the shop are the only things allowed to run all the time.
- **Text never moves while it's being read.** It enters, holds, then exits.
- Each wing's accent colour appears only while that wing is on screen, so visitors always
  know which side of Abelov they are looking at.

## Fallbacks

- **`prefers-reduced-motion`:** no camera travel. Show one static rendered frame per section
  with cross-fades. The splash is shortened to 1.5s.
- **Mobile / low-end GPU:** lower pixel ratio (max 1.5), no shadows, fewer ambient people,
  simpler camera path. Text stacks below a shorter canvas.
- **No WebGL:** a plain 2D layout with one still image per section.

## Tech plan (proposed)

- **Svelte 5 + Vite**, **three.js** for the scene, **GSAP + ScrollTrigger** for the scroll
  timeline. Page copy, section text and SEO tags live in Svelte components; the 3D scene is
  plain three.js mounted once in a fixed `<canvas>`.
- One `CameraRail` (CatmullRom spline) and one master timeline, with each scene as a label.
- The building, laptop and props are built in code or as one compressed `.glb`
  (Draco/meshopt, target < 2 MB). Use instancing for desks, chairs, shelves and people.
- The enquiry form posts to a backend still to be chosen (see the open questions).

---

## Open questions

1. **Brand:** Abelov's logo and real colours. The navy plus blue / orange / green above are
   placeholders.
2. **Location:** which city or address? Should the building look like the real premises?
3. **Sales:** what exactly is sold (laptops, phones, accessories, networking gear, solar kits)?
   New only, or used too?
4. **Engineering:** the real list of repair services, and whether people can book online.
5. **IT Academy:** the course list, lengths, prices, and whether classes are in person,
   online, or both.
6. **Workspace:** pass types and prices, opening hours, number of desks.
7. **Main goal:** which action matters most (store visits, WhatsApp messages, course sign-ups,
   desk bookings)? That one gets the strongest button in the hero.
8. **Backend for the form:** email, WhatsApp link, or a database like Convex?
