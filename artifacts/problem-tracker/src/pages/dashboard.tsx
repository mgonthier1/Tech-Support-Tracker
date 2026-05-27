import { useGetProblemStats } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/badges";
import { Link } from "wouter";
import { formatDate } from "@/lib/format";

export default function Dashboard() {
  const { data: stats, isLoading, isError } = useGetProblemStats();

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <h1 className="text-3xl font-display font-bold">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="p-8">
        <div className="bg-destructive/10 text-destructive p-4 rounded-lg border border-destructive/20 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          Failed to load dashboard statistics.
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your hardware and software tracking.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Problems</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-600 dark:text-amber-500">Open</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-400">{stats.byStatus.open}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-500">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">{stats.byStatus.in_progress}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-500">Resolved</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{stats.byStatus.resolved}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-display font-semibold tracking-tight">Recent Problems</h2>
          <Card className="shadow-sm">
            <div className="divide-y divide-border">
              {stats.recentProblems.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">No recent problems found.</div>
              ) : (
                stats.recentProblems.map(problem => (
                  <Link 
                    key={problem.id} 
                    href={`/problems/${problem.id}`}
                    className="block p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1 pr-4">
                        <h3 className="font-semibold text-foreground leading-tight truncate">{problem.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">Added {formatDate(problem.createdAt)}</p>
                      </div>
                      <StatusBadge status={problem.status} className="shrink-0" />
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <PriorityBadge priority={problem.priority} />
                      <TypeBadge type={problem.type} />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-display font-semibold tracking-tight">Breakdown</h2>
          <Card className="shadow-sm p-6 space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">By Type</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span>Hardware</span>
                  <span className="font-medium bg-secondary px-2 py-0.5 rounded-md">{stats.byType.hardware}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span>Software</span>
                  <span className="font-medium bg-secondary px-2 py-0.5 rounded-md">{stats.byType.software}</span>
                </div>
              </div>
            </div>
            
            <div className="h-px bg-border w-full" />
            
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">By Priority</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500" />High</span>
                  <span className="font-medium">{stats.byPriority.high}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500" />Medium</span>
                  <span className="font-medium">{stats.byPriority.medium}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-slate-400" />Low</span>
                  <span className="font-medium">{stats.byPriority.low}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
