---
tags: [tour]
---

A database is a table of notes, a row for each note and a column for each property. The notes stay where they are: the database only gathers them.

## A database file

[[Cases.base]] gathers every case brief in the pond. Open it, then try:

- Its views: **By court** (grouped), **To brief** (filtered to `briefed` unticked, soonest review first), **By topic** (a note with two topics is under both) and **Torts** (one folder).
- **Filter**, **Group** and **Columns** in its toolbar; click a column's heading to sort by it.
- Edit a value in a cell: **Enter** or typing starts, **Enter** keeps it, **Esc** puts it back, **Space** ticks a checkbox, and **⌘Z** undoes it. The change is written into that note's properties.

[[Assessments.base]] gathers the assignments by due date.

## A database in a note

The file's **To brief** view, shown here (its Open button opens the file):

![[Cases.base#To brief]]

A database written in this note itself, as a `base` block. Put the cursor in it to see its text:

```base
filters: file.inFolder("Contracts")
views:
  - type: table
    name: Contracts notes
    order: [file.name, file.folder, type, court, year]
    sort:
      - property: file.name
        direction: ASC
```

## The Properties panel

The Jetty's **Properties** panel lists every property in the pond by kind. → on a property shows its values with how many notes have each, and → on a value the notes. **New database grouped by…** makes a database from one.
