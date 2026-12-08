// Máy chủ: phục vụ giao diện web và làm trung gian gọi API LGSP
// (trình duyệt không gọi thẳng được apiv2.danang.gov.vn vì CORS và để giữ kín khóa/mật khẩu).
// Chạy trên máy: node server.js → http://localhost:3000
// Triển khai (Render): đặt biến môi trường MONGODB_URI, APP_USERNAME, APP_PASSWORD.
// APP_USERNAME / APP_PASSWORD là tài khoản quản trị; quản trị tạo thêm tài khoản riêng cho từng xã (lib/users.js).

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { CATEGORIES, ITEMS, SECTORS } = require('./lib/catalog');
const { getToken, recordCallback } = require('./lib/lgsp');
const store = require('./lib/store');
const usage = require('./lib/usage');
const policy = require('./lib/policy');
const users = require('./lib/users');
const sync = require('./lib/sync');
const db = require('./lib/db');
const backup = require('./lib/backup');
const { flattenRow, columnsOf, toCsv, slug } = require('./lib/util');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || (process.env.RENDER || process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const PUBLIC_DIR = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };

// ---------- Đăng nhập ----------
const AUTH_USER = process.env.APP_USERNAME || '';
const AUTH_PASS = process.env.APP_PASSWORD || '';
const AUTH_ON = !!(AUTH_USER && AUTH_PASS);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(`tool-csdl|${AUTH_USER}|${AUTH_PASS}`).digest('hex');
const SESSION_HOURS = 12;
const failedLogins = new Map(); // ip -> { n, until }

if ((HOST !== '127.0.0.1' || process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || process.env.NODE_ENV === 'production') && !AUTH_ON) {
  console.error('Web đang mở ra Internet nhưng chưa đặt APP_USERNAME / APP_PASSWORD. Dừng để bảo vệ tài khoản LGSP.');
  process.exit(1);
}

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const sign = (v) => crypto.createHmac('sha256', SESSION_SECRET).update(v).digest('base64url');

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map((p) => p.trim().split('=')).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
}

// Phiên: { u, role: 'admin' | 'xa', xaId (tài khoản xã), exp }.
function readSession(req) {
  if (!AUTH_ON) return { u: 'local', role: 'admin' };
  const raw = parseCookies(req.headers.cookie).sid;
  if (!raw) return null;
  const [payload, sig] = raw.split('.');
  const expect = sign(payload || '');
  if (!sig || sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
  let s;
  try {
    s = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!(s.exp > Date.now())) return null;
  // Quản trị đổi mật khẩu thì các phiên quản trị cũ hết hiệu lực.
  if (s.role !== 'xa') return (s.ver || 0) === users.adminVer() ? { ...s, role: 'admin' } : null;
  // Tài khoản xã: kiểm tra lại mỗi lần để khóa / đổi mật khẩu / đổi xã có hiệu lực ngay.
  const u = users.sessionUser(s.u, s.ver);
  return u ? { ...s, xaId: u.xaId } : null;
}

function sessionCookie(req, value, maxAgeSec) {
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  return `sid=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`;
}

function issueSession(req, data) {
  const payload = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + SESSION_HOURS * 3600000 })).toString('base64url');
  return { 'Set-Cookie': sessionCookie(req, `${payload}.${sign(payload)}`, SESSION_HOURS * 3600) };
}

const clientIp = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

