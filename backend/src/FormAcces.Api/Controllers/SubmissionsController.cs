using Microsoft.AspNetCore.Mvc;
using FormAcces.Infrastructure.Data;
using FormAcces.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;

namespace FormAcces.Api.Controllers
{
    [ApiController]
    [Route("submissions")]
    public class SubmissionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SubmissionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        public class CreateSubmissionReq 
        { 
            public string TipeLayanan { get; set; } = string.Empty; 
            public string Deskripsi { get; set; } = string.Empty;
            public string NamaPemohon { get; set; } = string.Empty;
            public string Nik { get; set; } = string.Empty;
            public string Group { get; set; } = string.Empty;
            public string JenisPermintaan { get; set; } = string.Empty;
            public DateTime? TanggalMulai { get; set; }
            public DateTime? TanggalSelesai { get; set; }
            public IFormFile? LampiranNd { get; set; }
        }

        [HttpPost]
        [EnableRateLimiting("FormSubmissionPolicy")] 
        public async Task<IActionResult> Create([FromForm] CreateSubmissionReq request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.Name);
            int userId = 4; // Default to Karyawan (Id: 4) for public submissions
            if (!string.IsNullOrEmpty(userIdStr) && int.TryParse(userIdStr, out int parsedId)) {
                userId = parsedId;
            }

            var newKode = "REQ-" + DateTime.Now.Year + "-" + Guid.NewGuid().ToString().Substring(0, 4).ToUpper();
            
            string? lampiranUrl = null;
            if (request.LampiranNd != null && request.LampiranNd.Length > 0)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(request.LampiranNd.FileName);
                var filePath = Path.Combine(uploadsFolder, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await request.LampiranNd.CopyToAsync(stream);
                }
                lampiranUrl = $"/uploads/{fileName}";
            }
            
            var submission = new Submission
            {
                KodePengajuan = newKode,
                UserId = userId,
                TipeLayanan = request.TipeLayanan,
                Deskripsi = request.Deskripsi,
                NamaPemohon = request.NamaPemohon,
                Nik = request.Nik,
                Group = request.Group,
                JenisPermintaan = request.JenisPermintaan,
                TanggalMulai = request.TanggalMulai,
                TanggalSelesai = request.TanggalSelesai,
                LampiranNdUrl = lampiranUrl,
                Status = "PENDING_SEKRETARIS"
            };

            _context.Submissions.Add(submission);
            await _context.SaveChangesAsync();

            return Ok(new { kodePengajuan = newKode, status = "Success" });
        }

        [HttpGet("{kode}/tracking")]
        public async Task<IActionResult> Tracking(string kode)
        {
            var submission = await _context.Submissions
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.KodePengajuan == kode);
                
            if (submission == null) return NotFound();

            var trails = await _context.ApprovalTrails
                .Include(a => a.Approver)
                .Where(a => a.SubmissionId == submission.Id)
                .OrderBy(a => a.Tanggal)
                .Select(a => new { a.Status, a.Catatan, a.Tanggal, Approver = a.Approver.Nama })
                .ToListAsync();

            var ticket = await _context.ItTickets
                .Include(t => t.Executor)
                .FirstOrDefaultAsync(t => t.SubmissionId == submission.Id);

            return Ok(new
            {
                submission.KodePengajuan,
                submission.TipeLayanan,
                submission.Deskripsi,
                submission.Nik,
                submission.Group,
                submission.JenisPermintaan,
                submission.TanggalMulai,
                submission.TanggalSelesai,
                submission.LampiranNdUrl,
                submission.Status,
                submission.TanggalPengajuan,
                Requester = string.IsNullOrEmpty(submission.NamaPemohon) ? submission.User.Nama : submission.NamaPemohon,
                Trails = trails,
                Ticket = ticket != null ? new { ticket.CatatanEksekusi, ticket.TanggalSelesai, Executor = ticket.Executor.Nama, BuktiUrl = ticket.BuktiUrl } : null
            });
        }

        [HttpGet("queue/secretary")]
        [Authorize(Roles = "Sekretaris")]
        public async Task<IActionResult> GetSecretaryQueue()
        {
            var list = await _context.Submissions
                .Include(s => s.User)
                .Where(s => s.Status == "PENDING_SEKRETARIS")
                .OrderByDescending(s => s.TanggalPengajuan)
                .Select(s => new { 
                    s.KodePengajuan, s.TipeLayanan, s.Deskripsi, s.TanggalPengajuan, Requester = string.IsNullOrEmpty(s.NamaPemohon) ? s.User.Nama : s.NamaPemohon,
                    s.Nik, s.Group, s.JenisPermintaan, s.TanggalMulai, s.TanggalSelesai, s.LampiranNdUrl,
                    Remarks = _context.ApprovalTrails
                        .Where(a => a.SubmissionId == s.Id)
                        .OrderBy(a => a.Tanggal)
                        .Select(a => new {
                            Nama = a.Approver.Nama,
                            Role = a.Approver.Role,
                            Status = a.Status,
                            Catatan = a.Catatan,
                            Tanggal = a.Tanggal
                        }).ToList()
                })
                .ToListAsync();
            return Ok(list);
        }

        [HttpGet("history")]
        [Authorize]
        public async Task<IActionResult> GetHistory([FromQuery] string search = "", [FromQuery] string filter = "All", [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var query = _context.Submissions.Include(s => s.User).AsQueryable();

            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(s => 
                    s.KodePengajuan.Contains(search) || 
                    (s.NamaPemohon != null && s.NamaPemohon.Contains(search)) ||
                    s.User.Nama.Contains(search) ||
                    (s.Deskripsi != null && s.Deskripsi.Contains(search)) ||
                    (s.TipeLayanan != null && s.TipeLayanan.Contains(search))
                );
            }

            if (filter != "All")
            {
                if (filter == "Disetujui")
                    query = query.Where(s => s.Status == "SELESAI");
                else if (filter == "Ditolak")
                    query = query.Where(s => s.Status == "DITOLAK");
                else if (filter == "Diproses")
                    query = query.Where(s => s.Status != "SELESAI" && s.Status != "DITOLAK");
            }

            var totalItems = await query.CountAsync();
            var totalPages = (int)Math.Ceiling(totalItems / (double)pageSize);

            var list = await query
                .OrderByDescending(s => s.TanggalPengajuan)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(s => new {
                    s.KodePengajuan, 
                    Layanan = s.TipeLayanan, 
                    s.Deskripsi, 
                    Tanggal = s.TanggalPengajuan, 
                    Pemohon = string.IsNullOrEmpty(s.NamaPemohon) ? s.User.Nama : s.NamaPemohon,
                    s.Nik, 
                    s.Group, 
                    s.JenisPermintaan, 
                    s.TanggalMulai, 
                    s.TanggalSelesai, 
                    s.Status,
                    Posisi = s.Status
                })
                .ToListAsync();

            return Ok(new {
                data = list,
                totalPages,
                totalItems
            });
        }
    }
}
