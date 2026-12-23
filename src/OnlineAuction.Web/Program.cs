var b = WebApplication.CreateBuilder(args);
b.Logging.AddConsole();
b.Services.AddHttpClient();
var app = b.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/health", () => Results.Ok(new { trangThai = "Hoạt động" }));

app.Map("/api/{**path}", async (HttpContext context, IHttpClientFactory httpClientFactory) =>
{
    var auctionService = Environment.GetEnvironmentVariable("AUCTION_SERVICE_URL") ?? "http://auction-service:8080";
    var bidService = Environment.GetEnvironmentVariable("BID_SERVICE_URL") ?? "http://bid-service:8080";
    var userService = Environment.GetEnvironmentVariable("USER_SERVICE_URL") ?? "http://user-service:8080";
    var path = context.Request.Path.Value ?? "";
    var targetBase = path.StartsWith("/api/users/", StringComparison.OrdinalIgnoreCase)
        ? userService
        : path.StartsWith("/api/auctions/", StringComparison.OrdinalIgnoreCase) && path.Contains("/bids", StringComparison.OrdinalIgnoreCase)
            ? bidService
            : auctionService;

    var targetUri = new Uri(new Uri(targetBase), path + context.Request.QueryString);
    using var client = httpClientFactory.CreateClient();
    using var request = new HttpRequestMessage(new HttpMethod(context.Request.Method), targetUri);

    if (context.Request.ContentLength > 0)
    {
        request.Content = new StreamContent(context.Request.Body);
        if (context.Request.ContentType is not null)
            request.Content.Headers.TryAddWithoutValidation("Content-Type", context.Request.ContentType);
    }

    using var response = await client.SendAsync(request);
    context.Response.StatusCode = (int)response.StatusCode;
    context.Response.ContentType = response.Content.Headers.ContentType?.ToString();
    await response.Content.CopyToAsync(context.Response.Body);
});

app.Run();