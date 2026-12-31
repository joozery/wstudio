import type { Job, Leave, Staff } from './team';

export const DEFAULT_STAFF: Staff[] = [
  { id: 'st-1', nickname: 'พี่บอส', role: 'Lead Photographer (ทีม A)', dept: 'photo', type: 'ประจำ', phone: '081-234-1001' },
  { id: 'st-2', nickname: 'น้องเจมส์', role: 'Photographer (ทีม B)', dept: 'photo', type: 'ประจำ', phone: '081-234-1002' },
  { id: 'st-3', nickname: 'พี่อาร์ม', role: 'Wedding Photographer', dept: 'photo', type: 'ฟรีแลนซ์', phone: '089-555-2003' },
  { id: 'st-4', nickname: 'พี่ต้น', role: 'Lead Cinema / Video', dept: 'video', type: 'ประจำ', phone: '081-234-1004' },
  { id: 'st-5', nickname: 'น้องก้อง', role: 'Camera & Drone', dept: 'video', type: 'ฟรีแลนซ์', phone: '086-777-2005' },
  { id: 'st-6', nickname: 'พี่แอน', role: 'Senior MUA & Hair', dept: 'mua', type: 'ประจำ', phone: '081-234-1006' },
  { id: 'st-7', nickname: 'น้องมิ้นท์', role: 'MUA & Hair Stylist', dept: 'mua', type: 'ประจำ', phone: '081-234-1007' },
  { id: 'st-8', nickname: 'พี่พลอย', role: 'Head Stylist & Gown QC', dept: 'stylist', type: 'ประจำ', phone: '081-234-1008' },
  { id: 'st-9', nickname: 'น้องเฟิร์น', role: 'Gown Fitting Specialist', dept: 'stylist', type: 'ประจำ', phone: '081-234-1009' },
  { id: 'st-10', nickname: 'คุณแนน', role: 'Senior Wedding AE', dept: 'coord', type: 'ประจำ', phone: '081-234-1010' },
  { id: 'st-11', nickname: 'น้องมายด์', role: 'Studio Coordinator', dept: 'coord', type: 'ประจำ', phone: '081-234-1011' },
];

