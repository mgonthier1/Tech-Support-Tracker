import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { 
  useGetProblem, 
  getGetProblemQueryKey, 
  useUpdateProblem, 
  useDeleteProblem, 
  useResolveProblem,
  getListProblemsQueryKey,
  getGetProblemStatsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/badges";
import { formatDateTime } from "@/lib/format";
import { ArrowLeft, Loader2, Edit, Trash2, CheckCircle2, Save, X } from "lucide-react";

export default function ProblemDetail() {
  const [, params] = useRoute("/problems/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState("");

  const [editForm, setEditForm] = useState<{
    title: string;
    description: string;
    priority: "low" | "medium" | "high";
    type: "hardware" | "software";
    status: "open" | "in_progress" | "resolved";
  } | null>(null);

  const { data: problem, isLoading, isError } = useGetProblem(id, {
    query: { enabled: !!id, queryKey: getGetProblemQueryKey(id) }
  });

  const updateProblem = useUpdateProblem();
  const deleteProblem = useDeleteProblem();
  const resolveProblem = useResolveProblem();

  const handleStartEdit = () => {
    if (problem) {
      setEditForm({
        title: problem.title,
        description: problem.description || "",
        priority: problem.priority,
        type: problem.type,
        status: problem.status
      });
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    if (!editForm) return;
    updateProblem.mutate({ id, data: editForm }, {
      onSuccess: () => {
        toast({ title: "Problem updated successfully" });
        setIsEditing(false);
        queryClient.invalidateQueries({ queryKey: getGetProblemQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListProblemsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetProblemStatsQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "Failed to update" })
    });
  };

  const handleDelete = () => {
    deleteProblem.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Problem deleted" });
        queryClient.invalidateQueries({ queryKey: getListProblemsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetProblemStatsQueryKey() });
        setLocation("/problems");
      },
      onError: () => toast({ variant: "destructive", title: "Failed to delete" })
    });
  };

  const handleResolve = () => {
    resolveProblem.mutate({ id, data: { resolutionNotes } }, {
      onSuccess: () => {
        toast({ title: "Problem marked as resolved" });
        setResolveModalOpen(false);
        queryClient.invalidateQueries({ queryKey: getGetProblemQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListProblemsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetProblemStatsQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "Failed to resolve" })
    });
  };

  if (isLoading) return <div className="p-8"><Skeleton className="h-64 w-full" /></div>;
  if (isError || !problem) return <div className="p-8">Problem not found.</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => setLocation("/problems")} className="-ml-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Problems
      </Button>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 bg-card border rounded-lg p-6 shadow-sm">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-mono text-muted-foreground bg-muted px-2 py-1 rounded">#{problem.id}</span>
            {!isEditing && <StatusBadge status={problem.status} />}
          </div>
          
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Title</label>
                <Input 
                  value={editForm?.title} 
                  onChange={(e) => setEditForm(prev => prev ? {...prev, title: e.target.value} : null)} 
                  className="font-bold text-lg"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Status</label>
                <Select value={editForm?.status} onValueChange={(v: any) => setEditForm(prev => prev ? {...prev, status: v} : null)}>
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <h1 className="text-3xl font-display font-bold text-foreground">{problem.title}</h1>
          )}

          <div className="flex gap-4">
            {isEditing ? (
              <>
                <Select value={editForm?.priority} onValueChange={(v: any) => setEditForm(prev => prev ? {...prev, priority: v} : null)}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={editForm?.type} onValueChange={(v: any) => setEditForm(prev => prev ? {...prev, type: v} : null)}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hardware">Hardware</SelectItem>
                    <SelectItem value="software">Software</SelectItem>
                  </SelectContent>
                </Select>
              </>
            ) : (
              <>
                <PriorityBadge priority={problem.priority} />
                <TypeBadge type={problem.type} />
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          {isEditing ? (
            <>
              <Button onClick={handleSaveEdit} disabled={updateProblem.isPending}>
                {updateProblem.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Changes
              </Button>
              <Button variant="ghost" onClick={() => setIsEditing(false)}>
                <X className="w-4 h-4 mr-2" /> Cancel
              </Button>
            </>
          ) : (
            <>
              {problem.status !== "resolved" && (
                <Button onClick={() => { setResolutionNotes(""); setResolveModalOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Resolve Problem
                </Button>
              )}
              <Button variant="outline" onClick={handleStartEdit}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Details
              </Button>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this problem?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the problem record.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      {deleteProblem.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <Textarea 
                  value={editForm?.description} 
                  onChange={(e) => setEditForm(prev => prev ? {...prev, description: e.target.value} : null)}
                  className="min-h-[200px]"
                />
              ) : (
                <div className="whitespace-pre-wrap text-foreground/90">
                  {problem.description || <span className="text-muted-foreground italic">No description provided.</span>}
                </div>
              )}
            </CardContent>
          </Card>

          {problem.status === "resolved" && (
            <Card className="border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-900/10">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-emerald-800 dark:text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" /> Resolution Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="text-emerald-900 dark:text-emerald-200">
                <div className="whitespace-pre-wrap">
                  {problem.resolutionNotes || <span className="italic opacity-80">Resolved without notes.</span>}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Created</p>
                <p className="text-sm">{formatDateTime(problem.createdAt)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Last Updated</p>
                <p className="text-sm">{formatDateTime(problem.updatedAt)}</p>
              </div>
              {problem.resolvedAt && (
                <div>
                  <p className="text-sm font-medium text-emerald-600 dark:text-emerald-500">Resolved</p>
                  <p className="text-sm">{formatDateTime(problem.resolvedAt)}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={resolveModalOpen} onOpenChange={setResolveModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Problem</DialogTitle>
            <DialogDescription>
              Marking this problem as resolved. You can optionally add notes about how it was fixed.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium mb-2 block">Resolution Notes (Optional)</label>
            <Textarea 
              placeholder="What was the fix?" 
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveModalOpen(false)}>Cancel</Button>
            <Button onClick={handleResolve} disabled={resolveProblem.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {resolveProblem.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Mark Resolved
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
