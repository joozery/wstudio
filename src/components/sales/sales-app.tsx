import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { Deal, Salesperson } from "@/data/sales";
import { formatBaht } from "@/lib/bookings";
import * as bookingsStore from "@/lib/bookings-store";
import { parseDate, toDateStr } from "@/lib/dates";
import { nextDealCode } from "@/lib/sales";
import * as store from "@/lib/sales-store";
import { getTabs, type SalesView } from "@/components/bookings/tabs";
import { MONTH_PRINT_OPTIONS } from "@/components/print/parts";
import { PrintDialog } from "@/components/print/print-dialog";
import { StudioPage } from "@/components/studio/page";
import { ConfirmDialog, type ConfirmRequest } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";
import { useAttempt } from "@/components/ui/use-attempt";
import { DealDialog } from "./deal-dialog";
import { SalesSheet } from "./print-sheet";
import { SalesCalendar } from "./sales-calendar";
import { SalesTeamDialog } from "./sales-team-dialog";
import { SettingsDialog } from "./settings-dialog";
import { YearSheet } from "./year-sheet";
import { YearView } from "./year-view";

const YEAR_OPTION = "year";

export function SalesApp({ view }: { view: SalesView }) {
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const { salespeople, deals } = data;
  const { packages } = useSyncExternalStore(
    bookingsStore.subscribe,
    bookingsStore.getSnapshot,
    bookingsStore.getServerSnapshot,
  );
  const router = useRouter();
  const showToast = useToast();
  const attempt = useAttempt();
  const [selectedDate, setSelectedDate] = useState(toDateStr(0, 16));
  const [dealDraft, setDealDraft] = useState<store.Draft<Deal> | null>(null);
  /** Person shown in the team dialog; "new" for an empty form. */
  const [personId, setPersonId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [printOpen, setPrintOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  const { month } = parseDate(selectedDate);
  const sellerFilter = { hidden, onHiddenChange: setHidden };

  function changeMonth(next: number) {
    if (next !== month) setSelectedDate(toDateStr(next, 1));
  }

  function openNewDeal() {
    const [person] = salespeople;
    const defaultPackage = packages[1] ?? packages[0];
    if (!person || !defaultPackage) return showToast("ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่");
    setDealDraft({
      code: nextDealCode(deals),
      date: selectedDate,
      spId: person.id,
      couple: "",
      phone: "",
      lineId: "",
      pkg: defaultPackage.name,
      packageType: defaultPackage.id,
      channel: "LINE OA",
      dealValue: defaultPackage.defaultPrice,
      paidAmount: 0,
      rate: person.baseRate,
      payoutStatus: "รอตัดรอบ",
      note: "",
    });
  }

  function openDeal(deal: Deal) {
    if (packages.length === 0) return showToast("ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่");
    setDealDraft(deal);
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
      message: `ต้องการลบรายการขายของ "${couple}" ออกจากปฏิทินใช่หรือไม่?`,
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
          ? `อัปเดตข้อมูลของ "${saved.name}" แล้ว`
          : `เพิ่มเซลล์ใหม่ "${saved.name}" แล้ว`,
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

  function handleExportCsv() {
    if (data.status !== "ready") return showToast("ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่");
    store.exportCsv();
    showToast("ส่งออกไฟล์ Excel (.CSV) สำเร็จแล้ว");
  }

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
      message: `รายการขายทั้ง ${deals.length} ดีลจะถูกลบออกจากปฏิทิน ส่วนทีมเซลล์ยังอยู่ครบ ต้องการดำเนินการต่อหรือไม่?`,
      onConfirm: async () => {
        if (await attempt(store.clearDeals)) showToast("ล้างรายการขายทั้งหมดแล้ว");
      },
    });
  }

  return (
    <>
      <StudioPage
        title="จองแพ็กเกจ"
        badge="SALES · 2027 (พ.ศ. 2570)"
        description="ยอดขายรายวัน ยอดรับเงินจริง และเป้าหมายการขายของเซลล์แต่ละคน"
        tabs={getTabs(view)}
        addLabel="บันทึกยอดขาย"
        onAdd={openNewDeal}
        action={{
          icon: <Icon name="team" className="w-4 h-4 text-goldDark" />,
          label: "ทีมเซลล์ & เป้ายอดขาย",
          title: "เพิ่มหรือแก้ไขเซลล์และเป้ายอดขาย",
          onClick: () => setPersonId(salespeople[0]?.id ?? "new"),
          compact: true,
        }}
        printTooltip="พิมพ์หรือบันทึกเป็น PDF"
        dataTooltip="สำรอง / นำเข้าข้อมูลยอดขาย"
        onOpenData={() => setSettingsOpen(true)}
        onPrint={() => setPrintOpen(true)}
        footer={{
          formats: "Export .CSV & .JSON",
          label: "Sales Calendar 2027 (พ.ศ. 2570)",
        }}
        status={data.status}
        onRetry={store.retry}
      >
        <main className="flex-1 max-w-[1520px] w-full mx-auto px-4 @sm:px-6 py-5">
          {view === "sales" && (
            <SalesCalendar
              data={data}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onAddDeal={openNewDeal}
              onEditDeal={openDeal}
              onOpenPerson={setPersonId}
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
        packages={packages}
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
        onClose={() => setSettingsOpen(false)}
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
        onClose={() => setPrintOpen(false)}
        ready={data.status === "ready"}
        options={[
          ...MONTH_PRINT_OPTIONS,
          { value: YEAR_OPTION, label: "ภาพรวมทั้งปี 2570" },
        ]}
        current={view === "sales-year" ? YEAR_OPTION : String(month)}
      >
        {(option) =>
          option === YEAR_OPTION ? (
            <YearSheet data={data} />
          ) : (
            <SalesSheet data={data} month={Number(option)} />
          )
        }
      </PrintDialog>
      <ConfirmDialog
        request={confirm}
        onClose={() => setConfirm(null)}
        className="studio-palette"
      />
    </>
  );
}
