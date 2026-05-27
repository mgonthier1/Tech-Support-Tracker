import { useState } from "react";
import { Link } from "wouter";
import { useListProblems } from "@workspace/api-client-react";
import type { ListProblemsStatus, ListProblemsType, ListProblemsPriority } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/badges";
import { formatDate } from "@/lib/format";
import { FilterX, Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Problems() {
  const [status, setStatus] = useState<ListProblemsStatus | "all">("all");
  const [type, setType] = useState<ListProblemsType | "all">("all");
  const [priority, setPriority] = useState<ListProblemsPriority | "all">("all");
  const [search, setSearch] = useState("");

  const { data: problems, isLoading } = useListProblems({
    status: status !== "all" ? status : undefined,
    type: type !== "all" ? type : undefined,
    priority: priority !== "all" ? priority : undefined,
  });

  const filteredProblems = problems?.filter(p => 
    search ? p.title.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase()) : true
  );

  const clearFilters = () => {
    setStatus("all");
    setType("all");
    setPriority("all");
    setSearch("");
  };

  const hasFilters = status !== "all" || type !== "all" || priority !== "all" || search !== "";

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">All Problems</h1>
          <p className="text-muted-foreground mt-1">Manage and filter your problem log.</p>
        </div>
        <Button asChild>
          <Link href="/problems/new">
            <Plus className="w-4 h-4 mr-2" />
            Log Problem
          </Link>
        </Button>
      </div>

      <div className="bg-card p-4 rounded-lg border shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search problems..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          {hasFilters && (
            <Button variant="ghost" size="icon" onClick={clearFilters} title="Clear filters">
              <FilterX className="w-4 h-4" />
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select value={status} onValueChange={(v: any) => setStatus(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>

          <Select value={type} onValueChange={(v: any) => setType(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="hardware">Hardware</SelectItem>
              <SelectItem value="software">Software</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))
        ) : filteredProblems?.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border border-dashed">
            <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <FilterX className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground">No problems found</h3>
            <p className="text-muted-foreground mt-1">Try adjusting your filters or search term.</p>
            {hasFilters && (
              <Button variant="outline" className="mt-4" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          filteredProblems?.map(problem => (
            <Card key={problem.id} className="overflow-hidden transition-all hover:shadow-md">
              <Link href={`/problems/${problem.id}`} className="block p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">#{problem.id}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(problem.createdAt)}</span>
                    </div>
                    <h3 className="font-semibold text-lg leading-tight text-foreground">{problem.title}</h3>
                    {problem.description && (
                      <p className="text-muted-foreground line-clamp-2 text-sm">{problem.description}</p>
                    )}
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <StatusBadge status={problem.status} />
                    <div className="flex gap-2">
                      <PriorityBadge priority={problem.priority} />
                      <TypeBadge type={problem.type} />
                    </div>
                  </div>
                </div>
              </Link>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
