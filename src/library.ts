import { deleteRom, listRoms, putRom, type RomRecord } from './db';
import { escapeHtml, fmtSize, fmtTime } from './util';

export function renderLibrary(root: HTMLElement): void {
	root.innerHTML = `
		<header class="site-header">
			<div class="brand">
				<span class="brand-mark">▣</span>
				<div>
					<h1>掌上主机</h1>
					<p>浏览器里的 GBA · 免安装 · 跨平台</p>
				</div>
			</div>
		</header>
		<main class="wrap">
			<section class="dropzone" id="dropzone" tabindex="0" role="button" aria-label="导入 ROM 文件">
				<input type="file" id="file-input" accept=".gba" multiple hidden />
				<p class="drop-title">把 .gba ROM 拖到这里，或点击选择文件</p>
				<p class="drop-sub">ROM 仅保存在你自己的浏览器里（IndexedDB），不会上传到任何服务器。<br />请使用合法获得的游戏文件。</p>
			</section>
			<section class="lib-head">
				<h2>游戏库</h2>
				<span class="lib-count" id="lib-count"></span>
			</section>
			<section class="rom-grid" id="rom-grid"></section>
		</main>
		<footer class="site-footer">
			<p>模拟核心 EmulatorJS (mGBA WASM) · 存档保存在本地 · <a href="https://github.com/interset-wq" target="_blank" rel="noopener noreferrer">GitHub</a></p>
		</footer>
	`;

	const dropzone = root.querySelector<HTMLElement>('#dropzone')!;
	const fileInput = root.querySelector<HTMLInputElement>('#file-input')!;
	const grid = root.querySelector<HTMLElement>('#rom-grid')!;
	const count = root.querySelector<HTMLElement>('#lib-count')!;

	dropzone.addEventListener('click', () => fileInput.click());
	dropzone.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' || e.key === ' ') fileInput.click();
	});
	fileInput.addEventListener('change', () => void importFiles(fileInput.files));

	['dragover', 'dragenter'].forEach((evt) =>
		dropzone.addEventListener(evt, (e) => {
			e.preventDefault();
			dropzone.classList.add('dragging');
		})
	);
	['dragleave', 'drop'].forEach((evt) =>
		dropzone.addEventListener(evt, (e) => {
			e.preventDefault();
			dropzone.classList.remove('dragging');
		})
	);
	dropzone.addEventListener('drop', (e) => {
		if (e.dataTransfer?.files.length) void importFiles(e.dataTransfer.files);
	});

	grid.addEventListener('click', async (e) => {
		const btn = (e.target as HTMLElement).closest('[data-action]') as HTMLElement | null;
		if (!btn) return;
		const id = btn.dataset.id!;
		if (btn.dataset.action === 'play') {
			location.hash = `#/play/${id}`;
		} else if (btn.dataset.action === 'delete') {
			const rom = btn.closest('.rom-card')?.querySelector('.rom-name')?.textContent ?? '该 ROM';
			if (confirm(`确定删除「${rom}」吗？其导入记录将被移除（核心内保存的存档不受影响）。`)) {
				await deleteRom(id);
				await refresh();
			}
		}
	});

	async function importFiles(files: FileList | null): Promise<void> {
		if (!files?.length) return;
		const gbaFiles = [...files].filter((f) => f.name.toLowerCase().endsWith('.gba'));
		if (!gbaFiles.length) {
			alert('只支持 .gba 格式的 ROM 文件');
			return;
		}
		for (const f of gbaFiles) {
			await putRom(f.name, f);
		}
		fileInput.value = '';
		await refresh();
	}

	async function refresh(): Promise<void> {
		const roms = await listRoms();
		count.textContent = `${roms.length} 个游戏`;
		grid.innerHTML = roms.length
			? roms.map((r) => card(r)).join('')
			: `<p class="lib-empty">还没有游戏。导入一个 ROM 开始吧。</p>`;
	}

	function card(r: RomRecord): string {
		const title = escapeHtml(r.name.replace(/\.gba$/i, ''));
		return `
			<article class="rom-card" data-id="${r.id}">
				<div class="rom-screen" aria-hidden="true">▶</div>
				<div class="rom-meta">
					<p class="rom-name">${title}</p>
					<p class="rom-sub">${fmtSize(r.size)} · ${fmtTime(r.lastPlayedAt)}</p>
				</div>
				<div class="rom-actions">
					<button class="btn btn-primary" data-action="play" data-id="${r.id}">开始游戏</button>
					<button class="btn btn-ghost" data-action="delete" data-id="${r.id}">删除</button>
				</div>
			</article>`;
	}

	void refresh();
}
