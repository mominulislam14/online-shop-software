"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function RouteChrome({ header, children, footer, widget }: { header: ReactNode; children: ReactNode; footer: ReactNode; widget: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/owner")) return <>{children}</>;
  return <>{header}{children}{footer}{widget}</>;
}
