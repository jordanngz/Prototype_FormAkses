using System;

namespace FormAcces.Domain.Entities
{
    public class User
    {
        public int Id { get; set; }
        public string Nik { get; set; } = string.Empty;
        public string Nama { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty; // Karyawan, Sekretaris, Direktur, AppSupport
    }
}
