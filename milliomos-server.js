// ============================================================================
// 💰 LEGYEN ÖN IS MILLIOMOS! — Team (20-30p), Individual & Solo TV Quiz Server
// Namespace: /milliomos
// ============================================================================

const { buildDerivedBanks } = require('./content-expander');

const LADDER_15 = [
  10000, 20000, 50000, 100000, 250000,
  500000, 750000, 1000000, 1500000, 3000000,
  5000000, 10000000, 15000000, 25000000, 50000000
];
const SAFE_STEPS_15 = [5, 10]; // 1-indexed steps: 250 000 Ft, 3 000 000 Ft

const LADDER_10 = [
  25000, 50000, 100000, 250000, 500000,
  1000000, 2500000, 5000000, 10000000, 25000000
];
const SAFE_STEPS_10 = [3, 7];

const TEAM_DEFS = [
  { id: 0, name: 'Piros Sasok', icon: '🔴', color: '#ff4757' },
  { id: 1, name: 'Kék Villámok', icon: '🔵', color: '#24e5ff' },
  { id: 2, name: 'Zöld Sárkányok', icon: '🟢', color: '#2ed573' },
  { id: 3, name: 'Arany Koronák', icon: '🟡', color: '#ffdf5e' }
];

// 120 verified Hungarian 4-choice questions (tier 1: Easy, tier 2: Medium, tier 3: Hard)
// Format: { t: 1|2|3, c: category, q: question, a: [correct, wrong1, wrong2, wrong3] }
const QUESTIONS = [
  // ==================== TIER 1: EASY (40) ====================
  { t: 1, c: 'Földrajz', q: 'Melyik Magyarország legnagyobb tava?', a: ['Balaton', 'Velencei-tó', 'Tisza-tó', 'Fertő tó'] },
  { t: 1, c: 'Földrajz', q: 'Mi Olaszország fővárosa?', a: ['Róma', 'Milánó', 'Velence', 'Nápoly'] },
  { t: 1, c: 'Történelem', q: 'Ki volt Magyarország első királya?', a: ['Szent István', 'Mátyás király', 'Árpád fejedelem', 'Szent László'] },
  { t: 1, c: 'Általános', q: 'Hány napból áll egy szökőév?', a: ['366', '365', '364', '367'] },
  { t: 1, c: 'Tudomány', q: 'Melyik bolygó áll a legközelebb a Naphoz?', a: ['Merkúr', 'Vénusz', 'Mars', 'Föld'] },
  { t: 1, c: 'Gasztronómia', q: 'Melyik fűszer adja a magyar gulyás jellegzetes piros színét?', a: ['Fűszerpaprika', 'Kurkuma', 'Sáfrány', 'Kömény'] },
  { t: 1, c: 'Sport', q: 'Hány játékos alkot egy labdarúgócsapatot a pályán egyszerre?', a: ['11', '10', '9', '12'] },
  { t: 1, c: 'Irodalom', q: 'Ki írta a Nemzeti dalt?', a: ['Petőfi Sándor', 'Arany János', 'Vörösmarty Mihály', 'Ady Endre'] },
  { t: 1, c: 'Állatvilág', q: 'Melyik állat a leggyorsabb szárazföldi emlős?', a: ['Gepárd', 'Oroszlán', 'Antilop', 'Agár'] },
  { t: 1, c: 'Zene', q: 'Hány húrja van egy hagyományos klasszikus gitárnak?', a: ['6', '4', '5', '8'] },
  { t: 1, c: 'Földrajz', q: 'Melyik folyó szeli ketté Budapestet?', a: ['Duna', 'Tisza', 'Dráva', 'Rába'] },
  { t: 1, c: 'Film', q: 'Melyik rajzfilm főszereplője Vuk?', a: ['Egy kis róka', 'Egy kis farkas', 'Egy kis medve', 'Egy kis sün'] },
  { t: 1, c: 'Tudomány', q: 'Mi a víz vegyjele?', a: ['H2O', 'CO2', 'O2', 'NaCl'] },
  { t: 1, c: 'Általános', q: 'Milyen színű a magyar zászló középső sávja?', a: ['Fehér', 'Piros', 'Zöld', 'Kék'] },
  { t: 1, c: 'Földrajz', q: 'Melyik kontinensen található Egyiptom nagy része?', a: ['Afrika', 'Ázsia', 'Európa', 'Dél-Amerika'] },
  { t: 1, c: 'Történelem', q: 'Melyik évben tört ki az 1848-as forradalom Pesten?', a: ['1848. március 15.', '1848. október 6.', '1849. április 14.', '1867. május 29.'] },
  { t: 1, c: 'Állatvilág', q: 'Melyik madár nem tud repülni?', a: ['Pingvin', 'Gólya', 'Fecske', 'Sas'] },
  { t: 1, c: 'Gasztronómia', q: 'Melyik országból származik eredetileg a pizza?', a: ['Olaszország', 'Spanyolország', 'Franciaország', 'Görögország'] },
  { t: 1, c: 'Tudomány', q: 'Hány foga van átlagosan egy felnőtt embernek (bölcsességfogakkal együtt)?', a: ['32', '28', '24', '36'] },
  { t: 1, c: 'Sport', q: 'Milyen sportágban lett világhírű Puskás Ferenc?', a: ['Labdarúgás', 'Vízilabda', 'Úszás', 'Vívás'] },
  { t: 1, c: 'Földrajz', q: 'Mi Ausztria fővárosa?', a: ['Bécs', 'Graz', 'Salzburg', 'Linz'] },
  { t: 1, c: 'Általános', q: 'Hány hónapnak van pontosan 31 napja egy évben?', a: ['7', '6', '5', '8'] },
  { t: 1, c: 'Film', q: 'Ki alakította a Keresztapa című filmben Don Vito Corleonét?', a: ['Marlon Brando', 'Al Pacino', 'Robert De Niro', 'Jack Nicholson'] },
  { t: 1, c: 'Tudomány', q: 'Melyik szervünk pumpálja a vért a testünkben?', a: ['Szív', 'Tüdő', 'Máj', 'Vese'] },
  { t: 1, c: 'Irodalom', q: 'Ki írta a Himnusz szövegét?', a: ['Kölcsey Ferenc', 'Erkel Ferenc', 'Petőfi Sándor', 'József Attila'] },
  { t: 1, c: 'Állatvilág', q: 'Hány lába van egy póknak?', a: ['8', '6', '10', '4'] },
  { t: 1, c: 'Földrajz', q: 'Melyik a világ legnagyobb óceánja?', a: ['Csendes-óceán', 'Atlanti-óceán', 'Indiai-óceán', 'Jeges-tenger'] },
  { t: 1, c: 'Zene', q: 'Hány karika van az olimpiai zászlón?', a: ['5', '4', '6', '7'] },
  { t: 1, c: 'Gasztronómia', q: 'Melyik gyümölcsből készül hagyományosan a bor?', a: ['Szőlő', 'Alma', 'Szilva', 'Körte'] },
  { t: 1, c: 'Általános', q: 'Melyik városban található az Eiffel-torony?', a: ['Párizs', 'London', 'Brüsszel', 'Lyon'] },
  { t: 1, c: 'Tudomány', q: 'Melyik évszak követi a tavaszt?', a: ['Nyár', 'Ősz', 'Tél', 'Előtavasz'] },
  { t: 1, c: 'Sport', q: 'Melyik sportban használnak ütőt és tollaslabdát?', a: ['Tollaslabda', 'Tenisz', 'Squash', 'Asztalitenisz'] },
  { t: 1, c: 'Földrajz', q: 'Melyik ország híres a piramisairól?', a: ['Egyiptom', 'Görögország', 'Törökország', 'Marokkó'] },
  { t: 1, c: 'Állatvilág', q: 'Melyik állatot nevezik az „állatok királyának”?', a: ['Oroszlán', 'Tigris', 'Elefánt', 'Medve'] },
  { t: 1, c: 'Irodalom', q: 'Ki írta az Egri csillagok című regényt?', a: ['Gárdonyi Géza', 'Móra Ferenc', 'Jókai Mór', 'Mikszáth Kálmán'] },
  { t: 1, c: 'Tudomány', q: 'Melyik gázt lélegezzük be az életben maradáshoz?', a: ['Oxigén', 'Szén-dioxid', 'Hidrogén', 'Hélium'] },
  { t: 1, c: 'Gasztronómia', q: 'Miből készül a túrógombóc fő alapanyaga?', a: ['Tehéntúró', 'Sajt', 'Tejszín', 'Vaj'] },
  { t: 1, c: 'Általános', q: 'Melyik hangszeren játszik egy zongorista?', a: ['Zongora', 'Hegedű', 'Fuvola', 'Dob'] },
  { t: 1, c: 'Földrajz', q: 'Mi Magyarország legmagasabb hegycsúcsa?', a: ['Kékes', 'Dobogókő', 'Írott-kő', 'Zengő'] },
  { t: 1, c: 'Film', q: 'Melyik mesében szerepel Hófehérke és a hét...?', a: ['Törpe', 'Sárkány', 'Királyfi', 'Macska'] },
  { t: 1, c: 'Földrajz', q: 'Mi Spanyolország fővárosa?', a: ['Madrid', 'Barcelona', 'Sevilla', 'Valencia'] },
  { t: 1, c: 'Állatvilág', q: 'Melyik állat adja a gyapjút?', a: ['Juh (birka)', 'Tehén', 'Kecske', 'Ló'] },
  { t: 1, c: 'Tudomány', q: 'Melyik bolygón élünk?', a: ['Föld', 'Mars', 'Vénusz', 'Jupiter'] },
  { t: 1, c: 'Gasztronómia', q: 'Melyik zöldségből készül a sült krumpli?', a: ['Burgonya', 'Sárgarépa', 'Cékla', 'Zeller'] },
  { t: 1, c: 'Sport', q: 'Milyen színű a labdarúgásban a kiállítást jelentő lap?', a: ['Piros', 'Sárga', 'Zöld', 'Kék'] },
  { t: 1, c: 'Általános', q: 'Hány perc egy óra?', a: ['60', '50', '100', '30'] },
  { t: 1, c: 'Földrajz', q: 'Melyik ország fővárosa Berlin?', a: ['Németország', 'Ausztria', 'Svájc', 'Hollandia'] },
  { t: 1, c: 'Állatvilág', q: 'Melyik állatnak van ormánya?', a: ['Elefánt', 'Orrszarvú', 'Víziló', 'Zsiráf'] },
  { t: 1, c: 'Zene', q: 'Hány hangból áll egy alap zenei oktáv (dó-tól dó-ig)?', a: ['8', '6', '10', '12'] },
  { t: 1, c: 'Gasztronómia', q: 'Melyik olasz étel készül rétegzett tésztából, húsos szósszal és besamellel?', a: ['Lasagne', 'Rizottó', 'Gnocchi', 'Tiramisu'] },
  { t: 1, c: 'Földrajz', q: 'Melyik kontinensen fekszik Magyarország?', a: ['Európa', 'Ázsia', 'Afrika', 'Amerika'] },
  { t: 1, c: 'Történelem', q: 'Melyik hónapban ünnepeljük az államalapítást (Szent István napját)?', a: ['Augusztus', 'Március', 'Október', 'Május'] },
  { t: 1, c: 'Általános', q: 'Milyen színű lesz, ha a kéket és a sárgát összekeverjük?', a: ['Zöld', 'Lila', 'Narancs', 'Barna'] },

  // ==================== TIER 2: MEDIUM (40) ====================
  { t: 2, c: 'Történelem', q: 'Melyik évben volt a mohácsi csata?', a: ['1526', '1541', '1456', '1552'] },
  { t: 2, c: 'Földrajz', q: 'Mi Ausztrália fővárosa?', a: ['Canberra', 'Sydney', 'Melbourne', 'Brisbane'] },
  { t: 2, c: 'Tudomány', q: 'Mi az arany vegyjele a periódusos rendszerben?', a: ['Au', 'Ag', 'Fe', 'Cu'] },
  { t: 2, c: 'Irodalom', q: 'Ki írta A Pál utcai fiúk című regényt?', a: ['Molnár Ferenc', 'Karinthy Frigyes', 'Kosztolányi Dezső', 'Móricz Zsigmond'] },
  { t: 2, c: 'Tudomány', q: 'Hány csontja van egy felnőtt emberi testnek?', a: ['206', '186', '226', '254'] },
  { t: 2, c: 'Földrajz', q: 'Melyik a világ leghosszabb hegysége?', a: ['Andok', 'Himalája', 'Sziklás-hegység', 'Alpok'] },
  { t: 2, c: 'Zene', q: 'Ki szerezte a Himnusz zenéjét?', a: ['Erkel Ferenc', 'Liszt Ferenc', 'Bartók Béla', 'Kodály Zoltán'] },
  { t: 2, c: 'Történelem', q: 'Melyik magyar királyt nevezték „igazságosnak”?', a: ['Hunyadi Mátyás', 'Nagy Lajos', 'IV. Béla', 'Károly Róbert'] },
  { t: 2, c: 'Sport', q: 'Melyik városban rendezték a 2024-es nyári olimpiát?', a: ['Párizs', 'Tokió', 'London', 'Los Angeles'] },
  { t: 2, c: 'Tudomány', q: 'Melyik bolygónak van a legtöbb ismert holdja a Naprendszerben?', a: ['Szaturnusz', 'Jupiter', 'Uránusz', 'Neptunusz'] },
  { t: 2, c: 'Film', q: 'Melyik magyar film nyert Oscar-díjat 2016-ban?', a: ['Saul fia', 'Mephisto', 'Testről és lélekről', 'Mindenki'] },
  { t: 2, c: 'Földrajz', q: 'Melyik ország zászlaja NEM téglalap alakú?', a: ['Nepál', 'Bhután', 'Svájc', 'Vatikán'] },
  { t: 2, c: 'Gasztronómia', q: 'Melyik magyar borvidék híres az aszúboráról?', a: ['Tokaj', 'Villány', 'Eger', 'Szekszárd'] },
  { t: 2, c: 'Történelem', q: 'Melyik évben süllyedt el a Titanic?', a: ['1912', '1908', '1914', '1918'] },
  { t: 2, c: 'Tudomány', q: 'Ki találta fel a golyóstollat?', a: ['Bíró László József', 'Rubik Ernő', 'Jedlik Ányos', 'Puskás Tivadar'] },
  { t: 2, c: 'Állatvilág', q: 'Hány szíve van egy polipnak?', a: ['3', '1', '2', '4'] },
  { t: 2, c: 'Földrajz', q: 'Melyik tenger mossa Horvátország partjait?', a: ['Adriai-tenger', 'Égei-tenger', 'Fekete-tenger', 'Tirrén-tenger'] },
  { t: 2, c: 'Irodalom', q: 'Ki írta a Rómeó és Júlia című drámát?', a: ['William Shakespeare', 'Molière', 'Johann Wolfgang von Goethe', 'Victor Hugo'] },
  { t: 2, c: 'Zene', q: 'Melyik városban született Wolfgang Amadeus Mozart?', a: ['Salzburg', 'Bécs', 'Prága', 'München'] },
  { t: 2, c: 'Sport', q: 'Hányszor nyert olimpiai aranyérmet Hosszú Katinka Rióban (2016)?', a: ['3', '2', '4', '1'] },
  { t: 2, c: 'Tudomány', q: 'Melyik vitamin termelődik a bőrünkben a napfény hatására?', a: ['D-vitamin', 'C-vitamin', 'A-vitamin', 'B12-vitamin'] },
  { t: 2, c: 'Földrajz', q: 'Mi Kanada fővárosa?', a: ['Ottawa', 'Toronto', 'Vancouver', 'Montréal'] },
  { t: 2, c: 'Történelem', q: 'Melyik évben lépett először ember a Holdra?', a: ['1969', '1965', '1971', '1961'] },
  { t: 2, c: 'Művészet', q: 'Ki festette a Mona Lisát?', a: ['Leonardo da Vinci', 'Michelangelo', 'Raffaello', 'Botticelli'] },
  { t: 2, c: 'Általános', q: 'Melyik magyar feltalálóhoz kötődik a bűvös kocka?', a: ['Rubik Ernő', 'Neumann János', 'Teller Ede', 'Gábor Dénes'] },
  { t: 2, c: 'Földrajz', q: 'Melyik országban található a Machu Picchu?', a: ['Peru', 'Mexikó', 'Chile', 'Bolívia'] },
  { t: 2, c: 'Tudomány', q: 'Mi a fény sebessége vákuumban megközelítőleg?', a: ['300 000 km/s', '150 000 km/s', '30 000 km/s', '1 000 000 km/s'] },
  { t: 2, c: 'Irodalom', q: 'Melyik regény főszereplője Jean Valjean?', a: ['A nyomorultak', 'Monte Cristo grófja', 'A három testőr', 'A párizsi Notre-Dame'] },
  { t: 2, c: 'Gasztronómia', q: 'Melyik ország nemzeti étele a paella?', a: ['Spanyolország', 'Portugália', 'Mexikó', 'Olaszország'] },
  { t: 2, c: 'Történelem', q: 'Melyik évben dőlt le a berlini fal?', a: ['1989', '1991', '1987', '1990'] },
  { t: 2, c: 'Sport', q: 'Melyik ország nyerte a 2022-es labdarúgó-világbajnokságot?', a: ['Argentína', 'Franciaország', 'Brazília', 'Horvátország'] },
  { t: 2, c: 'Állatvilág', q: 'Melyik a világ legnagyobb ma élő emlősállata?', a: ['Kék bálna', 'Afrikai elefánt', 'Kardszárnyú delfin', 'Zsiráf'] },
  { t: 2, c: 'Tudomány', q: 'Melyik magyar tudós kapott Nobel-díjat a C-vitamin kutatásáért?', a: ['Szent-Györgyi Albert', 'Karikó Katalin', 'Krausz Ferenc', 'Wigner Jenő'] },
  { t: 2, c: 'Földrajz', q: 'Hány vármegyéje van Magyarországnak (Budapest nélkül)?', a: ['19', '18', '20', '21'] },
  { t: 2, c: 'Zene', q: 'Melyik együttes frontembere volt Freddie Mercury?', a: ['Queen', 'The Beatles', 'Rolling Stones', 'Pink Floyd'] },
  { t: 2, c: 'Történelem', q: 'Ki volt az ókori Róma első császára?', a: ['Augustus', 'Julius Caesar', 'Nero', 'Traianus'] },
  { t: 2, c: 'Film', q: 'Ki rendezte a Titanic és az Avatar című filmeket?', a: ['James Cameron', 'Steven Spielberg', 'Christopher Nolan', 'Ridley Scott'] },
  { t: 2, c: 'Művészet', q: 'Ki festette a Csillagos éj (Starry Night) című képet?', a: ['Vincent van Gogh', 'Claude Monet', 'Pablo Picasso', 'Salvador Dalí'] },
  { t: 2, c: 'Földrajz', q: 'Melyik két országot köti össze a Csalagút?', a: ['Egyesült Királyság és Franciaország', 'Dánia és Svédország', 'Spanyolország és Marokkó', 'Olaszország és Görögország'] },
  { t: 2, c: 'Általános', q: 'Hány mezőből áll egy klasszikus sakktábla?', a: ['64', '49', '81', '100'] },
  { t: 2, c: 'Földrajz', q: 'Melyik a világ leghosszabb folyója Afrikában?', a: ['Nílus', 'Kongó', 'Niger', 'Zambézi'] },
  { t: 2, c: 'Történelem', q: 'Melyik városban koronázták meg a középkori magyar királyok többségét?', a: ['Székesfehérvár', 'Esztergom', 'Buda', 'Pozsony'] },
  { t: 2, c: 'Tudomány', q: 'Melyik fémből készül az acél fő alkotóeleme?', a: ['Vas', 'Réz', 'Alumínium', 'Nikkel'] },
  { t: 2, c: 'Zene', q: 'Melyik zeneszerző írta az „Örömódát” (IX. szimfónia)?', a: ['Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Franz Schubert', 'Johannes Brahms'] },
  { t: 2, c: 'Földrajz', q: 'Melyik ország zászlajában látható juharlevél?', a: ['Kanada', 'Egyesült Államok', 'Új-Zéland', 'Írország'] },
  { t: 2, c: 'Gasztronómia', q: 'Melyik országból származik a szusi (sushi)?', a: ['Japán', 'Kína', 'Thaiföld', 'Dél-Korea'] },
  { t: 2, c: 'Sport', q: 'Hány pontot ér egy sikeres kosár a hárompontos vonalon túlról kosárlabdában?', a: ['3', '2', '4', '1'] },
  { t: 2, c: 'Irodalom', q: 'Ki írta a Toldi című elbeszélő költeményt?', a: ['Arany János', 'Petőfi Sándor', 'Vörösmarty Mihály', 'Jókai Mór'] },
  { t: 2, c: 'Tudomány', q: 'Hány bolygó található jelenleg a Naprendszerben (a Plútó törpebolygóként való besorolása óta)?', a: ['8', '9', '7', '10'] },
  { t: 2, c: 'Földrajz', q: 'Mi Görögország fővárosa?', a: ['Athén', 'Szaloniki', 'Rodosz', 'Kréta'] },
  { t: 2, c: 'Film', q: 'Melyik filmben hangzik el a híres mondat: „Az Erő legyen veled!”?', a: ['Csillagok háborúja', 'A Gyűrűk Ura', 'Mátrix', 'Dűne'] },
  { t: 2, c: 'Állatvilág', q: 'Melyik kontinensen élnek vadon a koalák?', a: ['Ausztrália', 'Afrika', 'Dél-Amerika', 'Ázsia'] },
  { t: 2, c: 'Történelem', q: 'Melyik évben ért véget a második világháború Európában?', a: ['1945', '1944', '1946', '1943'] },

  // ==================== TIER 3: HARD (40) ====================
  { t: 3, c: 'Történelem', q: 'Melyik évben adta ki II. András az Aranybullát?', a: ['1222', '1241', '1301', '1196'] },
  { t: 3, c: 'Tudomány', q: 'Melyik kémiai elem vegyjele a „W”?', a: ['Volfrám', 'Vanádium', 'Bizmut', 'Xenon'] },
  { t: 3, c: 'Földrajz', q: 'Melyik a világ legmélyebb tava?', a: ['Bajkál-tó', 'Tanganyika-tó', 'Kaszpi-tenger', 'Felső-tó'] },
  { t: 3, c: 'Irodalom', q: 'Melyik magyar író kapott irodalmi Nobel-díjat 2002-ben?', a: ['Kertész Imre', 'Nádas Péter', 'Krasznahorkai László', 'Esterházy Péter'] },
  { t: 3, c: 'Tudomány', q: 'Ki fedezte fel a penicillint 1928-ban?', a: ['Alexander Fleming', 'Louis Pasteur', 'Robert Koch', 'Edward Jenner'] },
  { t: 3, c: 'Történelem', q: 'Melyik vár kapitánya volt Dobó István 1552-ben?', a: ['Eger', 'Szigetvár', 'Kőszeg', 'Drégely'] },
  { t: 3, c: 'Földrajz', q: 'Mi Kazahsztán fővárosa?', a: ['Asztana', 'Almati', 'Taskent', 'Biskek'] },
  { t: 3, c: 'Zene', q: 'Hány szimfóniát írt Ludwig van Beethoven?', a: ['9', '7', '10', '12'] },
  { t: 3, c: 'Tudomány', q: 'Melyik évben kapott Nobel-díjat Karikó Katalin és Krausz Ferenc?', a: ['2023', '2022', '2024', '2021'] },
  { t: 3, c: 'Művészet', q: 'Melyik magyar festő alkotta a „Magányos cédrus” című festményt?', a: ['Csontváry Kosztka Tivadar', 'Munkácsy Mihály', 'Szinyei Merse Pál', 'Rippl-Rónai József'] },
  { t: 3, c: 'Földrajz', q: 'Melyik a világ legkisebb területű független állama?', a: ['Vatikán', 'Monaco', 'San Marino', 'Liechtenstein'] },
  { t: 3, c: 'Történelem', q: 'Ki volt a kiegyezés (1867) egyik fő szellemi atyja, „a haza bölcse”?', a: ['Deák Ferenc', 'Széchenyi István', 'Kossuth Lajos', 'Andrássy Gyula'] },
  { t: 3, c: 'Tudomány', q: 'Melyik bolygó forog a tengelye körül a többihez képest ellentétes irányban?', a: ['Vénusz', 'Mars', 'Merkúr', 'Neptunusz'] },
  { t: 3, c: 'Irodalom', q: 'Ki írta „Az ember tragédiája” című drámai költeményt?', a: ['Madách Imre', 'Katona József', 'Vörösmarty Mihály', 'Csokonai Vitéz Mihály'] },
  { t: 3, c: 'Sport', q: 'Melyik évben nyerte Magyarország az első olimpiai aranyérmét (Hajós Alfréd)?', a: ['1896', '1900', '1904', '1908'] },
  { t: 3, c: 'Tudomány', q: 'Melyik magyar tudós fejlesztette ki a holográfia elvét?', a: ['Gábor Dénes', 'Szilárd Leó', 'Békésy György', 'Bay Zoltán'] },
  { t: 3, c: 'Földrajz', q: 'Melyik afrikai ország fővárosa Nairobi?', a: ['Kenya', 'Tanzánia', 'Uganda', 'Etiópia'] },
  { t: 3, c: 'Történelem', q: 'Melyik évben alapították a Magyar Tudományos Akadémiát?', a: ['1825', '1830', '1848', '1815'] },
  { t: 3, c: 'Zene', q: 'Ki komponálta a „Négy évszak” című hegedűverseny-sorozatot?', a: ['Antonio Vivaldi', 'Johann Sebastian Bach', 'Georg Friedrich Händel', 'Niccolò Paganini'] },
  { t: 3, c: 'Állatvilág', q: 'Melyik az egyetlen emlős, amely valódi, aktív repülésre képes?', a: ['Denevér', 'Repülő mókus', 'Repülő maki', 'Cukormókus'] },
  { t: 3, c: 'Tudomány', q: 'Hány kelvin fok az abszolút nulla fok Celsius-fokban?', a: ['-273,15 °C', '-250,00 °C', '-300,15 °C', '-196,50 °C'] },
  { t: 3, c: 'Földrajz', q: 'Melyik tengerszoros választja el Európát Afrikától?', a: ['Gibraltári-szoros', 'Boszporusz', 'Dardanellák', 'Hormuzi-szoros'] },
  { t: 3, c: 'Irodalom', q: 'Melyik görög költőnek tulajdonítják az Iliászt és az Odüsszeiát?', a: ['Homérosz', 'Szophoklész', 'Euripidész', 'Hésziodosz'] },
  { t: 3, c: 'Történelem', q: 'Melyik városban írták alá a trianoni békeszerződést 1920-ban?', a: ['Versailles', 'Párizs', 'Genf', 'Bécs'] },
  { t: 3, c: 'Tudomány', q: 'Mi a gyémánt kémiai összetétele?', a: ['Tiszta szén', 'Szilícium-dioxid', 'Alumínium-oxid', 'Kalcium-karbonát'] },
  { t: 3, c: 'Művészet', q: 'Melyik városban található a Prado Múzeum?', a: ['Madrid', 'Barcelona', 'Firenze', 'Lisszabon'] },
  { t: 3, c: 'Földrajz', q: 'Melyik folyó torkollik a Fekete-tengerbe a világon a legtöbb országon áthaladva?', a: ['Duna', 'Dnyeper', 'Don', 'Rajna'] },
  { t: 3, c: 'Történelem', q: 'Melyik dinasztia uralkodott Magyarországon az Árpád-ház kihalása (1301) után, Károly Róberttel?', a: ['Anjou-ház', 'Habsburg-ház', 'Jagelló-ház', 'Luxemburgi-ház'] },
  { t: 3, c: 'Tudomány', q: 'Melyik szerv termeli az inzulint az emberi szervezetben?', a: ['Hasnyálmirigy', 'Máj', 'Pajzsmirigy', 'Mellékvese'] },
  { t: 3, c: 'Film', q: 'Melyik évben mutatták be az első Csillagok háborúja (Egy új remény) filmet?', a: ['1977', '1975', '1980', '1979'] },
  { t: 3, c: 'Gasztronómia', q: 'Melyik sajt eredeti alapanyaga a bivalytej Olaszországban?', a: ['Mozzarella di Bufala', 'Parmezán', 'Gorgonzola', 'Pecorino'] },
  { t: 3, c: 'Sport', q: 'Melyik városban született a modern kori olimpiai mozgalom alapítója, Pierre de Coubertin?', a: ['Párizs', 'Athén', 'Genf', 'Lyon'] },
  { t: 3, c: 'Földrajz', q: 'Melyik szigetország fővárosa Reykjavík?', a: ['Izland', 'Írország', 'Feröer-szigetek', 'Grönland'] },
  { t: 3, c: 'Tudomány', q: 'Hány kromoszómája van egy egészséges emberi testi sejtnek?', a: ['46', '23', '48', '44'] },
  { t: 3, c: 'Irodalom', q: 'Ki írta a „Bánk bán” című drámát?', a: ['Katona József', 'Kisfaludy Károly', 'Csokonai Vitéz Mihály', 'Berzsenyi Dániel'] },
  { t: 3, c: 'Történelem', q: 'Melyik ókori csoda állt az egyiptomi Alexandria kikötőjében?', a: ['Pharoszi világítótorony', 'Rodoszi kolosszus', 'Szemiramisz függőkertje', 'Artemisz temploma'] },
  { t: 3, c: 'Tudomány', q: 'Melyik fém folyékony szobahőmérsékleten?', a: ['Higany', 'Gallium', 'Ólom', 'Cink'] },
  { t: 3, c: 'Földrajz', q: 'Melyik dél-amerikai országban beszélik hivatalos nyelvként a portugált?', a: ['Brazília', 'Argentína', 'Kolumbia', 'Uruguay'] },
  { t: 3, c: 'Zene', q: 'Melyik opera szerzője Giuseppe Verdi?', a: ['Aida', 'Carmen', 'Pillangókisasszony', 'A varázsfuvola'] },
  { t: 3, c: 'Általános', q: 'Hány négyzetkilométer megközelítőleg Magyarország területe?', a: ['93 030 km²', '83 870 km²', '105 400 km²', '78 860 km²'] },
  { t: 3, c: 'Történelem', q: 'Melyik évben zajlott a nándorfehérvári diadal?', a: ['1456', '1526', '1490', '1444'] },
  { t: 3, c: 'Tudomány', q: 'Melyik kémiai elem vegyjele a „Na”?', a: ['Nátrium', 'Nitrogén', 'Neon', 'Nikkel'] },
  { t: 3, c: 'Földrajz', q: 'Mi Új-Zéland fővárosa?', a: ['Wellington', 'Auckland', 'Christchurch', 'Queenstown'] },
  { t: 3, c: 'Irodalom', q: 'Ki írta „Az arany ember” című regényt?', a: ['Jókai Mór', 'Mikszáth Kálmán', 'Gárdonyi Géza', 'Móricz Zsigmond'] },
  { t: 3, c: 'Tudomány', q: 'Melyik magyar fizikus kapott Nobel-díjat 1963-ban az atommag elméletéért?', a: ['Wigner Jenő', 'Teller Ede', 'Szilárd Leó', 'Neumann János'] },
  { t: 3, c: 'Művészet', q: 'Ki festette a „Honfoglalás” című monumentális képet az Országházban?', a: ['Munkácsy Mihály', 'Benczúr Gyula', 'Székely Bertalan', 'Lotz Károly'] },
  { t: 3, c: 'Földrajz', q: 'Melyik ország fővárosa Bern?', a: ['Svájc', 'Ausztria', 'Liechtenstein', 'Luxemburg'] },
  { t: 3, c: 'Történelem', q: 'Melyik évben egyesült Pest, Buda és Óbuda Budapest néven?', a: ['1873', '1867', '1848', '1896'] },
  { t: 3, c: 'Tudomány', q: 'Melyik a legnagyobb szerve az emberi testnek?', a: ['Bőr', 'Máj', 'Tüdő', 'Vékonybél'] },
  { t: 3, c: 'Zene', q: 'Melyik operát szerezte Erkel Ferenc?', a: ['Bánk bán', 'Tosca', 'Traviata', 'Rigoletto'] },
  { t: 3, c: 'Földrajz', q: 'Melyik a világ legnagyobb szigete (kontinenseket nem számítva)?', a: ['Grönland', 'Madagaszkár', 'Borneó', 'Új-Guinea'] },
  { t: 3, c: 'Történelem', q: 'Melyik évben csatlakozott Magyarország az Európai Unióhoz?', a: ['2004', '2000', '2007', '1999'] },
  { t: 3, c: 'Tudomány', q: 'Melyik a legkönnyebb kémiai elem a periódusos rendszerben?', a: ['Hidrogén', 'Hélium', 'Lítium', 'Oxigén'] }
];
{
  const seenM = new Set(QUESTIONS.map(q => q.q.toLowerCase()));
  for (const extra of buildDerivedBanks().fourChoice) {
    if (!seenM.has(extra.q.toLowerCase())) {
      seenM.add(extra.q.toLowerCase());
      QUESTIONS.push({ t: extra.t, c: extra.c, q: extra.q, a: extra.a });
    }
  }
}

