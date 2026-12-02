import { prisma } from "@/lib/prisma";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import AdminHeaderActions from "@/components/AdminHeaderActions";
import AdminInterviewsClient, {
  type InterviewApplication,
} from "./AdminInterviewsClient";

export const dynamic = "force-dynamic";

export default async function AdminInterviewsPage() {
  const applications = (await prisma.interviewApplication.findMany({
    orderBy: {
      createdAt: "desc",
    },
  })) as InterviewApplication[];

  return (
    <main>
      <div className="bg-slate-50 min-h-screen p-4 pb-24 sm:p-8">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-emerald-600 mb-2">
                <Link href="/admin" className="hover:underline flex items-center gap-1 text-sm font-bold uppercase tracking-widest">
                  <ChevronLeft className="w-4 h-4" />
                  Back to Dashboard
                </Link>
              </div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">Interview Applications</h1>
              <p className="text-slate-500">Manage potential candidates for your team</p>
            </div>

            <AdminHeaderActions />
          </div>

          <div className="lg:flex lg:gap-8 lg:items-start">
            <div className="lg:sticky lg:top-24 lg:flex-shrink-0">
              {/* Nav */}
              <AdminNav />
            </div>

            <div className="lg:flex-1 w-full min-w-0">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <AdminInterviewsClient applications={applications} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
