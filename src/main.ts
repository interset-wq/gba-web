import { renderLibrary } from './library';
import { renderPlayer } from './player';
import './style.css';

const app = document.getElementById('app')!;

function route(): void {
	const match = location.hash.match(/^#\/play\/([0-9a-f-]+)$/i);
	if (match) {
		void renderPlayer(app, match[1]);
	} else {
		renderLibrary(app);
	}
}

window.addEventListener('hashchange', route);
route();

// Service Worker 仅在生产构建注册，避免开发时缓存干扰
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
	window.addEventListener('load', () => {
		navigator.serviceWorker.register('/sw.js').catch(() => {
			/* 离线缓存注册失败不影响正常游玩 */
		});
	});
}
