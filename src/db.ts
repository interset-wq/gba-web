/** ROM 持久化：IndexedDB 存 {元数据 + ROM Blob}，关浏览器不丢 */

const DB_NAME = 'gba-web';
const DB_VERSION = 1;
const STORE = 'roms';

export interface RomRecord {
	id: string;
	name: string;
	size: number;
	addedAt: number;
	lastPlayedAt: number | null;
	data: Blob;
}

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			if (!req.result.objectStoreNames.contains(STORE)) {
				req.result.createObjectStore(STORE, { keyPath: 'id' });
			}
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error ?? new Error('IndexedDB 打开失败'));
	});
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
	return openDb().then(
		(db) =>
			new Promise<T>((resolve, reject) => {
				const t = db.transaction(STORE, mode);
				const req = run(t.objectStore(STORE));
				req.onsuccess = () => resolve(req.result);
				req.onerror = () => reject(req.error ?? new Error('IndexedDB 操作失败'));
				t.oncomplete = () => db.close();
			})
	);
}

export async function listRoms(): Promise<RomRecord[]> {
	const all = await tx<RomRecord[]>('readonly', (s) => s.getAll() as IDBRequest<RomRecord[]>);
	// 最近玩过的排前面，没玩过的按添加时间倒序
	return all.sort((a, b) => (b.lastPlayedAt ?? b.addedAt) - (a.lastPlayedAt ?? a.addedAt));
}

export async function putRom(name: string, data: Blob): Promise<RomRecord> {
	const record: RomRecord = {
		id: crypto.randomUUID(),
		name,
		size: data.size,
		addedAt: Date.now(),
		lastPlayedAt: null,
		data,
	};
	await tx('readwrite', (s) => s.put(record));
	return record;
}

export async function getRom(id: string): Promise<RomRecord | undefined> {
	return tx<RomRecord | undefined>('readonly', (s) => s.get(id) as IDBRequest<RomRecord | undefined>);
}

export async function deleteRom(id: string): Promise<void> {
	await tx('readwrite', (s) => s.delete(id));
}

export async function touchRom(id: string): Promise<void> {
	const rom = await getRom(id);
	if (!rom) return;
	rom.lastPlayedAt = Date.now();
	await tx('readwrite', (s) => s.put(rom));
}
