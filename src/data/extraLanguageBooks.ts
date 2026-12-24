import { LearningBook } from './mathBooks';

export const EXTRA_LANGUAGE_BOOKS: LearningBook[] = [
  {
    id: 'de-book-910',
    subject: 'Deutsch',
    title: 'Deutsch-Lernbuch · Klasse 9 & 10',
    subtitle: 'Analyse, Argumentation, Bewerbung & Prüfungsvorbereitung',
    gradeRange: 'Klasse 9–10',
    accentHex: '#b91c1c',
    coverDescription:
      'Das kompakte Nachschlage- und Lesebuch für die Abschlussklassen: Alle Aufsatzarten, Analyse-Werkzeuge und Bewerbungstexte klar erklärt – mit Beispielen, Übungsaufgaben fürs Heft und Lösungsanhang.',
    editionNote: 'Schulausgabe · Reines Lernbuch (nicht zum Reinschreiben)',
    chapters: [
      {
        id: 'de910-1',
        number: 1,
        title: 'Erörterung & Argumentieren',
        subtitle: 'Behauptung, Begründung und Beispiel überzeugend aufbauen',
        estimatedMinutes: 25,
        explanation: [
          'In einer Erörterung setzt du dich sachlich mit einer Streitfrage auseinander. Du unterscheidest zwischen der linearen Erörterung (nur eine Seite) und der dialektischen Erörterung (Pro- und Kontra-Argumente).',
          'Ein vollständiges Argument folgt immer dem BBB-Prinzip: Behauptung aufstellen, Begründung liefern und mit einem konkreten Beispiel belegen. So wirkt deine Meinung nachvollziehbar statt bloß behauptet.',
        ],
        keyRule: {
          heading: 'Merksatz: BBB-Schema & Sanduhr-Prinzip',
          text: 'Jedes Argument braucht Behauptung, Begründung und Beispiel. Bei der dialektischen Erörterung beginnst du mit der Gegenseite (stärkstes → schwächstes Argument) und steigerst dann deine eigene Position (schwächstes → stärkstes Argument).',
          formula: 'Argument = Behauptung + Begründung + Beispiel',
        },
        tip: 'Vermeide umgangssprachliche Satzanfänge wie „Ich finde voll gut“. Nutze sachliche Verknüpfungen wie „Darüber hinaus“, „Demgegenüber“ und „Folglich“.',
        examples: [
          {
            title: 'Vollständiges Pro-Argument (Schuluniform)',
            task: 'Formuliere ein überzeugendes Argument nach dem BBB-Prinzip.',
            steps: [
              'Behauptung: Schuluniformen stärken das Gemeinschaftsgefühl.',
              'Begründung: Unterschiede durch teure Markenkleidung fallen im Schulalltag weniger auf.',
              'Beispiel: An Schulen in Großbritannien berichten Lehrkräfte von weniger Ausgrenzung wegen Kleidung.',
            ],
            result: 'Durch das Beispiel wird die Begründung greifbar und glaubwürdig.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Nenne die drei Bestandteile eines vollständigen Arguments.',
            solution: 'Behauptung, Begründung und Beispiel (BBB-Prinzip).',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Schreibe im Heft ein Kontra-Argument zum Thema „Handyverbot in der Pause“ nach dem BBB-Prinzip.',
            solution: 'Muster: Schülerinnen und Schüler sollten in der Pause das Handy nutzen dürfen (Behauptung), weil Pausen zur Erholung und privaten Organisation dienen (Begründung), z. B. um kurz mit Eltern über den Heimweg zu schreiben (Beispiel).',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Begründe, warum das stärkste eigene Argument in einer dialektischen Erörterung ganz am Ende stehen sollte.',
            solution: 'Es bleibt der Leserin oder dem Leser am stärksten im Gedächtnis und bereitet den Schluss bzw. das eigene Fazit optimal vor.',
          },
        ],
      },
      {
        id: 'de910-2',
        number: 2,
        title: 'Kurzgeschichten analysieren',
        subtitle: 'Merkmale, Erzählperspektive und offener Schluss',
        estimatedMinutes: 25,
        explanation: [
          'Kurzgeschichten beginnen meist unvermittelt („medias in res“), erzählen einen kurzen, entscheidenden Augenblick aus dem Alltag und haben oft einen offenen Schluss. Figuren sind selten vollständig beschrieben – Andeutungen sind entscheidend.',
          'Bei der Analyse untersuchst du nach Einleitung (Titel, Autor, Jahr, Thema) und knapper Inhaltsangabe die Erzählperspektive (Ich-Erzähler, auktorialer oder personaler Erzähler), die Beziehung der Figuren sowie Sprache und Stilmittel.',
        ],
        keyRule: {
          heading: 'Aufbau der Analyse',
          text: 'Einleitung (TATTE: Titel, Autor, Textsorte, Thema, Erscheinungsjahr) → Inhaltsangabe im Präsens → Hauptteil (Deutung, Perspektive, Sprache mit Textbelegen) → Schluss (Deutung & eigene Stellungnahme).',
        },
        tip: 'Belege jede Aussage mit Zeilenangaben in Klammern, z. B. (Z. 14) oder (vgl. Z. 20–22).',
        examples: [
          {
            title: 'Erzählperspektive erkennen',
            task: 'Bestimme die Perspektive: „Er sah auf die Uhr. Warum kam sie nicht?“',
            steps: [
              'Pronomen prüfen: „Er“ (3. Person Singular).',
              'Innensicht prüfen: Nur die Gedanken der einen Figur sind bekannt.',
              'Zuordnung: Es liegt ein personaler Erzähler vor.',
            ],
            result: 'Personale Erzählperspektive – wir erleben die Szene nah aus seiner Sicht.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Nenne drei typische Merkmale einer Kurzgeschichte.',
            solution: 'Unvermittelter Anfang, knapper Handlungszeitraum, wenige Alltagsfiguren, Wendepunkt, offener Schluss.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'In welcher Zeitform verfasst du die Inhaltsangabe in der Analyse?',
            solution: 'Im Präsens (Gegenwart); für Vorzeitiges nutzt du das Perfekt.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Erkläre im Heft die Wirkung eines offenen Schlusses auf die Leserschaft.',
            solution: 'Er regt zum Nachdenken und Weiterdeuten an; die Leserinnen und Leser müssen selbst entscheiden, wie die Geschichte ausgehen könnte.',
          },
        ],
      },
      {
        id: 'de910-3',
        number: 3,
        title: 'Gedichtanalyse & sprachliche Bilder',
        subtitle: 'Strophen, Reimschema, Metrum und Metaphern deuten',
        estimatedMinutes: 30,
        explanation: [
          'Gedichte verdichten Stimmungen und Gedanken auf kleinstem Raum. Neben dem Inhalt spielt die Form eine zentrale Rolle: Anzahl der Strophen und Verse, Reimschema (z. B. Paarreim aabb, Kreuzreim abab, umarmender Reim abba) sowie das Metrum (Jambus, Trochäus, Daktylus, Anapäst).',
          'Sprachliche Bilder wie Vergleich („wie“), Metapher (bildhafte Übertragung ohne „wie“) und Personifikation (Vermenschlichung) erzeugen Gefühle und verstärken die Aussage des lyrischen Ichs.',
        ],
        keyRule: {
          heading: 'Merksatz: Form + Inhalt = Deutung',
          text: 'Zähle Reimschema und sprachliche Mittel nie bloß auf – erkläre immer, welche Stimmung oder Wirkung sie im Zusammenhang mit dem Gedichtthema erzeugen.',
        },
        tip: 'Sprich einen Vers laut und übertrieben betont mit: „da-DUM da-DUM“ ist ein Jambus, „DUM-da DUM-da“ ein Trochäus.',
        examples: [
          {
            title: 'Stilmittel bestimmen und deuten',
            task: 'Deute den Vers: „Der Abend legt ein graues Tuch über die Stadt.“',
            steps: [
              'Bild erkennen: Der Abend wird wie ein Mensch beschrieben (Personifikation) und die Dämmerung als „graues Tuch“ (Metapher).',
              'Wirkung benennen: Die Stadt wirkt ruhig, gedämpft, vielleicht auch traurig oder müde.',
            ],
            result: 'Personifikation + Metapher erzeugen eine melancholische, stille Abendstimmung.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Ordne die Kürzel abab, aabb und abba den passenden Reimformen zu.',
            solution: 'abab = Kreuzreim, aabb = Paarreim, abba = umarmender Reim.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Unterscheide Vergleich und Metapher anhand je eines eigenen Beispiels im Heft.',
            solution: 'Vergleich nutzt „wie“ (z. B. „flink wie ein Reh“). Metapher überträgt ohne „wie“ (z. B. „ein Meer aus Lichtern“).',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Warum spricht man in Gedichten vom „lyrischen Ich“ und nicht automatisch vom Autor?',
            solution: 'Weil das Gedicht eine fiktive Sprechinstanz erschafft, deren Gefühle und Erlebnisse nicht mit der realen Person des Dichters identisch sein müssen.',
          },
        ],
      },
      {
        id: 'de910-4',
        number: 4,
        title: 'Sachtexte zusammenfassen & prüfen',
        subtitle: 'Kernaussagen filtern, Absichts- und Sprachanalyse',
        estimatedMinutes: 20,
        explanation: [
          'Sachtexte informieren, kommentieren oder wollen überzeugen. Wichtige Textsorten sind Nachricht, Bericht, Kommentar, Glosse und Rede. Bei der Texterschließung trennst du stets Fakten von Meinungen.',
          'Markiere Schlüsselbegriffe, gliedere den Text in Sinnabschnitte und gib jedem Abschnitt eine eigene Überschrift. Achte auf indirekte Rede (Konjunktiv I), wenn du Aussagen anderer wiedergibst.',
        ],
        keyRule: {
          heading: 'Konjunktiv I bei der Wiedergabe',
          text: 'Äußerungen von Personen werden sachlich und neutral mit dem Konjunktiv I wiedergegeben: „Die Autorin betont, es sei wichtig …“ – ist die Form identisch mit dem Indikativ, nutzt man den Konjunktiv II („es wären“).',
        },
        tip: 'Formuliere Zusammenfassungen immer in eigenen Worten – schreibe keine ganzen Sätze aus dem Original ab.',
        examples: [
          {
            title: 'Wörtliche in indirekte Rede umwandeln',
            task: 'Lina sagt: „Wir brauchen mehr Fahrradwege in der Stadt.“',
            steps: [
              'Anführungszeichen entfernen und Komma setzen.',
              'Pronomen anpassen („wir“ → „sie“).',
              'Konjunktiv I bilden (Plural „brauchen“ = Indikativ → Ersatz durch Konjunktiv II „bräuchten“ oder „würden brauchen“).',
            ],
            result: 'Lina sagt, sie bräuchten mehr Fahrradwege in der Stadt.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Nenne zwei informierende und zwei meinungsäußernde Sachtextsorten.',
            solution: 'Informierend: Nachricht, Bericht. Meinungsäußernd: Kommentar, Glosse (oder Leserbrief).',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Forme im Heft in indirekte Rede um: „Der Experte erklärt: ‚Das Klima erwärmt sich schneller als gedacht.‘“',
            solution: 'Der Experte erklärt, das Klima erwärme sich schneller als gedacht.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Woran erkennst du in einem Kommentar, ob eine Aussage manipulativ wirkt?',
            solution: 'An starken Werturteilen, Übertreibungen, einseitigen Beispielen, rhetorischen Fragen und dem Weglassen wichtiger Gegenargumente.',
          },
        ],
      },
      {
        id: 'de910-5',
        number: 5,
        title: 'Bewerbung & Lebenslauf',
        subtitle: 'Anschreiben fehlerfrei und überzeugend verfassen',
        estimatedMinutes: 25,
        explanation: [
          'Eine vollständige Bewerbungsmappe besteht aus Anschreiben (genau eine A4-Seite), tabellarischem Lebenslauf (antichronologisch: Neuestes oben) und Zeugniskopien bzw. Praktikumsbescheinigungen.',
          'Das Anschreiben gliedert sich in Briefkopf, Betreffzeile (ohne „Betreff:“), persönliche Anrede, Einleitung mit Motivation, Hauptteil (Stärken & Erfahrungen mit Bezug zur Stelle) und freundliche Schlussformel.',
        ],
        keyRule: {
          heading: 'Tabellarischer Lebenslauf',
          text: 'Sortiere Schulbildung und Praktika rückwärts-chronologisch (aktuellster Eintrag ganz oben). Vermeide zeitliche Lücken und prüfe Rechtschreibung, E-Mail-Adresse und Telefonnummer zweimal.',
        },
        tip: 'Streiche den Konjunktiv im Schlusssatz! Schreibe statt „Ich würde mich freuen“ selbstbewusst: „Ich freue mich über die Einladung zu einem persönlichen Gespräch.“',
        examples: [
          {
            title: 'Starker Einstieg ins Anschreiben',
            task: 'Wie vermeidest du den langweiligen Satz „Hiermit bewerbe ich mich …“?',
            steps: [
              'Konkreten Bezug herstellen (z. B. Praktikum, Webseite, Gespräch).',
              'Eigene Begeisterung für das Berufsfeld kurz benennen.',
            ],
            result: '„Beim Tag der offenen Tür in Ihrem Betrieb konnte ich bereits Einblicke in die Metallbearbeitung gewinnen – genau diese praktische Arbeit begeistert mich.“',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Was bedeutet „antichronologisch“ beim Lebenslauf?',
            solution: 'Das aktuellste Ereignis bzw. die aktuelle Schule steht ganz oben, frühere Stationen folgen darunter.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Verbessere den Satz: „Hiermit bewerbe ich mich als Mechatroniker, weil ich glaube, dass ich gut schrauben kann.“',
            solution: '„Mit großem Interesse bewerbe ich mich um einen Ausbildungsplatz als Mechatroniker, da ich bereits im Technikunterricht und in meiner Freizeit sicher mit Werkzeug arbeite.“',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Nenne drei Fehler, durch die eine Bewerbung oft sofort aussortiert wird.',
            solution: 'Rechtschreibfehler (bes. im Firmennamen), fehlender Bezug zur Stelle/Massenanschreiben, unvollständige Anlagen oder unpassende E-Mail-Adresse.',
          },
        ],
      },
      {
        id: 'de910-6',
        number: 6,
        title: 'Rhetorik & überzeugend präsentieren',
        subtitle: 'Körpersprache, Struktur und rhetorische Stilmittel',
        estimatedMinutes: 20,
        explanation: [
          'Eine gelungene Rede oder Präsentation folgt einer klaren Dramaturgie: packender Einstieg (Frage, Zahl, Erlebnis), übersichtlicher Hauptteil (maximal 3–5 Kernpunkte) und starker Schluss mit Zusammenfassung oder Appell.',
          'Neben klaren Worten wirken Stimme (Tempo, Pausen, Betonung), offene Körperhaltung und regelmäßiger Blickkontakt ins Publikum oft stärker als vollgeschriebene Folien.',
        ],
        keyRule: {
          heading: 'Regel für gute Präsentationsfolien',
          text: 'Weniger ist mehr: Nur Stichpunkte (keine ganzen Sätze), große Schrift (mind. 20 pt) und maximal eine Aussage oder Grafik pro Folie.',
        },
        tip: 'Nutze bewusste Pausen von 1–2 Sekunden nach wichtigen Aussagen – das wirkt souverän und gibt dem Publikum Zeit zum Mitdenken.',
        examples: [
          {
            title: 'Starke rhetorische Figuren',
            task: 'Ordne die Wirkung von Anapher, Klimax und rhetorischer Frage zu.',
            steps: [
              'Anapher: gleicher Satzanfang („Wir lernen. Wir üben. Wir wachsen.“) → eindringlich.',
              'Klimax: Steigerung („warm, heiß, glühend“) → baut Spannung auf.',
              'Rhetorische Frage: („Wer möchte nicht fair behandelt werden?“) → bindet Publikum ein.',
            ],
            result: 'Gezielt eingesetzt bleiben diese Sätze sofort im Kopf.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Was ist das Ziel einer rhetorischen Frage in einer Rede?',
            solution: 'Sie erwartet keine Antwort, sondern regt zum Nachdenken an und bezieht die Zuhörenden aktiv ein.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Notiere im Heft drei kurze Stichpunkte statt eines Fließtext-Satzes für eine Folie über „Solarstrom“.',
            solution: 'z. B.: • Erneuerbare Energie · • Keine CO₂-Abgase im Betrieb · • Strom vom eigenen Dach.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Erkläre, warum man sich während eines Vortrags weder hinter dem Pult verstecken noch dauernd auf die Leinwand starren sollte.',
            solution: 'Es unterbricht den Kontakt zum Publikum und wirkt unsicher. Besser ist offener Blickkontakt und kurzes Orientieren an Stichwortkarten.',
          },
        ],
      },
    ],
  },
  {
    id: 'en-book-810',
    subject: 'Englisch',
    title: 'Englisch-Lernbuch · Klasse 8–10',
    subtitle: 'Tenses, If-Clauses, Passive Voice, Reported Speech & Essays',
    gradeRange: 'Klasse 8–10',
    accentHex: '#6d28d9',
    coverDescription:
      'Das zentrale Grammatik- und Schreibbuch für Klasse 8 bis 10: Alle wichtigen Zeiten, Satzstrukturen und Textformen übersichtlich erklärt – mit Beispielen, Übungen fürs Heft und Lösungen.',
    editionNote: 'Schulausgabe · Reines Lernbuch (nicht zum Reinschreiben)',
    chapters: [
      {
        id: 'en810-1',
        number: 1,
        title: 'Present Perfect vs. Simple Past',
        subtitle: 'Wann man „have done“ und wann „did“ benutzt',
        estimatedMinutes: 25,
        explanation: [
          'Das Simple Past nutzt du für abgeschlossene Handlungen zu einem festgelegten Zeitpunkt in der Vergangenheit (Signalwörter: yesterday, last week, in 2022, two days ago).',
          'Das Present Perfect verbindet die Vergangenheit mit der Gegenwart: Das Ergebnis zählt jetzt, oder die Handlung dauert noch an (Signalwörter: already, just, yet, ever, never, since, for).',
        ],
        keyRule: {
          heading: 'Bildung & Signalwörter',
          text: 'Present Perfect: have / has + 3. Verbform (past participle). „since“ steht vor einem Zeitpunkt (since 2020), „for“ vor einer Zeitspanne (for three years).',
          formula: 'have/has + V3   vs.   V2 (oder -ed)',
        },
        tip: 'Sobald ein genaues Datum oder „yesterday / last …“ im Satz steht, musst du fast immer das Simple Past verwenden!',
        examples: [
          {
            title: 'Den Unterschied direkt sehen',
            task: 'Vergleiche: „I lost my key.“ vs. „I have lost my key.“',
            steps: [
              'Simple Past: Der Verlust ist ein vergangenes Ereignis (vielleicht habe ich ihn schon wiedergefunden).',
              'Present Perfect: Der Verlust wirkt jetzt nach – ich komme gerade nicht in die Wohnung!',
            ],
            result: 'Bezug zum Jetzt → Present Perfect; abgeschlossener Punkt → Simple Past.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Entscheide: since oder for? (a) ___ 2019 · (b) ___ five months · (c) ___ Monday.',
            solution: '(a) since 2019 · (b) for five months · (c) since Monday.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Setze im Heft richtig ein: „She ____ (live) in Berlin since 2021, but she ____ (visit) London last summer.“',
            solution: 'has lived … visited.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Übersetze: „Hast du jemals ein echtes Känguru gesehen?“',
            solution: 'Have you ever seen a real kangaroo?',
          },
        ],
      },
      {
        id: 'en810-2',
        number: 2,
        title: 'Past Progressive & „used to“',
        subtitle: 'Parallele Abläufe und frühere Gewohnheiten ausdrücken',
        estimatedMinutes: 20,
        explanation: [
          'Das Past Progressive (was/were + -ing) zeigt, was zu einem bestimmten Zeitpunkt in der Vergangenheit gerade im Gange war – oder was durch eine plötzliche Handlung im Simple Past unterbrochen wurde.',
          'Mit „used to + Infinitiv“ beschreibst du frühere Gewohnheiten oder Zustände, die heute nicht mehr gelten: „I used to walk to school.“',
        ],
        keyRule: {
          heading: 'Lange Handlung vs. Unterbrechung',
          text: 'Hinter „while“ steht meistens das Past Progressive (Hintergrundhandlung), hinter „when“ oft das Simple Past (plötzliches Ereignis).',
          formula: 'was/were + V-ing   +   when + Simple Past',
        },
        tip: 'In Verneinungen und Fragen mit „use to“ fällt das -d weg: „Did you use to play chess?“ / „I didn’t use to like tea.“',
        examples: [
          {
            title: 'Zwei Handlungen verbinden',
            task: 'Bilde einen Satz aus: (read a book) / (phone ring).',
            steps: [
              'Längere Handlung: I was reading a book.',
              'Plötzliche Unterbrechung: when the phone rang.',
            ],
            result: 'I was reading a book when the phone rang.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Ergänze was oder were: „We ___ watching a movie when you called.“',
            solution: 'were',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Setze richtig ein: „While Tom ___ (cook), Sarah ___ (drop) a glass.“',
            solution: 'was cooking … dropped.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Schreibe im Heft zwei Sätze mit „used to“ über Dinge, die du in der Grundschule getan hast.',
            solution: 'Beispiel: I used to play on the playground every day. I didn’t use to have a smartphone.',
          },
        ],
      },
      {
        id: 'en810-3',
        number: 3,
        title: 'Conditional Sentences (If-Clauses 1–3)',
        subtitle: 'Bedingungssätze sicher unterscheiden und bilden',
        estimatedMinutes: 30,
        explanation: [
          'Typ I beschreibt reale, wahrscheinliche Bedingungen (Gegenwart/Zukunft). Typ II drückt unwahrscheinliche oder vorgestellte Situationen in der Gegenwart aus. Typ III blickt auf die Vergangenheit zurück – es ist bereits zu spät, etwas zu ändern.',
        ],
        keyRule: {
          heading: 'Die 3 Typen auf einen Blick',
          text: 'Typ I: if + Simple Present → will + Infinitiv. Typ II: if + Simple Past → would + Infinitiv. Typ III: if + Past Perfect → would have + V3.',
          formula: 'Nie „will“ oder „would“ in den normalen If-Teil!',
        },
        tip: 'Merksatz für Deutsche: „If and would macht den Satz kaputt!“',
        examples: [
          {
            title: 'Denselben Gedanken in allen 3 Typen',
            task: 'Vergleiche die drei Formen mit „study / pass the test“.',
            steps: [
              'Typ I (real): If you study, you will pass the test.',
              'Typ II (vorgestellt): If you studied, you would pass the test.',
              'Typ III (vergangen): If you had studied, you would have passed the test.',
            ],
            result: 'Die Verbformen zeigen sofort, wie realistisch oder vergangen die Bedingung ist.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Welcher Typ ist: „If it rains tomorrow, we will stay inside.“?',
            solution: 'Typ I (real / wahrscheinlich).',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Ergänze Typ II: „If I ___ (have) more time, I ___ (learn) Spanish.“',
            solution: 'had … would learn.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Bilde Typ III: „If we ___ (leave) earlier, we ___ (not miss) the bus.“',
            solution: 'had left … would not (wouldn’t) have missed.',
          },
        ],
      },
      {
        id: 'en810-4',
        number: 4,
        title: 'Passive Voice (Das Passiv)',
        subtitle: 'Wenn die Handlung wichtiger ist als die handelnde Person',
        estimatedMinutes: 25,
        explanation: [
          'Im Passiv rückt das Objekt des Aktivsatzes an den Anfang und wird zum neuen Subjekt. So betonst du, was geschieht – besonders typisch in Nachrichten, Erklärungen und wissenschaftlichen Texten.',
          'Die Zeitform steckt immer im Hilfsverb „to be“; das Vollverb steht konstant in der 3. Form (past participle). Mit „by + Person“ nennst du bei Bedarf den Verursacher.',
        ],
        keyRule: {
          heading: 'Passiv-Formel',
          text: 'Simple Present: am/is/are + V3 · Simple Past: was/were + V3 · Present Perfect: have/has been + V3 · will-Future: will be + V3.',
          formula: 'Passive = to be (in der richtigen Zeit) + V3',
        },
        tip: 'Streich erst die Frage „Wer tut es?“ – mach aus dem Wen/Was (Objekt) den neuen Satzanfang!',
        examples: [
          {
            title: 'Aktiv in Passiv umwandeln',
            task: 'Aktiv: „Workers built this bridge in 1920.“',
            steps: [
              'Zeit erkennen: built → Simple Past.',
              'Objekt vorziehen: This bridge …',
              'Passiv bilden: was built (in 1920).',
            ],
            result: 'This bridge was built in 1920 (by workers).',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Forme ins Passiv um: „They speak English here.“',
            solution: 'English is spoken here.',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Forme ins Passiv um: „Someone stole my bike yesterday.“',
            solution: 'My bike was stolen yesterday.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Forme ins Passiv um: „The team will finish the project next week.“',
            solution: 'The project will be finished next week (by the team).',
          },
        ],
      },
      {
        id: 'en810-5',
        number: 5,
        title: 'Reported Speech (Indirekte Rede)',
        subtitle: 'Aussagen anderer mit Backshift richtig wiedergeben',
        estimatedMinutes: 25,
        explanation: [
          'Wenn das Einleitungsverb in der Vergangenheit steht (he said, she told me), verschieben sich die Zeiten in der Regel eine Stufe nach hinten (Backshift): Present → Past, Past → Past Perfect, will → would, can → could.',
          'Außerdem musst du Pronomen sowie Zeit- und Ortsangaben anpassen (now → then, today → that day, here → there, tomorrow → the next day).',
        ],
        keyRule: {
          heading: 'say vs. tell',
          text: 'Nach „tell“ folgt immer ein Personenobjekt („She told me that …“). Nach „say“ steht entweder direkt der Satz oder „to + Person“ („She said to me that …“).',
        },
        tip: 'Bei Fragen in der indirekten Rede gilt die normale Aussagesatz-Reihenfolge (Subjekt vor Verb) – kein „do/does/did“!',
        examples: [
          {
            title: 'Aussagesatz umwandeln',
            task: 'Direct: Mia said, “I will call you tomorrow.”',
            steps: [
              'Pronomen ändern: I → she, you → me.',
              'Zeit verschieben: will → would.',
              'Zeitangabe ändern: tomorrow → the next day.',
            ],
            result: 'Mia said (that) she would call me the next day.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Ergänze said oder told: „Ben ___ me that he was tired.“',
            solution: 'told',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Wandle um: Tom said, “I am watching a film now.”',
            solution: 'Tom said (that) he was watching a film then.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Wandle die Frage um: She asked, “Where do you live?”',
            solution: 'She asked where I lived.',
          },
        ],
      },
      {
        id: 'en810-6',
        number: 6,
        title: 'Comment & Essay Writing',
        subtitle: 'Struktur, Linking Words und starke Argumente auf Englisch',
        estimatedMinutes: 25,
        explanation: [
          'Ein guter englischer Comment oder Essay hat eine klare Dreiteilung: Introduction (Thema einführen & These), Main Body (Pro/Kontra in klaren Absätzen mit Beispielen) und Conclusion (Fazit & eigene Meinung).',
          'Linking Words verbinden deine Gedanken flüssig und sorgen für professionellen Stil – sie sind das wichtigste Werkzeug für bessere Aufsatznoten.',
        ],
        keyRule: {
          heading: 'Wichtige Linking Words',
          text: 'Reihenfolge: First of all, Moreover, Furthermore, Finally. Kontrast: However, On the one hand … on the other hand, Although. Fazit: In conclusion, To sum up.',
        },
        tip: 'Vermeide Wiederholungen von „good“, „bad“ oder „nice“ – nutze präzisere Wörter wie „beneficial“, „harmful“, „convincing“ oder „effective“.',
        examples: [
          {
            title: 'Absatz mit PEEL-Struktur',
            task: 'Baue ein Argument für weniger Plastikmüll auf.',
            steps: [
              'Point: Reducing plastic protects our oceans.',
              'Explain: Plastic takes hundreds of years to break down and harms sea animals.',
              'Example: For instance, reusable bottles already replace millions of single-use ones.',
              'Link: Therefore, small daily habits make a real difference.',
            ],
            result: 'Klar strukturiert, überzeugend und leicht lesbar.',
          },
        ],
        exercises: [
          {
            label: '1.',
            level: 'Leicht',
            prompt: 'Nenne drei englische Wörter für „jedoch / allerdings“ oder „außerdem“.',
            solution: 'z. B. However (jedoch), Moreover / Furthermore / In addition (außerdem).',
          },
          {
            label: '2.',
            level: 'Mittel',
            prompt: 'Verbinde beide Sätze mit „although“: „It was raining. We went for a walk.“',
            solution: 'Although it was raining, we went for a walk.',
          },
          {
            label: '3.',
            level: 'Knobeln',
            prompt: 'Schreibe im Heft eine 3-Satz-Einleitung zum Thema „Should homework be banned?“.',
            solution: 'Muster: Nowadays, many students spend hours on homework after school. While some argue it helps to revise lessons, others believe it causes too much stress. In this comment, I will discuss both sides and give my opinion.',
          },
        ],
      },
    ],
  },
];
