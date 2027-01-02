import { useState, useSyncExternalStore } from "react";
import { Popover } from "radix-ui";
import type { Deal } from "@/data/sales";
import { formatShortDate } from "@/lib/bookings";
import * as salesStore from "@/lib/sales-store";
import { Icon } from "@/components/ui/icons";

interface CouplePickerProps {
  /** `seller` is the salesperson's name, left out when that person was deleted. */
  onPick: (deal: Deal, seller?: string) => void;
}

/** Picks a customer from the sales records instead of typing the details again. */
export function CouplePicker({ onPick }: CouplePickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root modal open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="mb-1 text-[11px] font-medium text-goldDark hover:underline">
        เลือกจากบันทึกยอดขาย
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={4}
          collisionPadding={12}
          aria-label="เลือกลูกค้าจากบันทึกยอดขาย"
          className="studio-palette z-[60] w-[min(24rem,calc(100vw-24px))] max-h-[min(22rem,var(--radix-popover-content-available-height))] flex flex-col overflow-hidden rounded-2xl border border-sand bg-white text-espresso shadow-2xl focus:outline-none"
        >
          <CoupleList
            onPick={(deal, seller) => {
              onPick(deal, seller);
              setOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Loads the sales records once the list is opened. */
function CoupleList({ onPick }: CouplePickerProps) {
  const { deals, salespeople, status } = useSyncExternalStore(
    salesStore.subscribe,
    salesStore.getSnapshot,
    salesStore.getServerSnapshot,
  );
  const [search, setSearch] = useState("");

  // Newest first, and one line for a couple with several deals.
  const couples = new Map<string, (typeof deals)[number]>();
  for (const deal of deals.toSorted((a, b) => b.date.localeCompare(a.date))) {
    if (!couples.has(deal.couple)) couples.set(deal.couple, deal);
  }
  const query = search.trim().toLowerCase();
  const found = [...couples.values()].filter((deal) =>
    `${deal.couple} ${deal.code} ${deal.pkg}`.toLowerCase().includes(query),
  );

  let message = "";
  if (status === "loading") message = "กำลังโหลด...";
  else if (status === "error") message = "โหลดบันทึกยอดขายไม่สำเร็จ";
  else if (deals.length === 0) message = "ยังไม่มีบันทึกยอดขาย";
  else if (found.length === 0) message = "ไม่พบลูกค้าที่ค้นหา";

  return (
    <>
      <div className="relative p-2.5 border-b border-cream shrink-0">
        <Icon
          name="search"
          className="w-4 h-4 text-taupe absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหาชื่อ / รหัสดีล / แพ็กเกจ"
          aria-label="ค้นหาลูกค้าจากบันทึกยอดขาย"
          className="w-full h-10 pl-8 pr-3 rounded-xl border border-sand bg-ivory/60 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40"
        />
      </div>
      {message ? (
        <div role="status" className="px-4 py-6 text-center text-xs text-taupe">
          {message}
          {status === "error" && (
            <button
              type="button"
              onClick={salesStore.retry}
              className="ml-2 font-medium text-goldDark underline"
            >
              ลองใหม่
            </button>
          )}
        </div>
      ) : (
        <ul className="overflow-y-auto p-1.5">
          {found.map((deal) => (
            <li key={deal.id}>
              <button
                type="button"
                onClick={() =>
                  onPick(
                    deal,
                    salespeople.find((person) => person.id === deal.spId)?.name,
                  )
                }
                className="w-full text-left px-3 py-2 rounded-xl hover:bg-ivory focus-visible:bg-ivory transition-colors"
              >
                <span className="block text-sm font-medium truncate">{deal.couple}</span>
                <span className="block text-[11px] text-taupe truncate">
                  {[formatShortDate(deal.date), deal.pkg, deal.code].filter(Boolean).join(" · ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
