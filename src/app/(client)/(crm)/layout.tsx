import Sidebar from "@/components/Sidebar";
import { NotificationProvider } from "@/context/NotificationContext";

export default function CrmLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <NotificationProvider>
      <div className="flex h-screen w-screen overflow-hidden">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </NotificationProvider>
  );
}
