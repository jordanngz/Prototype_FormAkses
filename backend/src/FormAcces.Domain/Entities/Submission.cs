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
        
        public string NamaPemohon { get; set; } = string.Empty;
        public string Nik { get; set; } = string.Empty;
        public string Group { get; set; } = string.Empty;
        public string JenisPermintaan { get; set; } = string.Empty;
        public string? LampiranNdUrl { get; set; }
        public DateTime? TanggalMulai { get; set; }
        public DateTime? TanggalSelesai { get; set; }
        
        public string Status { get; set; } = "PENDING_SEKRETARIS";
        public DateTime TanggalPengajuan { get; set; } = DateTime.UtcNow;
    }
}
