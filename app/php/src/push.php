<?php
// Notifications push (Web Push, RFC 8291 + VAPID RFC 8292) écrites avec openssl, sans bibliothèque.
// Les envois sont mis en file pendant la requête, puis partent en parallèle après la réponse.
declare(strict_types=1);

/** Clés VAPID au même format que la bibliothèque web-push de Node (base64url) */
function vapid_generate(): array {
  $k = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
  $d = openssl_pkey_get_details($k)['ec'];
  return ['publicKey' => b64url("\x04" . str_pad($d['x'], 32, "\0", STR_PAD_LEFT) . str_pad($d['y'], 32, "\0", STR_PAD_LEFT)),
    'privateKey' => b64url(str_pad($d['d'], 32, "\0", STR_PAD_LEFT))];
}
function der_len(int $n): string { return $n < 128 ? chr($n) : ($n < 256 ? "\x81" . chr($n) : "\x82" . pack('n', $n)); }
function der(int $tag, string $body): string { return chr($tag) . der_len(strlen($body)) . $body; }
const P256_OID = "\x06\x08\x2a\x86\x48\xce\x3d\x03\x01\x07";
/** Clé publique P-256 brute (65 octets) → PEM */
function p256_public_pem(string $raw): string {
  $spki = der(0x30, der(0x30, "\x06\x07\x2a\x86\x48\xce\x3d\x02\x01" . P256_OID) . der(0x03, "\0" . $raw));
  return "-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode($spki), 64, "\n") . "-----END PUBLIC KEY-----\n";
}
/** Clé privée P-256 brute (32 octets) + publique → PEM (SEC 1) */
function p256_private_pem(string $d, string $pub): string {
  $sec1 = der(0x30, "\x02\x01\x01" . der(0x04, $d) . der(0xa0, P256_OID) . der(0xa1, der(0x03, "\0" . $pub)));
  return "-----BEGIN EC PRIVATE KEY-----\n" . chunk_split(base64_encode($sec1), 64, "\n") . "-----END EC PRIVATE KEY-----\n";
}
/** Signature DER (ECDSA) → r||s de 64 octets, pour le JWT ES256 */
function ecdsa_raw(string $der): string {
  $o = 2; if (ord($der[1]) & 0x80) $o += ord($der[1]) & 0x7f;
  $out = '';
  for ($i = 0; $i < 2; $i++) {
    $len = ord($der[$o + 1]); $int = substr($der, $o + 2, $len); $o += 2 + $len;
    $out .= str_pad(ltrim($int, "\0"), 32, "\0", STR_PAD_LEFT);
  }
  return $out;
}
function vapid_keys(): array {
  $s = secrets()['vapid'];
  return [config('VAPID_PUBLIC_KEY') ?: $s['publicKey'], config('VAPID_PRIVATE_KEY') ?: $s['privateKey']];
}
function vapid_header(string $endpoint): string {
  [$pub, $priv] = vapid_keys();
  $u = parse_url($endpoint);
  $head = b64url(json_encode(['typ' => 'JWT', 'alg' => 'ES256']));
  $claims = b64url(json_encode(['aud' => "{$u['scheme']}://{$u['host']}" . (isset($u['port']) ? ":{$u['port']}" : ''), 'exp' => time() + 12 * 3600, 'sub' => config('VAPID_SUBJECT', 'mailto:admin@example.com')], JSON_UNESCAPED_SLASHES));
  $key = openssl_pkey_get_private(p256_private_pem(b64url_dec($priv), b64url_dec($pub)));
  openssl_sign("$head.$claims", $sig, $key, OPENSSL_ALGO_SHA256);
  return "vapid t=$head.$claims." . b64url(ecdsa_raw($sig)) . ", k=$pub";
}
/** Chiffre le message pour un abonnement (Content-Encoding: aes128gcm) */
function push_encrypt(string $payload, string $p256dh, string $auth): string {
  $uaPub = b64url_dec($p256dh); $authSecret = b64url_dec($auth);
  $eph = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
  $e = openssl_pkey_get_details($eph)['ec'];
  $asPub = "\x04" . str_pad($e['x'], 32, "\0", STR_PAD_LEFT) . str_pad($e['y'], 32, "\0", STR_PAD_LEFT);
  $shared = openssl_pkey_derive(openssl_pkey_get_public(p256_public_pem($uaPub)), $eph, 32);
  $ikm = hash_hmac('sha256', "WebPush: info\0" . $uaPub . $asPub . "\x01", hash_hmac('sha256', $shared, $authSecret, true), true);
  $salt = random_bytes(16);
  $prk = hash_hmac('sha256', $ikm, $salt, true);
  $cek = substr(hash_hmac('sha256', "Content-Encoding: aes128gcm\0\x01", $prk, true), 0, 16);
  $nonce = substr(hash_hmac('sha256', "Content-Encoding: nonce\0\x01", $prk, true), 0, 12);
  $tag = '';
  $ct = openssl_encrypt($payload . "\x02", 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, $tag);
  return $salt . pack('N', 4096) . chr(65) . $asPub . $ct . $tag;
}

/** File d'attente : les envois partent après la réponse (voir push_flush) */
function push_queue(string $endpoint, array $keys, string $payload): void {
  $GLOBALS['__push'][] = [$endpoint, $keys, $payload];
}
function push_flush(): void {
  $q = $GLOBALS['__push'] ?? []; $GLOBALS['__push'] = [];
  if (!$q) return;
  $mh = curl_multi_init(); $handles = [];
  foreach ($q as [$endpoint, $keys, $payload]) {
    try {
      $body = push_encrypt($payload, $keys['p256dh'] ?? '', $keys['auth'] ?? '');
      $ch = curl_init($endpoint);
      curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_POSTFIELDS => $body,
        CURLOPT_HTTPHEADER => ['TTL: 2419200', 'Content-Encoding: aes128gcm', 'Content-Type: application/octet-stream', 'Authorization: ' . vapid_header($endpoint)]]);
      curl_multi_add_handle($mh, $ch);
      $handles[] = [$ch, $endpoint];
    } catch (Throwable $e) { log_line('error.log', 'push ' . $e->getMessage()); }
  }
  do { $st = curl_multi_exec($mh, $running); if ($running) curl_multi_select($mh, 1.0); } while ($running && $st === CURLM_OK);
  foreach ($handles as [$ch, $endpoint]) {
    $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    if ($code === 404 || $code === 410) run('DELETE FROM push_subs WHERE endpoint = ?', $endpoint);
    elseif ($code >= 400 || $code === 0) log_line('error.log', "push $code " . parse_url($endpoint, PHP_URL_HOST));
    curl_multi_remove_handle($mh, $ch);
  }
  curl_multi_close($mh);
}
