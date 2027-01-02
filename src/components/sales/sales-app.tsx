import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { MONTHS_META } from "@/data/calendar";
import type { Deal, Salesperson, SalesSettings } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import { parseDate, toDateStr } from "@/lib/dates";
import { nextDealCode, nextPayoutStatus, type PersonResult } from "@/lib/sales";
import * as store from "@/lib/sales-store";
import { getTabs, type SalesView } from "@/components/bookings/tabs";
import { MONTH_PRINT_OPTIONS } from "@/components/print/parts";
import { PrintDialog } from "@/components/print/print-dialog";
import { StudioPage } from "@/components/studio/page";
import { ConfirmDialog, type ConfirmRequest } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";
import { useAttempt } from "@/components/ui/use-attempt";
import { CommissionView } from "./commission-view";
import { DealDialog } from "./deal-dialog";
import { SalesSheet } from "./print-sheet";
import { SlipSheet, YearSheet } from "./report-sheets";
import { SalesCalendar } from "./sales-calendar";
import { SalesNav } from "./sales-nav";
import { SalesTeamDialog } from "./sales-team-dialog";
import { SettingsDialog } from "./settings-dialog";
import { YearView } from "./year-view";

const YEAR_OPTION = "year";
/** Before a person's id in the print options that are commission statements. */
const SLIP = "slip:";

