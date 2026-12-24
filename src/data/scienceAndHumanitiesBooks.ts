import { LearningBook } from './mathBooks';

export const SCIENCE_AND_HUMANITIES_BOOKS: LearningBook[] = [
  {
    id: 'bio-book-58',
    subject: 'Biologie',
    title: 'Biologie-Lernbuch · Klasse 5–8',
    subtitle: 'Zellen, Pflanzen, menschlicher Körper & Ökosysteme',
    gradeRange: 'Klasse 5–8',
    accentHex: '#15803d',
    coverDescription:
      'Anschauliches Nachschlage- und Lesebuch zur Biologie: Aufbau des Lebens, Ernährung, Kreislauf, Waldökosystem und Vererbung – mit Merksätzen, Beispielen und Übungsfragen fürs Heft.',
    editionNote: 'Schulausgabe · Reines Lernbuch (nicht zum Reinschreiben)',
    chapters: [
      {
        id: 'bio-1',
        number: 1,
        title: 'Zellen & Mikroskop',
        subtitle: 'Der kleinste Grundbaustein aller Lebewesen',
        estimatedMinutes: 20,
        explanation: [
          'Alle Pflanzen, Tiere und Menschen bestehen aus Zellen. Die meisten Zellen sind so klein, dass man sie erst unter dem Lichtmikroskop erkennen kann.',
          'Tierische und pflanzliche Zellen haben gemeinsame Grundbestandteile (Zellkern, Zellplasma, Zellmembran). Pflanzenzellen besitzen zusätzlich eine feste Zellwand, eine Vakuole und grüne Chloroplasten für die Fotosynthese.',
        ],
        keyRule: {
          heading: '3 Extra-Teile der Pflanzenzelle',
          text: 'Nur Pflanzenzellen besitzen: Zellwand (gibt Halt), Vakuole (speichert Wasser & verleiht Festigkeit) und Chloroplasten (betreiben Fotosynthese).',
        },
        tip: 'Beim Mikroskopieren immer mit der kleinsten Vergrößerung beginnen und zuerst den Grobtrieb vorsichtig nutzen.',
        examples: [
          {
            title: 'Gesamtvergrößerung berechnen',
            task: 'Okular: 10×, Objektiv: 40×. Wie stark vergrößert das Mikroskop?',
            steps: ['Okular-Wert mal Objektiv-Wert rechnen: 10 × 40.'],
            result: '400-fache Vergrößerung.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Welche drei Zellteile kommen in Pflanzen- und Tierzellen vor?',
            solution: 'Zellkern, Zellplasma und Zellmembran.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Berechne die Gesamtvergrößerung bei einem 10×-Okular und einem 25×-Objektiv.',
            solution: '10 × 25 = 250-fache Vergrößerung.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Warum braucht ein Mensch keine feste Zellwand wie ein Baum?',
            solution: 'Der Mensch besitzt ein inneres Skelett aus Knochen, das den Körper stützt und gleichzeitig beweglich hält.',
          },
        ],
      },
      {
        id: 'bio-2',
        number: 2,
        title: 'Fotosynthese & Pflanzenaufbau',
        subtitle: 'Wie grüne Pflanzen aus Licht Zucker und Sauerstoff machen',
        estimatedMinutes: 25,
        explanation: [
          'Pflanzen ernähren sich selbst: Sie nehmen Wasser über die Wurzeln und Kohlenstoffdioxid (CO₂) über Spaltöffnungen in den Blättern auf. Mithilfe von Sonnenlicht und Chlorophyll (Blattgrün) stellen sie daraus Traubenzucker (Glukose) und Sauerstoff (O₂) her.',
          'Der Traubenzucker dient der Pflanze als Energielieferant und Baustoff (z. B. als Stärke gespeichert). Der Sauerstoff wird an die Luft abgegeben.',
        ],
        keyRule: {
          heading: 'Wortgleichung der Fotosynthese',
          text: 'Die Fotosynthese läuft in den Chloroplasten ab – sie ist die Grundlage für fast alles Leben auf der Erde.',
          formula: 'Wasser + Kohlenstoffdioxid —(Licht/Chlorophyll)→ Traubenzucker + Sauerstoff',
        },
        tip: 'Stell dir Blätter als winzige „Solarkraftwerke“ vor: Ohne Licht gibt es keine Fotosynthese!',
        examples: [
          {
            title: 'Warum werden Blätter im Herbst bunt?',
            task: 'Erkläre den Farbwechsel kurz.',
            steps: [
              'Im Herbst wird es kälter und dunkler.',
              'Der Baum baut das grüne Chlorophyll ab und speichert wichtige Nährstoffe im Stamm.',
              'Gelbe, orange und rote Farbstoffe werden sichtbar.',
            ],
            result: 'Die Blätter leuchten bunt, bevor sie abfallen.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Welche zwei Ausgangsstoffe benötigt die Pflanze für die Fotosynthese?',
            solution: 'Wasser und Kohlenstoffdioxid (dazu Lichtenergie und Chlorophyll).',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Wo genau im Blatt liegen die meisten Chloroplasten?',
            solution: 'Im Palisadengewebe direkt unter der oberen Blatthaut, wo das meiste Licht auftrifft.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Warum könnte es ohne Pflanzen langfristig kein menschliches Leben auf der Erde geben?',
            solution: 'Pflanzen produzieren sowohl den Sauerstoff zum Atmen als auch die energiereiche Nahrung (Zucker/Stärke) am Anfang der Nahrungskette.',
          },
        ],
      },
      {
        id: 'bio-3',
        number: 3,
        title: 'Ernährung & Verdauung',
        subtitle: 'Der Weg der Nahrung durch den Körper',
        estimatedMinutes: 25,
        explanation: [
          'Unsere Nahrung enthält drei energieliefernde Nährstoffe: Kohlenhydrate (schnelle Energie), Fette (Energiespeicher, Wärme) und Eiweiße/Proteine (Baustoffe für Muskeln und Zellen). Hinzu kommen Vitamine, Mineralstoffe, Ballaststoffe und Wasser.',
          'Die Verdauung beginnt schon im Mund (Zerkleinern & Speichel). Über Speiseröhre und Magen (Magensäure) gelangt der Brei in den Dünndarm, wo Nährstoffe ins Blut aufgenommen werden. Im Dickdarm wird Wasser entzogen.',
        ],
        keyRule: {
          heading: 'Reihenfolge der Verdauungsorgane',
          text: 'Mund → Speiseröhre → Magen → Dünndarm (Nährstoffaufnahme) → Dickdarm (Wasserentzug) → Enddarm.',
        },
        tip: 'Gut kauen spart dem Magen Arbeit und spaltet Stärke durch Enzyme im Speichel schon zu leicht süßem Zucker.',
        examples: [
          {
            title: 'Nährstoffe einem Frühstück zuordnen',
            task: 'Vollkornbrot mit Käse und Apfel.',
            steps: [
              'Brot: vor allem Kohlenhydrate & Ballaststoffe.',
              'Käse: Eiweiß und Fett (plus Calcium).',
              'Apfel: Vitamine, Wasser und Fruchtzucker.',
            ],
            result: 'Ausgewogene Kombination aus Energie und Baustoffen.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Nenne die drei energieliefernden Hauptnährstoffe.',
            solution: 'Kohlenhydrate, Fette und Eiweiße (Proteine).',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'In welchem Organ gelangen die meisten verdauten Nährstoffe ins Blut?',
            solution: 'Im Dünndarm (durch die stark vergrößerte Oberfläche der Darmzotten).',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Warum sollte man regelmäßig Ballaststoffe essen, obwohl der Körper sie nicht verdaut?',
            solution: 'Sie regen die Darmbewegung an, sorgen für längeres Sättigungsgefühl und fördern eine gesunde Verdauung.',
          },
        ],
      },
      {
        id: 'bio-4',
        number: 4,
        title: 'Atmung & Blutkreislauf',
        subtitle: 'Wie Sauerstoff in jede Körperzelle gelangt',
        estimatedMinutes: 25,
        explanation: [
          'Beim Einatmen strömt Sauerstoff über Nase/Mund, Luftröhre und Bronchien bis in die winzigen Lungenbläschen (Alveolen). Dort tritt Sauerstoff ins Blut über und Kohlenstoffdioxid aus dem Blut in die Atemluft.',
          'Das Herz pumpt das Blut als Hohlmuskel durch zwei Kreisläufe: Im Lungenkreislauf nimmt es Sauerstoff auf, im Körperkreislauf verteilt es Sauerstoff und Nährstoffe bis in die feinsten Kapillaren.',
        ],
        keyRule: {
          heading: 'Arterien vs. Venen',
          text: 'Arterien führen Blut vom Herzen weg (hoher Druck, dicke Muskelwand). Venen bringen Blut zum Herzen zurück (mit Venenklappen gegen das Zurückfließen).',
        },
        tip: 'Merke: „A“ wie Arterie = „ab“ vom Herzen; „V“ wie Vene = „vor“ / zurück zum Herzen.',
        examples: [
          {
            title: 'Warum steigt der Puls beim Sport?',
            task: 'Erkläre die Reaktion des Körpers.',
            steps: [
              'Aktive Muskeln brauchen deutlich mehr Energie.',
              'Dafür benötigen sie mehr Sauerstoff und Glukose.',
              'Das Herz schlägt schneller, um mehr Blut pro Minute zu liefern.',
            ],
            result: 'Puls und Atemfrequenz steigen gemeinsam an.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Wo genau findet der Gasaustausch in der Lunge statt?',
            solution: 'In den Lungenbläschen (Alveolen) und den sie umgebenden feinen Blutkapillaren.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Nenne drei Bestandteile des Blutes und je eine Aufgabe.',
            solution: 'Rote Blutkörperchen (Sauerstofftransport), weiße Blutkörperchen (Immunabwehr), Blutplättchen (Wundverschluss), Blutplasma (Flüssigkeit/Nährstofftransport).',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Warum haben Venen Klappen, Arterien aber nicht?',
            solution: 'In den Venen ist der Blutdruck niedrig; Venenklappen verhindern wie Rückschlagventile, dass Blut nach unten absackt.',
          },
        ],
      },
      {
        id: 'bio-5',
        number: 5,
        title: 'Ökosystem Wald & Nahrungsketten',
        subtitle: 'Stockwerke, Produzenten, Konsumenten und Destruenten',
        estimatedMinutes: 25,
        explanation: [
          'Ein Wald ist ein Lebensraum (Biotop) mit einer dazugehörigen Lebensgemeinschaft (Biozönose). Typisch ist die Gliederung in Stockwerke: Wurzelschicht, Moosschicht, Krautschicht, Strauchschicht und Baumschicht.',
          'Alle Lebewesen bilden ein Netz: Produzenten (Pflanzen) stellen Biomasse her, Konsumenten (Tiere) fressen Pflanzen oder andere Tiere, und Destruenten (Pilze, Bakterien, Regenwürmer) bauen totes Material wieder zu Mineralstoffen ab.',
        ],
        keyRule: {
          heading: 'Der Kreislauf im Wald',
          text: 'Produzenten (Erzeuger) → Konsumenten (Verbraucher) → Destruenten (Zersetzer) → Mineralstoffe im Boden für neue Pflanzen.',
        },
        tip: 'Die Pfeile in einer Nahrungskette zeigen immer „wird gefressen von“ (Fluss der Energie): Blatt → Raupe → Meise → Sperber.',
        examples: [
          {
            title: 'Einfache Nahrungskette erstellen',
            task: 'Ordne: Fuchs, Bucheckern, Waldmaus.',
            steps: ['Produzent: Bucheckern (Pflanze).', 'Primärkonsument: Waldmaus.', 'Sekundärkonsument: Fuchs.'],
            result: 'Bucheckern → Waldmaus → Fuchs.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Nenne vier Stockwerke des Waldes von unten nach oben.',
            solution: 'Wurzelschicht, Moosschicht, Krautschicht, Strauchschicht, Baumschicht.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Welche Rolle übernehmen Regenwürmer und Pilze im Ökosystem Wald?',
            solution: 'Sie sind Destruenten (Zersetzer) und wandeln Laub und Totholz in fruchtbaren Humus und Mineralstoffe um.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Was passiert kurzfristig mit der Mäusepopulation, wenn alle Greifvögel und Füchse fehlen?',
            solution: 'Die Zahl der Mäuse steigt zunächst stark an; dadurch fressen sie mehr Samen/Pflanzen, bis Nahrungsmangel oder Krankheiten die Zahl wieder begrenzen.',
          },
        ],
      },
      {
        id: 'bio-6',
        number: 6,
        title: 'Genetik-Einstieg: DNA & Vererbung',
        subtitle: 'Warum Kinder ihren Eltern ähneln – und doch einzigartig sind',
        estimatedMinutes: 20,
        explanation: [
          'Im Zellkern befindet sich unsere Erbinformation in Form von DNA, die dicht aufgewickelt auf Chromosomen liegt. Der Mensch besitzt in jeder Körperzelle 46 Chromosomen (23 Paare): je eine Hälfte von Mutter und Vater.',
          'Einzelne Abschnitte der DNA heißen Gene. Sie enthalten Baupläne für Merkmale wie Blutgruppe oder Augenfarbe. Manche Genvarianten (Allele) setzen sich dominant durch, andere wirken nur rezessiv.',
        ],
        keyRule: {
          heading: 'Chromosomenzahl des Menschen',
          text: 'Körperzellen: 46 Chromosomen (diploid). Geschlechtszellen (Ei- und Samenzelle): je 23 Chromosomen (haploid). Bei der Befruchtung entsteht wieder 46.',
          formula: '23 (Mutter) + 23 (Vater) = 46 Chromosomen',
        },
        tip: 'Stell dir die DNA wie eine verdrehte Strickleiter (Doppelhelix) vor: die Sprossen tragen den genetischen Code.',
        examples: [
          {
            title: 'Dominant vs. rezessiv',
            task: 'Großbuchstabe A = dominant, Kleinbuchstabe a = rezessiv.',
            steps: ['Kombination AA → dominantes Merkmal.', 'Kombination Aa → ebenfalls dominantes Merkmal.', 'Kombination aa → nur dann rezessives Merkmal.'],
            result: 'Ein rezessives Merkmal tritt nur bei zwei gleichen rezessiven Allelen (aa) sichtbar auf.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Wo liegt die DNA in einer menschlichen Zelle?',
            solution: 'Im Zellkern (auf den Chromosomen).',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Wie viele Chromosomen stecken in einer Eizelle und wie viele in einer Hautzelle?',
            solution: 'Eizelle: 23 Chromosomen · Hautzelle: 46 Chromosomen.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Warum sehen Geschwister sich ähnlich, sind aber (außer bei eineiigen Zwillingen) nicht identisch?',
            solution: 'Weil bei der Bildung der Geschlechtszellen die 23 Chromosomen von Eltern jedes Mal neu und zufällig kombiniert werden.',
          },
        ],
      },
    ],
  },
  {
    id: 'phy-book-69',
    subject: 'Physik',
    title: 'Physik-Lernbuch · Klasse 6–9',
    subtitle: 'Bewegung, Kräfte, Strom, Optik, Wärme & Schall',
    gradeRange: 'Klasse 6–9',
    accentHex: '#d97706',
    coverDescription:
      'Alle wichtigen Gesetze und Formeln der Mittelstufen-Physik verständlich erklärt – mit Rechenbeispielen, Eselsbrücken und Aufgaben zum Lösen im Heft.',
    editionNote: 'Schulausgabe · Reines Lernbuch (nicht zum Reinschreiben)',
    chapters: [
      {
        id: 'phy-1',
        number: 1,
        title: 'Geschwindigkeit & gleichförmige Bewegung',
        subtitle: 'Weg, Zeit und Tempo sicher berechnen',
        estimatedMinutes: 20,
        explanation: [
          'Die Geschwindigkeit v gibt an, welche Strecke s in einer bestimmten Zeit t zurückgelegt wird. In der Physik arbeitet man meist mit Meter pro Sekunde (m/s), im Alltag mit Kilometer pro Stunde (km/h).',
        ],
        keyRule: {
          heading: 'Formel & Umrechnung',
          text: 'Rechne zwischen m/s und km/h mit dem Faktor 3,6 um: von m/s in km/h mal 3,6, umgekehrt geteilt durch 3,6.',
          formula: 'v = s / t     |     1 m/s = 3,6 km/h',
        },
        tip: 'Stelle zuerst alle Einheiten einheitlich um (entweder m und s oder km und h), bevor du rechnest.',
        examples: [
          {
            title: 'Tempo eines Sprinters',
            task: '100 m in 12,5 s – wie schnell ist das in km/h?',
            steps: ['v = 100 m / 12,5 s = 8 m/s.', 'Umrechnen: 8 × 3,6 = 28,8 km/h.'],
            result: 'v = 8 m/s = 28,8 km/h.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Rechne 10 m/s in km/h um.', solution: '10 × 3,6 = 36 km/h.' },
          { label: '2.', level: 'Mittel', prompt: 'Ein Radfahrer fährt 18 km in 45 min (0,75 h). Berechne v.', solution: 'v = 18 / 0,75 = 24 km/h.' },
          { label: '3.', level: 'Knobeln', prompt: 'Wie weit fährt ein Zug bei 144 km/h in genau 15 Sekunden?', solution: '144 : 3,6 = 40 m/s → s = 40 × 15 = 600 m.' },
        ],
      },
      {
        id: 'phy-2',
        number: 2,
        title: 'Kräfte, Gewichtskraft & Hebelgesetz',
        subtitle: 'Was Kräfte bewirken und wie man Kraft spart',
        estimatedMinutes: 25,
        explanation: [
          'Kräfte (Einheit Newton, N) können Körper beschleunigen, abbremsen, ihre Richtung ändern oder sie verformen. Auf der Erde gilt näherungsweise für die Gewichtskraft F_G = m · g (mit g ≈ 9,81 m/s², oft gerundet auf 10 N/kg).',
          'Am zweiseitigen Hebel herrscht Gleichgewicht, wenn das Drehmoment (Kraft × Kraftarm) auf beiden Seiten gleich groß ist.',
        ],
        keyRule: {
          heading: 'Hebelgesetz',
          text: 'Je länger der Kraftarm, desto weniger Kraft wird benötigt.',
          formula: 'F₁ · l₁ = F₂ · l₂     |     F_G = m · g',
        },
        tip: 'Masse (kg) bleibt überall gleich – die Gewichtskraft (N) ist auf dem Mond etwa sechsmal kleiner als auf der Erde.',
        examples: [
          {
            title: 'Wippe im Gleichgewicht',
            task: 'Links: 400 N bei 1,5 m. Wo muss ein Kind mit 300 N rechts sitzen?',
            steps: ['400 · 1,5 = 300 · l₂', '600 = 300 · l₂ → l₂ = 2 m.'],
            result: 'Das leichtere Kind sitzt 2 m vom Drehpunkt entfernt.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Welche Gewichtskraft hat ein 5-kg-Rucksack auf der Erde (g = 10 N/kg)?', solution: 'F_G = 5 · 10 = 50 N.' },
          { label: '2.', level: 'Mittel', prompt: 'Nenne drei Beispiele für Hebel aus dem Alltag.', solution: 'z. B. Schere, Nussknacker, Brecheisen, Schubkarre, Wippe.' },
          { label: '3.', level: 'Knobeln', prompt: 'Mit 2 m Hebelarm hebst du eine Last (0,4 m Arm) mit 100 N. Wie groß ist die Last?', solution: 'F₂ = (100 · 2) / 0,4 = 500 N.' },
        ],
      },
      {
        id: 'phy-3',
        number: 3,
        title: 'Stromkreis & Ohmsches Gesetz',
        subtitle: 'Spannung (U), Stromstärke (I) und Widerstand (R)',
        estimatedMinutes: 25,
        explanation: [
          'In einem geschlossenen Stromkreis treibt die Spannung U (Volt, V) den elektrischen Strom I (Ampere, A) durch einen Widerstand R (Ohm, Ω).',
          'In einer Reihenschaltung ist die Stromstärke überall gleich und die Spannungen addieren sich. In einer Parallelschaltung liegt überall dieselbe Spannung an und die Ströme teilen sich auf.',
        ],
        keyRule: {
          heading: 'Ohmsches Gesetz & Leistung',
          text: 'Spannung ist proportional zur Stromstärke. Die elektrische Leistung P gibt an, wie viel Energie pro Sekunde umgesetzt wird.',
          formula: 'U = R · I     |     P = U · I  (Watt)',
        },
        tip: 'Stell dir Strom wie Wasser im Rohr vor: U = Druck, I = Durchflussmenge, R = Engstelle.',
        examples: [
          {
            title: 'Widerstand berechnen',
            task: 'An einer Lampe liegt U = 12 V an, es fließt I = 0,5 A.',
            steps: ['Formel umstellen: R = U / I.', 'R = 12 V / 0,5 A = 24 Ω.'],
            result: 'Der Widerstand beträgt 24 Ω (Leistung P = 12 · 0,5 = 6 W).',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Ordne die Einheiten zu: Volt, Ampere, Ohm, Watt.', solution: 'Volt = Spannung U · Ampere = Stromstärke I · Ohm = Widerstand R · Watt = Leistung P.' },
          { label: '2.', level: 'Mittel', prompt: 'Durch einen 100-Ω-Widerstand fließen 0,2 A. Berechne die Spannung U.', solution: 'U = 100 · 0,2 = 20 V.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum sind Steckdosen im Haushalt parallel und nicht in Reihe geschaltet?', solution: 'So bekommt jedes Gerät volle 230 V, und wenn man ein Gerät ausschaltet, laufen alle anderen normal weiter.' },
        ],
      },
      {
        id: 'phy-4',
        number: 4,
        title: 'Optik: Reflexion, Brechung & Linsen',
        subtitle: 'Wie Licht sich ausbreitet, spiegelt und Bilder erzeugt',
        estimatedMinutes: 20,
        explanation: [
          'Licht breitet sich in einem gleichmäßigen Medium geradlinig aus. Trifft es auf einen Spiegel, wird es reflektiert: Einfallswinkel und Reflexionswinkel zum Lot sind immer gleich groß.',
          'Geht Licht von Luft in Glas oder Wasser über, wird es gebrochen (zum Lot hin). Sammellinsen bündeln parallele Lichtstrahlen im Brennpunkt F.',
        ],
        keyRule: {
          heading: 'Reflexionsgesetz',
          text: 'Winkel werden immer vom Einfallslot (Senkrechte zur Spiegelfläche) aus gemessen.',
          formula: 'α = α′ (Einfallswinkel = Reflexionswinkel)',
        },
        tip: 'Strohhalm im Wasserglas wirkt „geknickt“ – ein klassischer Alltagshinweis auf Lichtbrechung.',
        examples: [
          {
            title: 'Schatten und Mondfinsternis',
            task: 'Wie entsteht ein Kernschatten?',
            steps: ['Ein lichtundurchlässiger Körper blockiert Lichtstrahlen einer Lichtquelle.', 'Dahinter entsteht ein lichtfreier Raum (Kernschatten).'],
            result: 'Bei einer Sonnenfinsternis wirft der Mond seinen Schatten auf die Erde.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Ein Lichtstrahl trifft unter 35° zum Lot auf einen Spiegel. Wie groß ist der Reflexionswinkel?', solution: 'Ebenfalls 35°.' },
          { label: '2.', level: 'Mittel', prompt: 'Nenne zwei optische Geräte, die Sammellinsen nutzen.', solution: 'z. B. Lupe, Kamera, Fernglas, Beamer, Brille bei Weitsichtigkeit.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum erscheint ein Schwimmbecken von oben flacher, als es wirklich ist?', solution: 'Das vom Beckenboden kommende Licht wird beim Übergang von Wasser zu Luft vom Lot weg gebrochen.' },
        ],
      },
      {
        id: 'phy-5',
        number: 5,
        title: 'Wärme & Energieformen',
        subtitle: 'Ausdehnung, Wärmetransport und Energieerhaltung',
        estimatedMinutes: 20,
        explanation: [
          'Fast alle Stoffe dehnen sich beim Erwärmen aus und ziehen sich beim Abkühlen zusammen. Eine wichtige Ausnahme ist Wasser (Dichteanomalie: am dichtesten bei 4 °C).',
          'Wärme gelangt auf drei Wegen von warm nach kalt: Wärmeleitung (Metalllöffel), Wärmeströmung/Konvektion (Heizungsluft) und Wärmestrahlung (Sonne).',
        ],
        keyRule: {
          heading: 'Energieerhaltungssatz',
          text: 'Energie geht niemals verloren und entsteht nicht aus dem Nichts – sie wird immer nur von einer Form in eine andere umgewandelt (z. B. elektrische in Licht- und Wärmeenergie).',
        },
        tip: 'Das „Wärmste“ im Glas Wasser sinkt im Winter nicht sofort ab: Deshalb überleben Fische unter der Eisdecke bei 4 °C am Grund.',
        examples: [
          {
            title: 'Thermoskanne verstehen',
            task: 'Wie verhindert eine Thermoskanne Wärmeverlust?',
            steps: ['Vakuum zwischen den Wänden → stoppt Leitung & Strömung.', 'Verspiegelte Innenwand → reflektiert Wärmestrahlung.'],
            result: 'Getränke bleiben viele Stunden heiß oder kalt.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne die drei Arten des Wärmetransports.', solution: 'Wärmeleitung, Wärmeströmung (Konvektion) und Wärmestrahlung.' },
          { label: '2.', level: 'Mittel', prompt: 'Auf welcher Art gelangt Wärme von der Sonne zur Erde durch das leere Weltall?', solution: 'Durch Wärmestrahlung (sie braucht keinen Stoff).', },
          { label: '3.', level: 'Knobeln', prompt: 'Warum lässt man bei Eisenbahnschienen oder Brücken kleine Dehnungsfugen?', solution: 'Damit sich Metall oder Beton im Sommer bei Hitze ausdehnen kann, ohne sich zu verbiegen.' },
        ],
      },
      {
        id: 'phy-6',
        number: 6,
        title: 'Akustik & Schall',
        subtitle: 'Tonhöhe, Lautstärke und Schallgeschwindigkeit',
        estimatedMinutes: 20,
        explanation: [
          'Schall entsteht durch mechanische Schwingungen (z. B. Gitarrensaite oder Stimmbänder) und breitet sich als Welle aus – aber nur in einem Stoff (Luft, Wasser, Festkörper), niemals im Vakuum!',
          'Die Frequenz (Hertz, Hz) bestimmt die Tonhöhe, die Amplitude die Lautstärke (gemessen in Dezibel, dB).',
        ],
        keyRule: {
          heading: 'Schallgeschwindigkeit in Luft',
          text: 'Bei 20 °C legt Schall in Luft etwa 343 Meter pro Sekunde zurück – ungefähr 1 km in 3 Sekunden.',
          formula: 's ≈ 343 m/s · t',
        },
        tip: 'Gewitter-Faustregel: Sekunden zwischen Blitz und Donner zählen und durch 3 teilen → ungefähre Entfernung in km.',
        examples: [
          {
            title: 'Gewitter-Entfernung berechnen',
            task: 'Zwischen Blitz und Donner vergehen 6 Sekunden.',
            steps: ['s ≈ 343 m/s × 6 s ≈ 2058 m.', 'Faustregel: 6 : 3 = 2 km.'],
            result: 'Das Gewitter ist rund 2 km entfernt.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Warum ist es im Weltall völlig lautlos?', solution: 'Dort herrscht Vakuum; ohne Teilchen können sich keine Schallwellen ausbreiten.' },
          { label: '2.', level: 'Mittel', prompt: 'Welcher Ton ist höher: 220 Hz oder 440 Hz?', solution: '440 Hz (doppelt so viele Schwingungen pro Sekunde = eine Oktave höher).' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum hört man einen herannahenden Zug früher, wenn man das Ohr an die Schiene hält?', solution: 'Schall breitet sich in festem Stahl (ca. 5000 m/s) viel schneller aus als in Luft (343 m/s).' },
        ],
      },
    ],
  },
  {
    id: 'chem-book-710',
    subject: 'Chemie',
    title: 'Chemie-Lernbuch · Klasse 7–10',
    subtitle: 'Stoffe, Atombau, Reaktionen, Säuren, Basen & Salze',
    gradeRange: 'Klasse 7–10',
    accentHex: '#0f766e',
    coverDescription:
      'Kompaktes Nachschlagebuch der Schulchemie: Von Trennverfahren und Periodensystem bis zu Oxidation, pH-Wert und Ionenbindung – mit Merkregeln und Übungen fürs Heft.',
    editionNote: 'Schulausgabe · Reines Lernbuch (nicht zum Reinschreiben)',
    chapters: [
      {
        id: 'ch-1',
        number: 1,
        title: 'Reinstoffe, Gemische & Trennverfahren',
        subtitle: 'Stoffeigenschaften erkennen und Gemische sauber trennen',
        estimatedMinutes: 20,
        explanation: [
          'Reinstoffe (z. B. destilliertes Wasser, Eisen, Sauerstoff) besitzen immer genau festgelegte Eigenschaften wie Schmelz- und Siedetemperatur oder Dichte. Gemische (z. B. Luft, Salzwasser, Granit) bestehen aus mindestens zwei Stoffen.',
          'Um Gemische zu trennen, nutzt man unterschiedliche Stoffeigenschaften: Filtrieren (Teilchengröße), Magnetscheidung (Magnetismus), Destillieren (Siedepunkt) oder Chromatografie (Löslichkeit/Wanderungsgeschwindigkeit).',
        ],
        keyRule: {
          heading: 'Heterogen vs. homogen',
          text: 'Homogene Gemische wirken einheitlich (z. B. Salzwasser, Luft). In heterogenen Gemischen erkennt man die Bestandteile (z. B. Öl + Wasser, Müsli).',
        },
        tip: 'Merke: Beim Trennen von Gemischen findet keine chemische Reaktion statt – die ursprünglichen Stoffe bleiben erhalten.',
        examples: [
          {
            title: 'Salz aus Meerwasser gewinnen',
            task: 'Welches Verfahren eignet sich am besten?',
            steps: ['Wasser verdampfen lassen (Eindampfen) oder in einer Apparatur wieder auffangen (Destillieren).'],
            result: 'Salz bleibt als Feststoff zurück.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne drei typische Eigenschaften zur Unterscheidung von Stoffen.', solution: 'z. B. Schmelzpunkt, Siedepunkt, Dichte, Farbe, elektrische Leitfähigkeit, Löslichkeit.' },
          { label: '2.', level: 'Mittel', prompt: 'Wie trennst du ein Gemisch aus Sand, Eisenfeilspänen und Salz?', solution: '1. Magnet (Eisen) · 2. Wasser zugeben & filtrieren (Sand) · 3. eindampfen (Salz).' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum lässt sich ein Alkohol-Wasser-Gemisch durch Destillation trennen?', solution: 'Weil Ethanol bei ca. 78 °C deutlich früher siedet als Wasser (100 °C).' },
        ],
      },
      {
        id: 'ch-2',
        number: 2,
        title: 'Atombau & Periodensystem',
        subtitle: 'Protonen, Neutronen, Elektronen und Schalen verstehen',
        estimatedMinutes: 25,
        explanation: [
          'Ein Atom besteht aus einem winzigen, positiv geladenen Atomkern (Protonen + und Neutronen 0) und einer großen Elektronenhülle (negativ geladene Elektronen −). Im ungeladenen Atom ist die Zahl der Protonen gleich der Zahl der Elektronen.',
          'Im Periodensystem (PSE) stehen die Elemente nach steigender Ordnungszahl (= Protonenzahl). Die Periode (Zeile) zeigt die Anzahl der Elektronenschalen, die Hauptgruppe die Zahl der Außenelektronen.',
        ],
        keyRule: {
          heading: 'PSE schnell lesen',
          text: 'Ordnungszahl = Protonenzahl = Elektronenzahl. Hauptgruppe = Außenelektronen. Periode = Anzahl der Schalen.',
        },
        tip: 'Alle Elemente mit 8 Außenelektronen (Edelgase, Ausnahme Helium mit 2) sind besonders stabil und reaktionsträge.',
        examples: [
          {
            title: 'Kohlenstoff (C) bestimmen',
            task: 'Ordnungszahl 6, 2. Periode, IV. Hauptgruppe.',
            steps: ['6 Protonen im Kern, 6 Elektronen in der Hülle.', '2 Schalen, davon 4 Elektronen auf der äußeren Schale.'],
            result: 'Aufbau: 2 Elektronen innen, 4 außen.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Welche Ladung haben Proton, Neutron und Elektron?', solution: 'Proton +, Neutron neutral (0), Elektron −.' },
          { label: '2.', level: 'Mittel', prompt: 'Sauerstoff steht in der 2. Periode und VI. Hauptgruppe. Wie viele Schalen und Außenelektronen hat es?', solution: '2 Elektronenschalen und 6 Außenelektronen.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum stehen Natrium (Na) und Kalium (K) beide in der I. Hauptgruppe?', solution: 'Sie haben je 1 Außenelektron und reagieren daher chemisch sehr ähnlich (beide heftig mit Wasser).' },
        ],
      },
      {
        id: 'ch-3',
        number: 3,
        title: 'Chemische Reaktionen & Oxidation',
        subtitle: 'Stoffumwandlung, Energieumsatz und Massenerhaltung',
        estimatedMinutes: 25,
        explanation: [
          'Bei jeder chemischen Reaktion entstehen aus Ausgangsstoffen (Edukten) neue Stoffe (Produkte) mit veränderten Eigenschaften. Außerdem wird stets Energie umgesetzt: exotherm (gibt Wärme ab) oder endotherm (nimmt Wärme auf).',
          'Die Oxidation ist die Reaktion eines Stoffes mit Sauerstoff (z. B. Verbrennung oder Rosten). Dabei bleibt die Gesamtmasse im geschlossenen System immer exakt gleich.',
        ],
        keyRule: {
          heading: 'Gesetz von der Erhaltung der Masse',
          text: 'Bei einer chemischen Reaktion gehen keine Atome verloren – sie werden nur neu angeordnet.',
          formula: 'Masse der Edukte = Masse der Produkte',
        },
        tip: 'Wenn Eisenwolle beim Verbrennen schwerer wird, hat sich Sauerstoff aus der Luft fest mit dem Eisen zu Eisenoxid verbunden.',
        examples: [
          {
            title: 'Reaktionsgleichung ausgleichen',
            task: 'Wasserstoff + Sauerstoff → Wasser (H₂ + O₂ → H₂O).',
            steps: ['Links stehen 2 O-Atome, rechts nur 1 → Faktor 2 vor H₂O.', 'Jetzt rechts 4 H-Atome → Faktor 2 vor H₂.'],
            result: '2 H₂ + O₂ → 2 H₂O.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Was unterscheidet eine exotherme von einer endothermen Reaktion?', solution: 'Exotherm: Energie wird freigesetzt (z. B. Feuer). Endotherm: Energie muss dauerhaft zugeführt werden.' },
          { label: '2.', level: 'Mittel', prompt: 'Gleiche im Heft aus: Mg + O₂ → MgO.', solution: '2 Mg + O₂ → 2 MgO.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum brennt ein Stück Holz nach dem Verbrennen „leichter“ als vorher, obwohl Masse erhalten bleibt?', solution: 'Die meisten Reaktionsprodukte (CO₂ und Wasserdampf) entweichen als Gase in die Luft.' },
        ],
      },
      {
        id: 'ch-4',
        number: 4,
        title: 'Säuren, Basen & pH-Wert',
        subtitle: 'Indikatoren, Neutralisation und Alltagschemie',
        estimatedMinutes: 25,
        explanation: [
          'Saure Lösungen (pH < 7, z. B. Zitronensaft, Essig, Magensäure) enthalten viele H⁺-Ionen (bzw. H₃O⁺). Basische/alkalische Lösungen (pH > 7, z. B. Seifenlauge, Natronlauge) enthalten OH⁻-Ionen. Reines Wasser ist neutral (pH = 7).',
          'Indikatoren wie Universalindikator oder Rotkohlsaft zeigen den pH-Wert durch Farbwechsel an. Mischt man Säure und Lauge im richtigen Verhältnis, entsteht eine Neutralisation.',
        ],
        keyRule: {
          heading: 'Neutralisation',
          text: 'Säure und Lauge heben sich gegenseitig auf – dabei entstehen immer Wasser und ein Salz.',
          formula: 'Säure + Lauge → Salz + Wasser',
        },
        tip: 'pH-Skala: 0–6 sauer · 7 neutral · 8–14 alkalisch (basisch).',
        examples: [
          {
            title: 'Salzsäure + Natronlauge',
            task: 'Welches Salz entsteht?',
            steps: ['HCl + NaOH → NaCl + H₂O.'],
            result: 'Kochsalz (Natriumchlorid) und Wasser.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Ordne ein: pH 3, pH 7 und pH 11 (sauer/neutral/basisch).', solution: 'pH 3 = sauer · pH 7 = neutral · pH 11 = basisch.' },
          { label: '2.', level: 'Mittel', prompt: 'Welcher pH-Wert liegt ungefähr bei Zitronensaft und welcher bei Seifenwasser?', solution: 'Zitronensaft ca. pH 2–3 (sauer), Seifenwasser ca. pH 9–10 (basisch).' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum hilft eine leicht basische Tablette bei Sodbrennen?', solution: 'Sie neutralisiert überschüssige Magensäure (Salzsäure) im Magen.' },
        ],
      },
      {
        id: 'ch-5',
        number: 5,
        title: 'Salze & Ionenbindung',
        subtitle: 'Wie aus Metall und Nichtmetall stabile Kristalle entstehen',
        estimatedMinutes: 20,
        explanation: [
          'Metallatome geben Außenelektronen ab und werden zu positiv geladenen Kationen (z. B. Na⁺). Nichtmetallatome nehmen Elektronen auf und werden zu negativ geladenen Anionen (z. B. Cl⁻).',
          'Die starke elektrische Anziehung zwischen Kationen und Anionen bildet das Ionengitter der Salze. Deshalb sind Salze hart, spröde und haben sehr hohe Schmelzpunkte.',
        ],
        keyRule: {
          heading: 'Leitfähigkeit von Salzen',
          text: 'Feste Salze leiten keinen Strom (Ionen sitzen fest). In Lösung oder als Schmelze sind die Ionen frei beweglich und leiten elektrischen Strom!',
        },
        tip: 'Salzkristalle zersplittern beim Schlag, weil sich gleich geladene Ionen plötzlich gegenüberstehen und abstoßen.',
        examples: [
          {
            title: 'Natriumchlorid (NaCl)',
            task: 'Wie erreichen Na und Cl die Edelgaskonfiguration?',
            steps: ['Na (1 Außenelektron) gibt 1 Elektron ab → Na⁺.', 'Cl (7 Außenelektronen) nimmt 1 Elektron auf → Cl⁻.'],
            result: 'Beide sind stabil und bilden das Kochsalz-Gitter.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Wie heißen positiv bzw. negativ geladene Ionen?', solution: 'Positiv: Kation · Negativ: Anion.' },
          { label: '2.', level: 'Mittel', prompt: 'Warum leitet Salzwasser Strom, reines destilliertes Wasser aber kaum?', solution: 'Salzwasser enthält frei bewegliche Ionen (Na⁺ und Cl⁻), die Ladungen transportieren.' },
          { label: '3.', level: 'Knobeln', prompt: 'Magnesium (II. HG) reagiert mit Chlor (VII. HG). Wie lautet die Salzformel?', solution: 'Mg²⁺ braucht zwei Cl⁻ → MgCl₂.' },
        ],
      },
      {
        id: 'ch-6',
        number: 6,
        title: 'Luft, Wasser & Treibhauseffekt',
        subtitle: 'Zusammensetzung unserer Atmosphäre und Schutz des Klimas',
        estimatedMinutes: 20,
        explanation: [
          'Trockene Luft besteht zu etwa 78 % aus Stickstoff (N₂), 21 % aus Sauerstoff (O₂), knapp 1 % aus Edelgasen (v. a. Argon) und ca. 0,04 % aus Kohlenstoffdioxid (CO₂).',
          'Der natürliche Treibhauseffekt hält die Erde bewohnbar (ca. +15 °C statt −18 °C). Durch das Verbrennen fossiler Rohstoffe (Kohle, Öl, Erdgas) steigt der CO₂-Anteil und verstärkt die Erwärmung.',
        ],
        keyRule: {
          heading: 'Luftzusammensetzung',
          text: '78 % Stickstoff · 21 % Sauerstoff · ca. 1 % Edelgase & CO₂.',
        },
        tip: 'Nachweis für CO₂: Kalkwasser trübt sich weiß. Nachweis für O₂: Glimmspanprobe (glühender Span flammt auf).',
        examples: [
          {
            title: 'Glimmspan- & Knallgasprobe',
            task: 'Wie unterscheidest du Sauerstoff und Wasserstoff?',
            steps: ['O₂: glimmender Holzspan leuchtet hell auf.', 'H₂: brennender Span erzeugt ein Pfeifen/Ploppen.'],
            result: 'Beide Gase lassen sich sicher in Sekunden unterscheiden.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne die zwei häufigsten Gase in unserer Luft mit Prozentanteil.', solution: 'Stickstoff (ca. 78 %) und Sauerstoff (ca. 21 %).' },
          { label: '2.', level: 'Mittel', prompt: 'Wie weist man Kohlenstoffdioxid (CO₂) im Labor nach?', solution: 'Mit der Kalkwasserprobe: CO₂ trübt klares Kalkwasser milchig-weiß.' },
          { label: '3.', level: 'Knobeln', prompt: 'Erkläre den Unterschied zwischen natürlichem und menschengemachtem Treibhauseffekt.', solution: 'Der natürliche Effekt ermöglicht Leben auf der Erde; durch zusätzliche Abgase verstärkt der Mensch die Wärmerückhaltung und beschleunigt die Erderwärmung.' },
        ],
      },
    ],
  },
  {
    id: 'ges-book-610',
    subject: 'Geschichte',
    title: 'Geschichte-Lernbuch · Klasse 6–10',
    subtitle: 'Von der Antike über Mittelalter und Revolutionen bis heute',
    gradeRange: 'Klasse 6–10',
    accentHex: '#b45309',
    coverDescription:
      'Das kompakte Lesebuch für den Geschichtsunterricht: Zentrale Epochen, Daten, Ursachen und Folgen übersichtlich zusammengefasst – inklusive Quellen-Check und Aufgaben fürs Heft.',
    editionNote: 'Schulausgabe · Reines Lernbuch (nicht zum Reinschreiben)',
    chapters: [
      {
        id: 'ge-1',
        number: 1,
        title: 'Antikes Griechenland & Römisches Reich',
        subtitle: 'Demokratie in Athen, Polis und das Imperium Romanum',
        estimatedMinutes: 25,
        explanation: [
          'Im antiken Athen entstand im 5. Jahrhundert v. Chr. eine frühe Form der Demokratie: Männliche Bürger stimmten in der Volksversammlung direkt über Gesetze ab (Frauen, Sklaven und Fremde waren ausgeschlossen).',
          'Das Römische Reich entwickelte sich von einer kleinen Stadt zur Weltmacht rund ums Mittelmeer. Römische Straßen, Aquädukte, Recht und die lateinische Sprache prägen Europa bis heute.',
        ],
        keyRule: {
          heading: 'Direkte Demokratie in Athen vs. heute',
          text: 'Athen: direkte Abstimmung aller freien männlichen Bürger. Heute: repräsentative Demokratie – alle volljährigen Bürgerinnen und Bürger wählen Abgeordnete.',
        },
        tip: 'Zeitachse beachten: „v. Chr.“ zählt rückwärts auf das Jahr 0 zu – 450 v. Chr. war also früher als 300 v. Chr.!',
        examples: [
          {
            title: 'Bedeutung des Römischen Reiches',
            task: 'Nenne drei Errungenschaften, die wir heute noch nutzen.',
            steps: ['Römisches Recht & Gesetzbücher.', 'Lateinische Lehnwörter & Alphabet.', 'Straßenbau, Brücken, Beton & Wasserleitungen.'],
            result: 'Antike Kultur bildet ein Fundament des heutigen Europas.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Wer durfte in der athenischen Demokratie nicht abstimmen?', solution: 'Frauen, Sklaven und auswärtige Bewohner (Metöken).' },
          { label: '2.', level: 'Mittel', prompt: 'Was geschah früher: 44 v. Chr. oder 79 n. Chr.?', solution: '44 v. Chr. (Ermordung Caesars) liegt 123 Jahre vor 79 n. Chr.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum bauten die Römer ein riesiges Straßennetz durch ihr Reich?', solution: 'Für schnelle Truppenbewegungen, Handel, Nachrichtenverkehr und bessere Kontrolle der Provinzen.' },
        ],
      },
      {
        id: 'ge-2',
        number: 2,
        title: 'Mittelalter: Lehnswesen & Städte',
        subtitle: 'Burgen, Klöster, Zünfte und die Ständegesellschaft',
        estimatedMinutes: 25,
        explanation: [
          'Das europäische Mittelalter (ca. 500–1500) war stark von der Kirche und dem Lehnswesen geprägt. Die Gesellschaft war in drei Stände gegliedert: Geistliche, Adel (Ritter/Fürsten) und Bauern (über 80 % der Bevölkerung).',
          'Ab dem 11. Jahrhundert wuchsen Städte und Handel stark. Handwerker schlossen sich in Zünften zusammen. Es galt das Motto: „Stadtluft macht frei“ (nach Jahr und Tag).',
        ],
        keyRule: {
          heading: 'Die 3 Stände',
          text: '1. Stand: Klerus (betet) · 2. Stand: Adel (schützt) · 3. Stand: Bauern & Bürger (arbeiten). Aufstieg war kaum möglich.',
        },
        tip: 'Klöster waren im Mittelalter nicht nur religiöse Orte, sondern auch Zentren für Bücher, Bildung und Heilkunde.',
        examples: [
          {
            title: 'So funktionierte das Lehnswesen',
            task: 'Tausch zwischen König und Vasall.',
            steps: ['König verleiht Land (Lehen) und Schutz.', 'Vasall leistet Treueeid und Kriegsdienst.'],
            result: 'Ein auf persönlicher Treue beruhendes Herrschaftssystem.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne die drei Stände im Mittelalter.', solution: 'Geistlichkeit (Klerus), Adel und Bauern (später auch Stadtbürger).' },
          { label: '2.', level: 'Mittel', prompt: 'Was bedeutete der Spruch „Stadtluft macht frei“?', solution: 'Floh ein unfreier Bauer in eine Stadt und blieb dort unentdeckt ein Jahr und einen Tag, galt er als frei.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum veränderten Gutenbergs Buchdruck (um 1450) Europa so stark?', solution: 'Wissen und Schriften ließen sich erstmals schnell, günstig und in großer Zahl verbreiten – das förderte Bildung und Reformation.' },
        ],
      },
      {
        id: 'ge-3',
        number: 3,
        title: 'Französische Revolution (1789)',
        subtitle: 'Freiheit, Gleichheit, Brüderlichkeit und Menschenrechte',
        estimatedMinutes: 25,
        explanation: [
          'Im Frankreich König Ludwigs XVI. (Absolutismus) trug der 3. Stand die gesamte Steuerlast, während Adel und Klerus kaum Steuern zahlten. Missernten, Hunger und Staatsbankrott führten 1789 zur Revolution.',
          'Nach dem Sturm auf die Bastille (14. Juli 1789) wurden die Menschen- und Bürgerrechte verkündet. Später eskalierte die Revolution unter Robespierre in der Schreckensherrschaft, bis Napoleon Bonaparte die Macht übernahm.',
        ],
        keyRule: {
          heading: 'Wichtiges Datum',
          text: '14. Juli 1789: Sturm auf die Bastille (heute französischer Nationalfeiertag). Motto: Freiheit, Gleichheit, Brüderlichkeit.',
        },
        tip: 'Merke die 3 Säulen der Aufklärung: Gewaltenteilung (Montesquieu), Menschenrechte und Volkssouveränität.',
        examples: [
          {
            title: 'Ursachen der Revolution bündeln',
            task: 'Warum eskalierte die Lage 1789?',
            steps: ['Ungerechte Steuern (nur 3. Stand).', 'Finanzkrise des Staates durch Kriege & Prunk.', 'Brotpreise explodierten nach Missernten.'],
            result: 'Wirtschaftliche Not + neue Ideen der Aufklärung lösten den Umsturz aus.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Wie lautete das Motto der Französischen Revolution?', solution: 'Freiheit, Gleichheit, Brüderlichkeit.' },
          { label: '2.', level: 'Mittel', prompt: 'Welches Ereignis fand am 14. Juli 1789 statt?', solution: 'Der Sturm auf die Bastille in Paris.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum gilt die Erklärung der Menschen- und Bürgerrechte von 1789 bis heute als Meilenstein?', solution: 'Sie legte erstmals fest, dass alle Menschen frei und gleich an Rechten geboren sind und die Macht vom Volk ausgeht.' },
        ],
      },
      {
        id: 'ge-4',
        number: 4,
        title: 'Industrialisierung & Soziale Frage',
        subtitle: 'Dampfmaschine, Fabrikarbeit und der Aufstieg der Arbeiterbewegung',
        estimatedMinutes: 25,
        explanation: [
          'Mit der Erfindung der Dampfmaschine, mechanischer Webstühle und der Eisenbahn veränderte sich ab dem späten 18. Jahrhundert das Arbeiten grundlegend: Handwerk wurde durch Fabriken verdrängt.',
          'Viele Menschen zogen vom Land in die Städte (Urbanisierung). Die Folge war die „Soziale Frage“: 14-Stunden-Tage, geringe Löhne, Kinderarbeit und elende Wohnungen – bis Gewerkschaften und Sozialgesetze erste Verbesserungen erreichten.',
        ],
        keyRule: {
          heading: 'Kernbegriff: Soziale Frage',
          text: 'Die Frage, wie man das Massenelend der Fabrikarbeiterinnen und -arbeiter beseitigen und menschenwürdige Arbeitsbedingungen schaffen kann.',
        },
        tip: 'Die Eisenbahn war der größte Motor der Industrialisierung in Deutschland: Sie vernetzte Städte, Kohle- und Stahlindustrie.',
        examples: [
          {
            title: 'Lösungsansätze der Sozialen Frage',
            task: 'Wer reagierte auf die Not?',
            steps: ['Arbeiter: gründeten Gewerkschaften & Parteien.', 'Staat (Bismarck): führte Kranken-, Unfall- und Rentenversicherung ein.', 'Kirche/Unternehmer: bauten teilweise Werkswohnungen & Schulen.'],
            result: 'Grundlagen unseres heutigen Sozialstaats entstanden.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne drei technische Neuerungen der Industrialisierung.', solution: 'z. B. Dampfmaschine, Eisenbahn, mechanischer Webstuhl, Stahlverfahren, Telegraf.' },
          { label: '2.', level: 'Mittel', prompt: 'Welche Probleme umfasste die „Soziale Frage“?', solution: 'Lange Arbeitszeiten, niedrige Löhne, Kinderarbeit, fehlende Unfall-/Krankenversicherung, überfüllte Mietskasernen.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum führte Bismarck in den 1880ern Sozialversicherungen ein?', solution: 'Er wollte die Not mildern und zugleich Arbeiterinnen und Arbeiter von sozialistischen Parteien fernhalten („Zuckerbrot und Peitsche“).' },
        ],
      },
      {
        id: 'ge-5',
        number: 5,
        title: 'Weimarer Republik & NS-Zeit',
        subtitle: 'Erste deutsche Demokratie, Diktatur und Zweiter Weltkrieg',
        estimatedMinutes: 30,
        explanation: [
          '1918/19 entstand mit der Weimarer Republik die erste Demokratie Deutschlands. Nach Krisenjahren (1919–1923) und kurzer Stabilisierung traf die Weltwirtschaftskrise ab 1929 das Land hart – Millionen wurden arbeitslos.',
          'Am 30. Januar 1933 wurde Adolf Hitler Reichskanzler. Die Nationalsozialisten zerstörten die Demokratie in wenigen Monaten, verfolgten Minderheiten und politische Gegner, ermordeten im Holocaust sechs Millionen europäische Jüdinnen und Juden und entfesselten 1939 den Zweiten Weltkrieg.',
        ],
        keyRule: {
          heading: 'Zentrale Eckdaten',
          text: '1918/19: Weimarer Republik · 30. Jan. 1933: Machtübertragung an Hitler · 1. Sept. 1939: Beginn Zweiter Weltkrieg · 8. Mai 1945: Kriegsende in Europa.',
        },
        tip: 'Demokratie ist nie selbstverständlich – das Grundgesetz von 1949 schützt Menschenwürde und Rechtsstaat bewusst vor einer Wiederholung.',
        examples: [
          {
            title: 'Wie wurde 1933 die Demokratie abgeschafft?',
            task: 'Nenne drei zentrale Schritte.',
            steps: ['Reichstagsbrandverordnung (Grundrechte ausgesetzt).', 'Ermächtigungsgesetz (Gesetze ohne Parlament).', 'Gleichschaltung (Verbot anderer Parteien & freie Presse).'],
            result: 'Aus der Republik wurde eine Diktatur.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Wann wurde Adolf Hitler zum Reichskanzler ernannt?', solution: 'Am 30. Januar 1933.' },
          { label: '2.', level: 'Mittel', prompt: 'Welche Rolle spielte die Weltwirtschaftskrise von 1929 für das Scheitern der Weimarer Republik?', solution: 'Massenarbeitslosigkeit und Existenzangst schwächten das Vertrauen in die demokratischen Parteien und stärkten extremistische Parteien.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum nennt man den 8. Mai 1945 heute Tag der Befreiung?', solution: 'Mit der Kapitulation endeten die NS-Diktatur, die systematische Verfolgung und der Zweite Weltkrieg in Europa.' },
        ],
      },
      {
        id: 'ge-6',
        number: 6,
        title: 'Kalter Krieg & Deutsche Einheit',
        subtitle: 'Teilung Deutschlands, Mauerfall 1989 und Wiedervereinigung',
        estimatedMinutes: 25,
        explanation: [
          'Nach 1945 teilten die Alliierten Deutschland in vier Besatzungszonen. 1949 entstanden zwei Staaten: die demokratische Bundesrepublik Deutschland (BRD, West) und die sozialistische DDR (Ost).',
          'Der Kalte Krieg zwischen USA und Sowjetunion zeigte sich besonders in Berlin (1961 Mauerbau). Nach friedlichen Protesten in der DDR fiel am 9. November 1989 die Berliner Mauer; am 3. Oktober 1990 erfolgte die Wiedervereinigung.',
        ],
        keyRule: {
          heading: 'Drei zentrale Nachkriegsdaten',
          text: '1949: Gründung BRD & DDR · 13. August 1961: Bau der Berliner Mauer · 9. November 1989: Mauerfall · 3. Oktober 1990: Tag der Deutschen Einheit.',
        },
        tip: 'Die Friedliche Revolution in der DDR hieß „friedlich“, weil die Bürgerinnen und Bürger mit Kerzen und Montagsdemonstrationen ohne Gewalt protestierten.',
        examples: [
          {
            title: 'Was war der „Kalte Krieg“?',
            task: 'Warum „kalt“?',
            steps: ['Kein direkter militärischer Krieg zwischen USA und Sowjetunion.', 'Stattdessen Wettrüsten, Propaganda, Spionage und Stellvertreterkriege.'],
            result: 'Systemkonflikt zwischen Demokratie/Marktwirtschaft und Diktatur/Planwirtschaft.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Wann fiel die Berliner Mauer und wann war die Wiedervereinigung?', solution: 'Mauerfall: 9. November 1989 · Wiedervereinigung: 3. Oktober 1990.' },
          { label: '2.', level: 'Mittel', prompt: 'Warum baute die DDR-Führung am 13. August 1961 die Berliner Mauer?', solution: 'Um die Massenflucht von Bürgerinnen und Bürgern (oft jungen Fachkräften) in den Westen zu stoppen.' },
          { label: '3.', level: 'Knobeln', prompt: 'Erkläre kurz, wie sich BRD und DDR im politischen System unterschieden.', solution: 'BRD: Mehrparteiensystem, freie Wahlen, soziale Marktwirtschaft. DDR: Einparteienherrschaft der SED, Planwirtschaft, Überwachung durch die Stasi.' },
        ],
      },
    ],
  },
  {
    id: 'geo-book-59',
    subject: 'Geografie',
    title: 'Geografie-Lernbuch · Klasse 5–9',
    subtitle: 'Karten, Klima, Erde im Wandel, Städte & Nachhaltigkeit',
    gradeRange: 'Klasse 5–9',
    accentHex: '#059669',
    coverDescription:
      'Das kompakte Orientierungs- und Sachbuch für den Geografieunterricht: Von Maßstab und Klimadiagrammen bis zu Plattentektonik, Megacities und Klimawandel – mit Übungen fürs Heft.',
    editionNote: 'Schulausgabe · Reines Lernbuch (nicht zum Reinschreiben)',
    chapters: [
      {
        id: 'geo-1',
        number: 1,
        title: 'Karten, Maßstab & Koordinaten',
        subtitle: 'Sich auf der Erde sicher orientieren',
        estimatedMinutes: 20,
        explanation: [
          'Karten zeigen unsere Erde verkleinert von oben. Der Maßstab gibt das Verhältnis an: 1 : 50 000 bedeutet, 1 cm auf der Karte entspricht 50 000 cm (= 500 m) in Wirklichkeit.',
          'Mithilfe des Gradnetzes aus Breitenkreisen (Nord/Süd, ab Äquator 0°) und Längengraden (Ost/West, ab Nullmeridian 0°) lässt sich jeder Ort eindeutig bestimmen.',
        ],
        keyRule: {
          heading: 'Maßstab umrechnen',
          text: 'Bei „cm in km“ streichst du einfach 5 Nullen weg (da 1 km = 100 000 cm).',
          formula: '1 : 100 000   →   1 cm = 1 km',
        },
        tip: 'Merksatz: „Erst die Breite, dann die Länge“ (z. B. Berlin: ca. 52° N / 13° O).',
        examples: [
          {
            title: 'Entfernung auf einer Wanderkarte',
            task: 'Maßstab 1 : 25 000, Strecke auf Karte: 4 cm.',
            steps: ['1 cm = 25 000 cm = 250 m.', '4 cm × 250 m = 1000 m.'],
            result: 'Die echte Wegstrecke beträgt 1 km.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Wie viele Meter in Wirklichkeit sind 1 cm bei einem Maßstab von 1 : 50 000?', solution: '50 000 cm = 500 m.' },
          { label: '2.', level: 'Mittel', prompt: 'Auf einer Karte (1 : 100 000) liegen zwei Orte 6,5 cm auseinander. Wie weit ist es wirklich?', solution: '6,5 km.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum sind alle Breitenkreise verschieden lang, alle Längengrade aber gleich lang?', solution: 'Breitenkreise sind Kreise parallel zum Äquator (werden zu den Polen kleiner); Längengrade verlaufen alle von Pol zu Pol.' },
        ],
      },
      {
        id: 'geo-2',
        number: 2,
        title: 'Wetter, Klima & Klimazonen',
        subtitle: 'Klimadiagramme lesen und die großen Zonen der Erde kennen',
        estimatedMinutes: 25,
        explanation: [
          'Wetter ist der kurzfristige Zustand der Atmosphäre (Stunden bis Tage). Klima ist das durchschnittliche Wetter über mindestens 30 Jahre.',
          'Die Erde gliedert sich in grobe Klimazonen: Tropen (heiß, oft feucht), Subtropen (trockene Sommer/Wüsten), gemäßigte Zone (4 Jahreszeiten) und Polarzone (dauerhaft kalt).',
        ],
        keyRule: {
          heading: 'Klimadiagramm lesen',
          text: 'Rote Kurve = Temperatur (°C) · Blaue Säulen = Niederschlag (mm). Liegt die blaue Säule über der roten Kurve, ist der Monat humid (feucht); liegt sie darunter, ist er arid (trocken).',
        },
        tip: 'Liegt das Temperaturminimum im Juli statt im Januar, befindet sich der Ort auf der Südhalbkugel!',
        examples: [
          {
            title: 'Humid vs. arid schnell prüfen',
            task: 'Ein Monat hat 25 °C und 12 mm Niederschlag.',
            steps: ['Niederschlag liegt deutlich unter dem Temperaturwert (Maßstab 10 °C = 20 mm).'],
            result: 'Der Monat ist arid (trocken).',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'In welcher Klimazone liegt Deutschland?', solution: 'In der gemäßigten Zone (mit vier ausgeprägten Jahreszeiten).' },
          { label: '2.', level: 'Mittel', prompt: 'Erkläre den Unterschied zwischen Wetter und Klima in einem Satz.', solution: 'Wetter ist kurzfristig (jetzt/heute), Klima ist der Durchschnittswert über mindestens 30 Jahre.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum ist es in den Tropen das ganze Jahr über fast gleich warm?', solution: 'Weil die Sonnenstrahlen dort ganzjährig sehr steil auf die Erdoberfläche treffen und die Tageslänge kaum schwankt.' },
        ],
      },
      {
        id: 'geo-3',
        number: 3,
        title: 'Plattentektonik, Erdbeben & Vulkane',
        subtitle: 'Warum unsere Erdkruste ständig in Bewegung ist',
        estimatedMinutes: 25,
        explanation: [
          'Die äußere Hülle der Erde besteht aus großen Erdplatten, die langsam auf dem zähflüssigen Erdmantel driften (ca. 2–10 cm pro Jahr).',
          'Wo Platten auseinanderdriften, entsteht neuer Ozeanboden. Wo sie zusammenstoßen, falten sich Hochgebirge auf (z. B. Himalaya) oder eine Platte taucht ab – dort häufen sich Erdbeben und Vulkanausbrüche.',
        ],
        keyRule: {
          heading: 'Drei Plattenbewegungen',
          text: 'Divergierend (auseinander) · Konvergierend (aufeinander) · Transformierend (aneinander vorbei, z. B. San-Andreas-Verwerfung).',
        },
        tip: 'Die Kontinente passen wie Puzzleteile zusammen – ein berühmter Hinweis von Alfred Wegener (Pangäa).',
        examples: [
          {
            title: 'Wie entstand der Himalaya?',
            task: 'Ordne die Plattenbewegung zu.',
            steps: ['Indische Platte bewegt sich nach Norden gegen die Eurasische Platte.', 'Beide sind leicht und falten sich nach oben auf.'],
            result: 'Das höchste Gebirge der Erde entstand (und wächst weiter).',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne die vier großen Schichten der Erde von außen nach innen.', solution: 'Erdkruste, Erdmantel, äußerer Erdkern, innerer Erdkern.' },
          { label: '2.', level: 'Mittel', prompt: 'Wie heißen die drei Arten von Plattengrenzen?', solution: 'Auseinanderdriftend (divergierend), zusammenstoßend (konvergierend) und aneinander vorbeigleitend (transformierend).' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum gibt es in Japan viel häufiger schwere Erdbeben als in Deutschland?', solution: 'Japan liegt direkt an einer aktiven Plattengrenze (Pazifischer Feuerring), Deutschland mitten auf einer stabilen Platte.' },
        ],
      },
      {
        id: 'geo-4',
        number: 4,
        title: 'Flüsse, Küsten & Wasserkreislauf',
        subtitle: 'Wie Wasser Landschaften formt',
        estimatedMinutes: 20,
        explanation: [
          'Der Wasserkreislauf wird von der Sonne angetrieben: Verdunstung → Wolkenbildung (Kondensation) → Niederschlag → Abfluss in Flüssen und Grundwasser zurück ins Meer.',
          'Am Oberlauf tragen Flüsse Gestein ab (Erosion), im Unterlauf lagern sie Sand und Schlamm wieder ab (Sedimentation). So entstehen Täler, Mäander (Flussschlingen) und Deltas.',
        ],
        keyRule: {
          heading: 'Erosion und Sedimentation',
          text: 'Schnelles Wasser trägt Material ab (Oberlauf/Prallhang). Langsames Wasser lagert Material ab (Unterlauf/Gleithang).',
        },
        tip: 'In einer Flusskurve fließt das Wasser außen schneller (Prallhang) und innen langsamer (Gleithang).',
        examples: [
          {
            title: 'Hochwasser verstehen',
            task: 'Warum steigen Flusspegel heute schneller?',
            steps: ['Versiegelte Flächen (Asphalt/Beton) lassen Regen nicht versickern.', 'Begradigte Flüsse haben weniger natürliche Überschwemmungsflächen.'],
            result: 'Das Wasser schießt gleichzeitig in den Flusslauf.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne die vier Hauptschritte des Wasserkreislaufs.', solution: 'Verdunstung, Kondensation (Wolken), Niederschlag, Abfluss/Versickerung.' },
          { label: '2.', level: 'Mittel', prompt: 'Wo fließt ein Fluss schneller: am steilen Oberlauf oder am flachen Unterlauf?', solution: 'Am Oberlauf (größeres Gefälle → stärkere Erosion).' },
          { label: '3.', level: 'Knobeln', prompt: 'Nenne zwei Maßnahmen, die Städte gegen Starkregen-Hochwasser schützen können.', solution: 'z. B. Auen/Überschwemmungsflächen zurückgeben, Flächen entsiegeln, Rückhaltebecken und Gründächer bauen.' },
        ],
      },
      {
        id: 'geo-5',
        number: 5,
        title: 'Bevölkerung & Megacities',
        subtitle: 'Push- und Pull-Faktoren der weltweiten Verstädterung',
        estimatedMinutes: 20,
        explanation: [
          'Mehr als die Hälfte der Weltbevölkerung lebt heute in Städten – Tendenz steigend. Als Megacity gilt eine Stadt mit über 10 Millionen Einwohnern (z. B. Tokio, Mumbai, Lagos, São Paulo).',
          'Menschen ziehen wegen Push-Faktoren vom Land weg (Armut, fehlende Jobs, Dürre) und wegen Pull-Faktoren in die Stadt (Arbeitsplätze, Schulen, Krankenhäuser, Infrastruktur).',
        ],
        keyRule: {
          heading: 'Push vs. Pull',
          text: 'Push-Faktoren „drücken“ Menschen aus der alten Heimat weg. Pull-Faktoren „ziehen“ sie an den neuen Ort.',
        },
        tip: 'Schnelles Wachstum überfordert oft Infrastruktur: Staus, Wohnungsmangel, Slums und Luftverschmutzung sind typische Folgen.',
        examples: [
          {
            title: 'Beispiel aus einem Entwicklungsland',
            task: 'Ordne „keine weiterführende Schule“ und „bessere Jobchancen“ zu.',
            steps: ['Keine Schule → Push-Faktor auf dem Land.', 'Bessere Jobs → Pull-Faktor der Großstadt.'],
            result: 'Beide Faktoren wirken gemeinsam und verstärken die Landflucht.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Ab welcher Einwohnerzahl spricht man von einer Megacity?', solution: 'Ab 10 Millionen Einwohnerinnen und Einwohnern.' },
          { label: '2.', level: 'Mittel', prompt: 'Nenne je zwei Push- und zwei Pull-Faktoren.', solution: 'Push: Armut, Arbeitslosigkeit, Naturkatastrophen. Pull: Jobs, Bildung, medizinische Versorgung, Freizeit.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum stehen viele Megacities gleichzeitig vor großen Umweltproblemen?', solution: 'Hoher Energie- und Wasserverbrauch, starker Verkehr, Müllaufkommen und enge Bebauung belasten Luft, Boden und Gewässer.' },
        ],
      },
      {
        id: 'geo-6',
        number: 6,
        title: 'Nachhaltigkeit & Klimawandel',
        subtitle: 'Die 3 Säulen nachhaltigen Handelns verstehen',
        estimatedMinutes: 20,
        explanation: [
          'Nachhaltigkeit bedeutet, heute so zu leben und zu wirtschaften, dass künftige Generationen dieselben Lebensgrundlagen haben. Dazu gehören drei gleichwertige Säulen: Ökologie (Umwelt), Ökonomie (Wirtschaft) und Soziales (gerechte Gesellschaft).',
          'Der globale Klimawandel zeigt sich u. a. in steigenden Durchschnittstemperaturen, abschmelzenden Gletschern, häufigeren Hitzewellen und dem Anstieg des Meeresspiegels.',
        ],
        keyRule: {
          heading: 'Das Nachhaltigkeits-Dreieck',
          text: 'Ökologie (Natur schützen) · Ökonomie (wirtschaftlich tragfähig) · Soziales (fair für Menschen). Nur im Zusammenspiel gelingt echte Nachhaltigkeit.',
        },
        tip: 'Jeder Bereich zählt: Energie sparen, Fahrrad/ÖPNV nutzen, Dinge reparieren statt sofort neu kaufen.',
        examples: [
          {
            title: 'Regionales Obst vs. Flugobst',
            task: 'Vergleiche kurz unter Nachhaltigkeits-Aspekten.',
            steps: ['Regional/saisonal: kurze Transportwege, wenig CO₂, stärkt lokale Betriebe.', 'Flugobst: sehr hoher CO₂-Ausstoß durch Transport.'],
            result: 'Regional und saisonal schneidet im Alltag meist deutlich besser ab.',
          },
        ],
        exercises: [
          { label: '1.', level: 'Leicht', prompt: 'Nenne die drei Säulen der Nachhaltigkeit.', solution: 'Ökologie (Umwelt), Ökonomie (Wirtschaft) und Soziales (Gesellschaft).' },
          { label: '2.', level: 'Mittel', prompt: 'Nenne drei sichtbare Folgen des globalen Klimawandels.', solution: 'z. B. Gletscherschmelze, häufigere Extremwetter/Hitzewellen, steigender Meeresspiegel, längere Trockenperioden.' },
          { label: '3.', level: 'Knobeln', prompt: 'Warum kann ein Konflikt zwischen Ökonomie und Ökologie entstehen? Nenne ein Beispiel.', solution: 'z. B. Ein Unternehmen will günstig produzieren oder einen Wald roden, um Arbeitsplätze/Gewinn zu sichern – das schadet aber Klima und Artenvielfalt.' },
        ],
      },
    ],
  },
];
