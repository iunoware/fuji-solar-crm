/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  Home,
  Grid,
  User,
  Users,
  MessageSquare,
  GitBranch,
  FileText,
  LayoutTemplate,
  BookOpen,
  CreditCard,
  FolderKanban,
  CheckSquare,
  Files,
  Folders,
  // Package,
  Boxes,
  ReceiptText,
  BellDot,
  // UserCog,
  Settings,
  Menu,
  X,
  ChevronLeft,
  Target,
  UserCheck,
  LogOut,
} from "lucide-react";
import axios from "axios";
import { useNotifications } from "@/context/NotificationContext";

type SubItem = {
  link: string;
  title: string;
};

type NavItem = {
  link: string;
  title: string;
  icon: ReactNode;
  subItems?: SubItem[];
};

type NavSection = {
  title: string;
  items: NavItem[];
};

type CurrentUser = {
  id: string;
  name: string;
  profileImage: string | null;
  email: string;
  role:
    | "SUPER_ADMIN"
    | "MANAGER"
    | "CITY_ADMIN"
    | "SITE_ENGINEER"
    | "SITE_ASSESSOR";
  cityId: string | null;
  city: {
    id: string;
    name: string;
  } | null;
};

const roleLabels: Record<CurrentUser["role"], string> = {
  SUPER_ADMIN: "Super Admin",
  MANAGER: "Manager",
  CITY_ADMIN: "City Admin",
  SITE_ENGINEER: "Site Engineer",
  SITE_ASSESSOR: "Site Assessor",
};