const PHONE_ADVISORS = [
  'Dr. Kovács Béla (Történész)',
  'Sára néni (Keresztrejtvény bajnok)',
  'Peti a kocsmaasztaltól',
  'Prof. Szabó Anna (Kvízmester)',
  'Vágó István szelleme'
];

function genCode(map) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  do {
    c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
  } while (map.has(c));
  return c;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtFt(n) {
  return Number(n || 0).toLocaleString('hu-HU') + ' Ft';
}

function pickSessionQuestions(totalSteps) {
  const t1 = shuffle(QUESTIONS.filter(q => q.t === 1));
  const t2 = shuffle(QUESTIONS.filter(q => q.t === 2));
  const t3 = shuffle(QUESTIONS.filter(q => q.t === 3));
  const c1 = totalSteps === 10 ? 3 : 5;
  const c2 = totalSteps === 10 ? 4 : 5;
  const c3 = totalSteps === 10 ? 3 : 5;
  const chosen = [...t1.slice(0, c1), ...t2.slice(0, c2), ...t3.slice(0, c3)];
  return chosen.map((q, idx) => {
    const indexed = q.a.map((text, i) => ({ text, isCorrect: i === 0 }));
    const mixed = shuffle(indexed);
    const correctIdx = mixed.findIndex(x => x.isCorrect);
    return {
      step: idx + 1,
      tier: q.t,
      category: q.c,
      question: q.q,
      options: mixed.map(x => x.text),
      correctIdx
    };
  });
}

