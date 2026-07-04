#define AppName "Harvest ERP"
#define AppVersion "1.0.0"
#define AppPublisher "ASAA"
#define AppURL "https://github.com/bodajava/ASAA-FP-A"
#define AppExeName "HarvestERP.exe"
#define AppId "{{8B3F2C1A-4D5E-6F7A-8B9C-0D1E2F3A4B5C}"

[Setup]
AppId={#AppId}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
AppPublisherURL={#AppURL}
AppSupportURL={#AppURL}/issues
AppUpdatesURL={#AppURL}/releases
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
AllowNoIcons=yes
OutputDir=..\dist
OutputBaseFilename=HarvestERP_{#AppVersion}_Setup
SetupIconFile=..\DesktopWrapper\Resources\app.ico
Compression=lzma2/ultra64
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64compatible
ArchitecturesAllowed=x64compatible
WizardStyle=modern
WizardSizePercent=120
DisableProgramGroupPage=yes
PrivilegesRequired=admin
UninstallDisplayIcon={app}\{#AppExeName}
UninstallDisplayName={#AppName}
VersionInfoVersion={#AppVersion}
VersionInfoCompany={#AppPublisher}
VersionInfoDescription={#AppName} Installer
CloseApplications=yes
RestartApplications=no
MinVersion=10.0.17763

; Installer appearance (optional — only used if the .bmp files exist)

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "arabic"; MessagesFile: "compiler:Languages\Arabic.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a &desktop shortcut"; GroupDescription: "Additional shortcuts:"; Flags: checked
Name: "startupicon"; Description: "Start Harvest ERP with &Windows"; GroupDescription: "Additional shortcuts:"

[Files]
; ── Main Application ──────────────────────────────────────────────
Source: "..\DesktopWrapper\bin\Release\net8.0-windows\win-x64\publish\*"; \
    DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

; ── Node.js Runtime ───────────────────────────────────────────────
Source: "..\runtime\node\*"; \
    DestDir: "{app}\runtime\node"; Flags: ignoreversion recursesubdirs createallsubdirs; \
    Check: NodeRuntimeExists

; ── Backend (NestJS compiled) ─────────────────────────────────────
Source: "..\backend\dist\*"; \
    DestDir: "{app}\backend\dist"; Flags: ignoreversion recursesubdirs createallsubdirs

Source: "..\backend\node_modules\*"; \
    DestDir: "{app}\backend\node_modules"; Flags: ignoreversion recursesubdirs createallsubdirs

Source: "..\backend\prisma\schema.prisma"; \
    DestDir: "{app}\backend\prisma"; Flags: ignoreversion

; ── MariaDB Portable ──────────────────────────────────────────────
Source: "..\runtime\mariadb\*"; \
    DestDir: "{app}\runtime\mariadb"; Flags: ignoreversion recursesubdirs createallsubdirs; \
    Check: MariaDBExists

; ── Config Templates ──────────────────────────────────────────────
Source: "templates\my.ini"; DestDir: "{app}\runtime\mariadb"; Flags: onlyifdoesntexist skipifsourcedoesntexist
Source: "templates\app.config.json"; DestDir: "{app}"; Flags: onlyifdoesntexist skipifsourcedoesntexist

; ── Resources ─────────────────────────────────────────────────────
Source: "..\installer\assets\*"; DestDir: "{app}\Resources"; \
    Flags: ignoreversion skipifsourcedoesntexist; Check: AssetsExist

[Dirs]
Name: "{localappdata}\HarvestERP"
Name: "{localappdata}\HarvestERP\data"
Name: "{localappdata}\HarvestERP\logs"
Name: "{localappdata}\HarvestERP\WebView2"
Name: "{app}\runtime\mariadb\data"
Name: "{app}\logs"

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExeName}"; \
    WorkingDir: "{app}"; IconFilename: "{app}\{#AppExeName}"
Name: "{group}\Uninstall {#AppName}"; Filename: "{uninstallexe}"
Name: "{commondesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; \
    WorkingDir: "{app}"; Tasks: desktopicon
Name: "{userstartup}\{#AppName}"; Filename: "{app}\{#AppExeName}"; \
    Tasks: startupicon

[Registry]
; Store install path for auto-updater
Root: HKLM; Subkey: "SOFTWARE\{#AppPublisher}\{#AppName}"; \
    ValueType: string; ValueName: "InstallDir"; ValueData: "{app}"; Flags: uninsdeletekey
Root: HKLM; Subkey: "SOFTWARE\{#AppPublisher}\{#AppName}"; \
    ValueType: string; ValueName: "Version"; ValueData: "{#AppVersion}"

; Add to Windows firewall (allow Node.js)
Root: HKLM; Subkey: "SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\FirewallRules"; \
    ValueType: string; ValueName: "HarvestERP_NodeJS"; \
    ValueData: "v2.30|Action=Allow|Active=TRUE|Dir=In|Protocol=6|LPort=3001|Name=HarvestERP NodeJS|Desc=Allow Harvest ERP server|App={app}\runtime\node\node.exe|"; \
    Flags: uninsdeletevalue

[Run]
; Initialize MariaDB database
Filename: "{app}\runtime\mariadb\bin\mysql_install_db.exe"; \
    Parameters: "--datadir=""{app}\runtime\mariadb\data"" --user=root"; \
    StatusMsg: "Initializing database..."; \
    Check: NeedsDatabaseInit; Flags: runhidden waituntilterminated

; Create database and run migrations
Filename: "{app}\runtime\node\node.exe"; \
    Parameters: """{app}\backend\dist\src\main.js"" --migrate-only"; \
    WorkingDir: "{app}\backend"; \
    StatusMsg: "Setting up database schema..."; \
    Flags: runhidden waituntilterminated; \
    BeforeInstall: SetEnvForMigration

; Launch app after install
Filename: "{app}\{#AppExeName}"; \
    Description: "Launch {#AppName}"; \
    Flags: nowait postinstall skipifsilent

[UninstallRun]
; Stop any running instances
Filename: "taskkill.exe"; Parameters: "/F /IM HarvestERP.exe /T"; Flags: runhidden; RunOnceId: "StopApp"
Filename: "taskkill.exe"; Parameters: "/F /IM node.exe /T"; Flags: runhidden; RunOnceId: "StopNode"
Filename: "taskkill.exe"; Parameters: "/F /IM mariadbd.exe /T"; Flags: runhidden; RunOnceId: "StopDB"

[UninstallDelete]
Type: filesandordirs; Name: "{localappdata}\HarvestERP\WebView2"
Type: filesandordirs; Name: "{app}\runtime\mariadb\data"
Type: filesandordirs; Name: "{app}\logs"

[Code]
var
  DotNetPage: TOutputMsgWizardPage;
  WebView2Page: TOutputMsgWizardPage;
  ProgressPage: TOutputProgressWizardPage;

// ── Helper Functions ─────────────────────────────────────────────

function IsDotNet8Installed(): Boolean;
var
  Version: String;
begin
  Result := False;
  if RegQueryStringValue(HKLM, 'SOFTWARE\dotnet\Setup\InstalledVersions\x64\sharedhost', 'Version', Version) then
    Result := (CompareStr(Copy(Version, 1, 1), '8') >= 0);
  if not Result then
    if RegQueryStringValue(HKLM64, 'SOFTWARE\dotnet\Setup\InstalledVersions\x64\sharedhost', 'Version', Version) then
      Result := (CompareStr(Copy(Version, 1, 1), '8') >= 0);
end;

function IsWebView2Installed(): Boolean;
var
  Version: String;
begin
  Result := RegQueryStringValue(HKLM, 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version)
         or RegQueryStringValue(HKCU, 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version);
  if Result then
    Result := (Version <> '') and (Version <> '0.0.0.0');
end;

function NodeRuntimeExists(): Boolean;
begin
  Result := DirExists(ExpandConstant('..\runtime\node'));
end;

function MariaDBExists(): Boolean;
begin
  Result := DirExists(ExpandConstant('..\runtime\mariadb'));
end;

function AssetsExist(): Boolean;
begin
  Result := DirExists(ExpandConstant('..\installer\assets'));
end;

function NeedsDatabaseInit(): Boolean;
begin
  // Only init if data directory is empty
  Result := not FileExists(ExpandConstant('{app}\runtime\mariadb\data\ibdata1'));
end;

procedure SetEnvForMigration();
begin
  // Environment is set via the Node process launch - handled by the app
end;

// ── Install Prerequisites ────────────────────────────────────────

procedure InstallDotNet8();
var
  TmpFile: String;
  ResultCode: Integer;
begin
  ProgressPage.SetText('Downloading .NET 8 Runtime...', '');
  ProgressPage.Show;
  try
    TmpFile := ExpandConstant('{tmp}\dotnet8-installer.exe');
    if not DownloadTemporaryFile(
      'https://dotnet.microsoft.com/download/dotnet/thank-you/runtime-desktop-8.0-windows-x64-installer',
      TmpFile, '', @ProgressPage.SetProgress) then
    begin
      MsgBox('Failed to download .NET 8. Please install it manually from https://dotnet.microsoft.com/download/dotnet/8.0', mbError, MB_OK);
      Exit;
    end;
    ProgressPage.SetText('Installing .NET 8 Runtime...', '');
    Exec(TmpFile, '/quiet /norestart', '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  finally
    ProgressPage.Hide;
  end;
end;

procedure InstallWebView2();
var
  TmpFile: String;
  ResultCode: Integer;
begin
  ProgressPage.SetText('Downloading Microsoft WebView2...', '');
  ProgressPage.Show;
  try
    TmpFile := ExpandConstant('{tmp}\MicrosoftEdgeWebview2Setup.exe');
    if not DownloadTemporaryFile(
      'https://go.microsoft.com/fwlink/p/?LinkId=2124703',
      TmpFile, '', @ProgressPage.SetProgress) then
    begin
      MsgBox('Failed to download WebView2. Please install it manually.', mbError, MB_OK);
      Exit;
    end;
    ProgressPage.SetText('Installing Microsoft WebView2...', '');
    Exec(TmpFile, '/silent /install', '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  finally
    ProgressPage.Hide;
  end;
end;

// ── Wizard Pages ─────────────────────────────────────────────────

procedure InitializeWizard();
begin
  ProgressPage := CreateOutputProgressPage('Installing Prerequisites', 'Please wait while required components are installed...');
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  Result := '';

  if not IsDotNet8Installed() then
  begin
    if MsgBox('.NET 8 Runtime is required but not installed.' + #13#10 +
              'Would you like to install it now?', mbConfirmation, MB_YESNO) = IDYES then
      InstallDotNet8()
    else
    begin
      Result := '.NET 8 Runtime is required. Please install it and try again.';
      Exit;
    end;
  end;

  if not IsWebView2Installed() then
  begin
    if MsgBox('Microsoft WebView2 Runtime is required but not installed.' + #13#10 +
              'Would you like to install it now?', mbConfirmation, MB_YESNO) = IDYES then
      InstallWebView2()
    else
    begin
      Result := 'Microsoft WebView2 is required. Please install it and try again.';
      Exit;
    end;
  end;
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := False;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  IniPath: String;
  AppDataPath: String;
begin
  if CurStep = ssPostInstall then
  begin
    // Write MariaDB my.ini with correct paths
    IniPath := ExpandConstant('{app}\runtime\mariadb\my.ini');
    if not FileExists(IniPath) then
    begin
      SetIniString('mysqld', 'port', '3306', IniPath);
      SetIniString('mysqld', 'datadir', ExpandConstant('{app}\runtime\mariadb\data'), IniPath);
      SetIniString('mysqld', 'character-set-server', 'utf8mb4', IniPath);
      SetIniString('mysqld', 'collation-server', 'utf8mb4_unicode_ci', IniPath);
      SetIniString('mysqld', 'max_connections', '50', IniPath);
      SetIniString('mysqld', 'innodb_buffer_pool_size', '128M', IniPath);
      SetIniString('mysqld', 'skip-networking', '', IniPath);
      SetIniString('mysqld', 'bind-address', '127.0.0.1', IniPath);
      SetIniString('client', 'port', '3306', IniPath);
      SetIniString('client', 'character-sets-dir', ExpandConstant('{app}\runtime\mariadb\share\charsets'), IniPath);
    end;

    // Create AppData directories
    AppDataPath := ExpandConstant('{localappdata}\HarvestERP');
    ForceDirectories(AppDataPath);
    ForceDirectories(AppDataPath + '\data');
    ForceDirectories(AppDataPath + '\logs');
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usUninstall then
  begin
    if MsgBox('Do you want to remove all Harvest ERP data (database, settings, logs)?'
      + #13#10 + 'Warning: This cannot be undone!',
      mbConfirmation, MB_YESNO) = IDYES then
    begin
      DelTree(ExpandConstant('{localappdata}\HarvestERP'), True, True, True);
    end;
  end;
end;
