import { Link, useLocation } from "wouter";
import { 
  ShieldAlert, 
  Activity, 
  Database, 
  Network, 
  Building2,
  Menu,
  Bell,
  Search,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Command Center", icon: Activity },
  { href: "/alerts", label: "Live Alerts", icon: Bell },
  { href: "/blacklist", label: "Blacklist", icon: Database },
  { href: "/patterns", label: "Fraud Patterns", icon: Zap },
  { href: "/clusters", label: "AI Clusters", icon: Network },
  { href: "/institutions", label: "Network", icon: Building2 },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border flex flex-col flex-shrink-0 bg-card z-20">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <ShieldAlert className="h-6 w-6 text-primary mr-3" />
          <span className="font-bold text-lg tracking-tight uppercase">FFIN <span className="text-muted-foreground font-normal text-xs ml-2">v2.4.1</span></span>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <item.icon className={`h-4 w-4 mr-3 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded bg-secondary flex items-center justify-center text-xs font-bold border border-border">
              OP
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold">System Operator</span>
              <span className="text-[10px] text-muted-foreground">Clearance Level 4</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 border-b border-border bg-background flex items-center justify-between px-6 flex-shrink-0 z-10">
          <div className="flex items-center flex-1">
            <div className="relative w-96 max-w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search entities, patterns, IP addresses..." 
                className="pl-9 bg-secondary/50 border-secondary h-9 text-sm focus-visible:ring-1"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              NETWORK SECURE
            </div>
            <Button variant="ghost" size="icon" className="text-muted-foreground relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
            </Button>
          </div>
        </header>

        {/* Main scrollable area */}
        <main className="flex-1 overflow-y-auto bg-background p-6">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
