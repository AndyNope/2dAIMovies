$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Runtime.WindowsRuntime

$audioDirectory = Join-Path $PSScriptRoot '..\public\audio'
New-Item -ItemType Directory -Force -Path $audioDirectory | Out-Null

$clips = @(
  @{ File = 'shop-order.wav'; Text = 'Im U N Q Shop wählt der Kunde sein Gerät und bestellt es ganz einfach online.' },
  @{ File = 'delivery.wav'; Text = 'Unser U N Q Lieferwagen bringt die vorkonfigurierte Hardware direkt nach Hause oder ins Büro.' },
  @{ File = 'autopilot.wav'; Text = 'Auspacken, einschalten. Windows Autopilot richtet das Gerät automatisch ein.' },
  @{ File = 'managed-service.wav'; Text = 'Und danach? Wir kümmern uns um Betrieb, Updates und Support. Jeden Tag.' },
  @{ File = 'closing.wav'; Text = 'Workplace as a Service von U N Q. Einfach bestellt. Schnell einsatzbereit.' }
)

$synthesizerType = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows, ContentType=WindowsRuntime]
$streamType = [Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows, ContentType=WindowsRuntime]
$synthesizer = [Activator]::CreateInstance($synthesizerType)
$voice = $synthesizerType::AllVoices | Where-Object { $_.DisplayName -eq 'Microsoft Katja' }

if (-not $voice) {
  throw 'The Windows voice Microsoft Katja (de-DE) is not installed.'
}

$synthesizer.Voice = $voice
$asTaskMethod = [System.WindowsRuntimeSystemExtensions].GetMethods() |
  Where-Object {
    $_.Name -eq 'AsTask' -and
    $_.IsGenericMethod -and
    $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  } |
  Select-Object -First 1

if (-not $asTaskMethod) {
  throw 'Could not initialize the Windows speech synthesis API.'
}

try {
  foreach ($clip in $clips) {
    $outputPath = Join-Path $audioDirectory $clip.File
    $operation = $synthesizer.SynthesizeTextToStreamAsync($clip.Text)
    $streamTask = $asTaskMethod.MakeGenericMethod($streamType).Invoke($null, @($operation))
    $stream = $streamTask.GetAwaiter().GetResult()
    $readerType = [Windows.Storage.Streams.DataReader, Windows, ContentType=WindowsRuntime]
    $reader = [Activator]::CreateInstance($readerType, $stream.GetInputStreamAt(0))
    $loadOperation = $reader.LoadAsync([uint32]$stream.Size)
    $loadTask = $asTaskMethod.MakeGenericMethod([uint32]).Invoke($null, @($loadOperation))
    $null = $loadTask.GetAwaiter().GetResult()
    $bytes = New-Object byte[] ([int]$stream.Size)
    $reader.ReadBytes($bytes)
    [System.IO.File]::WriteAllBytes($outputPath, $bytes)
    $reader.Dispose()
    $stream.Dispose()
    Write-Output "Generated $($clip.File)"
  }
}
finally {
  $synthesizer.Dispose()
}
