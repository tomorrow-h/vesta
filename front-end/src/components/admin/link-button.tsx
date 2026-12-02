import type { ComponentProps } from "react";
import { Link } from "react-router";
import { Button } from "@/admin/tailadmin/components/ui/button";

type LinkButtonProps = Omit<ComponentProps<typeof Button>, "render"> & {
  to: string;
  target?: string;
};

/** TailAdmin Button rendered as a router link. */
export default function LinkButton({ to, target, ...props }: LinkButtonProps) {
  return (
    <Button
      nativeButton={false}
      render={
        <Link
          to={to}
          target={target}
          rel={target === "_blank" ? "noreferrer" : undefined}
        />
      }
      {...props}
    />
  );
}
