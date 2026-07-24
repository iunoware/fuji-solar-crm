param (
    [string]$docxPath,
    [string]$pdfPath
)

$word = $null
try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0

    $doc = $word.Documents.Open($docxPath)
    # 17 represents wdFormatPDF
    $doc.SaveAs([ref]$pdfPath, [ref]17)
    $doc.Close([ref]0) # 0 = wdDoNotSaveChanges
    Write-Output "CONVERSION_SUCCESS"
} catch {
    Write-Error $_.Exception.Message
    exit 1
} finally {
    if ($word -ne $null) {
        $word.Quit()
    }
}
