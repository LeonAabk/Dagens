# Dagens – samleside for daglige nettspill

**Hvorfor:** Ungdom spiller flere daglige nettspill (Krillion, Wordle, Russillion …). Én side som samler dem gir et fast daglig besøk på aabakstudio.com.

**Hva (godkjent av Leon 2026-12-13):**
- Én side, `aabakstudio.com/dagens`, mobil først.
- Liste over spill: navn, én linje om spillet, knapp som åpner spillet i ny fane.
- Hake per spill for «gjort i dag». Nullstilles ved midnatt (lokal tid). Teller øverst: «3 av 7 gjort i dag».
- Ingen innlogging; alt lagres i nettleseren (localStorage). Ingen kostnad.
- Fast liste styrt av Leon (én datafil). Brukeren kan skjule spill hen ikke vil ha.
- Ingen reklame i første versjon.

**Ikke-mål:** vise spillene inne på siden (iframe), kontoer, reklame.
**Anti-mål:** «AI slop»-design (se skill `design-uten-ai-slop`), oppdiktet innhold om spillene.

**Tilnærminger vurdert:**
1. Statisk HTML/CSS/JS uten byggesteg (valgt) – som Reiseregning/TotalKalkulator, null avhengigheter, rask.
2. React + Vite som porteføljen – unødvendig tungt for én liste.

**Design:** Aabakstudio-uttrykket (lys stein `#F7F7F5` / grafitt `#0C0D10`, Plus Jakarta Sans + Inter, 1px-rammer, Lucide-ikoner), én aksentfarge, lys/mørk modus, redusert bevegelse.

**Overlatt til byggeren:** aksentfarge, nøyaktig layout, tekster.
