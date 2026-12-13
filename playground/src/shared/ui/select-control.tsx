import "./control.css";
import "./select-control.css";
import type { ReactNode } from "react";
import { type OptionControlProps, useOptionChange } from "@/shared/lib/use-option-change";

export function SelectControl<Name extends string, Value extends string>({
  label,
  name,
  onChange,
  options,
  value,
}: OptionControlProps<Name, Value>): ReactNode {
  const handleChange = useOptionChange({
    name,
    onChange,
    options,
  });

  return (
    <label className="control select-control">
      <span className="control__label">{label}</span>

      <select className="select-control__select" name={name} onChange={handleChange} value={value}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
