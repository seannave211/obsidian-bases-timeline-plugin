# Bases Timeline

A vertical, chronological view of the notes in an Obsidian Base, for looking back over journals, events and history.

## Language

**Timeline**:
A vertical, chronological sequence of entries. It records when things happened and is not a planning tool.
_Avoid_: Gantt chart, roadmap, calendar

**Entry**:
A single note as it appears on a timeline.
_Avoid_: Item, event, card

**Date property**:
The property the user selects to place entries on the timeline.
_Avoid_: Start field, timestamp

**Date group**:
The entries that share one calendar day in the date property, whatever their times. A partial date forms its own date group.
_Avoid_: Bucket, section

**Folded**:
A date group whose entries are hidden, or a year whose date groups are all hidden.
_Avoid_: Collapsed, closed

**Partial date**:
A date known only to the month or the year, such as `1850-06` or `1850`.
_Avoid_: Fuzzy date, approximate date

**End date**:
An optional date that gives an entry a duration. The entry still sits at the date from its date property.
_Avoid_: Due date, deadline

**Undated group**:
The separate group holding entries that have no value for the date property.
_Avoid_: Unscheduled, backlog

**Section**:
One of the stacked timelines produced when the Base's own "Group by" is set.
_Avoid_: Group, lane, swimlane
