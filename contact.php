<?php
// StudiaKodu — простий обробник форми для CityHost
// Змініть email на ваш корпоративний:
$to = 'hello@studiocode.com.ua';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = htmlspecialchars(trim($_POST['name'] ?? ''));
    $email = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
    $message = htmlspecialchars(trim($_POST['message'] ?? ''));

    if ($name && $email && $message && filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $subject = 'Нова заявка з studiocode.com.ua';
        $body = "Ім'я: $name\nEmail: $email\n\nПовідомлення:\n$message";
        $headers = "From: $email\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";

        if (mail($to, $subject, $body, $headers)) {
            header('Location: index.html?sent=1');
        } else {
            header('Location: index.html?sent=0');
        }
    } else {
        header('Location: index.html?sent=0');
    }
    exit;
}
?>
