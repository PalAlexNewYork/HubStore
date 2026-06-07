FROM ://microsoft.com AS build
WORKDIR /src
COPY backend/HubStoryApi/HubStoryApi.csproj backend/HubStoryApi/
RUN dotnet restore HubStoryApi.csproj
COPY . .
RUN dotnet build HubStoryApi.csproj -c Release -o /app/build

FROM build AS publish
RUN dotnet publish HubStoryApi.csproj -c Release -o /app/publish

FROM ://microsoft.com AS final
WORKDIR /app
COPY --from=publish /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "HubStoryApi.dll"]
