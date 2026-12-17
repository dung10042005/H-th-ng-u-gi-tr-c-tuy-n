FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/AuctionService/AuctionService.csproj src/AuctionService/
RUN dotnet restore src/AuctionService/AuctionService.csproj
COPY src/AuctionService/ src/AuctionService/
RUN dotnet publish src/AuctionService/AuctionService.csproj -c Release -o /app/publish
FROM mcr.microsoft.com/dotnet/aspnet:10.0
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgssapi-krb5-2 \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet","AuctionService.dll"]