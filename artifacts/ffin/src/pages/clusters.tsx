import { AppLayout } from "@/components/layout/app-layout";
import { useListFraudClusters, getListFraudClustersQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Network, Activity, Users, AlertTriangle, ShieldCheck } from "lucide-react";

const riskColors: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
};

export default function Clusters() {
  const { data: clusters, isLoading } = useListFraudClusters({ query: { queryKey: getListFraudClustersQueryKey() } });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Fraud Clusters</h1>
          <p className="text-muted-foreground mt-1">Autonomous identification of coordinated fraud rings and networks.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="bg-card border-border">
                <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
                <CardContent><Skeleton className="h-32 w-full" /></CardContent>
              </Card>
            ))
          ) : (
            clusters?.map((cluster) => (
              <Card key={cluster.id} className="bg-card border-border shadow-md overflow-hidden flex flex-col group relative">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Network className="h-24 w-24 text-primary" />
                </div>
                
                <CardHeader className="pb-2 z-10">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className={`uppercase font-mono text-[10px] py-0 ${riskColors[cluster.riskLevel]}`}>
                      {cluster.riskLevel} Risk
                    </Badge>
                    <Badge variant="outline" className={`uppercase font-mono text-[10px] py-0 ${
                      cluster.status === 'active' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                      cluster.status === 'monitoring' ? 'bg-primary/10 text-primary border-primary/20' :
                      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                    }`}>
                      {cluster.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl leading-tight">{cluster.name}</CardTitle>
                  <p className="text-sm text-muted-foreground font-mono">{cluster.patternType.replace(/_/g, ' ')}</p>
                </CardHeader>

                <CardContent className="z-10 flex-1">
                  <p className="text-sm mb-6 mt-2 line-clamp-2">{cluster.description || "No description provided."}</p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-secondary/50 rounded-lg p-3 border border-border">
                      <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <Users className="h-3 w-3" /> Members
                      </div>
                      <div className="text-xl font-bold font-mono">{cluster.memberCount}</div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3 border border-border">
                      <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <Activity className="h-3 w-3" /> AI Confidence
                      </div>
                      <div className="text-xl font-bold font-mono text-primary">{cluster.aiConfidence}%</div>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="bg-secondary/20 border-t border-border py-3 z-10 flex justify-between text-xs text-muted-foreground">
                  <div>Detected: {new Date(cluster.firstDetected).toLocaleDateString()}</div>
                  <div className="flex items-center gap-1">
                    {cluster.status === 'active' ? <AlertTriangle className="h-3 w-3 text-destructive" /> : <ShieldCheck className="h-3 w-3 text-emerald-500" />}
                    Last act: {new Date(cluster.lastActivity).toLocaleDateString()}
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
