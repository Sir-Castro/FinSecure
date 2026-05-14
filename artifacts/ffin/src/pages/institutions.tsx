import { AppLayout } from "@/components/layout/app-layout";
import { useListInstitutions, getListInstitutionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Shield, Globe, ShieldAlert } from "lucide-react";

export default function Institutions() {
  const { data: institutions, isLoading } = useListInstitutions({ query: { queryKey: getListInstitutionsQueryKey() } });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Network Directory</h1>
            <p className="text-muted-foreground mt-1">Institutions actively collaborating in the FFIN network.</p>
          </div>
          <div className="flex gap-4">
            <div className="text-center px-4 py-2 bg-secondary rounded-lg border border-border">
              <div className="text-2xl font-bold text-primary font-mono">{institutions?.length || 0}</div>
              <div className="text-[10px] uppercase text-muted-foreground font-semibold">Active Nodes</div>
            </div>
            <div className="text-center px-4 py-2 bg-secondary rounded-lg border border-border">
              <div className="text-2xl font-bold text-foreground font-mono">
                {institutions?.reduce((acc, curr) => acc + (curr.threatsPrevented || 0), 0).toLocaleString() || 0}
              </div>
              <div className="text-[10px] uppercase text-muted-foreground font-semibold">Threats Stopped</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="bg-card border-border"><CardContent className="p-6"><Skeleton className="h-12 w-12 rounded mb-4" /><Skeleton className="h-6 w-3/4 mb-2" /><Skeleton className="h-4 w-1/2" /></CardContent></Card>
            ))
          ) : (
            institutions?.map((inst) => (
              <Card key={inst.id} className="bg-card border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded bg-secondary flex items-center justify-center border border-border text-muted-foreground">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <Badge variant="outline" className={`text-[10px] uppercase py-0 ${
                      inst.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                      'bg-muted text-muted-foreground'
                    }`}>
                      {inst.status}
                    </Badge>
                  </div>
                  
                  <h3 className="font-bold text-lg leading-tight mb-1 truncate">{inst.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                    <span className="capitalize">{inst.type.replace('_', ' ')}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 uppercase font-mono"><Globe className="h-3 w-3" /> {inst.country}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border/50">
                    <div>
                      <div className="text-[10px] uppercase text-muted-foreground mb-1">Contributions</div>
                      <div className="font-mono text-sm font-semibold text-foreground flex items-center gap-1.5">
                        <ShieldAlert className="h-3 w-3 text-primary" /> {inst.contributionCount.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase text-muted-foreground mb-1">Prevented</div>
                      <div className="font-mono text-sm font-semibold text-foreground flex items-center gap-1.5">
                        <Shield className="h-3 w-3 text-emerald-500" /> {(inst.threatsPrevented || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
