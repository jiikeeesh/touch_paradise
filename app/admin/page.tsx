import { prisma } from "@/lib/prisma";
import AdminNav from "@/components/AdminNav";
import AdminHeaderActions from "@/components/AdminHeaderActions";
import AdminMessagesClient, { type DesiredItemMeta } from "./AdminMessagesClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [messages, treks, services] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.trek
      .findMany({
        select: {
          title: true,
          difficulty: true,
          region: { select: { name: true } },
        },
      })
      .catch(() => []),
    prisma.service
      .findMany({
        select: {
          title: true,
          category: { select: { name: true } },
        },
      })
      .catch(() => []),
  ]);

  const trekMetaMap: Record<string, DesiredItemMeta> = {};
  for (const t of treks) {
    trekMetaMap[t.title.trim().toLowerCase()] = {
      kind: "trek",
      region: t.region?.name,
      difficulty: t.difficulty,
    };
  }
  for (const s of services) {
    trekMetaMap[s.title.trim().toLowerCase()] = {
      kind: "service",
      category: s.category?.name,
    };
  }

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
            <AdminMessagesClient messages={messages} trekMetaMap={trekMetaMap} />
          </div>

          </div>
        </div>
      </div>
      </div>
    </main>
  );
}
