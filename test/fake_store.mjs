// A pretend Netlify Blobs store for tests (same calls the functions use).
export function fakeStore() {
  const m = new Map(); let n = 0;
  const parse = (e, type) => type === 'json' ? JSON.parse(e.value) : e.value;
  return {
    _m: m,
    async get(key, o = {}) { const e = m.get(key); return e ? parse(e, o.type) : null; },
    async getMetadata(key) { const e = m.get(key); return e ? { etag: e.etag, metadata: e.metadata } : null; },
    async getWithMetadata(key, o = {}) { const e = m.get(key); return e ? { data: parse(e, o.type), etag: e.etag, metadata: e.metadata } : null; },
    async set(key, value, o = {}) { const e = m.get(key); if (o.onlyIfNew && e) return { modified: false }; if (o.onlyIfMatch && (!e || e.etag !== o.onlyIfMatch)) return { modified: false }; const etag = `"e${++n}"`; m.set(key, { value: String(value), etag, metadata: o.metadata || {} }); return { modified: true, etag }; },
    async setJSON(key, value, o) { return this.set(key, JSON.stringify(value), o); },
    async delete(key) { m.delete(key); },
    async list(o = {}) { return { blobs: [...m.entries()].filter(([k]) => !o.prefix || k.startsWith(o.prefix)).map(([key, e]) => ({ key, etag: e.etag })), directories: [] }; },
  };
}
