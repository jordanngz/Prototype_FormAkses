using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FormAcces.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class updateseederuser : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "Nama", "Nik", "PasswordHash", "Role" },
                values: new object[] { 9, "Direktur Group POT", "dg", "admin", "DirekturGroupPOT" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 9);
        }
    }
}
