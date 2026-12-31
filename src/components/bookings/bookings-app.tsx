"use client";

import { useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  MILESTONE_KEYS,
  type Booking,
  type BookingPackage,
  type MilestoneKey,
} from "@/data/bookings";
import { MONTHS_META, YEAR } from "@/data/calendar";
import { formatBaht, nextBookingCode } from "@/lib/bookings";
import * as store from "@/lib/bookings-store";
import { parseDate, toDateStr } from "@/lib/dates";
import { StudioPage } from "@/components/studio/page";
import { ConfirmDialog, type ConfirmRequest } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";
import { useAttempt } from "@/components/ui/use-attempt";
import { AvailabilityView } from "./availability-view";
import { BookingDialog, type BookingDraft } from "./booking-dialog";
import { CalendarView } from "./calendar-view";
import { DataDialog } from "./data-dialog";
import { PackageDialog } from "./package-dialog";
import { PaymentDialog } from "./payment-dialog";
import { PipelineView } from "./pipeline-view";

const TABS = [
  { view: "calendar", href: "/bookings", label: "ปฏิทินคิวลูกค้า", short: "ปฏิทินคิว" },
  { view: "pipeline", href: "/bookings?view=pipeline", label: "ทะเบียนแพ็กเกจ & ชำระเงิน", short: "ทะเบียน & ชำระเงิน" },
  { view: "availability", href: "/bookings?view=availability", label: "เช็กวันว่างทั้งปี 2027", short: "เช็กวันว่าง" },
];