export default function Sidebar() {
  const { counts } = useNotifications();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const superAdminSections: NavSection[] = [
    {
      title: "MAIN",
      items: [
        {
          link: "/",
          title: "Home",
          icon: <Home size={18} className="shrink-0" />,
        },
        {
          link: "/dashboard", // use "/dashboard" if your dashboard route is /dashboard
          title: "Dashboard",
          icon: <Grid size={18} className="shrink-0" />,
        },
        {
          link: "/customers",
          title: "Customers",
          icon: <User size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "CRM & SALES",
      items: [
        {
          link: "/leads",
          title: "Leads",
          icon: <Users size={18} className="shrink-0" />,
        },
        {
          link: "/marketing",
          title: "Marketing",
          icon: <Target size={18} className="shrink-0" />,
        },
        {
          link: "/conversations",
          title: "Conversations",
          icon: <MessageSquare size={18} className="shrink-0" />,
        },
        {
          link: "/pipeline",
          title: "Pipeline",
          icon: <GitBranch size={18} className="shrink-0" />,
        },
        {
          link: "/quotations",
          title: "Quotations",
          icon: <FileText size={18} className="shrink-0" />,
        },
        // {
        //   link: "/quotations/approval",
        //   title: "Approval Queue",
        //   icon: <UserCheck size={18} className="shrink-0" />,
        // },
        {
          link: "/quotations/templates",
          title: "Quotation Templates",
          icon: <LayoutTemplate size={18} className="shrink-0" />,
        },
        // {
        //   link: "/quotations/placeholders",
        //   title: "Placeholder Library",
        //   icon: <BookOpen size={18} className="shrink-0" />,
        // },
        {
          link: "/payments",
          title: "Payments",
          icon: <CreditCard size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        {
          link: "/projects",
          title: "Projects",
          icon: <FolderKanban size={18} className="shrink-0" />,
        },
        {
          link: "/tasks",
          title: "Tasks",
          icon: <CheckSquare size={18} className="shrink-0" />,
        },
        {
          link: "/documents",
          title: "Documents",
          icon: <Files size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "ERP & INVENTORY",
      items: [
        // {
        //   link: "/materials",
        //   title: "Materials",
        //   icon: <Package size={18} className="shrink-0" />,
        // },
        {
          link: "/inventory",
          title: "Inventory",
          icon: <Boxes size={18} className="shrink-0" />,
        },
        {
          link: "/invoices",
          title: "Invoices",
          icon: <ReceiptText size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "ANALYTICS",
      items: [
        {
          link: "/reminders",
          title: "Reminders",
          icon: <BellDot size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        {
          link: "/settings",
          title: "Settings",
          icon: <Settings size={18} className="shrink-0" />,
        },
      ],
    },
  ];

  const managerSections: NavSection[] = [
    {
      title: "MAIN",
      items: [
        {
          link: "/",
          title: "Home",
          icon: <Home size={18} className="shrink-0" />,
        },
        {
          link: "/dashboard", // use "/dashboard" if your dashboard route is /dashboard
          title: "Dashboard",
          icon: <Grid size={18} className="shrink-0" />,
        },
        {
          link: "/customers",
          title: "Customers",
          icon: <User size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "CRM & SALES",
      items: [
        {
          link: "/leads",
          title: "Leads",
          icon: <Users size={18} className="shrink-0" />,
        },
        {
          link: "/marketing",
          title: "Marketing",
          icon: <Target size={18} className="shrink-0" />,
        },
        {
          link: "/conversations",
          title: "Conversations",
          icon: <MessageSquare size={18} className="shrink-0" />,
        },
        {
          link: "/pipeline",
          title: "Pipeline",
          icon: <GitBranch size={18} className="shrink-0" />,
        },
        {
          link: "/quotations",
          title: "Quotations",
          icon: <FileText size={18} className="shrink-0" />,
        },
        // {
        //   link: "/quotations/approval",
        //   title: "Approval Queue",
        //   icon: <UserCheck size={18} className="shrink-0" />,
        // },
        {
          link: "/quotations/templates",
          title: "Quotation Templates",
          icon: <LayoutTemplate size={18} className="shrink-0" />,
        },
        // {
        //   link: "/quotations/placeholders",
        //   title: "Placeholder Library",
        //   icon: <BookOpen size={18} className="shrink-0" />,
        // },
        {
          link: "/payments",
          title: "Payments",
          icon: <CreditCard size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        {
          link: "/projects",
          title: "Projects",
          icon: <FolderKanban size={18} className="shrink-0" />,
        },
        {
          link: "/my-projects",
          title: "My Projects",
          icon: <Folders size={18} className="shrink-0" />,
        },
        {
          link: "/tasks",
          title: "Tasks",
          icon: <CheckSquare size={18} className="shrink-0" />,
        },
        {
          link: "/documents",
          title: "Documents",
          icon: <Files size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "ERP & INVENTORY",
      items: [
        // {
        //   link: "/materials",
        //   title: "Materials",
        //   icon: <Package size={18} className="shrink-0" />,
        // },
        {
          link: "/inventory",
          title: "Inventory",
          icon: <Boxes size={18} className="shrink-0" />,
        },
        {
          link: "/invoices",
          title: "Invoices",
          icon: <ReceiptText size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "ANALYTICS",
      items: [
        {
          link: "/reminders",
          title: "Reminders",
          icon: <BellDot size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        {
          link: "/settings",
          title: "Settings",
          icon: <Settings size={18} className="shrink-0" />,
        },
      ],
    },
  ];

  const cityAdminSections: NavSection[] = [
    {
      title: "MAIN",
      items: [
        {
          link: "/",
          title: "Home",
          icon: <Home size={18} className="shrink-0" />,
        },
        {
          link: "/dashboard",
          title: "Dashboard",
          icon: <Grid size={18} className="shrink-0" />,
        },
        {
          link: "/customers",
          title: "Customers",
          icon: <User size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "CRM & SALES",
      items: [
        {
          link: "/leads",
          title: "Leads",
          icon: <Users size={18} className="shrink-0" />,
        },
        // {
        //   link: "/marketing",
        //   title: "Marketing",
        //   icon: <Target size={18} className="shrink-0" />,
        // },
        // {
        //   link: "/conversations",
        //   title: "Conversations",
        //   icon: <MessageSquare size={18} className="shrink-0" />,
        // },
        {
          link: "/pipeline",
          title: "Pipeline",
          icon: <GitBranch size={18} className="shrink-0" />,
        },
        {
          link: "/quotations",
          title: "Quotations",
          icon: <FileText size={18} className="shrink-0" />,
        },
        {
          link: "/quotations/templates",
          title: "Quotation Templates",
          icon: <LayoutTemplate size={18} className="shrink-0" />,
        },
        // {
        //   link: "/quotations/placeholders",
        //   title: "Placeholder Library",
        //   icon: <BookOpen size={18} className="shrink-0" />,
        // },
        {
          link: "/payments",
          title: "Payments",
          icon: <CreditCard size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        {
          link: "/projects",
          title: "Projects",
          icon: <FolderKanban size={18} className="shrink-0" />,
        },
        {
          link: "/tasks",
          title: "Tasks",
          icon: <CheckSquare size={18} className="shrink-0" />,
        },
        {
          link: "/documents",
          title: "Documents",
          icon: <Files size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "ERP & INVENTORY",
      items: [
        {
          link: "/inventory",
          title: "Inventory",
          icon: <Boxes size={18} className="shrink-0" />,
        },
        {
          link: "/invoices",
          title: "Invoices",
          icon: <ReceiptText size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "ANALYTICS",
      items: [
        {
          link: "/reminders",
          title: "Reminders",
          icon: <BellDot size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        {
          link: "/settings",
          title: "Settings",
          icon: <Settings size={18} className="shrink-0" />,
        },
      ],
    },
  ];

  const siteEngineerSections: NavSection[] = [
    {
      title: "MAIN",
      items: [
        {
          link: "/",
          title: "Home",
          icon: <Home size={18} className="shrink-0" />,
        },
        {
          link: "/dashboard",
          title: "Dashboard",
          icon: <Grid size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "CRM & SALES",
      items: [
        {
          link: "/leads",
          title: "Leads",
          icon: <Users size={18} className="shrink-0" />,
        },
        {
          link: "/pipeline",
          title: "Pipeline",
          icon: <GitBranch size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "WORK",
      items: [
        // {
        //   link: "/pipeline",
        //   title: "Pipeline",
        //   icon: <GitBranch size={18} className="shrink-0" />,
        // },
        {
          link: "/my-projects",
          title: "My Projects",
          icon: <Folders size={18} className="shrink-0" />,
        },
        {
          link: "/documents",
          title: "Documents",
          icon: <Files size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        {
          link: "/tasks",
          title: "Tasks",
          icon: <CheckSquare size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "INVENTORY",
      items: [
        {
          link: "/inventory",
          title: "Inventory",
          icon: <Boxes size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "REMINDERS",
      items: [
        {
          link: "/reminders",
          title: "Reminders",
          icon: <BellDot size={18} className="shrink-0" />,
        },
      ],
    },
  ];

  const siteAssessorSections: NavSection[] = [
    {
      title: "MAIN",
      items: [
        {
          link: "/",
          title: "Home",
          icon: <Home size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "CRM & SALES",
      items: [
        {
          link: "/leads",
          title: "Leads",
          icon: <Users size={18} className="shrink-0" />,
        },
        {
          link: "/pipeline",
          title: "Pipeline",
          icon: <GitBranch size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "WORK",
      items: [
        // {
        //   link: "/pipeline",
        //   title: "Pipeline",
        //   icon: <GitBranch size={18} className="shrink-0" />,
        // },
        {
          link: "/my-projects",
          title: "My Projects",
          icon: <Folders size={18} className="shrink-0" />,
        },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        {
          link: "/tasks",
          title: "Tasks",
          icon: <CheckSquare size={18} className="shrink-0" />,
        },
      ],
    },

    {
      title: "REMINDERS",
      items: [
        {
          link: "/reminders",
          title: "Reminders",
          icon: <BellDot size={18} className="shrink-0" />,
        },
      ],
    },
  ];

  const sectionsByRole: Record<CurrentUser["role"], NavSection[]> = {
    SUPER_ADMIN: superAdminSections,
    MANAGER: managerSections,
    CITY_ADMIN: cityAdminSections,
    SITE_ENGINEER: siteEngineerSections,
    SITE_ASSESSOR: siteAssessorSections,
  };

  const sections = currentUser ? sectionsByRole[currentUser.role] : [];

  // const sections = currentUser?.role === "SUPER_ADMIN" ? superAdminSection : currentUser?.role === "CITY_ADMIN" ? cityAdminSection : currentUser?.role === "SITE_ENGINEER" ? siteEngineerSection

  useEffect(() => {
    async function fetchCurrentUser() {
      try {
        const res = await axios.get("/api/auth/me");
        setCurrentUser(res.data);
      } catch {
        setCurrentUser(null);
      }
    }

    fetchCurrentUser();
  }, []);

  // logout function
  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        toast.error("Logout failed");
        return;
      }

      toast.success("Logged out successfully");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    }
  }

  useEffect(() => {
    let lastWidth = typeof window !== "undefined" ? window.innerWidth : 1024;

    const handleResize = () => {
      const currentWidth = window.innerWidth;
      const isMobileView = currentWidth <= 768;

      setIsMobile(isMobileView);

      // Only toggle collapse when switching between mobile and desktop breakpoints.
      // On mobile devices, vertical scrolling triggers window resize when URL bars
      // expand/collapse; do not collapse the sidebar if width has not changed.
      if (lastWidth !== currentWidth) {
        const wasMobile = lastWidth <= 768;
        if (wasMobile !== isMobileView) {
          setIsCollapsed(true);
        }
        lastWidth = currentWidth;
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // const handleLinkClick = () => {
  //   setIsCollapsed(true);
  // };

  return (
    <section>
      {/* 1. MOBILE FLOATING BUTTON - ALWAYS RENDERED, Tailwind media classes control visibility */}
      <button
        className={`fixed top-3.5 left-4 z-9999 bg-white text-[#e2231a] border border-[#e5e7eb] rounded-lg p-2 cursor-pointer shadow-md items-center justify-center hidden max-[768px]:flex ${
          !isCollapsed ? "max-[768px]:hidden" : ""
        }`}
        onClick={() => setIsCollapsed(false)}
      >
        <Menu size={24} />
      </button>

      {/* 2. MOBILE OVERLAY (Dark background that closes sidebar when clicked) */}
      {!isCollapsed && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-9995 animate-[fadeIn_0.2s_ease-out_forwards]"
          onClick={() => setIsCollapsed(true)}
        ></div>
      )}

      {/* 3. THE SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 h-dvh max-h-dvh bg-linear-to-b from-[#2c2c2c] to-[#111111] p-4.5 pb-[max(1.125rem,env(safe-area-inset-bottom))] flex flex-col shrink-0 transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap z-9998 md:relative md:inset-auto md:h-screen md:max-h-screen md:pb-4.5 md:z-40 ${
          isCollapsed
            ? "w-20 px-3 max-[768px]:-translate-x-full max-[768px]:w-64"
            : "w-64"
        }`}
      >
        {/* Logo Section - Pinned at top */}
        <div
          className={`shrink-0 flex items-center gap-3 mb-6 transition-all duration-300 ${
            isCollapsed
              ? "flex-col gap-4.5 items-center max-[768px]:flex-row max-[768px]:gap-3"
              : ""
          }`}
        >
          <div className="relative w-10.5 h-10.5 rounded-[10px] bg-white overflow-hidden shrink-0 flex items-center justify-center">
            <Image
              fill
              src="/images/image.png"
              alt="Fuji Solar Logo"
              className="w-full h-full object-center object-cover"
            />
          </div>

          <div
            className={`logo-text ${isCollapsed ? "hidden max-[768px]:block" : "block"}`}
          >
            <h2 className="text-white text-xl font-bold m-0 leading-tight">
              Fuji Solar
            </h2>
            <span className="text-[#8e9ab1] text-[11px] tracking-wider uppercase font-semibold">
              CRM + ERP
            </span>
          </div>

          {/* Close button on mobile, expand/collapse on desktop */}
          <button
            className={`menu-toggle text-white border-none rounded-[10px] bg-white/8 cursor-pointer flex items-center justify-center shrink-0 transition-all hover:bg-white/15 ${
              isCollapsed
                ? "m-0 w-8 h-8 max-[768px]:ml-auto max-[768px]:w-8.5 max-[768px]:h-8.5"
                : "ml-auto w-8.5 h-8.5"
            }`}
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={
              isCollapsed
                ? "Expand Sidebar"
                : isMobile
                  ? "Close Sidebar"
                  : "Collapse Sidebar"
            }
            aria-label={
              isCollapsed
                ? "Expand Sidebar"
                : isMobile
                  ? "Close Sidebar"
                  : "Collapse Sidebar"
            }
          >
            {isCollapsed ? (
              <Menu size={20} />
            ) : isMobile ? (
              <X size={20} />
            ) : (
              <ChevronLeft size={20} />
            )}
          </button>
        </div>

        {/* Navigation Section - Internally scrollable */}
        <nav className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex flex-col gap-1 pr-0.5 overscroll-contain">
          {sections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="flex flex-col">
              {/* Section Header */}
              {!isCollapsed && (
                <div className="text-[#8e9ab1] text-[10px] pt-5 font-bold tracking-widest uppercase mb-2 px-4 mt-5 first:mt-0">
                  {section.title}
                </div>
              )}
              {isCollapsed && sectionIndex > 0 && (
                <div className="border-t border-white/5 my-3" />
              )}

              {/* Items */}
              <div className="flex flex-col gap-1">
                {section.items.map((item, itemIndex) => {
                  const isActive =
                    item.link === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.link);

                  const hasSubItems = item.subItems && item.subItems.length > 0;

                  // Extensible link to notification count mapping
                  const linkNotificationMap: Record<string, number> = {
                    "/conversations": counts?.conversationUnread || 0,
                  };
                  const unreadCount = linkNotificationMap[item.link] || 0;

                  return (
                    <div key={itemIndex} className="flex flex-col gap-1">
                      <Link
                        href={item.link}
                        // onClick={handleLinkClick}
                        className={`flex items-center gap-3 px-4 py-3.5 rounded-xl no-underline transition-all text-sm border-l-4 ${
                          isActive && !hasSubItems
                            ? "bg-[#3d3d3d] text-white border-[#e2231a] rounded-l-none rounded-r-xl"
                            : "text-[#a8b1c2] border-transparent hover:bg-[#3d3d3d] hover:text-white"
                        } ${isCollapsed ? "justify-center py-3.5 px-0" : ""}`}
                      >
                        <span title={item.title} className="relative">
                          {item.icon}
                          {isCollapsed && unreadCount > 0 && (
                            <span className="absolute -top-1.5 -right-2 bg-red-600 text-white text-[9px] font-extrabold h-4 min-w-4 px-1 rounded-full flex items-center justify-center border border-[#2c2c2c] shadow-xs">
                              {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                          )}
                        </span>
                        <span
                          className={`flex-1 flex items-center justify-between min-w-0 ${
                            isCollapsed
                              ? "hidden max-[768px]:flex justify-center py-3.5 px-0"
                              : "flex"
                          }`}
                        >
                          <span className="truncate">{item.title}</span>
                          {unreadCount > 0 && (
                            <span className="bg-red-600 text-white text-[10px] font-bold h-4.5 min-w-4.5 px-1.5 rounded-full flex items-center justify-center shadow-xs ml-2 shrink-0">
                              {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                          )}
                        </span>
                      </Link>

                      {/* Sub-items rendering */}
                      {hasSubItems && !isCollapsed && (
                        <div className="flex flex-col gap-1 pl-9 mt-1 border-l border-white/5 ml-6">
                          {item.subItems!.map((subItem, subIndex) => {
                            const isSubActive =
                              pathname === subItem.link ||
                              pathname.startsWith(subItem.link + "/");
                            return (
                              <Link
                                key={subIndex}
                                href={subItem.link}
                                // onClick={handleLinkClick}
                                className={`py-1.5 px-2 text-xs no-underline transition-all rounded-lg flex items-center gap-2 ${
                                  isSubActive
                                    ? "text-white bg-white/10 font-semibold"
                                    : "text-[#a8b1c2] hover:text-white hover:bg-white/5"
                                }`}
                              >
                                <span className="text-[10px] text-white/30">
                                  ├─
                                </span>
                                <span>{subItem.title}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Profile Section - Pinned at Bottom */}
        <div className="shrink-0 mt-auto flex flex-col gap-2 border-t border-white/5 pt-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <Link
            href="/profile"
            className={`flex items-center bg-white/5 rounded-[10px] no-underline cursor-pointer border border-transparent transition-all hover:bg-white/10 ${
              isCollapsed
                ? "p-0 py-1 justify-center max-[768px]:p-3 max-[768px]:justify-start"
                : ""
            }`}
            // onClick={handleLinkClick}
          >
            <div className="relative w-10 h-10 m-1 rounded-full overflow-hidden shrink-0 bg-[#1d6fa4] flex items-center justify-center">
              {currentUser?.profileImage ? (
                <Image
                  src={currentUser.profileImage}
                  alt={currentUser.name}
                  width={28}
                  height={28}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white font-semibold text-xs">
                  {currentUser?.name ? currentUser.name[0].toUpperCase() : "U"}
                </span>
              )}
            </div>

            <div
              className={`profile-info min-w-0 ${isCollapsed ? "hidden max-[768px]:block" : "block"}`}
            >
              <h4
                className={`text-xs font-semibold text-white m-0 truncate ${!currentUser?.name && "animate-pulse"} `}
              >
                {currentUser?.name || "Loading..."}
              </h4>
              <span className="truncate text-xs text-gray-400 block">
                {currentUser
                  ? currentUser.city?.name
                    ? `${roleLabels[currentUser.role]} • ${currentUser.city.name}`
                    : roleLabels[currentUser.role]
                  : ""}
              </span>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            type="button"
            className={`flex items-center justify-center gap-2 bg-transparent border border-white/10 text-red-500 py-2.5 rounded-lg cursor-pointer text-xs font-semibold hover:bg-white/5 transition-colors ${
              isCollapsed ? "p-2 max-[768px]:py-2.5 max-[768px]:px-3" : "px-3"
            }`}
            title="Logout"
          >
            <LogOut size={16} className="shrink-0" />
            <span
              className={isCollapsed ? "hidden max-[768px]:inline" : "inline"}
            >
              Logout
            </span>
          </button>
        </div>
      </aside>
    </section>
  );
}
