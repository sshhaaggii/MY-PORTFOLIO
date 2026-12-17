Add-Type -AssemblyName System.Drawing

for ($i = 1; $i -le 300; $i++) {
    $fn = [System.IO.Path]::Combine($PSScriptRoot, "frames", ("ezgif-frame-{0:D3}.jpg" -f $i))
    if (Test-Path $fn) {
        $bmp = [System.Drawing.Bitmap]::FromFile($fn)
        $w = $bmp.Width
        $h = $bmp.Height
        
        # Check bottom right corner region (1100..1200, 550..650)
        $hasBR = $false
        for ($x = 1120; $x -le 1200; $x += 5) {
            for ($y = 560; $y -le 640; $y += 5) {
                $p = $bmp.GetPixel($x, $y)
                if ($p.R -gt 40 -and $p.G -gt 40 -and $p.B -gt 40) {
                    $hasBR = $true
                    break
                }
            }
            if ($hasBR) { break }
        }
        
        if ($hasBR) {
            Write-Output ("Frame {0:D3}: Star present at Bottom Right" -f $i)
        }
        $bmp.Dispose()
    }
}
