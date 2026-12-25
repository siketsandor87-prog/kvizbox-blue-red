/* ============================================================================
 * PARTYBOX – Detailed Hungarian Game Guide, Rules & Rich Categories (52 games)
 * Used by the main hub (index.html) for the "📖 Leírás" modal, category
 * grouping, player-count filtering, and "🎲 Mit játsszunk?" picker.
 * ============================================================================ */
window.PARTYBOX_GUIDES = {
  sz_milliomos: { group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'], minP: 1, maxP: 30, time: '10–20 perc', diff: 'Közepes', summary: 'Szilveszteri Legyen Ön is Milliomos 15 szinttel, SVG hatszögekkel, 4 segítséggel és árnyék-tippeléssel!', rules: ['Válaszolj helyesen a 15 nehezedő kérdésre az 50 millió Ft-ért.', 'Használd az 50:50, Közönség, Telefonos vagy Kérdéscsere segítségeket.', 'A többiek árnyék-tippelőként szerezhetnek bónuszpontokat!'], tip: '5. és 10. kérdés után garantált nyereményhatár!' },
  sz_honfoglalo: { group: 'Stratégia & 1v1', cats: ['crowd', 'strategy', 'quiz'], minP: 2, maxP: 30, time: '15–25 perc', diff: 'Közepes', summary: '19 megyés antik Magyarország-térkép, 3 tornyos várak, ágyúgolyó-ostrom és élő tippelős eredményfelfedés!', rules: ['Először válasszatok bázisvárat, majd tippelős kérdésekkel foglaljátok el a szabad megyéket.', 'Ezután körönként támadhattok szomszédos megyéket feleletválasztós párbajokkal.', 'Döntetlennél villám-tippelés dönt; a várak 3 találat után omlanak le!'], tip: 'Gyűjtsd be a 🍾 pezsgőbónusz megyéket Pajzsért vagy Duplázóért!' },
  sz_szerencsekerek: { group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'], minP: 1, maxP: 30, time: '10–20 perc', diff: 'Könnyű', summary: '24 cikkelyes fizikai kerék, 3D-s betűforgató tábla, Duplázó és Rablás mezők!', rules: ['Pörgesd meg a kereket a telefonodon, majd válassz mássalhangzót.', '25.000 Ft-ért magánhangzót is vásárolhatsz.', 'Bármikor beírhatod a teljes megfejtést +100.000 Ft bónuszért!'], tip: 'Figyelj a RABLÁS mezőre — elveheted más csapat környereményét!' },
  sz_all_az_alku: { group: 'Buli & Humor', cats: ['crowd', 'party'], minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű', summary: '22 ezüst aktatáska 1 Ft-tól 50 millióig — táskaőr blöffökkel és Bankár hívásokkal!', rules: ['Válassz 1 saját táskát, a többiek pedig őrzik a maradék táskákat.', 'A táskaőrök blöffölhetnek a telefonjukról a táskák tartalmáról.', 'Minden kör végén dönts a Bankár ajánlatáról: Áll az alku vagy Nem áll az alku!'], tip: 'Ha sok nagy összeg maradt bent, ne add el olcsón!' },
  sz_maradj_talpon: { group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'], minP: 2, maxP: 25, time: '10–20 perc', diff: 'Közepes', summary: 'Kör alakú stúdióaréna, 20 mp-es hiányos betűs párbaj és csapóajtó-zuhanás!', rules: ['A Főjátékos kihív egy játékost a körből.', '20 másodperced van beírni a hiányos szót vagy a hiányzó betűket.', 'Aki kifut az időből, alatta kinyílik a csapóajtó!'], tip: 'A Főjátékosnak 2 PASSZ lehetősége van!' },
  sz_monopoly: { group: 'Klasszikus Társas', cats: ['classic', 'crowd'], minP: 2, maxP: 20, time: '15–30 perc', diff: 'Közepes', summary: 'Gyorsított Szilveszteri Monopoly 28 mezővel, 2 induló telekkel, házakkal és élő árveréssel!', rules: ['Mindenki 150.000 Ft-tal és 2 véletlenszerű telekkel indul.', 'Dobj a kockával, vegyél telkeket vagy bocsásd őket élő árverésre!', 'Teljes színcsoportnál építs házakat és szállodát!'], tip: 'Az Ingyenes Parkoló kasszája begyűjti a Pezsgőadókat!' },
  sz_romi: { group: 'Kártya & Kaszinó', cats: ['cards', 'classic'], minP: 2, maxP: 12, time: '15–25 perc', diff: 'Közepes', summary: 'Valódi 106 lapos magyar Römi 2 Jokerrel, legyező-kézzel és 51 pontos nyitással!', rules: ['Húzz a pakliból vagy a dobópakliból, majd tegyél le sorozatokat/terceket.', 'Az első lerakásnak el kell érnie az 51 pontot.', 'A kör végén dobj ki egy lapot — aki először elfogy, nyer!'], tip: 'Rendezd a lapjaidat Szín vagy Érték szerint egy gombnyomással!' },
  sz_uno: { group: 'Kártya & Kaszinó', cats: ['cards', 'party', 'crowd'], minP: 2, maxP: 20, time: '10–20 perc', diff: 'Könnyű', summary: 'UNO Káosz halmozható +2/+4 lapokkal, színváltós háttérrel és valódi UNO! / Lebuktatás gombbal!', rules: ['Rakj azonos színű vagy számú lapot, illetve akciókártyát.', 'A +2 és +4 lapok továbbhalmozhatók!', 'Ha 2 lapod marad, nyomd meg az UNO! gombot, különben lebuktathatnak!'], tip: '9+ főnél automatikusan 4 fős csapatokban játszotok!' },
  sz_poker: { group: 'Kártya & Kaszinó', cats: ['cards', 'strategy'], minP: 2, maxP: 18, time: '15–30 perc', diff: 'Közepes', summary: 'Texas Hold\'em Kaszinó Est telefonos kártyaleső (peek) gesztussal és automatikus kiértékeléssel!', rules: ['Tartsd nyomva a telefonodon a zárt lapjaidat a leséshez!', 'Dobj, tarts vagy emelj a licitcsúszkával a Flop, Turn és River körökben.', 'A végén a rendszer automatikusan kiértékeli a legjobb 5 lapos kezet!'], tip: 'Blöffölj okosan a Riveren!' },
  sz_activity: { group: 'Buli & Humor', cats: ['party', 'crowd'], minP: 2, maxP: 30, time: '15–30 perc', diff: 'Könnyű', summary: 'Valós idejű HTML5 élő rajzpad (telefonról azonnal a TV-re), égő bomba és nyitott rablás!', rules: ['A soron lévő játékos megkapja a titkos feladványt (Rajzolás, Mutogatás, Körülírás).', 'Rajzolásnál minden vonás azonnal megjelenik a nagy képernyőn!', 'Az utolsó 10 másodpercben bármelyik csapat rabolhat!'], tip: 'Ha csapatod kitalálja, +3 mezőt léptek előre!' },
  sz_kvizbox: { group: 'Buli & Humor', cats: ['crowd', 'party', 'quiz'], minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű', summary: 'Kvízbox Blue-Red Szilveszteri Káosz kiadás: Dupla vagy Semmi, Pontrablás, Tükörkép és Vaksötét!', rules: ['Válaszolj minél gyorsabban a 4 színes gomb egyikével.', 'Minden 3. kérdésnél Káosz módosító aktiválódhat!', 'Tükörképnél a telefonodon fejjel lefelé lesznek a gombok!'], tip: 'A gyorsaság 500-tól 1000 pontig skálázódik!' },
  szilveszter: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'quiz', 'classic', 'cards'],
    minP: 1, maxP: 30, time: '15–120 perc', diff: 'Könnyű',
    summary: 'Az egész estés Szilveszteri PartyBox platform 11 prémium játékkal: TV + Telefonos stúdió módban (/szilveszter/tv) vagy TV nélküli Csak Telefonos módban!',
    rules: [
      'Indítsd a TV/Projektor stúdiót laptopon (/szilveszter/tv), a vendégek pedig telefonon QR-kóddal vagy szobakóddal lépnek be — vagy válasszátok a Csak Telefonos módot TV nélkül!',
      'Automatikus létszám-kezelés: 2–5 főnél egyéni, 6–10 főnél páros, 11+ főnél 4 nagy klán (többségi szavazással). 1 fős próbához botok is bekapcsolhatók.',
      'Tartalmazza: Legyen Ön is Milliomos, Honfoglaló, Szerencsekerék, Áll az alku, Maradj talpon!, Monopoly Szilveszter, Römi (106 lap), UNO Káosz, Texas Hold\'em Póker, Activity Élő Rajzpad és Kvízbox Káosz!'
    ],
    tip: 'Belépéskor rajzolj saját neon avatárt a telefonodon — végig elkísér a TV-n és a bajnokságon!'
  },
  zuma: {
    group: 'Ügyességi & Árkád', cats: ['party', 'strategy'],
    minP: 1, maxP: 1, time: '5–15 perc', diff: 'Közepes',
    summary: 'Az eredeti PopCap Zuma Deluxe hű böngészős változata valódi eredeti sprite-okkal, 22 pályával és 38 eredeti hangeffekttel!',
    rules: [
      'Forgasd a középen ülő kőbékát az egérrel, lőj bal klikkel, és cseréld a következő golyót jobb klikkel vagy Space billentyűvel.',
      'Ha 3 vagy több azonos színű golyó összeér, felrobbannak — az összezáródó láncok hatalmas láncreakciót (COMBO) indítanak!',
      'Töltsd fel a Zuma-csíkot, gyűjtsd a bónuszokat (Lassítás, Visszatekerés, Robbanás, Lézer, 2× Pontszorzó) és az arany érméket.',
      'Tipp: játék közben az „E” billentyűvel megnyílik a vizuális pályaszerkesztő, amellyel bármelyik sín finomhangolható!'
    ],
    tip: 'Célozz a réseken keresztül az arany Zuma-érmékre +500 bónuszpontért!'
  },
  zuma2: {
    group: 'Ügyességi & Árkád', cats: ['party', 'strategy'],
    minP: 1, maxP: 1, time: '5–20 perc', diff: 'Választható',
    summary: 'A Zuma modernizált 2.5D kiadása 4 látványos témával, 4 választható karakterrel, 10 új pályával és speciális golyókkal!',
    rules: [
      'Válassz a 4 karakter közül: Kőbéka (+20% kombó), Tűzszalamandra (minden 8. lövés Tűzgolyó), Időbagoly (lassabb lánc, hosszabb bónusz) vagy Villámgepárd (dupla sebesség + állandó célzó).',
      'Az új speciális golyók: Kőgolyó (2 találat vagy robbanás kell hozzá), Joker (minden színhez illik), Láncvillám (3 azonos színű golyót csap ki bárhol a pályán).',
      'A ⚙️ Beállításokban állítható a nehézség, célzóvonal, színvak mód, FX erősség, és JSON-ként menthető/betölthető a játékállás.'
    ],
    tip: 'Próbáld ki a Neon Éjszaka témát a Villámgepárddal dupla koponyás pályán!'
  },
  milliomos: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '10–20 perc', diff: 'Közepes',
    summary: 'A legendás TV kvízműsor 50 millióért — 2–4 fős csapatversenyben (akár 20–30 fővel), egyéniben vagy szóló stúdió módban!',
    rules: [
      'Csapat módban 2–4 csapat (Piros, Kék, Zöld, Arany) egyszerre mássza meg a 15 lépcsős nyereménylétrát (10 000 Ft → 50 000 000 Ft).',
      'Minden csapattárs a saját telefonján szavaz (A/B/C/D) — élőben látszik, ki mire szavaz, és a csapat többségi válasza (vagy a 🔒 Véglegesítés gomb) rögzíti a választ.',
      '3 klasszikus segítség áll rendelkezésre: ✂️ Felező (50:50), 📊 Közönség segítsége (élő szavazással) és 📞 Telefonos szakértő.',
      'Party módban mindenki végigmegy a 15 kérdésen és gyűjti a forintokat; Klasszikus TV módban a hiba kiesést és garantált nyereményt (250 000 Ft / 3 000 000 Ft) jelent!'
    ],
    tip: '20 fős társaságnál állítsd 4 csapatra és használd a 🎲 Sorsolás gombot a lobbiban!'
  },
  szerencsekerek: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '10–20 perc', diff: 'Könnyű',
    summary: 'A klasszikus TV-s Szerencsekerék 2–4 csapatra vagy szólóra: pörgess, tippelj betűket és fejtsd meg a magyar feladványokat!',
    rules: [
      'A soron lévő csapat vagy játékos megpörgeti az animált kereket (50 000 – 500 000 Ft, DUPLA, PASSZ vagy CSŐD).',
      'Mássalhangzó tippelésével pénzt gyűjtesz minden találatért; 50 000 Ft-ért magánhangzót is vásárolhatsz.',
      'Ha már tudod a teljes közmondást, filmcímet vagy slágert, írd be és kattints a 💡 Megfejtés gombra!',
      '3, 5 vagy 7 kör végén a legtöbb forintot gyűjtő csapat nyer.'
    ],
    tip: 'Csapat módban használjátok a 🎲 Sorsolást, és üvöltsétek be közösen a betűket!'
  },
  allazalku: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'strategy'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: '22 ezüst táska 1 Ft-tól 50 millióig — közös buli táskanyitogatás és élő szavazás a Bankár ajánlatáról!',
    rules: [
      'Először válasszátok ki a saját szerencsetáskátokat (többszereplős buliban minden vendég őriz 1-1 táskát!).',
      'Körönként egyre kevesebb táskát nyittok ki — a cél, hogy a kis összegek essenek ki és a milliók benn maradjanak.',
      'Minden kör végén hív a Bankár egy ajánlattal: mindenki szavazhat a telefonján (🤝 Áll az alku vs 🔥 Tovább!).',
      'Ha a végéig elmentek, az utolsó 2 táskánál dönthettek: megtartjátok a sajátot vagy cseréltek!'
    ],
    tip: 'Tegyétek ki a TV-re, hogy az egész társaság együtt izguljon a 50 milliós táskáért!'
  },
  maradjtalpon: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 25, time: '10–15 perc', diff: 'Közepes',
    summary: 'Villámgyors hiányos betűs párbajkvíz a csapóajtók fölött — 20 mp óra, 2 passz, csak egy maradhat talpon!',
    rules: [
      'A középen álló kihívó választ egy ellenfelet a körben álló játékosok (vagy szólóban 5 bot) közül.',
      'Felváltva kaptok rövid meghatározásokat és hiányos betűs szavakat (pl. B _ L _ T _ N) — 20 másodperced van begépelni!',
      'Ha elakadsz, használhatod a ⏭️ PASSZ gombot, amivel átadod a kört (korlátozott számú passz van!).',
      'Aki kifut az időből, beesik a csapóajtón; a győztes növeli a nyereményalapot és új ellenfelet hív ki.'
    ],
    tip: 'Nem számít az ékezet vagy kis/nagybetű — csak legyél gyorsabb az óránál!'
  },
  feud: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'A legendás 100-ból 1 / Family Feud 2–4 csapatra: tippeljétek meg a 6 leggyakoribb magyar választ!',
    rules: [
      'Minden körben 100 megkérdezett ember top 6 válaszát kell megtalálni a táblán.',
      'A soron lévő csapat addig tippelhet, amíg ki nem pucolja a táblát vagy össze nem gyűjt 3 piros X-et.',
      '3 X után a következő csapat egyetlen tippel elrabolhatja a kör teljes pontszámát!',
      '3, 4 vagy 6 kör végén a legtöbb pontot gyűjtő csapat nyer.'
    ],
    tip: 'Használjátok a 🎲 Sorsolás gombot 20 fős társaságnál!'
  },
  jeopardy: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '15–20 perc', diff: 'Közepes',
    summary: '5 témakör × 5 pontértékű (100 → 500 pt) klasszikus TV kvíztábla rejtett Napi Duplázóval!',
    rules: [
      'A soron lévő csapat választ egy témakört és pontértéket (100-tól 500 pontig).',
      'Helyes válasszal megkapják a pontot; hibánál a pontérték fele levonódik.',
      'A táblán el van rejtve egy 🌟 Napi Duplázó mező, amely dupla pontot ér!',
      'A tábla végén a legtöbb ponttal rendelkező csapat nyer.'
    ],
    tip: 'A 400–500 pontos mezők nehezebbek, de gyorsan megfordítják a meccset!'
  },
  lyrics: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '8–12 perc', diff: 'Könnyű',
    summary: 'Magyar és külföldi bulislágerek: folytasd a dalszöveget időre, akár 30 fővel egyszerre!',
    rules: [
      'Minden körben kapsz egy híres sláger sort (pl. Reptér, Gyöngyhajú lány, Az éjjel soha nem érhet véget).',
      'Válaszd ki a 4 opció közül a pontos folytatást, mielőtt lejár az óra!',
      'A gyorsabb válasz és a 3+ hibátlan sorozat extra bónuszpontot ér.'
    ],
    tip: 'Bátran énekeljétek közben hangosan a refrént!'
  },
  priceisright: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Tippeld meg meglepő tárgyak és luxuscikkek árát Ft-ban — de ne lőj fölé!',
    rules: [
      'Mindenki egyszerre beírja a telefonján, szerinte hány forintba kerül a képernyőn látható tárgy.',
      'Aki a valódi ár fölé tippel, kiesik abból a körből!',
      'Aki alulról a legközelebb jár, megnyeri a kört (+100 pt, 5%-on belül +200 pt telitalálat!).'
    ],
    tip: 'Inkább tippelj picit óvatosabban, mint hogy 1000 Ft-tal fölé lőj!'
  },
  kancellar: {
    group: 'Blöff & Titkos Szerep', cats: ['crowd', 'party', 'bluff', 'strategy'],
    minP: 1, maxP: 12, time: '15–25 perc', diff: 'Közepes',
    summary: 'Secret Hitler magyarul: Reformerek vs. Szabotőrök + a Titkos Kancellár a parlamentben!',
    rules: [
      'Mindenki titkos szerepet kap: 🔵 Reformer, 🔴 Szabotőr vagy 👑 Titkos Kancellár.',
      'Az Elnök jelöl egy Kancellárt, a parlament pedig ✅ JA / ❌ NEIN szavazással dönt.',
      'A megalakult kormány 3 törvénykártyából 1-et eldob, 1-et elfogad (Reform vagy Szabotázs).',
      '5 Reform törvénnyel a Reformerek nyernek; 6 Szabotázs törvénnyel (vagy ha 3 Szabotázs után a Titkos Kancellárt megválasztják) a Szabotőrök győznek!'
    ],
    tip: '1 játékos módban 4 okos Bot ellen is kipróbálhatod!'
  },
  justone: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'creative'],
    minP: 1, maxP: 25, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Kooperatív partijáték: írjatok 1-1 segítő szót a kitalálónak — az azonos szavak megsemmisülnek!',
    rules: [
      'Egy játékos a Kitaláló (ő nem látja a titkos szót), mindenki más titokban ír 1 egyedi segítő szót.',
      'Mielőtt a Kitaláló látná őket, a rendszer automatikusan kihúzza az összes egyforma szót!',
      'A megmaradt egyedi nyomokból a Kitaláló megpróbálja eltalálni a titkos szót — közösen gyűjtitek a csapatpontot.'
    ],
    tip: 'Kerüld a legkézenfekvőbb szót, mert azt biztosan más is beírja!'
  },
  honfoglalo: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz', 'strategy'],
    minP: 1, maxP: 30, time: '10–20 perc', diff: 'Közepes',
    summary: 'Hódítsd meg Magyarország 19 vármegyéjét tippelős és kvízes csatákban!',
    rules: [
      'A játék elején 2–4 csapat (vagy 1 fős módban te + botok) indul a valódi Magyarország-térképen.',
      'Terjeszkedéskor tippelős kérdésekre válaszoltok — aki közelebb jár a helyes számhoz, az választhat először szomszédos megyét.',
      'A csatakörökben kvízpárbajjal támadhatod az ellenfelek megyéit és várait; döntetlennél villámtipp dönt!',
      'A játék végén a legtöbb pontot érő birodalom tulajdonosa nyer.'
    ],
    tip: 'Használd a 🎲 Véletlen csapatsorsolást nagy társaságnál!'
  },
  badchoices: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'adult'],
    minP: 1, maxP: 30, time: '15–30 perc', diff: 'Könnyű',
    summary: 'A népszerű kínos kérdéskártyás társasjáték online, duplázó téttel és közönségtippeléssel.',
    rules: [
      'Az aktív kérdező húz egy kínos vagy vicces „Megtetted-e már / Megtennéd-e?” kártyát, és kiválaszt egy célpontot.',
      'Akár Duplázó tétet is tehet, ha biztos benne, hogy a célpont IGEN-t fog válaszolni!',
      'Közben a többi játékos is tippelhet a válaszra plusz pontokért.',
      'A normál és 18+ csomagok szabadon kapcsolhatók a szobában.'
    ],
    tip: '18+ móddal garantált a házibuli hangulat!'
  },
  dumbdeath: {
    group: 'Buli & Humor', cats: ['crowd', 'party'],
    minP: 1, maxP: 30, time: '10–20 perc', diff: 'Könnyű',
    summary: 'Abszurd katasztrófahelyzetek — írj túlélési tervet, és ne te kapd a legtöbb szavazatot!',
    rules: [
      'Minden körben kapsz egy őrült életveszélyes helyzetet (pl. „Zombiapokalipszis egy IKEA-ban”).',
      'Mindenki röviden leírja a telefonján, hogyan próbálna túlélni.',
      'A társaság névtelenül elolvassa a terveket és megszavazza, melyik a leghülyébb — annak a szerzője életet veszít!',
      'Az utolsó talpon maradt túlélő nyeri a meccset.'
    ],
    tip: 'Minél kreatívabb vagy abszurdabb a terved, annál nehezebb kiesni.'
  },
  mutyi: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'strategy'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Gyanús közbeszerzések, NAV-razzia és árulás — ki szedi meg magát börtön nélkül?',
    rules: [
      'Minden körben egy busás közbeszerzés érkezik az asztalra.',
      'Titokban választhatsz: 💰 Mutyizol (nagy pénz, de razzia esetén buksz), 🕵️ Felnyomod a többieket (jutalom, ha volt mutyizó), vagy 😇 Tiszta maradsz.',
      'Ha valaki feljelent, lecsap a NAV és a mutyizók a dutyiba kerülnek!',
      'A végén a legnagyobb vagyonnal rendelkező játékos győz.'
    ],
    tip: 'Figyeld, ki mennyire kapzsi — néha egy jól időzített feljelentés viszi a bankot!'
  },
  chaos: {
    group: 'Buli & Humor', cats: ['crowd', 'party'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Pörgős Piros vs. Kék csapatkáosz 20 másodperces sakkórával!',
    rules: [
      'A két csapat felváltva kap őrült, gyors bulifeladatokat (pl. „Sorolj fel 3 piros gyümölcsöt!”, „Utánozz egy pingvint!”).',
      'Közben ketyeg a csapat saját 20 másodperces órája!',
      'Amint teljesítettétek a feladatot, nyomjátok meg a KÉSZ gombot — ekkor átfordul az óra az ellenfélre.',
      'Az a csapat veszít, amelyiknek előbb elfogy az ideje!'
    ],
    tip: 'Hangosan, egy szobában ülve a legőrültebb!'
  },
  mafia: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'strategy'],
    minP: 1, maxP: 30, time: '15–30 perc', diff: 'Közepes',
    summary: 'A klasszikus „Alszik a város” szerepjáték — teljesen automata moderátorral!',
    rules: [
      'Mindenki titkos szerepet kap a telefonján: Maffia, Orvos, Nyomozó vagy Civil.',
      'Éjszaka a Maffia célpontot választ, az Orvos megvédhet valakit, a Nyomozó pedig leleplezhet egy gyanúsítottat.',
      'Nappal megbeszélitek a nyomokat és közös szavazással kiszavaztok egy gyanúsítottat.',
      'A Civilek nyernek, ha minden Maffiózót kiszavaznak; a Maffia nyer, ha túlerőbe kerül.'
    ],
    tip: 'Nincs szükség játékmesterre — a rendszer mindent vezényel!'
  },
  truth: {
    group: 'Buli & Humor', cats: ['crowd', 'party'],
    minP: 1, maxP: 30, time: '10–20 perc', diff: 'Könnyű',
    summary: 'Sztorizós hazugságvizsgáló: vajon igazat mond a barátod, vagy profin kamuzik?',
    rules: [
      'A kör mesélője kap egy témát, és a telefonja titokban megmondja neki: IGAZAT mondjon vagy KAMUZZON.',
      'Elmeséli a rövid történetét a társaságnak — a többiek kérdezhetnek is tőle!',
      'Ezután mindenki szavaz: Igaz vagy Kamu?',
      'Aki eltalálja, pontot kap; ha a mesélő átverte a többséget, ő zsebeli be a bónuszt!'
    ],
    tip: 'Pókerarccal a legvadabb kamu is hihető!'
  },
  kvizbox: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 50, time: '5–20 perc', diff: 'Könnyű',
    summary: 'A zászlóshajó! 2.690+ magyar kérdés, 1 fős mód, felolvasós Gyerek mód és Szilveszteri Party mód.',
    rules: [
      'Választhatsz 1 fős rekorddöntést, 8–9 éveseknek szóló felolvasós Gyerek módot, vagy akár 50 fős többjátékos szobát.',
      'Multiplayerben 4 játékmód (Pontgyűjtő, 3 Élet, Csapatcsata, Klasszikus), Bónusz körök és Joker segítségek várnak.',
      'Google-bejelentkezéssel a rekordjaid automatikusan felkerülnek a globális Top 50 ranglistára!'
    ],
    tip: 'Próbáld ki a Bónusz köröket és a Csapatcsatát TV-re kivetítve!'
  },
  bingo: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'classic'],
    minP: 1, maxP: 50, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Online szilveszteri és házibuli Bingó egyedi 5×5-ös szelvényekkel akár 50+ főnek.',
    rules: [
      'Minden vendég egyedi, véletlenszerű 5×5-ös Bingó-szelvényt kap a telefonjára.',
      'A szobagazda kézzel vagy automata időzítővel húzza a számokat.',
      'Bármely teljes sor, oszlop vagy átló kirakásakor nyomd meg a BINGÓ gombot — a rendszer azonnal ellenőrzi!'
    ],
    tip: 'Későn érkező vendégek is bármikor be tudnak csatlakozni!'
  },
  majority: {
    group: 'Buli & Humor', cats: ['crowd', 'party'],
    minP: 1, maxP: 50, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Gondolkodj úgy, mint a többség! Aki a legnépszerűbb választ adja, pontot kap.',
    rules: [
      'Minden körben egy vicces kérdésre 4 válaszlehetőségből kell választanotok.',
      'Nincs „jó” vagy „rossz” válasz — az nyer pontot, aki a többséggel szavaz!',
      'Aki a legkevesebb szavazatot kapott opciót választja, megkapja a 🐮 Különc jelvényt.'
    ],
    tip: '20–50 fős társaságban elképesztően pörgős!'
  },
  activity: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'classic', 'adult'],
    minP: 1, maxP: 30, time: '20–40 perc', diff: 'Könnyű',
    summary: 'A legendás rajzolós, mutogatós, körülírós csapatjáték 430 magyar feladvánnyal.',
    rules: [
      'Akár 6 csapat is versenyezhet (önkéntes vagy véletlen csapatsorsolással).',
      'A soron lévő játékos 3, 4 vagy 5 pontos kártyát választ: rajzolás (élő vásznon!), mutogatás vagy körülírás.',
      'Ha a csapat időn belül kitalálja, megkapja a pontokat; Nyílt körben minden csapat tippelhet!'
    ],
    tip: 'Klasszikus, Buli és 18+ csomagok is keverhetők!'
  },
  spy: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'strategy'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Mindenki ismeri a titkos helyszínt — kivéve a Kémet! Leplezzétek le egymást!',
    rules: [
      'Minden játékos megkapja a titkos helyszínt (pl. Űrállomás, Strand, Bank), kivéve az 1–4 Kémet.',
      'Körben furfangos kérdéseket tesztek fel egymásnak úgy, hogy a Kém ne jöjjön rá a helyszínre.',
      'A végén szavazással próbáljátok elkapni a Kémet!'
    ],
    tip: 'Ne kérdezz túl konkrétat, mert a Kém könnyen leolvassa a helyszínt!'
  },
  bluff: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '15–20 perc', diff: 'Közepes',
    summary: 'Találj ki hihető kamuválaszt furcsa tényekhez és verd át a többieket!',
    rules: [
      'Kaptok egy meglepő, kevéssé ismert ténykérdést.',
      'Mindenki beír egy hihetőnek tűnő kamu választ — ezek közé a rendszer elrejti az igazi megoldást is.',
      'Pontot kapsz, ha eltalálod az igazit, és PLUSZ pontot mindenki után, aki bedőlt a te kamudnak!'
    ],
    tip: 'Írj komoly, lexikonszerű kamu választ — arra szavaznak a legtöbben!'
  },
  chain: {
    group: 'Buli & Humor', cats: ['party'],
    minP: 1, maxP: 16, time: '10–20 perc', diff: 'Könnyű',
    summary: 'Telefonos rajzolós „súgójáték” — írj mondatot, rajzolj, tippelj, nevess!',
    rules: [
      'Első körben mindenki ír egy őrült mondatot.',
      'A következő körben valaki más mondatát kell lerajzolnod az ujjaddal.',
      'Utána a következő játékos a rajzod alapján megpróbálja kitalálni az eredeti mondatot — a végén végignézitek az egész láncot!'
    ],
    tip: 'Akkor a legviccesebb, ha senki sem tud igazán rajzolni!'
  },
  mostlikely: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'adult'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Titkos szavazás a barátokra: „Ki nyerne lottón és veszítené el 1 hét alatt?”',
    rules: [
      'Minden körben megjelenik egy „Ki tenné meg leginkább...” kérdés.',
      'Mindenki titokban rászavaz arra a játékosra, akire a leginkább illik.',
      'A szavazás végén látványosan kiderül, ki kapta a legtöbb voksot!'
    ],
    tip: 'Bekapcsolható a fűszeresebb 18+ kérdéscsomag is.'
  },
  bomb: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '5–10 perc', diff: 'Könnyű',
    summary: 'Mondj gyorsan egy szót a témához és add tovább a ketyegő bombát, mielőtt robban!',
    rules: [
      'Megjelenik egy kategória (pl. „Magyar városok”, „Autómárkák”) és elindul a véletlen idejű bomba.',
      'Akinek a kezében van, hangosan mond egy odaillő szót, majd gyorsan megnyomja a TOVÁBBADÁS gombot!',
      'Akinél felrobban a bomba, pontot veszít.'
    ],
    tip: 'Soha nem tudhatod, 4 vagy 18 másodperc múlva robban!'
  },
  poker: {
    group: 'Kártya & Kaszinó', cats: ['cards'],
    minP: 1, maxP: 8, time: '15–45 perc', diff: 'Közepes',
    summary: 'Valódi Texas Hold’em Póker privát lapokkal a telefonodon, vakokkal és TV móddal.',
    rules: [
      'Minden játékos 2 privát lapot kap a saját kijelzőjére, középen pedig 5 közös lap (Flop, Turn, River) érkezik.',
      'Passz (Check), Tartás (Call), Emelés (Raise), All-In és Dobás (Fold) teljes szabályrendszerrel.',
      'A rendszer automatikusan kiértékeli a kezeket (Pár, Két pár, Drill, Sor, Flöss, Full, Póker, Royal Flöss) és szétosztja a kasszát.'
    ],
    tip: 'TV / Kivetítő módban a nagy képernyő lesz a pókerasztal!'
  },
  rummy: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'classic'],
    minP: 1, maxP: 6, time: '15–30 perc', diff: 'Közepes',
    summary: 'Klasszikus 106 lapos Magyar Römi 2 Jokerrel, sorokkal, tercekkel és felrakással.',
    rules: [
      'Minden körben húzol egy lapot a pakliból vagy a dobott lapok közül.',
      'Rakj le szabályos sorokat (azonos színű egymást követő lapok) vagy szetteket (3–4 azonos értékű különböző színű lap) — a Joker bármit helyettesít!',
      'A köröd végén dobj el egy lapot; aki először kifogy a lapjaiból, megnyeri a leosztást!'
    ],
    tip: 'Kattints több lapra a kezedben, majd a LERAKÁS gombra a sor/terc lerakásához.'
  },
  meme: {
    group: 'Buli & Humor', cats: ['crowd', 'party'],
    minP: 1, maxP: 30, time: '10–20 perc', diff: 'Könnyű',
    summary: 'Írj a legpoénosabb feliratot vicces helyzetekhez — ki lesz a kör Memekirálya?',
    rules: [
      'Minden körben egy vicces mém-helyzet jelenik meg.',
      'Minden játékos megírja a saját ütős feliratát.',
      'A társaság névtelenül szavaz a legviccesebbre — a nyertes bezsebeli a pontokat!'
    ],
    tip: 'A belsős baráti poénok mindig tarolnak!'
  },
  cah: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'cards', 'adult'],
    minP: 1, maxP: 20, time: '15–30 perc', diff: 'Könnyű',
    summary: 'Fekete Lapok (Cards Against Humanity) — kíméletlenül vicces mondatkiegészítő kártyajáték.',
    rules: [
      'Minden körben egy játékos a Bíró, és felolvas egy hiányos Fekete Kártyát.',
      'A többiek a kezükben lévő Fehér Kártyák közül titokban kiválasztják a legabszurdabb kiegészítést.',
      'A Bíró kiválasztja a kedvencét — annak gazdája kapja a kör pontját!'
    ],
    tip: 'Igazítsd a lapodat ahhoz, hogy éppen ki a Bíró!'
  },
  tabu: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '15–25 perc', diff: 'Könnyű',
    summary: 'Magyarázd körül a feladványt az 5 tiltott Tabu-szó kimondása nélkül!',
    rules: [
      'Két csapat (Piros vs. Kék) versenyez egymás ellen.',
      'A magyarázó látja a fő szót és az 5 tiltott szót — ha kimond egyet, az ellenfél megnyomja a 🚨 BÚÚ gombot!',
      'Minden kitalált szó +1 pont, minden elrontott vagy passzolt szó mínusz / időveszteség.'
    ],
    tip: 'Használj szinonimákat és körülírásokat, kerüld a szó tövét is!'
  },
  chameleon: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 20, time: '10–15 perc', diff: 'Közepes',
    summary: '16 rokon szó a táblán — mindenki tudja a titkos szót, kivéve a Kaméleont!',
    rules: [
      'A képernyőn egy 4×4-es témakártya látható 16 szóval. A titkos szót mindenki látja, csak a Kaméleon nem.',
      'Mindenki mond 1 utaló szót a titkos szóra — ne legyen túl nyilvánvaló, de ne is legyen túl gyanús!',
      'Szavazással leplezzétek le a Kaméleont; ha elkapjátok, még van egy utolsó esélye megtippelni a titkos szót!'
    ],
    tip: 'Kaméleonként figyelj a többiek utalásaira és simulj bele!'
  },
  wavelength: {
    group: 'Buli & Humor', cats: ['crowd', 'party'],
    minP: 1, maxP: 30, time: '15–25 perc', diff: 'Könnyű',
    summary: 'Olvass a csapattársad gondolataiban egy két véglet közötti skálán!',
    rules: [
      'Két ellentétes fogalom jelenik meg (pl. „Hideg ↔ Forró” vagy „Ciki ↔ Menő”).',
      'A Médium látja a titkos célzónát a skálán, és ad egyetlen utalást, ami szerinte pontosan oda illik.',
      'A csapata beállítja a mutatót — minél közelebb találják el a közepét, annál több pontot (2–4 pt) kapnak!'
    ],
    tip: 'Nagyon jó beszélgetésindító — mindenki máshová tenné ugyanazt a dolgot!'
  },
  quiplash: {
    group: 'Buli & Humor', cats: ['crowd', 'party'],
    minP: 1, maxP: 30, time: '10–20 perc', diff: 'Könnyű',
    summary: '1v1 poéncsata őrült kérdésekre, ahol az egész közönség szavaz a győztesre!',
    rules: [
      'Minden párbajban két játékos kapja meg ugyanazt a vicces kérdést, és beírja a legjobb poénját.',
      'A két válasz névtelenül megjelenik egymás mellett, és a teljes társaság megszavazza a jobbat!',
      'Aki tarol a szavazáson, hatalmas pontbónuszt kap.'
    ],
    tip: 'Rövid, csattanós poénok szinte mindig nyernek!'
  },
  codenames: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz', 'strategy'],
    minP: 1, maxP: 30, time: '15–25 perc', diff: 'Közepes',
    summary: '25 szókártya, 2 csapat, 2 Kémfőnök — kösd össze a saját szavaitokat egyetlen utalással!',
    rules: [
      'A két Kémfőnök látja, melyik kártyák tartoznak a Piros, Kék, Semleges vagy a halálos ☠️ Bérgyilkos mezőhöz.',
      'A Kémfőnök egy szót és egy számot ad meg (pl. „Tenger 3”), a csapata pedig rákattint a tippelt kártyákra.',
      'Aki előbb megtalálja az összes saját kártyáját, nyer — de aki a Bérgyilkosra kattint, azonnal veszít!'
    ],
    tip: 'Véletlen csapatsorsolással 10–30 fővel is zseniális!'
  },
  kittens: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'party'],
    minP: 1, maxP: 8, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Orosz rulett kártyákkal: húzz a pakliból és ne robbanj fel a Robbanó Cicától!',
    rules: [
      'A körödben kijátszhatsz akciókártyákat (Kihagyás, Támadás, Jövőbe látás, Keverés), majd húznod kell a pakliból.',
      'Ha Robbanó Cicát húzol és van Hatástalanítód, megmenekülsz — különben kiesnél!',
      'Az utolsó életben maradt játékos nyer.'
    ],
    tip: 'Tartogasd a Kihagyás és Támadás lapokat a pakli végére!'
  },
  perudo: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'party'],
    minP: 1, maxP: 12, time: '10–20 perc', diff: 'Könnyű',
    summary: 'A kalózok kedvenc blöffölős kockajátéka — 5 titkos kockával mindenkinél!',
    rules: [
      'Mindenki dob 5 titkos kockával, csak a sajátjait látja.',
      'Sorban licitáltok arra, hány darab egyforma kocka van összesen az asztalon (pl. „hat darab 4-es”).',
      'Emelhetsz a liciten, vagy kiálthatod, hogy KAMU! — ekkor mindenki felfedi a kockáit, és aki tévedett, elveszít egy kockát.'
    ],
    tip: 'Az 1-esek sokszor dzsókerként is izgalmassá teszik a számolást — figyeld a többiek arcát!'
  },
  saboteur: {
    group: 'Stratégia & 1v1', cats: ['cards', 'party', 'strategy'],
    minP: 1, maxP: 16, time: '15–30 perc', diff: 'Haladó',
    summary: 'Titkos szerepes politikai cselszövés: 5 Reform törvény vs. 6 Káosz törvény!',
    rules: [
      'A játékosok titokban Reformpártiak vagy Szabotőrök.',
      'Minden körben az Elnök jelöl egy Kancellárt, a társaság pedig szavaz a kormányról.',
      'A megválasztott Kancellár törvényt léptet életbe — de vajon tényleg nincs nála Reform lap, vagy szabotál?'
    ],
    tip: 'Figyeld, ki kit jelöl és hogyan szavaz — a statisztika mindent elárul!'
  },
  auction: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'strategy'],
    minP: 1, maxP: 10, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Licitálj luxuscikkekre 100M Ft-ból — de a végén a legszegényebb kiesik!',
    rules: [
      'Minden körben egy értékes luxustárgy (vagy balszerencsés botrány) kerül kalapács alá.',
      'Titokban licitáltok a 100M Ft-os keretetekből — a legnagyobb licit viszi a tárgyat.',
      'Vigyázz: a játék végén aki a legkevesebb készpénzzel marad, automatikusan kiesik, hiába van sok pontja!'
    ],
    tip: 'Ne költsd el az utolsó filléredet — mindig hagyj tartalékot!'
  },
  uno: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'classic'],
    minP: 1, maxP: 10, time: '10–20 perc', diff: 'Könnyű',
    summary: 'A világ legismertebb színes kártyajátéka +2, +4, Irányváltó és Kimaradsz lapokkal!',
    rules: [
      'Tegyél le a felső lappal azonos színű vagy számú kártyát, vagy játssz ki Színválasztó / +4 lapot.',
      'Ha nem tudsz rakni, húzz egy lapot a pakliból.',
      'Aki először megszabadul az összes lapjától, megnyeri a partit!'
    ],
    tip: 'Tartogasd a +2 és +4 lapokat, amikor valakinek már csak 1–2 lapja maradt!'
  },
  yahtzee: {
    group: 'Klasszikus Társas', cats: ['crowd', 'cards', 'classic'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Klasszikus Kockapóker / Yahtzee bajnokság — 5 kocka, 3 dobás, élő ranglista!',
    rules: [
      'Minden körben legfeljebb 3-szor dobhatsz az 5 kockával; a jó kockákat kattintással félreteheted.',
      'Írd be az eredményt egy még üres mezőbe (1-esektől 6-osokig, Drill, Póker, Full House, Kis/Nagy Sor, Yahtzee 50 pt!).',
      '13 kör végén a legmagasabb összpontszám nyer.'
    ],
    tip: 'A felső szekcióban 63 pont felett +35 bónuszpont jár!'
  },
  orszagvaros: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz', 'classic'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'A gyerekkorunk kedvence felpörgetve: véletlen betű, 60 másodperc, 7 kategória!',
    rules: [
      'A rendszer kisorsol egy betűt és elindítja a 60 másodperces visszaszámlálót.',
      'Töltsd ki gyorsan mind a 7 kategóriát (Ország, Város, Fiú, Lány, Állat, Növény, Tárgy) az adott kezdőbetűvel!',
      'Automatikus pontozás: egyedi válasz +10 pont, ha más is ugyanazt írta +5 pont!'
    ],
    tip: 'Ritkább válaszokkal dupla pontot gyűjthetsz!'
  },
  timeline: {
    group: 'Kvíz & Szójáték', cats: ['crowd', 'party', 'quiz'],
    minP: 1, maxP: 30, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Mikor jelent meg a kedvenc magyar slágered vagy ikonikus film? Tippeld meg az évet!',
    rules: [
      'Minden körben kapsz egy híres dalt, filmet vagy történelmi eseményt.',
      'Tippeld meg pontosan a megjelenési / történési évet!',
      'Minél közelebb vagy a pontos évszámhoz, annál több pontot kapsz — a telitalálat extra bónuszt ér!'
    ],
    tip: 'Szilveszteri nosztalgiázáshoz verhetetlen!'
  },
  monopoly: {
    group: 'Klasszikus Társas', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 6, time: '20–45 perc', diff: 'Közepes',
    summary: 'Magyar Ingatlanbáró: 24 hazai mező, telkek, házak, szállodák, Szerencse és Börtön!',
    rules: [
      'Dobj két kockával, lépj körbe a 24 magyar mezőn (Miskolctól a Rózsadombig!), és vásárolj meg szabad telkeket.',
      'Saját telkeidre házakat és szállodát építhetsz, ami megsokszorozza a bérleti díjat.',
      'Ha börtönbe kerülsz, dupla dobással vagy 50M Ft óvadékkal szabadulhatsz ki.',
      'Az utolsó talpon maradt ingatlanbáró nyeri a játékot!'
    ],
    tip: 'A narancs és piros mezők (Győr, Sopron, Siófok, Balatonfüred) statisztikailag a legtöbbet látogatottak!'
  },
  catan: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 4, time: '20–40 perc', diff: 'Haladó',
    summary: 'Catan Telepesei hatszögletű szigeten: nyersanyag-termelés, falvak, városok és 10 GP!',
    rules: [
      'Minden kör elején kockadobás dönti el, melyik hatszögek termelnek fát, téglát, búzát, gyapjút vagy ércet.',
      '7-es dobásnál lecsap a Rabló! Építs utakat, falvakat (1 GP) és városokat (2 GP), vagy cserélj a bankkal (3:1).',
      'Aki először eléri a 10 Győzelmi Pontot, megnyeri Catan szigetét!'
    ],
    tip: 'A 6-os és 8-as számú mezők termelnek a leggyakrabban!'
  },
  ttr: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 5, time: '15–30 perc', diff: 'Közepes',
    summary: 'Ticket to Ride Európa: színes vonatkártyák, európai vasútvonalak és titkos céljegyek.',
    rules: [
      'A körödben vagy húzol színes vonatkártyákat, vagy a megfelelő színű lapokból elfoglalsz egy vasútvonalat két európai város között.',
      'A hosszabb vonalak több pontot érnek, és összekötik a titkos céljegyeden szereplő városokat.',
      'A végén a sikeres céljegyekért járó bónuszokkal együtt a legtöbb pontot gyűjtő játékos nyer!'
    ],
    tip: 'Foglald el időben a szűk keresztmetszeteket (pl. Budapest–Bécs vagy Párizs–London)!'
  },
  risk: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 6, time: '20–45 perc', diff: 'Haladó',
    summary: 'Rizikó világhódítás: 18 terület, 6 kontinensbónusz és kockás seregharcok!',
    rules: [
      'A köröd elején erősítéseket kapsz a birtokolt területeid és elfoglalt kontinenseid után — helyezd el őket a térképen!',
      'Ezután megtámadhatsz szomszédos ellenséges területeket: a kockadobások döntik el a csata kimenetelét.',
      'Aki elfoglalja az egész világtérképet (vagy a legtöbb területet uralja), győz!'
    ],
    tip: 'Ausztrália és Dél-Amerika a legkönnyebben védhető kontinensbónuszok!'
  },
  bang: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'party', 'strategy'],
    minP: 1, maxP: 7, time: '15–30 perc', diff: 'Közepes',
    summary: 'Vadnyugati párbaj: Seriff, Helyettes, Banditák és Renegát — ki kivel van?!',
    rules: [
      'Csak a Seriff szerepe nyilvános — mindenki más titokban kapja meg, hogy Bandita, Helyettes vagy Renegát.',
      'Lőj BANG! lapokkal, védekezz Nem talált!-tal, gyógyulj Sörrel vagy szórj meg mindenkit Gatlinggal!',
      'A Seriff és a Helyettes a Banditákat üldözi, a Banditák a Seriffet akarják kiiktatni, a Renegát pedig egyedül maradna talpon.'
    ],
    tip: 'Figyeld, ki lő a Seriffre — abból gyorsan kiderülnek a szerepek!'
  },
  tokyo: {
    group: 'Klasszikus Társas', cats: ['classic', 'party', 'cards'],
    minP: 1, maxP: 6, time: '15–25 perc', diff: 'Könnyű',
    summary: 'Óriásszörnyek csatája Tokióért! 6 kocka, 3 dobás, karmolás és szuperképességek!',
    rules: [
      'Dobj 6 szörnykockával (akár 3-szor újradobva): számok = Győzelmi Pont, 🐾 = Sebzés, ❤️ = Gyógyulás, ⚡ = Energia.',
      'Aki Tokióban áll, extra pontokat kap minden körben és mindenki mást sebez — de nem gyógyulhat bent!',
      'Az nyer, aki eléri a 20 Győzelmi Pontot, vagy utolsóként marad életben.'
    ],
    tip: 'Ha kevés az életed Tokióban, sebzés után menekülj ki gyógyulni!'
  },
  battleship: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 2, time: '10–15 perc', diff: 'Könnyű',
    summary: 'Torpedó Pro 10×10-es tengeri csata 5 hadihajóval, 📡 Radarral és 💣 Szőnyegbombázással!',
    rules: [
      'A lobbyban újrarendezheted az 5 hadihajóból (17 mező) álló flottádat.',
      'Csatában felváltva lőttök az ellenfél térképére — találatnál robbanás, mellénél hullám látszik.',
      'Meccsenként 1-1 különleges fegyvered is van: 📡 3×3-as Radar-szkenner és 💣 3 mezős Szőnyegbombázás!',
      'Aki előbb elsüllyeszti az ellenfél mind a 17 hajómezőjét, győz!'
    ],
    tip: 'Használd a Radart középen az elején, hogy gyorsan megtaláld a nagy hadihajókat!'
  },
  ludo: {
    group: 'Klasszikus Társas', cats: ['classic', 'party', 'cards'],
    minP: 1, maxP: 4, time: '10–20 perc', diff: 'Könnyű',
    summary: 'A klasszikus Ki Nevet a Végén? 11×11-es kereszt táblán, 4 bábuval és kiütéssel!',
    rules: [
      'Dobj a kockával és vidd körbe mind a 4 bábudat a 40 mezős pályán a középső arany 👑 célba!',
      '6-os dobással új bábut hozhatsz ki a bázisról ÉS újra dobhatsz!',
      'Ha egy ellenfél bábujára lépsz, kiütöd és visszaküldöd a bázisára.'
    ],
    tip: 'Több bábut egyszerre mozgatva könnyebb elkerülni a kiütést!'
  },
  cluedo: {
    group: 'Klasszikus Társas', cats: ['classic', 'party', 'strategy'],
    minP: 1, maxP: 6, time: '15–30 perc', diff: 'Közepes',
    summary: 'Ki a gyilkos, mivel és melyik szobában? Gyanúsíts, cáfolj és oldd meg a rejtélyt!',
    rules: [
      'Három kártya (Gyanúsított, Fegyver, Helyszín) titokban a borítékba kerül — a többit szétosztja a játék.',
      'A körödben gyanúsítást tehetsz; ha valamelyik játékosnál ott van az egyik kártya, titokban megcáfolja neked!',
      'Ha biztos vagy a megoldásban, tedd meg a Végső Vádat — de vigyázz, ha tévedsz, kiesel!'
    ],
    tip: 'Kövess minden cáfolatot a nyomozói listádban!'
  },
  scrabble: {
    group: 'Kvíz & Szójáték', cats: ['classic', 'quiz', 'cards'],
    minP: 1, maxP: 4, time: '15–30 perc', diff: 'Közepes',
    summary: 'Magyar betűlapkás szókirakó 11×11-es táblán 2× és 3× bónuszmezőkkel!',
    rules: [
      'A kezedben lévő 7 magyar betűlapkából rakj ki értelmes szavakat a táblára!',
      'Használd ki a 2× és 3× bónuszmezőket a magas pontszámért.',
      'Ha nem tudsz rakni, passzolhatsz vagy cserélhetsz betűket — a legtöbb pontot gyűjtő játékos nyer!'
    ],
    tip: 'A ritkább betűket (Z, J, F, C) tedd a bónuszmezőkre!'
  },
  chess: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 2, time: '5–10 perc', diff: 'Haladó',
    summary: 'Online 8×8-as villámsakk 5–5 perces sakkórával, lépéskiemeléssel és bot-ellenféllel!',
    rules: [
      'Klasszikus 8×8-as sakk szabályos bábulépésekkel és gyalog-átváltozással (vezérré).',
      'Kattints egy saját bábura — zöld pontok mutatják az összes szabályos lépést, piros keret az ütéseket!',
      'Mindkét fél 5 perc gondolkodási időt kap; az óra lejárta, a Király leütése vagy a feladás dönt.'
    ],
    tip: 'Urald a tábla közepét (d4, e4, d5, e5) már az első lépésekben!'
  },
  connect4: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 2, time: '3–8 perc', diff: 'Könnyű',
    summary: 'Villámgyors 1v1 logikai csata leeső korongokkal — 4 egy sorban nyer!',
    rules: [
      'Felváltva dobtok be színes korongokat a 7 oszlop egyikébe.',
      'Aki először kirak 4 saját korongot vízszintesen, függőlegesen vagy átlósan, megnyeri a menetet!'
    ],
    tip: 'A középső oszlop megszerzése a legerősebb stratégia!'
  },
  mastermind: {
    group: 'Stratégia & 1v1', cats: ['crowd', 'classic', 'strategy'],
    minP: 1, maxP: 20, time: '5–10 perc', diff: 'Közepes',
    summary: 'Törd fel a titkos 4 színű kódot logikával — akár 20 fővel egyszerre, időre!',
    rules: [
      'A rendszer generál egy titkos 4 színű kódot.',
      'Minden tipped után visszajelzést kapsz: ⚫ = jó szín jó helyen, ⚪ = jó szín rossz helyen.',
      'Aki legkevesebb próbálkozásból és leggyorsabban feltöri a kódot, megnyeri a kört!'
    ],
    tip: 'Kezdj 2-2 egyforma színnel, hogy gyorsan kizárd a hiányzó színeket!'
  },
  splendor: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 4, time: '15–25 perc', diff: 'Közepes',
    summary: 'Drágakő-kereskedők versenye: zsetonok, kedvezményt adó kártyák és Nemesek 15 GP-ig!',
    rules: [
      'A körödben vagy 3 különböző (vagy 2 egyforma) drágakő-zsetont veszel el, vagy megveszel egy fejlődőkártyát.',
      'Minden megvett kártya állandó drágakő-kedvezményt ad a későbbi vásárlásokhoz!',
      'Aki először eléri a 15 Győzelmi Pontot, megnyeri a játékot.'
    ],
    tip: 'Az elején építs olcsó kártyákból erős kedvezmény-motort!'
  },
  azul: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 4, time: '15–25 perc', diff: 'Közepes',
    summary: 'Gyűjts színes portugál csempéket a közös gyárakból és rakd ki a legszebb 5×5-ös falat!',
    rules: [
      'Válassz egy gyárat (vagy a középső készletet) és vedd el belőle az ÖSSZES egyforma színű csempét!',
      'A csempék a faladra kerülnek — a szomszédos csempék láncbónusz pontokat adnak.',
      'A legtöbb pontot gyűjtő csempemester nyer!'
    ],
    tip: 'Figyeld, mit gyűjtenek az ellenfelek, és vidd el előlük a kulcs-színeket!'
  },
  carcassonne: {
    group: 'Stratégia & 1v1', cats: ['classic', 'strategy', 'cards'],
    minP: 1, maxP: 5, time: '15–25 perc', diff: 'Közepes',
    summary: 'Építsetek közös középkori térképet Városokból, Utakból és Kolostorokból!',
    rules: [
      'Minden körben kapsz egy tájlapkát (Város, Út, Kolostor vagy Mező), amit egy meglévő lapka mellé kell lehelyezned.',
      'Az összeérő azonos területek és körülvett Kolostorok extra bónuszpontokat adnak!',
      'A pakli elfogytával a legtöbb pontot szerzett várúr nyer.'
    ],
    tip: 'A Kolostorokat érdemes sűrűn beépített helyekre tenni a max pontért!'
  },
  dobble: {
    group: 'Buli & Humor', cats: ['crowd', 'party', 'classic'],
    minP: 1, maxP: 30, time: '5–10 perc', diff: 'Könnyű',
    summary: 'Villámgyors reflexjáték: két kártyán mindig pontosan 1 közös szimbólum van!',
    rules: [
      'Egyszerre látsz két kártyát, tele színes szimbólumokkal.',
      'Mindig pontosan EGY szimbólum szerepel mindkét kártyán — bökj rá a leggyorsabban!',
      'Minden körben a leggyorsabb játékos kapja a pontot; 30+ fővel is szuper pörgős!'
    ],
    tip: 'Ne csak a méretet nézd — a közös szimbólum néha kicsi vagy elforgatott!'
  },
  blackjack: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'party'],
    minP: 1, maxP: 12, time: '10–20 perc', diff: 'Könnyű',
    summary: 'Közös 21-es kaszinóasztal az Osztó ellen — Hit, Stand és Duplázás 12 főig!',
    rules: [
      'Juss minél közelebb a 21-hez anélkül, hogy túllépnéd (besokallnál)!',
      'Kérhetsz új lapot (Hit), megállhatsz (Stand), vagy megduplázhatod a tétedet.',
      'Ha a kezed erősebb az Osztóénál (vagy az Osztó besokall), duplázod a téted — a 21-es Blackjack extra nyereményt fizet!'
    ],
    tip: '17-nél vagy felette szinte mindig érdemes megállni!'
  },
  farao: {
    group: 'Kártya & Kaszinó', cats: ['cards', 'party', 'classic'],
    minP: 1, maxP: 6, time: '10–20 perc', diff: 'Könnyű',
    summary: 'A legendás magyar kártyás házibuli játék (❤️🍃🌰🔔): VII (+2), Ász (kimaradsz), Felső (színkérő)!',
    rules: [
      'Rakj a felső lapra azonos színű (Piros, Zöld, Makk, Tök) vagy azonos értékű magyar kártyát!',
      'VII = a következő játékos +2 lapot húz (továbbhalmozható!), Ász = kimarad egy körből, Felső = új színt kérhetsz.',
      'Aki először lerakja az utolsó lapját, megnyeri a partit!'
    ],
    tip: 'Tarts meg egy Felsőt vészhelyzet esetére!'
  }
};
