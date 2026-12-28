# My Tags — Development Notes

A local experimental version in the test vault, not a published plugin.

## Approach
`styles.css` isolates tag direction in reading view. `src/main.ts` uses the CodeMirror syntax tree to identify tag ranges and isolate their direction in the editor. The change is visual only; it does not add direction characters to Markdown files.

## Development
Edit `src/main.ts` or `styles.css`. Run `npm run build` from the project folder to produce `main.js`. In the test vault, disable and re-enable the plugin to reload it, then test reading view and Live Preview.

## Manual tests
English tags in Arabic text, an Arabic tag, a nested tag, and a tag with an underscore and digits were tested. Clicking `#tag_42` opened search, and typing inside a new tag continued in the expected direction. The code example `#notatag` was not treated as a tag.

These are preliminary tests, not comprehensive coverage. Test selection, copying, editing, mixed cases, large files, and other versions before distribution. The editor approach depends on Obsidian syntax node names and may be affected by updates.

The last `npm audit` reported 8 dependency advisories (7 moderate and 1 high); review npm before distribution.

## Experimental tag experience
Tags appear as colored chips with colors stable by name in reading view and Live Preview. The `Open note tags` command shows the current note's tags in a panel. In reading view, clicking a tag opens the panel and shows matching notes; in Live Preview, clicking retains the usual search behavior. The panel uses Obsidian's index and matches the full tag name without regard to case.

Colors are in `styles.css`; the remaining parts are in `src/tag-panel.ts`. A nested tag is handled by its full name. Tags remain Markdown, not independent objects like in Capacities. In manual testing in the test vault, the build succeeded; the panel showed two results for the same tag and opened one note. Updating the panel after renaming a note, adding a tag, and copying note text into another note worked in the tested example.

It has not yet been tested on mobile or a large vault, or with all themes, plugins, and editing cases. This is a local, unpublished version, not a complete match for Capacities.

## Visually hiding the hash
The `#` remains in Markdown, while the tag chip appears without it in reading view, Live Preview, and the tag panel. Source mode shows the marker. In Live Preview it appears when the cursor enters the tag or the tag is selected, and hides again when the cursor moves away. The panel displays the name without the marker; clicking in reading view opens matching notes, while Live Preview retains Obsidian's usual search behavior.

In manual testing, the hash appeared while writing and editing a tag, disappeared when the cursor moved away, and returned when selected. Source mode showed the marker. Keyboard navigation, selection and copying (which retained the hash), and clicking a nested tag in reading view to show matching notes were tested. The temporary test tag was removed. Not all selection cases, themes, plugins, mobile devices, or performance in a large vault were tested.

## Tag text alignment
In the test sample, Live Preview inherited a 21px line-height for a 14px tag and added 3.5px of internal vertical padding, while reading view used a 14px line-height with no vertical padding. The text metrics in the Live Preview chip were aligned with reading view, and the original background, border, and padding inside the chip wrapper were removed to avoid mismatched layers.

Arabic, English, and nested tags in the mixed sample were checked visually. After the change, the Arabic tag measured 14px line-height and zero internal padding. Writing and editing a tag, selection, hiding the hash when moving away, clicking in reading view, and Live Preview search were tested. Other themes, sizes, and devices still need testing.
