import { LearningBook } from './mathBooks';

export const LANGUAGE_BOOKS: LearningBook[] = [
  {
    id: 'de-book-58',
    subject: 'Deutsch',
    title: 'Deutsch-Lernbuch · Klasse 5–8',
    subtitle: 'Wortarten, Satzglieder, Rechtschreibung, Zeichensetzung & Aufsatz',
    gradeRange: 'Klasse 5–8',
    accentHex: '#dc2626',
    coverDescription:
      'Alle wichtigen Grundlagen für den Deutschunterricht klar und verständlich erklärt — mit Merkhilfen, anschaulichen Beispielen und Übungsaufgaben samt Lösungen.',
    editionNote: 'Schulausgabe · Mit Beispielen, Aufgaben & Lösungen',
    chapters: [
      {
        id: 'de-1',
        number: 1,
        title: 'Die wichtigsten Wortarten sicher erkennen',
        subtitle: 'Nomen, Verben, Adjektive, Artikel, Pronomen & Präpositionen',
        estimatedMinutes: 25,
        explanation: [
          'Jedes Wort in einem Satz gehört zu einer bestimmten Wortart. Wer die Wortarten kennt, versteht Grammatik schneller und macht viel weniger Groß- und Kleinschreibfehler.',
          'Nomen (Namenwörter) benennen Menschen, Tiere, Dinge, Orte und Gefühle — sie werden immer großgeschrieben und haben einen Artikel (der, die, das). Verben beschreiben Tätigkeiten oder Zustände und lassen sich konjugieren (ich gehe, du gehst).',
          'Adjektive (Wiewörter) beschreiben, wie etwas ist, und lassen sich meist steigern (schnell, schneller, am schnellsten). Pronomen stehen für ein Nomen (er, sie, es), Präpositionen zeigen Ort oder Zeit (auf, unter, vor, nach).',
        ],
        keyRule: {
          heading: 'Merksatz: Die 3 schnellen Proben',
          text: 'Nomen: Artikelprobe (der/die/das). Verb: Personalprobe (ich/du/er). Adjektiv: Steigerungsprobe (groß – größer – am größten).',
          formula: 'Nomen = GROß   ·   Verb = klein   ·   Adjektiv = klein',
        },
        tip: 'Achtung bei versteckten Nomen (Nominalisierung): Nach „das“, „beim“, „zum“ oder „viel“ wird ein Verb oder Adjektiv großgeschrieben (z. B. beim Lesen, etwas Gutes).',
        examples: [
          {
            title: 'Einen Satz nach Wortarten bestimmen',
            task: 'Bestimme die Wortarten in: „Der mutige Hund rennt über die Wiese.“',
            steps: [
              'Der / die = Artikel (Begleiter)',
              'mutige = Adjektiv (mutig, mutiger, am mutigsten)',
              'Hund / Wiese = Nomen (der Hund, die Wiese → groß!)',
              'rennt = Verb (ich renne, du rennst) · über = Präposition',
            ],
            result: 'Artikel · Adjektiv · Nomen · Verb · Präposition · Artikel · Nomen',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Bestimme die Wortart: lachen · Freiheit · freundlich · unter · er.',
            solution: 'Verb · Nomen · Adjektiv · Präposition · Pronomen',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Steigere die Adjektive: hoch · gut · viel · laut.',
            solution: 'hoch – höher – am höchsten · gut – besser – am besten · viel – mehr – am meisten · laut – lauter – am lautesten',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Entscheide groß oder klein: „Beim (singen/Singen) haben wir viel (spaß/Spaß) und lernen etwas (neues/Neues).“',
            solution: 'Beim Singen · viel Spaß · etwas Neues',
          },
        ],
      },
      {
        id: 'de-2',
        number: 2,
        title: 'Satzglieder & die 4 Fälle',
        subtitle: 'Subjekt, Prädikat, Objekte & Adverbialbestimmungen erfragen',
        estimatedMinutes: 30,
        explanation: [
          'Ein Satz besteht aus Bausteinen, den sogenannten Satzgliedern. Mit der Umstellprobe findest du heraus, welche Wörter zusammengehören: Alles, was man nur gemeinsam vor das Verb schieben kann, ist ein Satzglied.',
          'Die wichtigsten Satzglieder sind Subjekt (Wer oder was?), Prädikat (Was geschieht?), Dativobjekt (Wem?) und Akkusativobjekt (Wen oder was?).',
          'Die 4 Fälle (Kasus) heißen: 1. Nominativ (Wer/Was?), 2. Genitiv (Wessen?), 3. Dativ (Wem?), 4. Akkusativ (Wen/Was?).',
        ],
        keyRule: {
          heading: 'Merksatz: Fragewörter der 4 Fälle',
          text: 'Nutze immer ein vollständiges Fragesatz-Muster mit dem Verb aus dem Satz.',
          formula: 'Nom: Wer/Was? · Gen: Wessen? · Dat: Wem? · Akk: Wen/Was?',
        },
        examples: [
          {
            title: 'Satzglieder bestimmen',
            task: 'Bestimme alle Satzglieder in: „Lena schenkt ihrem Bruder ein Buch.“',
            steps: [
              'Wer schenkt? → Lena (Subjekt / Nominativ).',
              'Was tut Lena? → schenkt (Prädikat).',
              'Wem schenkt sie? → ihrem Bruder (Dativobjekt).',
              'Wen oder was schenkt sie? → ein Buch (Akkusativobjekt).',
            ],
            result: 'Subjekt · Prädikat · Dativobjekt · Akkusativobjekt',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Bestimme Subjekt und Prädikat: „Am Morgen scheint die warme Sonne.“',
            solution: 'Subjekt: die warme Sonne · Prädikat: scheint',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Bestimme den Fall des unterstrichenen Ausdrucks: „Das Fahrrad (meines Freundes) steht im Hof.“',
            solution: 'Wessen Fahrrad? → Genitiv (meines Freundes)',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Stelle den Satz auf 2 weitere sinnvolle Arten um: „Morgen fährt Jonas mit dem Bus in die Schule.“',
            solution: 'Jonas fährt morgen mit dem Bus in die Schule. · Mit dem Bus fährt Jonas morgen in die Schule.',
          },
        ],
      },
      {
        id: 'de-3',
        number: 3,
        title: 'Rechtschreibung: s, ss, ß & Dehnung',
        subtitle: 'Kurze und lange Vokale sicher hören und schreiben',
        estimatedMinutes: 25,
        explanation: [
          'Ob du s, ss oder ß schreibst, hörst du am Vokal (a, e, i, o, u) davor! Ist der Vokal kurz und betont (wie bei „Wasser“ oder „Fluss“), folgt ein doppeltes ss.',
          'Ist der Vokal lang (wie bei „Straße“, „groß“) oder steht ein Doppellaut (ei, eu, au wie bei „weiß“, „draußen“), schreibst du ß.',
          'Bei stimmhaftem, weichem s (es summt wie eine Biene, z. B. „Rose“, „Hase“, „Reise“) steht immer nur ein einzelnes s.',
        ],
        keyRule: {
          heading: 'Merksatz: Der Vokal entscheidet!',
          text: 'Kurzer Vokal → ss. Langer Vokal oder Doppellaut (ei/au/eu) → ß. Weiches summendes s → einfaches s.',
          formula: 'Fluss (kurz) · Fuß (lang) · draußen (au) · Rose (summt)',
        },
        examples: [
          {
            title: 'Richtig entscheiden: das oder dass?',
            task: 'Setze ein: „Ich weiß, ___ ___ Buch spannend ist.“',
            steps: [
              'Kann man das Wort durch „dieses / jenes / welches“ ersetzen?',
              'Erste Lücke: „Ich weiß, dieses Buch…“ → nein! Also „dass“.',
              'Zweite Lücke: „dieses Buch“ → ja! Also „das“.',
            ],
            result: 'Ich weiß, dass das Buch spannend ist.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Ergänze s, ss oder ß: Stra_e · Wa_er · Le_en · wei_ · Kla_e.',
            solution: 'Straße · Wasser · lesen · weiß · Klasse',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Setze das oder dass ein: „Es stimmt, ___ ___ Wetter besser wird.“',
            solution: 'Es stimmt, dass das Wetter besser wird.',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Verlängere die Wörter, um d/t oder g/k am Wortende zu hören: Hun_ · Bal_ · Freun_ · Ta_.',
            solution: 'Hund (Hunde) · bald (baldig) · Freund (Freunde) · Tag (Tage)',
          },
        ],
      },
      {
        id: 'de-4',
        number: 4,
        title: 'Zeichensetzung & wörtliche Rede',
        subtitle: 'Kommas bei Aufzählungen und Anführungszeichen richtig setzen',
        estimatedMinutes: 25,
        explanation: [
          'In der wörtlichen Rede geben wir genau das wieder, was jemand sagt. Sie steht immer in Anführungszeichen unten und oben: „…“.',
          'Steht der Begleitsatz vorne, folgt ein Doppelpunkt: Mia fragt: „Kommst du mit?“ Steht der Begleitsatz hinten, folgt ein Komma nach den Anführungszeichen: „Kommst du mit?“, fragt Mia.',
          'Ein Punkt am Ende der wörtlichen Rede fällt weg, wenn der Begleitsatz danach kommt — Fragezeichen (?) und Ausrufezeichen (!) bleiben aber stehen!',
        ],
        keyRule: {
          heading: 'Merksatz: Wörtliche Rede',
          text: 'Begleitsatz vorne → Doppelpunkt (:). Begleitsatz hinten → Komma (,) nach den Anführungszeichen oben.',
          formula: 'Er sagt: „Hallo!“   ·   „Hallo!“, sagt er.',
        },
        examples: [
          {
            title: 'Begleitsatz umstellen',
            task: 'Setze alle Zeichen in: leo ruft wir haben gewonnen',
            steps: [
              'Begleitsatz vorne: Leo ruft: „Wir haben gewonnen!“',
              'Begleitsatz hinten: „Wir haben gewonnen!“, ruft Leo.',
            ],
            result: 'Leo ruft: „Wir haben gewonnen!“',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Setze die Zeichen: Paul fragt wie spät ist es',
            solution: 'Paul fragt: „Wie spät ist es?“',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Setze die Zeichen: das stimmt sagte die Lehrerin lächelnd',
            solution: '„Das stimmt“, sagte die Lehrerin lächelnd.',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Setze alle fehlenden Kommas: „Wir packen Äpfel Bananen Brot und Wasser ein weil wir wandern gehen.“',
            solution: '„Wir packen Äpfel, Bananen, Brot und Wasser ein, weil wir wandern gehen.“',
          },
        ],
      },
      {
        id: 'de-5',
        number: 5,
        title: 'Aufsatz-Ratgeber: Bericht & Vorgangsbeschreibung',
        subtitle: 'Sachlich, logisch und in der richtigen Zeitform schreiben',
        estimatedMinutes: 30,
        explanation: [
          'Ein Bericht informiert sachlich über ein echtes Ereignis (z. B. Unfallbericht, Zeitungsbericht). Er beantwortet die W-Fragen (Wer? Was? Wann? Wo? Wie? Warum?) und wird im Präteritum (Vergangenheit) geschrieben.',
          'Keine eigene Meinung, keine Spannungswörter („plötzlich“, „zum Glück“) und keine wörtliche Rede — nur klare, belegte Fakten!',
          'Eine Vorgangsbeschreibung (z. B. Bastelanleitung, Rezept, Versuch) nutzt das Präsens (Gegenwart), abwechslungsreiche Satzanfänge (Zuerst, Danach, Anschließend, Zum Schluss) und genaue Angaben.',
        ],
        keyRule: {
          heading: 'Merksatz: Zeitform & Ton',
          text: 'Bericht = Präteritum, sachlich, W-Fragen. Beschreibung = Präsens, genaue Schritte, Reihenfolge.',
          formula: 'Aufbau: Überschrift → Einleitung → Hauptteil → Schluss',
        },
        examples: [
          {
            title: 'W-Fragen in der Einleitung',
            task: 'Formuliere eine sachliche Einleitung für einen Fahrrad-Unfall.',
            steps: [
              'Wann/Wo: Am Dienstagmorgen ereignete sich an der Kreuzung Hauptstraße…',
              'Wer/Was: …ein leichter Fahrradunfall, bei dem ein Schüler stürzte.',
            ],
            result: 'Am Dienstagmorgen stürzte ein 12-jähriger Schüler an der Hauptstraße mit dem Fahrrad.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Nenne alle 6 wichtigen W-Fragen für einen Bericht.',
            solution: 'Wer? Was? Wann? Wo? Wie? Warum? (und: Welche Folgen?)',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Verbessere den Satz sachlich: „OMG, voll krass, das Auto bremste mega spät!“',
            solution: '„Das Fahrzeug bremste verspätet ab.“',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Schreibe 4 kurze Sätze im Präsens: Wie macht man ein Käsebrot? (Verschiedene Satzanfänge!)',
            solution: 'Zuerst nimmst du eine Scheibe Brot. Danach streichst du dünn Butter darauf. Anschließend legst du den Käse auf das Brot. Zum Schluss schneidest du es in zwei Hälften.',
          },
        ],
      },
      {
        id: 'de-6',
        number: 6,
        title: 'Fabeln & Geschichten verstehen',
        subtitle: 'Merkmale von Fabeln erkennen und die Lehre deuten',
        estimatedMinutes: 25,
        explanation: [
          'Fabeln sind kurze Geschichten, in denen Tiere wie Menschen sprechen, denken und handeln. Jedes Tier verkörpert eine bestimmte Eigenschaft (z. B. Fuchs = schlau, Löwe = stark, Hase = ängstlich oder übermütig).',
          'Am Ende jeder Fabel steht eine Moral (Lehre), die uns etwas über menschliches Verhalten zeigt — manchmal steht sie wörtlich dort, manchmal musst du sie selbst erkennen.',
          'Der typische Aufbau hat drei Schritte: Ausgangssituation → Rede und Gegenrede (Konflikt) → Lösung und Lehre.',
        ],
        keyRule: {
          heading: 'Merksatz: Fabel-Steckbrief',
          text: 'Tiere handeln wie Menschen · kurzer Text · eindeutige Eigenschaften · klare Moral am Ende.',
          formula: 'Fabel = Ausgangslage + Konflikt + Lösung/Lehre',
        },
        examples: [
          {
            title: 'Moral formulieren',
            task: 'Der schnelle Hase schläft im Rennen ein, die langsame Schildkröte gewinnt. Was ist die Lehre?',
            steps: [
              'Fehler des Hasen: Er war überheblich und unterschätzte die Schildkröte.',
              'Stärke der Schildkröte: Sie blieb dran und gab nicht auf.',
            ],
            result: 'Wer beharrlich bleibt, kommt weiter als jemand, der übermütig ist.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Ordne die typischen Fabel-Eigenschaften zu: Fuchs · Löwe · Esel · Ameise.',
            solution: 'Fuchs: schlau/listig · Löwe: stark/mächtig · Esel: stur/dumm · Ameise: fleißig',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Warum nutzen Fabel-Autoren Tiere statt echte Menschen?',
            solution: 'Weil man über Tiere indirekt und humorvoll Fehler der Menschen kritisieren kann.',
          },
        ],
      },
    ],
  },
  {
    id: 'en-book-57',
    subject: 'Englisch',
    title: 'Englisch-Lernbuch · Klasse 5–7',
    subtitle: 'Colours, Numbers, School, Family, Time, Food, Clothes & Grammatik',
    gradeRange: 'Klasse 5–7',
    accentHex: '#7c3aed',
    coverDescription:
      'Alle wichtigen Englisch-Grundlagen (Farben, Zahlen, Schulsachen, Familie, Uhrzeit, Essen, Kleidung & Zeiten) klar erklärt — mit Merkkästen, Beispielen und vielen Übungen samt Lösungen.',
    editionNote: 'Schulausgabe · Mit Beispielen, Aufgaben & Lösungen',
    chapters: [
      {
        id: 'en-1',
        number: 1,
        title: 'Colours & Numbers (Farben & Zahlen)',
        subtitle: 'Grundwortschatz sicher schreiben, zählen, rechnen und beschreiben',
        estimatedMinutes: 35,
        explanation: [
          'Colours (Farben) stehen im Englischen immer direkt vor dem Nomen — genau wie im Deutschen: „a blue bike“ (ein blaues Fahrrad). Wichtig: Im Englischen werden Adjektive und Farben nicht verändert (keine Endungen!). Mit „light“ (hell) und „dark“ (dunkel) machst du Farben genauer: „light blue“ (hellblau), „dark green“ (dunkelgrün).',
          'Die Zahlen von 1 bis 20 solltest du sicher auswendig kennen: one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty.',
          'Bei Zehnern + Einern setzt man immer einen Bindestrich: twenty-one (21), thirty-five (35), forty-two (42). Bei Hundertern sagt man im britischen Englisch „and“: one hundred and twenty (120). Achtung: „forty“ (40) schreibt man OHNE „u“!',
        ],
        keyRule: {
          heading: 'Merksatz: Colours, -teen vs. -ty & Bindestrich',
          text: 'red (rot), blue (blau), green (grün), yellow (gelb), orange, purple (lila), pink, brown, black, white, grey (grau).',
          formula: '14 = fourteen · 40 = forty (ohne u!) · 15 = fifteen · 50 = fifty · 23 = twenty-three',
        },
        tip: 'Britisch vs. Amerikanisch: In Großbritannien schreibt man „colour“ und „grey“, in den USA „color“ und „gray“. Beide sind richtig — bleibe in einem Text aber bei einer Schreibweise!',
        examples: [
          {
            title: 'Zahlen und Farben kombinieren',
            task: 'Übersetze: „Ich habe zwölf rote Stifte und ein grünes Buch.“',
            steps: [
              'Ich habe = I have / I have got.',
              'zwölf rote Stifte = twelve red pens.',
              'ein grünes Buch = a green book.',
            ],
            result: 'I have twelve red pens and a green book.',
          },
          {
            title: 'Ordnungszahlen & Datum richtig schreiben',
            task: 'Schreibe „2nd“, „5th“ und „40“ richtig als englisches Wort.',
            steps: [
              '1st = first, 2nd = second, 3rd = third.',
              'Bei „5th“ wird aus five → fifth.',
              'Bei „40“ fällt das u weg → forty (nicht „fourty“!).',
            ],
            result: 'second · fifth · forty',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Alle wichtigen Farben auf Englisch: rot · blau · grün · gelb · orange · lila · rosa · braun · schwarz · weiß · grau.',
            solution: 'red · blue · green · yellow · orange · purple · pink · brown · black · white · grey (gray)',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Farben mischen: red + yellow = … · blue + yellow = … · red + blue = … · black + white = … · red + white = …',
            solution: 'orange · green · purple · grey · pink',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Übersetze mit „light“ oder „dark“ (Farbe vor das Nomen!): ein hellblaues Buch · zwei dunkelgrüne Stifte · eine dunkelrote Tasche · drei hellgelbe Blumen.',
            solution: 'a light blue book · two dark green pens · a dark red bag · three light yellow flowers',
          },
          {
            label: 'd)',
            level: 'Leicht',
            prompt: 'Stolperfallen 1–20 ausschreiben: 3 · 8 · 11 · 12 · 13 · 15 · 18 · 20.',
            solution: 'three · eight · eleven · twelve · thirteen · fifteen · eighteen · twenty',
          },
          {
            label: 'e)',
            level: 'Mittel',
            prompt: '-teen vs. -ty sicher unterscheiden! Schreibe beide Wörter: 13 / 30 · 14 / 40 · 15 / 50 · 18 / 80 · 19 / 90.',
            solution: 'thirteen / thirty · fourteen / forty · fifteen / fifty · eighteen / eighty · nineteen / ninety',
          },
          {
            label: 'f)',
            level: 'Mittel',
            prompt: 'Mit Bindestrich ausschreiben: 21 · 34 · 47 · 58 · 63 · 76 · 99 · 100.',
            solution: 'twenty-one · thirty-four · forty-seven · fifty-eight · sixty-three · seventy-six · ninety-nine · one hundred',
          },
          {
            label: 'g)',
            level: 'Mittel',
            prompt: 'Rechne auf Englisch und schreibe die Lösung als Wort: twelve + eighteen = … · forty − fifteen = … · six × seven = … · eighty ÷ four = …',
            solution: 'thirty (30) · twenty-five (25) · forty-two (42) · twenty (20)',
          },
          {
            label: 'h)',
            level: 'Mittel',
            prompt: 'Ordnungszahlen ausschreiben: 1st · 2nd · 3rd · 5th · 9th · 12th · 20th · 21st.',
            solution: 'first · second · third · fifth · ninth · twelfth · twentieth · twenty-first',
          },
          {
            label: 'i)',
            level: 'Knobeln',
            prompt: 'Finde und verbessere die 5 Fehler: „fourty“ · „fiveteen“ · „a bag blue“ · „twentysix“ · „twelv“.',
            solution: 'forty · fifteen · a blue bag · twenty-six · twelve',
          },
          {
            label: 'j)',
            level: 'Knobeln',
            prompt: 'Schreibe 4 kurze englische Sätze über dich mit mindestens 2 Farben und 2 ausgeschriebenen Zahlen (Alter, Klasse, Schultasche, Lieblingszahl).',
            solution: 'Beispiel: I am twelve years old. I am in the sixth grade. My school bag is dark blue and black. My favourite number is twenty-seven.',
          },
        ],
      },
      {
        id: 'en-school',
        number: 2,
        title: 'School Things & Classroom (Schulsachen)',
        subtitle: 'Wortschatz im Ranzen, a / an, Plural & there is / there are',
        estimatedMinutes: 30,
        explanation: [
          'Rund um den Schulalltag begegnen dir jeden Tag dieselben Wörter: school bag (Schultasche), pencil case (Federmäppchen), pen (Kuli), pencil (Bleistift), ruler (Lineal), rubber / eraser (Radiergummi), sharpener (Spitzer), scissors (Schere), glue (Kleber), book (Buch), exercise book (Heft), desk (Schreibtisch), chair (Stuhl), board (Tafel).',
          'Artikel a oder an: Vor einem Konsonantenlaut sagst du „a“ (a pen, a ruler, a book). Vor einem Vokallaut (a, e, i, o, u) sagst du „an“ (an apple, an eraser, an exercise book).',
          'Singular & Plural: Meist hängst du einfach ein -s an (two books, three pens). Mit „There is a …“ (Es gibt ein …) beschreibst du ein einzelnes Ding, mit „There are …“ mehrere Dinge.',
        ],
        keyRule: {
          heading: 'Merksatz: a / an & there is / there are',
          text: 'Konsonantenlaut → a · Vokallaut (a, e, i, o, u) → an. Einzahl → There is · Mehrzahl → There are.',
          formula: 'a pencil · an eraser · There is a book. · There are five pens.',
        },
        tip: 'Achtung bei „scissors“ (Schere): Das Wort ist im Englischen immer Plural — also „There are two pairs of scissors“ oder „My scissors are new“!',
        examples: [
          {
            title: 'Gegenstände im Mäppchen beschreiben',
            task: 'Übersetze: „In meinem Mäppchen sind ein Radiergummi, zwei Bleistifte und ein blaues Lineal.“',
            steps: [
              'In my pencil case = In meinem Mäppchen.',
              'ein Radiergummi = an eraser (weil „e“ ein Vokal ist!).',
              'zwei Bleistifte = two pencils · ein blaues Lineal = a blue ruler.',
            ],
            result: 'In my pencil case there is an eraser, two pencils and a blue ruler.',
          },
          {
            title: 'Richtig fragen: What is this?',
            task: 'Beantworte die Frage: „What are these?“ (3 Hefte)',
            steps: [
              'Einzahl: What is this? → It is a book.',
              'Mehrzahl: What are these? → They are exercise books.',
            ],
            result: 'They are three exercise books.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Übersetze ins Englische: Schultasche · Lineal · Bleistift · Spitzer · Heft · Kleber.',
            solution: 'school bag · ruler · pencil · sharpener · exercise book · glue',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Setze a oder an ein: ___ pen · ___ eraser · ___ apple · ___ desk · ___ exercise book · ___ orange ruler.',
            solution: 'a pen · an eraser · an apple · a desk · an exercise book · an orange ruler',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Bilde den Plural: one book → two … · one pencil case → three … · one desk → four … · one box → five …',
            solution: 'two books · three pencil cases · four desks · five boxes',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Setze There is oder There are ein: ___ a board in the room. · ___ twelve chairs. · ___ an atlas on my desk.',
            solution: 'There is · There are · There is',
          },
          {
            label: 'e)',
            level: 'Mittel',
            prompt: 'Übersetze (Farbe + Schulsache): ein gelber Textmarker (highlighter) · zwei rote Scheren · drei schwarze Kulis.',
            solution: 'a yellow highlighter · two red pairs of scissors · three black pens',
          },
          {
            label: 'f)',
            level: 'Mittel',
            prompt: 'Richtige Reihenfolge: „desk / on / is / green / the / book / a / .“',
            solution: 'There is a green book on the desk. (oder: A green book is on the desk.)',
          },
          {
            label: 'g)',
            level: 'Knobeln',
            prompt: 'Finde und verbessere die 4 Fehler: „a eraser“ · „three pencil“ · „There are a teacher.“ · „My scissors is blue.“',
            solution: 'an eraser · three pencils · There is a teacher. · My scissors are blue.',
          },
          {
            label: 'h)',
            level: 'Knobeln',
            prompt: 'Schreibe 4 Sätze: Was liegt gerade auf deinem Schreibtisch oder in deiner Schultasche? (Nutze Zahlen und Farben!)',
            solution: 'Beispiel: In my school bag there are four books. I have got a dark blue pencil case. There are three pens and a green ruler. My eraser is white.',
          },
        ],
      },
      {
        id: 'en-family',
        number: 3,
        title: 'Family, Friends & Pets (Familie & Tiere)',
        subtitle: 'Verwandte, Haustiere, have got / has got & my/your/his/her',
        estimatedMinutes: 30,
        explanation: [
          'Die wichtigsten Familienwörter: mother / mum (Mutter), father / dad (Vater), parents (Eltern), brother (Bruder), sister (Schwester), grandmother / grandma (Oma), grandfather / grandpa (Opa), aunt (Tante), uncle (Onkel), cousin (Cousin/Cousine), friend (Freund/in).',
          'Haustiere (pets): dog (Hund), cat (Katze), rabbit (Kaninchen), guinea pig (Meerschweinchen), hamster (Hamster), fish (Fisch), bird (Vogel), turtle (Schildkröte), horse (Pferd).',
          'Mit „have got“ (ich/du/wir/ihr/sie) und „has got“ (he/she/it) sagst du, was jemand hat: „I have got a dog.“ / „She has got two brothers.“ Possession zeigst du mit my, your, his, her, its, our, their.',
        ],
        keyRule: {
          heading: 'Merksatz: have got / has got & Besitzwörter',
          text: 'I/you/we/they → have got (’ve got). he/she/it → has got (’s got). Verneinung: haven’t got / hasn’t got.',
          formula: 'my (mein) · your (dein) · his (sein) · her (ihr) · our (unser) · their (ihr Pl.)',
        },
        tip: 'Denke an den Plural von „fish“: Ein Fisch = one fish, fünf Fische = five fish (OHNE -s!). Und bei „child“ → „children“ (Kinder).',
        examples: [
          {
            title: 'Familie & Haustiere vorstellen',
            task: 'Übersetze: „Mein Bruder hat zwei weiße Kaninchen.“',
            steps: [
              'Mein Bruder = My brother (= he!).',
              'hat = has got (bei he/she/it!).',
              'zwei weiße Kaninchen = two white rabbits.',
            ],
            result: 'My brother has got two white rabbits.',
          },
          {
            title: 'Das Genitiv-s richtig setzen',
            task: 'Drücke aus: „der Hund von Tim“ und „das Zimmer von meiner Schwester“.',
            steps: [
              'Im Englischen hängt man einfach ’s an die Person: Tim’s dog.',
              'Genauso: my sister’s room.',
            ],
            result: 'Tim’s dog · my sister’s room',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Übersetze die Familienwörter: Eltern · Oma · Bruder · Schwester · Tante · Onkel.',
            solution: 'parents · grandmother (grandma) · brother · sister · aunt · uncle',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Übersetze die Haustiere: Hund · Katze · Kaninchen · Meerschweinchen · Vogel · Schildkröte.',
            solution: 'dog · cat · rabbit · guinea pig · bird · turtle',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Setze have got oder has got ein: I ___ a cat. · Lisa ___ two sisters. · We ___ a big garden. · Tom ___ no pets.',
            solution: 'have got · has got · have got · has got (bzw. hasn’t got any pets)',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Ergänze my, your, his oder her: Ben loves ___ dog. · Anna visits ___ grandma. · I live with ___ parents. · Do you like ___ hamster?',
            solution: 'his · her · my · your',
          },
          {
            label: 'e)',
            level: 'Mittel',
            prompt: 'Bilde die Verneinung: „She has got a horse.“ und „They have got three fish.“',
            solution: 'She hasn’t got a horse. · They haven’t got three fish.',
          },
          {
            label: 'f)',
            level: 'Mittel',
            prompt: 'Schreibe mit ’s: das Buch von Mia · die Katze von Paul · der Name von meinem Vater.',
            solution: 'Mia’s book · Paul’s cat · my father’s name',
          },
          {
            label: 'g)',
            level: 'Knobeln',
            prompt: 'Beantworte die Familien-Rätsel: My mum’s sister is my … · My dad’s father is my … · My uncle’s son is my …',
            solution: 'aunt · grandfather (grandpa) · cousin',
          },
          {
            label: 'h)',
            level: 'Knobeln',
            prompt: 'Schreibe 4 Sätze über deine Familie oder eine ausgedachte Familie (Alter, Namen, Haustier).',
            solution: 'Beispiel: I have got a sister and a brother. My sister’s name is Lena and she is nine. We have got a brown dog called Max. My grandma lives in Munich.',
          },
        ],
      },
      {
        id: 'en-time',
        number: 4,
        title: 'Days, Months, Seasons & Time (Uhrzeit)',
        subtitle: 'Wochentage, Monate, Jahreszeiten, in/on/at & englische Uhrzeit',
        estimatedMinutes: 35,
        explanation: [
          'Wochentage und Monate schreibt man im Englischen IMMER groß! Tage: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday. Monate: January, February, March, April, May, June, July, August, September, October, November, December.',
          'Die 4 Jahreszeiten (seasons): spring (Frühling), summer (Sommer), autumn / fall (Herbst), winter (Winter).',
          'Die Präpositionen für Zeitangaben: „on“ vor Wochentagen & Daten (on Monday, on 5th May), „in“ vor Monaten, Jahreszeiten & Jahren (in July, in summer, in 2026), „at“ vor Uhrzeiten (at 7 o’clock, at half past eight).',
        ],
        keyRule: {
          heading: 'Merksatz: Englische Uhrzeit (past & to)',
          text: 'Bei „half past“ schaut man auf die STUNDE VORHER! (half past four = 4:30 = halb fünf!)',
          formula: '8:00 eight o’clock · 8:15 quarter past eight · 8:30 half past eight · 8:45 quarter to nine',
        },
        tip: 'Stolperfalle „half past“: „half past three“ bedeutet 3:30 Uhr — also auf Deutsch halb VIER (nicht halb drei!). Denke einfach: „halb nach drei“.',
        examples: [
          {
            title: 'Uhrzeiten richtig lesen',
            task: 'Schreibe 6:15, 10:30 und 2:45 auf Englisch aus.',
            steps: [
              '6:15 = Viertel nach sechs → quarter past six.',
              '10:30 = halb nach zehn → half past ten.',
              '2:45 = Viertel vor drei → quarter to three.',
            ],
            result: 'quarter past six · half past ten · quarter to three',
          },
          {
            title: 'in, on oder at wählen',
            task: 'Ergänze: „My birthday is ___ Friday ___ April ___ three o’clock.“',
            steps: [
              'Friday (Wochentag) → on.',
              'April (Monat) → in.',
              'three o’clock (Uhrzeit) → at.',
            ],
            result: 'My birthday is on Friday in April at three o’clock.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Schreibe alle 7 Wochentage in der richtigen Reihenfolge auf (großgeschrieben!).',
            solution: 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Übersetze die schwierigen Monate: Januar · Februar · März · Mai · Juli · Oktober · Dezember.',
            solution: 'January · February · March · May · July · October · December',
          },
          {
            label: 'c)',
            level: 'Leicht',
            prompt: 'Ordne den Jahreszeiten je einen Monat zu: spring · summer · autumn · winter.',
            solution: 'Beispiel: spring → April · summer → July · autumn → October · winter → January',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Setze in, on oder at ein: ___ Monday · ___ 9 o’clock · ___ summer · ___ December · ___ the weekend · ___ 3rd June.',
            solution: 'on Monday · at 9 o’clock · in summer · in December · at the weekend · on 3rd June',
          },
          {
            label: 'e)',
            level: 'Mittel',
            prompt: 'Schreibe die Uhrzeiten auf Englisch: 7:00 · 9:15 · 11:30 · 4:45.',
            solution: 'seven o’clock · quarter past nine · half past eleven · quarter to five',
          },
          {
            label: 'f)',
            level: 'Mittel',
            prompt: 'Übersetze die englischen Uhrzeiten in Zahlen (z. B. 5:30): quarter past two · half past seven · quarter to twelve · ten past four.',
            solution: '2:15 · 7:30 · 11:45 · 4:10',
          },
          {
            label: 'g)',
            level: 'Knobeln',
            prompt: 'Finde und verbessere die 4 Fehler: „on june“ · „in tuesday“ · „half past six = 5:30“ · „at winter“.',
            solution: 'in June · on Tuesday · half past six = 6:30 · in winter',
          },
          {
            label: 'h)',
            level: 'Knobeln',
            prompt: 'Schreibe 4 Sätze über deinen typischen Tag (Wochentag, Aufstehen, Schule, Lieblingsjahreszeit).',
            solution: 'Beispiel: On Mondays I get up at half past six. School starts at quarter to eight. My favourite season is summer. My birthday is in August.',
          },
        ],
      },
      {
        id: 'en-food',
        number: 5,
        title: 'Food & Drinks (Essen & Trinken)',
        subtitle: 'Alltagsvokabeln, I like / don’t like, some / any & im Café bestellen',
        estimatedMinutes: 30,
        explanation: [
          'Wichtige Wörter rund ums Essen: bread (Brot), butter (Butter), cheese (Käse), ham (Schinken), egg (Ei), apple (Apfel), banana (Banane), orange (Orange), tomato (Tomate), potato (Kartoffel), rice (Reis), pasta (Nudeln), soup (Suppe), salad (Salat), cake (Kuchen), chocolate (Schokolade).',
          'Getränke (drinks): water (Wasser), milk (Milch), orange juice (Orangensaft), tea (Tee), hot chocolate (Kakao), lemonade (Limonade).',
          'Vorlieben: „I like apples.“ (Ich mag Äpfel.) / „I don’t like cheese.“ (Ich mag keinen Käse.) / „Do you like milk?“ Bei Bitten und Angeboten im Café sagt man „Can I have some …, please?“',
        ],
        keyRule: {
          heading: 'Merksatz: some vs. any',
          text: 'Aussagesätze & höfliche Bitten → some. Normale Fragen & Verneinungen → any.',
          formula: 'I have some bread. · Do you have any milk? · We haven’t got any eggs.',
        },
        tip: 'Merke dir die höfliche Zauberformel im Restaurant/Café: „I would like a glass of water, please.“ (Ich möchte bitte ein Glas Wasser.) — niemals einfach „I want …“ sagen!',
        examples: [
          {
            title: 'Essen und Trinken bestellen',
            task: 'Übersetze höflich: „Kann ich bitte ein Käsesandwich und einen Apfelsaft haben?“',
            steps: [
              'Höfliche Einleitung: Can I have … / I would like …',
              'ein Käsesandwich = a cheese sandwich · ein Apfelsaft = an apple juice.',
              'Vergiss nicht: please!',
            ],
            result: 'Can I have a cheese sandwich and an apple juice, please?',
          },
          {
            title: 'some oder any richtig einsetzen',
            task: 'Ergänze: „Have you got ___ bananas? Yes, there are ___ in the bowl.“',
            steps: [
              'Erster Satz ist eine normale Frage → any.',
              'Zweiter Satz ist eine positive Aussage → some.',
            ],
            result: 'Have you got any bananas? Yes, there are some in the bowl.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Sortiere in Fruit (Obst), Drinks (Getränke) und Other Food: apple · milk · bread · banana · water · cheese · tea · orange.',
            solution: 'Fruit: apple, banana, orange · Drinks: milk, water, tea · Other Food: bread, cheese',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Übersetze: Käse · Ei · Kartoffel · Nudeln · Kuchen · Orangensaft · Schokolade.',
            solution: 'cheese · egg · potato · pasta · cake · orange juice · chocolate',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Setze some oder any ein: We need ___ milk. · Have we got ___ apples? · There isn’t ___ butter. · Can I have ___ water, please?',
            solution: 'some · any · any · some',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Schreibe 3 wahre Sätze mit „I like …“, „I love …“ und „I don’t like …“.',
            solution: 'Beispiel: I love pizza. I like apples and orange juice. I don’t like fish.',
          },
          {
            label: 'e)',
            level: 'Mittel',
            prompt: 'Bilde den Plural (Achtung -es / -ies!): one tomato → … · one potato → … · one strawberry → … · one sandwich → …',
            solution: 'tomatoes · potatoes · strawberries · sandwiches',
          },
          {
            label: 'f)',
            level: 'Mittel',
            prompt: 'Übersetze höflich: „Ich hätte gerne zwei Brötchen und eine Tasse Tee, bitte.“',
            solution: 'I would like two rolls and a cup of tea, please.',
          },
          {
            label: 'g)',
            level: 'Knobeln',
            prompt: 'Rechne im Café (Preise als Wort!): One apple juice (£2.00) + two cheese sandwiches (£3.00 each) = …',
            solution: 'eight pounds (£8.00)',
          },
          {
            label: 'h)',
            level: 'Knobeln',
            prompt: 'Schreibe einen kurzen Dialog (4 Zeilen) im Café zwischen Guest und Waiter.',
            solution: 'Beispiel: Waiter: Hello! Can I help you? · Guest: Yes, please. Can I have a pasta salad and some water? · Waiter: Here you are. That is seven pounds. · Guest: Thank you!',
          },
        ],
      },
      {
        id: 'en-body-clothes',
        number: 6,
        title: 'Body & Clothes (Körper & Kleidung)',
        subtitle: 'Körperteile, Outfits mit Farben beschreiben & „is wearing“',
        estimatedMinutes: 30,
        explanation: [
          'Körperteile (body parts): head (Kopf), hair (Haare), face (Gesicht), eye (Auge), ear (Ohr), nose (Nase), mouth (Mund), tooth/teeth (Zahn/Zähne), neck (Hals), arm (Arm), hand (Hand), finger (Finger), leg (Bein), knee (Knie), foot/feet (Fuß/Füße).',
          'Kleidung (clothes): T-shirt, shirt (Hemd), jumper / sweater (Pullover), jacket (Jacke), coat (Mantel), dress (Kleid), skirt (Rock), trousers / pants (Hose), jeans, shorts, socks (Socken), shoes (Schuhe), trainers (Turnschuhe), cap (Mütze/Kappe), scarf (Schal).',
          'Wenn du beschreibst, was jemand gerade anhat, benutzt du das Present Progressive: „She is wearing a red jacket and blue jeans.“',
        ],
        keyRule: {
          heading: 'Merksatz: Besondere Plurale & Kleidungs-Stolperfallen',
          text: 'trousers, jeans, shorts, socks & shoes stehen im Englischen immer im Plural (ohne „a“!).',
          formula: 'one foot → two feet · one tooth → two teeth · She is wearing black jeans.',
        },
        tip: 'Kombiniere Farben und Kleidung immer so: Artikel + (light/dark) + Farbe + Kleidungsstück! Zum Beispiel: „a dark blue hoodie“ oder „white trainers“ (kein „a“ vor Plural!).',
        examples: [
          {
            title: 'Ein Outfit genau beschreiben',
            task: 'Übersetze: „Tom trägt heute ein grünes T-Shirt, eine schwarze Hose und weiße Turnschuhe.“',
            steps: [
              'Tom trägt heute = Tom is wearing … today.',
              'ein grünes T-Shirt = a green T-shirt.',
              'eine schwarze Hose = black trousers (OHNE „a“!) · weiße Turnschuhe = white trainers.',
            ],
            result: 'Tom is wearing a green T-shirt, black trousers and white trainers today.',
          },
          {
            title: 'Unregelmäßige Plurale beim Körper',
            task: 'Vervollständige: „One foot, two ___! One tooth, thirty-two ___!“',
            steps: [
              'foot → feet (oo wird zu ee).',
              'tooth → teeth (oo wird zu ee).',
            ],
            result: 'two feet · thirty-two teeth',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Übersetze die Körperteile: Kopf · Auge · Nase · Mund · Hand · Bein · Fuß · Knie.',
            solution: 'head · eye · nose · mouth · hand · leg · foot · knee',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Übersetze die Kleidung: Pullover · Jacke · Kleid · Rock · Hose · Socken · Turnschuhe · Schal.',
            solution: 'jumper (sweater) · jacket · dress · skirt · trousers (pants) · socks · trainers · scarf',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Bilde den Plural: one arm → … · one hand → … · one foot → … · one tooth → … · one eye → …',
            solution: 'two arms · two hands · two feet · two teeth · two eyes',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Setze „a“ ein oder lasse es weg (—): ___ yellow dress · ___ blue jeans · ___ red cap · ___ black socks · ___ orange jacket.',
            solution: 'a yellow dress · — blue jeans · a red cap · — black socks · an orange jacket',
          },
          {
            label: 'e)',
            level: 'Mittel',
            prompt: 'Ergänze am, is oder are + wearing: I ___ a grey hoodie. · Maya ___ a purple skirt. · They ___ brown boots.',
            solution: 'am wearing · is wearing · are wearing',
          },
          {
            label: 'f)',
            level: 'Mittel',
            prompt: 'Welche Kleidung passt zum Wetter? Ordne zu: rainy · snowy · sunny (T-shirt, scarf, raincoat, shorts, boots, sunglasses).',
            solution: 'rainy: raincoat, boots · snowy: scarf, boots · sunny: T-shirt, shorts, sunglasses',
          },
          {
            label: 'g)',
            level: 'Knobeln',
            prompt: 'Finde und verbessere die 4 Fehler: „two foots“ · „a blue trousers“ · „She wearing a hat.“ · „a orange scarf“.',
            solution: 'two feet · blue trousers · She is wearing a hat. · an orange scarf',
          },
          {
            label: 'h)',
            level: 'Knobeln',
            prompt: 'Beschreibe in 4 englischen Sätzen, was du heute trägst (Farbe, light/dark & mindestens 1 Plural-Kleidungsstück!).',
            solution: 'Beispiel: Today I am wearing a light blue T-shirt and a black jacket. I am wearing dark blue jeans. My socks are white and grey. My trainers are red and white.',
          },
        ],
      },
      {
        id: 'en-2',
        number: 7,
        title: 'Personal Pronouns & „to be“',
        subtitle: 'I am, you are, he/she/it is — und Verneinungen',
        estimatedMinutes: 25,
        explanation: [
          'Das wichtigste Verb im Englischen ist „to be“ (sein). Je nach Person ändert es seine Form: I am, you are, he/she/it is, we are, you are, they are.',
          'Im gesprochenen Englisch nutzt man Kurzformen: I’m, you’re, he’s, she’s, it’s, we’re, they’re. Für Verneinungen hängt man einfach „not“ an: isn’t, aren’t, I’m not.',
          'Bei Fragen tauscht man einfach Verb und Person: „She is happy.“ → „Is she happy?“',
        ],
        keyRule: {
          heading: 'Merksatz: Formen von „to be“',
          text: 'I → am · he/she/it → is · you/we/they → are.',
          formula: 'Affirmative: She is · Negative: She isn’t · Question: Is she?',
        },
        examples: [
          {
            title: 'Aussagesatz in Frage & Verneinung umwandeln',
            task: 'Wandle „They are from Berlin.“ um.',
            steps: [
              'Verneinung: They are not (aren’t) from Berlin.',
              'Frage: Are they from Berlin?',
            ],
            result: 'They aren’t from Berlin. · Are they from Berlin?',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Setze am, is oder are ein: I ___ 12. · Tim ___ my friend. · We ___ at school.',
            solution: 'am · is · are',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Bilde die Frage: „You are ready.“ und „Tom is at home.“',
            solution: 'Are you ready? · Is Tom at home?',
          },
        ],
      },
      {
        id: 'en-3',
        number: 8,
        title: 'Simple Present (Gegenwart & Gewohnheiten)',
        subtitle: '„He, she, it — das s muss mit!“ + do / does',
        estimatedMinutes: 30,
        explanation: [
          'Das Simple Present benutzt man für Dinge, die regelmäßig passieren, Gewohnheiten und allgemeine Fakten. Signalwörter: always, usually, often, sometimes, never, every day.',
          'Bei he, she und it hängt man im positiven Satz ein -s (oder -es) an das Verb: „He plays football.“',
          'Bei Fragen und Verneinungen brauchst du die Hilfsverben do oder does (bei he/she/it). Achtung: Wenn schon „does / doesn’t“ da steht, fällt das -s am Hauptverb weg!',
        ],
        keyRule: {
          heading: 'Merksatz: He, she, it — das -s muss mit!',
          text: 'Aber bei doesn’t / Does …? wandert das -s ins Hilfsverb!',
          formula: 'He plays · He doesn’t play · Does he play?',
        },
        examples: [
          {
            title: 'Satz verneinen',
            task: 'Verneine: „Sarah watches TV every evening.“',
            steps: [
              'Sarah = she → Hilfsverb doesn’t.',
              'Hauptverb verliert -es → watch.',
            ],
            result: 'Sarah doesn’t watch TV every evening.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Setze richtig ein: I (go) · She (read) · Tom (watch) · They (play).',
            solution: 'go · reads · watches · play',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Bilde Frage und Verneinung: „Ben likes pizza.“',
            solution: 'Does Ben like pizza? · Ben doesn’t like pizza.',
          },
        ],
      },
      {
        id: 'en-4',
        number: 9,
        title: 'Present Progressive (was gerade passiert)',
        subtitle: 'am / is / are + Verb mit -ing',
        estimatedMinutes: 25,
        explanation: [
          'Wenn etwas genau JETZT im Moment passiert (Signalwörter: now, right now, at the moment, Look!, Listen!), benutzt du das Present Progressive.',
          'Es besteht immer aus zwei Teilen: Form von „to be“ (am/is/are) + Grundform des Verbs + -ing.',
          'Rechtschreibung: Bei stummem -e fällt das e weg (make → making). Nach kurzem betontem Vokal verdoppelt man den Konsonanten (run → running, swim → swimming).',
        ],
        keyRule: {
          heading: 'Merksatz: Bauplan',
          text: 'Vergiss niemals am / is / are vor der -ing-Form!',
          formula: 'Subject + am / is / are + verb + -ing',
        },
        examples: [
          {
            title: 'Unterschied zum Simple Present',
            task: 'Ergänze: „Usually I ___ (walk), but today I ___ (take) the bus.“',
            steps: [
              'Usually = Gewohnheit → Simple Present: walk.',
              'today / jetzt anders = Present Progressive: am taking.',
            ],
            result: 'Usually I walk, but today I am taking the bus.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Bilde die -ing-Form: play · write · sit · run.',
            solution: 'playing · writing · sitting · running',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Übersetze: „Schau! Der Hund schläft gerade.“',
            solution: 'Look! The dog is sleeping right now.',
          },
        ],
      },
      {
        id: 'en-5',
        number: 10,
        title: 'Simple Past (einfache Vergangenheit)',
        subtitle: 'Regelmäßige (-ed) & unregelmäßige Verben sicher anwenden',
        estimatedMinutes: 30,
        explanation: [
          'Das Simple Past beschreibt abgeschlossene Handlungen in der Vergangenheit. Signalwörter: yesterday, last week, two days ago, in 2022.',
          'Regelmäßige Verben hängen einfach -ed an (play → played, visit → visited). Unregelmäßige Verben haben eigene Formen, die man auswendig lernt (go → went, see → saw, have → had, eat → ate).',
          'Für Fragen und Verneinungen brauchst du „did / didn’t“ + Grundform des Verbs (Infinitiv!).',
        ],
        keyRule: {
          heading: 'Merksatz: Did / Didn’t frisst die Vergangenheitsform!',
          text: 'Nach did oder didn’t steht IMMER wieder die normale Grundform.',
          formula: 'She went · She didn’t go · Did she go?',
        },
        examples: [
          {
            title: 'Gestern erzählen',
            task: 'Setze ins Simple Past: „Yesterday we (go) to the zoo and (see) lions.“',
            steps: [
              'go → went (unregelmäßig).',
              'see → saw (unregelmäßig).',
            ],
            result: 'Yesterday we went to the zoo and saw lions.',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Setze ins Simple Past: play · watch · go · have · buy.',
            solution: 'played · watched · went · had · bought',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Verneine: „He watched the film yesterday.“ und „They went home.“',
            solution: 'He didn’t watch the film yesterday. · They didn’t go home.',
          },
        ],
      },
      {
        id: 'en-6',
        number: 11,
        title: 'Question Words & Everyday Phrases',
        subtitle: 'Fragen stellen mit Who, What, Where, When, Why & How',
        estimatedMinutes: 20,
        explanation: [
          'Mit den W-Fragewörtern (Wh-questions) bekommst du genau die Information, die du brauchst: Who (Wer?), What (Was?), Where (Wo/Wohin?), When (Wann?), Why (Warum?), How (Wie?).',
          'Für Mengenangaben gibt es „How many?“ (zählbare Dinge wie books, apples) und „How much?“ (nicht zählbar wie water, money, time).',
        ],
        keyRule: {
          heading: 'Merksatz: Reihenfolge in Fragen',
          text: 'Fragewort + Hilfsverb (do/does/did/is/are) + Subjekt + Verb.',
          formula: 'Where + do + you + live?   ·   When + did + she + arrive?',
        },
        examples: [
          {
            title: 'Passendes Fragewort wählen',
            task: '„___ is your birthday?“ → Antwort: „In May.“',
            steps: ['„In May“ nennt eine Zeit → Fragewort „When?“'],
            result: 'When is your birthday?',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Ergänze: ___ old are you? · ___ do you live? · ___ is your best friend?',
            solution: 'How · Where · Who',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Wähle How much oder How many: ___ brothers? · ___ milk? · ___ euros?',
            solution: 'How many brothers? · How much milk? · How many euros?',
          },
        ],
      },
    ],
  },
];
