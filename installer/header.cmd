@echo off
setlocal
set "PHD_SELF=%~f0"
set "PHD_CTX=%~1"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:PHD_SELF); $i=$t.IndexOf('#'+'PS-START'); Invoke-Expression $t.Substring($i)"
exit /b %ERRORLEVEL%
#PS-START
