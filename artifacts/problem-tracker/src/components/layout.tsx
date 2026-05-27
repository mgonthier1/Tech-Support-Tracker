import { Link, useLocation } from "wouter";
import { LayoutDashboard, ListTodo, PlusCircle, Wrench, Activity } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider,
  SidebarFooter
} from "@/components/ui/sidebar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: health, isLoading } = useHealthCheck();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/20">
        <Sidebar>
          <SidebarHeader className="border-b border-border/50 py-4 px-4 flex flex-row items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <Wrench className="w-5 h-5" />
            </div>
            <span className="font-display font-semibold tracking-tight text-lg">Problem Tracker</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/"}>
                      <Link href="/">
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        <span>Dashboard</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/problems"}>
                      <Link href="/problems">
                        <ListTodo className="w-4 h-4 mr-2" />
                        <span>All Problems</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/problems/new"}>
                      <Link href="/problems/new">
                        <PlusCircle className="w-4 h-4 mr-2" />
                        <span>New Problem</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-border/50 p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Activity className="w-4 h-4" />
              <span>System Status: </span>
              {isLoading ? (
                <span className="animate-pulse">Checking...</span>
              ) : health?.status === 'ok' ? (
                <span className="text-emerald-500 font-medium flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online</span>
              ) : (
                <span className="text-destructive font-medium flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-destructive" /> Offline</span>
              )}
            </div>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
