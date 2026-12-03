# Aventura – Micii Exploratori

Aplicație educațională statică pentru copii, cu activități de alfabet, numere, forme, animale, jocuri, desen și conținut ortodox pentru copii.

## Rulare locală

Aplicația nu are nevoie de Supabase, bază de date sau instalare de pachete.

1. Descarcă sau clonează repository-ul.
2. Deschide terminalul în folderul proiectului.
3. Pornește un server local:

```powershell
py -m http.server 8000
```

4. Deschide în browser: http://localhost:8000

Este recomandat un server local în locul deschiderii directe a fișierului `index.html`, pentru ca toate fișierele audio să fie încărcate consecvent.

## Sunet

- La prima vizită, alege grupa de vârstă și apasă „Ascultă instrucțiunile”.
- Dacă browserul blochează redarea automată, apasă un buton de pronunțare sau butonul de repetare.
- Dacă o înregistrare nu poate fi redată, aplicația încearcă vocea română disponibilă în browser.
- Unele litere românești cu diacritice folosesc vocea browserului, deoarece nu au încă înregistrări individuale.

## Date și progres

Progresul, numele copilului și desenul sunt păstrate local în browser, în `localStorage`. Nu există cont de utilizator sau sincronizare între dispozitive. Pentru resetare: Zona Părinților → Resetează progresul.

## Verificare automată

Cu Node.js instalat, rulează:

```bash
node scripts/validate.js
```

Verificarea controlează sintaxa JavaScript, ID-urile HTML duplicate și existența fișierelor audio folosite de aplicație. Este configurat și un workflow GitHub Actions pentru verificare la push și la pull request.

## Structură

- `index.html` – interfața și logica aplicației
- `audio/` – înregistrările, ghidajele și efectele sonore
- `scripts/validate.js` – verificări automate
- `.github/workflows/validate.yml` – verificare automată în GitHub Actions
