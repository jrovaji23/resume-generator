import type { SelectOption } from "@/types/app.ts";
import { InputGroup } from "@/components/ui/InputGroup.tsx";
import { InputSelect } from "@/components/ui/InputSelect.tsx";

export const OTHER_POSITION = "other";

interface Props {
  label: string;
  placeholder?: string;
  options: SelectOption[];
  loading?: boolean;
  loadError?: string;
  required?: boolean;
  positionId: number | null;
  other: boolean;
  customText: string;
  errorMessage?: string;
  customError?: string;
  onChange: (next: {
    positionId: number | null;
    other: boolean;
    customText: string;
    label: string;
  }) => void;
}

export function PositionChoice({
  label,
  placeholder = "Выберите должность",
  options,
  loading = false,
  loadError = "",
  required = false,
  positionId,
  other,
  customText,
  errorMessage,
  customError,
  onChange,
}: Props) {
  const selectOptions: SelectOption[] = [
    ...options,
    { label: "Другое", value: OTHER_POSITION },
  ];

  return (
    <div className="flex flex-col gap-4">
      <InputSelect
        label={label}
        placeholder={placeholder}
        options={selectOptions}
        value={other ? OTHER_POSITION : positionId}
        loading={loading}
        required={required}
        errorMessage={errorMessage || loadError}
        onChange={(value) => {
          if (value === OTHER_POSITION) {
            onChange({
              positionId: null,
              other: true,
              customText,
              label: customText,
            });
            return;
          }

          if (typeof value === "number") {
            const selected = options.find((option) => option.value === value);
            onChange({
              positionId: value,
              other: false,
              customText: "",
              label: String(selected?.label ?? ""),
            });
          }
        }}
      />
      {other && (
        <InputGroup
          label="Своя должность"
          placeholder="Введите название"
          value={customText}
          errorMessage={customError}
          required
          onChange={(text) =>
            onChange({
              positionId: null,
              other: true,
              customText: text,
              label: text,
            })
          }
        />
      )}
    </div>
  );
}
