import { ItemView, WorkspaceLeaf, TFile, getAllTags, Plugin } from 'obsidian';
export const TAG_PANEL = 'tag-direction-panel';
export function tagColor(tag: string): number {
	let hash = 0;
	for (const c of tag.toLowerCase())
		hash = (hash * 31 + c.codePointAt(0)!) >>> 0;
	return hash % 8;
}
export class TagPanel extends ItemView {
	file: TFile | null = null;
	selected: string | null = null;
	getViewType() {
		return TAG_PANEL;
	}
	getDisplayText() {
		return 'Note tags';
	}
	getIcon() {
		return 'tags';
	}
	async onOpen() {
		this.file = this.app.workspace.getActiveFile();
		this.registerEvent(
			this.app.workspace.on('file-open', (file) => {
				if (file) {
					this.file = file;
					this.selected = null;
					this.render();
				}
			}),
		);
		this.registerEvent(
			this.app.vault.on('rename', (file, oldPath) => {
				if (
					file instanceof TFile &&
					(this.file === file || this.file?.path === oldPath)
				) {
					this.file = file;
					this.render();
				}
			}),
		);
		this.registerEvent(
			this.app.metadataCache.on('changed', () => {
				const active = this.app.workspace.getActiveFile();
				if (active) this.file = active;
				this.render();
			}),
		);
		this.render();
	}
	showTag(tag: string) {
		this.selected = tag;
		this.render();
	}
	render() {
		const root = this.contentEl;
		root.empty();
		root.createEl('h4', {
			text: this.file ? `Tags: ${this.file.basename}` : 'Note tags',
		});
		const cache =
			this.file && this.app.metadataCache.getFileCache(this.file);
		const tags = cache ? Array.from(new Set(getAllTags(cache) ?? [])) : [];
		const chips = root.createDiv({ cls: 'tag-panel-chips' });
		if (!tags.length)
			chips.createDiv({ text: 'No indexed tags in this note.' });
		for (const tag of tags) {
			const button = chips.createEl('button', {
				text: tag.startsWith("#") ? tag.slice(1) : tag,
				cls: `tag-panel-chip tag-chip-${tagColor(tag)}`,
			});
			button.setAttribute('dir', 'auto');
			button.addEventListener('click', () => this.showTag(tag));
		}
		if (!this.selected) return;
		const selected = this.selected;
		root.createEl('h4', { text: `Notes tagged ${selected.startsWith("#") ? selected.slice(1) : selected}` });
		const files = this.app.vault.getMarkdownFiles().filter((file) => {
			const c = this.app.metadataCache.getFileCache(file);
			return (
				c &&
				(getAllTags(c) ?? []).some(
					(tag) => tag.toLowerCase() === selected.toLowerCase(),
				)
			);
		});
		if (!files.length) root.createDiv({ text: 'No indexed notes found.' });
		for (const file of files) {
			const link = root.createEl('button', {
				text: file.path,
				cls: 'tag-panel-file',
			});
			link.addEventListener('click', () => {
				void this.app.workspace.openLinkText(file.path, '', false);
			});
		}
	}
}
export async function openTagPanel(plugin: Plugin, tag?: string) {
	let leaf = plugin.app.workspace.getLeavesOfType(TAG_PANEL)[0];
	if (!leaf) {
		leaf = plugin.app.workspace.getRightLeaf(false)!;
		await leaf.setViewState({ type: TAG_PANEL, active: true });
	}
	await plugin.app.workspace.revealLeaf(leaf);
	if (tag && leaf.view instanceof TagPanel) leaf.view.showTag(tag);
}
export function setupTagPanel(plugin: Plugin) {
	plugin.registerView(TAG_PANEL, (leaf: WorkspaceLeaf) => new TagPanel(leaf));
	plugin.addCommand({
		id: 'open-note-tags',
		name: 'Open note tags',
		callback: () => {
			void openTagPanel(plugin);
		},
	});
	plugin.addRibbonIcon('tags', 'Open note tags', () => {
		void openTagPanel(plugin);
	});
	plugin.registerMarkdownPostProcessor((el) => {
		el.querySelectorAll<HTMLAnchorElement>('a.tag').forEach((anchor) => {
			const tag = anchor.getAttribute('href') || anchor.textContent || '';
			if (anchor.childNodes.length === 1 && anchor.firstChild?.nodeType === Node.TEXT_NODE && anchor.textContent?.startsWith("#")) { const label = anchor.textContent; anchor.empty(); anchor.createSpan({ cls: "tag-direction-hash", text: "#" }); anchor.appendText(label.slice(1)); }
			anchor.addClass(`tag-chip-${tagColor(tag)}`);
			anchor.addEventListener('click', (event) => {
				event.preventDefault();
				event.stopPropagation();
				void openTagPanel(plugin, tag);
			});
		});
	});
}
