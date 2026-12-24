# Poker Dashboard

Aplikacja na iPhone'a (Expo / React Native + TypeScript) do prowadzenia domowych gier w pokera.

## Funkcje
- **Pokoje** – stałe ekipy graczy, każdy pokój ma domyślną kwotę wpłaty.
- **Gracze** – nazwa i zdjęcie z aparatu albo z galerii.
- **Gra** – wpłaty i dokupienia (w zł) przy każdym graczu, pula na żywo; gracze mogą dosiadać się w trakcie.
- **Rozliczenie** – wpisujesz, ile komu zostało; aplikacja sprawdza, czy suma zgadza się z pulą,
  wylicza miejsca i **kto komu oddaje przy najmniejszej liczbie przelewów** (losowo spośród równie dobrych rozwiązań, z przyciskiem „Losuj ponownie”).
- **Zakończenie gry** – zapis do historii, bez możliwości edycji.
- **Statystyki** – ranking, bilans, wygrane, podium, średnie miejsce, rozkład miejsc, rekordy; filtr po pokoju.

Wszystkie dane są zapisywane lokalnie na telefonie.

## Uruchomienie na iPhonie
1. Zainstaluj na iPhonie aplikację **Expo Go** z App Store.
2. Na komputerze, w tym folderze:
   ```
   npm install
   npx expo start
   ```
3. Zeskanuj kod QR aparatem iPhone'a (telefon i komputer w tej samej sieci Wi‑Fi;
   jeśli nie działa: `npx expo start --tunnel`).

## Wersja webowa (GitHub Pages) – skrót na ekranie iPhone'a
Każdy push do gałęzi `main` buduje aplikację i publikuje ją przez GitHub Actions
(`.github/workflows/pages.yml`) pod adresem `https://<login>.github.io/poker-dashboard/`.
Repozytorium musi nazywać się **poker-dashboard** (ścieżka jest ustawiona w `app.json` → `experiments.baseUrl`).

Na iPhonie: otwórz adres w **Safari** → Udostępnij → **Do ekranu początkowego**.

## Struktura
- `app/` – ekrany (expo-router)
- `src/store.tsx` – stan aplikacji i zapis lokalny
- `src/lib/settle.ts` – algorytm rozliczeń (minimalna liczba przelewów)
- `src/lib/stats.ts` – statystyki
