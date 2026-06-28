function U([int]$codePoint) {
  [char]::ConvertFromUtf32($codePoint)
}

function U2([int]$codePointA, [int]$codePointB) {
  (U $codePointA) + (U $codePointB)
}

$path = 'src/App.tsx'
$lines = Get-Content -LiteralPath $path
$out = New-Object System.Collections.Generic.List[string]

$inPacket = $false
$inGame = $false
$packetIndex = 0
$gameIndex = 0

$packetIcons = @(
  (U 0x1F9E7),
  (U 0x1F4AC),
  (U 0x1F41F),
  (U 0x1F33F),
  (U 0x1F3AD),
  (U 0x1F525)
)

$gameEmojis = @(
  (U 0x1F40D),
  (U 0x1F3A1),
  (U 0x1F36C),
  (U 0x2728)
)

$symbolsGames = @(
  (U 0x1F3AE),
  (U 0x1F36C),
  (U 0x2728),
  (U 0x1FAE7),
  (U 0x1F3A0),
  (U 0x1F4AB)
)

$symbolsAdmin = @(
  (U2 0x1F6E0 0xFE0F),
  (U 0x1F496),
  (U 0x2728),
  (U 0x1F338),
  (U 0x1F9C1),
  (U 0x1F380)
)

$warningEmoji = U 0x1F337
$defaultNoticeEmoji = U 0x1F496
$siteLogo = U 0x1F9E7
$activityEmoji = U 0x1F388
$giftEmoji = U 0x1F381
$targetEmoji = U 0x1F9C1
$emptyEmoji = U 0x1F9E1
$smileEmoji = U 0x1F642
$faceEmoji = U2 0x25D5 0x203F

foreach ($line in $lines) {
  if ($line.StartsWith('const PACKET_SKIN_META: Record<')) {
    $inPacket = $true
    $packetIndex = 0
    $out.Add($line)
    continue
  }

  if ($inPacket) {
    if ($line.Trim() -eq '};') {
      $inPacket = $false
      $out.Add($line)
      continue
    }

    if ($line.StartsWith('    icon: ')) {
      $out.Add("    icon: '$($packetIcons[$packetIndex])',")
      $packetIndex++
      continue
    }
  }

  if ($line.StartsWith('const GAME_ITEMS = [')) {
    $inGame = $true
    $gameIndex = 0
    $out.Add($line)
    continue
  }

  if ($inGame) {
    if ($line.Trim() -eq '];') {
      $inGame = $false
      $out.Add($line)
      continue
    }

    if ($line.StartsWith("    emoji: '")) {
      $out.Add("    emoji: '$($gameEmojis[$gameIndex])',")
      $gameIndex++
      continue
    }
  }

  if ($line.Contains("avatarEmoji: '")) {
    $out.Add("    avatarEmoji: '$smileEmoji',")
    continue
  }

  if ($line.Contains('<div className="site-logo">')) {
    $out.Add('            <div className="site-logo">' + $siteLogo + '</div>')
    continue
  }

  if ($line.Contains("emoji={notice.tone === 'warning' ?")) {
    $out.Add("            emoji={notice.tone === 'warning' ? '$warningEmoji' : '$defaultNoticeEmoji'}")
    continue
  }

  if ($line.Contains('<div className="activity-emoji">')) {
    $out.Add('        <div className="activity-emoji">' + $activityEmoji + '</div>')
    continue
  }

  if ($line.Contains('<div className="envelope-face">')) {
    $out.Add('        <div className="envelope-face">' + $faceEmoji + '</div>')
    continue
  }

  if ($line.Contains('<div className="history-icon">')) {
    $out.Add('              <div className="history-icon">' + $giftEmoji + '</div>')
    continue
  }

  if ($line.Contains('<span className="target-chip-emoji">')) {
    $out.Add('        <span className="target-chip-emoji">{selectedChannel?.emoji ?? ''' + $targetEmoji + '''}</span>')
    continue
  }

  if ($line.StartsWith("  const symbols = page === 'games' ?")) {
    $gamesJoined = [string]::Join("', '", $symbolsGames)
    $adminJoined = [string]::Join("', '", $symbolsAdmin)
    $out.Add("  const symbols = page === 'games' ? ['$gamesJoined'] : ['$adminJoined'];")
    continue
  }

  if ($line.Contains('<div className="empty-emoji">')) {
    $out.Add('      <div className="empty-emoji">' + $emptyEmoji + '</div>')
    continue
  }

  $out.Add($line)
}

Set-Content -LiteralPath $path -Value $out -Encoding utf8
