import { Select as RadixSelect } from "radix-ui";
import { Icon } from "./icons";

export interface SelectOption {
  value: string;
  label: string;
  /** Background class for a colored dot shown before the label. */
  dot?: string;
}

interface SelectProps {
  options: SelectOption[];
  className?: string;
  id?: string;
  /** Form field name; the value is then included in the form's data. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label"?: string;
}

export function Select({
  options,
  className = "",
  id,
  name,
  value,
  defaultValue,
  onValueChange,
  "aria-label": ariaLabel,
}: SelectProps) {
  return (
    <RadixSelect.Root
      name={name}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
    >
      <RadixSelect.Trigger
        id={id}
        aria-label={ariaLabel}
        className={`group flex items-center justify-between gap-2 rounded-xl border border-sand bg-white text-left text-espresso transition-colors hover:border-champagne focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/40 data-[state=open]:border-champagne data-[state=open]:ring-2 data-[state=open]:ring-champagne/40 ${className}`.trimEnd()}
      >
        <span className="truncate">
          <RadixSelect.Value />
        </span>
        <RadixSelect.Icon asChild>
          <span className="shrink-0 text-taupe transition-transform group-data-[state=open]:rotate-180">
            <Icon name="down" strokeWidth={2} />
          </span>
        </RadixSelect.Icon>
      </RadixSelect.Trigger>

      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="z-[80] w-[var(--radix-select-trigger-width)] max-h-[min(320px,var(--radix-select-content-available-height))] overflow-hidden rounded-xl border border-sand bg-white shadow-xl animate-[slideUpFade_0.15s_ease] no-print"
        >
          <RadixSelect.Viewport className="p-1.5">
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className="flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-2 text-xs sm:text-sm text-espresso outline-none data-[highlighted]:bg-cream data-[state=checked]:font-medium data-[state=checked]:text-goldDark"
              >
                {option.dot && <span className={`h-2 w-2 shrink-0 rounded-full ${option.dot}`} />}
                <span className="flex-1">
                  <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                </span>
                <RadixSelect.ItemIndicator className="shrink-0 text-champagne">
                  <Icon name="check" strokeWidth={2.2} />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
