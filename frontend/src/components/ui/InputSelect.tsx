import { Dropdown } from "primereact/dropdown";
import type { SelectOption } from "@/types/app.ts";

interface Props {
  label: string;
  placeholder?: string;
  errorMessage?: string;
  options: SelectOption[];
  value: string | number | null;
  onChange: (value: string | number | null) => void;
  loading?: boolean;
  editable?: boolean;
  disabled?: boolean;
  required?: boolean;
}

export function InputSelect({
  label,
  placeholder,
  errorMessage = "",
  options,
  value,
  onChange,
  loading = false,
  disabled = false,
  editable = false,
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
      <Dropdown
        value={value}
        options={options}
        optionLabel="label"
        optionValue="value"
        placeholder={placeholder}
        invalid={errorMessage.length > 0}
        loading={loading}
        disabled={disabled || loading}
        className="w-full"
        editable={editable}
        onChange={(event) => onChange(event.value ?? null)}
      />
      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}
    </div>
  );
}
