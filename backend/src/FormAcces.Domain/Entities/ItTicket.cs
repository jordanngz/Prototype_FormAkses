using System;

namespace FormAcces.Domain.Entities
{
    public class ItTicket
    {
        public int Id { get; set; }
        public int SubmissionId { get; set; }
        public Submission Submission { get; set; } = null!;
        public int ExecutorId { get; set; }
        public User Executor { get; set; } = null!;
        public string CatatanEksekusi { get; set; } = string.Empty;
        public string? BuktiUrl { get; set; }
        public DateTime TanggalSelesai { get; set; } = DateTime.UtcNow;
    }
}
