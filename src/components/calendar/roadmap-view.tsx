import {
  MONTHLY_CHECKLIST_TEMPLATES,
  MONTHS_META,
  QUARTERLY_ROADMAP,
  THAI_HOLIDAYS_2027,
} from "@/data/calendar";
import type { CalendarData } from "@/lib/calendar-store";
import { DAY_SHORT_TH, parseDate } from "@/lib/dates";

interface RoadmapViewProps {
  data: CalendarData;
  onOpenDate: (date: string) => void;
}

export function RoadmapView({ data, onOpenDate }: RoadmapViewProps) {
  const doneChecks = Object.values(data.checklists).flat().filter(Boolean).length;
  const totalChecks = MONTHS_META.length * MONTHLY_CHECKLIST_TEMPLATES.length;
  const stats = [
    { label: "งานทั้งปี", value: data.events.length, color: "text-champagne" },
    { label: "วันหยุดสำคัญ", value: THAI_HOLIDAYS_2027.length, color: "text-white" },
    {
      label: "เช็กลิสต์สำเร็จ",
      value: `${Math.round((doneChecks / totalChecks) * 100)}%`,
      color: "text-emerald-300",
    },
  ];

  return (
    <>
      <div className="bg-gradient-to-r from-espresso via-[#3A312C] to-espresso text-white rounded-2xl p-6 sm:p-7 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-champagne/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-block text-[11px] tracking-widest uppercase text-champagne font-semibold mb-1">
              W Studio Wedding · 2027 Managerial Blueprint
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold">
              แผนยุทธศาสตร์ผู้จัดการ &amp; ปฏิทินวันหยุดปี 2027
            </h2>
            <p className="text-xs sm:text-sm text-sand/85 mt-1.5 max-w-2xl">
              วางแผนจัดสรรกำลังคน (ช่างภาพ ช่างแต่งหน้า สไตลิสต์ ฝ่ายขาย) สต็อกชุดเจ้าสาว
              และแคมเปญการตลาดให้สอดคล้องกับฤดูกาลแต่งงานและวันหยุดยาวตลอดปี 2570
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            {stats.map((s) => (
              <div
                key={s.label}
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-3.5 py-2.5 text-center"
              >
                <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-[11px] text-sand/80">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {QUARTERLY_ROADMAP.map((item) => (
          <div
            key={item.q}
            className="print-break-inside bg-white rounded-2xl border border-sand p-5 shadow-sm flex flex-col"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-cream">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-editorial text-2xl font-bold text-goldDark">{item.q}</span>
                  <span className="text-xs font-medium text-taupe">{`(${item.months})`}</span>
                </div>
                <h3 className="text-base font-semibold text-espresso mt-0.5">{item.title}</h3>
              </div>
              <span
                className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${item.badgeClass}`}
              >
                {item.badge}
              </span>
            </div>
            <ul className="mt-3.5 space-y-2.5 flex-1">
              {item.items.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-espresso/90 leading-relaxed"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-champagne mt-2 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden">
        <div className="p-5 border-b border-cream flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-espresso">
              สรุปวันหยุดราชการและเทศกาลสำคัญ ปี 2027 (พ.ศ. 2570)
            </h3>
            <p className="text-xs text-taupe mt-0.5">
              พร้อมคำแนะนำการจัดตารางเวรพนักงานและการวางแผนคิวลูกค้าสำหรับสตูดิโอเวดดิ้ง
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-terraSoft text-terracotta font-medium self-start sm:self-center">
            อ้างอิงปฏิทินประเทศไทย พ.ศ. 2570
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream/60 text-xs text-taupe border-b border-sand">
                <th className="py-3 px-4 font-semibold">วันที่</th>
                <th className="py-3 px-4 font-semibold">วันหยุด / เทศกาล</th>
                <th className="py-3 px-4 font-semibold">คำแนะนำสำหรับผู้จัดการ W Studio</th>
                <th className="py-3 px-4 font-semibold text-right no-print">ดูในปฏิทิน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream text-xs sm:text-sm">
              {THAI_HOLIDAYS_2027.map((h) => {
                const { month, day, weekday } = parseDate(h.date);
                return (
                  <tr key={h.date} className="hover:bg-ivory/70 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap font-medium text-espresso">
                      <span className="inline-block w-7 text-taupe font-normal">
                        {DAY_SHORT_TH[weekday]}
                      </span>{" "}
                      {`${day} ${MONTHS_META[month].th} 2570`}
                    </td>
                    <td className="py-3 px-4 font-semibold text-terracotta">{h.title}</td>
                    <td className="py-3 px-4 text-taupe">{h.tip}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap no-print">
                      <button
                        type="button"
                        onClick={() => onOpenDate(h.date)}
                        className="px-2.5 py-1 rounded-lg bg-cream hover:bg-sand/70 text-espresso text-xs font-medium transition-colors"
                      >
                        เปิดดู
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
