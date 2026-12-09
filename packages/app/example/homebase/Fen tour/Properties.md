---
tags:
  - tour
  - properties
subject: Torts
week: 3
weight: 40
briefed: true
submitted: false
due: {{example-date:+7}}
reviewed: {{example-date:-1}}
reading: "[[Reading notes]]"
---

The rows above are this note's **properties**, one of each kind:

| Property | Kind | Try |
|---|---|---|
| `tags` | List | Type a tag and Enter for a new chip; Backspace removes the last |
| `subject`, `reading` | Text | A value can be a link: click `reading` to open it |
| `week`, `weight` | Number | Letters are refused |
| `briefed`, `submitted` | Checkbox | A click ticks it |
| `due`, `reviewed` | Date | A date picker; the date is shown in your format |

- The icon before a name is its kind: click it to choose another. The choice holds for that name in every note, and is kept in `.fen/types.json`.
- **⌘;** or **+ Add property** adds one. A name no note uses yet asks its kind, with a guess from its name.
- Names and values from other notes are suggested as you type: try `subject`, whose values include Contracts.
- **Edit as YAML** (the button beside them) shows them as they are written in the file.
- From the keyboard: ↑ on the first line of the note reaches the properties, and Esc returns to the text.

The [[Databases]] note shows these same properties gathered from many notes into tables.
