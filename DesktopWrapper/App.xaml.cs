using System;
using System.Threading;
using System.Windows;

namespace DesktopWrapper;

public partial class App : Application
{
    private static Mutex? _mutex;

    protected override void OnStartup(StartupEventArgs e)
    {
        _mutex = new Mutex(true, "HarvestERP_SingleInstance", out bool isNewInstance);
        if (!isNewInstance)
        {
            MessageBox.Show("Harvest ERP is already running.", "Harvest ERP", MessageBoxButton.OK, MessageBoxImage.Information);
            Shutdown();
            return;
        }

        base.OnStartup(e);

        var splash = new SplashWindow();
        splash.Show();
    }

    protected override void OnExit(ExitEventArgs e)
    {
        _mutex?.ReleaseMutex();
        base.OnExit(e);
    }
}
