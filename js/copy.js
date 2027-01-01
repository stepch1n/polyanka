// Отдельная копия игры. Её данные лежат в браузере под своими именами, поэтому даже на том же адресе она не увидит и не тронет сохранения исходной игры.
// Связь с рабочей базой отключена: адреса базы здесь нет, а страница (см. Content-Security-Policy) не может никуда отправлять данные.
const COPY = 'twisle-px/';
for (const n of ['localStorage', 'sessionStorage']) {
  let s; try { s = window[n]; } catch { continue; }
  const keys = () => Object.keys(s).filter(k => k.startsWith(COPY)).map(k => k.slice(COPY.length)), api = {
    getItem: k => s.getItem(COPY + k), setItem: (k, v) => s.setItem(COPY + k, v), removeItem: k => s.removeItem(COPY + k), key: i => keys()[i] ?? null, clear: () => keys().forEach(k => s.removeItem(COPY + k))
  };
  Object.defineProperty(window, n, { configurable: true, value: new Proxy(api, {
    get: (o, k) => k === 'length' ? keys().length : o[k] ?? (typeof k === 'string' ? s.getItem(COPY + k) ?? undefined : undefined), set: (o, k, v) => (s.setItem(COPY + k, v), true), deleteProperty: (o, k) => (s.removeItem(COPY + k), true),
    has: (o, k) => k in o || s.getItem(COPY + k) !== null, ownKeys: keys, getOwnPropertyDescriptor: (o, k) => { const v = s.getItem(COPY + k); return v === null ? undefined : { value: v, enumerable: true, configurable: true, writable: true }; }
  }) });
}
