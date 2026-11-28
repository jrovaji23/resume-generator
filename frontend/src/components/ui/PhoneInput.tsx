import { IMaskInput } from "react-imask";

interface Props {
  label: string;
  errorMessage?: string;
  value: string;
  required?: boolean;
  onChange: (value: string) => void;
}

const EMPTY_DIGITS = "375";

export function PhoneInput({
  label,
  errorMessage,
  value,
  required = false,
  onChange,
}: Props) {
  return (
    <div className="flex flex-col gap-2">
      <p className="font-medium">
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </p>
      <IMaskInput
        className={`phone-input p-inputtext p-component w-full ${errorMessage ? "p-invalid" : ""}`}
        mask="+{375} (00) 000-00-00"
        lazy={false}
        placeholderChar="_"
        overwrite
        inputMode="tel"
        value={value}
        onAccept={(next) => {
          const masked = String(next);
          const digits = masked.replace(/\D/g, "");
          onChange(digits === EMPTY_DIGITS ? "" : masked);
        }}
      />
      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}
    </div>
  );
}