export const DEFAULT_JOBS: Job[] = [
  // January 2027 (Peak Winter Wedding)
  {
    id: 'job-101', date: '2027-01-04', time: '09:30 - 11:30',
    title: 'ประชุมจัดคิวต้นปี & บรีฟมาตรฐานทีม 2027', jobType: 'studio', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio ห้องประชุมหลัก', staffIds: ['st-1', 'st-2', 'st-4', 'st-6', 'st-8', 'st-10', 'st-11'],
    note: 'อัปเดตตารางคิวงานเดือน ม.ค.–มี.ค. และตรวจเช็กอุปกรณ์ทั้งหมด'
  },
  {
    id: 'job-102', date: '2027-01-07', time: '10:00 - 13:00',
    title: 'ฟิตติ้งรอบสุดท้าย คุณณิชา - คุณภีม', jobType: 'fitting', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio VIP Fitting Room', staffIds: ['st-8', 'st-9', 'st-10'],
    note: 'ปรับเอวชุดไทยศิวาลัย + เช็กเครื่องประดับและเวลล์เจ้าสาว'
  },
  {
    id: 'job-103', date: '2027-01-09', time: '05:30 - 15:00',
    title: 'งานแต่งเช้า-เที่ยง คุณณิชา - คุณภีม', jobType: 'wedding', status: 'VIP / ด่วน',
    location: 'โรงแรม Capella Bangkok', staffIds: ['st-1', 'st-4', 'st-6', 'st-8', 'st-10'],
    note: 'แพ็กเกจ Full Team + Same-Day Edit ส่งตัดต่อหน้างาน'
  },
  {
    id: 'job-104', date: '2027-01-09', time: '09:00 - 17:00',
    title: 'พรีเวดดิ้งสตูดิโอ คุณมายด์ - คุณเต้', jobType: 'prewedding', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio Set A & B', staffIds: ['st-2', 'st-7', 'st-9', 'st-11'],
    note: 'ถ่าย 3 ชุด (ชุดเจ้าสาวมินิมอล, ชุดสูท, ชุดลำลองโทนครีม)'
  },
  {
    id: 'job-105', date: '2027-01-14', time: '08:00 - 18:00',
    title: 'พรีเวดดิ้ง Outdoor คุณแพรว - คุณนนท์', jobType: 'prewedding', status: 'คอนเฟิร์มแล้ว',
    location: 'เขาใหญ่ (Toscana Valley)', staffIds: ['st-1', 'st-4', 'st-6', 'st-9'],
    note: 'ออกเดินทางรถตู้สตูดิโอเวลา 06:00 น. เตรียมรีเฟลกซ์และชุดเปลี่ยน 4 ชุด'
  },
  {
    id: 'job-106', date: '2027-01-16', time: '06:00 - 21:00',
    title: 'งานแต่งเต็มวัน คุณเบลล์ - คุณท็อป', jobType: 'wedding', status: 'คอนเฟิร์มแล้ว',
    location: 'Four Seasons Hotel Bangkok', staffIds: ['st-1', 'st-3', 'st-4', 'st-5', 'st-6', 'st-8', 'st-10'],
    note: 'งานใหญ่แขก 450 ท่าน ใช้ช่างภาพ 2 ทีมและโดรนเก็บภาพริมแม่น้ำ'
  },
  {
    id: 'job-107', date: '2027-01-23', time: '09:00 - 17:30',
    title: 'พรีเวดดิ้ง คุณฟ้า - คุณบิ๊ก', jobType: 'prewedding', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio + สวนหลวง ร.9', staffIds: ['st-2', 'st-7', 'st-9', 'st-11'],
    note: 'ถ่ายในสตูช่วงเช้า และออก Outdoor รับแสงเย็น 15:30 น.'
  },
  {
    id: 'job-108', date: '2027-01-30', time: '06:00 - 14:00',
    title: 'งานหมั้น-ฉลองเที่ยง คุณจูน - คุณอ๊อฟ', jobType: 'wedding', status: 'จองล็อกคิว',
    location: 'The Siam Hotel', staffIds: ['st-1', 'st-4', 'st-6', 'st-10'],
    note: 'รอสรุปลำดับพิธีการและจำนวนชุดเพื่อนเจ้าสาว'
  },

  // February 2027 (Valentine & Peak)
  {
    id: 'job-201', date: '2027-02-07', time: '09:00 - 18:00',
    title: 'พรีเวดดิ้งชุดจีน-โมเดิร์น คุณหลิน - คุณเคน', jobType: 'prewedding', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio + เยาวราช', staffIds: ['st-1', 'st-6', 'st-8', 'st-11'],
    note: 'ธีมตรุษจีนหรูหรา ชุดกี่เพ้าสั่งตัดพิเศษ'
  },
  {
    id: 'job-202', date: '2027-02-14', time: '06:00 - 21:00',
    title: 'งานแต่งวาเลนไทน์ คุณมิว - คุณเจตน์', jobType: 'wedding', status: 'VIP / ด่วน',
    location: 'Mandarin Oriental Bangkok', staffIds: ['st-1', 'st-3', 'st-4', 'st-6', 'st-8', 'st-10'],
    note: 'คิววันวาเลนไทน์ 14 ก.พ. เตรียมทีมซัพพอร์ตชุดเจ้าสาวหน้างาน 2 รอบ'
  },
  {
    id: 'job-203', date: '2027-02-14', time: '10:00 - 17:00',
    title: 'Valentine Mini Pre-Wedding (2 คู่)', jobType: 'prewedding', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio Set A', staffIds: ['st-2', 'st-7', 'st-9', 'st-11'],
    note: 'รอบเช้า 10:00–13:00 และรอบบ่าย 14:00–17:00'
  },
  {
    id: 'job-204', date: '2027-02-20', time: '10:00 - 16:00',
    title: 'นัดฟิตติ้งคิวหยุดยาวมาฆบูชา (4 คู่)', jobType: 'fitting', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio Fitting Zone', staffIds: ['st-8', 'st-9', 'st-10', 'st-11'],
    note: 'ลูกค้า walk-in และนัดหมายลองชุดเจ้าสาวคอลเลกชันใหม่'
  },

  // March & Other Key Months
  {
    id: 'job-301', date: '2027-03-20', time: '10:00 - 20:00',
    title: 'ออกบูธ Wedding Fair 2027 (วันเสาร์)', jobType: 'studio', status: 'VIP / ด่วน',
    location: 'QSNCC ศูนย์ประชุมแห่งชาติสิริกิติ์', staffIds: ['st-8', 'st-9', 'st-10', 'st-11'],
    note: 'จัดโชว์ชุด Signature 6 ชุด พร้อมทีม AE ปิดยอดจองหน้าบูธ'
  },
  {
    id: 'job-801', date: '2027-08-07', time: '08:00 - 18:00',
    title: 'ถ่าย Lookbook ชุดเจ้าสาว Autumn/Winter 2027', jobType: 'studio', status: 'คอนเฟิร์มแล้ว',
    location: 'W Studio Main Hall', staffIds: ['st-1', 'st-2', 'st-4', 'st-6', 'st-7', 'st-8', 'st-9'],
    note: 'ถ่ายนางแบบ 2 คน ชุดใหม่ 15 ชุด สำหรับโปรโมต Q4'
  },
  {
    id: 'job-1101', date: '2027-11-06', time: '06:00 - 21:00',
    title: 'งานแต่งเปิดฤดูกาลพีค คุณพราว - คุณวิน', jobType: 'wedding', status: 'VIP / ด่วน',
    location: 'Park Hyatt Bangkok', staffIds: ['st-1', 'st-4', 'st-6', 'st-8', 'st-10'],
    note: 'ฤกษ์มงคลวันเสาร์ต้นเดือน พ.ย.'
  },
  {
    id: 'job-1201', date: '2027-12-05', time: '05:30 - 21:30',
    title: 'Super Peak Wedding คุณอิง - คุณธันวา', jobType: 'wedding', status: 'VIP / ด่วน',
    location: 'Waldorf Astoria Bangkok', staffIds: ['st-1', 'st-3', 'st-4', 'st-5', 'st-6', 'st-8', 'st-10'],
    note: 'งานแต่งวันหยุดยาว 5 ธ.ค. ล็อกทีมครบทุกตำแหน่งแล้ว'
  },
];

