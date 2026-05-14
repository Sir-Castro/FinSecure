import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useListThreatAlerts, useUpdateThreatAlert, getListThreatAlertsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, Activity, Database, CheckCircle2, AlertCircle, Clock, ShieldAlert } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const severityColors: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
};

const typeIcons: Record<string, any> = {
  anomaly: Activity,
  pattern_match: AlertTriangle,
  blacklist_hit: Database,
  cluster_alert: Bell,
};

export default function Alerts() {
  const [filter, setFilter] = useState("open");
  const { data: alerts, isLoading } = useListThreatAlerts(
    filter !== "all" ? { status: filter } : {},
    { query: { queryKey: getListThreatAlertsQueryKey(filter !== "all" ? { status: filter } : {}) } }
  );

  const queryClient = useQueryClient();
  const updateMutation = useUpdateThreatAlert();

  const handleStatusChange = (id: number, status: string) => {
    updateMutation.mutate({ id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListThreatAlertsQueryKey() });
      }
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Real-time Alerts</h1>
            <p className="text-muted-foreground mt-1">Live anomalous activity detected across the network.</p>
          </div>
          
          <div className="flex bg-secondary p-1 rounded-lg border border-border">
            <button 
              onClick={() => setFilter("all")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === "all" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilter("open")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === "open" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Open
            </button>
            <button 
              onClick={() => setFilter("investigating")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === "investigating" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Investigating
            </button>
            <button 
              onClick={() => setFilter("resolved")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === "resolved" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Resolved
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="bg-card border-border">
                <CardContent className="p-4 flex gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : alerts?.length === 0 ? (
            <Card className="bg-card border-border border-dashed">
              <CardContent className="py-12 flex flex-col items-center justify-center text-center">
                <ShieldAlert className="h-12 w-12 text-muted-foreground opacity-50 mb-4" />
                <p className="text-lg font-medium text-foreground">No alerts found</p>
                <p className="text-muted-foreground">No active threats matching your current filters.</p>
              </CardContent>
            </Card>
          ) : (
            alerts?.map((alert) => {
              const Icon = typeIcons[alert.type] || AlertCircle;
              return (
                <Card key={alert.id} className="bg-card border-border overflow-hidden group">
                  <div className={`w-1 h-full absolute left-0 top-0 ${
                    alert.severity === 'critical' ? 'bg-destructive' :
                    alert.severity === 'high' ? 'bg-orange-500' :
                    alert.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                  }`} />
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row p-5 gap-5 items-start">
                      <div className={`p-3 rounded-full mt-1 flex-shrink-0 ${severityColors[alert.severity]}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <h3 className="font-bold text-base tracking-tight truncate">{alert.title}</h3>
                          <Badge variant="outline" className={`uppercase font-mono text-[10px] py-0 ${severityColors[alert.severity]}`}>
                            {alert.severity}
                          </Badge>
                          <span className="text-xs text-muted-foreground font-mono ml-auto flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(alert.detectedAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{alert.description}</p>
                        
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="bg-secondary px-2 py-1 rounded border border-border font-mono">
                            Type: {alert.type.replace('_', ' ')}
                          </span>
                          <span className="bg-secondary px-2 py-1 rounded border border-border font-mono">
                            Entities: {alert.affectedEntities}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto md:min-w-[140px] pt-4 md:pt-0 border-t md:border-t-0 border-border">
                        {alert.status === 'open' && (
                          <>
                            <Button size="sm" onClick={() => handleStatusChange(alert.id, 'investigating')} className="w-full">
                              Investigate
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleStatusChange(alert.id, 'resolved')} className="w-full">
                              Mark Resolved
                            </Button>
                          </>
                        )}
                        {alert.status === 'investigating' && (
                          <>
                            <Button size="sm" variant="default" onClick={() => handleStatusChange(alert.id, 'resolved')} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                              <CheckCircle2 className="h-4 w-4 mr-2" /> Resolve
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleStatusChange(alert.id, 'false_positive')} className="w-full">
                              False Positive
                            </Button>
                          </>
                        )}
                        {(alert.status === 'resolved' || alert.status === 'false_positive') && (
                          <div className="flex items-center justify-center md:justify-end gap-2 text-muted-foreground w-full py-2">
                            <CheckCircle2 className="h-4 w-4" />
                            <span className="text-sm capitalize font-medium">{alert.status.replace('_', ' ')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </AppLayout>
  );
}
