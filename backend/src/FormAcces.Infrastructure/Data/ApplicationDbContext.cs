using Microsoft.EntityFrameworkCore;
using FormAcces.Domain.Entities;

namespace FormAcces.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Submission> Submissions { get; set; }
        public DbSet<ApprovalTrail> ApprovalTrails { get; set; }
        public DbSet<ItTicket> ItTickets { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Seed initial data for testing
            modelBuilder.Entity<User>().HasData(
                new User { Id = 1, Nik = "it", Nama = "IT Admin", Role = "AppSupport", PasswordHash = "admin" },
                new User { Id = 2, Nik = "sekretaris", Nama = "Sekretaris", Role = "Sekretaris", PasswordHash = "admin" },
                new User { Id = 3, Nik = "dg_uker", Nama = "Direktur Group Unit Kerja", Role = "DirekturGroupUnitKerja", PasswordHash = "admin" },
                new User { Id = 4, Nik = "karyawan", Nama = "Karyawan", Role = "Karyawan", PasswordHash = "admin" },
                new User { Id = 5, Nik = "de_uker", Nama = "Direktur Eksekutif Unit Kerja", Role = "DirekturEksekutifUnitKerja", PasswordHash = "admin" },
                new User { Id = 6, Nik = "dg_sdm", Nama = "Direktur Group SDM", Role = "DirekturGroupSDM", PasswordHash = "admin" },
                new User { Id = 7, Nik = "kadiv_opsti", Nama = "Kadiv Ops TI", Role = "KadivOpsTI", PasswordHash = "admin" },
                new User { Id = 8, Nik = "dg_pot", Nama = "Direktur Group POT", Role = "DirekturGroupPOT", PasswordHash = "admin" },
                new User { Id = 9, Nik = "dg", Nama = "dg", Role = "dg", PasswordHash = "admin" },
                new User { Id = 10, Nik = "dg_khusus", Nama = "DG Khusus (Bypass IT)", Role = "DGKhusus", PasswordHash = "admin" }
                );
        }
    }
}
