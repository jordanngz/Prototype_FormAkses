using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace FormAcces.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateDirectorRoles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "Nama", "Nik", "Role" },
                values: new object[] { "Direktur Group Unit Kerja", "dg_uker", "DirekturGroupUnitKerja" });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "Nama", "Nik", "PasswordHash", "Role" },
                values: new object[,]
                {
                    { 5, "Direktur Eksekutif Unit Kerja", "de_uker", "admin", "DirekturEksekutifUnitKerja" },
                    { 6, "Direktur Group SDM", "dg_sdm", "admin", "DirekturGroupSDM" },
                    { 7, "Kadiv Ops TI", "kadiv_opsti", "admin", "KadivOpsTI" },
                    { 8, "Direktur Group POT", "dg_pot", "admin", "DirekturGroupPOT" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "Nama", "Nik", "Role" },
                values: new object[] { "Direktur", "direktur", "Direktur" });
        }
    }
}
