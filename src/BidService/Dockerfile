FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/BidService/BidService.csproj src/BidService/
RUN dotnet restore src/BidService/BidService.csproj
COPY src/BidService/ src/BidService/
RUN dotnet publish src/BidService/BidService.csproj -c Release -o /app/publish
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet","BidService.dll"]