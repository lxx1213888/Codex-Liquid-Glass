@echo off
setlocal
set "compiler=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%compiler%" (
    echo The .NET Framework 4 compiler for Windows x64 was not found.
    exit /b 1
)
"%compiler%" /nologo /target:winexe /optimize+ /codepage:65001 /r:System.Management.dll /r:System.Windows.Forms.dll /out:"%~dp0LiquidGlass.exe" "%~dp0Launcher.cs"
if errorlevel 1 exit /b 1
echo Built LiquidGlass.exe
