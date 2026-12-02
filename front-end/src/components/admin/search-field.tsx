import { useId, type ComponentProps } from "react";
import { FieldLabel } from "@/admin/tailadmin/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/admin/tailadmin/components/ui/input-group";
import { SearchIcon } from "@/admin/tailadmin/icons";

export default function SearchField({
  label,
  id,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <div className="admin-filter-field admin-search-field">
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput id={inputId} {...props} />
      </InputGroup>
    </div>
  );
}
