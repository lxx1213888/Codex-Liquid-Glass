using System;
using System.Diagnostics;
using System.IO;
using System.Management;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

internal static class Launcher
{
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr window);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr window, int command);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr window);

    static readonly string Folder = AppDomain.CurrentDomain.BaseDirectory;
    static readonly string Profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), @"Codex\web\Codex");

    // 只唤起当前用户配置对应的美化窗口，托盘状态交给客户端处理。
    static bool ActivateExisting()
    {
        int session = Process.GetCurrentProcess().SessionId;
        string query = "SELECT ProcessId, ExecutablePath, CommandLine FROM Win32_Process WHERE Name='ChatGPT.exe' AND SessionId=" + session;
        using (var search = new ManagementObjectSearcher(query))
        using (var results = search.Get())
        {
            foreach (ManagementObject row in results)
            {
                string command = ((string)row["CommandLine"] ?? "").Replace("\"", "");
                string path = (string)row["ExecutablePath"] ?? "";
                if (command.Contains("--type=") || !command.Contains("--remote-debugging-port=0") ||
                    !(command + " ").Contains("--user-data-dir=" + Profile + " ") ||
                    path.IndexOf(@"\WindowsApps\OpenAI.Codex_", StringComparison.OrdinalIgnoreCase) < 0)
                    continue;
                try
                {
                    using (var app = Process.GetProcessById(Convert.ToInt32(row["ProcessId"])))
                    {
                        IntPtr handle = app.MainWindowHandle;
                        if (handle == IntPtr.Zero)
                        {
                            Process.Start(new ProcessStartInfo(path, "--user-data-dir=\"" + Profile + "\"") {UseShellExecute=false});
                        }
                        else
                        {
                            if (IsIconic(handle)) ShowWindowAsync(handle, 9);
                            SetForegroundWindow(handle);
                        }
                        return true;
                    }
                }
                catch (ArgumentException) { continue; }
                catch (InvalidOperationException) { continue; }
            }
        }
        return false;
    }

    static void StartGlass()
    {
        string node = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
            @".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe");
        string script = Path.Combine(Folder,"start.cjs");
        if (!File.Exists(script) || !File.Exists(Path.Combine(Folder,"glass.js")))
            throw new FileNotFoundException("请将 LiquidGlass.exe、start.cjs 和 glass.js 放在同一文件夹。");
        var info = new ProcessStartInfo(File.Exists(node) ? node : "node.exe", "\"" + script + "\" --launcher")
        {
            WorkingDirectory = Folder,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            StandardOutputEncoding = System.Text.Encoding.UTF8
        };
        using (var worker = Process.Start(info))
        {
            string status = worker.StandardOutput.ReadLine();
            if (status != "ready")
                throw new InvalidOperationException(status ?? "美化启动失败，请检查 Node.js 和主题配置。");
        }
    }

    [STAThread]
    static int Main()
    {
        try
        {
            bool first;
            using (var guard = new Mutex(true, @"Local\CodexLiquidGlass.Launch", out first))
            {
                if (!first) return 0;
                try
                {
                    if (!ActivateExisting()) StartGlass();
                }
                finally { guard.ReleaseMutex(); }
            }
            return 0;
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message, "Codex · Liquid Glass", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return 1;
        }
    }
}
