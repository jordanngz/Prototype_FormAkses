import HistoryApproval from '@/features/history/HistoryApproval';

export default function DirekturHistoryPage() {
  return (
    <HistoryApproval 
      role="DIREKTUR"
      title="Dashboard Direktur"
      subtitle="History Persetujuan"
      approvalLink="/direktur"
    />
  );
}
