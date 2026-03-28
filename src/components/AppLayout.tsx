import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Blob 1 — top right purple */}
      <div
        className="absolute rounded-full blur-3xl opacity-[0.07] animate-float-slow"
        style={{
          width: "600px",
          height: "600px",
          top: "-120px",
          right: "-100px",
          background: "radial-gradient(circle, hsl(271 80% 64%), hsl(250 80% 55%))",
        }}
      />
      {/* Blob 2 — bottom left blue */}
      <div
        className="absolute rounded-full blur-3xl opacity-[0.06] animate-float-medium"
        style={{
          width: "500px",
          height: "500px",
          bottom: "-100px",
          left: "-80px",
          background: "radial-gradient(circle, hsl(217 91% 55%), hsl(200 90% 48%))",
        }}
      />
      {/* Blob 3 — center indigo */}
      <div
        className="absolute rounded-full blur-3xl opacity-[0.04] animate-float-fast"
        style={{
          width: "400px",
          height: "400px",
          top: "40%",
          left: "40%",
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, hsl(239 84% 67%), hsl(260 70% 55%))",
        }}
      />
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full relative">
        <AnimatedBackground />
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 relative z-10">
          <header className="h-14 flex items-center border-b border-border/50 px-4 shrink-0 bg-background/60 backdrop-blur-md sticky top-0 z-20">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
          </header>
          <main className="flex-1 overflow-auto scrollbar-thin">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
