import type { Deal, Salesperson } from './sales';

export const DEFAULT_SALESPEOPLE: Salesperson[] = [
  { id: 'sp-1', name: 'คุณแนน', role: 'Senior Wedding AE', monthlyTarget: 350000, baseRate: 4.5, targetBonus: 5000, theme: 'gold' },
  { id: 'sp-2', name: 'น้องมายด์', role: 'Wedding Consultant', monthlyTarget: 250000, baseRate: 4.0, targetBonus: 3500, theme: 'blush' },
  { id: 'sp-3', name: 'พี่ฟ้า', role: 'Bridal Gown Specialist', monthlyTarget: 220000, baseRate: 3.5, targetBonus: 3000, theme: 'mauve' },
  { id: 'sp-4', name: 'น้องเบสท์', role: 'Online Sales & Ads AE', monthlyTarget: 200000, baseRate: 3.5, targetBonus: 2500, theme: 'sage' },
];

export const DEFAULT_DEALS: Deal[] = [
  // January 2027
  { id: 'dl-101', code: 'SL27-001', date: '2027-01-04', spId: 'sp-1', couple: 'คุณณิชา - คุณภีม', pkg: 'All-Inclusive Royal', channel: 'Walk-in หน้าร้าน', dealValue: 89000, paidAmount: 89000, rate: 4.5, payoutStatus: 'จ่ายแล้ว', note: 'ลูกค้าชำระเต็มจำนวนวันทำสัญญา' },
  { id: 'dl-102', code: 'SL27-002', date: '2027-01-06', spId: 'sp-2', couple: 'คุณแพรว - คุณนนท์', pkg: 'Pre-Wedding Outdoor + Studio', channel: 'LINE OA', dealValue: 45000, paidAmount: 25000, rate: 4.0, payoutStatus: 'จ่ายแล้ว', note: 'มัดจำงวดแรก 25,000 บาท' },
  { id: 'dl-103', code: 'SL27-003', date: '2027-01-09', spId: 'sp-1', couple: 'คุณเบลล์ - คุณท็อป', pkg: 'Wedding Day Cinema & Photo', channel: 'ลูกค้าเก่าแนะนำ', dealValue: 65000, paidAmount: 40000, rate: 4.5, payoutStatus: 'จ่ายแล้ว', note: 'เพิ่มโดรน + Same-Day Edit' },
  { id: 'dl-104', code: 'SL27-004', date: '2027-01-10', spId: 'sp-3', couple: 'คุณเอม - คุณกร', pkg: 'Bridal Gown & Suit VIP', channel: 'Walk-in หน้าร้าน', dealValue: 52000, paidAmount: 52000, rate: 3.5, payoutStatus: 'จ่ายแล้ว', note: 'เช่าตัดชุดเจ้าสาว Signature + สูท 2 ชุด' },
  { id: 'dl-105', code: 'SL27-005', date: '2027-01-14', spId: 'sp-4', couple: 'คุณมายด์ - คุณเต้', pkg: 'Pre-Wedding Studio Signature', channel: 'Facebook / IG Ads', dealValue: 29000, paidAmount: 29000, rate: 3.5, payoutStatus: 'จ่ายแล้ว', note: 'ปิดขายจากแอดโปรต้นปี' },
  { id: 'dl-106', code: 'SL27-006', date: '2027-01-16', spId: 'sp-1', couple: 'คุณหลิน - คุณเคน', pkg: 'All-Inclusive Royal (Upgrade)', channel: 'Walk-in หน้าร้าน', dealValue: 115000, paidAmount: 65000, rate: 4.5, payoutStatus: 'อนุมัติจ่าย', note: 'อัปเกรดชุดกี่เพ้าปักมือ + ทีมวิดีโอ 2 กล้อง' },
  { id: 'dl-107', code: 'SL27-007', date: '2027-01-18', spId: 'sp-2', couple: 'คุณพราว - คุณวิน', pkg: 'All-Inclusive Royal', channel: 'LINE OA', dealValue: 89000, paidAmount: 50000, rate: 4.0, payoutStatus: 'อนุมัติจ่าย', note: 'จองล่วงหน้าสำหรับงาน พ.ย. 2027' },
  { id: 'dl-108', code: 'SL27-008', date: '2027-01-21', spId: 'sp-1', couple: 'คุณมิว - คุณเจตน์', pkg: 'All-Inclusive Royal', channel: 'Walk-in หน้าร้าน', dealValue: 95000, paidAmount: 95000, rate: 4.5, payoutStatus: 'อนุมัติจ่าย', note: 'ยอดสะสมคุณแนนทะลุเป้า ม.ค. 350,000!' },
  { id: 'dl-109', code: 'SL27-009', date: '2027-01-23', spId: 'sp-4', couple: 'คุณฟ้า - คุณบิ๊ก', pkg: 'Pre-Wedding Outdoor + Studio', channel: 'Facebook / IG Ads', dealValue: 49000, paidAmount: 25000, rate: 3.5, payoutStatus: 'รอตัดรอบ', note: 'เพิ่มชุดไทยถ่ายเพิ่ม 1 ชุด' },
  { id: 'dl-110', code: 'SL27-010', date: '2027-01-24', spId: 'sp-3', couple: 'คุณจูน - คุณอ๊อฟ', pkg: 'Bridal Gown & Suit VIP', channel: 'Walk-in หน้าร้าน', dealValue: 42000, paidAmount: 42000, rate: 3.5, payoutStatus: 'รอตัดรอบ', note: 'ชุดเจ้าสาวพิธีเช้า-เย็นครบเซ็ต' },
  { id: 'dl-111', code: 'SL27-011', date: '2027-01-28', spId: 'sp-2', couple: 'คุณป่าน - คุณโอม', pkg: 'Wedding Day Cinema & Photo', channel: 'ลูกค้าเก่าแนะนำ', dealValue: 55000, paidAmount: 30000, rate: 4.0, payoutStatus: 'รอตัดรอบ', note: 'ปิดขายหลังวันตัดรอบ (พิจารณาเข้ายอด ม.ค./ก.พ.)' },

  // February 2027 (Valentine Peak)
  { id: 'dl-201', code: 'SL27-012', date: '2027-02-06', spId: 'sp-1', couple: 'คุณเฟิร์น - คุณแบงค์', pkg: 'All-Inclusive Royal', channel: 'Walk-in หน้าร้าน', dealValue: 92000, paidAmount: 50000, rate: 4.5, payoutStatus: 'รอตัดรอบ', note: 'โปรอั่งเปาตรุษจีน' },
  { id: 'dl-202', code: 'SL27-013', date: '2027-02-14', spId: 'sp-2', couple: 'คุณเกรซ - คุณปลื้ม', pkg: 'All-Inclusive Royal', channel: 'LINE OA', dealValue: 89000, paidAmount: 89000, rate: 4.0, payoutStatus: 'รอตัดรอบ', note: 'Flash Deal วาเลนไทน์ 14 ก.พ.' },
  { id: 'dl-203', code: 'SL27-014', date: '2027-02-14', spId: 'sp-4', couple: 'คุณออย - คุณต้า', pkg: 'Pre-Wedding Studio Signature', channel: 'Facebook / IG Ads', dealValue: 32000, paidAmount: 32000, rate: 3.5, payoutStatus: 'รอตัดรอบ', note: 'แคมเปญ Valentine Couple' },
  { id: 'dl-204', code: 'SL27-015', date: '2027-02-20', spId: 'sp-3', couple: 'คุณพลอย - คุณเดี่ยว', pkg: 'Bridal Gown & Suit VIP', channel: 'Walk-in หน้าร้าน', dealValue: 68000, paidAmount: 40000, rate: 3.5, payoutStatus: 'รอตัดรอบ', note: 'Walk-in หยุดยาวมาฆบูชา' },

  // March 2027 (Wedding Fair Boost)
  { id: 'dl-301', code: 'SL27-016', date: '2027-03-20', spId: 'sp-1', couple: 'คุณแคท - คุณปอ', pkg: 'All-Inclusive Royal (Fair VIP)', channel: 'Wedding Fair', dealValue: 120000, paidAmount: 60000, rate: 5.0, payoutStatus: 'รอตัดรอบ', note: 'ปิดดีลหน้าบูธ Wedding Fair (เรทพิเศษงานแฟร์ 5%)' },
  { id: 'dl-302', code: 'SL27-017', date: '2027-03-20', spId: 'sp-2', couple: 'คุณนัท - คุณบอม', pkg: 'Pre-Wedding Outdoor + Studio', channel: 'Wedding Fair', dealValue: 48000, paidAmount: 24000, rate: 4.5, payoutStatus: 'รอตัดรอบ', note: 'ปิดดีลหน้าบูธ Wedding Fair' },
  { id: 'dl-303', code: 'SL27-018', date: '2027-03-21', spId: 'sp-3', couple: 'คุณวิว - คุณมาร์ค', pkg: 'Bridal Gown & Suit VIP', channel: 'Wedding Fair', dealValue: 55000, paidAmount: 30000, rate: 4.0, payoutStatus: 'รอตัดรอบ', note: 'จองตัดเช่าชุดเจ้าสาวหน้าบูธ' },

  // Q4 Peak Sample Deals
  { id: 'dl-1001', code: 'SL27-019', date: '2027-10-16', spId: 'sp-1', couple: 'คุณอิง - คุณธันวา', pkg: 'All-Inclusive Royal', channel: 'Walk-in หน้าร้าน', dealValue: 98000, paidAmount: 98000, rate: 4.5, payoutStatus: 'รอตัดรอบ', note: 'เปิดซีซั่นหลังออกพรรษา' },
  { id: 'dl-1101', code: 'SL27-020', date: '2027-11-06', spId: 'sp-2', couple: 'คุณน้ำ - คุณก้อง', pkg: 'Wedding Day Cinema & Photo', channel: 'LINE OA', dealValue: 62000, paidAmount: 62000, rate: 4.0, payoutStatus: 'รอตัดรอบ', note: 'คิวงานแต่งพีค พ.ย.' },
  { id: 'dl-1201', code: 'SL27-021', date: '2027-12-05', spId: 'sp-1', couple: 'คุณดรีม - คุณเจมส์', pkg: 'All-Inclusive Royal', channel: 'ลูกค้าเก่าแนะนำ', dealValue: 110000, paidAmount: 110000, rate: 4.5, payoutStatus: 'รอตัดรอบ', note: 'Super Peak 5 ธ.ค.' },
];
