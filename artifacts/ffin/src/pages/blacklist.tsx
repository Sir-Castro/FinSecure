import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useListBlacklistEntries, useCreateBlacklistEntry, useUpdateBlacklistEntry, useDeleteBlacklistEntry, getListBlacklistEntriesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Search, Plus, Filter, AlertTriangle, ShieldAlert, Trash2, Edit2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

const riskColors: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-primary/10 text-primary border-primary/20",
  medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  low: "bg-muted text-muted-foreground border-border"
};

const statusColors: Record<string, string> = {
  active: "bg-destructive/10 text-destructive border-destructive/20",
  resolved: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  under_review: "bg-primary/10 text-primary border-primary/20"
};

const schema = z.object({
  entityType: z.string().min(1, "Required"),
  identifier: z.string().min(1, "Required"),
  riskScore: z.coerce.number().min(0).max(100),
  riskLevel: z.string().min(1, "Required"),
  reportedBy: z.string().min(1, "Required"),
  notes: z.string().optional()
});

export default function Blacklist() {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterRisk, setFilterRisk] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [search, setSearch] = useState("");
  
  const queryParams: any = {};
  if (filterStatus !== "all") queryParams.status = filterStatus;
  if (filterRisk !== "all") queryParams.riskLevel = filterRisk;
  if (filterType !== "all") queryParams.entityType = filterType;

  const { data: entries, isLoading } = useListBlacklistEntries(queryParams, { query: { queryKey: getListBlacklistEntriesQueryKey(queryParams) } });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateBlacklistEntry();
  const updateMutation = useUpdateBlacklistEntry();
  const deleteMutation = useDeleteBlacklistEntry();

  const [createOpen, setCreateOpen] = useState(false);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      entityType: "ip",
      identifier: "",
      riskScore: 50,
      riskLevel: "medium",
      reportedBy: "System Operator",
      notes: ""
    }
  });

  function onSubmit(values: z.infer<typeof schema>) {
    createMutation.mutate({ data: { ...values, tags: [] } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBlacklistEntriesQueryKey() });
        toast({ title: "Entry added to blacklist" });
        setCreateOpen(false);
        form.reset();
      }
    });
  }

  const filteredEntries = entries?.filter(e => 
    e.identifier.toLowerCase().includes(search.toLowerCase()) || 
    e.reportedBy.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Shared Blacklist</h1>
            <p className="text-muted-foreground mt-1">Network-wide ledger of compromised entities.</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" /> Add Entity
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add to Blacklist</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="entityType" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Entity Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ip">IP Address</SelectItem>
                            <SelectItem value="account">Account</SelectItem>
                            <SelectItem value="device">Device</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="phone">Phone</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="identifier" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Identifier</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 192.168.1.1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="riskLevel" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Risk Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="critical">Critical</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="riskScore" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Risk Score (0-100)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Context or evidence" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <DialogFooter>
                    <Button type="submit" disabled={createMutation.isPending}>
                      {createMutation.isPending ? "Adding..." : "Add to Blacklist"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-card border-border shadow-md">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search identifier or reporter..." 
                  className="pl-9 bg-secondary/50 border-secondary"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[140px] h-9 bg-secondary/50">
                    <SelectValue placeholder="Entity Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="ip">IP Address</SelectItem>
                    <SelectItem value="account">Account</SelectItem>
                    <SelectItem value="device">Device ID</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterRisk} onValueChange={setFilterRisk}>
                  <SelectTrigger className="w-[140px] h-9 bg-secondary/50">
                    <SelectValue placeholder="Risk Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risks</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[140px] h-9 bg-secondary/50">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="font-mono text-xs uppercase text-muted-foreground">Entity</TableHead>
                  <TableHead className="font-mono text-xs uppercase text-muted-foreground">Risk Score</TableHead>
                  <TableHead className="font-mono text-xs uppercase text-muted-foreground">Level</TableHead>
                  <TableHead className="font-mono text-xs uppercase text-muted-foreground">Status</TableHead>
                  <TableHead className="font-mono text-xs uppercase text-muted-foreground">Reported By</TableHead>
                  <TableHead className="font-mono text-xs uppercase text-muted-foreground">Detected</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  ))
                ) : filteredEntries?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      No entities found matching filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEntries?.map((entry) => (
                    <TableRow key={entry.id} className="border-border hover:bg-secondary/50 group">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-mono text-sm font-semibold">{entry.identifier}</span>
                          <span className="text-xs text-muted-foreground uppercase">{entry.entityType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-sm font-bold">{entry.riskScore}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`capitalize font-mono text-[10px] py-0 ${riskColors[entry.riskLevel]}`}>
                          {entry.riskLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`capitalize font-mono text-[10px] py-0 ${statusColors[entry.status]}`}>
                          {entry.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{entry.reportedBy}</TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {new Date(entry.reportedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => {
                            deleteMutation.mutate({ id: entry.id }, {
                              onSuccess: () => {
                                queryClient.invalidateQueries({ queryKey: getListBlacklistEntriesQueryKey() });
                                toast({ title: "Entry deleted" });
                              }
                            });
                          }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
