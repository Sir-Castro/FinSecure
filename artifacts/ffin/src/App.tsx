import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Blacklist from "@/pages/blacklist";
import Patterns from "@/pages/patterns";
import Alerts from "@/pages/alerts";
import Clusters from "@/pages/clusters";
import Institutions from "@/pages/institutions";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/blacklist" component={Blacklist} />
      <Route path="/patterns" component={Patterns} />
      <Route path="/alerts" component={Alerts} />
      <Route path="/clusters" component={Clusters} />
      <Route path="/institutions" component={Institutions} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
