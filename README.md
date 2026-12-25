# Solsidan Roleplay – webbplats V1

Statisk webbplats för Solsidan Roleplay och Solsidan Rebirth. Byggd för GitHub Pages utan serverberoende.

## Struktur

```text
index.html              Startsida
rules.html              Omdirigering till /regler/
regler/index.html       Permanent offentlig adress för regelverket
forum.html              Forumöversikt och kategoristruktur
updates.html            Development Update-sida
supporter.html          Planerade supporterpaket och supporter-PDF
about.html              Om Solsidan och tillgänglighet
assets/css/style.css    Design och layout
assets/js/main.js       Navigation och enkla interaktioner
assets/images/          Solsidan-logotyper
assets/pdf/             Offentligt regelverk
```

`rules.html` finns bara som omdirigering till den permanenta publika adressen `/regler/`. Själva regelverkssidan ligger i `regler/index.html`. Om du uppdaterar regelverket ska du uppdatera innehållet i `regler/index.html`.

## Lokal testning

Ingen installation krävs. Öppna `index.html` direkt i webbläsaren eller kör en lokal server från projektmappen:

```powershell
python -m http.server 8000
```

Öppna sedan `http://localhost:8000/`.

Kontrollera även:

- `http://localhost:8000/regler/`
- `http://localhost:8000/forum.html`
- `http://localhost:8000/updates.html`
- `http://localhost:8000/supporter.html`
- `http://localhost:8000/about.html`

## Publicering på GitHub Pages

1. Skapa ett GitHub-repository för webbplatsen.
2. Ladda upp innehållet i repositoryt.
3. Aktivera GitHub Pages under **Settings → Pages**.
4. Välj grenen och mappen `/ (root)` som publiceringskälla.
5. Vänta tills GitHub Pages har byggt och publicerat webbplatsen.

Om repositoryt heter `solsidan-website` och tillhöraren är `användarnamn` blir adressen typiskt:

```text
https://användarnamn.github.io/solsidan-website/
```

Den permanenta regelverksadressen blir då:

```text
https://användarnamn.github.io/solsidan-website/regler/
```

## Uppdatera regelverket

Lägg den nya PDF-filen i `assets/pdf/Solsidan_Rebirth_Regelverk.pdf` med samma filnamn. Adressen `/regler/` ändras inte. Uppdatera även datum och versionsinformation i `regler/index.html`.

**Använd inte Staffhandboken i detta repository.** Den är intern och ska inte publiceras.

## Forumets framtid

Discord-inloggningen använder Solsidan API 1.1.0 på Cloudflare Workers. Forumets inlägg och svar är fortfarande en prototyp. Publicera filerna i roten på GitHub Pages och behåll samma FRONTEND_URL inklusive avslutande snedstreck. Inloggning kräver samma flik och sessionStorage. Workern tillåter bara den konfigurerade webbplatsens ursprung. Testa med Discord på den publicerade sidan.

Låt bara betrodd kod köras på samma webbursprung, även i andra projekt under samma github.io-värd. Sessionsnyckeln är åtkomlig för JavaScript i fliken. Använd aldrig profiluppgifter från klienten för att ge åtkomst till skyddade funktioner. Kontrollera aktuella roller på servern först.

Innan externa tjänster skapas behöver du godkänna kostnader, konton och dataskyddsval.

### Rekommenderad datamodell

- `users`
- `categories`
- `threads`
- `posts`
- `reactions`
- `reports`
- `moderation_logs`

### Rekommenderade funktioner i turordning

1. Autentisering och roller.
2. Kategorier och trådar.
3. Svar och redigering.
4. Profilvy.
5. Sökfunktion.
6. Moderationsverktyg.

## Säkerhet

- Lägg inte in API-nycklar i HTML, JavaScript eller GitHub.
- Använd miljövariabler eller en säker backend om API-nycklar behövs.
- Publicera bara innehåll som är menat att vara offentligt.
- Granska filer innan du pushar till GitHub.

## Tillgänglighet

Sidan är byggd med:

- Tydliga rubriker och landmärken.
- Tangentbordsnavigering.
- Synliga fokusringar.
- Responsiv layout för mobil, surfplatta och dator.
- Textbaserad information som komplement till video.
- Ingen obligatorisk video för att förstå innehållet.
