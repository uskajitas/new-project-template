# UI guidelines

Every person and agent that touches the __PROJECT_NAME__ client reads this first. These are rules for patterns; nothing here is about one page. When a rule changes, change it here in the same commit as the code.

## Sections

### Shape of a section

The side menu has groups. Each item in a group opens a **section**. A section page always has the same shape, top to bottom:

1. **Title**: the section's name (`PageTitle`).
2. **Tabs**: under the title, on the left (`PageTabs` in `ui/master_detail/Tabs.tsx`). One tab per kind of thing the section holds. The tabs never move: same place, same order on every tab. Each tab has its own route.
3. **The tab's content**: one table, or cards stacked one under the other, full width.

### Adding to a section

A new kind of thing in a section is a new tab, never a new side-menu item and never a second table on the same tab.

### Groups inside a tab

When one table holds things of several kinds, the kinds are **sub tabs** (`SubTabs` in `ui/master_detail/Tabs.tsx`): one joined bar above the filter panel, the open group filled in its colour, its count beside the name. One table shows at a time; never stacked group cards.

### Master tables

A thing is defined once, in its own master table, and shown everywhere as that same thing. Other places keep only a reference to it (to inspect it and link to it), never a copy: a list of references shows the thing's name and links to its one detail page. When a thing is "installed" or "assigned" somewhere, that is a reference with what belongs to that place only (a note, a date), never a second definition.

## Filter panel

### Every table has one

On top of every table sits its filter panel (`FilterBar` in `ui/master_detail/FilterBar.tsx`), always the same:

- **Left:** the search bar. It is always there and always first.
- **Middle:** any other filter the table needs (a `Dropdown`), after the search.
- **Right:** the **Add (entity)** button, a primary button. Only shown to people who may add.

Filters live on the page, never in the side menu.

### Adding

**Add** opens a form in a `Modal`: the fields, then **Cancel** (alt button) and **Add (entity)** (primary) at the bottom right. The table only lists; it never holds an add form.

## Tables

### One line per row

A row is always one line high. Text that does not fit is cut with an ellipsis (`Trunc` in `ui/tooltips/HoverCard.tsx`); a list of chips that does not fit shows what fits and a count (`TruncChips`). A chip that stands for a thing links to that thing.

### One scrollbar

The page scrolls, never a table or a card inside it: one scrollbar on the right. Only a table wider than the page scrolls sideways. The one exception is a floating box (a tooltip, a dropdown, a modal), which has a limited height and scrolls inside.

### Pager

A table with more than 50 rows gets the pager under it, in the middle (`Pager` and `usePage` in `ui/components/pager.tsx`): « first, ‹ previous, the page and how many there are, › next, » last, and the page size beside it (20, 50, 100, 200, 500; 50 to start). A big table asks the server for one page at a time; a small one already loaded is cut in the browser.

### Rows open the detail

Clicking a row opens the item's detail page.

## Tooltips

### Interactive tooltips

What was cut goes into an **interactive tooltip** (`HoverCard` in `ui/tooltips/HoverCard.tsx`): it opens on hover and stays while the pointer is on it, so its content can be selected, clicked and copied. Chips in it copy themselves on click, or link when they stand for a thing; text has a Copy button. Use `data-tip` for ambiguous icons in menus and toolbars. Obvious controls such as arrows, handles, drop zones and resize controls do not show hover tooltips; give them accessible labels instead. Never use the browser's native `title` tooltip; the tooltip layer converts legacy `title` attributes to `data-tip`.

### Limited height, long values

A tooltip has a limited height and scrolls inside when its content is taller. A long value shows only its start (a few hundred characters) and its length; the copy icon gives the whole raw value, to inspect elsewhere.

### One at a time

Only one tooltip is open at a time: opening one closes the one before (`ui/tooltips/registry.ts`). Text that has an interactive tooltip never gets a plain one too.

## Master → detail

### List and detail

