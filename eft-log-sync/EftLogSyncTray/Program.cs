using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Windows.Forms;

namespace EftLogSyncTray;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        using var singleInstance = new Mutex(true, "TarkovTracker_EftLogSync_SingleInstance", out var createdNew);
        if (!createdNew)
        {
            return; // Already running silently in tray
        }

        ApplicationConfiguration.Initialize();
        Application.Run(new TrayAppContext());
    }
}

internal sealed class SyncConfig
{
    public string LogsDir { get; set; } = "";
    public int Port { get; set; } = 41337;
}

internal sealed class TrayAppContext : ApplicationContext
{
    private static readonly Dictionary<string, string> MapCodeToName = new(StringComparer.OrdinalIgnoreCase)
    {
        ["bigmap"] = "Customs",
        ["woods"] = "Woods",
        ["shoreline"] = "Shoreline",
        ["interchange"] = "Interchange",
        ["factory4_day"] = "Factory",
        ["factory4_night"] = "Factory",
        ["laboratory"] = "The Lab",
        ["rezervbase"] = "Reserve",
        ["lighthouse"] = "Lighthouse",
        ["tarkovstreets"] = "Streets of Tarkov",
        ["sandbox"] = "Ground Zero",
        ["sandbox_high"] = "Ground Zero",
        ["end_of_line"] = "End of the Line",
        ["icebreaker"] = "Icebreaker",
        ["labyrinth"] = "The Labyrinth",
        ["terminal"] = "Terminal"
    };

