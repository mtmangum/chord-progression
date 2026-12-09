interface SegmentedOption<T> {
  value: T;
  label: string;
  /** Compact text shown in the button; `label` stays as its tooltip. */
  short?: string;
}

interface SegmentedProps<T extends string | number> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** A row of mutually exclusive toggle buttons, styled like the mode switch. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div className="mode-switch segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.label}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.short ?? option.label}
        </button>
      ))}
    </div>
  );
}
