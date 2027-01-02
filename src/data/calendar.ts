export const YEAR = 2027;

export type Season = "peak" | "mid" | "low";

export type CategoryKey =
  | "prewedding"
  | "wedding"
  | "fitting"
  | "management"
  | "marketing"
  | "holiday";

export type EventStatus = "ยืนยันแล้ว" | "รอคอนเฟิร์ม" | "สำคัญมาก" | "เสร็จสิ้น";

/** How often a repeating event takes place. */
export type Repeat = "daily" | "weekly" | "biweekly" | "monthly";

/** Shared by the events that were added together as one repeating event. */
export interface EventSeries {
  id: string;
  repeat: Repeat;
}

export interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  /** Id of a built-in or added category. */
  category: string;
  time: string;
  status: EventStatus;
  note: string;
  /** Missing for events that take place once. */
  series?: EventSeries;
}

interface MonthMeta {
  th: string;
  en: string;
  season: Season;
  seasonLabel: string;
  focus: string;
}

export interface CategoryConfig {
  label: string;
  short: string;
  dot: string;
  pill: string;
  bar: string;
}

// Thai & English Month Metadata with Wedding Seasonality & Manager Focus
export const MONTHS_META: MonthMeta[] = [
  {
    th: 'มกราคม', en: 'January', season: 'peak', seasonLabel: 'Peak Wedding Season',
    focus: 'คุมคิวงานแต่งหน้าหนาวเต็มกำลัง + ประชุมตั้งเป้ายอดขายประจำปี 2027'
  },
  {
    th: 'กุมภาพันธ์', en: 'February', season: 'peak', seasonLabel: 'Peak · Valentine & CNY',
    focus: 'แคมเปญวาเลนไทน์ 14 ก.พ. + บริหารวันลาทีมช่วงตรุษจีน & มาฆบูชา'
  },
  {
    th: 'มีนาคม', en: 'March', season: 'mid', seasonLabel: 'Mid Season · Wedding Fair',
    focus: 'เตรียมบูธ Wedding Fair / โชว์เคสคอลเลกชันชุด + สรุปผลไตรมาส 1'
  },
  {
    th: 'เมษายน', en: 'April', season: 'mid', seasonLabel: 'Mid Season · Songkran',
    focus: 'จัดตารางหยุดสงกรานต์ + เปิดโปรพรีเวดดิ้งรับซัมเมอร์/สตูดิโอแอร์เย็นฉ่ำ'
  },
  {
    th: 'พฤษภาคม', en: 'May', season: 'mid', seasonLabel: 'Mid Season · Long Weekends',
    focus: 'ช่วงวันหยุดเยอะ เน้นนัดคู่บ่าวสาวเข้าฟิตติ้งชุดและจองแพ็กเกจล่วงหน้า'
  },
  {
    th: 'มิถุนายน', en: 'June', season: 'low', seasonLabel: 'Low · Maintenance & Prep',
    focus: 'เข้าหน้าฝน — ปรับปรุงฉากสตูดิโอ ตรวจเช็กกล้อง/ไฟ และสรุปผลครึ่งปีแรก'
  },
  {
    th: 'กรกฎาคม', en: 'July', season: 'low', seasonLabel: 'Low · เข้าพรรษา',
    focus: 'ช่วงเข้าพรรษา งานพิธีน้อย เหมาะกับการอบรมทีม ซักอบซ่อมชุดเจ้าสาวครั้งใหญ่'
  },
  {
    th: 'สิงหาคม', en: 'August', season: 'low', seasonLabel: 'Low · New Collection',
    focus: 'ถ่ายแบบ Lookbook ชุดเจ้าสาวคอลเลกชันใหม่ + โปรโมชัน Early Bird ปลายปี'
  },
  {
    th: 'กันยายน', en: 'September', season: 'low', seasonLabel: 'Prep for Peak Season',
    focus: 'สรุปไตรมาส 3 + ล็อกคิวฟรีแลนซ์ช่างภาพ/ช่างแต่งหน้าเตรียมรับงานแน่น Q4'
  },
  {
    th: 'ตุลาคม', en: 'October', season: 'mid', seasonLabel: 'Opening Peak · ออกพรรษา',
    focus: 'หลังออกพรรษา 15 ต.ค. คิวงานแต่งเริ่มกลับมาคึกคัก เตรียมความพร้อมชุด 100%'
  },
  {
    th: 'พฤศจิกายน', en: 'November', season: 'peak', seasonLabel: 'High Peak Season',
    focus: 'ฤดูกาลแต่งงานพีคสุดของปี — คุมคุณภาพ QC ชุด ส่งงานตรงเวลา ดูแลทีมไม่ให้ล้า'
  },
  {
    th: 'ธันวาคม', en: 'December', season: 'peak', seasonLabel: 'High Peak & Year-End',
    focus: 'พีคต่อเนื่อง + ประเมินผลประจำปี โบนัสทีม และวางแผนงบประมาณปี 2028'
  }
];

