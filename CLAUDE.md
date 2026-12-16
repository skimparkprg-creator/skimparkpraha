# Web skimparkpraha.cz – pracovní postup pro Claude

Radovan píše, co chce na webu změnit. Claude to upraví, ukáže náhled a po jeho „ok“ zveřejní.
Komunikace česky, bez technického žargonu.

## Kde co je
- Celý web je jeden soubor `public/index.html` (HTML, CSS i JS dohromady). Vedle něj fotky a `hero-placeholder.mp4`.
- Netlify zveřejňuje jen složku `public` (viz `netlify.toml`), nic se nesestavuje.
- GitHub: `skimparkprg-creator/skimparkpraha` (veřejné repo), větev `main`.
- Netlify projekt: `playful-tarsier-e085c0` (id `e1c3c2dd-a4e7-439b-97e4-4d0ba8838730`), doména skimparkpraha.cz.
- Rezervační termíny nejsou tady, ale v účtu cal.com.

## Texty jsou ve třech místech
Po načtení stránky přepíše texty slovník `const copy` (části `en:` a `cs:`) dole v `index.html`.
Každý text proto měň: v HTML, v `cs:` a v `en:`. Prvky s `data-cs`/`data-en` se překládají z těchto atributů.
Patička: HTML `<footer>`, klíč `footerLang` a řádek `const brand` (rok).

## Postup u každé změny
1. `git pull` (repo může měnit i někdo v prohlížeči).
2. Úprava v `public/index.html`.
3. Náhled: `.claude/launch.json` → `skimpark-nahled` (http://localhost:4173). Zkontrolovat počítač i mobil (375 px),
   češtinu i angličtinu (tlačítko ENG/CZ), konzoli bez nových chyb, žádné vodorovné posouvání.
4. Ukázat Radovanovi a počkat na „ok“.
5. `git commit` (česká zpráva) a `git push origin main`.
6. Zveřejnění: pokud Netlify NENÍ propojené s repem (`netlify api getSite --data '{"site_id":"e1c3c2dd-a4e7-439b-97e4-4d0ba8838730"}'` → `build_settings` je `{}`),
   spusť `netlify deploy --prod --dir public --functions netlify/functions --message "<popis>"`. Když propojené je, push stačí.
7. Ověřit živý web: `curl` na https://skimparkpraha.cz a porovnat s `public/index.html`.

Vrácení: `git revert <commit>`, push a znovu deploy. Nebo v Netlify → Deploys → starší deploy → „Publish deploy“.

## Objednávka voucheru
- Prohlížeč → `POST /api/voucher-order` (`netlify/functions/voucher-order.mjs`) → Google Forms `formResponse`
  formuláře `1FAIpQLSdRY3S5SuMLg99KURsOaCjfWrdPzqx5shcXh2IHsYmlYzeFbQ`.
- Přijato = Google vrátí 200 přímo na `/formResponse`; 400 = odmítnuto (nic neuloženo); cokoli jiného = „nevíme“,
  zákazník dostane pokyn neodesílat znovu. Potvrzovací stránka Googlu obsahuje i `FB_PUBLIC_LOAD_DATA_`!
- Zpracování (řádek v „Objednávky“ v tabulce „Skimpark Praha — vouchery“, platební e-mail s QR, PDF voucher
  po stavu „Zaplaceno“) dělá Apps Script projekt „Untitled project“ na skimparkprg@gmail.com. Nic z toho neduplikovat.
- Testovat jen s e-mailem skimparkprg@gmail.com a obdarovaným „TEST nevyřizovat“. Každý test = skutečný řádek a e-mail.
- Funkce se nasazuje jen přes `netlify deploy --prod --dir public --functions netlify/functions` (nebo propojený Git).

## Nikdy
- Do repa nedávat hesla, tajné klíče (`sk_live_…`), seznam voucherových kódů ani údaje zákazníků. Repo je veřejné.
- Nepřidávat zpět Netlify „Snippet injection“ s patičkou (patička je v kódu, byla by dvakrát).

## Otevřené věci
- Prodávající ve voucherovém formuláři je Radovan Zach (IČO 24406376), v patičce webu je provozovatel Martin Šebík.
- Rok v patičce je 2025.
- `hero-poster.jpg` (náhledový obrázek videa) neexistuje – 404, už na původním webu.
