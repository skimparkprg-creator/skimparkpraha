# Web skimparkpraha.cz

Celý web je jeden soubor: [`public/index.html`](public/index.html). Vedle něj leží fotky a video.
Co se uloží do větve `main`, objeví se zhruba do minuty na skimparkpraha.cz.

## Jak něco změnit (stačí prohlížeč)

1. Otevři `public/index.html` a klikni na tužku vpravo nahoře.
2. Text najdi přes Ctrl+F (na Macu Cmd+F) a přepiš ho.
3. Klikni na **Commit changes**, napiš, co měníš, a zvol **Create a new branch**.
4. Potvrď a založ **pull request**. Netlify do něj přidá odkaz na náhled webu.
5. Projdi náhled na počítači i na mobilu, česky i anglicky.
6. Když sedí, klikni na **Merge pull request**. Tím jde změna na web.

## Pozor: většina textů je v souboru víckrát

Web má češtinu a angličtinu. Texty jsou v HTML a znovu ve slovníku `const copy` dole v souboru
(část `en:` a část `cs:`). Po načtení stránky **vyhraje slovník**.

Když měníš text, změň ho proto na třech místech: v HTML, v `cs:` a v `en:`.

| Co měníš | Kde to je |
|---|---|
| Ceny | jen v HTML, hledej `t-price` |
| Názvy a popisy vstupů | HTML, `tierNames`, `tier1` až `tier3` |
| Texty v úvodu | HTML, `heroTitle`, `heroSub` |
| Provozovatel a IČO v patičce | HTML a `footerLang` |
| Rok v patičce | HTML a řádek `const brand` |
| Telefon, e-mail, adresa | hledej `tel:`, `mailto:` a `id="kontakt"` |
| Termíny rezervací | ne tady, ale v účtu cal.com |

## Fotky

Otevři složku `public`, dej **Add file → Upload files** a nahraj fotku.
Když má nahradit starou, musí mít úplně stejný název včetně velkých písmen (`_MG_4250.jpg`).
Fotky předem zmenši, ideálně pod 500 kB.

## Vouchery

Tlačítko „Koupit dárkový voucher“ je v úvodní sekci pod tlačítky „Rezervovat termín“ a „Mrknout na ceník“ (`id="voucher"` v `public/index.html`). Údaje o prodávajícím jsou pod tlačítkem „Info“.
Rozbalí formulář přímo na stránce. Údaje odešle serverová funkce `netlify/functions/voucher-order.mjs`
jako odpověď do produkčního Google formuláře. Řádek v listu „Objednávky“, platební e-mail i PDF voucher
dělá dál stávající Apps Script (spouštěč „From form – On form submit“ → `onVoucherOrder`).

Když se ve Google formuláři změní otázky, cena nebo texty, musí se změnit i tady:
ID polí (`entry.…`) jsou ve funkci, texty v sekci `voucher` v `index.html`.

## Když se něco pokazí

Otevři sloučený pull request a klikni na **Revert**, pak nový pull request slouč. Web se vrátí do předchozího stavu.

## Co sem nikdy nepatří

Repo je veřejné. Nedávej sem hesla, tajné klíče (třeba `sk_live_…` ze Stripe), seznam voucherových kódů ani údaje zákazníků.
Platební odkaz ze Stripe je v pořádku, ten je veřejný.
