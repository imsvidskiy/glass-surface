import "./control.css";
import "./segmented-control.css";
import { type ReactNode, useId } from "react";

type SegmentedControlProps<Name extends string, Value extends string> = {
  label: string;
  name: Name;
  onChange: (value: Value, name: Name) => void;
  options: readonly Value[];
  value: Value;
};

export function SegmentedControl<Name extends string, Value extends string>({
  label,
  name,
  onChange,
  options,
  value,
}: SegmentedControlProps<Name, Value>): ReactNode {
  const labelId = useId();

  return (
    <div aria-labelledby={labelId} className="control segmented-control" role="radiogroup">
      <span className="control__label" id={labelId}>
        {label}
      </span>

      <span className="segmented-control__options">
        {options.map((option) => (
          <label className="segmented-control__option" key={option}>
            <input
              checked={option === value}
              className="segmented-control__input"
              name={name}
              onChange={() => onChange(option, name)}
              type="radio"
              value={option}
            />

            {option}
          </label>
        ))}
      </span>
    </div>
  );
}
