# Databases

The built-in **Database** plugin shows the pond's notes in a table, one row per note and a column per property:
every case with its court and year, every reading with its week, every assignment with its due date. Turn it on in
**Settings › Plugins**.

![A database of cases grouped by topic](/screenshots/53-database.png){.shot}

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

## Editing values

Change a note's properties right in the table, without opening it:

- **Arrow keys** move between cells (Tab goes into the table and out again; Home and End go to the ends of a row).
- **Enter** (or F2, or a double-click) edits the cell in a field: **Enter** keeps it, **Tab** keeps it and moves to
  the next cell, **Esc** puts it back. Or just start typing on a cell to replace its value.
- A **list** is edited as chips, as in a note's properties: type an item and press **Enter** (or a comma) to add it,
  or choose one your notes already use from the suggestions; **Backspace** in the empty field removes the last chip,
  **×** removes any. **Enter** in the empty field keeps the list.
- A **date** gets a date picker; a **number** must be a number.
- A **checkbox** ticks with **Space** or a click.
- **Delete** clears a value.
- **⌘Z** (Ctrl+Z) in the table undoes the last change made in it.
- On a note's name, **Enter** opens the note (**⌘Enter** in a new tab).

Only the property you change is rewritten: the note's other properties keep their order, quoting and comments.
Names, folders and dates of the file itself are shown but not edited here.

## Databases in notes

A database can sit in a note, between your paragraphs:

![A database written in a note, listing cases still to brief](/screenshots/56-database-in-note.png){.shot}

- **`![[Cases.base]]`** shows that database (its first view); **`![[Cases.base#To review]]`** shows the view named
  *To review*. Its **Open** button opens the database in a pane.
- A **```` ```base ```` block** holds a database of its own, written in the note in the same YAML as a `.base` file:

  ````markdown
  ```base
  filters: file.inFolder("Torts") && briefed == false
  views:
    - type: table
      name: To brief
      order: [file.name, note.court]
  ```
  ````

Type **/database** in a note to insert a block that shows the notes in the note's folder, ready to filter and
group; **/embed a database** chooses one of your `.base` files and embeds it.

Both work as a database in a pane does: filter, group, sort and edit values in the table. A change to the view is
saved where it is written: in the `.base` file for an embed, in the block for a block. In live preview, put the
cursor in the block (or choose the **</>** button on it) to see and edit its text.

## The Properties panel

![The Properties panel: court opened to its values, and HCA to its cases](/screenshots/55-docket-properties.png){.shot}

The Database plugin also adds a **Properties** panel to the Jetty: every property your notes use, under its kind
(text, list, number, checkbox, date), with how many notes use it. **Enter** on a property shows its values, each with
how many notes have it (a list's items each count); **Enter** on a value shows those notes with their folders, and
**Enter** on a note opens it (**⌘Enter** to the right). **→** on a property offers **New database grouped by** it,
which makes a database of the notes that have it, grouped by its values.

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
