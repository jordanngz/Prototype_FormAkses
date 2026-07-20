export default function PortalInternalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-container flex flex-col">
      {children}
    </div>
  );
}
