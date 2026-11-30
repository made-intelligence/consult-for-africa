import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import TopBar from "@/components/platform/TopBar";
import { ChevronRight, Star, Users, CheckCircle, Clock } from "lucide-react";

const PAGE_SIZE = 25;

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  SUBMITTED:            { bg: "#F3F4F6", color: "#6B7280" },
  AI_SCREENED:          { bg: "#EFF6FF", color: "#1D4ED8" },
  UNDER_REVIEW:         { bg: "#FEF3C7", color: "#92400E" },
  SHORTLISTED:          { bg: "#D1FAE5", color: "#065F46" },
  INTERVIEW_SCHEDULED:  { bg: "#DBEAFE", color: "#1E40AF" },
  OFFER_EXTENDED:       { bg: "#FDE68A", color: "#78350F" },
  HIRED:                { bg: "#BBF7D0", color: "#14532D" },
  REJECTED:             { bg: "#FEE2E2", color: "#991B1B" },
  WITHDRAWN:            { bg: "#F3F4F6", color: "#9CA3AF" },
};

const RECOMMENDATION_COLORS: Record<string, { bg: string; color: string }> = {
  STRONG_YES: { bg: "#D1FAE5", color: "#065F46" },
  YES:        { bg: "#DBEAFE", color: "#1E40AF" },
  MAYBE:      { bg: "#FEF3C7", color: "#92400E" },
  NO:         { bg: "#FEE2E2", color: "#991B1B" },
};

const PIPELINE_STATUSES = ["SHORTLISTED", "INTERVIEW_SCHEDULED", "OFFER_EXTENDED"];

const TRACKS: { value: string; label: string }[] = [
  { value: "CONSULTANT", label: "Consultants" },
  { value: "FELLOWSHIP", label: "Graduate Fellowship" },
  { value: "INTERN", label: "Interns" },
  { value: "SIWES", label: "SIWES" },
  { value: "NYSC", label: "NYSC" },
];

