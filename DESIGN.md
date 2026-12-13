---
name: Keshav
description: An exhibition of working systems on warm plaster walls, lettered in black vinyl, entered and left through one painted gallery-green wall, with muted brass for the one action.
colors:
  gallery-green: "#1e3a32"
  plaster-lettering: "#f2eee4"
  brass: "#b8893a"
  brass-ink: "#121212"
  plaster: "#efece4"
  plaster-recess: "#e5e1d6"
  plinth: "#dcd7cb"
  vinyl: "#121212"
  ink-secondary: "#2c2a26"
  label-grey: "#5e5a52"
  hairline: "#cfc9bb"
  held-green: "#1f6b37"
  failed-red: "#b3261e"
  plot-support: "#2e5eaa"
  plot-refute: "#c8321c"
  plot-pass: "#1f7a3d"
  plot-mixed: "#a86400"
  plot-grey: "#8a8b86"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(42px, 5.8vw, 86px)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 112"
  figure:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
    fontFeature: "'tnum', 'lnum'"
  lead:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  lender:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.45
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.45
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.84em"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
spacing:
  gap-phone: "14px"
  gap-tablet: "20px"
  gap: "24px"
  margin-phone: "20px"
  margin-tablet: "32px"
  margin: "48px"
  header: "64px"
  measure: "38rem"
  max: "1360px"
components:
  entrance-wall:
    backgroundColor: "{colors.gallery-green}"
    textColor: "{colors.plaster-lettering}"
  plaque-button:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.brass-ink}"
    rounded: "{rounded.none}"
    padding: "0 28px"
    height: "56px"
  plaque-button-hover:
    backgroundColor: "{colors.plaster-lettering}"
    textColor: "{colors.gallery-green}"
  header-write:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.brass-ink}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  header-write-hover:
    backgroundColor: "{colors.gallery-green}"
    textColor: "{colors.plaster-lettering}"
  nav-link:
    textColor: "{colors.ink-secondary}"
    padding: "0 14px"
    height: "44px"
  nav-link-current:
    textColor: "{colors.vinyl}"
  plinth:
    backgroundColor: "{colors.plinth}"
    rounded: "{rounded.none}"
  index-row-hover:
    backgroundColor: "{colors.gallery-green}"
    textColor: "{colors.plaster-lettering}"
  specimen-held:
    backgroundColor: "{colors.plinth}"
    textColor: "{colors.vinyl}"
    padding: "14px 14px 16px"
  specimen-failed:
    backgroundColor: "{colors.vinyl}"
    textColor: "{colors.plaster}"
    padding: "14px 14px 16px"
  specimen-open:
    textColor: "{colors.vinyl}"
    padding: "14px 14px 16px"
  specimen-hover:
    backgroundColor: "{colors.gallery-green}"
    textColor: "{colors.plaster-lettering}"
  jump-link:
    backgroundColor: "{colors.plinth}"
    textColor: "{colors.vinyl}"
    padding: "16px 20px"
  jump-link-hover:
    backgroundColor: "{colors.gallery-green}"
    textColor: "{colors.plaster-lettering}"
  exit-wall:
    backgroundColor: "{colors.gallery-green}"
    textColor: "{colors.plaster-lettering}"
---

# Design System: Keshav

## Overview

**Creative North Star: "The Exhibition of Working Systems"**

The site is a painted national-gallery room: calm and heavy, not a cool white cube. Every project is an object on a warm grey plinth with a museum wall label beside it; the four kinds of work are four rooms (Production, Open source, Research, Independent), walked in the order a floor plan draws them. The visitor enters through a wall painted deep gallery green and lettered in plaster, walks warm plaster rooms lettered in black vinyl, and leaves through a second green wall that asks them to write. The one action, writing to Keshav, is a muted brass plaque. Nothing is decoration: the drawings on the plinths are made from published figures, and the one number that matters on each label sits in the same place every time so objects can be compared across rooms.

