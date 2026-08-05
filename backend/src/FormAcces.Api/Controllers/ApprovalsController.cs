using Microsoft.AspNetCore.Mvc;
using FormAcces.Infrastructure.Data;
using FormAcces.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace FormAcces.Api.Controllers
{
    [ApiController]
    [Route("approvals")]
    public class ApprovalsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ApprovalsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("queue")]
        [Authorize(Roles = "Sekretaris,sekre,DirekturGroupUnitKerja,dg_uker,DirekturEksekutifUnitKerja,de_uker,de,DirekturGroupSDM,dg_sdm,KadivOpsTI,kadiv_opsti,kadiv_ops_ti,DirekturGroupPOT,dg_pot,dg,DGKhusus")]
        public async Task<IActionResult> GetDirectorQueue()
        {
            var role = User.FindFirstValue(ClaimTypes.Role);
            var list = await _context.Submissions
                .Include(s => s.User)
                .Where(s => s.Status != "DITOLAK") // Directors can see all active submissions
                .OrderByDescending(s => s.TanggalPengajuan)
                .Select(s => new { 
                    s.KodePengajuan, s.TipeLayanan, s.TanggalPengajuan, Requester = string.IsNullOrEmpty(s.NamaPemohon) ? s.User.Nama : s.NamaPemohon, s.Deskripsi, s.Status,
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

        [HttpGet("sekretaris-queue")]
        [Authorize(Roles = "Sekretaris")]
        public async Task<IActionResult> GetSecretaryQueue()
        {
            var list = await _context.Submissions
                .Include(s => s.User)
                .Where(s => s.Status == "PENDING_SEKRETARIS")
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

        public class DecisionReq { public string Status { get; set; } = string.Empty; public string Catatan { get; set; } = string.Empty; }

        [HttpPost("{kode}/decision")]
        [Authorize(Roles = "Sekretaris,sekre,DirekturGroupUnitKerja,dg_uker,DirekturEksekutifUnitKerja,de_uker,de,DirekturGroupSDM,dg_sdm,KadivOpsTI,kadiv_opsti,kadiv_ops_ti,DirekturGroupPOT,dg_pot,dg,DGKhusus")]
        public async Task<IActionResult> MakeDecision(string kode, [FromBody] DecisionReq request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.Name);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var role = User.FindFirstValue(ClaimTypes.Role);

            var submission = await _context.Submissions.FirstOrDefaultAsync(s => s.KodePengajuan == kode);
            if (submission == null) return NotFound();

            // Ponytail ultra: no strict queue checking. Any authorized role can approve the current step.

            var trail = new ApprovalTrail
            {
                SubmissionId = submission.Id,
                ApproverId = userId,
                Status = request.Status, // APPROVED or REJECTED
                Catatan = request.Catatan
            };
            _context.ApprovalTrails.Add(trail);

            if (request.Status == "REJECTED")
            {
                submission.Status = "DITOLAK";
            }
            else
            {
                if (role == "dg" || role == "DGKhusus") submission.Status = "PROSES_IT";
                else if (submission.Status == "PENDING_SEKRETARIS") submission.Status = "PENDING_DG_UKER";
                else if (submission.Status == "PENDING_DG_UKER") submission.Status = "PENDING_DE_UKER";
                else if (submission.Status == "PENDING_DE_UKER") submission.Status = "PENDING_DG_SDM";
                else if (submission.Status == "PENDING_DG_SDM") submission.Status = "PENDING_KADIV_OPSTI";
                else if (submission.Status == "PENDING_KADIV_OPSTI") submission.Status = "PENDING_DG_POT";
                else if (submission.Status == "PENDING_DG_POT") submission.Status = "PROSES_IT";
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Decision saved successfully" });
        }
    }
}
