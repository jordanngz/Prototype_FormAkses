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
                .Select(s => new { s.KodePengajuan, s.TipeLayanan, s.TanggalPengajuan, Requester = s.User.Nama, s.Deskripsi })
                .ToListAsync();
            return Ok(list);
        }

        public class ResolveReq { public string CatatanEksekusi { get; set; } = string.Empty; }

        [HttpPost("{kode}/resolve")]
        [Authorize(Roles = "AppSupport")]
        public async Task<IActionResult> ResolveTicket(string kode, [FromBody] ResolveReq request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.Name);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var submission = await _context.Submissions.FirstOrDefaultAsync(s => s.KodePengajuan == kode);
            if (submission == null) return NotFound();
            if (submission.Status != "PROSES_IT") return BadRequest("Not in IT queue");

            var ticket = new ItTicket
            {
                SubmissionId = submission.Id,
                ExecutorId = userId,
                CatatanEksekusi = request.CatatanEksekusi
            };
            _context.ItTickets.Add(ticket);

            submission.Status = "SELESAI";
            await _context.SaveChangesAsync();

            return Ok(new { message = "Ticket resolved successfully" });
        }
    }
}