Density is gallery density: generous wall space between objects (64 to 112px), labels held to about 34 characters, one object at a time in full light. The world is light only, flat, square-cornered and typographic. Depth comes from the plinth's grey block and from light, never from shadow. Motion is the visit itself: the show title rises word by word without ever rewrapping, the floor plan is walked, the signature object is built down as you scroll, lettering opens on the width axis as it comes into view, and drawings are plotted as their plinths rise. Every moving thing has a finished state that is in the markup from the first render.

This world replaced the dark phosphor "field report" (dot field, Newsreader, Plex, JetBrains labels), which was rejected along with a light type-led homepage, a cinematic index, an illustrated field guide and a LaTeX report look. The developer-portfolio arrangement (hero, featured-card grid, dark terminal chrome) is the explicit anti-reference. Its first palette, a cool white cube with an exhibition blue (#3a52ee), was replaced by this painted gallery green with brass.

**Key Characteristics:**
- One gallery green, painted as whole walls at entrance and exit and used as small affordances in between; everything lettered on it is plaster.
- One muted brass for actions, always with black lettering.
- One family, Archivo, whose width axis carries the hierarchy: wide cut for vinyl titles, semi-wide for object titles, normal for labels and reading.
- The wall label is the component language: number, title, lender and date, medium, role, text, figure, always in that order.
- Grey plinth blocks instead of cards; square corners everywhere; no shadows.
- One state vocabulary for experiments: held, failed, open, each with a word and a drawn shape.
- The floor plan is the navigation, and a miniature of it in the header lights the room in view.

## Colors

A warm, quiet gallery (plaster, plinth grey, black vinyl) with one deep painted green that belongs to the walls you enter and leave by, and one muted brass for the action. The mood is a painted national-gallery room, calm and heavy.

### Primary
- **Gallery Green** (`gallery-green`, `--accent`): deep green paint on the entrance wall (the homepage's first screen) and the exit wall (the footer). Between them it marks only small affordances: room numbers, link hover, hover on specimens and jump links, the lit room in the "You are here" plan, the header button's hover, the focus ring, text selection, the caret and form accent colour. Green on plaster measures 10.42:1.
- **Plaster Lettering** (`plaster-lettering`, `--accent-ink`): everything lettered on the green walls, at every size, from the show title and the exit wall's "Write to Keshav" to the floor plan, credits, notes, links and the 2px rules. Plaster on green measures 10.62:1.

### Action
- **Brass** (`brass`, `--brass`) with **Brass Ink** (`brass-ink`, `--brass-ink`): the one colour for actions, always with black lettering (5.96:1). The entrance plaque button and the header's "Write to me" button.

### Neutral
- **Plaster** (`plaster`): the warm wall. Page background and header background.
- **Recessed Plaster** (`plaster-recess`): a panel set into the wall. Table-row hover, the targeted experiment record, the reproduce-command panel.
- **Plinth Grey** (`plinth`): the warm block an object stands on. Behind every drawing, every held specimen and every research jump link. Drawings are printed straight onto it (plates read `--plate` as plinth).
- **Black Vinyl** (`vinyl`, `--ink`): primary lettering on plaster, the 2px rules that head labels and tables, failed specimens. A soft black (#121212), not pure black.
- **Secondary Ink** (`ink-secondary`): label text, medium lines, summaries, inactive nav links (9.97:1 on plinth).
- **Label Grey** (`label-grey`): catalogue numbers, figure captions, dates, table heads. Metadata only, never running text (5.81:1 on plaster, 4.78:1 on plinth).
- **Hairline** (`hairline`): 1px dividers between rooms, table rows and records.

### Status and plot
- **Held Green** (`held-green`) and **Failed Red** (`failed-red`): the colour of the held and failed status shapes. Open takes Label Grey. Colour is never the only carrier: every state has its word and its shape.
- **Plot colours** (`plot-support`, a muted blue used only inside figures, 4.44:1 on plinth; `plot-refute`, `plot-pass`, `plot-mixed`, `plot-grey`): series inside figures only.

### Named Rules
**The Two Walls Rule.** Gallery Green fills a whole surface only twice per page: the entrance wall and the exit wall. Everywhere else it is an affordance no larger than a button hover, a numeral or a hover state.

**The Plaster on Green Rule.** Everything lettered on the green walls is plaster, at every size: the show title, the exit wall's "Write to Keshav", the floor plan, credits, notes, links and the 2px rules. Black never letters the green; black letters plaster and brass.

**The Brass Action Rule.** Brass is for actions only and always carries black lettering. It never fills a wall, a section or a status.

**The Word Beside the Colour Rule.** A status is a word plus a drawn shape (filled circle held, cross failed, dashed ring open); its colour only reinforces them.

## Typography

**Display Font:** Archivo at width 125 (with system-ui, sans-serif)
**Body Font:** Archivo at normal width (with system-ui, sans-serif)
**Label/Mono Font:** labels are Archivo; JetBrains Mono (with ui-monospace) is for code and command lines only

**Character:** One grotesk family stretched and condensed by its own width axis, the way an exhibition's vinyl lettering and its printed labels come from one house style. Wide and heavy reads as lettering applied to a wall; normal width reads as a label you stand close to.

### Hierarchy
- **Display** (800, wdth 125, clamp(42px, 5.8vw, 86px), 0.98): the show title on the entrance wall, page titles (PageHead, clamp(34px, 6.6vw, 84px)), the exit wall's ask, the next-case title. The only heading set this loud.
- **Room number** (800, wdth 62 opening to 125 on scroll, clamp(88px, 11vw, 168px), 0.8, Gallery Green): each room's numeral, as painted on the floor plan.
- **Headline** (700, wdth 118, 56px / 44px / 34px by breakpoint, 0.95): room names and section titles. A step quieter than Display, so the show title stays the loudest thing on the page.
- **Title** (700, wdth 112, 28px / 23px, 1.08): an object's title on its wall label; checklist room names at the same size in the wide cut.
- **Figure** (700, wdth 112, 26px, tabular lining numerals): the one number at the foot of a wall label. The same size at the end of an index row, and larger on case-page facts (800, wdth 112, 40px).
- **Lead** (400, 21px / 18px, 1.5): the wall text under a page title.
- **Body** (400, 17px / 16px, 1.6): reading. Line length held to 38rem in prose, 46 to 60ch in room and label text.
- **Lender** (600, 15px): the label's lender-and-date line, led by its catalogue number in Label Grey.
- **Label** (500, 13px / 12.5px, 1.45, sentence case, Label Grey): metadata, captions, field names in records.
- **Code** (JetBrains Mono, 0.84em, ligatures off): code, commands, identifiers.

### Named Rules
**The One Family Rule.** Archivo sets everything a visitor reads. A second family appears only inside `code`, `kbd` and `pre`.

**The Width Is the Voice Rule.** Hierarchy is carried by the width axis and weight, not by colour or case: 125 for vinyl titles and room names, 112 for object titles and figures, normal for labels and reading.

**The Wall-Label Voice Rule.** Metadata is set small, medium weight and in sentence case, as on a museum label. No uppercase tracking, no monospace costume.

## Layout

A 12-column grid inside a 1360px maximum, with outer margins of 48px (32px under 1100px, 20px under 720px) and gutters of 24px (20px, 14px). The header is a sticky 64px plaster strip with a hairline under it (two rows, 100px, on phones).

The entrance wall fills the first screen less a 72px strip, so room 1's plaster shows at the foot of the first view. On it the show title spans 8 columns top left, the floor plan sits in columns 9 to 12, the statement bottom left in 6 columns, and the plaque bottom right from column 8. On phones the plaque follows the title directly.

Each room opens with a head on the same grid: numeral in 2 columns, name in 5, room text in the last 5. A large exhibit is an 8:4 split, plinth left and label right, labels bottom-aligned to the plinth. Hung works run three across (two under 1100px, one under 720px). Rooms are separated by large vertical space (clamp(80px, 12vw, 160px)) and a hairline; objects within a room by clamp(64px, 8vw, 112px).

Case pages run a sticky 3-column margin of stack and links beside an 8-column main column; the research log sets each experiment as a ruled record with a 7rem id column. On phones, drawings keep a legible 760px width and pan across inside their plinth as the page scrolls (a sideways swipe under reduced motion) rather than shrinking.

## Elevation & Depth

The system is flat. There are no drop shadows anywhere. Depth is conveyed by two means: the plinth's grey block, which lifts an object off the plaster by tone alone, and light. Under JavaScript, an exhibit whose plinth is away from the middle third of the view sits under a 16% cool-dark overlay; when it enters that band, or is hovered or focused, the overlay fades over 700ms and the object is in full light. The wall label is never dimmed. With reduced motion or without JavaScript every plinth is lit.

### Named Rules
**The Lighting Rule.** An exhibit's plinth is lit when it stands in the middle of the view, and sits in a light shadow otherwise. The wall label is never dimmed.

**The Motion Rule.** Motion belongs to the visit, never to decoration, and it is tied to scroll so the visitor sets its pace:
- *Walking.* A room on the floor plan grows into a plaster wall lettered with the room's number and name; the page moves behind it and the wall lifts away.
- *Building.* The signature object (the GST returns status query) is pinned and built down as you scroll: 3,000 ms of ticks pull back to one green slab while the numeral counts down and narrows on the width axis. A three-step rail says where you are.
- *Opening.* Display lettering arrives condensed (wdth 62) and opens to its cut: the show title on load, page titles on load, room numerals and the exit wall's ask as they come into view.
- *Plotting.* A drawing is plotted left to right as its plinth rises into view. On a phone it pans across instead.
- *Arriving.* Index rows and specimens come up once, staggered, only if they start below the fold.
With reduced motion or without JavaScript, every one of these is a plain, finished document: no pinning, no hidden content, the ruler as a figure with its steps as a list.

**The Flat Wall Rule.** No box-shadow lifts a surface. An outline where one is needed (the open specimen) is a 1px inset line, not a shadow.

## Shapes

Square corners throughout (0px). Every block is a rectangle of a single flat tone: plinth, specimen, jump link, plaque button, header button. Structure is drawn with rules: a 2px black rule heads a wall label's figure, a table and an experiment ledger; on the green walls the plaque and the exit wall's link row are headed by a 2px plaster rule; 1px hairlines divide rows, rooms and records; 1px black rules head case-page margins and "next" links. The floor plan is drawn with thick square-capped walls with open door gaps. Status shapes are small drawn SVG marks (filled circle, cross, dashed ring) at 0.95em.

## Components

### Buttons
The site asks for one thing, writing to Keshav, and its buttons are the ask set as a plaque.
- **Shape:** square (0px), flat tone, no border.
- **Plaque (primary, on the entrance wall):** Brass block with black lettering (5.96:1), 19px weight 700 at wdth 112, 56px tall, 28px side padding, under a 2px plaster rule with its plaster note beneath. Full width on phones.
- **Hover / Focus:** the plaque turns plaster with Gallery Green lettering (180ms); on green the focus ring turns plaster. The header's "Write to me" button is Brass with black lettering, 40px tall, and turns Gallery Green with plaster lettering on hover.
- **Text links:** inherit colour with a 1px underline at 40% of the text colour; on hover the text and underline take Gallery Green. On the green walls links stay plaster and thicken their underline to 2px.

### Cards / Containers
There are no cards. The container is the plinth.
- **Corner Style:** square (0px).
- **Background:** Plinth Grey.
- **Shadow Strategy:** none; see the Lighting Rule.
- **Border:** none.
- **Internal Padding:** drawings fill the plinth edge to edge at 16:10.

### Wall Label (signature)
The label beside every object, always in one order: title (Title style, linked, a 2px underline drawing across on hover, the whole label answering the link); lender line led by "No. 1.2" in Label Grey; medium in italic Secondary Ink; the part played in Label Grey; the text at 15.5px; then the one figure at its foot under a 2px black rule, value over caption. Where a work published no figure, its state stands in that place. Labels are held to 34ch beside a plinth and 60ch on phones. The catalogue number is the same object number on the homepage, the checklist and the case page.

### Room Index
For work whose object cannot be shown (private code, unreleased): one ruled row per work under a small "Also in this room" line, in the order No., title with lender and medium, text and part played, then the one figure (or the state, with its drawn shape) at the end and an arrow. The whole row answers the title link; on hover or focus it lights Gallery Green, lettered in plaster, and the arrow steps forward. Rows arrive once, staggered. Under 900px a row stacks, with the figure under a 2px rule.

### The Ruler (signature)
The GST platform on the homepage: a pinned stage of the No. and title, the numeral (wdth tracking the value), a ruler of 300 ten-millisecond ticks over a ghost of the full 3,000 ms, the green slab, and a three-step rail (Before, The change, After) with one step's text lit. Below it, what the change cost beside the work's wall label.

### Specimens
Every registered experiment as a small square block in rows per program, in auto-fill columns of at least 188px with 6px gaps. Held: plinth. Failed: black with plaster lettering. Open: transparent with a 1px inset black line. Hover and focus: Gallery Green with plaster lettering. Each carries its shape, its id at 13px weight 700, its title, and a screen-reader word for the state. A key above the rows names the three states.

### Navigation
- **Floor plan:** a drawn plan of the four rooms with door gaps and an entrance arrow. The walls are an SVG drawn on top; each room under them is an ordinary HTML link placed on the same grid, with its number (wide 800), name (semi-wide 700) and count of works sized to the plan's width. On the entrance wall it is drawn in plaster; a room floor tints to 14% on hover and gains a dashed outline on focus. A plain caption explains it.
- **You Are Here:** on the homepage, once the visitor is past the entrance, a 52px miniature of the plan appears beside the name in the header with the room in view filled Gallery Green and its name beside it.
- **Header links:** 15px weight 500 Secondary Ink, 44px targets; hover goes to Black Vinyl; the current section is set weight 700 at wdth 112 with a 2px underline offset 6px. The name "Keshav" is wide 800 at 22px.

### Checklist
The /work page is the exhibition checklist: one table per room, headed by the room's green numeral and wide name, columns No., Work, Lender and date, Medium, State. A 2px black rule under the head, hairlines between rows, the whole row answering the title link and tinting to Recessed Plaster on hover. Under 900px each row stacks.

### Exit Wall
The footer: a Gallery Green wall with "Write to Keshav" in wide plaster lettering at clamp(44px, 7vw, 104px) (10.62:1), its underline appearing on hover; under it the address, underlined, and the one-line reason; then, under a 2px plaster rule, GitHub, LinkedIn and Ostrium Labs on the left and the colophon on the right. Nothing else: the header carries the pages and the entrance carries the floor plan.


## Do's and Don'ts

### Do:
- **Do** set every surface on Plaster and stand every object on a Plinth Grey block with square corners.
- **Do** keep Gallery Green to the entrance and exit walls plus button-sized affordances (the Two Walls Rule).
- **Do** letter everything on the green walls in plaster, at every size (the Plaster on Green Rule).
- **Do** set actions in Brass with black lettering, and only actions (the Brass Action Rule).
- **Do** carry hierarchy with Archivo's width axis: wdth 125 for vinyl titles, 112 for object titles and figures, normal for reading.
- **Do** give every object a wall label in the fixed order, with its catalogue number from the room order and its one figure in the fixed place at the foot.
- **Do** head labels, tables and ledgers with a 2px black rule (2px plaster on the green walls) and divide rows with 1px hairlines.
- **Do** express arrival as light on the plinth and keep every exhibit lit under reduced motion or without JavaScript.
- **Do** pair every status with its word and its drawn shape: held, failed, open.

### Don't:
- **Don't** add drop shadows, rounded corners, decorative gradient fills or glass to any surface.
- **Don't** reintroduce a dark theme, a dot or particle field, or a second display or serif family.
- **Don't** use monospace for labels, metadata or figure annotation; it is for code only.
- **Don't** set uppercase tracked kickers or eyebrows above headings; metadata belongs in the label, in sentence case.
- **Don't** build featured-card grids, a hero-plus-cards homepage or terminal chrome.
- **Don't** animate anything that is not tied to the visit (walking, building, opening, plotting, arriving), and never hide text that has no finished state in the markup.
- **Don't** hang raster imagery as an exhibit; the objects are drawings made from published figures.
- **Don't** flood a room's plaster with green or use green as a section background between the two walls.
- **Don't** letter the green walls in black, put green lettering on brass, or bring back the exhibition blue; blue survives only as `plot-support` inside figures.