export function SalesApp({ view }: { view: SalesView }) {
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const { salespeople, deals, commBasis, cutoffDay } = data;
  const router = useRouter();
  const showToast = useToast();
  const attempt = useAttempt();
  const [selectedDate, setSelectedDate] = useState(toDateStr(0, 16));
  const [dealDraft, setDealDraft] = useState<store.Draft<Deal> | null>(null);
  /** Person shown in the team dialog; "new" for an empty form. */
  const [personId, setPersonId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [yearly, setYearly] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  /** The person whose statement was asked for. */
  const [slipId, setSlipId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  const { month } = parseDate(selectedDate);
  const wholeYear = view === "sales-year" || (view === "commission" && yearly);
  const periodLabel = wholeYear ? "ทั้งปี 2570" : `${MONTHS_META[month].th} 2570`;
  const sellerFilter = { hidden, onHiddenChange: setHidden };

  function changeMonth(next: number) {
    if (next !== month) setSelectedDate(toDateStr(next, 1));
  }

  function openNewDeal() {
    const [person] = salespeople;
    if (!person) return showToast("ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่");
    setDealDraft({
      code: nextDealCode(deals),
      date: selectedDate,
      spId: person.id,
      couple: "",
      pkg: "",
      channel: "LINE OA",
      dealValue: 0,
      paidAmount: 0,
      rate: person.baseRate,
      payoutStatus: "รอตัดรอบ",
      note: "",
    });
  }

  async function handleSaveDeal(deal: store.Draft<Deal>) {
    if (!(await attempt(() => store.saveDeal(deal)))) return;
    setSelectedDate(deal.date);
    setDealDraft(null);
    showToast(
      deal.id
        ? `อัปเดตยอดขาย ${deal.couple} เรียบร้อยแล้ว`
        : `บันทึกยอดขาย ${deal.couple} (${formatBaht(deal.dealValue)}) แล้ว`,
    );
  }

  function handleDeleteDeal(id: string, couple: string) {
    setConfirm({
      title: "ยืนยันการลบรายการขาย",
      message: `ต้องการลบรายการขายของ "${couple}" ออกจากปฏิทินและยอดคอมมิชชันใช่หรือไม่?`,
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteDeal(id)))) return;
        setDealDraft(null);
        showToast("ลบรายการขายเรียบร้อยแล้ว");
      },
    });
  }

  async function handleSavePerson(person: store.Draft<Salesperson>) {
    await attempt(async () => {
      const saved = await store.saveSalesperson(person);
      setPersonId(saved.id);
      showToast(
        person.id
          ? `อัปเดตข้อมูลและเรทคอมฯ ของ "${saved.name}" แล้ว`
          : `เพิ่มเซลล์ใหม่ "${saved.name}" (คอมฯ ${saved.baseRate}%) แล้ว`,
      );
    });
  }

  function handleDeletePerson({ id, name }: Salesperson) {
    if (salespeople.length <= 1) return showToast("ต้องมีรายชื่อเซลล์อย่างน้อย 1 คนในระบบ");
    setConfirm({
      title: "ยืนยันการลบรายชื่อเซลล์",
      message: `ต้องการลบ "${name}" ออกจากทีมเซลล์ใช่หรือไม่? (ยอดขายเดิมจะยังอยู่ในปฏิทิน)`,
      onConfirm: async () => {
        if (!(await attempt(() => store.deleteSalesperson(id)))) return;
        setPersonId("new");
        showToast("ลบรายชื่อเซลล์เรียบร้อยแล้ว");
      },
    });
  }

  const handleCycleStatus = (deal: Deal) =>
    attempt(async () => {
      const status = nextPayoutStatus(deal.payoutStatus);
      await store.setPayoutStatus([deal.id], status);
      showToast(`เปลี่ยนสถานะ ${deal.couple} เป็น "${status}" แล้ว`);
    });

  function handlePayAll({ person, deals: own }: PersonResult) {
    const unpaid = own.filter((deal) => deal.payoutStatus !== "จ่ายแล้ว");
    setConfirm({
      title: `ยืนยันจ่ายคอมฯ ${person.name}`,
      message: `ต้องการเปลี่ยนสถานะ ${unpaid.length} ดีลของ "${person.name}" ในเดือน${MONTHS_META[month].th} 2570 เป็น "จ่ายแล้ว" ใช่หรือไม่?`,
      onConfirm: () =>
        attempt(async () => {
          await store.setPayoutStatus(
            unpaid.map((deal) => deal.id),
            "จ่ายแล้ว",
          );
          showToast(`บันทึกว่าจ่ายคอมฯ ของ ${person.name} ครบทุกดีลแล้ว`);
        }),
    });
  }

  function handleExportCsv() {
    if (data.status !== "ready") return showToast("ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่");
    store.exportCsv();
    showToast("ส่งออกไฟล์ Excel (.CSV) สำเร็จแล้ว");
  }

  function renderSheet(option: string) {
    if (option === YEAR_OPTION) return <YearSheet data={data} />;
    if (!option.startsWith(SLIP)) return <SalesSheet data={data} month={Number(option)} />;
    const person = salespeople.find(({ id }) => id === option.slice(SLIP.length));
    if (!person) return null;
    return <SlipSheet data={data} person={person} month={wholeYear ? undefined : month} />;
  }

  const handleSettings = (change: Partial<SalesSettings>) =>
    attempt(async () => {
      await store.saveSettings({ commBasis, cutoffDay, ...change });
      showToast("บันทึกการตั้งค่าค่าคอมฯ แล้ว");
    });

  const handleImport = (file: File) =>
    attempt(async () => {
      const result = await store.importData(await file.text());
      setSettingsOpen(false);
      const note = result.skipped ? ` ข้าม ${result.skipped} รายการที่ข้อมูลไม่ครบ` : "";
      showToast(
        `นำเข้าข้อมูลสำเร็จ (${result.salespeople.length} เซลล์, ${result.deals.length} ดีล)${note}`,
      );
    });

  function handleClear() {
    setSettingsOpen(false);
    setConfirm({
      title: "ล้างรายการขายทั้งหมด",
      message: `รายการขายทั้ง ${deals.length} ดีลจะถูกลบออกจากปฏิทิน ส่วนทีมเซลล์และเรทคอมฯ ยังอยู่ครบ ต้องการดำเนินการต่อหรือไม่?`,
      onConfirm: async () => {
        if (await attempt(store.clearDeals)) showToast("ล้างรายการขายทั้งหมดแล้ว");
      },
    });
  }

  return (
    <>
      <StudioPage
        title="จองแพ็กเกจ"
        badge="SALES & COMMISSION · 2027 (พ.ศ. 2570)"
        description={`ยอดขายรายวัน เป้าหมายการขาย และค่าคอมมิชชันของเซลล์แต่ละคน (ตัดรอบทุกวันที่ ${cutoffDay})`}
        tabs={getTabs("sales")}
        addLabel="บันทึกยอดขาย"
        onAdd={openNewDeal}
        action={{
          icon: <Icon name="team" className="w-4 h-4 text-goldDark" />,
          label: "ทีมเซลล์ & เรทคอมฯ",
          title: "เพิ่มหรือแก้ไขเซลล์ เป้ายอดขาย เรทคอมฯ และโบนัส",
          onClick: () => setPersonId(salespeople[0]?.id ?? "new"),
          compact: true,
        }}
        printTooltip="พิมพ์หรือบันทึกเป็น PDF"
        dataTooltip="ตั้งค่าคอมฯ / สำรองข้อมูล"
        onOpenData={() => setSettingsOpen(true)}
        onPrint={() => setPrintOpen(true)}
        footer={{
          formats: "Export .CSV & .JSON",
          label: "Sales & Commission Calendar 2027 (พ.ศ. 2570)",
        }}
        status={data.status}
        onRetry={store.retry}
      >
        <main className="flex-1 max-w-[1520px] w-full mx-auto px-4 @sm:px-6 py-5 space-y-4">
          <SalesNav view={view} />
          {view === "sales" && (
            <SalesCalendar
              data={data}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onBasisChange={(basis) => handleSettings({ commBasis: basis })}
              onAddDeal={openNewDeal}
              onEditDeal={setDealDraft}
              onOpenPerson={setPersonId}
              {...sellerFilter}
            />
          )}
          {view === "commission" && (
            <CommissionView
              data={data}
              month={month}
              onMonthChange={changeMonth}
              yearly={yearly}
              onYearlyChange={setYearly}
              onOpenPerson={setPersonId}
              onOpenSlip={(id) => {
                setSlipId(id);
                setPrintOpen(true);
              }}
              onPayAll={handlePayAll}
              onEditDeal={setDealDraft}
              onCycleStatus={handleCycleStatus}
              onExportCsv={handleExportCsv}
              {...sellerFilter}
            />
          )}
          {view === "sales-year" && (
            <YearView
              data={data}
              onOpenMonth={(next) => {
                changeMonth(next);
                router.push("/bookings?view=sales");
              }}
              onExportCsv={handleExportCsv}
              {...sellerFilter}
            />
          )}
        </main>
      </StudioPage>

      <DealDialog
        draft={dealDraft}
        data={data}
        onClose={() => setDealDraft(null)}
        onSave={handleSaveDeal}
        onDelete={handleDeleteDeal}
      />
      <SalesTeamDialog
        personId={personId}
        salespeople={salespeople}
        onSelect={setPersonId}
        onClose={() => setPersonId(null)}
        onSave={handleSavePerson}
        onDelete={handleDeletePerson}
      />
      <SettingsDialog
        open={settingsOpen}
        cutoffDay={cutoffDay}
        onClose={() => setSettingsOpen(false)}
        onCutoffDayChange={(day) => handleSettings({ cutoffDay: day })}
        onExport={() => {
          store.exportJson();
          setSettingsOpen(false);
          showToast("ดาวน์โหลดไฟล์สำรอง (.JSON) สำเร็จ");
        }}
        onExportCsv={() => {
          setSettingsOpen(false);
          handleExportCsv();
        }}
        onImport={handleImport}
        onClear={handleClear}
      />
      <PrintDialog
        studio
        open={printOpen}
        onClose={() => {
          setPrintOpen(false);
          setSlipId(null);
        }}
        ready={data.status === "ready"}
        options={[
          ...MONTH_PRINT_OPTIONS,
          { value: YEAR_OPTION, label: "ภาพรวมทั้งปี 2570" },
          ...salespeople.map(({ id, name }) => ({
            value: SLIP + id,
            label: `ใบสรุปคอมฯ ${name} · ${periodLabel}`,
          })),
        ]}
        current={slipId ? SLIP + slipId : wholeYear ? YEAR_OPTION : String(month)}
      >
        {renderSheet}
      </PrintDialog>
      <ConfirmDialog
        request={confirm}
        onClose={() => setConfirm(null)}
        className="studio-palette"
      />
    </>
  );
}
