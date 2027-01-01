// The name of the tab tells it too, while he looks at another window. The lost line goes before a call for help.
const words = {};
let plain;
export function headline(who, text) {
  plain ??= document.title;
  words[who] = text;
  document.title = words.lost || words.help || plain;
}
