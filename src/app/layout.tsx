// this is the original layout.tsx file for the whole website

import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
// import Sidebar from "../components/Sidebar";
import { Toaster } from "sonner";
// import Topbar from "../components/Topbar";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fuji CRM",
  description:
    "Manage leads, projects, inventory, payments, and team operations from one powerful platform.",
  icons: {
    icon: "/images/image.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      // className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      className={`${montserrat.variable} h-full antialiased`}
    >
      <body
        className="h-full bg-gray-50 text-gray-900 antialiased"
        suppressHydrationWarning
      >
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                "min-w-xs w-fit select-none flex p-3 px-5 gap-3 justify-start items-center rounded-xl shadow-md",
              title: "line-clamp-3",
              success: "bg-green-600 text-white",
              error: "bg-red-600 text-white",
              warning: "bg-yellow-500 text-white",
              info: "bg-blue-600 text-white",
              loading: "bg-purple-600 text-white",
            },
          }}
        />
      </body>
    </html>
  );
}
