param([Parameter(Mandatory)][string]$Path)
$t = [IO.File]::ReadAllText($Path)
$i = $t.IndexOf('#' + 'PS-START')
if ($i -lt 0) { Write-Output 'NO-MARKER'; exit 2 }
$errs = $null; $tokens = $null
[void][System.Management.Automation.Language.Parser]::ParseInput($t.Substring($i), [ref]$tokens, [ref]$errs)
if ($errs.Count) { $errs | ForEach-Object { 'ERR line {0}: {1}' -f $_.Extent.StartLineNumber, $_.Message }; exit 1 }
Write-Output 'PARSE-OK'
