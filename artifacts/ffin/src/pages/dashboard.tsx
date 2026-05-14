import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import {
  useGetDashboardSummary,
  useGetThreatTrends,
  useGetRiskBreakdown,
  useGetTopPatterns,
  useListThreatAlerts,
  getGetDashboardSummaryQueryKey,
  getGetThreatTrendsQueryKey,
  getGetRiskBreakdownQueryKey,
  getGetTopPatternsQueryKey,
  getListThreatAlertsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldAlert, AlertTriangle, Activity, Database, Crosshair, Network, ArrowUpRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const RISK_COLORS: Record<string, string> = {
  critical: "hsl(var(--destructive))",
  high: "hsl(var(--primary))",
  medium: "hsl(43 96% 58% / 0.6)",
  low: "hsl(var(--muted-foreground))"
};

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });
  const { data: trends, isLoading: loadingTrends } = useGetThreatTrends({ query: { queryKey: getGetThreatTrendsQueryKey() } });
  const { data: breakdown, isLoading: loadingBreakdown } = useGetRiskBreakdown({ query: { queryKey: getGetRiskBreakdownQueryKey() } });
  const { data: topPatterns, isLoading: loadingPatterns } = useGetTopPatterns({ query: { queryKey: getGetTopPatternsQueryKey() } });
  const { data: alerts, isLoading: loadingAlerts } = useListThreatAlerts({ status: 'open' }, { query: { queryKey: getListThreatAlertsQueryKey({ status: 'open' }) } });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
            <p className="text-muted-foreground mt-1">Real-time threat intelligence overview.</p>
          </div>
          <div className="text-xs font-mono bg-secondary px-3 py-1.5 rounded-md border border-border flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            SYSTEM ONLINE
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard 
            title="Total Blacklist Entries" 
            value={summary?.totalBlacklistEntries} 
            loading={loadingSummary} 
            icon={Database} 
          />
          <KpiCard 
            title="Active Threat Alerts" 
            value={summary?.activeAlerts} 
            loading={loadingSummary} 
            icon={AlertTriangle} 
            trend="+12%"
            alert
          />
          <KpiCard 
            title="Fraud Patterns Shared" 
            value={summary?.fraudPatternsShared} 
            loading={loadingSummary} 
            icon={Crosshair} 
          />
          <KpiCard 
            title="AI Clusters Detected" 
            value={summary?.aiClustersDetected} 
            loading={loadingSummary} 
            icon={Network} 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart Area */}
          <Card className="lg:col-span-2 bg-card border-border shadow-md">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Threat Velocity (30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingTrends ? (
                <Skeleton className="w-full h-[300px]" />
              ) : (
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Area type="monotone" dataKey="alerts" stroke="hsl(var(--destructive))" strokeWidth={2} fillOpacity={1} fill="url(#colorAlerts)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Risk Breakdown */}
          <Card className="bg-card border-border shadow-md">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingBreakdown ? (
                <Skeleton className="w-full h-[300px]" />
              ) : (
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={breakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                      >
                        {breakdown?.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={`hsl(var(--chart-${(index % 5) + 1}))`} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Live Alerts Feed */}
          <Card className="bg-card border-border shadow-md flex flex-col h-[400px]">
            <CardHeader className="border-b border-border pb-4 mb-0 flex-shrink-0">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-destructive" />
                  Live Alert Feed
                </CardTitle>
                <Badge variant="outline" className="font-mono bg-destructive/10 text-destructive border-destructive/20">LIVE</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto flex-1">
              {loadingAlerts ? (
                <div className="p-4 space-y-4">
                  {[1,2,3,4].map(i => <Skeleton key={i} className="w-full h-16" />)}
                </div>
              ) : alerts?.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                  <ShieldAlert className="h-8 w-8 mb-2 opacity-50" />
                  <p>No active alerts</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {alerts?.slice(0, 10).map((alert) => (
                    <div key={alert.id} className="p-4 hover:bg-secondary/50 transition-colors cursor-pointer group">
                      <div className="flex justify-between items-start mb-1">
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${alert.severity === 'critical' ? 'bg-destructive animate-pulse' : 'bg-primary'}`} />
                          <span className="font-semibold text-sm group-hover:text-primary transition-colors">{alert.title}</span>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono">{new Date(alert.detectedAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1 ml-4">{alert.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Patterns */}
          <Card className="bg-card border-border shadow-md flex flex-col h-[400px]">
            <CardHeader className="border-b border-border pb-4 mb-0 flex-shrink-0">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Crosshair className="h-5 w-5 text-primary" />
                Emerging Threat Vectors
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto flex-1">
              {loadingPatterns ? (
                <div className="p-4 space-y-4">
                  {[1,2,3,4].map(i => <Skeleton key={i} className="w-full h-16" />)}
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {topPatterns?.map((pattern) => (
                    <div key={pattern.id} className="p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
                      <div>
                        <div className="font-semibold text-sm mb-1">{pattern.name}</div>
                        <div className="flex items-center gap-2 text-xs">
                          <Badge variant="secondary" className="font-mono text-[10px] px-1 py-0">{pattern.category.replace('_', ' ')}</Badge>
                          <span className="text-muted-foreground">Confidence: {pattern.confidence}%</span>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

function KpiCard({ title, value, loading, icon: Icon, trend, alert }: any) {
  return (
    <Card className="bg-card border-border shadow-sm">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold font-mono tracking-tight ${alert ? 'text-destructive' : 'text-foreground'}`}>
                  {value?.toLocaleString() || 0}
                </span>
                {trend && (
                  <span className="text-xs font-medium text-destructive">{trend}</span>
                )}
              </div>
            )}
          </div>
          <div className={`p-3 rounded-lg ${alert ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
