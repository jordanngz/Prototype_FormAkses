FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build-env
WORKDIR /app

# Copy csproj files for all projects to preserve dependency structure
COPY src/FormAcces.Api/*.csproj ./src/FormAcces.Api/
COPY src/FormAcces.Application/*.csproj ./src/FormAcces.Application/
COPY src/FormAcces.Infrastructure/*.csproj ./src/FormAcces.Infrastructure/
RUN dotnet restore ./src/FormAcces.Api/FormAcces.Api.csproj

# Copy all source code and publish
COPY src/ ./src/
RUN dotnet publish ./src/FormAcces.Api/FormAcces.Api.csproj -c Release -o /app/out

# Build runtime image
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build-env /app/out .
EXPOSE 8080
ENTRYPOINT ["dotnet", "FormAcces.Api.dll"]

