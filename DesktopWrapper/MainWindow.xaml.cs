using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Windows;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using System.Threading.Tasks;
using System.Windows.Media;
using System.Linq;

using Application = System.Windows.Application;
using MessageBox = System.Windows.MessageBox;

namespace DesktopWrapper;

public partial class MainWindow : Window
{
    private readonly Process? _nodeProcess;
    private readonly Process? _dbProcess;
    private readonly int _port;
    private NotifyIcon? _trayIcon;
    private bool _forceClose = false;
    private readonly HttpClient _http = new() { Timeout = TimeSpan.FromSeconds(30) };

    public MainWindow(Process? nodeProcess, Process? dbProcess, int port)
    {
        _nodeProcess = nodeProcess;
        _dbProcess = dbProcess;
        _port = port;

        InitializeComponent();
        SetupTrayIcon();
        Loaded += OnLoaded;
    }

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        try
        {
            string userDataFolder = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "HarvestERP", "WebView2");
            Directory.CreateDirectory(userDataFolder);

            var options = new CoreWebView2EnvironmentOptions
            {
                AdditionalBrowserArguments = "--disable-features=RendererCodeIntegrity"
            };
            var env = await CoreWebView2Environment.CreateAsync(null, userDataFolder, options);
            await webView.EnsureCoreWebView2Async(env);

            webView.CoreWebView2.DocumentTitleChanged += (s, _) =>
                Title = $"{webView.CoreWebView2.DocumentTitle} - Harvest ERP";

            webView.CoreWebView2.NewWindowRequested += (s, args) =>
            {
                args.Handled = true;
                webView.CoreWebView2.Navigate(args.Uri);
            };

            // Intercept all requests to localhost:3001 and proxy through WPF's HttpClient
            // This bypasses WebView2's AppContainer loopback restriction
            string baseUrl = $"http://localhost:{_port}";
            webView.CoreWebView2.AddWebResourceRequestedFilter($"http://localhost:{_port}/*", CoreWebView2WebResourceContext.All);
            webView.CoreWebView2.AddWebResourceRequestedFilter($"http://127.0.0.1:{_port}/*", CoreWebView2WebResourceContext.All);

            webView.CoreWebView2.WebResourceRequested += OnWebResourceRequested;

            webView.CoreWebView2.NavigationCompleted += (s, args) =>
            {
                if (!args.IsSuccess)
                    UpdateStatus(false, $"Error: {args.WebErrorStatus}");
                else
                    UpdateStatus(true, "Connected");
            };

