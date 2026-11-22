// Tạo dữ liệu GIẢ LẬP để xem thử giao diện (không gọi LGSP, không đụng dữ liệu thật).
//   node scripts/demo-data.js <thư-mục>            → tạo cấu hình, kho SQLite, số lượt gọi mẫu
//   DATA_ROOT=<thư-mục> PORT=3999 SCHEDULER_ENABLED=false node server.js
// Thư mục sẽ bị xóa và tạo lại. Tài khoản xã mẫu: demo / demo-pass-123 (xã dienbanbac).

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(process.argv[2] || '');
if (!process.argv[2] || ROOT === path.resolve(__dirname, '..')) {
  console.error('Cách dùng: node scripts/demo-data.js <thư-mục-tạm>');
  process.exit(2);
}
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(path.join(ROOT, 'config'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
process.env.DATA_ROOT = ROOT;
process.env.MONGODB_URI = '';

const xas = [['dienban', 'Phường Điện Bàn'], ['dienbanbac', 'Phường Điện Bàn Bắc'], ['tralien', 'Xã Trà Liên'], ['nongson', 'Xã Nông Sơn']];
fs.writeFileSync(path.join(ROOT, 'config/config.json'), JSON.stringify({
  settings: {},
  xa: xas.map(([id, name], i) => ({
    id, name, key: 'demo', secret: 'demo', organId: 'demo' + i,
    auto: { enabled: i > 0, mode: 'hourly', items: ['qlvbdh.vbden', 'qlvbdh.vbdi', 'csdlpx.BTXH'], days: 7, backfillFrom: '2025-07-01', refreshHours: 6 },
  })),
}, null, 2));

const db = require('../lib/db');
const { ITEMS } = require('../lib/catalog');
db.init(ROOT);

let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const thon = ['Thôn 1', 'Thôn 2', 'Thôn 3', 'Tổ 4', 'Tổ 5', 'Trung Phước', 'Lộc Đông', 'Phú Gia', 'An Bình', 'Hòa Mỹ', 'Tân Phú', 'Đông Yên'];
const ten = ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Văn Cường', 'Phạm Thị Dung', 'Hoàng Văn Em', 'Võ Thị Giang'];
const now = Date.now();
const iso = (t) => new Date(t).toISOString();
const vnDate = (t) => { const d = new Date(t); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
const gen = {
  'qlvbdh.vbden': (i) => ({ id: 'vd' + i, trichYeu: `Về việc triển khai nhiệm vụ số ${i}`, ngayDen: vnDate(now - rnd() * 330 * 86400000), doKhan: pick(['Thường', 'Khẩn', 'Hỏa tốc']), tenCoQuanBanHanh: pick(['UBND TP', 'Sở Nội vụ', 'Sở KH&CN', 'Sở Tài chính']) }),
  'qlvbdh.vbdi': (i) => ({ id: 'vi' + i, trichYeu: `Báo cáo tình hình ${i}`, ngayBanHanh: vnDate(now - rnd() * 330 * 86400000), doKhan: pick(['Thường', 'Khẩn']) }),
  'csdlpx.BTXH': (i) => ({ doituong_id: i, hoten: pick(ten), cccd: '0491' + String(10000000 + i), gioitinh: pick(['Nam', 'Nữ']), dantoc: pick(['Kinh', 'Kinh', 'Kinh', 'Cơ Tu', 'Ca Dong']), phuongxathonto: pick(thon) }),
  'csdlpx.DanhSachLaoDong': (i) => ({ id: i, hoten: pick(ten), cccd: '0492' + i, dienthoai: '0905' + (100000 + i), tengioitinh: pick(['Nam', 'Nữ']), thonto: pick(thon), tendoituong: pick(['Lao động phổ thông', 'Có tay nghề', 'Thất nghiệp', 'Nông nghiệp']), bhxh: pick(['Có', 'Không']) }),
  'csdlpx.NguoiCoCong': (i) => ({ id: i, hoten: pick(ten), gioitinh: pick(['Nam', 'Nữ']), phuongxathonto: pick(thon), sotaikhoannganhang: '1234567' + i }),
  'csdlpx.TonGiao': (i) => ({ id: i, tencoso: pick(['Chùa ', 'Giáo xứ ', 'Hội thánh ']) + pick(thon), loaitongiao: pick(['Phật giáo', 'Công giáo', 'Tin lành']) }),
  'csdlpx.DoanHoiVien': (i) => ({ id: i, hoten: pick(ten), tengioitinh: pick(['Nam', 'Nữ']), tendoanhoi: pick(['Hội Nông dân', 'Hội Phụ nữ', 'Đoàn Thanh niên', 'Hội Cựu chiến binh']) }),
  'csdlpx.ThietCheVanHoa': (i) => ({ id: i, tenthietche: 'Nhà văn hóa ' + pick(thon), loaihinhthietche: pick(['Nhà văn hóa', 'Sân thể thao', 'Thư viện']) }),
  'csdlpx.AnToanThucPham': (i) => ({ id: i, tencoso: 'Quán ' + pick(ten), loaihinhkinhdoanh: pick(['Ăn uống', 'Bếp ăn tập thể', 'Thức ăn đường phố']), ngaycap: '05/03/2025' }),
  'vpub.viecdonvi': (i) => ({ id: i, trichyeu: 'Việc ' + i, ngayvanban: vnDate(now - rnd() * 20 * 86400000), tinhtrang: pick(['Đang xử lý', 'Hoàn thành']) }),
};
const sizes = { 'qlvbdh.vbden': 800, 'qlvbdh.vbdi': 250, 'csdlpx.BTXH': 1500, 'csdlpx.DanhSachLaoDong': 3000, 'csdlpx.NguoiCoCong': 600, 'csdlpx.TonGiao': 9, 'csdlpx.DoanHoiVien': 1800, 'csdlpx.ThietCheVanHoa': 18, 'csdlpx.AnToanThucPham': 25, 'vpub.viecdonvi': 3 };

(async () => {
  for (const [xi, [xaId]] of xas.entries()) {
    for (const [k, n] of Object.entries(sizes)) {
      if (xi === 0 && k.startsWith('csdlpx')) continue;
      const item = ITEMS.get(k);
      const rows = Array.from({ length: Math.round(n * (0.4 + rnd())) }, (_, i) => gen[k](xi * 100000 + i));
      await db.ingest({ ok: true, xaId, startedAt: iso(now - 6 * 86400000), source: 'auto', rows }, item, { baseline: true });
      for (let d = 5; d >= 1; d--) {
        const r2 = rows.slice(0, Math.max(1, rows.length - Math.floor(rnd() * 5))).map((r, j) => (j < 3 * d && rnd() < 0.5 ? { ...r, ghichu: 'cập nhật ' + d } : r));
        r2.push(...Array.from({ length: Math.floor(rnd() * 6) }, (_, i) => gen[k](900000 + xi * 1000 + d * 10 + i)));
        await db.ingest({ ok: true, xaId, startedAt: iso(now - d * 86400000 - rnd() * 3600000), source: 'auto', rows: r2 }, item);
      }
    }
  }
  // Số lượt gọi API 10 ngày gần nhất
  const usage = {};
  for (let i = 0; i < 10; i++) {
    const day = new Date(now - i * 86400000).toISOString().slice(0, 10);
    for (const [xaId] of xas.slice(1)) {
      const calls = i === 0 ? 150 : 1050 + Math.round(rnd() * 120);
      const err = Math.round(rnd() * 14);
      usage[`${day}|${xaId}|csdlpx`] = { _id: `${day}|${xaId}|csdlpx`, day, xaId, sys: 'csdlpx', calls, ok: calls - err, err, throttled: 0, tasksOk: Math.round(calls * 0.55), tasksErr: Math.round(err / 2), auto: calls };
    }
  }
  fs.writeFileSync(path.join(ROOT, 'data/usage.json'), JSON.stringify(usage));

  const store = require('../lib/store');
  const users = require('../lib/users');
  await store.init();
  await users.init();
  await users.create({ username: 'demo', password: 'demo-pass-123', xaId: 'dienbanbac' });
  console.log('Đã tạo dữ liệu mẫu:', db.stats().records, 'bản ghi. Tài khoản xã: demo / demo-pass-123');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
