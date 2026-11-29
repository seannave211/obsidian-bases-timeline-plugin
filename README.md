# Bases Timeline

A vertical, chronological view for [Obsidian Bases](https://help.obsidian.md/bases), for looking back over journals, events and history. It never edits your existing notes, works on desktop and mobile, and needs Obsidian 1.10.0 or later.

## Use

1. Open a Base, add a view and select the **Timeline** layout.
2. In the view options, set **Date property**. Optionally set **End date property**.
3. Set **Alignment** to place the timeline in the center (the default), on the left or on the right.
4. Turn on the properties to show on each card in the **Properties** menu.

## Dates

| Written as         | Example            |
| ------------------ | ------------------ |
| Year               | `1850`             |
| Year and month     | `1850-06`          |
| Date               | `1850-06-15`       |
| Date and time      | `2026-03-05T17:30` |

Years need four digits (`0850`). Year and year-month values must be stored in a text or number property. In note properties, time zone offsets are ignored and dates are read as written. Dates that come from formulas follow Obsidian's own conversion. BCE years and invented calendars are not supported.

## Order and grouping

- Notes on the same day share a group.
- A year or month on its own sits at the top of that year or month.
- Add the date property to the **Sort** menu to choose oldest or newest first. The default is newest first.
- Within a day, notes without a time come first, then timed notes in the same direction. Other sort rules break ties.
- **Group by** gives each group its own timeline.
- A day's heading links to the note named `YYYY-MM-DD`, like `[[2026-03-05]]`. Selecting a link to a missing note creates it. Month, year and **Undated** headings are not links.
- Select a dot to fold or unfold that date's notes. Folds are saved for each view, so folding edits the `.base` file.
- The chevron beside a year hides everything under it, like folding a list item, and shows how many notes are hidden. Dates keep their own folds.
- The minimize icon in a year heading folds every date's notes in that year. Once they are all folded, it becomes a maximize icon that unfolds them.
- Notes with no date, or an unreadable one, are listed under **Undated**. A warning icon marks unreadable dates and ignored end dates.

## Develop

```bash
npm install
npm run dev     # rebuild on change
npm test        # date reading, grouping and ordering
npm run lint
npm run build
```

To install by hand, copy `main.js`, `manifest.json` and `styles.css` to `<Vault>/.obsidian/plugins/bases-timeline/`.
