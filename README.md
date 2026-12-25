# AI od środka

Polski, wielopoziomowy podręcznik techniczny. Zawiera 21 dotychczasowych lekcji kursu (1–19 zachowują pełne rozwinięcia, 20–21 rozbudowane), 106 definicji, wyszukiwanie, linki między lekcjami, źródła, przykłady, ćwiczenia i 4 kalkulatory. Lokalnie pamięta ukończone lekcje i ostatnio otwartą stronę. Nie ma backendu, analityki, reklam ani zdalnych fontów.

## Uruchomienie

Zawartość docs/ jest gotową statyczną stroną. Można uruchomić ją przez prosty serwer HTTP:

    python3 -m http.server 8080 --directory docs

Otwórz http://localhost:8080/. 

## Edycja i kompilacja

    npm ci
    npm run build
    npm test

Treści w content/NN.md, kolejność i opisy w content/catalog.json, definicje w content/glossary.tsv, źródła w content/sources.json. build.mjs generuje HTML, statyczny indeks wyszukiwania i lokalne zasoby KaTeX. CSS i JS w docs/assets. Głębokie linki działają przez kotwice; rozbudowane rozdziały można rozwijać.

## GitHub Pages

1. Utwórz repozytorium (np. ai-od-srodka), dodaj zawartość katalogu projektu. Nie dodawaj node_modules.
2. W Settings → Pages wybierz Deploy from a branch, branch main i folder /docs.
3. Po zakończeniu deployu otwórz link podany przez GitHub Pages.

Publiczny GitHub Pages oznacza dostęp publiczny; nie publikujemy żadnych osobistych rozmów, danych kont, kluczy ani informacji o prywatnych projektach. W razie ograniczeń konta lub widoczności repo sprawdź opcje hostingu GitHub Pages.

## Aktualizacja

Dodaj nowy plik Markdown i metadane do catalog.json, w razie potrzeby uzupełnij słownik i źródła. Gdy kurs wyjdzie poza aktualne 4 grupy, dostosuj zakresy groups w build.mjs i ostatnią lekcję w nawigacji. Wykonaj build oraz test links. Wygenerowane docs/ są celowo w repo, aby wdrożenie nie wymagało Node w runtime.