Every entity has a **list** (the master: the tab's table) and a **detail** (one item). The list only lists; the detail is **its own page**, at one address. Opening a thing from anywhere goes to that same page.

### Breadcrumb

The detail is too deep to keep the section's title and tabs, so they go: the **breadcrumb** takes their place at the top (`Crumbs` in `ui/master_detail/Crumbs.tsx`) and is the way back. No back button beside it. The breadcrumb is the full path, `List / item`, and for something that lives inside an item, `List / item / Sub list / sub item`; each part links to its page.

### Title line

Under the breadcrumb: the type tag (`TypeTag`), the name, its state as a dot (the word in the tooltip) and at most one tag. Nothing under the title: no line of facts.

### Tabs are lazy

A tab loads on demand, when it is opened; its sibling tabs never load. Each tab asks the server for its own part (`useApi` in `ui/data/useApi.ts`), and the page's first answer carries only what the open tab shows.

### Tabs and cards

Then the detail's own **tabs** (`Overview` first), same rules as section tabs. Each tab's content is **cards stacked** one under the other, full width (`Stack` in `ui/master_detail/detail.tsx`), one card per subject.

### Inside a card

Facts are organised, not listed: the numbers that matter are big tiles in their own colour (`Figures`, `Figure`); the rest are rows on a darker tone with a dim label and the value (`Rows`, `Row`).

Only facts about the item itself. Running signals (health, load, heartbeats) belong to their own place; never a word or number without saying what it is (a tooltip if the label is not enough).

### Special views

An entity with a special view (a visualizer, a map) keeps master → detail; the special view is one click away from the detail and from each row, and never replaces them.

## Buttons

### Four kinds

From `Button` in `ui/components/button.tsx`, each tuned in **Look → Buttons**:

| Kind      | `$variant`                | For                                               |
| --------- | ------------------------- | ------------------------------------------------- |
| Primary   | `primary`                 | the main action of a place: Add, Save             |
| Secondary | `secondary` (the default) | other actions                                     |
| Alt       | `alt`                     | Cancel, Close, Back, pager arrows                 |
| Danger    | `danger`                  | Remove, Delete (always asks with `confirmDialog`) |

### One primary per place

A place has one primary button. Buttons never wrap their label.

## Look

### Colours and surfaces

Colours, glass, fonts and buttons come from the Look (CSS variables written by `look/apply.ts`; everything about the Look is in `client/src/look`: one panel, one model, saved per scope (the app and the landing)). Never hardcode a colour or a font in a component; read `var(--c-…)`, `glass('…')`, `var(--btn-…)`.

### Controls

No browser controls: no native `select`, checkbox, range or date picker. Use `Dropdown`, `Check`, `Range` (`ui/components/dropdown.tsx`, `ui/components/controls.tsx`).

For color settings, use the shared `EasyColor` picker (`ui/components/easy_color.tsx`), not a browser color input.

### Words

Copy is short: a title and at most one short line of new fact. No explanations in the UI; a tooltip says the rest. People are shown by their account picture and name, never "you". No invented terms: a word the owner did not use gets a tooltip that says what it is, or goes.

## Reuse

### Context menus

Context menus render in a document-body portal and stay within the viewport. They must not be clipped by a panel, board, visualizer, or scroll container. Clicking outside closes them.

### Selection

Selection borders are transparent pointer-through overlays above the content. Selecting an item does not change that item's size, layout, or surface styling; the selection can always be cleared.

### One component per pattern

Shared pieces live in `client/src/ui`, one folder per kind: `shell` (side menu, top bar, account), `master_detail` (tabs, sub tabs, breadcrumb, filter panel, table, pager, detail cards, type tag, state dot), `tooltips`, `modals`, `controls` (buttons, fields, dropdowns), `data` (loading from the server, remembering in the browser), `time`, `code` (highlighting, markdown, file tree), `icons`, `effects`. `primitives.tsx` holds the base pieces (title, card, badge, chip, empty, error). Pages live in `client/src/pages` grouped like the side menu. Docs → Source code → Components shows each piece and where it is used.

A piece that two pages need is one component in `ui/`, used by both. Never the same code written twice, never a pattern rebuilt inside a page.

### Rules are general

These guidelines describe patterns. A rule that only fits one page is not a rule: make it general or leave it out.

### This page

These guidelines follow themselves: a title, one tab per topic, cards stacked.
