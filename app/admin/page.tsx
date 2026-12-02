import { prisma } from "@/lib/prisma";
import AdminNav from "@/components/AdminNav";
import AdminHeaderActions from "@/components/AdminHeaderActions";
import AdminMessagesClient from "./AdminMessagesClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main>
      <div className="bg-slate-50 min-h-screen p-4 pb-24 sm:p-8">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
              <p className="text-slate-500">Manage your contact form requests</p>
            </div>

            <AdminHeaderActions />
          </div>

          <div className="lg:flex lg:gap-8 lg:items-start">
            <div className="lg:sticky lg:top-24 lg:flex-shrink-0">
              {/* Section nav */}
              <AdminNav />
            </div>

            <div className="lg:flex-1 w-full min-w-0">

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <AdminMessagesClient messages={messages} />
          </div>

          </div>
        </div>
      </div>
      </div>
    </main>
  );
}
