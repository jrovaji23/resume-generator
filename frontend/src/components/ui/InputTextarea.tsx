import { InputTextarea as UiInputTextarea } from "primereact/inputtextarea";
interface Props {
  label: string;
  placeholder: string;
  errorMessage?: string;
  required?: boolean;
  value: string;
  autoResize: boolean;
  rows?: number;
  onChange: (v: string) => void;
}

export function InputTextarea(props: Props) {
  return (
    <div className="flex flex-col gap-2">
      {props.label && (
        <p className="font-medium">
          {props.label}
          {props.required && <span className="ml-1 text-red-600">*</span>}
        </p>
      )}
      <UiInputTextarea
        autoResize={props.autoResize}
        rows={props.rows ?? 4}
        placeholder={props.placeholder}
        value={props.value}
        invalid={!!props.errorMessage}
        onChange={(event) => props.onChange(event.target.value)}
      />
      {props.errorMessage && (
        <p className="text-sm text-red-600">{props.errorMessage}</p>
      )}
    </div>
  );
}
