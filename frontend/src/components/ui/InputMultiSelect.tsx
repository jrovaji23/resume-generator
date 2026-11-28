import { MultiSelect } from "primereact/multiselect";
import type { SelectOption } from "@/types/app.ts";

interface Props {
  label: string;
  placeholder?: string;
  errorMessage?: string;
  options: SelectOption[];
  value: number[];
  onChange: (value: (string | number)[] | null) => void;
  loading?: boolean;
  disabled?: boolean;
  required?: boolean;
}

export function InputMultiSelect({
  label,
  placeholder,
  errorMessage = "",
  options,
  value,
  onChange,
  loading = false,
  disabled = false,
  required = false,
}: Props) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <p className="font-medium">
          {label}
          {required && <span className="ml-1 text-red-600">*</span>}
        </p>
      )}
      <MultiSelect
        value={value}
        options={options}
        optionLabel="label"
        optionValue="value"
        placeholder={placeholder}
        invalid={errorMessage.length > 0}
        loading={loading}
        disabled={disabled || loading}
        className="w-full"
        onChange={(event) => onChange(event.value ?? null)}
      />
      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}
    </div>
  );
}
