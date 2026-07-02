using System;
using System.Diagnostics;
using System.IO;
using System.Windows;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using System.Threading.Tasks;
using System.Windows.Media;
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

            var env = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
            await webView.EnsureCoreWebView2Async(env);

            webView.CoreWebView2.DocumentTitleChanged += (s, _) =>
                Title = $"{webView.CoreWebView2.DocumentTitle} - Harvest ERP";

            webView.CoreWebView2.NewWindowRequested += (s, args) =>
            {
                args.Handled = true;
                webView.CoreWebView2.Navigate(args.Uri);
            };

            webView.CoreWebView2.Navigate($"http://localhost:{_port}/");

            UpdateStatus(true, "Connected");
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Failed to initialize browser: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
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
