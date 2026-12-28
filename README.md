# My Tags

My Tags is an experimental Obsidian plugin for tag display and navigation, including mixed Arabic and English text.

## Features

Tags appear as colored chips with a stable color per name in Reading view and Live Preview. Tag direction is isolated to keep the hash and tag text in the intended order. The hash is hidden visually outside editing and selection, but remains in Markdown.

Use the Open note tags command to display the current note's tags and matching notes. In Reading view, clicking a tag opens matching notes in the panel; clicking in Live Preview retains Obsidian's search behavior.

## Development

Run `npm install` and `npm run build` in the project directory. The build produces `main.js`. Test with `manifest.json`, `main.js`, and `styles.css` in a test vault's plugin folder; reload the plugin after changes.

This is an experimental development version, not listed in the community directory. The current manifest ID is a development placeholder and must be changed before submission. Tests are preliminary; see DEVELOPMENT.md for details and limitations.

## License

See LICENSE. This project started from the Obsidian sample plugin.
