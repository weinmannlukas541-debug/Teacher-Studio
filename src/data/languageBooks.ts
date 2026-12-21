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
    subtitle: 'Colours, Numbers, Zeiten, Fragen & wichtige Alltagsvokabeln',
    gradeRange: 'Klasse 5–7',
    accentHex: '#7c3aed',
    coverDescription:
      'Einfache Erklärungen der englischen Grammatik, übersichtliche Vokabelkästen (Farben, Zahlen & Alltag) und kurze Übungsaufgaben mit Lösungen zum sofortigen Üben.',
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
        id: 'en-2',
        number: 2,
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
        number: 3,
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
        number: 4,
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
        number: 5,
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
        number: 6,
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
