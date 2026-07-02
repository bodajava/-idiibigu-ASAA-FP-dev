using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Reflection;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows;

namespace DesktopWrapper;

public class UpdateInfo
{
    public string Version { get; set; } = "";
    public string DownloadUrl { get; set; } = "";
    public string ReleaseNotes { get; set; } = "";
}

public class AutoUpdater
{
    private const string GithubOwner = "idiibigu";
    private const string GithubRepo = "ASAA-FP-A";
    private const string ApiUrl = $"https://api.github.com/repos/{GithubOwner}/{GithubRepo}/releases/latest";

    private readonly HttpClient _http;

    public AutoUpdater()
    {
        _http = new HttpClient();
        _http.DefaultRequestHeaders.Add("User-Agent", "HarvestERP-Updater");
        _http.Timeout = TimeSpan.FromSeconds(10);
    }

    public async Task<UpdateInfo?> CheckForUpdateAsync()
    {
        try
        {
            var json = await _http.GetStringAsync(ApiUrl);
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;

            string tagName = root.GetProperty("tag_name").GetString() ?? "";
            string latestVersion = tagName.TrimStart('v');
            string currentVersion = Assembly.GetExecutingAssembly().GetName().Version?.ToString(3) ?? "0.0.0";

            if (CompareVersions(latestVersion, currentVersion) <= 0)
                return null;

            string downloadUrl = "";
            string notes = root.TryGetProperty("body", out var bodyProp) ? bodyProp.GetString() ?? "" : "";

            if (root.TryGetProperty("assets", out var assets))
            {
                foreach (var asset in assets.EnumerateArray())
                {
                    var name = asset.GetProperty("name").GetString() ?? "";
                    if (name.EndsWith("_Setup.exe", StringComparison.OrdinalIgnoreCase))
                    {
                        downloadUrl = asset.GetProperty("browser_download_url").GetString() ?? "";
                        break;
                    }
                }
            }

            if (string.IsNullOrEmpty(downloadUrl)) return null;

            return new UpdateInfo
            {
                Version = latestVersion,
                DownloadUrl = downloadUrl,
                ReleaseNotes = notes
            };
        }
        catch
        {
            return null;
        }
    }

    public async Task DownloadAndInstallAsync(UpdateInfo update)
    {
        string tempPath = Path.Combine(Path.GetTempPath(), $"HarvestERP_Setup_{update.Version}.exe");

        try
        {
            using var response = await _http.GetAsync(update.DownloadUrl, HttpCompletionOption.ResponseHeadersRead);
            response.EnsureSuccessStatusCode();

            using var fs = new FileStream(tempPath, FileMode.Create, FileAccess.Write);
            await response.Content.CopyToAsync(fs);
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Failed to download update: {ex.Message}", "Update Error",
                MessageBoxButton.OK, MessageBoxImage.Error);
            return;
        }

        // Launch installer and exit current app
        Process.Start(new ProcessStartInfo(tempPath) { UseShellExecute = true });
    }

    private static int CompareVersions(string v1, string v2)
    {
        try
        {
            var ver1 = new Version(v1);
            var ver2 = new Version(v2);
            return ver1.CompareTo(ver2);
        }
        catch
        {
            return string.Compare(v1, v2, StringComparison.Ordinal);
        }
    }
}
