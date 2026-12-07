<?php
declare(strict_types=1);
session_start();
if (empty($_SESSION['csrf'])) { $_SESSION['csrf'] = bin2hex(random_bytes(32)); }
$errors = [];
$success = false;
$name = '';
$email = '';
$subject = '';
$message = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $name = trim((string)($_POST['name'] ?? ''));
  $email = trim((string)($_POST['email'] ?? ''));
  $subject = trim((string)($_POST['subject'] ?? ''));
  $message = trim((string)($_POST['message'] ?? ''));
  if (!hash_equals((string)$_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) $errors[] = 'Sesiunea formularului a expirat. Reîncarcă pagina și încearcă din nou.';
  if (mb_strlen($name) < 2 || mb_strlen($name) > 80) $errors[] = 'Numele trebuie să aibă între 2 și 80 de caractere.';
  if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) $errors[] = 'Introdu o adresă de e-mail validă.';
  if (mb_strlen($subject) < 3 || mb_strlen($subject) > 120) $errors[] = 'Subiectul trebuie să aibă între 3 și 120 de caractere.';
  if (mb_strlen($message) < 20 || mb_strlen($message) > 3000) $errors[] = 'Mesajul trebuie să aibă între 20 și 3.000 de caractere.';
  if (!$errors) {
    try {
      $host = getenv('DB_HOST') ?: '127.0.0.1';
      $db = getenv('DB_NAME') ?: 'workbase';
      $user = getenv('DB_USER') ?: 'workbase';
      $pass = getenv('DB_PASSWORD') ?: 'workbase';
      $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
      ]);
      $stmt = $pdo->prepare('INSERT INTO contact_submissions (name, email, subject, message) VALUES (:name, :email, :subject, :message)');
      $stmt->execute(['name'=>$name, 'email'=>$email, 'subject'=>$subject, 'message'=>$message]);
      $success = true;
      $name = $email = $subject = $message = '';
      $_SESSION['csrf'] = bin2hex(random_bytes(32));
    } catch (Throwable $e) {
      error_log('Workbase contact form: '.$e->getMessage());
      $errors[] = 'Nu am putut salva mesajul acum. Încearcă din nou puțin mai târziu.';
    }
  }
}
function e(string $value): string { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
?><!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Ia legătura cu echipa Workbase."><title>Contact — Workbase</title><link rel="stylesheet" href="css/site.css"><script defer src="js/i18n.js"></script><script defer src="js/site.js"></script></head><body><header class="site-header"><a class="wordmark" href="index.html"><span class="logo">W.</span>Workbase</a><button class="menu-toggle" aria-label="Deschide meniul" aria-expanded="false">☰</button><nav class="menu"><a href="index.html" data-i18n="nav.home">Acasă</a><a href="features.html" data-i18n="nav.features">Funcționalități</a><a href="about.html" data-i18n="nav.about">Despre Workbase</a><a class="active" href="contact.php" data-i18n="nav.contact">Contact</a></nav><div class="header-actions"><button class="theme-toggle" data-theme-switch aria-label="Toggle light and dark theme">◐</button><button class="language-toggle" data-lang-switch>EN</button><a class="button button-dark" href="http://localhost:3000" data-i18n="nav.login">Intră în aplicație ↗</a></div></header><main class="content-page"><section class="page-hero reveal"><p class="eyebrow">04 / CONTACT</p><h1 data-i18n="contact.title">Hai să vorbim.</h1><p class="lead" data-i18n="contact.lead">Spune-ne ce ai nevoie. Îți răspundem cât de curând.</p></section><section class="contact-layout"><div class="contact-aside reveal"><p class="eyebrow" data-i18n="contact.note">UN MESAJ DESCHIDE O UȘĂ</p><h2 data-i18n="contact.aside">Povestește-ne<br>despre echipa ta.</h2><p data-i18n="contact.body">Fie că explorezi Workbase sau ai o întrebare despre produs, suntem aici să te ajutăm.</p><a href="mailto:hello@workbase.example">hello@workbase.example ↗</a></div><div class="contact-form-wrap reveal"><?php if ($success): ?><div class="notice success" role="status">Mesajul tău a fost trimis. Mulțumim!</div><?php endif; ?><?php if ($errors): ?><div class="notice error" role="alert"><strong>Verifică formularul:</strong><ul><?php foreach ($errors as $error): ?><li><?= e($error) ?></li><?php endforeach; ?></ul></div><?php endif; ?><form method="post" action="contact.php" class="contact-form" novalidate><input type="hidden" name="csrf" value="<?= e((string)$_SESSION['csrf']) ?>"><label for="name" data-i18n="form.name">Numele tău</label><input id="name" name="name" required minlength="2" maxlength="80" autocomplete="name" value="<?= e($name) ?>" placeholder="Alex Lee"><label for="email" data-i18n="form.email">Adresa de e-mail</label><input id="email" name="email" type="email" required maxlength="190" autocomplete="email" value="<?= e($email) ?>" placeholder="alex@companie.ro"><label for="subject" data-i18n="form.subject">Subiect</label><input id="subject" name="subject" required minlength="3" maxlength="120" value="<?= e($subject) ?>" placeholder="Cum te putem ajuta?"><label for="message" data-i18n="form.message">Mesaj</label><textarea id="message" name="message" required minlength="20" maxlength="3000" rows="6" placeholder="Scrie-ne câteva detalii..."><?= e($message) ?></textarea><small data-i18n="form.helper">Toate câmpurile sunt obligatorii. Mesajul are între 20 și 3.000 de caractere.</small><button class="button button-dark" type="submit" data-i18n="form.send">Trimite mesajul ↗</button></form></div></section></main><footer class="site-footer"><a class="wordmark" href="index.html"><span class="logo">W.</span>Workbase</a><span data-i18n="footer.tagline">UN WORKSPACE. TOTUL SINCRONIZAT.</span><span>© <i data-year></i> WORKBASE</span></footer></body></html>
