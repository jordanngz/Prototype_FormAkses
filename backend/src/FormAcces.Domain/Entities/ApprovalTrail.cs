using System;

namespace FormAcces.Domain.Entities
{
    public class ApprovalTrail
    {
        public int Id { get; set; }
        public int SubmissionId { get; set; }
        public Submission Submission { get; set; } = null!;
        public int ApproverId { get; set; }
        public User Approver { get; set; } = null!;
        public string Status { get; set; } = string.Empty; // APPROVED, REJECTED
        public string Catatan { get; set; } = string.Empty;
        public DateTime Tanggal { get; set; } = DateTime.UtcNow;
    }
}
