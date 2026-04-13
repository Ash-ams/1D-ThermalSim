"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "[ CPU_FIN.EXE ]" },
  { href: "/f1-brake", label: "[ F1_BRAKES.EXE ]" },
  { href: "/ev-battery", label: "[ EV_PAD.EXE ]" },
];

export default function RetroNav() {
  const pathname = usePathname();

  return (
    <nav className="w-full border-b border-black bg-[#f5f5f0] px-4 py-2">
      <div className="mx-auto flex max-w-6xl flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`border border-black px-3 py-1 text-xs sm:text-sm tracking-wide ${
                isActive ? "bg-black text-white" : "bg-white text-black hover:bg-black hover:text-white"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
