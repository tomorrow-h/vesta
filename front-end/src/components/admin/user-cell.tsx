import type { ReactNode } from "react";
import { getInitials } from "@/admin/tailadmin/utils";

/** Avatar with initials + primary/secondary text, used in content tables. */
export default function UserCell({
  name,
  secondary,
  image,
}: {
  name: string;
  secondary?: ReactNode;
  image?: string | null;
}) {
  return (
    <div className="user-cell">
      {image ? (
        <img className="user-cell__thumb" src={image} alt="" loading="lazy" />
      ) : (
        <span className="user-cell__avatar" aria-hidden>
          {getInitials(name)}
        </span>
      )}
      <div className="user-cell__text">
        <strong title={name}>{name}</strong>
        {secondary && <span>{secondary}</span>}
      </div>
    </div>
  );
}