async function handleLogin(req, res) {
  const ip = clientIp(req);
  const f = failedLogins.get(ip);
  if (f && f.n >= 8 && f.until > Date.now()) return send(res, 429, { error: 'Sai quá nhiều lần, thử lại sau 15 phút' });
  const { username = '', password = '' } = await readJson(req);
  const isAdmin = AUTH_ON && !!(crypto.timingSafeEqual(sha(username), sha(AUTH_USER)) & users.verifyAdmin(password, AUTH_PASS));
  const u = isAdmin ? null : users.verify(username, password);
  if (!isAdmin && !u) {
    const n = f && f.until > Date.now() ? f.n + 1 : 1;
    failedLogins.set(ip, { n, until: Date.now() + 15 * 60000 });
    return send(res, 401, { error: 'Sai tên đăng nhập hoặc mật khẩu' });
  }
  failedLogins.delete(ip);
  if (u) await users.touchLogin(u);
  send(res, 200, { ok: true }, issueSession(req, isAdmin ? { u: AUTH_USER, role: 'admin', ver: users.adminVer() } : { u: u._id, role: 'xa', ver: u.ver || 0 }));
}

// ---------- Tiện ích HTTP ----------
const acceptsGzip = (res) => /\bgzip\b/.test((res.req && res.req.headers['accept-encoding']) || '');

function send(res, status, data, headers = {}) {
  let body = typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data);
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers };
  // Nén phản hồi lớn (JSON, CSV) khi trình duyệt hỗ trợ: dữ liệu bảng/biểu đồ nhỏ đi khoảng 5–10 lần.
  if (Buffer.byteLength(body) > 2048 && acceptsGzip(res)) {
    body = zlib.gzipSync(body, { level: 6 });
    h['Content-Encoding'] = 'gzip';
    h.Vary = 'Accept-Encoding';
  }
  res.writeHead(status, h);
  res.end(body);
}

// File giao diện: nén sẵn một lần (theo thời điểm sửa file), trả 304 nếu trình duyệt đã có đúng bản này.
const staticCache = new Map();
function staticEntry(file) {
  const st = fs.statSync(file);
  const c = staticCache.get(file);
  if (c && c.mtime === st.mtimeMs && c.size === st.size) return c;
  const raw = fs.readFileSync(file);
  const compressible = /\.(html|js|css|svg|json)$/.test(file);
  const e = {
    mtime: st.mtimeMs, size: st.size, raw,
    gz: compressible && raw.length > 1024 ? zlib.gzipSync(raw, { level: 9 }) : null,
    etag: '"' + crypto.createHash('sha1').update(raw).digest('base64').slice(0, 16) + '"',
  };
  staticCache.set(file, e);
  return e;
}

