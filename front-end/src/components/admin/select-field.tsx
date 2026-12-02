import { FieldLabel } from "@/admin/tailadmin/components/ui/field";
import { Children, isValidElement, useId, type ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/admin/tailadmin/components/ui/select";

type Selection = { value: string; name?: string };
type Change = { target: Selection; currentTarget: Selection };
type Option = {
  value?: string | number;
  disabled?: boolean;
  children?: ReactNode;
};

/** Preserve business form handlers while composing the template SelectInput. */
export default function SelectField({
  children,
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  name,
  id,
  "aria-label": ariaLabel,
}: {
  children?: ReactNode;
  label?: string;
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (event: Change) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  "aria-label"?: string;
}) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const items = Children.toArray(children)
    .filter(isValidElement<Option>)
    .map((option) => ({
      value: String(option.props.value ?? option.props.children ?? ""),
      label: option.props.children,
      disabled: option.props.disabled,
    }));
  const control = (
    <Select
      items={items}
      value={value === undefined ? undefined : String(value)}
      defaultValue={
        defaultValue === undefined ? undefined : String(defaultValue)
      }
      disabled={disabled}
      required={required}
      name={name}
      onValueChange={(next) => {
        const target = { value: next ?? "", name };
        onChange?.({ target, currentTarget: target });
      }}
    >
      <SelectTrigger id={selectId} aria-label={ariaLabel ?? label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  return label ? (
    <div className="admin-filter-field">
      <FieldLabel htmlFor={selectId}>{label}</FieldLabel>
      {control}
    </div>
  ) : (
    control
  );
}
