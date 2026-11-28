import { InputText } from "primereact/inputtext";

interface Props {
  label: string;
  placeholder: string;
  errorMessage?: string;
  value: string;
  required?: boolean;
  type?: "text" | "email" | "tel" | "password";
  onChange: (v: string) => void;
}

export function InputGroup(props: Props) {
  return (
    <div className="flex flex-col gap-2">
      {props.label && (
        <p className="font-medium">
          {props.label}
          {props.required && <span className="ml-1 text-red-600">*</span>}
        </p>
      )}
      <InputText
        type={props.type ?? "text"}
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