const readBody = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  let size = 0;
  req.on('data', (c) => {
    size += c.length;
    if (size > 5_000_000) { reject(new Error('Dữ liệu gửi lên quá lớn')); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  req.on('error', reject);
});

const readJson = async (req) => {
  const t = await readBody(req);
  return t ? JSON.parse(t) : {};
};

const forbidden = (msg) => Object.assign(new Error(msg), { status: 403 });

function findXa(cfg, xaId) {
  const xa = cfg.xa.find((x) => x.id === xaId);
  if (!xa) throw Object.assign(new Error(`Không tìm thấy xã: ${xaId}`), { status: 404 });
  return xa;
}

// ---------- Phân quyền: tài khoản xã chỉ làm việc với xã của mình ----------
const isAdmin = (session) => session.role === 'admin';
const scopeIds = (session) => (isAdmin(session) ? null : [session.xaId]); // null = mọi xã

function requireAdmin(session) {
  if (!isAdmin(session)) throw forbidden('Chỉ tài khoản quản trị được thực hiện');
}

function allowXa(session, xaId) {
  if (!isAdmin(session) && xaId !== session.xaId) throw forbidden('Tài khoản này chỉ được dùng cho xã của mình');
  return xaId;
}

async function scopedXa(session) {
  const cfg = await store.loadConfig();
  const ids = scopeIds(session);
  return { cfg, xas: cfg.xa.filter((x) => !ids || ids.includes(x.id)) };
}

// ---------- Truy vấn ----------
async function handleQuery(req, res, session) {
  const { xaId, itemKey, from, to, autoSave, guard } = await readJson(req);
  allowXa(session, xaId);
  const cfg = await store.loadConfig();
  const xa = findXa(cfg, xaId);
  const item = ITEMS.get(itemKey);
  if (!item) return send(res, 404, { error: `Không có mục ${itemKey}` });

  // Không bắt đầu tác vụ ngoài khung giờ, khi LGSP đang khóa, hoặc khi không còn đủ lượt trong giờ.
  const days = item.dated && from && to ? Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1 : 1;
  const reason = sync.taskReason(cfg.settings, xa, item, sync.estimateCost(item, days));
  if (reason) return send(res, 200, { xaId, itemKey, ok: false, skipped: true, count: 0, calls: 0, error: reason, warnings: [], logs: [] });
  const logs = [];
  const entry = await sync.executeTask({ settings: cfg.settings, xa, item, from, to, autoSave, source: guard ? 'runner' : 'manual', log: (m) => logs.push(m) });
  send(res, 200, { ...entry, logs });
}

// ---------- Đồng bộ tự động & lượt gọi ----------
async function handleAuto(url, res, session) {
  const { cfg, xas } = await scopedXa(session);
  const xaId = allowXa(session, url.searchParams.get('xa') || (xas[0] || {}).id);
  const xa = xaId && findXa(cfg, xaId);
  send(res, 200, {
    applied: res.applied || null, // lưu lịch: 'reloaded' (vòng đang chạy nạp lại), 'started' (chạy ngay), 'saved'
    schedulerEnabled: process.env.SCHEDULER_ENABLED !== 'false',
    selected: xa ? sync.status(cfg.settings, xa) : null,
    overview: isAdmin(session) ? cfg.xa.map((x) => {
      const st = sync.status(cfg.settings, x);
      return { xaId: x.id, xaName: x.name, enabled: st.auto.enabled, mode: st.auto.mode, times: st.auto.times, items: st.auto.items.length, next: st.next, running: st.running, lastRun: st.lastRun };
    }) : [],
  });
}

async function handleUsage(url, res, session) {
  const { cfg, xas } = await scopedXa(session);
  const xa = url.searchParams.get('xa') || '';
  const ids = xa ? [allowXa(session, xa)] : scopeIds(session);
  const scopedXas = xa ? xas.filter((x) => x.id === xa) : xas;
  const days = Math.min(400, Math.max(1, Number(url.searchParams.get('days')) || 30));
  send(res, 200, {
    quotaDay: usage.quotaDay(),
    resetAt: new Date(usage.nextUtcMidnight()).toISOString(),
    today: usage.snapshot(scopedXas),
    ...(await usage.report(days, ids)),
    runs: await store.readSyncRuns(Number(url.searchParams.get('runs')) || 30, ids),
    policy: policy.describe(cfg.settings, [...ITEMS.values()], scopedXas),
  });
}

// Tra cứu toàn kho (lib/db.js): phạm vi xã theo tài khoản, thông tin cá nhân đã che.
function recordQuery(url, session) {
  const g = (k) => url.searchParams.get(k) || '';
  const xa = g('xa');
  return {
    xaIds: xa ? [allowXa(session, xa)] : scopeIds(session),
    sector: g('sector'), item: g('item'), q: g('q'), from: g('from'), to: g('to'),
  };
}

async function handleRecords(url, res, session) {
  if (!db.ready()) return send(res, 503, { error: 'Kho dữ liệu chưa bật trên máy chủ' });
  const q = recordQuery(url, session);
  if (url.pathname.endsWith('/export')) {
    const r = db.search({ ...q, limit: 50000 });
    const cfg = await store.loadConfig();
    const xaName = (id) => (cfg.xa.find((x) => x.id === id) || {}).name || id;
    const rows = r.rows.map((x) => ({
      'Xã / phường': xaName(x.xa_id), 'Mục': (ITEMS.get(x.item_key) || {}).name || x.item_key,
      'Ngành': (SECTORS.find((z) => z.id === x.sector) || {}).name || x.sector, 'Tiêu đề': x.title, 'Ngày': x.rec_date, ...x.data,
    }));
    return send(res, 200, toCsv(rows), {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="tra-cuu_${new Date().toISOString().slice(0, 10)}.csv"`,
    });
  }
  send(res, 200, db.search({ ...q, offset: url.searchParams.get('offset'), limit: Math.min(200, Number(url.searchParams.get('limit')) || 50) }));
}

async function handleResult(url, res, session) {
  const r = await store.loadResult(allowXa(session, url.searchParams.get('xa')), url.searchParams.get('item'));
  if (!r) return send(res, 404, { error: 'Chưa có dữ liệu, hãy truy vấn trước' });
  const q = (url.searchParams.get('q') || '').toLowerCase();
  let flat = r.rows.map(flattenRow);
  if (q) flat = flat.filter((row) => Object.values(row).some((v) => v != null && String(v).toLowerCase().includes(q)));
  const offset = Number(url.searchParams.get('offset')) || 0;
  const limit = url.searchParams.has('limit') ? Number(url.searchParams.get('limit')) : flat.length;
  const { rows, ...meta } = r;
  send(res, 200, { ...meta, filtered: flat.length, columns: columnsOf(flat), rows: flat.slice(offset, offset + limit) });
}

async function handleDownload(url, res, session) {
  const r = await store.loadResult(allowXa(session, url.searchParams.get('xa')), url.searchParams.get('item'));
  if (!r) return send(res, 404, { error: 'Chưa có dữ liệu' });
  const fmt = url.searchParams.get('format') === 'json' ? 'json' : 'csv';
  const name = `${slug(r.xaName)}_${slug(r.itemName)}.${fmt}`;
  const body = fmt === 'json' ? JSON.stringify(r.rows, null, 2) : toCsv(r.rows);
  send(res, 200, body, {
    'Content-Type': fmt === 'json' ? 'application/json; charset=utf-8' : 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${name}"`,
  });
}

// ---------- Tài khoản ----------
async function handleUsers(req, res, p, session) {
  requireAdmin(session);
  const name = decodeURIComponent(p.slice('/api/users/'.length));
  if (req.method === 'GET' && p === '/api/users') return send(res, 200, users.list());
  if (req.method === 'POST' && p === '/api/users') {
    const body = await readJson(req);
    findXa(await store.loadConfig(), body.xaId);
    return send(res, 200, await users.create(body, [AUTH_USER]));
  }
  if (req.method === 'POST' && p.endsWith('/password')) {
    const { password } = await readJson(req);
    return send(res, 200, await users.resetPassword(name.replace(/\/password$/, ''), password));
  }
  if (req.method === 'PUT' && name) {
    const body = await readJson(req);
    if (body.xaId != null) findXa(await store.loadConfig(), body.xaId);
    return send(res, 200, await users.update(name, body));
  }
  if (req.method === 'DELETE' && name) {
    await users.remove(name);
    return send(res, 200, { ok: true });
  }
  send(res, 404, { error: 'Not found' });
}

async function handleInfo(res, session) {
  const { cfg, xas } = await scopedXa(session);
  send(res, 200, {
    storage: store.storageName(), auth: AUTH_ON, user: session.u, role: session.role, xaId: session.xaId || null,
    xaName: session.xaId ? (xas[0] || {}).name || session.xaId : null,
    policy: policy.describe(cfg.settings, [...ITEMS.values()], xas),
  });
}

function serveStatic(pathname, res) {
  const file = path.normalize(path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, { error: 'Not found' });
  const e = staticEntry(file);
  const h = { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: e.etag, Vary: 'Accept-Encoding' };
  if (res.req && res.req.headers['if-none-match'] === e.etag) {
    res.writeHead(304, h);
    return res.end();
  }
  // Thư viện cố định (vendor/) cho trình duyệt giữ lâu, không cần hỏi lại.
  if (pathname.startsWith('/vendor/')) h['Cache-Control'] = 'public, max-age=2592000, immutable';
  const gz = e.gz && acceptsGzip(res);
  if (gz) h['Content-Encoding'] = 'gzip';
  res.writeHead(200, h);
  res.end(gz ? e.gz : e.raw);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    // LGSP gọi về đây để báo jobId — không cần đăng nhập.
    if (p === '/callback' || p.startsWith('/callback/')) {
      if (req.method === 'POST') recordCallback(await readBody(req));
      return send(res, 200, { received: true });
    }
    if (p === '/healthz') return send(res, 200, { ok: true });
    if (req.method === 'POST' && p === '/api/login') return await handleLogin(req, res);
    if (req.method === 'POST' && p === '/api/logout') return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });

    const session = readSession(req);
    if (!session) {
      if (p.startsWith('/api/')) return send(res, 401, { error: 'Chưa đăng nhập' });
      if (p === '/' || p === '/index.html') return serveStatic('/login.html', res);
      return serveStatic(p, res);
    }
    const ids = scopeIds(session);

    if (req.method === 'GET' && p === '/api/info') return await handleInfo(res, session);
    if (req.method === 'POST' && p === '/api/password') {
      // Chỉ quản trị được đổi mật khẩu; tài khoản xã nhờ quản trị đặt lại (tab Tài khoản xã/phường).
      if (!isAdmin(session)) throw forbidden('Chỉ tài khoản quản trị được đổi mật khẩu. Liên hệ quản trị để đặt mật khẩu mới.');
      if (!AUTH_ON) throw forbidden('Máy chủ chưa bật đăng nhập (APP_USERNAME / APP_PASSWORD)');
      const { current, next } = await readJson(req);
      const ver = await users.changeAdminPassword(current, next, AUTH_PASS);
      return send(res, 200, { ok: true }, issueSession(req, { u: AUTH_USER, role: 'admin', ver }));
    }
    if (req.method === 'GET' && p === '/api/catalog') return send(res, 200, CATEGORIES);
    if (req.method === 'GET' && p === '/api/config') return send(res, 200, await store.maskedConfig(ids));
    if (req.method === 'PUT' && p === '/api/config') {
      const body = await readJson(req);
      if (isAdmin(session)) await store.updateConfig(body);
      else await store.updateXa(session.xaId, (body.xa || []).find((x) => x.id === session.xaId) || {});
      return send(res, 200, await store.maskedConfig(ids));
    }
    if (req.method === 'POST' && p === '/api/test-token') {
      const { xaId } = await readJson(req);
      const cfg = await store.loadConfig();
      try {
        await getToken(cfg.settings, findXa(cfg, allowXa(session, xaId)), true);
        return send(res, 200, { ok: true });
      } catch (e) {
        return send(res, 200, { ok: false, error: e.message });
      }
    }
    if (req.method === 'POST' && p === '/api/query') return await handleQuery(req, res, session);
    if (req.method === 'GET' && p === '/api/result') return await handleResult(url, res, session);
    if (req.method === 'GET' && p === '/api/download') return await handleDownload(url, res, session);
    if (req.method === 'GET' && p === '/api/history') return send(res, 200, await store.readHistory(Number(url.searchParams.get('limit')) || 500, ids));
    if (req.method === 'GET' && p === '/api/stats') return send(res, 200, await store.latestStats(ids));
    if (req.method === 'GET' && p === '/api/dash/overview') {
      const xa = url.searchParams.get('xa');
      return send(res, 200, { enabled: db.ready(), sectors: SECTORS, ...(db.overview(xa ? [allowXa(session, xa)] : ids) || {}) });
    }
    if (req.method === 'GET' && p === '/api/dash/sector') {
      const xa = url.searchParams.get('xa');
      const sector = url.searchParams.get('sector');
      if (!SECTORS.some((z) => z.id === sector)) return send(res, 400, { error: 'Ngành không hợp lệ' });
      return send(res, 200, { enabled: db.ready(), ...(db.sectorDash(sector, [...ITEMS.values()], xa ? [allowXa(session, xa)] : ids) || {}) });
    }
    if (req.method === 'GET' && (p === '/api/records' || p === '/api/records/export')) return await handleRecords(url, res, session);
    if (req.method === 'GET' && p === '/api/data/summary') {
      return send(res, 200, { store: isAdmin(session) ? db.stats() : { enabled: db.ready() }, items: db.summary(ids), syncs: db.recentSyncs(ids, 50) });
    }
    if (p === '/api/backups') {
      if (!isAdmin(session)) throw forbidden('Chỉ quản trị xem được bản sao lưu');
      if (req.method === 'POST') return send(res, 200, backup.runBackup());
      return send(res, 200, backup.list());
    }
    if (req.method === 'GET' && p === '/api/auto') return await handleAuto(url, res, session);
    if (req.method === 'PUT' && p === '/api/auto') {
      const body = await readJson(req);
      res.applied = await sync.saveAuto(allowXa(session, body.xaId), body);
      url.searchParams.set('xa', body.xaId);
      return await handleAuto(url, res, session);
    }
    if (req.method === 'POST' && p === '/api/auto/run') {
      const { xaId } = await readJson(req);
      allowXa(session, xaId);
      sync.runSync({ xaId, trigger: 'manual' }).catch((e) => console.error('Lỗi đồng bộ:', e.message));
      return send(res, 202, { started: true });
    }
    if (req.method === 'GET' && p === '/api/usage') return await handleUsage(url, res, session);
    if (req.method === 'POST' && p === '/api/usage/unblock') {
      const { xaId, sys } = await readJson(req);
      usage.unblock(allowXa(session, xaId), sys);
      return send(res, 200, { ok: true });
    }
    if (p === '/api/users' || p.startsWith('/api/users/')) return await handleUsers(req, res, p, session);
    if (req.method === 'GET' && !p.startsWith('/api/')) return serveStatic(p === '/login.html' ? '/' : p, res);
    send(res, 404, { error: 'Not found' });
  } catch (e) {
    if (!e.status) console.error(e);
    send(res, e.status || 500, { error: e.message });
  }
});

