using System.Diagnostics;
using System.Reflection;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new PatcherWindow(args.FirstOrDefault()));
    }
}

internal sealed class PatcherWindow : Form
{
    private const string Origin = "https://boundless.local/";
    private readonly WebView2 web = new() { Dock = DockStyle.Fill };
    private readonly TextBox romPath = new() { Dock = DockStyle.Fill, PlaceholderText = "Ruta local de la ROM .nds" };
    private readonly TextBox savePath = new() { Dock = DockStyle.Fill, PlaceholderText = "Ruta del .sav (opcional)" };
    private readonly Button selectRom = new() { Text = "Buscar ROM", AutoSize = true };
    private readonly Button loadRom = new() { Text = "Cargar ROM", AutoSize = true };
    private readonly Button selectSave = new() { Text = "Buscar guardado", AutoSize = true };
    private readonly CheckBox copySave = new() { Text = "Copiar el guardado al actualizar", AutoSize = true, Checked = true };
    private readonly Label status = new() { Dock = DockStyle.Fill, AutoEllipsis = true, Padding = new Padding(6) };
    private readonly RadioButton update = new() { Text = "Actualizar una partida", AutoSize = true };
    private readonly RadioButton generate = new() { Text = "Generar una partida", AutoSize = true, Checked = true };
    private string? loadedRom;
    private bool pageReady;
    private bool exporting;