// Event Categories tailored for W Studio Wedding Manager
export const CATEGORIES: Record<CategoryKey, CategoryConfig> = {
  prewedding: {
    label: 'ถ่ายพรีเวดดิ้ง / สตูดิโอ',
    short: 'พรีเวดดิ้ง',
    dot: 'bg-blush',
    pill: 'bg-blushSoft text-blush border-blush/25',
    bar: 'bg-blush'
  },
  wedding: {
    label: 'วันงานแต่งงานจริง (Event)',
    short: 'วันงานจริง',
    dot: 'bg-champagne',
    pill: 'bg-cream text-goldDark border-champagne/40',
    bar: 'bg-champagne'
  },
  fitting: {
    label: 'ฟิตติ้งชุด & คอลเลกชัน',
    short: 'ชุด & ฟิตติ้ง',
    dot: 'bg-mauve',
    pill: 'bg-mauveSoft text-mauve border-mauve/25',
    bar: 'bg-mauve'
  },
  management: {
    label: 'บริหารทีม / ประชุม & KPI',
    short: 'บริหาร & KPI',
    dot: 'bg-sage',
    pill: 'bg-sageSoft text-sage border-sage/25',
    bar: 'bg-sage'
  },
  marketing: {
    label: 'การตลาด / โปรโมชัน / แฟร์',
    short: 'การตลาด',
    dot: 'bg-slateBlue',
    pill: 'bg-slateSoft text-slateBlue border-slateBlue/25',
    bar: 'bg-slateBlue'
  },
  holiday: {
    label: 'วันหยุดราชการ / เทศกาล 2570',
    short: 'วันหยุด/เทศกาล',
    dot: 'bg-terracotta',
    pill: 'bg-terraSoft text-terracotta border-terracotta/25',
    bar: 'bg-terracotta'
  }
};

