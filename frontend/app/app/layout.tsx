import { AppSidebar } from "@/components/app/app-sidebar"
import { ScrollArea } from "@/components/ui/scroll-area"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar />
      <main className="flex flex-1 flex-col overflow-hidden">
        <ScrollArea className="flex-1">
          {children}
        </ScrollArea>
      </main>
    </div>
  )
}
