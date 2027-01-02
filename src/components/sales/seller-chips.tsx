import { PACKAGE_THEMES } from "@/data/bookings";
import type { Salesperson } from "@/data/sales";
import { FilterChips } from "@/components/studio/toolbar";
import { useToast } from "@/components/ui/toast";

export interface SellerFilter {
  /** Ids of the people left out, so that someone added later shows up by themselves. */
  hidden: ReadonlySet<string>;
  onHiddenChange: (hidden: ReadonlySet<string>) => void;
}

interface SellerChipsProps extends SellerFilter {
  salespeople: Salesperson[];
}

export function SellerChips({ salespeople, hidden, onHiddenChange }: SellerChipsProps) {
  const showToast = useToast();
  const ids = salespeople.map((person) => person.id);
  return (
    <FilterChips
      allLabel={`เซลล์ทุกคน (${salespeople.length})`}
      options={salespeople.map(({ id, name, baseRate, theme }) => ({
        key: id,
        label: `${name} (${baseRate}%)`,
        dot: PACKAGE_THEMES[theme].dot,
        activeClass: PACKAGE_THEMES[theme].badge,
      }))}
      active={new Set(ids.filter((id) => !hidden.has(id)))}
      onChange={(shown) => onHiddenChange(new Set(ids.filter((id) => !shown.has(id))))}
      onEmpty={() => showToast("ต้องเลือกแสดงเซลล์อย่างน้อย 1 คน")}
    />
  );
}
