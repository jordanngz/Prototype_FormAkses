using System;

namespace FormAcces.Domain.Entities
{
    public class Submission
    {
        public int Id { get; set; }
        public string KodePengajuan { get; set; } = string.Empty;
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public string TipeLayanan { get; set; } = string.Empty;
        public string Deskripsi { get; set; } = string.Empty;
        public string Status { get; set; } = "PENDING_SEKRETARIS";
        public DateTime TanggalPengajuan { get; set; } = DateTime.UtcNow;
    }
}
