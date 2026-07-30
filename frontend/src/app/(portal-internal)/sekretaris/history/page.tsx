import HistoryApproval from '@/features/history/HistoryApproval';

export default function SekretarisHistoryPage() {
  return (
    <HistoryApproval 
      role="Sekretaris"
      title="Sekretaris Portal"
      subtitle="Riwayat Pengajuan"
      approvalLink="/sekretaris"
    />
  );
}