    public PatcherWindow(string? initialRom)
    {
        Text = "Boundless Black Randomizer";
        Width = 1040;
        Height = 820;
        MinimumSize = new Size(720, 550);
        StartPosition = FormStartPosition.CenterScreen;
        romPath.Text = initialRom ?? "";

        var tabs = new FlowLayoutPanel { Dock = DockStyle.Fill, AutoSize = true };
        tabs.Controls.AddRange([generate, update]);
        var input = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 3, AutoSize = true, Padding = new Padding(8) };
        input.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
        input.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize));
        input.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize));
        input.Controls.Add(tabs, 0, 0);
        input.SetColumnSpan(tabs, 3);
        input.Controls.Add(romPath, 0, 1);
        input.Controls.Add(selectRom, 1, 1);
        input.Controls.Add(loadRom, 2, 1);
        input.Controls.Add(savePath, 0, 2);
        input.Controls.Add(selectSave, 1, 2);
        input.Controls.Add(copySave, 2, 2);

        var layout = new TableLayoutPanel { Dock = DockStyle.Fill, RowCount = 3, ColumnCount = 1 };
        layout.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        layout.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        layout.RowStyles.Add(new RowStyle(SizeType.Absolute, 36));
        layout.Controls.Add(input, 0, 0);
        layout.Controls.Add(web, 0, 1);
        layout.Controls.Add(status, 0, 2);
        Controls.Add(layout);

        Shown += async (_, _) => await InitializeWeb();
        update.CheckedChanged += (_, _) => ChangeMode();
        copySave.CheckedChanged += (_, _) => RefreshSaveControls();
        selectRom.Click += async (_, _) =>
        {
            if (ChooseFile("ROM de Nintendo DS (*.nds)|*.nds") is { } path)
            {
                romPath.Text = path;
                await LoadRom();
            }
        };
        loadRom.Click += async (_, _) => await LoadRom();
        romPath.KeyDown += async (_, e) =>
        {
            if (e.KeyCode == Keys.Enter)
            {
                e.SuppressKeyPress = true;
                await LoadRom();
            }
        };
        selectSave.Click += (_, _) =>
        {
            if (ChooseFile("Guardado de Nintendo DS (*.sav)|*.sav") is { } path)
                savePath.Text = path;
        };
        FormClosing += (_, e) =>
        {
            if (!exporting) return;
            e.Cancel = true;
            status.Text = "Espera a que termine la exportación.";
        };
        RefreshSaveControls();
        SetRomControls(false);
    }

    private async Task InitializeWeb()
    {
        try
        {
            string data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "BoundlessRandomizer", "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: data);
            await web.EnsureCoreWebView2Async(environment);
            var core = web.CoreWebView2;
            core.Settings.IsWebMessageEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.AddWebResourceRequestedFilter(Origin + "*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (_, e) =>
            {
                string? resource = e.Request.Uri switch
                {
                    Origin + "generator.html" => "generator.html",
                    Origin + "updater.html" => "updater.html",
                    _ => null
                };
                var content = resource is null ? null : Assembly.GetExecutingAssembly().GetManifestResourceStream(resource);
                e.Response = core.Environment.CreateWebResourceResponse(content ?? Stream.Null,
                    content is null ? 404 : 200, content is null ? "Not Found" : "OK",
                    "Content-Type: text/html; charset=utf-8\r\n" +
                    "Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; " +
                    "style-src 'unsafe-inline'; img-src data: blob:; frame-ancestors 'none'");
            };
            core.NavigationStarting += (_, e) =>
            {
                if (e.Uri is Origin + "generator.html" or Origin + "updater.html"
                    || e.Uri.StartsWith("blob:" + Origin, StringComparison.Ordinal)) return;
                e.Cancel = true;
                OpenDocumentation(e.Uri);
            };
            core.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                OpenDocumentation(e.Uri);
            };
            core.NavigationCompleted += async (_, e) =>
            {
                if (!e.IsSuccess) { status.Text = "No se pudo abrir la herramienta."; return; }
                await core.ExecuteScriptAsync("document.getElementById('rom').style.display = 'none'");
                pageReady = true;
                SetRomControls(true);
                if (romPath.TextLength != 0)
                    await LoadRom();
                else
                    status.Text = "Selecciona la ROM de origen.";
            };
            core.DownloadStarting += OnDownload;
            ChangeMode();
        }
        catch (Exception ex)
        {
            status.Text = "No se pudo iniciar WebView2: " + ex.Message;
        }
    }

    private static void OpenDocumentation(string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri)
            || uri.Scheme != "https" || uri.Host != "magickappy.github.io") return;
        try { Process.Start(new ProcessStartInfo(uri.AbsoluteUri) { UseShellExecute = true }); }
        catch (System.ComponentModel.Win32Exception) { }
    }

    private void ChangeMode()
    {
        RefreshSaveControls();
        if (web.CoreWebView2 is not { } core) return;
        pageReady = false;
        SetRomControls(false);
        core.Navigate(Origin + (update.Checked ? "updater.html" : "generator.html"));
    }

    private void SetRomControls(bool enabled)
    {
        selectRom.Enabled = loadRom.Enabled = romPath.Enabled = enabled;
    }

    private void RefreshSaveControls()
    {
        copySave.Visible = savePath.Visible = selectSave.Visible = update.Checked;
        savePath.Enabled = selectSave.Enabled = copySave.Checked;
    }

    private string? ChooseFile(string filter)
    {
        using var dialog = new OpenFileDialog { Filter = filter, CheckFileExists = true, RestoreDirectory = true };
        return dialog.ShowDialog(this) == DialogResult.OK ? dialog.FileName : null;
    }

    private async Task LoadRom()
    {
        if (!pageReady || web.CoreWebView2 is not { } core) return;
        SetRomControls(false);
        generate.Enabled = update.Enabled = false;
        try
        {
            string path = ReadPath(romPath.Text, ".nds");
            // The input remains a regular browser File. Only the local file picker is provided by Windows.
            using var document = JsonDocument.Parse(await core.CallDevToolsProtocolMethodAsync("DOM.getDocument", "{}"));
            int root = document.RootElement.GetProperty("root").GetProperty("nodeId").GetInt32();
            using var input = JsonDocument.Parse(await core.CallDevToolsProtocolMethodAsync("DOM.querySelector",
                JsonSerializer.Serialize(new { nodeId = root, selector = "#rom" })));
            int node = input.RootElement.GetProperty("nodeId").GetInt32();
            await core.CallDevToolsProtocolMethodAsync("DOM.setFileInputFiles",
                JsonSerializer.Serialize(new { nodeId = node, files = new[] { path } }));
            await core.ExecuteScriptAsync("document.getElementById('rom').dispatchEvent(new Event('change'))");
            if (!string.Equals(loadedRom, path, StringComparison.OrdinalIgnoreCase))
            {
                string candidate = Path.ChangeExtension(path, ".sav");
                savePath.Text = File.Exists(candidate) ? candidate : "";
            }
            loadedRom = path;
            romPath.Text = path;
            status.Text = "ROM seleccionada · " + Path.GetFileName(path);
        }
        catch (Exception ex)
        {
            status.Text = ex.Message;
        }
        finally
        {
            SetRomControls(true);
            generate.Enabled = update.Enabled = true;
        }
    }

    private static string ReadPath(string text, string extension)
    {
        string path = Path.GetFullPath(text.Trim().Trim('"'));
        if (!string.Equals(Path.GetExtension(path), extension, StringComparison.OrdinalIgnoreCase) || !File.Exists(path))
            throw new IOException("Selecciona un archivo " + extension + " que exista en tu equipo.");
        return path;
    }

    private void OnDownload(object? sender, CoreWebView2DownloadStartingEventArgs e)
    {
        if (!Path.GetExtension(e.ResultFilePath).Equals(".nds", StringComparison.OrdinalIgnoreCase))
            return;

        var deferral = e.GetDeferral();
        BeginInvoke(() =>
        {
            try
            {
                e.Handled = true;
                if (exporting) { e.Cancel = true; return; }
                string? save = update.Checked && copySave.Checked && savePath.TextLength != 0
                    ? ReadPath(savePath.Text, ".sav") : null;
                using var dialog = new SaveFileDialog
                {
                    Filter = "ROM de Nintendo DS (*.nds)|*.nds",
                    DefaultExt = "nds",
                    AddExtension = true,
                    OverwritePrompt = false,
                    FileName = Path.GetFileName(e.ResultFilePath),
                    RestoreDirectory = true
                };
                if (dialog.ShowDialog(this) != DialogResult.OK) { e.Cancel = true; return; }

                string output = dialog.FileName;
                if (!Path.GetExtension(output).Equals(".nds", StringComparison.OrdinalIgnoreCase))
                    throw new IOException("El archivo de destino debe tener la extensión .nds.");
                string outputSave = Path.ChangeExtension(output, ".sav");
                if (File.Exists(output) || File.Exists(outputSave))
                    throw new IOException("Ese nombre ya tiene una ROM o un guardado. Elige un nombre nuevo.");
                string partial = Path.Combine(Path.GetDirectoryName(output)!, $".boundless-{Guid.NewGuid():N}.part");
                var download = e.DownloadOperation;
                download.StateChanged += (_, _) => FinishExport(download, partial, output, save);
                e.ResultFilePath = partial;
                exporting = true;
                status.Text = "Guardando la ROM…";
            }
            catch (Exception ex)
            {
                e.Cancel = true;
                status.Text = ex.Message;
            }
            finally { deferral.Complete(); }
        });
    }

    private void FinishExport(CoreWebView2DownloadOperation download, string partial, string output, string? save)
    {
        if (download.State == CoreWebView2DownloadState.InProgress) return;
        try
        {
            if (download.State != CoreWebView2DownloadState.Completed)
                throw new IOException("La descarga de la ROM se interrumpió.");
            ExportFiles.Complete(partial, output, save);
            status.Text = save is null
                ? "ROM guardada · " + output
                : "ROM y copia del .sav guardadas. Abre la ROM y elige Continuar.";
        }
        catch (Exception ex)
        {
            status.Text = ex.Message;
        }
        finally
        {
            ExportFiles.CleanTemporaryFile(partial);
            exporting = false;
        }
    }
}
