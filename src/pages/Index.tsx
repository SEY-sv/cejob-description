"use client";

import React, { useState, useEffect } from "react";
import { MadeWithDyad } from "@/components/made-with-dyad";
import OnboardingModal from "@/components/OnboardingModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Users, Calendar, Settings, Beaker, RefreshCw, CheckCircle2, ChevronRight, Info, Eye } from "lucide-react";
import { onboardingService } from "@/services/onboardingService";

const Index = () => {
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeScenario, setActiveScenario] = useState("default");

  const runScenario = (scenario: string) => {
    console.log(`[TestDashboard] Triggering scenario: ${scenario}`);
    onboardingService.setScenario(scenario);
    setActiveScenario(scenario);
    setIsOnboardingComplete(false);
    setRefreshTrigger(prev => prev + 1);
  };

  const triggerModalManually = () => {
    console.log("[TestDashboard] Manually re-triggering modal");
    setRefreshTrigger(prev => prev + 1);
  };

  useEffect(() => {
    // Sync initial scenario
    setActiveScenario(onboardingService.getScenario());
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <OnboardingModal 
        onComplete={() => setIsOnboardingComplete(true)} 
        refreshTrigger={refreshTrigger}
      />

      {/* Testing Dashboard */}
      <div className="fixed bottom-8 left-8 z-50">
        <Card className="w-80 border-none shadow-2xl rounded-3xl overflow-hidden bg-white/90 backdrop-blur-xl border border-slate-200">
          <CardHeader className="bg-slate-900 text-white p-4 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Beaker className="w-4 h-4 text-indigo-400" />
              <CardTitle className="text-xs font-bold uppercase tracking-widest">Test Scenarios</CardTitle>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 text-slate-400 hover:text-white"
              onClick={() => runScenario("reset")}
              title="Reset to Default"
            >
              <RefreshCw className="w-3 h-3" />
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-2">
            <div className="mb-4 p-2 bg-slate-100 rounded-xl flex items-center gap-2">
              <Info className="w-3 h-3 text-slate-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">Active: {activeScenario.replace("_", " ")}</span>
            </div>

            <Button 
              onClick={triggerModalManually}
              variant="outline"
              className="w-full mb-4 border-indigo-200 text-indigo-600 hover:bg-indigo-50 rounded-xl text-xs font-bold flex gap-2 items-center justify-center"
            >
              <Eye className="w-3 h-3" />
              Re-trigger Modal
            </Button>
            
            {[
              { id: "reset", label: "Default (Long JD)", color: "bg-indigo-50 text-indigo-700" },
              { id: "missing_jd", label: "Missing JD", color: "bg-amber-50 text-amber-700" },
              { id: "save_failure", label: "Save Failure", color: "bg-red-50 text-red-700" },
              { id: "already_acknowledged", label: "Already Acknowledged", color: "bg-emerald-50 text-emerald-700" },
              { 
                id: "new_version", 
                label: "Updated Role or Responsibilities - Review Again", 
                description: "Use this option to simulate a promotion, transfer, or role update that requires the employee to review and acknowledge their updated job description again.",
                color: "bg-purple-50 text-purple-700" 
              },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => runScenario(s.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-[1.02] active:scale-95 border-2 ${
                  activeScenario === s.id ? "border-indigo-500 shadow-md" : "border-transparent"
                } ${s.color}`}
              >
                <div>{s.label}</div>
                {s.description && (
                  <div className="mt-1 text-[9px] font-medium opacity-70 leading-tight">
                    {s.description}
                  </div>
                )}
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className={`transition-all duration-700 ${isOnboardingComplete ? "opacity-100 blur-0" : "opacity-40 blur-sm pointer-events-none scale-[0.98]"}`}>
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <LayoutDashboard className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">Cenomi One</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Employee Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isOnboardingComplete && (
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-100 px-3 py-1 flex gap-1.5 items-center">
                <CheckCircle2 className="w-3 h-3" />
                Onboarded
              </Badge>
            )}
            <div className="w-10 h-10 rounded-2xl bg-slate-100 border-2 border-white shadow-sm overflow-hidden">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" alt="User" />
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto p-8">
          <div className="mb-10">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Dashboard</h2>
            <p className="text-slate-500 mt-2 text-lg">Welcome back, Sarah. Here's your operational overview.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Team Members", icon: Users, value: "24", color: "text-blue-600", bg: "bg-blue-50" },
              { title: "Upcoming Events", icon: Calendar, value: "3", color: "text-purple-600", bg: "bg-purple-50" },
              { title: "Pending Tasks", icon: LayoutDashboard, value: "12", color: "text-amber-600", bg: "bg-amber-50" },
              { title: "System Status", icon: Settings, value: "Optimal", color: "text-emerald-600", bg: "bg-emerald-50" },
            ].map((stat, i) => (
              <Card key={i} className="border-none shadow-sm hover:shadow-xl transition-all duration-300 rounded-[2rem] overflow-hidden group">
                <CardHeader className="pb-2">
                  <div className={`${stat.bg} w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <stat.icon className={`${stat.color} w-7 h-7`} />
                  </div>
                  <CardTitle className="text-xs font-bold uppercasetracking-widest text-slate-400">{stat.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-black text-slate-900">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-none shadow-sm rounded-[2.5rem] p-10 bg-white">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-slate-900">Recent Activity</h3>
                <Button variant="ghost" className="text-indigo-600 font-bold">View All</Button>
              </div>
              <div className="space-y-8">
                {[
                  { title: "Q3 Strategy Review", time: "2 hours ago", dept: "Retail Excellence" },
                  { title: "New Store Opening: Riyadh Park", time: "5 hours ago", dept: "Operations" },
                  { title: "Inventory Audit Complete", time: "Yesterday", dept: "Logistics" },
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 items-center p-4 rounded-3xl hover:bg-slate-50 transition-colors">
                    <div className="w-3 h-3 rounded-full bg-indigo-500 shadow-lg shadow-indigo-200" />
                    <div className="flex-1">
                      <p className="text-slate-900 font-bold text-lg">{item.title}</p>
                      <p className="text-sm text-slate-400 font-medium">{item.time} • {item.dept}</p>
                    </div>
                    <ChevronRight className="text-slate-300" />
                  </div>
                ))}
              </div>
            </Card>
            
            <Card className="border-none shadow-2xl rounded-[2.5rem] p-10 bg-indigo-600 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
              <div className="relative z-10">
                <h3 className="text-2xl font-black mb-3">Quick Actions</h3>
                <p className="text-indigo-100 font-medium mb-8">Streamline your daily workflow.</p>
                <div className="space-y-4">
                  {[
                    "Request Time Off",
                    "Submit Expense Report",
                    "View Benefits Portal",
                    "Access Training Hub"
                  ].map((action, i) => (
                    <button key={i} className="w-full py-4 px-6 bg-white/10 hover:bg-white/20 rounded-2xl text-sm font-bold transition-all text-left border border-white/5 hover:translate-x-2">
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
      
      <MadeWithDyad />
    </div>
  );
};

export default Index;