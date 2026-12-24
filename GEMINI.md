# Projekt: Zuma Deluxe & Zuma 2 (KvízBox Böngészős Játékgyűjtemény)

- **Integráció a KvízBox-ba:** A játékok a meglévő Express + Socket.IO + PostgreSQL szerveren (`server.js`) futnak, build-lépés nélkül, közvetlenül a `public/` mappából:
  - Klasszikus mód: `public/zuma.html`
  - Modern mód: `public/zuma2.html`
  - Közös modulok: `public/zuma/js/` (natív böngészős ES modulok `.js`, külső nehéz játékmotor nélkül)
  - Főképernyő (`public/index.html`): 2 külön játékkártya (Zuma Deluxe és Zuma 2), egységes PartyBox fejléc, globális PostgreSQL ranglista (`🏆`), és beállítások (`⚙️`).
- **Technológia:** Natív ES Modulok (JavaScript) + HTML5 Canvas (tiszta, moduláris kóddal, build nélkül).
- **Nyelvkezelés (`public/zuma/js/i18n.js`):** Minden menüpont, felirat, karakterleírás és beállítás legyen elérhető magyar (`hu`) és angol (`en`) nyelven. A képernyő sarkában mindig legyen egy gyors nyelvváltó gomb (HU / EN), amely azonnal frissíti a szövegeket.
- **Hangrendszer (`public/zuma/js/AudioManager.js`):**
  - Külön hangerőcsúszka a **Zenének (Music)** és a **Hangeffekteknek (SFX)** + gyors némítógomb (mentve `localStorage`-ba).
  - **1. rész:** Eredeti Zuma Deluxe zenék és hangok (`public/assets/audio/original/`), hiányzó fájl esetén szintetikus Web Audio fallbackkel.
  - **2. rész (Modern):** Web Audio API effektek — sztereó panoráma (`StereoPannerNode`), láncreakcióknál emelkedő hangszín (`pitch`), `setDangerLevel(0..1)` dinamikus tempó (`playbackRate`) + mély dob/szívverés alap, valamint egyedi szintetikus+rétegzett hangok (Tűzgolyó, Láncvillám, Kőgolyó repedés/törés, karakterképességek).
- **Kódolási elv:** A játéklogikát válasszuk szét a kirajzolástól és az adatoktól (`public/zuma/js/engine/`, `public/zuma/js/render/`, `public/zuma/data/`), hogy az 1. és a 2. rész stabilan, egymástól függetlenül működjön.
- **Assetek és Manifestek:**
  - Képek: `public/assets/original/{levels,ui,sprites}/` + `public/assets/original/assets_manifest.json`
  - Hangok: `public/assets/audio/original/{sfx,music}/` + `public/assets/audio/original/audio_manifest.json`
