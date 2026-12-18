import type { ReactNode } from "react";

export function PhotoCard({ children, name, active, clone, inRoom, centre, flip, className }: {
  children: ReactNode;
  name: string;
  active: boolean;
  clone: boolean;
  inRoom: boolean;
  centre: () => void;
  flip?: () => void;
  className: string;
}) {
  if (active && !flip) return <>{children}</>;
  const action = inRoom ? "studio photo" : "room photo";
  const label = active ? `Show ${action} for ${name}` : `Centre ${name}`;
  return (
    <button type="button" tabIndex={active ? 0 : -1}
      aria-label={clone ? undefined : label} title={active ? label : undefined}
      onClick={active ? flip : centre}
      className={`${className} focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2f4170]`}>
      {children}
    </button>
  );
}
