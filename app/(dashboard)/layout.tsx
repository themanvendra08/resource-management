import { Sidebar } from '@/components/shared/sidebar';
import { Header } from '@/components/shared/header';
import { Toaster } from '@/components/ui/sonner';
import { Providers } from '@/components/shared/providers';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden md:pl-64">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
      <Toaster />
    </Providers>
  );
}