    private static readonly Regex LocationRegex = new(@"""location""\s*:\s*""([a-z0-9_]+)""", RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex PushSuccessRegex = new(@"""templateId""\s*:\s*""([a-f0-9]{24})\s+successMessageText""", RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex PushStartRegex = new(@"""templateId""\s*:\s*""([a-f0-9]{24})\s+description""", RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex QuestFinishedRegex = new(@"QuestFinished|""status""\s*:\s*(?:4|""Success"")", RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex QuestAcceptRegex = new(@"QuestAccept|""status""\s*:\s*(?:2|""Started"")", RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex QuestIdRegex = new(@"""(?:qid|questId|templateId|_id)""\s*:\s*""([a-f0-9]{24})""", RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex SelectedProfileRegex = new(@"(?:PrepareSelectedProfileLocally|CompleteSelectedProfile)\s+ProfileId:([a-f0-9]{24})", RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex ProfileLevelRegex = new(@"""_id""\s*:\s*""([a-f0-9]{24})""[\s\S]{0,400}?""Level""\s*:\s*(\d{1,3})", RegexOptions.Compiled | RegexOptions.IgnoreCase);

    private readonly string _configDir;
    private readonly string _configPath;
    private readonly string _progressOutPath;
    private readonly SyncConfig _config;

    private readonly object _stateLock = new();
    private readonly Dictionary<string, long> _fileOffsets = new(StringComparer.OrdinalIgnoreCase);
    private readonly HashSet<string> _completedGameIds = new(StringComparer.OrdinalIgnoreCase);
    private readonly HashSet<string> _activeGameIds = new(StringComparer.OrdinalIgnoreCase);
    private readonly Dictionary<string, int> _levelsByProfileId = new(StringComparer.OrdinalIgnoreCase);
    private string? _latestProfileId;
    private string? _detectedMap;
    private DateTime? _lastEventAt;
    private string? _logsDir;
    private int _scannedFiles;

    private FileSystemWatcher? _watcher;
    private HttpListener? _http;
    private readonly NotifyIcon _tray;
    private readonly ToolStripMenuItem _statusItem;
    private readonly ToolStripMenuItem _startupItem;
    private volatile bool _disposing;

    public TrayAppContext()
    {
        _configDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "TarkovQuestTracker");
        Directory.CreateDirectory(_configDir);
        _configPath = Path.Combine(_configDir, "eft_sync_config.json");
        _progressOutPath = Path.Combine(_configDir, "eft_progress.json");
        _config = LoadConfig();

        _statusItem = new ToolStripMenuItem("Initializing...") { Enabled = false };
        _startupItem = new ToolStripMenuItem("Start with Windows")
        {
            Checked = IsStartupEnabled(),
            CheckOnClick = true
        };
        _startupItem.Click += (_, _) => ToggleStartup(_startupItem.Checked);

        var setFolderItem = new ToolStripMenuItem("Set EFT Logs Folder...");
        setFolderItem.Click += (_, _) => ChooseLogsFolder();

        var openWebItem = new ToolStripMenuItem("Open Web Tracker");
        openWebItem.Click += (_, _) => Process.Start(new ProcessStartInfo("https://tarkov-tracker-web.vercel.app/") { UseShellExecute = true });

        var exitItem = new ToolStripMenuItem("Exit");
        exitItem.Click += (_, _) => ExitThread();

        var menu = new ContextMenuStrip();
        menu.Items.Add(_statusItem);
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add(setFolderItem);
        menu.Items.Add(_startupItem);
        menu.Items.Add(openWebItem);
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add(exitItem);

        _tray = new NotifyIcon
        {
            Icon = CreateCrosshairIcon(),
            Text = "Tarkov Tracker — EFT Log Sync",
            ContextMenuStrip = menu,
            Visible = true
        };
        _tray.DoubleClick += (_, _) => Process.Start(new ProcessStartInfo("https://tarkov-tracker-web.vercel.app/") { UseShellExecute = true });

        StartWatching(FindLogsDirectory(_config.LogsDir));
        StartHttpServer();
    }

    private SyncConfig LoadConfig()
    {
        try
        {
            if (File.Exists(_configPath))
            {
                return JsonSerializer.Deserialize<SyncConfig>(File.ReadAllText(_configPath)) ?? new SyncConfig();
            }
        }
        catch { }
        return new SyncConfig();
    }

    private void SaveConfig()
    {
        try
        {
            File.WriteAllText(_configPath, JsonSerializer.Serialize(_config, new JsonSerializerOptions { WriteIndented = true }));
        }
        catch { }
    }

    private static string? FindLogsDirectory(string? customDir)
    {
        if (!string.IsNullOrWhiteSpace(customDir) && Directory.Exists(customDir))
            return customDir;

        var local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        var userProfile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);

        var candidates = new List<string>
        {
            Path.Combine(local, "Battlestate Games", "EscapeFromTarkov", "Logs"),
            Path.Combine(userProfile, "AppData", "LocalLow", "Battlestate Games", "EscapeFromTarkov", "Logs")
        };

        foreach (var drive in new[] { "C:", "D:", "E:", "F:" })
        {
            candidates.Add(Path.Combine(drive + "\\", "Battlestate Games", "EFT", "Logs"));
            candidates.Add(Path.Combine(drive + "\\", "Battlestate Games", "Escape from Tarkov", "Logs"));
            candidates.Add(Path.Combine(drive + "\\", "Escape from Tarkov", "Logs"));
            candidates.Add(Path.Combine(drive + "\\", "Program Files (x86)", "Steam", "steamapps", "common", "Escape from Tarkov", "Logs"));
            candidates.Add(Path.Combine(drive + "\\", "SteamLibrary", "steamapps", "common", "Escape from Tarkov", "Logs"));
        }

        return candidates.FirstOrDefault(Directory.Exists);
    }

    private void StartWatching(string? logsDir)
    {
        _watcher?.Dispose();
        _watcher = null;

        lock (_stateLock)
        {
            _logsDir = logsDir;
        }

        if (string.IsNullOrWhiteSpace(logsDir) || !Directory.Exists(logsDir))
        {
            _statusItem.Text = "EFT Logs not found (Right-click -> Set Folder)";
            return;
        }

        _statusItem.Text = $"Watching: {logsDir}";

        // Initial pass over recent log files
        foreach (var file in CollectRecentLogFiles(logsDir))
        {
            ReadNewLines(file);
        }

        // Event-driven kernel FileSystemWatcher (0% CPU when idle!)
        _watcher = new FileSystemWatcher(logsDir)
        {
            IncludeSubdirectories = true,
            NotifyFilter = NotifyFilters.LastWrite | NotifyFilters.FileName | NotifyFilters.Size,
            Filter = "*.*"
        };
        _watcher.Changed += (_, e) => OnLogFileChanged(e.FullPath);
        _watcher.Created += (_, e) => OnLogFileChanged(e.FullPath);
        _watcher.EnableRaisingEvents = true;
    }

    private IEnumerable<string> CollectRecentLogFiles(string logsDir)
    {
        try
        {
            var pushFiles = Directory.EnumerateFiles(logsDir, "*push-notifications*.log", SearchOption.AllDirectories)
                .Select(f => new FileInfo(f))
                .OrderBy(fi => fi.LastWriteTimeUtc)
                .Select(fi => fi.FullName)
                .ToList();

            var recentOther = Directory.EnumerateFiles(logsDir, "*.log", SearchOption.AllDirectories)
                .Where(f => !f.Contains("push-notifications", StringComparison.OrdinalIgnoreCase))
                .Select(f => new FileInfo(f))
                .OrderByDescending(fi => fi.LastWriteTimeUtc)
                .Take(20)
                .OrderBy(fi => fi.LastWriteTimeUtc)
                .Select(fi => fi.FullName)
                .ToList();

            var files = pushFiles.Concat(recentOther).Distinct(StringComparer.OrdinalIgnoreCase).ToList();

            lock (_stateLock)
            {
                _scannedFiles = files.Count;
            }
            return files;
        }
        catch
        {
            return [];
        }
    }

    private void OnLogFileChanged(string fullPath)
    {
        if (!fullPath.EndsWith(".log", StringComparison.OrdinalIgnoreCase) &&
            !fullPath.EndsWith(".txt", StringComparison.OrdinalIgnoreCase))
            return;

        ReadNewLines(fullPath);
    }

    private void ReadNewLines(string filePath)
    {
        try
        {
            long prevOffset;
            lock (_stateLock)
            {
                _fileOffsets.TryGetValue(filePath, out prevOffset);
            }

            using var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
            if (fs.Length <= prevOffset) return;

            fs.Seek(prevOffset, SeekOrigin.Begin);
            using var sr = new StreamReader(fs, Encoding.UTF8);
            var chunk = sr.ReadToEnd();

            lock (_stateLock)
            {
                _fileOffsets[filePath] = fs.Length;
                ParseChunkLocked(chunk);
            }
        }
        catch
        {
            // Ignore transient file locks while EFT writes
        }
    }

    private void ParseChunkLocked(string chunk)
    {
        foreach (Match pm in ProfileLevelRegex.Matches(chunk))
        {
            var pid = pm.Groups[1].Value.ToLowerInvariant();
            if (int.TryParse(pm.Groups[2].Value, out var lvl) && lvl >= 1 && lvl <= 99)
            {
                if (!_levelsByProfileId.TryGetValue(pid, out var prev) || lvl > prev)
                {
                    _levelsByProfileId[pid] = lvl;
                }
            }
        }

        using var reader = new StringReader(chunk);
        string? line;
        while ((line = reader.ReadLine()) is not null)
        {
            if (line.Length == 0) continue;

            var profileMatch = SelectedProfileRegex.Match(line);
            if (profileMatch.Success)
            {
                _latestProfileId = profileMatch.Groups[1].Value.ToLowerInvariant();
                _lastEventAt = DateTime.UtcNow;
            }

            var locMatch = LocationRegex.Match(line);
            if (locMatch.Success && MapCodeToName.TryGetValue(locMatch.Groups[1].Value, out var mapName))
            {
                _detectedMap = mapName;
                _lastEventAt = DateTime.UtcNow;
            }

            var pushSuccess = PushSuccessRegex.Match(line);
            if (pushSuccess.Success)
            {
                var qid = pushSuccess.Groups[1].Value.ToLowerInvariant();
                _completedGameIds.Add(qid);
                _activeGameIds.Remove(qid);
                _lastEventAt = DateTime.UtcNow;
                continue;
            }

            var pushStart = PushStartRegex.Match(line);
            if (pushStart.Success)
            {
                var qid = pushStart.Groups[1].Value.ToLowerInvariant();
                if (!_completedGameIds.Contains(qid))
                {
                    _activeGameIds.Add(qid);
                }
                _lastEventAt = DateTime.UtcNow;
                continue;
            }

            if (QuestFinishedRegex.IsMatch(line))
            {
                foreach (Match m in QuestIdRegex.Matches(line))
                {
                    var qid = m.Groups[1].Value.ToLowerInvariant();
                    _completedGameIds.Add(qid);
                    _activeGameIds.Remove(qid);
                    _lastEventAt = DateTime.UtcNow;
                }
            }
            else if (QuestAcceptRegex.IsMatch(line))
            {
                foreach (Match m in QuestIdRegex.Matches(line))
                {
                    var qid = m.Groups[1].Value.ToLowerInvariant();
                    if (!_completedGameIds.Contains(qid))
                    {
                        _activeGameIds.Add(qid);
                    }
                    _lastEventAt = DateTime.UtcNow;
                }
            }
        }
    }

    private string BuildProgressJson()
    {
        lock (_stateLock)
        {
            int? detectedLevel = (_latestProfileId is not null && _levelsByProfileId.TryGetValue(_latestProfileId, out var lvl))
                ? lvl
                : null;
            var payload = new
            {
                ok = true,
                logsDirFound = !string.IsNullOrWhiteSpace(_logsDir),
                logsDir = _logsDir,
                detectedMap = _detectedMap,
                detectedLevel,
                completedGameIds = _completedGameIds.ToArray(),
                activeGameIds = _activeGameIds.ToArray(),
                scannedFiles = _scannedFiles,
                lastEventAt = _lastEventAt?.ToString("O")
            };
            var json = JsonSerializer.Serialize(payload, new JsonSerializerOptions { WriteIndented = true });
            try { File.WriteAllText(_progressOutPath, json); } catch { }
            return json;
        }
    }

    private void StartHttpServer()
    {
        _http = new HttpListener();
        _http.Prefixes.Add($"http://127.0.0.1:{_config.Port}/");
        _http.Prefixes.Add($"http://localhost:{_config.Port}/");
        try
        {
            _http.Start();
        }
        catch
        {
            // Fallback to 127.0.0.1 only if localhost reservation is restricted
            _http = new HttpListener();
            _http.Prefixes.Add($"http://127.0.0.1:{_config.Port}/");
            _http.Start();
        }

        Task.Run(async () =>
        {
            while (!_disposing && _http.IsListening)
            {
                try
                {
                    var ctx = await _http.GetContextAsync();
                    var res = ctx.Response;
                    res.Headers.Add("Access-Control-Allow-Origin", "*");
                    res.Headers.Add("Access-Control-Allow-Private-Network", "true");
                    res.Headers.Add("Access-Control-Allow-Methods", "GET, OPTIONS");
                    res.Headers.Add("Access-Control-Allow-Headers", "Content-Type");

                    if (ctx.Request.HttpMethod == "OPTIONS")
                    {
                        res.StatusCode = 204;
                        res.Close();
                        continue;
                    }

                    var body = Encoding.UTF8.GetBytes(BuildProgressJson());
                    res.ContentType = "application/json";
                    res.StatusCode = 200;
                    await res.OutputStream.WriteAsync(body);
                    res.Close();
                }
                catch
                {
                    if (_disposing) break;
                }
            }
        });
    }

    private void ChooseLogsFolder()
    {
        using var dialog = new FolderBrowserDialog
        {
            Description = "Select your Escape from Tarkov Logs folder",
            UseDescriptionForTitle = true
        };
        if (dialog.ShowDialog() == DialogResult.OK)
        {
            _config.LogsDir = dialog.SelectedPath;
            SaveConfig();
            StartWatching(dialog.SelectedPath);
        }
    }

    private static string StartupShortcutPath => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.Startup),
        "TarkovTrackerEftLogSync.bat");

    private static bool IsStartupEnabled() => File.Exists(StartupShortcutPath);

    private static void ToggleStartup(bool enable)
    {
        try
        {
            if (enable)
            {
                var exe = Process.GetCurrentProcess().MainModule?.FileName;
                if (!string.IsNullOrWhiteSpace(exe))
                {
                    File.WriteAllText(StartupShortcutPath, $"@echo off\r\nstart \"\" \"{exe}\"\r\n");
                }
            }
            else if (File.Exists(StartupShortcutPath))
            {
                File.Delete(StartupShortcutPath);
            }
        }
        catch { }
    }

    private static Icon CreateCrosshairIcon()
    {
        using var bmp = new Bitmap(32, 32);
        using var g = Graphics.FromImage(bmp);
        g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
        g.Clear(Color.Transparent);
        using var bg = new SolidBrush(Color.FromArgb(16, 19, 24));
        using var gold = new Pen(Color.FromArgb(212, 178, 112), 2.5f);
        using var dot = new SolidBrush(Color.FromArgb(78, 196, 131));
        g.FillEllipse(bg, 2, 2, 28, 28);
        g.DrawEllipse(gold, 2, 2, 28, 28);
        g.DrawLine(gold, 5, 16, 12, 16);
        g.DrawLine(gold, 20, 16, 27, 16);
        g.DrawLine(gold, 16, 5, 16, 12);
        g.DrawLine(gold, 16, 20, 16, 27);
        g.FillEllipse(dot, 13, 13, 6, 6);
        return Icon.FromHandle(bmp.GetHicon());
    }

    protected override void ExitThreadCore()
    {
        _disposing = true;
        _watcher?.Dispose();
        try { _http?.Stop(); _http?.Close(); } catch { }
        _tray.Visible = false;
        _tray.Dispose();
        base.ExitThreadCore();
    }
}
