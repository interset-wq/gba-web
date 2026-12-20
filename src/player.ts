import { getRom, touchRom } from './db';
import { escapeHtml } from './util';

// EmulatorJS 通过 CDN loader 加载，读 window 上的全局配置项
const EJS_DATA = 'https://cdn.emulatorjs.org/stable/data/';

interface EjsConfig {
	[key: string]: unknown;
}

function setEjsConfig(config: EjsConfig): void {
	for (const [k, v] of Object.entries(config)) {
		(window as unknown as Record<string, unknown>)[k] = v;
	}
}

export async function renderPlayer(root: HTMLElement, id: string): Promise<void> {
	const rom = await getRom(id);
	if (!rom) {
		root.innerHTML = `
			<main class="wrap player-missing">
				<p>找不到这个 ROM，可能已被删除。</p>
				<button class="btn btn-primary" id="btn-back">← 返回游戏库</button>
			</main>`;
		root.querySelector('#btn-back')!.addEventListener('click', goHome);
		return;
	}

	void touchRom(id).catch(() => {});

	const blobUrl = URL.createObjectURL(rom.data);
	const title = escapeHtml(rom.name.replace(/\.gba$/i, ''));

	root.innerHTML = `
		<div class="player-bar">
			<button class="btn btn-ghost" id="btn-back">← 游戏库</button>
			<span class="player-title">${title}</span>
			<span class="player-hint">即时存档 / 读档 / 金手指在模拟器菜单（▶ 旁的设置按钮）</span>
		</div>
		<main class="player-stage">
			<div id="game"></div>
			<div class="player-loading" id="player-loading">
				<span class="loading-spin"></span>
				<p>正在加载模拟器核心（首次约 3–6 MB，之后有缓存）…</p>
			</div>
		</main>
	`;

	root.querySelector('#btn-back')!.addEventListener('click', goHome);

	setEjsConfig({
		EJS_player: '#game',
		EJS_core: 'gba',
		EJS_gameUrl: blobUrl,
		EJS_gameName: rom.name.replace(/\.gba$/i, ''),
		EJS_pathtodata: EJS_DATA,
		EJS_startOnLoaded: true,
		EJS_backgroundColor: '#1a1713',
		EJS_color: '#d9542b',
		EJS_ready: () => {
			root.querySelector('#player-loading')?.remove();
		},
		EJS_onGameStart: () => {
			root.querySelector('#player-loading')?.remove();
		},
	});

	const loader = document.createElement('script');
	loader.src = `${EJS_DATA}loader.js`;
	loader.async = true;
	document.body.appendChild(loader);
}

/** EmulatorJS 无法安全地在页面内销毁，返回游戏库时整页刷新 */
function goHome(): void {
	location.hash = '';
	location.reload();
}