export function BookingsApp() {
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const { bookings, packages, dailyShootQuota: quota } = data;
  const viewParam = useSearchParams().get("view");
  const view = TABS.find((tab) => tab.view === viewParam)?.view ?? "calendar";
  const showToast = useToast();
  const attempt = useAttempt();
  const [selectedDate, setSelectedDate] = useState(toDateStr(0, 9));
  const [search, setSearch] = useState("");
  const [milestones, setMilestones] = useState<ReadonlySet<MilestoneKey>>(
    () => new Set(MILESTONE_KEYS),
  );
  const [draft, setDraft] = useState<BookingDraft | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  /** Package shown in the package dialog; "new" for an empty form. */
  const [packageId, setPackageId] = useState<string | null>(null);
  const [dataOpen, setDataOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  const { month } = parseDate(selectedDate);
  const meta = MONTHS_META[month];

  function openNewBooking() {
    const defaultPackage = packages[1] ?? packages[0];
    if (!defaultPackage) return showToast("ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่");
    setDraft({
      bookingCode: nextBookingCode(bookings),
      coupleName: "",
      phone: "",
      lineId: "",
      salesAE: "คุณแนน",
      packageType: defaultPackage.id,
      packagePrice: defaultPackage.defaultPrice,
      depositPaid: Math.min(15000, defaultPackage.defaultPrice),
      status: "ยืนยันคิวแล้ว",
      fittingDate: "",
      shootDate: selectedDate,
      shootSlot: "เต็มวัน (09:00-18:00)",
      studioSet: "W Studio Set A",
      deliveryDate: "",
      weddingDate: "",
      venue: "",
      note: "",
    });
  }

  function openDate(date: string) {
    setSelectedDate(date);
    window.history.pushState(null, "", "/bookings");
  }

  async function handleSave(booking: BookingDraft) {
    const { id } = booking;
    const saved = await attempt(() =>
      id
        ? store.updateBooking({ ...booking, id }, draft?.depositPaid ?? 0)
        : store.createBooking(booking),
    );
    if (!saved) return;
    const date =
      booking.shootDate || booking.weddingDate || booking.fittingDate || booking.deliveryDate;
    if (date) setSelectedDate(date);
    setDraft(null);
    showToast(
      id
        ? `อัปเดตข้อมูล ${booking.coupleName} เรียบร้อยแล้ว`
        : `รับจองแพ็กเกจ ${booking.coupleName} ลงปฏิทินแล้ว`,
    );
  }

  function handleDelete(id: string, coupleName: string) {
    setConfirm({
      title: "ยืนยันการลบข้อมูลการจอง",
      message: `ต้องการลบแพ็กเกจและคิวงานทั้งหมดของ "${coupleName}" ออกจากปฏิทินปี 2027 ใช่หรือไม่?`,
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteBooking(id)))) return;
        setDraft(null);
        showToast("ลบข้อมูลการจองเรียบร้อยแล้ว");
      },
    });
  }

  async function handlePayment(booking: Booking, amount: number) {
    if (!(await attempt(() => store.addPayment(booking.id, amount)))) return;
    setPaymentId(null);
    showToast(`บันทึกรับเงิน ${formatBaht(amount)} จาก ${booking.coupleName} แล้ว`);
  }

  async function handleSavePackage(item: Omit<BookingPackage, "id"> & { id?: string }) {
    await attempt(async () => {
      const saved = await store.savePackage(item);
      setPackageId(saved.id);
      showToast(
        item.id
          ? `อัปเดตแพ็กเกจ "${saved.name}" เรียบร้อยแล้ว`
          : `เพิ่มแพ็กเกจใหม่ "${saved.name}" (${formatBaht(saved.defaultPrice)}) แล้ว`,
      );
    });
  }

  function handleDeletePackage(item: BookingPackage) {
    if (packages.length <= 1) {
      showToast("ต้องมีแพ็กเกจมาตรฐานอย่างน้อย 1 แพ็กเกจในระบบ");
      return;
    }
    const used = bookings.filter((b) => b.packageType === item.id).length;
    setConfirm({
      title: "ยืนยันการลบแพ็กเกจ",
      message:
        used > 0
          ? `แพ็กเกจ "${item.name}" มีลูกค้าจองใช้อยู่ ${used} คู่ (ข้อมูลลูกค้าและราคาที่จองไว้จะยังคงอยู่ แต่ชื่อแพ็กเกจจะเปลี่ยนเป็น "แพ็กเกจกำหนดเอง") ต้องการลบหรือไม่?`
          : `คุณต้องการลบแพ็กเกจ "${item.name}" ออกจากรายการมาตรฐานใช่หรือไม่?`,
      onConfirm: async () => {
        if (!(await attempt(() => store.deletePackage(item.id)))) return;
        setPackageId("new");
        showToast("ลบแพ็กเกจออกจากรายการแล้ว");
      },
    });
  }

  function handleExport(run: () => void, message: string) {
    run();
    setDataOpen(false);
    showToast(message);
  }

  const exportCsv = () => handleExport(store.exportCsv, "ส่งออกไฟล์ Excel (.CSV) สำเร็จแล้ว");

  const handleImport = (file: File) =>
    attempt(async () => {
      const result = await store.importData(await file.text());
      setDataOpen(false);
      const note = result.skipped ? ` ข้าม ${result.skipped} รายการที่ข้อมูลไม่ครบ` : "";
      showToast(
        `นำเข้าข้อมูลสำเร็จ (${result.bookings.length} การจอง, ${result.packages.length} แพ็กเกจ)${note}`,
      );
    });

  function handleReset() {
    setDataOpen(false);
    setConfirm({
      title: "รีเซ็ตเป็นข้อมูลตัวอย่างเริ่มต้น 2027",
      message:
        "ข้อมูลการจองแพ็กเกจและรายการแพ็กเกจทั้งหมดที่คุณแก้ไขไว้จะถูกล้างและแทนที่ด้วยข้อมูลตัวอย่าง W Studio 2027 ต้องการดำเนินการต่อหรือไม่?",
      onConfirm: async () => {
        if (await attempt(store.resetData)) {
          showToast("รีเซ็ตข้อมูลกลับเป็นเทมเพลตเริ่มต้นแล้ว");
        }
      },
    });
  }

  let printSubtitle = "ตารางเช็กวันว่าง & สรุปยอดขายประจำปี 2027";
  if (view === "calendar") {
    printSubtitle = `${meta.th} 2570 (${meta.en} ${YEAR}) · โควตาถ่าย ${quota} คิว/วัน`;
  } else if (view === "pipeline") {
    printSubtitle = `ทะเบียนแพ็กเกจลูกค้าทั้งหมด (${bookings.length} คู่)`;
  }

  return (
    <>
      <StudioPage
        title="จองแพ็กเกจ"
        logoClass="from-champagne to-goldDark text-white"
        badge="CLIENT BOOKINGS · 2027 (พ.ศ. 2570)"
        description="ระบบปฏิทินบริหารการจองแพ็กเกจลูกค้า คิวถ่ายพรีเวดดิ้ง/สตูดิโอ ฟิตติ้ง ส่งงาน และติดตามยอดมัดจำ"
        tabs={TABS.map((tab) => ({ ...tab, active: tab.view === view }))}
        addLabel="รับจองแพ็กเกจใหม่"
        onAdd={openNewBooking}
        action={{
          icon: <Icon name="tag" className="w-4 h-4 text-goldDark" />,
          label: "จัดการแพ็กเกจ",
          title: "แก้ไขชื่อแพ็กเกจ ราคา รายละเอียด หรือเพิ่มแพ็กเกจใหม่",
          onClick: () => setPackageId("new"),
          compact: true,
        }}
        printTooltip="พิมพ์หรือบันทึกเป็น PDF"
        dataTooltip="ตั้งค่าโควตา / ส่งออก Excel & JSON"
        onOpenData={() => setDataOpen(true)}
        print={{
          title: "W STUDIO WEDDING — CLIENT BOOKINGS 2027",
          description: "ปฏิทินบริหารการจองแพ็กเกจลูกค้า & คิวถ่ายงานทั้งหมด ประจำปี พ.ศ. 2570",
          subtitle: printSubtitle,
        }}
        footer={{
          formats: "Export Excel .CSV & .JSON",
          label: "Client Package & Shoot Queue Calendar 2027 (พ.ศ. 2570)",
        }}
        status={data.status}
        onRetry={store.retry}
      >
        <main className="flex-1 max-w-[1520px] w-full mx-auto px-4 @sm:px-6 py-5">
          {view === "calendar" && (
            <CalendarView
              data={data}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              search={search}
              onSearchChange={setSearch}
              milestones={milestones}
              onMilestonesChange={setMilestones}
              onAdd={openNewBooking}
              onEdit={setDraft}
              onPay={(booking) => setPaymentId(booking.id)}
              onOpenPackage={setPackageId}
            />
          )}
          {view === "pipeline" && (
            <PipelineView
              data={data}
              onOpenDate={openDate}
              onEdit={setDraft}
              onPay={(booking) => setPaymentId(booking.id)}
              onManagePackages={() => setPackageId("new")}
              onExportCsv={exportCsv}
            />
          )}
          {view === "availability" && (
            <AvailabilityView data={data} onOpenDate={openDate} onExportCsv={exportCsv} />
          )}
        </main>
      </StudioPage>

      <BookingDialog
        draft={draft}
        data={data}
        onClose={() => setDraft(null)}
        onSave={handleSave}
        onDelete={handleDelete}
        onManagePackages={() => setPackageId("new")}
      />
      <PaymentDialog
        booking={bookings.find((b) => b.id === paymentId) ?? null}
        onClose={() => setPaymentId(null)}
        onSubmit={handlePayment}
      />
      <DataDialog
        open={dataOpen}
        quota={quota}
        onClose={() => setDataOpen(false)}
        onQuotaChange={(value) =>
          attempt(async () => {
            await store.setQuota(value);
            showToast(`ปรับโควตาคิวถ่ายเป็น ${value} คิว/วัน แล้ว`);
          })
        }
        onManagePackages={() => {
          setDataOpen(false);
          setPackageId("new");
        }}
        onExportCsv={exportCsv}
        onExportJson={() => handleExport(store.exportJson, "ดาวน์โหลดไฟล์สำรอง (.JSON) สำเร็จ")}
        onImport={handleImport}
        onReset={handleReset}
      />
      <PackageDialog
        packageId={packageId}
        packages={packages}
        bookings={bookings}
        onSelect={setPackageId}
        onClose={() => setPackageId(null)}
        onSave={handleSavePackage}
        onDelete={handleDeletePackage}
      />
      <ConfirmDialog
        request={confirm}
        onClose={() => setConfirm(null)}
        className="studio-palette"
      />
    </>
  );
}
