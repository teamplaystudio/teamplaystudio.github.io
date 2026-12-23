# TeamPlay Studio · praca nad witryną

## Jedna polityka prywatności dla wszystkich gier

Każda nowa gra i każda zmiana sposobu przetwarzania danych wymaga aktualizacji istniejącej [polityki](privacy.html) w językach angielskim i polskim. Publiczny adres to `https://teamplaystudio.com/privacy.html`. Używaj go w grze, Play Console i AdMob. Nie dodawaj osobnych polityk, plików PDF ani kopii dla kolejnych gier.

1. Pobierz aktualny stan `origin/main`. Sprawdź równoległe zmiany i pracuj na własnej gałęzi. Zachowaj istniejące sekcje, odsyłacze i funkcje witryny.
2. Sprawdź zakres danych swojej gry w kodzie i właściwej wersji wydania. W obu artykułach w `privacy.html` dodaj lub popraw odsyłacz w `ul.games` i sekcję z identyfikatorem `en-<slug>` lub `pl-<slug>`. W grze na Androida wpisz faktyczny pakiet w `data-package` i widocznym tekście. Zachowaj dotychczasowe identyfikatory sekcji także przy zmianie nazwy gry.
3. Opisz zapis, wiek i pominięcie pytania, konta, reklamy, zakupy, dostawców, typy i cele danych, odbiorców, okresy przechowywania, usuwanie i dokładne ścieżki zmiany zgód. Wspólne informacje utrzymuj raz na język. Zaktualizuj obie daty po zmianie treści. Nie przypisuj wszystkim grom zachowania jednego tytułu.
4. Sprawdź kartę gry w [index.html](index.html). Dodaj lub zaktualizuj ją, gdy wymaga tego zakres gry. Linki na karcie mogą prowadzić do `./privacy.html#en-<slug>` i `./privacy.html#pl-<slug>`. Nawigacja i stopka zachowują ogólne adresy `#en` i `#pl`.
5. Starsze adresy trzech gier są wyłącznie przekierowaniami. Zachowaj je dla zainstalowanych wersji. Jeśli w równoległej gałęzi powstała oddzielna polityka, przenieś jej potwierdzone informacje do wspólnej sekcji, a stary adres pozostaw jako przekierowanie. Nowe gry korzystają od początku ze wspólnego adresu.
6. Przed scaleniem pobierz najnowsze zmiany, przejrzyj różnice wspólnych plików i uruchom `node _tools/check-privacy.mjs`, `node --check studio.js` oraz `git diff --check`. Sprawdź oba języki, odsyłacze, dostęp bez logowania i widok telefonu. Potwierdź zgodność z formularzem bezpieczeństwa danych konkretnej gry.

Sama edycja nie oznacza zgody na wdrożenie. Przed publikacją uzyskaj zgodę właściciela na zakres zmian. Po wdrożeniu sprawdź, czy pod wspólnym adresem dostępna jest aktualna treść dotycząca danej gry. Sam status HTTP 200 tego nie potwierdza.

Nie nadpisuj katalogu prototypów ani materiałów innych gier. Do publicznego repozytorium nie dodawaj dokumentacji wewnętrznej, plików wydań, kluczy, tokenów ani prywatnych linków.
