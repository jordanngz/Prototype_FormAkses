using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FormAcces.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddDGKhususUser : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "Nama", "Role" },
                values: new object[] { "dg", "dg" });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "Nama", "Nik", "PasswordHash", "Role" },
                values: new object[] { 10, "DG Khusus (Bypass IT)", "dg_khusus", "admin", "DGKhusus" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "Nama", "Role" },
                values: new object[] { "Direktur Group POT", "DirekturGroupPOT" });
        }
    }
}