module.exports = function attachMilliomosServer(io) {
  const nsp = io.of('/milliomos');
  const rooms = new Map();

  function getLadder(room) {
    return room.settings.totalSteps === 10 ? LADDER_10 : LADDER_15;
  }

  function getSafeSteps(room) {
    return room.settings.totalSteps === 10 ? SAFE_STEPS_10 : SAFE_STEPS_15;
  }

  function getGuaranteedAmount(room, clearedStep) {
    const ladder = getLadder(room);
    const safes = getSafeSteps(room);
    let safeVal = 0;
    for (const s of safes) {
      if (clearedStep >= s) safeVal = ladder[s - 1];
    }
    return safeVal;
  }

  function clearTimers(room) {
    if (room.timer) { clearTimeout(room.timer); room.timer = null; }
  }

  function getActiveEntities(room) {
    // In team mode: active teams; in solo/individual mode: active players
    if (room.settings.mode === 'teams') {
      return room.teams.filter(t => t.status === 'active');
    }
    return room.players.filter(p => p.status === 'active');
  }

  function buildPublicState(room, viewerSocketId) {
    const viewer = room.players.find(p => p.id === viewerSocketId);
    const ladder = getLadder(room);
    const safeSteps = getSafeSteps(room);
    const q = room.questions[room.qIdx] || null;
    const isReveal = room.phase === 'reveal' || room.phase === 'gameover';

    // Determine viewer's entity (team or self)
    let myEntity = null;
    if (viewer) {
      myEntity = room.settings.mode === 'teams'
        ? room.teams.find(t => t.id === viewer.teamId) || null
        : viewer;
    }

    // Build team vote tallies for viewer's own team (so teammates see live consensus!)
    let myTeamVotes = null;
    if (room.settings.mode === 'teams' && viewer && room.phase === 'question') {
      const counts = [0, 0, 0, 0];
      const voters = [];
      for (const p of room.players) {
        if (p.teamId === viewer.teamId && p.currentVote !== null) {
          counts[p.currentVote]++;
          voters.push({ name: p.name, opt: p.currentVote });
        }
      }
      myTeamVotes = { counts, voters, myVote: viewer.currentVote };
    }

    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'question' | 'reveal' | 'gameover'
      settings: room.settings,
      ladder,
      safeSteps,
      step: room.qIdx + 1,
      totalSteps: room.settings.totalSteps,
      timeEndsAt: room.timeEndsAt,
      question: q ? {
        step: q.step,
        tier: q.tier,
        category: q.category,
        question: q.question,
        options: q.options,
        correctIdx: isReveal ? q.correctIdx : null
      } : null,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        teamId: p.teamId,
        status: p.status,
        money: p.money,
        correctCount: p.correctCount,
        voted: p.currentVote !== null,
        lastChoice: isReveal ? p.lockedChoice : null,
        lastCorrect: isReveal ? p.lastCorrect : null
      })),
      teams: room.teams.map(t => ({
        id: t.id,
        name: t.name,
        icon: t.icon,
        color: t.color,
        status: t.status, // 'active' | 'walked' | 'eliminated'
        money: t.money,
        correctCount: t.correctCount,
        locked: t.lockedChoice !== null,
        lastChoice: isReveal ? t.lockedChoice : null,
        lastCorrect: isReveal ? t.lastCorrect : null,
        lifelines: t.lifelines,
        memberCount: room.players.filter(p => p.teamId === t.id).length
      })),
      myEntity: myEntity ? {
        status: myEntity.status,
        money: myEntity.money,
        lifelines: myEntity.lifelines,
        eliminatedOpts: myEntity.eliminatedOpts || [],
        audiencePoll: myEntity.audiencePoll || null,
        phoneHint: myEntity.phoneHint || null,
        lockedChoice: myEntity.lockedChoice,
        myVote: viewer ? viewer.currentVote : null
      } : null,
      myTeamVotes,
      lastBanner: room.lastBanner || ''
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      const s = nsp.sockets.get(p.id);
      if (s) s.emit('ml:state', buildPublicState(room, p.id));
    }
  }

  function initEntitiesForGame(room) {
    const teamCount = Math.max(2, Math.min(4, Number(room.settings.teamCount) || 2));
    room.teams = TEAM_DEFS.slice(0, teamCount).map(td => ({
      ...td,
      status: 'active',
      money: 0,
      clearedStep: 0,
      correctCount: 0,
      lockedChoice: null,
      lastCorrect: null,
      lifelines: { fifty: true, audience: true, phone: true },
      eliminatedOpts: [],
      audiencePoll: null,
      phoneHint: null
    }));

    // Ensure every player has a valid teamId in team mode
    if (room.settings.mode === 'teams') {
      room.players.forEach((p, idx) => {
        if (p.teamId === null || p.teamId === undefined || p.teamId >= teamCount) {
          p.teamId = idx % teamCount;
        }
      });
      // Mark empty teams as eliminated so we don't wait for them
      for (const t of room.teams) {
        const hasMembers = room.players.some(p => p.teamId === t.id);
        if (!hasMembers) t.status = 'empty';
      }
    }

    for (const p of room.players) {
      p.status = 'active';
      p.money = 0;
      p.clearedStep = 0;
      p.correctCount = 0;
      p.currentVote = null;
      p.voteAt = 0;
      p.lockedChoice = null;
      p.lastCorrect = null;
      p.lifelines = { fifty: true, audience: true, phone: true };
      p.eliminatedOpts = [];
      p.audiencePoll = null;
      p.phoneHint = null;
    }
  }

  function startQuestion(room) {
    clearTimers(room);
    if (room.qIdx >= room.questions.length || getActiveEntities(room).length === 0) {
      room.phase = 'gameover';
      room.timeEndsAt = null;
      room.lastBanner = '🏆 A JÁTÉK VÉGET ÉRT!';
      broadcast(room);
      return;
    }

    room.phase = 'question';
    room.lastBanner = '';
    const secs = Number(room.settings.timeLimit) || 30;
    room.timeEndsAt = secs > 0 ? Date.now() + secs * 1000 : null;

    // Reset per-question choices & lifeline displays
    for (const p of room.players) {
      p.currentVote = null;
      p.voteAt = 0;
      p.lockedChoice = null;
      p.lastCorrect = null;
      p.eliminatedOpts = [];
      p.audiencePoll = null;
      p.phoneHint = null;
    }
    for (const t of room.teams) {
      t.lockedChoice = null;
      t.lastCorrect = null;
      t.eliminatedOpts = [];
      t.audiencePoll = null;
      t.phoneHint = null;
    }

    if (secs > 0) {
      room.timer = setTimeout(() => {
        resolveQuestion(room);
      }, secs * 1000 + 300);
    }

    broadcast(room);
  }

  function computeTeamChoice(room, teamId) {
    const members = room.players.filter(p => p.teamId === teamId && p.currentVote !== null);
    if (!members.length) return null;
    const counts = [0, 0, 0, 0];
    const earliest = [Infinity, Infinity, Infinity, Infinity];
    for (const m of members) {
      counts[m.currentVote]++;
      if (m.voteAt < earliest[m.currentVote]) earliest[m.currentVote] = m.voteAt;
    }
    let bestOpt = null;
    let bestCnt = 0;
    for (let i = 0; i < 4; i++) {
      if (counts[i] > bestCnt || (counts[i] === bestCnt && counts[i] > 0 && earliest[i] < earliest[bestOpt])) {
        bestCnt = counts[i];
        bestOpt = i;
      }
    }
    return bestOpt;
  }

  function checkAllLocked(room) {
    if (room.phase !== 'question') return;
    if (room.settings.mode === 'teams') {
      const activeTeams = room.teams.filter(t => t.status === 'active');
      const allReady = activeTeams.length > 0 && activeTeams.every(t => {
        if (t.lockedChoice !== null) return true;
        const members = room.players.filter(p => p.teamId === t.id);
        return members.length > 0 && members.every(m => m.currentVote !== null);
      });
      if (allReady) resolveQuestion(room);
    } else {
      const activePlayers = room.players.filter(p => p.status === 'active');
      if (activePlayers.length > 0 && activePlayers.every(p => p.lockedChoice !== null)) {
        resolveQuestion(room);
      }
    }
  }

  function resolveQuestion(room) {
    if (room.phase !== 'question') return;
    clearTimers(room);
    room.phase = 'reveal';
    room.timeEndsAt = null;

    const q = room.questions[room.qIdx];
    const ladder = getLadder(room);
    const stepValue = ladder[room.qIdx];
    const isClassic = room.settings.ruleMode === 'classic';
    const letters = ['A', 'B', 'C', 'D'];

    const evaluateEntity = (ent, choice) => {
      if (ent.status !== 'active') return;
      ent.lockedChoice = choice;
      const ok = choice === q.correctIdx;
      ent.lastCorrect = ok;
      if (ok) {
        ent.correctCount++;
        ent.clearedStep = room.qIdx + 1;
        if (isClassic) {
          ent.money = stepValue;
        } else {
          // Party mode: cumulative prize money per correct answer!
          ent.money += stepValue;
        }
      } else {
        if (isClassic) {
          ent.money = getGuaranteedAmount(room, ent.clearedStep);
          ent.status = 'eliminated';
        }
        // In party mode, player/team keeps earned money and stays active!
      }
    };

    if (room.settings.mode === 'teams') {
      for (const t of room.teams) {
        if (t.status !== 'active') continue;
        const choice = t.lockedChoice !== null ? t.lockedChoice : computeTeamChoice(room, t.id);
        evaluateEntity(t, choice);
      }
    } else {
      for (const p of room.players) {
        if (p.status !== 'active') continue;
        evaluateEntity(p, p.lockedChoice !== null ? p.lockedChoice : p.currentVote);
      }
    }

    room.lastBanner = `✅ Helyes válasz: ${letters[q.correctIdx]} — ${q.options[q.correctIdx]}`;
    broadcast(room);

    // If everyone is out or walked away, or this was the final question, auto-end after short reveal
    const hasActive = getActiveEntities(room).length > 0;
    const isLast = room.qIdx + 1 >= room.questions.length;
    if (!hasActive || isLast) {
      room.timer = setTimeout(() => {
        room.phase = 'gameover';
        room.lastBanner = '🏆 VÉGEREDMÉNY — GRATULÁLUNK!';
        broadcast(room);
      }, 4500);
    }
  }

  function makeAudiencePoll(room, q, eliminatedOpts) {
    // Combine any real live votes from OTHER players (eliminated audience or other teams) + realistic studio distribution
    const avail = [0, 1, 2, 3].filter(i => !eliminatedOpts.includes(i));
    const weights = [0, 0, 0, 0];
    const correctProb = q.tier === 1 ? 0.72 : q.tier === 2 ? 0.56 : 0.42;

    for (const i of avail) {
      weights[i] = i === q.correctIdx ? correctProb * 100 : ((1 - correctProb) * 100) / Math.max(1, avail.length - 1);
      weights[i] += (Math.random() - 0.5) * 14;
      if (weights[i] < 2) weights[i] = 2;
    }

    // Add real votes from eliminated/other players if any!
    for (const p of room.players) {
      if (p.currentVote !== null && avail.includes(p.currentVote)) {
        weights[p.currentVote] += 18;
      }
    }

    const total = avail.reduce((s, i) => s + weights[i], 0) || 1;
    const pct = [0, 0, 0, 0];
    let sum = 0;
    avail.forEach((i, idx) => {
      if (idx === avail.length - 1) {
        pct[i] = Math.max(0, 100 - sum);
      } else {
        pct[i] = Math.round((weights[i] / total) * 100);
        sum += pct[i];
      }
    });
    return pct;
  }

  function makePhoneHint(q, eliminatedOpts) {
    const avail = [0, 1, 2, 3].filter(i => !eliminatedOpts.includes(i));
    const advisor = PHONE_ADVISORS[Math.floor(Math.random() * PHONE_ADVISORS.length)];
    const accuracy = q.tier === 1 ? 0.92 : q.tier === 2 ? 0.80 : 0.68;
    const isRight = Math.random() < accuracy;
    const wrongs = avail.filter(i => i !== q.correctIdx);
    const pick = isRight ? q.correctIdx : (wrongs[Math.floor(Math.random() * wrongs.length)] ?? q.correctIdx);
    const letters = ['A', 'B', 'C', 'D'];
    const conf = isRight ? (q.tier === 1 ? '95%' : q.tier === 2 ? '80%' : '65%') : '55%';
    return {
      advisor,
      letter: letters[pick],
      text: `„Szia! Szerintem ${conf}-ra a(z) ${letters[pick]} (${q.options[pick]}) a helyes válasz!”`
    };
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('ml:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        settings: {
          mode: solo ? 'solo' : 'teams', // 'teams' | 'individual' | 'solo'
          teamCount: 2,
          ruleMode: 'party', // 'party' (everyone plays all 15) | 'classic' (TV elimination + safe nets)
          timeLimit: 30,
          totalSteps: 15
        },
        players: [{
          id: socket.id,
          name: cleanName,
          teamId: 0,
          status: 'active',
          money: 0,
          clearedStep: 0,
          correctCount: 0,
          currentVote: null,
          voteAt: 0,
          lockedChoice: null,
          lastCorrect: null,
          lifelines: { fifty: true, audience: true, phone: true },
          eliminatedOpts: [],
          audiencePoll: null,
          phoneHint: null
        }],
        teams: TEAM_DEFS.slice(0, 2).map(td => ({ ...td, status: 'active', money: 0, clearedStep: 0, correctCount: 0, lockedChoice: null, lastCorrect: null, lifelines: { fifty: true, audience: true, phone: true }, eliminatedOpts: [], audiencePoll: null, phoneHint: null })),
        questions: [],
        qIdx: 0,
        timeEndsAt: null,
        timer: null,
        lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        room.settings.timeLimit = 0; // Unlimited think time in solo studio by default
        room.questions = pickSessionQuestions(room.settings.totalSteps);
        room.qIdx = 0;
        initEntitiesForGame(room);
        startQuestion(room);
      } else {
        broadcast(room);
      }
    });

    socket.on('ml:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 30) return cb && cb({ ok: false, error: 'A szoba megtelt (max. 30 fő)!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';

      // Assign to smallest team automatically
      const tc = Math.max(2, Math.min(4, Number(room.settings.teamCount) || 2));
      let bestTeam = 0;
      let minCnt = Infinity;
      for (let i = 0; i < tc; i++) {
        const cnt = room.players.filter(p => p.teamId === i).length;
        if (cnt < minCnt) { minCnt = cnt; bestTeam = i; }
      }

      room.players.push({
        id: socket.id,
        name: cleanName,
        teamId: bestTeam,
        status: room.phase === 'lobby' ? 'active' : 'active',
        money: 0,
        clearedStep: 0,
        correctCount: 0,
        currentVote: null,
        voteAt: 0,
        lockedChoice: null,
        lastCorrect: null,
        lifelines: { fifty: true, audience: true, phone: true },
        eliminatedOpts: [],
        audiencePoll: null,
        phoneHint: null
      });
      currentRoom = room;
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('ml:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if (['teams', 'individual', 'solo'].includes(patch.mode)) currentRoom.settings.mode = patch.mode;
      if ([2, 3, 4].includes(Number(patch.teamCount))) {
        currentRoom.settings.teamCount = Number(patch.teamCount);
        currentRoom.teams = TEAM_DEFS.slice(0, currentRoom.settings.teamCount).map(td => ({
          ...td, status: 'active', money: 0, clearedStep: 0, correctCount: 0,
          lockedChoice: null, lastCorrect: null, lifelines: { fifty: true, audience: true, phone: true },
          eliminatedOpts: [], audiencePoll: null, phoneHint: null
        }));
        currentRoom.players.forEach((p, idx) => {
          if (p.teamId >= currentRoom.settings.teamCount) p.teamId = idx % currentRoom.settings.teamCount;
        });
      }
      if (['party', 'classic'].includes(patch.ruleMode)) currentRoom.settings.ruleMode = patch.ruleMode;
      if ([0, 20, 30, 45].includes(Number(patch.timeLimit))) currentRoom.settings.timeLimit = Number(patch.timeLimit);
      if ([10, 15].includes(Number(patch.totalSteps))) currentRoom.settings.totalSteps = Number(patch.totalSteps);
      broadcast(currentRoom);
    });

    socket.on('ml:pick_team', ({ teamId } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'lobby') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      const tid = Number(teamId);
      if (!p || isNaN(tid) || tid < 0 || tid >= currentRoom.settings.teamCount) return;
      p.teamId = tid;
      broadcast(currentRoom);
    });

    socket.on('ml:randomize_teams', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      const tc = currentRoom.settings.teamCount || 2;
      const shuffled = shuffle(currentRoom.players);
      shuffled.forEach((p, idx) => { p.teamId = idx % tc; });
      broadcast(currentRoom);
    });

    socket.on('ml:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.questions = pickSessionQuestions(currentRoom.settings.totalSteps);
      currentRoom.qIdx = 0;
      initEntitiesForGame(currentRoom);
      startQuestion(currentRoom);
    });

    socket.on('ml:vote', ({ opt } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'question') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      const o = Number(opt);
      if (!p || isNaN(o) || o < 0 || o > 3) return;

      const ent = currentRoom.settings.mode === 'teams'
        ? currentRoom.teams.find(t => t.id === p.teamId)
        : p;
      if (!ent || ent.status !== 'active') {
        // Eliminated players can still vote as live Audience!
        p.currentVote = o;
        p.voteAt = Date.now();
        return;
      }
      if (ent.eliminatedOpts && ent.eliminatedOpts.includes(o)) return;
      if (ent.lockedChoice !== null) return;

      p.currentVote = o;
      p.voteAt = Date.now();
      if (currentRoom.settings.mode !== 'teams') {
        p.lockedChoice = o;
      }
      broadcast(currentRoom);
      checkAllLocked(currentRoom);
    });

    socket.on('ml:lock_team', () => {
      if (!currentRoom || currentRoom.phase !== 'question' || currentRoom.settings.mode !== 'teams') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!p) return;
      const team = currentRoom.teams.find(t => t.id === p.teamId);
      if (!team || team.status !== 'active' || team.lockedChoice !== null) return;
      const choice = computeTeamChoice(currentRoom, team.id);
      if (choice === null) return;
      team.lockedChoice = choice;
      broadcast(currentRoom);
      checkAllLocked(currentRoom);
    });

    socket.on('ml:lifeline', ({ type } = {}, cb) => {
      if (!currentRoom || currentRoom.phase !== 'question') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!p) return;
      const ent = currentRoom.settings.mode === 'teams'
        ? currentRoom.teams.find(t => t.id === p.teamId)
        : p;
      if (!ent || ent.status !== 'active' || ent.lockedChoice !== null) return;
      if (!ent.lifelines || !ent.lifelines[type]) return cb && cb({ ok: false, error: 'Ez a segítség már elfogyott!' });

      const q = currentRoom.questions[currentRoom.qIdx];
      ent.lifelines[type] = false;

      if (type === 'fifty') {
        const wrongs = shuffle([0, 1, 2, 3].filter(i => i !== q.correctIdx)).slice(0, 2);
        ent.eliminatedOpts = wrongs;
        // Clear teammate votes that landed on eliminated options
        if (currentRoom.settings.mode === 'teams') {
          currentRoom.players.forEach(m => {
            if (m.teamId === ent.id && wrongs.includes(m.currentVote)) m.currentVote = null;
          });
        } else if (wrongs.includes(p.currentVote)) {
          p.currentVote = null;
        }
      } else if (type === 'audience') {
        ent.audiencePoll = makeAudiencePoll(currentRoom, q, ent.eliminatedOpts || []);
      } else if (type === 'phone') {
        ent.phoneHint = makePhoneHint(q, ent.eliminatedOpts || []);
      }

      if (cb) cb({ ok: true });
      broadcast(currentRoom);
    });

    socket.on('ml:walk_away', () => {
      if (!currentRoom || currentRoom.phase !== 'question') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!p) return;
      const ent = currentRoom.settings.mode === 'teams'
        ? currentRoom.teams.find(t => t.id === p.teamId)
        : p;
      if (!ent || ent.status !== 'active' || ent.money <= 0) return;
      ent.status = 'walked';
      broadcast(currentRoom);
      if (getActiveEntities(currentRoom).length === 0) {
        clearTimers(currentRoom);
        currentRoom.phase = 'gameover';
        currentRoom.lastBanner = `💼 ${ent.name} megállt és elvitte a(z) ${fmtFt(ent.money)} nyereményt!`;
        broadcast(currentRoom);
      } else {
        checkAllLocked(currentRoom);
      }
    });

    socket.on('ml:next', () => {
      if (!currentRoom || currentRoom.phase !== 'reveal') return;
      if (currentRoom.hostId !== socket.id && currentRoom.settings.mode !== 'solo') return;
      currentRoom.qIdx++;
      startQuestion(currentRoom);
    });

    socket.on('ml:force_reveal', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'question') return;
      resolveQuestion(currentRoom);
    });

    socket.on('ml:back_lobby', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      clearTimers(currentRoom);
      currentRoom.phase = 'lobby';
      currentRoom.qIdx = 0;
      broadcast(currentRoom);
    });

    function leave() {
      if (!currentRoom) return;
      const r = currentRoom;
      currentRoom = null;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (r.players.length === 0) {
        clearTimers(r);
        rooms.delete(r.code);
        return;
      }
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      broadcast(r);
      if (r.phase === 'question') checkAllLocked(r);
    }

    socket.on('ml:leave', leave);
    socket.on('disconnect', leave);
  });
};
