# SeedGenerator

*[English version below](#english)*

Generator mnemonica zgodnego z **BIP39** bez użycia komputerowego generatora losowości (RNG).

Cała entropia pochodzi wyłącznie z potasowanej fizycznej talii 52 kart oraz czasu kolejnych kliknięć użytkownika (łączonych przez SHA-512), co gwarantuje brak powtarzalności nawet przy identycznym układzie kart.

## Dwie wersje

1. **Samodzielny plik HTML (`index.html`)** — zalecany do użytku **offline**:
   - Jeden plik do samodzielnego audytu (ścisłe CSP `default-src 'none'`, zero zapytań sieciowych, zero `Math.random` / `getRandomValues`).
   - Wbudowana oficjalna lista 2048 słów BIP39 oraz generowanie kodów **Standard SeedQR** i **CompactSeedQR** (SeedSigner).
   - Interfejs PL / EN.
2. **Aplikacja desktopowa C# (`SeedGenerator.exe`)** — minimalistyczny WinForms (.NET Framework 4.5.2 na Windows lub Mono na Linux/macOS):
   - Automatyczny język PL / EN (na podstawie języka systemu).
   - Opcjonalne własne pole `salt` (UTF-8).

## Instrukcja

- Przygotuj talię 52 kart.
- Potasuj ją metodą ['riffle shuffle'](https://en.wikipedia.org/wiki/Shuffling#Riffle) co najmniej 7 razy.
- Wybierz długość mnemonica (12, 15, 18, 21 lub 24 słowa).
- Klikaj kolejne wylosowane karty zgodnie z poleceniami:
  - **HTML:** jedna talia (35–51 kart); dla 24 słów program poprosi o ponowne potasowanie i wskazanie jeszcze 10 kart.
  - **C#:** dwa rozdania (po 14–26 kart z dwóch tasowań); przed startem możesz wpisać własny tekst w pole `salt`.
- Odczytaj wygenerowany mnemonic (w HTML możesz dodatkowo zeskanować SeedQR).

## Pobieranie

Gotowe pliki do pobrania w zakładce [Releases](https://github.com/Rav3nPL/SeedGenerator/releases) (wraz z sumami SHA-256).

Działa? Również nie ufasz generatorom losowości z komputera?

Tipbox: `1Rav3nkMayCijuhzcYemMiPYsvcaiwHni`

---

## English

A **BIP39** mnemonic generator that does not rely on any computer random number generator (RNG).

All entropy comes solely from a physically shuffled 52-card deck combined with the timing of your clicks (chained via SHA-512), ensuring unique output even for the same card sequence.

### Two versions

1. **Standalone HTML (`index.html`)** — recommended for **offline** use:
   - Single auditable file (strict CSP `default-src 'none'`, zero network requests, no `Math.random` / `getRandomValues`).
   - Embedded official 2048-word BIP39 wordlist and **Standard SeedQR** / **CompactSeedQR** output (SeedSigner compatible).
   - PL / EN interface.
2. **C# desktop app (`SeedGenerator.exe`)** — minimal WinForms app (.NET Framework 4.5.2 on Windows, or Mono on Linux/macOS):
   - Automatic PL / EN language detection from system locale.
   - Optional custom `salt` input (UTF-8).

### Instructions

- Prepare a standard 52-card deck.
- Shuffle it using the [riffle shuffle](https://en.wikipedia.org/wiki/Shuffling#Riffle) at least 7 times.
- Choose the desired mnemonic length (12, 15, 18, 21, or 24 words).
- Click each drawn card in order, following the prompts:
  - **HTML:** one deck (35–51 cards); for 24 words, reshuffle and draw 10 more cards in round 2.
  - **C#:** two deals (14–26 cards each from two shuffles); optionally enter custom text into `salt` before starting.
- Read your generated mnemonic (and optionally scan the SeedQR in the HTML version).

### Download

Prebuilt files and SHA-256 checksums are available on the [Releases](https://github.com/Rav3nPL/SeedGenerator/releases) page.

Works for you? Don't trust computer RNGs either?

Tipbox: `1Rav3nkMayCijuhzcYemMiPYsvcaiwHni`
