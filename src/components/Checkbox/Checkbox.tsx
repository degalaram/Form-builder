import { Indicator, Root } from "@radix-ui/react-checkbox";
import { CheckIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { ComponentPropsWithoutRef } from "react";

export interface CheckboxProps
  extends Omit<ComponentPropsWithoutRef<typeof Root>, "defaultChecked"> {
  /** Whether the checkbox is checked by default */
  defaultChecked?: boolean; // ✅ fixed typo from defaulChecked
  /** Label text shown next to the checkbox */
  label?: string;
  /** Extra classes for styling */
  className?: string;
}

function Checkbox({
  defaultChecked,
  label,
  id,
  name,
  disabled,
  className,
  ...rest
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={twMerge("inline-flex items-center cursor-pointer", className)}
    >
      <Root
        id={id}
        name={name}
        defaultChecked={defaultChecked}
        disabled={disabled}
        {...rest} // ✅ allows onChange, value, etc.
        className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-color-border bg-white p-1 outline-none
                   hover:border-color-primary hover:bg-color-background
                   focus-visible:border-color-primary
                   disabled:cursor-not-allowed disabled:border-color-border disabled:bg-color-background"
      >
        <Indicator asChild>
          <CheckIcon size={16} className="text-color-primary" />
        </Indicator>
      </Root>
      {label && <span className="ml-2 select-none">{label}</span>}
    </label>
  );
}

export default Checkbox;
