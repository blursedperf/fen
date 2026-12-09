# Databases

The built-in **Database** plugin shows the pond's notes in a table, one row per note and a column per property:
every case with its court and year, every reading with its week, every assignment with its due date. Turn it on in
**Settings › Plugins**.

## Making one

Run **New database** from the Jetty. It makes `Untitled database.base` in the folder of the note you have open and
opens it, showing every note. Rename it as you would a note. Databases are found in the Jetty's search like notes
(type part of the name), under **Databases**.

## Choosing what it shows

- **Filter**: show only the notes **in a folder** (and the folders inside it), or **where a property is** a value.
  Choose the property, then one of the values it has in your notes, or *is empty*. Each filter shows as a chip under
  the toolbar; choose a chip to remove it. A list property matches when it holds the value ("topics has duty").
- **Group**: by **folder**, or by any property. A list puts its note under each of its items, so a case with the
  topics *duty* and *breach* is listed under both. Notes without a value come last, under *No value*. Choose a group's
  heading to fold it away.
- **Columns**: tick the properties to show, listed by their kind (text, list, number, checkbox, date), and the
  note's own details (folder, modified, created, tags …).
- **Sort**: choose a column's heading to sort by it, again to reverse, a third time to stop. Notes without a value
  stay at the end either way. Right-click a heading (or press the menu key, or Shift+F10) to sort, group by it,
  filter by one of its values, or hide it.

Every change is saved in the database's file at once. The table follows your notes: change a note's properties and
its row changes with them.

## The file

A database is a small YAML file in your pond, the same format as Obsidian's Bases, so one made in either app opens
in the other:

```yaml
filters:
  and:
    - file.inFolder("Torts")
views:
  - type: table
    name: Cases
    order: [file.name, note.court, note.year, note.topics]
    sort:
      - property: note.year
        direction: DESC
    groupBy:
      property: note.court
      direction: ASC
```

Filters can also be written by hand: `court == "HCA"`, `year >= 1990 && year < 2000`, `topics.contains("duty")`,
`file.hasTag("case")`, `review < today() + "1 week"`, combined under `and`, `or` and `not`. A property whose name
has spaces or dashes is written `note["hearing date"]`. A file with several `views` shows them as tabs. A filter Fen
cannot read is named above the table, and every note is shown until it is fixed.

Databases only read your notes in this step; editing values from the table is coming.
