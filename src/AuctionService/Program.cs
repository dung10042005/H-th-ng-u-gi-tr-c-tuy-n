using Npgsql;
using System.Text.Json;
var b=WebApplication.CreateBuilder(args);b.Logging.AddConsole();var app=b.Build();string cs=Environment.GetEnvironmentVariable("CONNECTION_STRING")??"Host=localhost;Database=auction;Username=auction;Password=auction_dev_password";
app.MapGet("/health",async()=>{try{await using var c=new NpgsqlConnection(cs);await c.OpenAsync();return Results.Ok(new{trangThai="Hoạt động"});}catch(Exception ex){app.Logger.LogError(ex,"Database health check failed");return Results.StatusCode(503);}});
app.MapGet("/api/auctions",async()=>{await using var c=new NpgsqlConnection(cs);await c.OpenAsync();await using var q=new NpgsqlCommand("SELECT id,product_name,description,seller_id,starting_price,current_price,minimum_increment,starts_at,ends_at,status FROM auctions ORDER BY created_at DESC",c);await using var r=await q.ExecuteReaderAsync();var a=new List<object>();while(await r.ReadAsync())a.Add(new{id=r.GetGuid(0),tenSanPham=r.GetString(1),moTa=r.GetString(2),nguoiBan=r.GetGuid(3),giaKhoiDiem=r.GetDecimal(4),giaHienTai=r.GetDecimal(5),buocGia=r.GetDecimal(6),batDau=r.GetDateTime(7),ketThuc=r.GetDateTime(8),trangThai=r.GetString(9)});return Results.Ok(a);});
app.MapPost("/api/auctions", async (HttpRequest request) =>
{
    Create? x;
    try
    {
        x = await request.ReadFromJsonAsync<Create>();
    }
    catch (JsonException ex)
    {
        app.Logger.LogWarning(ex, "Invalid create auction JSON body");
        return Results.BadRequest(new { thongBao = "Dữ liệu phiên đấu giá không hợp lệ." });
    }

    if (x is null)
        return Results.BadRequest(new { thongBao = "Thiếu dữ liệu phiên đấu giá." });

    var startsAt = x.StartsAt?.ToUniversalTime() ?? DateTime.UtcNow;
    var endsAt = x.EndsAt?.ToUniversalTime() ?? startsAt.AddHours(x.DurationHours);
    if (string.IsNullOrWhiteSpace(x.ProductName) || x.StartingPrice <= 0 || x.MinimumIncrement <= 0 ||
        startsAt < DateTime.UtcNow.AddMinutes(-1) || endsAt <= startsAt ||
        endsAt - startsAt > TimeSpan.FromHours(168))
    {
        app.Logger.LogWarning("Rejected auction schedule: start {StartsAt}, end {EndsAt}, duration {DurationHours}", startsAt, endsAt, x.DurationHours);
        return Results.BadRequest(new { thongBao = "Thông tin hoặc thời gian phiên đấu giá không hợp lệ." });
    }

    await using var connection = new NpgsqlConnection(cs);
    await connection.OpenAsync();
    var id = Guid.NewGuid();
    await using var command = new NpgsqlCommand(
        "INSERT INTO auctions(id,product_name,description,seller_id,starting_price,current_price,minimum_increment,starts_at,ends_at,status) " +
        "VALUES(@id,@name,@description,@seller,@price,@price,@increment,@start,@end,'DangDienRa')",
        connection);
    command.Parameters.AddWithValue("id", id);
    command.Parameters.AddWithValue("name", x.ProductName);
    command.Parameters.AddWithValue("description", x.Description ?? "");
    command.Parameters.AddWithValue("seller", x.SellerId);
    command.Parameters.AddWithValue("price", x.StartingPrice);
    command.Parameters.AddWithValue("increment", x.MinimumIncrement);
    command.Parameters.AddWithValue("start", startsAt);
    command.Parameters.AddWithValue("end", endsAt);
    await command.ExecuteNonQueryAsync();
    return Results.Created($"/api/auctions/{id}", new { id, thongBao = "Tạo phiên thành công." });
});
app.Run();
public sealed class Create
{
    public string ProductName { get; set; } = "";
    public string? Description { get; set; }
    public Guid SellerId { get; set; }
    public decimal StartingPrice { get; set; }
    public decimal MinimumIncrement { get; set; }
    public int DurationHours { get; set; } = 24;
    public DateTime? StartsAt { get; set; }
    public DateTime? EndsAt { get; set; }
}
