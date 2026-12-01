# Quest Journal: Interactive To-Do List

A to-do list styled as a retro adventurer's journal. Tasks are "quests", each one can carry points to remember, and everything is still there after the page is reloaded.

## Features
- Add a task with the button or the Enter key; empty tasks are rejected
- Mark a task done (crossed out and stamped "Cleared") or undo it
- Delete a task, or clear all completed tasks at once
- Write points to remember under a task, and add or edit them later
- Counter of remaining tasks and a progress bar
- Filter by All, Active and Done
- Dark theme (campfire night) by default, with a switch to a light theme (parchment); your choice is remembered
- Works on phones and computers, and with the keyboard

Keyboard shortcuts: Ctrl + Enter saves a note, Escape cancels note editing.

## Built with
HTML, CSS and plain JavaScript. Fonts: Cinzel and Alegreya from Google Fonts.

## Files
| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Layout and the light and dark colours |
| `app.js` | Tasks, notes, filters, saving and the theme switch |
| `favicon.svg` | Browser tab icon |

## How data is saved and loaded
All tasks are kept in one JavaScript array. Each task is an object:

```js
{ id: 1, text: "Buy milk", note: "Two packets", done: false }
```

- **Saving:** after every change, `save()` turns the array into text with `JSON.stringify` and stores it in `localStorage` under the key `questTasks`.
- **Loading:** when the page opens, `load()` reads that text and turns it back into an array with `JSON.parse`. This is inside `try/catch` and each entry is checked, so damaged data gives an empty or cleaned list instead of breaking the page.
- **Theme:** the light or dark choice is stored separately under `questTheme`.
- **Safety:** typed text is shown with `textContent`, never `innerHTML`, so it cannot run as code.

The data stays in the visitor's own browser. It is not sent anywhere and does not move between devices.

## Live link
https://sanjeev-suresh07.github.io/Fullstack-intern/interactive-todo-list-localstorage/

## How to view
Open the folder in VS Code and run `index.html` with the Live Server extension.
