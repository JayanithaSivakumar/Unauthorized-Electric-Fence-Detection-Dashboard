$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://127.0.0.1:8000/')
$listener.Start()
Write-Output "Serving HTTP on http://127.0.0.1:8000/ (Press Ctrl+C to stop)"
try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $req = $context.Request
        $path = $req.Url.AbsolutePath.TrimStart('/')
        if ($path -eq '') { $path = 'dashboard.html' }
        $file = Join-Path $PSScriptRoot $path
        if (-not (Test-Path $file)) {
            $context.Response.StatusCode = 404
            $resp = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
            $context.Response.OutputStream.Write($resp,0,$resp.Length)
            $context.Response.OutputStream.Close()
            continue
        }
        $ext = [System.IO.Path]::GetExtension($file).ToLower()
        switch ($ext) {
            '.html' { $contentType = 'text/html' }
            '.htm'  { $contentType = 'text/html' }
            '.js'   { $contentType = 'application/javascript' }
            '.css'  { $contentType = 'text/css' }
            '.json' { $contentType = 'application/json' }
            '.png'  { $contentType = 'image/png' }
            '.jpg'  { $contentType = 'image/jpeg' }
            '.jpeg' { $contentType = 'image/jpeg' }
            '.svg'  { $contentType = 'image/svg+xml' }
            default { $contentType = 'application/octet-stream' }
        }
        $context.Response.ContentType = $contentType
        $bytes = [System.IO.File]::ReadAllBytes($file)
        $context.Response.ContentLength64 = $bytes.Length
        $context.Response.OutputStream.Write($bytes,0,$bytes.Length)
        $context.Response.OutputStream.Close()
    }
} finally {
    if ($listener -and $listener.IsListening) { $listener.Stop(); $listener.Close() }
}