// Official Thailand 2027 Holidays & Wedding-Relevant Cultural Dates
export const THAI_HOLIDAYS_2027 = [
  { date: '2027-01-01', title: 'วันขึ้นปีใหม่', tip: 'ปิดสตูดิโอ 1–2 ม.ค. แจ้งลูกค้าล่วงหน้าและตั้ง Auto-reply ไลน์แอด' },
  { date: '2027-02-05', title: 'วันไหว้ตรุษจีน', tip: 'พนักงานเชื้อสายจีนอาจขอลางาน ควรจัดตารางเวรสำรองล่วงหน้า' },
  { date: '2027-02-06', title: 'วันตรุษจีน 2570 (ปีมะแม)', tip: 'ส่งการ์ดอวยพรคู่บ่าวสาว/พาร์ทเนอร์ และปล่อยโปรอั่งเปาส่วนลดแพ็กเกจ' },
  { date: '2027-02-14', title: 'วันวาเลนไทน์ (เทศกาลคู่รัก)', tip: 'วันทองของธุรกิจเวดดิ้ง! จัด Flash Deal จองพรีเวดดิ้ง/ชุดแต่งงาน' },
  { date: '2027-02-21', title: 'วันมาฆบูชา', tip: 'หยุดยาว 3 วัน (20–22 ก.พ.) คู่รักนิยมเข้ามาดูชุดและปรึกษาแพ็กเกจที่ร้าน' },
  { date: '2027-02-22', title: 'ชดเชยวันมาฆบูชา', tip: 'จัดทีมฝ่ายขายสแตนด์บายรับ Walk-in และนัดหมายฟิตติ้ง' },
  { date: '2027-04-06', title: 'วันจักรี', tip: 'วันหยุดกลางสัปดาห์ เหมาะสำหรับนัดฟิตติ้งลูกค้าที่ไม่สะดวกเสาร์-อาทิตย์' },
  { date: '2027-04-13', title: 'วันสงกรานต์ (วันที่ 1)', tip: 'ช่วงหยุดยาวสงกรานต์ (13–15 เม.ย.) วางแผนปิดสตูดิโอหรือสลับเวรแอดมินตอบแชต' },
  { date: '2027-04-14', title: 'วันสงกรานต์ / วันครอบครัว', tip: 'โพสต์คอนเทนต์อวยพรและภาพบรรยากาศอบอุ่นของครอบครัวบ่าวสาว' },
  { date: '2027-04-15', title: 'วันสงกรานต์ (วันที่ 3)', tip: 'เตรียมทีมเปิดร้านรับคิวถ่ายหลังสงกรานต์' },
  { date: '2027-05-01', title: 'วันแรงงานแห่งชาติ', tip: 'หยุดยาว 1–4 พ.ค. (เอกชน) ลูกค้ามีเวลาว่าง นัดลองชุดได้ดีมาก' },
  { date: '2027-05-03', title: 'ชดเชยวันแรงงาน', tip: 'เช็กสิทธิ์วันหยุดชดเชยและค่าล่วงเวลา (OT) ให้พนักงานตามกฎหมายแรงงาน' },
  { date: '2027-05-04', title: 'วันฉัตรมงคล', tip: 'จัดคิวพนักงานหมุนเวียนรับลูกค้านัดหมาย' },
  { date: '2027-05-20', title: 'วันวิสาขบูชา', tip: 'งดจัดงานเลี้ยงบางส่วน แต่เหมาะกับการถ่ายพรีเวดดิ้งในสตูดิโอ' },
  { date: '2027-06-03', title: 'วันเฉลิมฯ พระบรมราชินี', tip: 'วันพฤหัสฯ หากลูกค้าลาศุกร์จะได้หยุดยาว 4 วัน เตรียมคิวรับปรึกษาแพ็กเกจ' },
  { date: '2027-07-18', title: 'วันอาสาฬหบูชา', tip: 'เริ่มช่วง Low Season — เหมาะกับการพักผ่อนทีมและวางแผนบำรุงรักษาสตูดิโอ' },
  { date: '2027-07-19', title: 'วันเข้าพรรษา', tip: 'งานแต่งช่วงนี้ลดลง วางแผนซ่อมชุดเจ้าสาว ปรับฉาก และอบรมพนักงาน' },
  { date: '2027-07-20', title: 'ชดเชยวันอาสาฬหบูชา (ราชการ)', tip: 'เช็กตารางคิวลูกค้ากลุ่มข้าราชการที่สะดวกเข้ามาฟิตติ้ง' },
  { date: '2027-07-28', title: 'วันเฉลิมฯ ร.10', tip: 'เปิดรับคิวนัดชมสตูดิโอสำหรับบ่าวสาวที่วางแผนแต่งปลายปี' },
  { date: '2027-08-12', title: 'วันแม่แห่งชาติ', tip: 'จัดแคมเปญชุดคุณแม่บ่าวสาว (Mother of Bride/Groom) พ่วงกับแพ็กเกจ' },
  { date: '2027-10-13', title: 'วันนวมินทรมหาราช', tip: 'โค้งสุดท้ายก่อนออกพรรษา เช็กความพร้อมชุดและทีมงานทั้งหมด' },
  { date: '2027-10-15', title: 'วันออกพรรษา (เปิดซีซั่นงานแต่ง)', tip: 'ฤกษ์มงคลปลายปีเริ่มต้นขึ้นแล้ว! เตรียมรับคิวงานแน่น ต.ค.–ธ.ค.' },
  { date: '2027-10-23', title: 'วันปิยมหาราช', tip: 'หยุดยาว 23–25 ต.ค. มักเป็นวันฤกษ์แต่งงานยอดนิยม ล็อกทีมฟรีแลนซ์แต่เนิ่นๆ' },
  { date: '2027-10-25', title: 'ชดเชยวันปิยมหาราช', tip: 'เคลียร์ชุดเจ้าสาวกลับเข้าคลังและส่งซักด่วนสำหรับคิวถัดไป' },
  { date: '2027-11-13', title: 'วันลอยกระทง', tip: 'บรรยากาศโรแมนติก เหมาะกับคอนเทนต์ชุดไทยเจ้าสาวและพรีเวดดิ้งชุดไทย' },
  { date: '2027-12-05', title: 'วันพ่อแห่งชาติ / วันชาติ', tip: 'พีคสุดของปี! วันหยุดยาว 4–6 ธ.ค. มักมีคิวงานแต่งแน่นหลายงานพร้อมกัน' },
  { date: '2027-12-06', title: 'ชดเชยวันพ่อแห่งชาติ', tip: 'ตรวจรับชุดคืน เช็กสภาพความเสียหาย และสรุปงานรายสัปดาห์' },
  { date: '2027-12-10', title: 'วันรัฐธรรมนูญ', tip: 'หยุดยาว 3 วัน (10–12 ธ.ค.) ฤกษ์งานแต่งยอดนิยมอันดับต้นๆ ของเดือน' },
  { date: '2027-12-31', title: 'วันสิ้นปี 2570', tip: 'ปิดยอดบัญชีประจำปี สรุปผลงานทีม และกล่าวขอบคุณลูกค้าทุกคู่ตลอดปี 2027' }
];

