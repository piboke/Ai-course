# Weryfikacja 25.12.2026
- PASS: 24 strony HTML (21 lekcji + program, słownik i laboratorium), wszystkie linki lokalne i kotwice, zero błędów renderowania wzorów KaTeX.
- PASS: rzeczywisty podgląd desktopowy w przeglądarce, nawigacja pierwsza lekcja, oznaczenie ukończenia; widoczna aktualizacja postępu na innej lekcji; rozwinięcie/zwinięcie wszystkich sekcji.
- PASS: wyszukanie teacher forcing, bezpośredni link do definicji i sekcji, automatyczne otwarcie sekcji z kotwicy. Sprawdzone wyrenderowane wzory z lekcji 11.
- PASS: cztery kalkulatory z wartościami domyślnymi: cos=1, L=2, CE=1,40761, attention=[1,46212;0,537883]; zmiana przeciwnie skierowanego wektora daje cos=-1.
- PASS: mobilny podgląd 390×844, menu lekcji, otwieranie sekcji, brak poziomego przewijania całej strony w testowanej lekcji 21.
- Automatycznego testu headless w terminalu nie wykonano: brak zainstalowanego Chromium i niedostępna dystrybucja. Weryfikacja interakcji została wykonana przez działający podgląd przeglądarkowy.
