export default function PortalInternalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-body">
      {children}
    </div>
  );
}
