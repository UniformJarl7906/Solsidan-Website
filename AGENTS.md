# Agentinstruktioner för Solsidan-Website

Detta är en statisk webbplats för Solsidan Roleplay. Projektet ska vara lätt att underhålla och fungera på GitHub Pages.

## Viktiga regler

- Hela webbplatsen ska vara på svenska.
- Använd inte Staffhandboken eller annan intern personalinformation i detta repository.
- Publicera bara offentliga dokument i `assets/pdf/`, till exempel `Solsidan_Rebirth_Regelverk.pdf` och `Solsidan_Rebirth_Supporterpaket.pdf`.
- Visa inga påhittade spelarstatistik, öppningsdatum, serverstatus, användare eller inlägg.
- Lagra inga hemligheter, API-nycklar eller tokens i frontend-koden.
- Minimizera externa beroenden. Google Fonts är för närvarande den enda externa resursen.

## Struktur

- `index.html`, `rules.html`, `forum.html`, `updates.html`, `supporter.html`, `about.html`: sidor i roten.
- `regler/index.html`: permanent publik adress för regelverket. `rules.html` är bara en omdirigering.
- `assets/`: CSS, JavaScript, bilder och PDF.
- `README.md`: installation, publicering och framtida utveckling.

## Publicering

Webbplatsen är statisk. GitHub Pages kan publicera den direkt från repositoryrots `/` med antingen `main` eller `gh-pages`-gren.

Den permanenta regelverksadressen är `/regler/`. Om du ändrar regelverkets innehåll ska du uppdatera `regler/index.html` med korrekta relativa sökvägar (`../assets/...` och `../forum.html` osv.).

## Testning

Kör en lokal statisk server innan du publicerar, exempelvis:

```powershell
python -m http.server 8000
```

Kontrollera navigation, mobil layout och PDF-länkarna.