            webView.CoreWebView2.Navigate($"http://localhost:{_port}/");
            UpdateStatus(true, "Connected");
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Failed to initialize browser: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
        }
    }

    private async void OnWebResourceRequested(object? sender, CoreWebView2WebResourceRequestedEventArgs args)
    {
        var deferral = args.GetDeferral();
        try
        {
            // Build the proxied URL (replace localhost/127.0.0.1 with 127.0.0.1 explicitly)
            var uri = args.Request.Uri
                .Replace($"http://localhost:{_port}", $"http://127.0.0.1:{_port}")
                .Replace($"http://127.0.0.1:{_port}", $"http://127.0.0.1:{_port}"); // already correct

            var requestMsg = new HttpRequestMessage(new HttpMethod(args.Request.Method), uri);

            // Copy request headers (excluding host)
            foreach (var header in args.Request.Headers)
            {
                if (!string.Equals(header.Key, "Host", StringComparison.OrdinalIgnoreCase))
                {
                    try { requestMsg.Headers.TryAddWithoutValidation(header.Key, header.Value); }
                    catch { }
                }
            }

            // Copy request body if present
            if (args.Request.Content != null)
            {
                var memStream = new MemoryStream();
                await args.Request.Content.CopyToAsync(memStream);
                memStream.Seek(0, SeekOrigin.Begin);
                requestMsg.Content = new StreamContent(memStream);

                if (args.Request.Headers.Contains("Content-Type"))
                    requestMsg.Content.Headers.TryAddWithoutValidation("Content-Type",
                        args.Request.Headers.GetHeader("Content-Type"));
            }

            var response = await _http.SendAsync(requestMsg);
            var responseBytes = await response.Content.ReadAsByteArrayAsync();

            // Build response headers string
            var headerLines = new System.Text.StringBuilder();
            foreach (var h in response.Headers)
                headerLines.AppendLine($"{h.Key}: {string.Join(", ", h.Value)}");
            foreach (var h in response.Content.Headers)
                headerLines.AppendLine($"{h.Key}: {string.Join(", ", h.Value)}");

            var contentType = response.Content.Headers.ContentType?.ToString()
                ?? "application/octet-stream";

            args.Response = webView.CoreWebView2.Environment.CreateWebResourceResponse(
                new MemoryStream(responseBytes),
                (int)response.StatusCode,
                response.ReasonPhrase ?? "OK",
                headerLines.ToString().TrimEnd());
        }
        catch (Exception ex)
        {
            var errorHtml = System.Text.Encoding.UTF8.GetBytes($"<html><body>Proxy error: {ex.Message}</body></html>");
            args.Response = webView.CoreWebView2.Environment.CreateWebResourceResponse(
                new MemoryStream(errorHtml), 502, "Bad Gateway", "Content-Type: text/html");
        }
        finally
        {
            deferral.Complete();
        }
    }

    private void UpdateStatus(bool online, string text)
    {
        Dispatcher.Invoke(() =>
        {
            StatusDot.Fill = online
                ? new SolidColorBrush(Color.FromRgb(0x2e, 0xcc, 0x71))
                : new SolidColorBrush(Color.FromRgb(0xe7, 0x4c, 0x3c));
            StatusLabel.Text = text;
        });
    }

    private void SetupTrayIcon()
    {
        _trayIcon = new NotifyIcon
        {
            Text = "Harvest ERP",
            Visible = false
        };

        var iconPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Resources", "tray.ico");
        if (File.Exists(iconPath))
            _trayIcon.Icon = new System.Drawing.Icon(iconPath);
        else
            _trayIcon.Icon = System.Drawing.SystemIcons.Application;

        var menu = new ContextMenuStrip();
        menu.Items.Add("Open Harvest ERP", null, (_, _) => ShowWindow());
        menu.Items.Add("-");
        menu.Items.Add("Exit", null, (_, _) => ForceQuit());
        _trayIcon.ContextMenuStrip = menu;
        _trayIcon.DoubleClick += (_, _) => ShowWindow();
    }

    private void ShowWindow()
    {
        Dispatcher.Invoke(() =>
        {
            Show();
            WindowState = WindowState.Maximized;
            Activate();
            if (_trayIcon != null) _trayIcon.Visible = false;
        });
    }

    private void ForceQuit()
    {
        _forceClose = true;
        Dispatcher.Invoke(() => Close());
    }

    private void GoBack_Click(object sender, RoutedEventArgs e) => webView.GoBack();
    private void GoForward_Click(object sender, RoutedEventArgs e) => webView.GoForward();
    private void Refresh_Click(object sender, RoutedEventArgs e) => webView.Reload();
    private void Minimize_Click(object sender, RoutedEventArgs e) => WindowState = WindowState.Minimized;
    private void Maximize_Click(object sender, RoutedEventArgs e) =>
        WindowState = WindowState == WindowState.Maximized ? WindowState.Normal : WindowState.Maximized;

    private void CloseToTray_Click(object sender, RoutedEventArgs e)
    {
        Hide();
        if (_trayIcon != null)
        {
            _trayIcon.Visible = true;
            _trayIcon.ShowBalloonTip(2000, "Harvest ERP", "Running in the background. Double-click to open.", ToolTipIcon.Info);
        }
    }

    private void MainWindow_Closing(object? sender, System.ComponentModel.CancelEventArgs e)
    {
        if (!_forceClose)
        {
            e.Cancel = true;
            CloseToTray_Click(sender!, new RoutedEventArgs());
            return;
        }

        _trayIcon?.Dispose();
        _http.Dispose();
        KillProcess(_nodeProcess);
        KillProcess(_dbProcess);
        Application.Current.Shutdown();
    }

    private static void KillProcess(Process? p)
    {
        try { if (p != null && !p.HasExited) p.Kill(entireProcessTree: true); }
        catch { }
    }
}
