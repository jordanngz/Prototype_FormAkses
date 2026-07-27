using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FormAcces.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSubmissionDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Group",
                table: "Submissions",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "JenisPermintaan",
                table: "Submissions",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "LampiranNdUrl",
                table: "Submissions",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "Nik",
                table: "Submissions",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<DateTime>(
                name: "TanggalMulai",
                table: "Submissions",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "TanggalSelesai",
                table: "Submissions",
                type: "datetime(6)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Group",
                table: "Submissions");

            migrationBuilder.DropColumn(
                name: "JenisPermintaan",
                table: "Submissions");

            migrationBuilder.DropColumn(
                name: "LampiranNdUrl",
                table: "Submissions");

            migrationBuilder.DropColumn(
                name: "Nik",
                table: "Submissions");

            migrationBuilder.DropColumn(
                name: "TanggalMulai",
                table: "Submissions");

            migrationBuilder.DropColumn(
                name: "TanggalSelesai",
                table: "Submissions");
        }
    }
}
