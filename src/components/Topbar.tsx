"use client";
import Link from "next/link";
import { Search, Bell } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

export default function Topbar() {
  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear().toString(),
  );
  const [selectedMonth, setSelectedMonth] = useState("All months");
  const [monthOptions] = useState<string[]>(["All months"]);
  const [yearOptions] = useState<string[]>([
    new Date().getFullYear().toString(),
  ]);

  const pathname = usePathname();

  // Helper to resolve page title from path segments dynamically
  const getPageTitle = (path: string) => {
    if (!path || path === "/") return "Dashboard";
    const segments = path.split("/").filter(Boolean);
    if (segments.length === 0) return "Dashboard";
    const lastSegment = segments[segments.length - 1];
    
    // Map specific paths to user-friendly titles
    if (lastSegment === "remainder") return "Reminders";
    
    return lastSegment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const pageTitle = getPageTitle(pathname);

  return (
    <div className="flex flex-col min-[769px]:flex-row min-[769px]:items-center justify-between p-4 min-[901px]:px-6 min-[901px]:py-0 min-[901px]:h-18 bg-white border-b border-[#e5e7eb] z-10 shrink-0 select-none shadow-sm shadow-black/5 gap-3">
      
      {/* Title Group - padded on mobile to stay clear of the float toggle button */}
      <div className="flex items-center justify-between shrink-0 max-[768px]:pl-15">
        <h1 className="text-lg font-bold text-gray-800 tracking-wide select-none leading-none">
          {pageTitle}
        </h1>
      </div>

      {/* Dynamic growing search section */}
      <div className="flex-grow flex justify-start w-full min-[901px]:max-w-xl min-[901px]:px-4 my-1 min-[901px]:my-0">
        <div className="flex items-center gap-2.5 w-full text-gray-400 bg-[#f9f8fc] border border-[#e5e4e7] rounded-lg px-3.5 h-10 transition-colors focus-within:border-gray-300">
          <Search size={18} className="shrink-0" />
          <input
            type="text"
            placeholder="Search dashboard..."
            className="border-none bg-transparent outline-none flex-grow text-sm text-[#111] placeholder-gray-400"
          />
        </div>
      </div>

      {/* Filters Group: Stacks in column on mobile, rows on tablet, flows inline on desktop */}
      <div className="flex flex-col min-[769px]:flex-row items-stretch min-[769px]:items-center gap-2.5 w-full min-[901px]:w-auto justify-between min-[901px]:justify-end">
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="h-10 px-3.5 rounded-lg border border-[#e5e7eb] bg-white text-gray-700 font-semibold cursor-pointer outline-none text-sm w-full min-[769px]:w-auto transition-colors hover:border-gray-300"
        >
          {monthOptions.map((month) => (
            <option key={month} value={month}>
              {month}
            </option>
          ))}
        </select>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="h-10 px-3.5 rounded-lg border border-[#e5e7eb] bg-white text-gray-700 font-semibold cursor-pointer outline-none text-sm w-full min-[769px]:w-auto transition-colors hover:border-gray-300"
        >
          {yearOptions.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        <div className="flex items-center shrink-0">
          <Link
            href="/remainder"
            className="text-gray-500 w-10 h-10 flex items-center justify-center rounded-lg border border-[#e5e7eb] bg-white hover:bg-gray-50 transition-colors w-full min-[769px]:w-10"
          >
            <Bell size={20} className="text-gray-600" />
          </Link>
        </div>
      </div>

    </div>
  );
}
