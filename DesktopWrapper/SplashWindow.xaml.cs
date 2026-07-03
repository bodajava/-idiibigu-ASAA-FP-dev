using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Threading.Tasks;
using System.Windows;
using System.Reflection;

namespace DesktopWrapper;

public partial class SplashWindow : Window
{
    private Process? _nodeProcess;
    private Process? _dbProcess;
    private const int AppPort = 3001;

    public SplashWindow()
    {
        InitializeComponent();
        Loaded += OnLoaded;
    }

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        var version = Assembly.GetExecutingAssembly().GetName().Version?.ToString(3) ?? "1.0.0";
        VersionText.Text = $"Version {version}";

        await InitializeApp();
    }

    private async Task InitializeApp()
    {
        try
        {
            SetStatus("Checking for updates...", 5);
            await CheckForUpdates();

            SetStatus("Initializing database...", 20);
            await StartDatabase();

            SetStatus("Starting application server...", 50);
            await StartNodeServer();

            SetStatus("Waiting for server to be ready...", 70);
            await WaitForServer();

            SetStatus("Launching application...", 95);
            await Task.Delay(300);

            var main = new MainWindow(_nodeProcess, _dbProcess, AppPort);
            main.Show();
            Close();
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Failed to start Harvest ERP:\n\n{ex.Message}\n\nPlease check the installation and try again.",
                "Startup Error", MessageBoxButton.OK, MessageBoxImage.Error);
            Application.Current.Shutdown(1);
        }
    }

    private void SetStatus(string message, int progress)
    {
        Dispatcher.Invoke(() =>
        {
            StatusText.Text = message;
            ProgressBar.Value = progress;
        });
    }

    private async Task CheckForUpdates()
    {
        try
        {
            var updater = new AutoUpdater();
            var updateInfo = await updater.CheckForUpdateAsync();
            if (updateInfo != null)
            {
                var result = MessageBox.Show(
                    $"A new version ({updateInfo.Version}) is available.\n\nWould you like to update now?",
                    "Update Available", MessageBoxButton.YesNo, MessageBoxImage.Information);

                if (result == MessageBoxResult.Yes)
                {
                    await updater.DownloadAndInstallAsync(updateInfo);
                    Application.Current.Shutdown();
                    return;
                }
            }
        }
        catch
        {
            // Update check failure is non-fatal
        }
    }

    private async Task StartDatabase()
    {
        string dbPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "mariadb", "bin", "mariadbd.exe");
        if (!File.Exists(dbPath)) return;

        string dataDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "mariadb", "data");
        string myIni = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "mariadb", "my.ini");

        if (!Directory.Exists(dataDir) || !Directory.GetFiles(dataDir).Length.Equals(0) == false)
        {
            // Initialize DB if data dir doesn't exist
            await RunProcess(
                Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "mariadb", "bin", "mysql_install_db.exe"),
                $"--datadir=\"{dataDir}\" --user=root");
        }

        var psi = new ProcessStartInfo
        {
            FileName = dbPath,
            Arguments = $"--defaults-file=\"{myIni}\" --console",
            UseShellExecute = false,
            CreateNoWindow = true
        };
        _dbProcess = Process.Start(psi);
        await Task.Delay(2000);
    }

    private async Task StartNodeServer()
    {
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        string nodePath = Path.Combine(baseDir, "runtime", "node.exe");

        // Production path
        string serverPath = Path.Combine(baseDir, "backend", "dist", "src", "main.js");

        // Development fallback: walk up from exe to find backend
        if (!File.Exists(serverPath))
        {
            var dir = new DirectoryInfo(baseDir);
            while (dir != null)
            {
                var candidate = Path.Combine(dir.FullName, "backend", "dist", "src", "main.js");
                if (File.Exists(candidate)) { serverPath = candidate; break; }
                dir = dir.Parent;
            }
        }

        if (!File.Exists(nodePath)) nodePath = "node";
        if (!File.Exists(serverPath))
            throw new FileNotFoundException("Backend server not found. Please reinstall the application.", serverPath);

        string dataDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "HarvestERP", "data");
        Directory.CreateDirectory(dataDir);

        // Find the backend's working directory (where prisma and node_modules live)
        string backendWorkDir = Path.GetDirectoryName(Path.GetDirectoryName(Path.GetDirectoryName(serverPath)))!; // backend/

        string dbUrl = $"mysql://root:@localhost:3306/harvest_db";

        var psi = new ProcessStartInfo
        {
            FileName = nodePath,
            Arguments = $"\"{serverPath}\"",
            UseShellExecute = false,
            CreateNoWindow = true,
            WorkingDirectory = Path.Combine(baseDir, "backend")
        };

        // Locate the frontend static export — either beside the exe (production) or beside backend/ (dev)
        string frontendOut = Path.Combine(baseDir, "frontend", "out");
        if (!Directory.Exists(frontendOut))
            frontendOut = Path.Combine(backendWorkDir, "frontend", "out");

        // Write .env file to backend dir so --env-file picks it up
        string envFile = Path.Combine(backendWorkDir, ".env");
        File.WriteAllText(envFile, $"""
            DATABASE_URL={dbUrl}
            PORT={AppPort}
            NODE_ENV=production
            JWT_SECRET={GetOrCreateJwtSecret()}
            JWT_REFRESH_SECRET={GetOrCreateKey("jwt_refresh.key")}
            ENCRYPTION_KEY={GetOrCreateEncryptionKey()}
            FRONTEND_URL=http://localhost:{AppPort}
            FRONTEND_PATH={frontendOut}
            """);

        // Use --env-file so all env vars are loaded reliably
        psi.Arguments = $"--env-file \"{envFile}\" \"{serverPath}\"";
        psi.WorkingDirectory = backendWorkDir;

        _nodeProcess = Process.Start(psi);

        if (_nodeProcess == null)
            throw new Exception("Failed to start the application server.");
    }

    private async Task WaitForServer(int maxAttempts = 60)
    {
        using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };
        for (int i = 0; i < maxAttempts; i++)
        {
            // If the node process crashed, fail fast with a useful message
            if (_nodeProcess != null && _nodeProcess.HasExited)
                throw new Exception($"Application server crashed (exit code {_nodeProcess.ExitCode}). Check that port {AppPort} is not in use and the database is running.");

            try
            {
                var resp = await http.GetAsync($"http://127.0.0.1:{AppPort}/api/health");
                if (resp.IsSuccessStatusCode) return;
            }
            catch { }

            SetStatus($"Starting server... ({i + 1}/{maxAttempts})", 70 + (i * 25 / maxAttempts));
            await Task.Delay(1000);
        }
        throw new TimeoutException("Server did not start in time. Please try restarting the application.");
    }

    private static async Task RunProcess(string exe, string args)
    {
        if (!File.Exists(exe)) return;
        var psi = new ProcessStartInfo(exe, args) { UseShellExecute = false, CreateNoWindow = true };
        var p = Process.Start(psi);
        if (p != null) await p.WaitForExitAsync();
    }

    private static string GetOrCreateJwtSecret()
    {
        string keyFile = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "HarvestERP", "jwt.key");
        if (File.Exists(keyFile)) return File.ReadAllText(keyFile).Trim();
        var key = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(32));
        Directory.CreateDirectory(Path.GetDirectoryName(keyFile)!);
        File.WriteAllText(keyFile, key);
        return key;
    }

    private static string GetOrCreateEncryptionKey() => GetOrCreateKey("enc.key");

    private static string GetOrCreateKey(string filename)
    {
        string keyFile = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "HarvestERP", filename);
        if (File.Exists(keyFile)) return File.ReadAllText(keyFile).Trim();
        var key = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(32));
        Directory.CreateDirectory(Path.GetDirectoryName(keyFile)!);
        File.WriteAllText(keyFile, key);
        return key;
    }
}
