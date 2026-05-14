import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useListFraudPatterns, useCreateFraudPattern, getListFraudPatternsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Zap, Network, Plus, ShieldAlert, Crosshair, Code, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const categoryColors: Record<string, string> = {
  account_takeover: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  synthetic_identity: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  card_fraud: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  money_laundering: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  phishing: "bg-red-500/10 text-red-500 border-red-500/20",
  insider_threat: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
};

const schema = z.object({
  name: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
  category: z.string().min(1, "Required"),
  confidence: z.coerce.number().min(0).max(100),
  sharedBy: z.string().min(1, "Required")
});

export default function Patterns() {
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const queryParams = filterCategory !== "all" ? { category: filterCategory } : {};
  
  const { data: patterns, isLoading } = useListFraudPatterns(queryParams, { query: { queryKey: getListFraudPatternsQueryKey(queryParams) } });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateFraudPattern();
  const [createOpen, setCreateOpen] = useState(false);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      category: "synthetic_identity",
      confidence: 85,
      sharedBy: "Network AI Node 4"
    }
  });

  function onSubmit(values: z.infer<typeof schema>) {
    createMutation.mutate({ data: { ...values, indicators: [] } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListFraudPatternsQueryKey() });
        toast({ title: "Pattern shared to network" });
        setCreateOpen(false);
        form.reset();
      }
    });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Fraud Patterns</h1>
            <p className="text-muted-foreground mt-1">Shared intelligence on emerging threat vectors.</p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[180px] bg-card">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="account_takeover">Account Takeover</SelectItem>
                <SelectItem value="synthetic_identity">Synthetic Identity</SelectItem>
                <SelectItem value="money_laundering">Money Laundering</SelectItem>
                <SelectItem value="card_fraud">Card Fraud</SelectItem>
              </SelectContent>
            </Select>

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" /> Share Pattern
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Share Fraud Pattern</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pattern Name</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="category" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="account_takeover">Account Takeover</SelectItem>
                              <SelectItem value="synthetic_identity">Synthetic Identity</SelectItem>
                              <SelectItem value="money_laundering">Money Laundering</SelectItem>
                              <SelectItem value="card_fraud">Card Fraud</SelectItem>
                              <SelectItem value="phishing">Phishing</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="confidence" render={({ field }) => (
                        <FormItem>
                          <FormLabel>AI Confidence (0-100)</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Pattern details and methodology" className="h-24" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <DialogFooter>
                      <Button type="submit" disabled={createMutation.isPending}>
                        {createMutation.isPending ? "Sharing..." : "Share to Network"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="bg-card border-border">
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))
          ) : patterns?.length === 0 ? (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No patterns found for this category.
            </div>
          ) : (
            patterns?.map((pattern) => (
              <Card key={pattern.id} className="bg-card border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all flex flex-col group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors pointer-events-none" />
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className={`font-mono text-[10px] uppercase py-0 ${categoryColors[pattern.category] || "bg-secondary text-foreground"}`}>
                      {pattern.category.replace('_', ' ')}
                    </Badge>
                    <div className="flex items-center gap-1 bg-secondary px-2 py-0.5 rounded text-xs font-mono border border-border">
                      <Zap className="h-3 w-3 text-primary" />
                      {pattern.confidence}%
                    </div>
                  </div>
                  <CardTitle className="text-lg leading-tight">{pattern.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 pb-4">
                  <p className="text-sm text-muted-foreground line-clamp-3">{pattern.description}</p>
                  
                  {pattern.indicators && pattern.indicators.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-border/50">
                      <div className="text-xs font-semibold mb-2 flex items-center gap-1.5 text-muted-foreground">
                        <Code className="h-3 w-3" /> Indicators of Compromise (IoC)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {pattern.indicators.slice(0, 3).map((ioc, i) => (
                          <Badge key={i} variant="secondary" className="font-mono text-[10px] text-muted-foreground border-border/50">
                            {ioc}
                          </Badge>
                        ))}
                        {pattern.indicators.length > 3 && (
                          <Badge variant="secondary" className="font-mono text-[10px] text-muted-foreground border-border/50">
                            +{pattern.indicators.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-0 border-t border-border/50 mt-auto px-6 py-4 bg-secondary/10 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Network className="h-3 w-3" />
                    {pattern.affectedInstitutions} hits
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground">
                    {new Date(pattern.detectedAt).toISOString().split('T')[0]}
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