export default async function TalentPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; track?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const allowed = ["ASSOCIATE_DIRECTOR", "DIRECTOR", "PARTNER", "ADMIN", "ENGAGEMENT_MANAGER"];
  if (!allowed.includes(session.user.role)) redirect("/dashboard");

  const { page: pageParam, track: trackParam } = await searchParams;
  const track = TRACKS.some((t) => t.value === trackParam) ? trackParam : undefined;
  const where = track ? { track } : {};
  const qs = (p: number) => `/talent?${track ? `track=${track}&` : ""}page=${p}`;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);
  const skip = (page - 1) * PAGE_SIZE;

  const [applications, stats, total, strongYesCount, trackCounts] = await Promise.all([
    prisma.talentApplication.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        location: true,
        specialty: true,
        yearsExperience: true,
        currentRole: true,
        currentOrg: true,
        aiScore: true,
        aiRecommendation: true,
        aiStrengths: true,
        status: true,
        engagementTypes: true,
        createdAt: true,
      },
      orderBy: [{ aiScore: "desc" }, { createdAt: "desc" }],
      where,
      take: PAGE_SIZE,
      skip,
    }),
    prisma.talentApplication.groupBy({
      by: ["status"],
      where,
      _count: { id: true },
    }),
    prisma.talentApplication.count({ where }),
    prisma.talentApplication.count({
      where: { ...where, aiRecommendation: "STRONG_YES" },
    }),
    prisma.talentApplication.groupBy({
      by: ["track"],
      _count: { id: true },
    }),
  ]);
  const trackMap = Object.fromEntries(trackCounts.map((t) => [t.track, t._count.id]));
  const allCount = trackCounts.reduce((sum, t) => sum + t._count.id, 0);

  const statusMap = Object.fromEntries(stats.map((s) => [s.status, s._count.id]));
  const shortlisted = PIPELINE_STATUSES.reduce((sum, s) => sum + (statusMap[s] ?? 0), 0);
  const hired = statusMap["HIRED"] ?? 0;
  const strongYes = strongYesCount;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <TopBar title="Talent Pipeline" subtitle={`${total} applicants`} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl space-y-6">
          {/* Track filter */}
          <div className="flex flex-wrap gap-2">
            {[{ value: undefined as string | undefined, label: "All", count: allCount }, ...TRACKS.map((t) => ({ ...t, count: trackMap[t.value] ?? 0 }))].map((t) => {
              const active = t.value === track;
              return (
                <Link
                  key={t.label}
                  href={t.value ? `/talent?track=${t.value}` : "/talent"}
                  className="text-xs px-3 py-1.5 rounded-full font-medium transition-colors"
                  style={active ? { background: "#0B3C5D", color: "#fff" } : { background: "#fff", color: "#374151", border: "1px solid #e5eaf0" }}
                >
                  {t.label} ({t.count})
                </Link>
              );
            })}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total Applicants", value: total, icon: Users, color: "#3B82F6" },
              { label: "Strong AI Matches", value: strongYes, icon: Star, color: "#D4AF37" },
              { label: "In Pipeline", value: shortlisted, icon: CheckCircle, color: "#10B981" },
              { label: "Hired", value: hired, icon: CheckCircle, color: "#059669" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl p-4 bg-white" style={{ border: "1px solid #e5eaf0" }}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
                <p className="text-xs text-gray-500">{s.label}</p>
                <div className="h-0.5 rounded-full mt-2 w-8" style={{ background: s.color }} />
              </div>
            ))}
          </div>

          {/* Status breakdown */}
          <div className="rounded-xl p-4 bg-white flex flex-wrap gap-2" style={{ border: "1px solid #e5eaf0" }}>
            {stats.map((s) => (
              <span
                key={s.status}
                className="text-xs px-3 py-1 rounded-full font-medium"
                style={STATUS_COLORS[s.status] ?? { bg: "#F3F4F6", color: "#6B7280" }}
              >
                {s.status.replace(/_/g, " ")} ({s._count.id})
              </span>
            ))}
          </div>

          {/* Applications */}
          <div className="space-y-3">
            {applications.map((a) => {
              const statusStyle = STATUS_COLORS[a.status] ?? STATUS_COLORS.SUBMITTED;
              const recStyle = a.aiRecommendation ? RECOMMENDATION_COLORS[a.aiRecommendation] : null;

              return (
                <Link
                  key={a.id}
                  href={`/talent/${a.id}`}
                  className="flex items-center gap-4 rounded-xl p-5 group transition-shadow hover:shadow-sm bg-white"
                  style={{ border: "1px solid #e5eaf0" }}
                >
                  {/* Score circle */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-sm"
                    style={{
                      background: a.aiScore !== null
                        ? a.aiScore >= 75 ? "#059669" : a.aiScore >= 55 ? "#D97706" : "#EF4444"
                        : "#9CA3AF",
                    }}
                  >
                    {a.aiScore ?? "--"}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="font-semibold text-gray-900 text-sm group-hover:text-[#0F2744]">
                        {a.firstName} {a.lastName}
                      </p>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={statusStyle}>
                        {a.status.replace(/_/g, " ")}
                      </span>
                      {recStyle && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={recStyle}>
                          {a.aiRecommendation?.replace(/_/g, " ")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {a.specialty.replace(/_/g, " ")} &middot; {a.yearsExperience}y exp &middot; {a.location}
                    </p>
                    {a.currentRole && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {a.currentRole}{a.currentOrg ? ` at ${a.currentOrg}` : ""}
                      </p>
                    )}
                    {a.aiStrengths.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {a.aiStrengths.slice(0, 2).map((s) => (
                          <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-gray-400">
                        {new Date(a.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {a.engagementTypes.length > 0
                          ? a.engagementTypes[0].replace(/_/g, " ").toLowerCase()
                          : ""}
                      </p>
                    </div>
                    <ChevronRight size={14} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
                  </div>
                </Link>
              );
            })}

            {applications.length === 0 && (
              <div className="rounded-xl p-12 text-center bg-white" style={{ border: "1px solid #e5eaf0" }}>
                <Users size={24} className="text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-400">No applications yet</p>
                <p className="text-xs text-gray-300 mt-1">Share the talent portal to start receiving applications</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-gray-400">
                Showing {skip + 1}&ndash;{Math.min(skip + PAGE_SIZE, total)} of {total}
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link
                    href={qs(page - 1)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-white text-gray-600 hover:bg-gray-50 transition-colors"
                    style={{ border: "1px solid #e5eaf0" }}
                  >
                    Previous
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={qs(page + 1)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-white text-gray-600 hover:bg-gray-50 transition-colors"
                    style={{ border: "1px solid #e5eaf0" }}
                  >
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
