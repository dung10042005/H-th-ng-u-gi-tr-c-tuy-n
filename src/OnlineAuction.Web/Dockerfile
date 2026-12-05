FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/OnlineAuction.Web/OnlineAuction.Web.csproj src/OnlineAuction.Web/
RUN dotnet restore src/OnlineAuction.Web/OnlineAuction.Web.csproj
COPY src/OnlineAuction.Web/ src/OnlineAuction.Web/
RUN dotnet publish src/OnlineAuction.Web/OnlineAuction.Web.csproj -c Release -o /app/publish
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet","OnlineAuction.Web.dll"]