// Standard Monthly Manager Checklist Items (per month)
export const MONTHLY_CHECKLIST_TEMPLATES = [
  'ประชุมวางแผนคิวงาน & แบ่งหน้าที่ทีม (ต้นเดือน)',
  'ตรวจสต็อกและสภาพชุดเจ้าสาว-เจ้าบ่าว (QC & ซักซ่อม)',
  'อัปเดตสถานะการส่งไฟล์ภาพ/อัลบั้มลูกค้าไม่ให้เกินกำหนด',
  'ตรวจสอบอุปกรณ์กล้อง ไฟสตูดิโอ และความเรียบร้อยของฉาก',
  'สรุปรายรับ-รายจ่าย คอมมิชชัน และประเมิน KPI ประจำเดือน'
];

// Quarterly Strategic Roadmap Data
export const QUARTERLY_ROADMAP = [
  {
    q: 'Q1', months: 'ม.ค. – มี.ค. 2027', title: 'Peak Execution & Q1 Kickoff',
    badge: 'High Revenue', badgeClass: 'bg-blushSoft text-blush',
    items: [
      'คุมคุณภาพคิวงานแต่งและพรีเวดดิ้งช่วงฤดูหนาว (ม.ค.–ก.พ.) ไม่ให้เกิดข้อผิดพลาด',
      'รันแคมเปญ Valentine & Chinese New Year เพื่อปิดยอดจองล่วงหน้าครึ่งปีหลัง',
      'เตรียมคอลเลกชันชุดโชว์และแพ็กเกจพิเศษสำหรับงาน Wedding Fair ช่วงเดือนมีนาคม',
      'สรุปผลประกอบการไตรมาส 1 และรีวิวอัตรากำไรต่อแพ็กเกจ'
    ]
  },
  {
    q: 'Q2', months: 'เม.ย. – มิ.ย. 2027', title: 'Studio Refresh & Mid-Year Review',
    badge: 'Operational Focus', badgeClass: 'bg-cream text-goldDark',
    items: [
      'บริหารตารางวันหยุดพนักงานช่วงสงกรานต์และวันหยุดยาวเดือนพฤษภาคมให้สมดุล',
      'โปรโมตจุดเด่นการถ่ายพรีเวดดิ้งในสตูดิโอแอร์เย็น (หนีร้อน/หนีฝน)',
      'วางแผนปรับปรุงฉากสตูดิโอใหม่และจัดซื้อพร็อพอัปเดตเทรนด์ปี 2027',
      'ประเมินผลงานพนักงานครึ่งปีแรก (Mid-Year KPI Review) และรับฟังฟีดแบ็กทีม'
    ]
  },
  {
    q: 'Q3', months: 'ก.ค. – ก.ย. 2027', title: 'New Collection & Peak Preparation',
    badge: 'Growth & Training', badgeClass: 'bg-sageSoft text-sage',
    items: [
      'ใช้ช่วงเข้าพรรษา (ก.ค.) จัดบิ๊กคลีนนิ่ง ซ่อมบำรุงชุดเจ้าสาว และตรวจเช็กอุปกรณ์ทั้งหมด',
      'จัดเวิร์กชอปเทรนนิ่งทีมขาย การบริการลูกค้าระดับพรีเมียม และเทคนิคถ่ายภาพใหม่ๆ',
      'เปิดตัวชุดเจ้าสาวคอลเลกชันใหม่ (Autumn/Winter 2027) พร้อมถ่าย Lookbook โปรโมต',
      'ล็อกคิวช่างภาพ/ช่างแต่งหน้าฟรีแลนซ์มือโปรไว้ล่วงหน้าสำหรับช่วงพีคปลายปี'
    ]
  },
  {
    q: 'Q4', months: 'ต.ค. – ธ.ค. 2027', title: 'Grand Peak Season & 2028 Planning',
    badge: 'Maximum Peak', badgeClass: 'bg-blushSoft text-blush',
    items: [
      'บริหารคิวงานแต่งหลังออกพรรษา (ต.ค.–ธ.ค.) ที่มีวันฤกษ์ดีและวันหยุดยาวติดกันหลายช่วง',
      'ควบคุมระบบส่งซัก-แก้ไซซ์ชุดเจ้าสาวแบบเร่งด่วน (Fast-Track QC) ให้ทันคิวทุกสัปดาห์',
      'ดูแลขวัญกำลังใจทีมงาน จัดตารางพักชดเชยและสวัสดิการช่วงงานหนัก',
      'ปิดงบประจำปี 2027 ประเมินโบนัสพนักงาน และวางแผนกลยุทธ์ปี 2028'
    ]
  }
];

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as CategoryKey[];

export const REPEAT_OPTIONS: { value: Repeat; label: string }[] = [
  { value: "daily", label: "ทุกวัน" },
  { value: "weekly", label: "ทุกสัปดาห์" },
  { value: "biweekly", label: "ทุก 2 สัปดาห์" },
  { value: "monthly", label: "ทุกเดือน" },
];

export const repeatLabel = (repeat: Repeat) =>
  REPEAT_OPTIONS.find(({ value }) => value === repeat)?.label ?? "";

export const STATUS_OPTIONS: { value: EventStatus; label: string }[] = [
  { value: "ยืนยันแล้ว", label: "ยืนยันแล้ว (Confirmed)" },
  { value: "รอคอนเฟิร์ม", label: "รอคอนเฟิร์ม (Pending)" },
  { value: "สำคัญมาก", label: "สำคัญมาก / ด่วน (Priority)" },
  { value: "เสร็จสิ้น", label: "เสร็จสิ้น (Completed)" },
];
