param([int]$First=1,[int]$Last=912)
# For local search only. The en-GB OCR engine misses Portuguese accents.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$null=[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$method=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Length -eq 1 -and $_.GetGenericArguments().Length -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1' } | Select-Object -First 1
function Read-WindowsOperation($op,[Type]$t) {
    $method.MakeGenericMethod($t).Invoke($null,@($op)).GetAwaiter().GetResult()
}
$path=Join-Path $PSScriptRoot '../coimbra-timeline/library/research-26/uc/rossa-silva-2001-divercidade-urbanografia-de-coimbra-uc-2110-1.pdf'
if (!(Test-Path -LiteralPath $path)) {$path=Join-Path $PSScriptRoot '.cache/probes/uc2110_0.pdf'}
$dir=Join-Path $PSScriptRoot '.cache/rossa'
[void][System.IO.Directory]::CreateDirectory($dir)
$engine=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('en-GB'))
if (!$engine){throw 'Windows OCR en-GB is not installed'}
for ($n=$First; $n -le $Last; $n++) {
    $fn=Join-Path $dir ('{0:0000}.txt' -f $n)
    if (Test-Path -LiteralPath $fn) {continue}
    $jpg=Join-Path $dir ('{0:0000}.jpg' -f $n)
    if (!(Test-Path -LiteralPath $jpg)){continue}
    $f=Read-WindowsOperation ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path -LiteralPath $jpg).Path)) ([Windows.Storage.StorageFile])
    $stream=Read-WindowsOperation ($f.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
    $dec=Read-WindowsOperation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bitmap=Read-WindowsOperation ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $o=Read-WindowsOperation ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    [System.IO.File]::WriteAllText($fn,($o.Lines.Text -join [Environment]::NewLine))
    $bitmap.Dispose()
    $stream.Dispose()
    if ($n % 25 -eq 0) {Write-Output $n; [GC]::Collect()}
}
