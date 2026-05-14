import { Link } from "wouter";
import { ShieldAlert, ChevronRight, Activity, Database, Lock, Globe, Server } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
      <nav className="fixed top-0 w-full border-b border-border/50 bg-background/80 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg tracking-tight uppercase">FFIN</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground">Documentation</Button>
            <Link href="/dashboard">
              <Button className="font-semibold tracking-wide">Enter Command Center</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="relative px-6 py-24 md:py-32 max-w-7xl mx-auto overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              LIVE THREAT INTELLIGENCE
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
              Stop fraud before it spreads across the network.
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
              An enterprise-grade intelligence operations platform for financial institutions to share, analyze, and neutralize fraud patterns in real-time.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="h-12 px-8 text-base font-semibold">
                  Launch Command Center <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-12 px-8 text-base border-border">
                Request Access
              </Button>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="border-y border-border bg-secondary/30">
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-4xl font-mono font-bold text-primary mb-2">14.2M</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Threats Prevented</div>
            </div>
            <div>
              <div className="text-4xl font-mono font-bold text-foreground mb-2">450+</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Institutions</div>
            </div>
            <div>
              <div className="text-4xl font-mono font-bold text-foreground mb-2">&lt;50ms</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Alert Latency</div>
            </div>
            <div>
              <div className="text-4xl font-mono font-bold text-foreground mb-2">99.9%</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">AI Accuracy</div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Tactical Intelligence Capabilities</h2>
            <p className="text-muted-foreground max-w-2xl text-lg">Our platform provides the necessary tools to identify, cluster, and neutralize complex fraud rings.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl border border-border bg-card/50">
              <Activity className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Real-time Anomaly Detection</h3>
              <p className="text-muted-foreground leading-relaxed">Continuous monitoring of transaction streams with instant alerts for emerging threat vectors and known malicious patterns.</p>
            </div>
            <div className="p-6 rounded-xl border border-border bg-card/50">
              <Database className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Shared Entity Blacklist</h3>
              <p className="text-muted-foreground leading-relaxed">A distributed ledger of compromised accounts, IP addresses, and devices synchronized across all member institutions.</p>
            </div>
            <div className="p-6 rounded-xl border border-border bg-card/50">
              <Globe className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">AI Fraud Clustering</h3>
              <p className="text-muted-foreground leading-relaxed">Advanced machine learning models identify complex synthetic identity rings and mule networks automatically.</p>
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section className="py-24 bg-card border-y border-border">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <Lock className="h-12 w-12 text-primary mx-auto mb-6" />
            <h2 className="text-3xl font-bold tracking-tight mb-6">Bank-Grade Security</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg mb-12">
              Built on a Zero Trust architecture. All intelligence sharing is end-to-end encrypted and strictly compliant with SOC2, GDPR, and ISO 27001 standards.
            </p>
            <div className="flex justify-center gap-8 opacity-50 grayscale">
              <Server className="h-8 w-8" />
              <ShieldAlert className="h-8 w-8" />
              <Lock className="h-8 w-8" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-muted-foreground" />
            <span className="font-bold tracking-tight text-muted-foreground">FFIN</span>
          </div>
          <div className="text-sm text-muted-foreground">
            &copy; 2025 Financial Fraud Intelligence Network. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
