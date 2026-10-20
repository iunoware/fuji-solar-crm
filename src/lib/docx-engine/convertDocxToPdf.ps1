param (
    [string]$docxPath,
    [string]$pdfPath
)

$ErrorActionPreference = "Stop"

# Ensure Word startup does not trigger modal default program prompt
try {
    $wordOptionsPath = "HKCU:\Software\Microsoft\Office\16.0\Word\Options"
    if (Test-Path $wordOptionsPath) {
        Set-ItemProperty -Path $wordOptionsPath -Name "AlertIfNotDefault" -Value 0 -Type DWord -ErrorAction SilentlyContinue
    }
} catch { }

# Bounded retry helper for transient COM errors (e.g. RPC_E_CALL_REJECTED 0x80010001)
function Invoke-ComWithRetry {
    param (
        [scriptblock]$Action,
        [int]$MaxRetries = 10,
        [int]$DelayMs = 400,
        [string]$OpName = "COM Operation"
    )

    $attempt = 0
    while ($attempt -lt $MaxRetries) {
        $attempt++
        try {
            return & $Action
        } catch {
            $msg = $_.Exception.Message
            $hr = $_.Exception.HResult
            $isTransient = ($hr -eq [int]0x80010001) -or 
                           ($msg -like "*0x80010001*") -or 
                           ($msg -like "*rejected by callee*") -or 
                           ($msg -like "*busy*") -or 
                           ($hr -eq [int]0x800706BA)

            if ($isTransient -and ($attempt -lt $MaxRetries)) {
                Start-Sleep -Milliseconds $DelayMs
            } else {
                throw
            }
        }
    }
}

$word = $null
$doc = $null

try {
    # 1. Instantiate Word.Application
    $word = Invoke-ComWithRetry -OpName "Instantiate Word" -Action {
        New-Object -ComObject Word.Application
    }

    # Suppress UI and alerts
    Invoke-ComWithRetry -OpName "Set Word Properties" -Action {
        $word.Visible = $false
        $word.DisplayAlerts = 0 # 0 = wdAlertsNone
    }

    # 2. Open Document in ReadOnly mode with conversion confirmations disabled
    $doc = Invoke-ComWithRetry -OpName "Open Document" -Action {
        $word.Documents.Open($docxPath, $false, $true, $false)
    }

    # 3. Export to PDF (wdExportFormatPDF = 17)
    Invoke-ComWithRetry -OpName "Export PDF" -Action {
        try {
            $doc.ExportAsFixedFormat($pdfPath, 17)
        } catch {
            # Fallback to SaveAs if ExportAsFixedFormat is unavailable
            $doc.SaveAs([ref]$pdfPath, [ref]17)
        }
    }

    # 4. Close Document (0 = wdDoNotSaveChanges)
    if ($doc -ne $null) {
        Invoke-ComWithRetry -OpName "Close Document" -Action {
            $doc.Close([ref]0)
        }
        [System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null
        $doc = $null
    }

    # 5. Quit Word
    if ($word -ne $null) {
        Invoke-ComWithRetry -OpName "Quit Word" -Action {
            $word.Quit([ref]0)
        }
        [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
        $word = $null
    }

    Write-Output "CONVERSION_SUCCESS"
} catch {
    Write-Error $_.Exception.Message
    exit 1
} finally {
    if ($doc -ne $null) {
        try { $doc.Close([ref]0) } catch { }
        try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null } catch { }
        $doc = $null
    }
    if ($word -ne $null) {
        try { $word.Quit([ref]0) } catch { }
        try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null } catch { }
        $word = $null
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