// Truy vấn QLVBDH có thể chờ job vài phút — tắt giới hạn thời gian request mặc định của Node.
server.requestTimeout = 0;

store.init().then(async () => {
  await Promise.all([usage.init(), policy.init(), users.init()]);
  if (db.init(store.ROOT)) {
    const cfg = await store.loadConfig();
    const n = await db.importLegacy(store.loadResult, cfg.xa.map((x) => x.id), [...ITEMS.values()]);
    if (n != null) console.log(`Kho dữ liệu: đã nạp ${n} kết quả có sẵn`);
  } else {
    console.warn('Kho dữ liệu SQLite tắt:', db.stats().reason);
  }
  // Tính sẵn số liệu Tổng quan (toàn bộ và từng xã) ngay sau khi khởi động, rồi làm mới mỗi 50 giây.
  if (db.ready()) {
    const warmAll = async () => {
      const cfg = await store.loadConfig();
      db.warm([null, ...cfg.xa.map((x) => [x.id])]);
    };
    setTimeout(() => warmAll().catch(() => {}), 3000).unref();
    setInterval(() => warmAll().catch(() => {}), 50000).unref();
  }
  backup.setRoot(store.ROOT);
  if (process.env.BACKUP_ENABLED !== 'false') backup.start(store.ROOT);
  if (process.env.SCHEDULER_ENABLED !== 'false') await sync.startScheduler();
  server.listen(PORT, HOST, () => {
    console.log(`Công cụ truy vấn LGSP đang chạy: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
    console.log(`Lưu trữ: ${store.storageName() === 'mongo' ? 'MongoDB' : `file (${store.EXPORT_DIR})`} · Kho SQLite: ${db.ready() ? 'bật' : 'tắt'} · Đăng nhập: ${AUTH_ON ? 'bật' : 'tắt'}`);
  });
}).catch((e) => {
  console.error('Không khởi động được:', e.message);
  process.exit(1);
});
