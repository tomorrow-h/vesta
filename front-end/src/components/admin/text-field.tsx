import type { ChangeEvent, ReactNode } from "react";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/admin/tailadmin/components/ui/field";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { Textarea } from "@/admin/tailadmin/components/ui/textarea";

interface TextFieldProps {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  name?: string;
  type?: string;
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
}

/** Label + TailAdmin input/textarea + hint, error and character counter. */
export default function TextField({
  id,
  label,
  value,
  onChange,
  name,
  type = "text",
  multiline = false,
  rows = 4,
  maxLength,
  required,
  disabled,
  placeholder,
  hint,
  error,
  className = "",
}: TextFieldProps) {
  const describedBy = hint || error ? `${id}-hint` : undefined;
  const common = {
    id,
    name: name ?? id,
    value: value ?? "",
    maxLength,
    required,
    disabled,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  };
  return (
    <Field className={`admin-text-field ${className}`} controlId={id}>
      <div className="admin-text-field__label">
        <FieldLabel htmlFor={id}>
          {label}
          {required && <span className="admin-required">*</span>}
        </FieldLabel>
        {maxLength && (
          <span className="admin-text-field__count">
            {(value ?? "").length}/{maxLength}
          </span>
        )}
      </div>
      {multiline ? (
        <Textarea rows={rows} onChange={onChange} {...common} />
      ) : (
        <Input type={type} onChange={onChange} {...common} />
      )}
      {(error || hint) && (
        <FieldDescription
          id={describedBy}
          className={error ? "admin-text-field__error" : undefined}
        >
          {error || hint}
        </FieldDescription>
      )}
    </Field>
  );
}
