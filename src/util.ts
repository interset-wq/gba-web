/** 通用小工具：转义、格式化 */

export function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

export function fmtSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function fmtTime(ts: number | null): string {
	if (!ts) return '从未玩过';
	const diff = Date.now() - ts;
	const day = 24 * 60 * 60 * 1000;
	if (diff < 60 * 1000) return '刚刚';
	if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`;
	if (diff < day) return `${Math.floor(diff / 3600000)} 小时前`;
	if (diff < 2 * day) return '昨天';
	return new Date(ts).toLocaleDateString('zh-CN');
}