export const DEFAULT_LEAVES: Leave[] = [
  { id: 'lv-1', staffId: 'st-2', date: '2027-01-06', leaveType: 'หยุดประจำสัปดาห์', note: 'วันหยุดประจำสัปดาห์ (พุธ)' },
  { id: 'lv-2', staffId: 'st-6', date: '2027-01-11', leaveType: 'หยุดประจำสัปดาห์', note: 'พักชดเชยหลังออกงานแต่ง 9 ม.ค.' },
  { id: 'lv-3', staffId: 'st-1', date: '2027-01-12', leaveType: 'หยุดประจำสัปดาห์', note: 'พักชดเชยหลังออกงานแต่ง' },
  { id: 'lv-4', staffId: 'st-8', date: '2027-01-19', leaveType: 'ลาพักร้อน', note: 'ลาพักร้อนส่วนตัว 1 วัน' },
  { id: 'lv-5', staffId: 'st-3', date: '2027-01-23', leaveType: 'ติดคิวภายนอก', note: 'ฟรีแลนซ์แจ้งติดงานนอก' },
  { id: 'lv-6', staffId: 'st-10', date: '2027-02-06', leaveType: 'ลากิจ / ลาป่วย', note: 'ไหว้ตรุษจีนกับครอบครัว' },
];
