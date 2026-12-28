import { setupTagPanel, tagColor } from "./tag-panel";
import { Plugin, editorLivePreviewField } from "obsidian";
import { syntaxTree } from "@codemirror/language";
import { Prec, RangeSetBuilder } from "@codemirror/state";
import { Decoration, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";

const tagMark = (tag: string) => Decoration.mark({ class: `tag-direction-isolate tag-chip-${tagColor(tag)}`, attributes: { dir: "auto" }, bidiIsolate: null });

function tagRanges(view: EditorView) {
	const builder = new RangeSetBuilder<Decoration>();
	let start = -1, end = -1, hasEnd = false;
	const flush = () => { if (start >= 0 && hasEnd) { const raw = view.state.doc.sliceString(start, end); const selected = view.state.selection.ranges.some(r => r.from <= end && r.to >= start); const hide = view.state.field(editorLivePreviewField, false) && !selected && raw.startsWith("#"); if (hide) { builder.add(start, start + 1, Decoration.mark({ class: "tag-direction-hidden-hash", bidiIsolate: null })); builder.add(start + 1, end, tagMark(raw)); } else builder.add(start, end, tagMark(raw)); } start = -1; end = -1; hasEnd = false; };
	syntaxTree(view.state).iterate({ from: view.viewport.from, to: view.viewport.to, enter(node) { if (node.name.includes("hashtag-begin")) { flush(); start = node.from; end = node.to; } else if (node.name.includes("hashtag") && start >= 0) { if (node.from === end) { end = node.to; hasEnd = true; } else { flush(); } } } });
	flush();
	return builder.finish();
}

class TagDirectionView {
	decorations: ReturnType<typeof tagRanges>;
	constructor(view: EditorView) { this.decorations = tagRanges(view); }
	update(update: ViewUpdate) { if (update.selectionSet || update.docChanged || update.startState.field(editorLivePreviewField, false) !== update.state.field(editorLivePreviewField, false) || update.viewportChanged || syntaxTree(update.startState) !== syntaxTree(update.state)) this.decorations = tagRanges(update.view); }
}

const tagDirection = ViewPlugin.fromClass(TagDirectionView, { provide: plugin => [EditorView.outerDecorations.of(view => view.plugin(plugin)?.decorations ?? Decoration.none), EditorView.bidiIsolatedRanges.of(view => view.plugin(plugin)?.decorations ?? Decoration.none)] });

export default class TagDirectionPlugin extends Plugin {
	    onload() { this.registerEditorExtension(Prec.lowest(tagDirection)); setupTagPanel(this); }
}
