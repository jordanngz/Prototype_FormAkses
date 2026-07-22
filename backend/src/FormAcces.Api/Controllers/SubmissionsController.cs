using Microsoft.AspNetCore.Mvc;
using FormAcces.Infrastructure.Data;
using FormAcces.Domain.Entities;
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

        public class CreateSubmissionReq { public string TipeLayanan { get; set; } = string.Empty; public string Deskripsi { get; set; } = string.Empty; }

        [HttpPost]
        [EnableRateLimiting("FormSubmissionPolicy")] 
        public async Task<IActionResult> Create([FromBody] CreateSubmissionReq request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.Name);
            int userId = 4; // Default to Karyawan (Id: 4) for public submissions
            if (!string.IsNullOrEmpty(userIdStr) && int.TryParse(userIdStr, out int parsedId)) {
                userId = parsedId;
            }

            var newKode = "REQ-" + DateTime.Now.Year + "-" + Guid.NewGuid().ToString().Substring(0, 4).ToUpper();
            
            var submission = new Submission
            {
                KodePengajuan = newKode,
                UserId = userId,
                TipeLayanan = request.TipeLayanan,
                Deskripsi = request.Deskripsi,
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
                submission.Status,
                submission.TanggalPengajuan,
                Requester = submission.User.Nama,
                Trails = trails,
                Ticket = ticket != null ? new { ticket.CatatanEksekusi, ticket.TanggalSelesai, Executor = ticket.Executor.Nama } : null
            });
        }

        [HttpGet("queue/secretary")]
        [Authorize(Roles = "Sekretaris")]
        public async Task<IActionResult> GetSecretaryQueue()
        {
            var list = await _context.Submissions
                .Include(s => s.User)
                .Where(s => s.Status == "PENDING_SEKRETARIS")
                .Select(s => new { s.KodePengajuan, s.TipeLayanan, s.TanggalPengajuan, Requester = s.User.Nama })
                .ToListAsync();
            return Ok(list);
        }
    }
}
