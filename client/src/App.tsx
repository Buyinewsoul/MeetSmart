import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Meetings from "@/pages/Meetings";
import Meeting from "@/pages/Meeting";
import RecordMeeting from "@/pages/RecordMeeting";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import { useState } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/meetings" component={Meetings} />
      <Route path="/meetings/:id" component={Meeting} />
      <Route path="/record" component={RecordMeeting} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [user] = useState({
    name: "Sarah Johnson",
    email: "sarah@example.com",
    avatar: "https://randomuser.me/api/portraits/women/24.jpg",
  });

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex h-screen bg-neutral-background text-neutral-text">
          <Sidebar user={user} />
          <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
            <Router />
          </main>
          <MobileNav />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
