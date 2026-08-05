using Microsoft.AspNetCore.Mvc;
using FormAcces.Infrastructure.Data;
using FormAcces.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace FormAcces.Api.Controllers
{
    [ApiController]
    [Route("tickets")]
    public class TicketsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TicketsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("queue")]
        [Authorize(Roles = "AppSupport")]
        public async Task<IActionResult> GetITQueue()
        {
            var list = await _context.Submissions
                .Include(s => s.User)
                .Where(s => s.Status == "PROSES_IT")
                .OrderByDescending(s => s.TanggalPengajuan)
                .Select(s => new { 
                    s.KodePengajuan, s.TipeLayanan, s.TanggalPengajuan, Requester = string.IsNullOrEmpty(s.NamaPemohon) ? s.User.Nama : s.NamaPemohon, s.Deskripsi,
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

        public class ResolveReq 
        { 
            public string CatatanEksekusi { get; set; } = string.Empty; 
            public IFormFile? BuktiFile { get; set; }
        }

        [HttpPost("{kode}/resolve")]
        [Authorize(Roles = "AppSupport")]
        public async Task<IActionResult> ResolveTicket(string kode, [FromForm] ResolveReq request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.Name);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var submission = await _context.Submissions.FirstOrDefaultAsync(s => s.KodePengajuan == kode);
            if (submission == null) return NotFound();
            if (submission.Status != "PROSES_IT") return BadRequest("Not in IT queue");

            string? buktiUrl = null;
            if (request.BuktiFile != null && request.BuktiFile.Length > 0)
            {
                var fileName = $"{kode}_bukti_{DateTime.UtcNow.Ticks}{Path.GetExtension(request.BuktiFile.FileName)}";
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);
                
                var filePath = Path.Combine(uploadsFolder, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await request.BuktiFile.CopyToAsync(stream);
                }
                buktiUrl = $"/uploads/{fileName}";
            }

            var ticket = new ItTicket
            {
                SubmissionId = submission.Id,
                ExecutorId = userId,
                CatatanEksekusi = request.CatatanEksekusi,
                BuktiUrl = buktiUrl
            };
            _context.ItTickets.Add(ticket);

            submission.Status = "SELESAI";
            await _context.SaveChangesAsync();

            return Ok(new { message = "Ticket resolved successfully" });
        }
    }
}
