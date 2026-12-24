import { TopicPackSpec } from './subjectTopicPacksTypes';

export const TOPIC_PACKS_DETECTIVE: TopicPackSpec[] = [
  {
    id: 'det-01-klassenpokal',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 5–7',
    title: 'Fall 1: Der verschwundene Klassenpokal',
    subtitle: 'Alibi-Check, Uhrzeiten & Spuren im Schulhaus',
    description:
      'Der Wanderpokal der 6b verschwindet in der großen Pause. Prüfe vier Alibis, vergleiche Uhrzeiten und finde den wahren Täter anhand der Spuren.',
    accentHex: '#334155',
    objectives: [
      'Alibis und Uhrzeiten systematisch miteinander vergleichen',
      'Körperliche Spuren (Handschuh, Kreidestaub) logisch zuordnen',
      'Einen begründeten Täterbericht mit Beweiskette formulieren',
    ],
    merksatz:
      'Tatzeit: 10:05–10:15 Uhr im 2. Stock (Klasse 6b). Spuren: ein linker schwarzer Fahrradhandschuh auf dem Fensterbrett und grüne Kreidespuren im Flur. Wer ein lückenloses Alibi hat, scheidet aus.',
    cloze: {
      title: 'Ermittlungsbericht zum Klassenpokal',
      text: 'Der Pokal verschwand zwischen 10:05 Uhr und ___ Uhr. Auf dem Fensterbrett lag ein linker schwarzer ___. Mia war die ganze Pause im ___. Jonas wurde durch einen ___ um 10:08 Uhr in der Bücherei bestätigt. Tarik kaufte um 10:09 Uhr etwas am ___. Nur ___ hat für die Tatzeit kein Alibi.',
      words: ['10:15', 'Fahrradhandschuh', 'Sekretariat', 'Ausleihstempel', 'Kiosk', 'Lukas'],
      solution:
        '10:15 · Fahrradhandschuh · Sekretariat · Ausleihstempel · Kiosk · Lukas',
    },
    mc: {
      prompt: 'Wer hat den Klassenpokal aus der 6b mitgenommen?',
      options: [
        'Mia (im Sekretariat)',
        'Jonas (in der Bücherei)',
        'Lukas (verließ den Sportplatz um 10:04 Uhr)',
        'Tarik (am Kiosk im Erdgeschoss)',
      ],
      correctIndex: 2,
      solution:
        'Lukas ist der Täter: Er verließ den Sportplatz um 10:04 Uhr „wegen seiner Handschuhe“, kehrte erst um 10:17 Uhr zurück, vermisst genau einen schwarzen Fahrradhandschuh und hatte grünen Kreidestaub an den Schuhen.',
    },
    trueFalse: {
      prompt: 'Prüfe die Zeugenaussagen und Spuren. Kreuze richtig (R) oder falsch (F) an.',
      items: [
        {
          statement: 'Der Sportlehrer Herr Braun bestätigt, dass Lukas von 10:00 bis 10:20 Uhr durchgängig auf dem Platz war.',
          isTrue: false,
        },
        {
          statement: 'Jonas kann sein Alibi durch zwei Ausleihstempel (10:08 und 10:14 Uhr) belegen.',
          isTrue: true,
        },
        {
          statement: 'Der Kiosk liegt direkt neben dem Klassenzimmer der 6b im 2. Stock.',
          isTrue: false,
        },
        {
          statement: 'Der zurückgelassene Fahrradhandschuh liefert einen wichtigen Hinweis auf den Täter.',
          isTrue: true,
        },
      ],
    },
    matching: {
      prompt: 'Ordne jede verdächtige Person ihrem Alibi oder Beweisstück zu.',
      pairs: [
        { left: 'Mia', right: '10:00–10:20 Uhr durchgehend im Sekretariat (bestätigt)' },
        { left: 'Jonas', right: 'Ausleihstempel um 10:08 und 10:14 Uhr in der Bücherei' },
        { left: 'Tarik', right: 'Kiosk-Quittung um 10:09 Uhr im Erdgeschoss' },
        { left: 'Lukas', right: '10:04–10:17 Uhr ohne Alibi, schwarzer Fahrradhandschuh fehlt' },
      ],
    },
    openTasks: [
      {
        title: 'Tatzeitfenster eingrenzen',
        prompt:
          'Die 6b ging um 10:05 Uhr in die Pause und schloss ab. Um 10:15 Uhr kam die Lehrerin zurück und der Pokal fehlte.\nWie viele Minuten hatte der Täter genau? Wer war in genau dieser Zeit unbeobachtet?',
        solution:
          'Tatzeitfenster: 10 Minuten (10:05–10:15 Uhr). Nur Lukas war von 10:04 bis 10:17 Uhr (13 Minuten) unbeobachtet.',
        expectation: 'Berechnet 10 Minuten Zeitfenster korrekt und benennt Lukas’ Lücke (10:04–10:17 Uhr).',
        points: 3,
        isCalc: true,
        afb: 'AFB I',
      },
      {
        title: 'Ausschlussverfahren',
        prompt:
          'Erkläre für Mia, Jonas und Tarik jeweils in einem kurzen Satz, warum sie den Pokal nicht genommen haben können.',
        solution:
          'Mia: Sekretärin Frau Klein bestätigt durchgehende Anwesenheit.\nJonas: Zwei Ausleihstempel (10:08/10:14) plus Sichtung durch Frau Berg.\nTarik: Kiosk-Quittung um 10:09 Uhr im Erdgeschoss, weit weg vom 2. Stock.',
        expectation: 'Drei klare Ausschlussgründe mit Zeit-/Ortsbezug.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Die fehlende Ausrede prüfen',
        prompt:
          'Lukas sagt: „Ich war wegen meiner Handschuhe nur 2 Minuten drin.“\nWarum widerspricht das der Aussage von Herrn Braun?',
        solution:
          'Herr Braun sagt, Lukas ging um 10:04 Uhr und kam erst um 10:17 Uhr zurück — das sind 13 Minuten, nicht 2 Minuten. Außerdem fehlt genau sein linker schwarzer Fahrradhandschuh.',
        expectation: 'Berechnet 13 Minuten Differenz und erkennt den Widerspruch.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Abschlussbericht für die Polizei',
        prompt:
          'Verfasse einen kurzen Ermittlungsbericht (4–5 Sätze): Wer ist der Täter, welche drei Beweise überführen ihn und wo sollte man nach dem Pokal suchen?',
        solution:
          'Lukas ist überführt: fehlendes Alibi (10:04–10:17 Uhr), linker schwarzer Fahrradhandschuh auf dem Fensterbrett der 6b und grüner Kreidestaub an den Schuhen. Suchort: sein Spind, Sporttasche oder Fahrradkorb.',
        expectation: 'Logisch aufgebaute Beweiskette mit drei Indizien und sinnvollem Suchort.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann ein Tatzeitfenster genau berechnen.',
      'Ich erkenne Widersprüche in Zeugenaussagen.',
      'Ich kann Verdächtige anhand von Alibis ausschließen.',
      'Ich kann eine Beweiskette klar aufschreiben.',
    ],
  },
  {
    id: 'det-02-geheimcode-schliessfach',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 5–8',
    title: 'Fall 2: Geheimcode im Schließfach',
    subtitle: 'Zahlen-Alphabet, Caesar-Chiffre & Schloss-Code',
    description:
      'Vor dem offenen Schließfach liegt ein verschlüsselter Zettel. Knacke den Zahlencode, die Caesar-Botschaft und das 3-stellige Zahlenschloss!',
    accentHex: '#1e3a8a',
    objectives: [
      'Zahlen-Buchstaben-Codes (A=1 … Z=26) sicher entschlüsseln',
      'Eine einfache Caesar-Verschiebung (+1) rückwärts knacken',
      'Hinweise aus Lösungswörtern zu einem Zahlenschloss-Code kombinieren',
    ],
    merksatz:
      'Code-Tabelle: A=1, B=2, C=3, D=4, E=5, F=6, G=7, H=8, I=9, J=10, K=11, L=12, M=13, N=14, O=15, P=16, Q=17, R=18, S=19, T=20, U=21, V=22, W=23, X=24, Y=25, Z=26.',
    cloze: {
      title: 'Regeln der Geheimschrift',
      text: 'Beim Zahlencode steht A für ___ und Z für ___. Der Buchstabe S entspricht der Zahl ___. Bei einer Caesar-Verschiebung (+1) liest man jeden Buchstaben einen Platz ___, sodass aus B wieder ___ wird. So entsteht das Lösungswort ___.',
      words: ['1', '26', '19', 'zurück', 'A', 'SPORTHALLE'],
      solution: '1 · 26 · 19 · zurück · A · SPORTHALLE',
    },
    mc: {
      prompt: 'Wie lautet der richtige 3-stellige Code für das Zahlenschloss?',
      options: ['4 - 7 - 2', '3 - 8 - 1', '5 - 6 - 2', '4 - 6 - 3'],
      correctIndex: 0,
      solution:
        'Vokale in SONNENBRILLE (O, E, I, E) = 4. Position von G im Alphabet = 7. Anzahl der L in SPORTHALLE = 2. Code: 4-7-2.',
    },
    trueFalse: {
      prompt: 'Prüfe die entschlüsselten Angaben. Richtig (R) oder falsch (F)?',
      items: [
        { statement: 'Im Zahlen-Alphabet steht 14 für den Buchstaben N.', isTrue: true },
        { statement: 'Bei Caesar (+1) wird aus dem Klartextwort TOR das Geheimwort UQS.', isTrue: false },
        { statement: 'Die Zahl 12 steht im Alphabet für den Buchstaben L.', isTrue: true },
        { statement: 'Im Wort SONNENBRILLE kommen genau 4 Vokale vor.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Verbinde jede Zahlencode-Folge mit dem richtigen deutschen Wort.',
      pairs: [
        { left: '19 - 15 - 14 - 14 - 5', right: 'SONNE' },
        { left: '2 - 18 - 9 - 12 - 12 - 5', right: 'BRILLE' },
        { left: '19 - 3 - 8 - 12 - 15 - 19 - 19', right: 'SCHLOSS' },
        { left: '16 - 1 - 21 - 19 - 5', right: 'PAUSE' },
      ],
    },
    openTasks: [
      {
        title: 'Geheimzettel 1: Zahlencode knacken',
        prompt:
          'Entschlüssle folgende Nachricht (A=1 … Z=26):\n19 - 15 - 14 - 14 - 5 - 14 - 2 - 18 - 9 - 12 - 12 - 5\nSchreibe unter jede Zahl den passenden Buchstaben.',
        solution:
          '19=S, 15=O, 14=N, 14=N, 5=E, 14=N, 2=B, 18=R, 9=I, 12=L, 12=L, 5=E → Lösungswort: SONNENBRILLE.',
        expectation: 'Alle 12 Buchstaben korrekt zugeordnet.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Geheimzettel 2: Caesar-Geheimschrift (+1)',
        prompt:
          'Jeder Buchstabe wurde im Alphabet um 1 Stelle nach rechts verschoben (A→B, B→C …). Lies 1 Stelle zurück:\nTQPSUIBMMF\nWo befindet sich der Gegenstand?',
        solution:
          'T→S, Q→P, P→O, S→R, U→T, I→H, B→A, M→L, M→L, F→E → Lösungswort: SPORTHALLE.',
        expectation: 'Entschlüsselt alle 10 Buchstaben fehlerfrei zu SPORTHALLE.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Zahlenschloss öffnen',
        prompt:
          'Berechne den 3-stelligen Schloss-Code:\n• 1. Ziffer: Anzahl der Vokale (A, E, I, O, U) in SONNENBRILLE\n• 2. Ziffer: Position des Buchstabens G im Alphabet\n• 3. Ziffer: Anzahl der L im Wort SPORTHALLE',
        solution:
          '1. Ziffer: O, E, I, E → 4.\n2. Ziffer: G → 7.\n3. Ziffer: zwei L → 2.\nSchloss-Code: 4-7-2.',
        expectation: 'Alle drei Ziffern mit Begründung korrekt ermittelt.',
        points: 4,
        isCalc: true,
        afb: 'AFB II',
      },
      {
        title: 'Eigene Nachricht verschlüsseln',
        prompt:
          'Der Zettel „TQPSUIBMMF“ steckte in Noras Federmappe, und vor dem Schließfach lag ein abgebrochener Sonnenbrillen-Bügel.\n1) Erkläre kurz, wer die Nachricht gelegt hat.\n2) Verschlüssle das Wort „FACH“ im Zahlencode UND in Caesar (+1).',
        solution:
          '1) Nora hat den Hinweis hinterlassen (ihre Sonnenbrille hatte den fehlenden Bügel, und der Zettel war bei ihr).\n2) FACH → Zahlencode: 6-1-3-8; Caesar (+1): GBDI.',
        expectation: 'Täterhinweis korrekt begründet; beide Chiffrierungen richtig.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann Zahlen in Buchstaben (A=1 bis Z=26) umwandeln.',
      'Ich kann eine Caesar-Verschiebung rückwärts lesen.',
      'Ich kann Hinweise zu einem Zahlencode kombinieren.',
      'Ich kann selbst ein Wort sicher verschlüsseln.',
    ],
  },
  {
    id: 'det-03-schulbibliothek',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 5–8',
    title: 'Fall 3: Der Diebstahl in der Schulbibliothek',
    subtitle: 'Schuhabdrücke, Lesezeichen & abgerissene Seite',
    description:
      'Ein wertvoller Comic verschwand am Donnerstag zwischen 13:15 und 13:30 Uhr aus der Bibliothek. Kombiniere Fußspur, Profil, Alibi und Seitenfund!',
    accentHex: '#7c2d12',
    objectives: [
      'Physische Indizien (Schuhgröße, Profil, Tatzeit) exakt abgleichen',
      'Ein echtes ärztliches Alibi von einer schwachen Ausrede unterscheiden',
      'Seitenangaben aus dem Tatortprotokoll nachrechnen',
    ],
    merksatz:
      'Spurenlage am Regal: Schuhgröße 39 mit Sternenprofil, rotes Lesezeichen mit Eselsohr, abgerissene Ecke von Seite 142. Tatzeit: Donnerstag, 13:15–13:30 Uhr. Zeugin sah um 13:22 Uhr jemanden mit rotem Rucksack fliehen.',
    cloze: {
      title: 'Spurenkarte aus der Bibliothek',
      text: 'Am Regal fanden die Ermittler einen Abdruck in Größe ___ mit ___. Außerdem lag dort ein ___ Lesezeichen mit Eselsohr. Emma scheidet aus, weil sie beim ___ war. Der Dieb verließ den Raum um ___ Uhr mit einem roten Rucksack.',
      words: ['39', 'Sternenprofil', 'rotes', 'Zahnarzt', '13:22'],
      solution: '39 · Sternenprofil · rotes · Zahnarzt · 13:22',
    },
    mc: {
      prompt: 'Wer hat den Comic aus der Bibliothek gestohlen?',
      options: [
        'Ben (Gr. 42, Streifenprofil, Turnhalle)',
        'Emma (Gr. 39, Sternenprofil, Zahnarzt-Attest 13:10–13:45)',
        'Felix (Gr. 39, Sternenprofil, Ecke von S. 142 in der Federmappe)',
        'Hannah (Gr. 37, Wellenprofil, Mensa)',
      ],
      correctIndex: 2,
      solution:
        'Felix passt zu allen Spuren: Schuhgröße 39 mit Sternenprofil, kein bestätigtes Alibi, sein rotes Lesezeichen fehlt seit Donnerstag und die Ecke von Seite 142 lag in seiner Federmappe.',
    },
    trueFalse: {
      prompt: 'Bewerte die Ermittlungshinweise mit richtig (R) oder falsch (F).',
      items: [
        { statement: 'Emma hat zwar das passende Schuhprofil, aber ein wasserdichtes Alibi.', isTrue: true },
        { statement: 'Bens Schuhe mit Größe 42 und Streifenprofil passen zum Abdruck.', isTrue: false },
        { statement: 'Ein Alibi ohne Zeugen („ich war zu Hause“) reicht als Entlastung allein nicht aus.', isTrue: true },
        { statement: 'Hannah saß zur Tatzeit nachweislich in der Mensa.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Ordne jedes Indiz der passenden Person oder Aussage zu.',
      pairs: [
        { left: 'Zahnarzt-Terminzettel (13:10–13:45)', right: 'Emma ist trotz Schuhgröße 39 entlastet' },
        { left: 'Abgerissene Ecke von Seite 142', right: 'Steckte in Felix’ Federmappe' },
        { left: 'Wellenprofil in Größe 37', right: 'Hannahs Schuhe passen nicht zur Spur' },
        { left: 'Streifenprofil in Größe 42', right: 'Bens Schuhe sind zu groß' },
      ],
    },
    openTasks: [
      {
        title: 'Spuren-Steckbrief ausfüllen',
        prompt:
          'Erstelle eine kurze Tabelle mit den Spalten: Person | Größe | Profil | Alibi | Passt? (für Ben, Emma, Felix, Hannah).',
        solution:
          'Ben: 42 | Streifen | Turnhalle | Nein.\nEmma: 39 | Sterne | Zahnarzt-Attest | Nein (Alibi!).\nFelix: 39 | Sterne | keins („zu Hause“) | Ja.\nHannah: 37 | Wellen | Mensa | Nein.',
        expectation: 'Vollständige, übersichtliche Gegenüberstellung aller vier Personen.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Die fehlenden Comic-Seiten',
        prompt:
          'Der Comic hat 200 Seiten. Auf Seite 142 fehlt die Ecke. Der Täter liest von Seite 142 noch 19 weitere Seiten.\nBei welcher Seite legt er das rote Lesezeichen ein? Wie viele Seiten bleiben bis zum Ende?',
        solution:
          '142 + 19 = Seite 161. Bis zum Ende bleiben: 200 − 161 = 39 Seiten.',
        expectation: 'Rechnet 161 und 39 korrekt aus.',
        points: 3,
        isCalc: true,
        afb: 'AFB I',
      },
      {
        title: 'Warum eine falsche Fährte?',
        prompt:
          'Erkläre, warum Emma im ersten Moment verdächtig wirkte — und warum ein guter Detektiv niemals nach nur einem Hinweis urteilt.',
        solution:
          'Emma hat dieselbe Schuhgröße (39) und dasselbe Sternenprofil wie der Abdruck. Ein einzelnes Indiz reicht nicht aus: Erst das fehlende Alibi und die Ecke von Seite 142 beweisen Felix’ Schuld.',
        expectation: 'Erkennt Emma als falsche Fährte und begründet sorgfältige Beweisprüfung.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Verhörfrage formulieren',
        prompt:
          'Schreibe drei gezielte Verhörfragen an Felix auf, mit denen du ihn freundlich, aber klar mit den Beweisen konfrontierst.',
        solution:
          'Beispiel: 1) „Wo genau warst du am Donnerstag um 13:22 Uhr, und wer kann das bestätigen?“ 2) „Wo ist dein rotes Lesezeichen mit dem Eselsohr?“ 3) „Wie kommt die Ecke von Seite 142 in deine Federmappe?“',
        expectation: 'Drei konkrete Fragen mit Bezug auf Alibi und Sachbeweise.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann Verdächtige in einer Tabelle vergleichen.',
      'Ich unterscheide bestätigte Alibis von unbestätigten Behauptungen.',
      'Ich falle nicht auf falsche Fährten rein.',
    ],
  },
  {
    id: 'det-04-pause-kekse',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 5–7',
    title: 'Fall 4: Wer hat die Pause-Kekse gegessen?',
    subtitle: 'Krümelspur, Tintenfleck & Zeugen-Widerspruch',
    description:
      'In der 2. großen Pause (11:30–11:50 Uhr) wurde die Keksdose auf dem Lehrerpult geleert. Folge der Krümelspur und finde den Widerspruch!',
    accentHex: '#b45309',
    objectives: [
      'Mehrere Sachindizien (Tinte, Büroklammer, Armband, Sitzplatz) verknüpfen',
      'Den Widerspruch zwischen zwei Aussagen aufdecken',
      'Eine knappe, faire Begründung schreiben',
    ],
    merksatz:
      'Spuren am Lehrerpult: Krümelspur bis Reihe 3 (Platz links), blaue Tinte auf dem Dosendeckel, eine gelbe Büroklammer auf dem Boden und ein weißer Faden von einem Stoffarmband.',
    cloze: {
      title: 'Tatort Klassenzimmer',
      text: 'Die Krümel führen bis in Reihe ___ auf den linken Platz. Auf dem Deckel klebte ___ Tinte. Auf dem Boden lag eine ___ Büroklammer. Tom sah ___ um 11:38 Uhr direkt vor der noch halb vollen ___.',
      words: ['3', 'blaue', 'gelbe', 'Sina', 'Dose'],
      solution: '3 · blaue · gelbe · Sina · Dose',
    },
    mc: {
      prompt: 'Welche Aussage deckt den Täter eindeutig auf?',
      options: [
        'Mila schreibt mit Bleistift und trug ein rotes Armband.',
        'Leon war draußen an der Tischtennisplatte.',
        'Sina behauptet, das Zimmer nicht betreten zu haben — Tom sah sie aber um 11:38 Uhr vor der Dose.',
        'Tom saß in Reihe 3 rechts und aß sein Pausenbrot.',
      ],
      correctIndex: 2,
      solution:
        'Sinas Aussage widerspricht Toms Beobachtung. Zudem passen ihr Sitzplatz (Reihe 3 links), ihr ausgelaufener blauer Füller, ihr weißes Armband und ihre gelben Büroklammern genau zu den Spuren.',
    },
    trueFalse: {
      prompt: 'Kreuze an, ob jede Aussage laut Akte stimmt (R) oder nicht (F).',
      items: [
        { statement: 'Mila schreibt im Unterricht mit einem blauen Füller.', isTrue: false },
        { statement: 'Die Keksdose war um 11:38 Uhr laut Tom noch halb voll.', isTrue: true },
        { statement: 'Leon sitzt in Reihe 3 links.', isTrue: false },
        { statement: 'Gegen Sina sprechen vier Sachspuren plus eine Zeugenaussage.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Verbinde jedes Beweisstück mit der passenden Spur.',
      pairs: [
        { left: 'Krümelspur', right: 'Endet bei Reihe 3, Platz links (Sina)' },
        { left: 'Blaue Tinte am Deckel', right: 'Sinas Füller ist morgens ausgelaufen' },
        { left: 'Gelbe Büroklammer', right: 'Sina sammelt genau diese Klammern' },
        { left: 'Weißer Stofffaden', right: 'Passt zu Sinas weißem Armband' },
      ],
    },
    openTasks: [
      {
        title: 'Vier Spuren zählen',
        prompt: 'Liste alle vier Spuren am Lehrerpult auf und erkläre jeweils, warum sie auf Sina hinweisen.',
        solution:
          '1) Krümelspur → führt zu ihrem Platz (Reihe 3 links). 2) Blaue Tinte → ihr Füller lief morgens aus. 3) Gelbe Büroklammer → genau ihre Sorte. 4) Weißer Faden → passt zu ihrem weißen Armband.',
        expectation: 'Alle vier Spuren korrekt zugeordnet.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Die Lüge entlarven',
        prompt: 'Vergleiche Sinas Aussage mit Toms Beobachtung. Worin liegt genau der Widerspruch?',
        solution:
          'Sina behauptet: „Ich habe das Klassenzimmer in der Pause gar nicht betreten.“ Tom sagt dagegen, er habe Sina um 11:38 Uhr direkt vor der noch halb vollen Keksdose stehen sehen.',
        expectation: 'Zitat-/sinngemäßer Vergleich mit Uhrzeit 11:38 Uhr.',
        points: 3,
        afb: 'AFB II',
      },
      {
        title: 'Gegenprobe bei den anderen',
        prompt: 'Schreibe zu Mila, Leon und Tom auf, welches Schreibgerät sie nutzen — warum scheidet jeder beim Tinten-Indiz aus?',
        solution:
          'Mila: Bleistift. Leon: schwarzer Gelstift. Tom: grüner Filzstift. Keiner von ihnen hatte blaue Tinte an den Fingern.',
        expectation: 'Alle drei Schreibgeräte korrekt genannt.',
        points: 3,
        afb: 'AFB I',
      },
      {
        title: 'Faires Ende finden',
        prompt:
          'Schlag vor, wie die Klasse den Fall ohne Streit und fair klären kann (z. B. Wiedergutmachung, Entschuldigung).',
        solution:
          'Individuelle sinnvolle Lösung, z. B.: ruhiges Gespräch mit Sina, ehrliche Entschuldigung, neue Packung Kekse für die Klasse teilen und beim nächsten Mal vorher fragen.',
        expectation: 'Konstruktiver, realistischer Lösungsvorschlag.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich finde alle Spuren in einem kurzen Falltext.',
      'Ich erkenne Widersprüche zwischen zwei Zeugen.',
      'Ich kann ein faires Gespräch nach einem Fehler vorschlagen.',
    ],
  },
  {
    id: 'det-05-fahrrad',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 6–9',
    title: 'Fall 5: Rätsel um das verschwundene Fahrrad',
    subtitle: 'Schulhof-Karte, Kamerazeit & Wegzeit-Rechnung',
    description:
      'Am Freitag um 15:05 Uhr verschwindet ein rotes Mountainbike vom Fahrradständer Nord. Prüfe Tor-Kamera, Wegzeiten und einen Jackenfetzen!',
    accentHex: '#0f766e',
    objectives: [
      'Fahrt- und Gehzeiten exakt zu einem Ablaufplan zusammensetzen',
      'Kameradaten nutzen, um Fluchtwege auszuschließen',
      'Aussagen anhand von Zeitrechnungen widerlegen',
    ],
    merksatz:
      'Fakten: Diebstahl am Fahrradständer Nord um 15:05 Uhr. Südtor-Kamera (15:00–15:25 Uhr): kein rotes Rad! Am Osttor-Zaun: ein Fetzen graue Regenjacke. Mit dem Rad: Nord → Osttor = 2 Min., Osttor → Bäcker = 6 Min. Zu Fuß: Nord → Osttor = 6 Min. Zeugin sieht das rote Rad um 15:13 Uhr am Bäcker.',
    cloze: {
      title: 'Rekonstruktion der Fluchtroute',
      text: 'Da die Kamera am ___ kein rotes Rad zeigt, fuhr der Dieb durch das ___. Dort blieb ein Stück ___ Regenjacke hängen. Mit dem Rad dauerte die Strecke 2 + 6 = ___ Minuten — Ankunft beim Bäcker um ___ Uhr.',
      words: ['Südtor', 'Osttor', 'graue', '8', '15:13'],
      solution: 'Südtor · Osttor · graue · 8 · 15:13',
    },
    mc: {
      prompt: 'Wann wäre der Dieb beim Bäcker gewesen, wenn er bis zum Osttor nur gelaufen wäre?',
      options: ['15:11 Uhr', '15:13 Uhr', '15:17 Uhr', '15:20 Uhr'],
      correctIndex: 2,
      solution:
        'Start 15:05 Uhr + 6 Min. zu Fuß = 15:11 Uhr am Osttor. Dann + 6 Min. Fahrt zum Bäcker = 15:17 Uhr. Da das Rad aber schon 15:13 Uhr dort war, fuhr er ab dem Ständer sofort los!',
    },
    trueFalse: {
      prompt: 'Wahr (R) oder falsch (F)? Prüfe jeden Ermittlungsschritt.',
      items: [
        { statement: 'Die Kamera am Südtor beweist, dass Paul um 15:05 Uhr auf seinem eigenen Rad wegfuhr.', isTrue: true },
        { statement: 'David trägt eine blaue Regenjacke ohne Schäden.', isTrue: false },
        { statement: 'Das Zahlenschloss war aufgebrochen — der Dieb nutzte einen Bolzenschneider.', isTrue: false },
        { statement: 'Von 15:05 bis 15:13 Uhr vergehen genau 8 Minuten.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Ordne die vier Personen dem jeweiligen Ermittlungsergebnis zu.',
      pairs: [
        { left: 'Paul', right: 'Blaue Jacke, Kamera am Südtor entlastet ihn' },
        { left: 'Klara', right: 'Rote Jacke, Musik-AG bis 15:30 Uhr bestätigt' },
        { left: 'Emre', right: 'Schwarzer Hoodie, fuhr ab 14:55 Uhr Bus' },
        { left: 'David', right: 'Graue Jacke mit frischem Riss, Code-Zettel im Spind' },
      ],
    },
    openTasks: [
      {
        title: 'Fluchtroute berechnen',
        prompt:
          'Start: 15:05 Uhr am Fahrradständer Nord.\n1) Wann erreicht der Dieb das Osttor mit dem Rad?\n2) Wann kommt er beim Bäcker an?\n3) Vergleiche mit der Aussage der Bäckerin (15:13 Uhr).',
        solution:
          '1) 15:05 + 2 Min. = 15:07 Uhr am Osttor.\n2) 15:07 + 6 Min. = 15:13 Uhr beim Bäcker.\n3) Stimmt auf die Minute genau mit der Bäckerin überein!',
        expectation: 'Alle drei Schritte rechnerisch korrekt.',
        points: 4,
        isCalc: true,
        afb: 'AFB I',
      },
      {
        title: 'Gegenprobe: Zu Fuß bis zum Osttor',
        prompt:
          'David sagt, er sei gar nicht gefahren, sondern „gemütlich zum Osttor spaziert“. Zeige rechnerisch, warum er dann nicht um 15:13 Uhr beim Bäcker sein konnte.',
        solution:
          'Zu Fuß zum Osttor: 15:05 + 6 = 15:11 Uhr. Dann noch 6 Min. bis zum Bäcker: 15:11 + 6 = 15:17 Uhr. Das ist 4 Minuten zu spät!',
        expectation: 'Berechnet 15:17 Uhr und benennt die 4 Minuten Differenz.',
        points: 4,
        isCalc: true,
        afb: 'AFB II',
      },
      {
        title: 'Die Bedeutung des intakten Schlosses',
        prompt:
          'Das Zahlenschloss wurde nicht aufgebrochen. Welche Schlussfolgerung zieht man daraus über den Täter?',
        solution:
          'Der Täter kannte den Code — also war es kein Fremder, sondern jemand aus der Schule mit Zugang zum Code (wie David, der einen Zettel mit dem Code im Spind hatte).',
        expectation: 'Leitet schlüssig ab, dass der Täter den Code kannte.',
        points: 3,
        afb: 'AFB II',
      },
      {
        title: 'Beweissicherung am Osttor',
        prompt:
          'Erkläre in 3–4 Sätzen, wie die Ermittler mit dem Fetzen der grauen Regenjacke und Davids Jacke vorgehen sollten, um den Beweis zweifelsfrei zu sichern.',
        solution:
          'Den Stofffetzen vorsichtig in eine Tüte legen, Foto mit Maßstab machen und Fundort/Uhrzeit notieren. Dann Farbe, Gewebe und Form des Risses an Davids Ärmel genau vergleichen (wie ein Puzzleteil).',
        expectation: 'Nennt sauberes Sichern und passgenauen Material-/Rissvergleich.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann Uhrzeiten mit Minuten-Angaben sicher addieren.',
      'Ich nutze Ausschlusskarten (Südtor vs. Osttor).',
      'Ich kann eine Behauptung rechnerisch widerlegen.',
    ],
  },
  {
    id: 'det-06-falscher-brief',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 5–8',
    title: 'Fall 6: Der falsche Geburtstagsbrief',
    subtitle: 'Sprachspuren, Datumsformat & Handschrift-Check',
    description:
      'In Leas Fach lag ein gefälschter „Absagebrief“ für ihre Geburtstagsfeier. Untersuche Rechtschreibfehler, Stiftfarbe, Datum und Faltung!',
    accentHex: '#be185d',
    objectives: [
      'Typische Rechtschreib- und Datumsmerkmale in Texten vergleichen',
      'Sachmerkmale (Stiftfarbe, Textmarker, Faltung) als Indizien nutzen',
      'Gefälschte von echten Texten sicher unterscheiden',
    ],
    merksatz:
      'Der falsche Brief hat 5 klare Merkmale: (1) „villeicht“ statt „vielleicht“, (2) „seid gestern“ statt „seit gestern“, (3) Datum „05/14“ statt „14.05.“, (4) lila Fineliner + gelber Textmarker-Klecks, (5) als Dreieck gefaltet und ohne Briefmarke.',
    cloze: {
      title: 'Fehler-Protokoll des falschen Briefes',
      text: 'Statt „vielleicht“ schrieb der Fälscher „___“. Bei der Zeitangabe nutzte er falsch „___ gestern“ statt „seit gestern“. Das Datum war nicht als 14.05., sondern als ___ notiert. Geschrieben wurde mit ___ Fineliner. Weil keine ___ klebte, kam der Brief direkt aus der Schule.',
      words: ['villeicht', 'seid', '05/14', 'lila', 'Briefmarke'],
      solution: 'villeicht · seid · 05/14 · lila · Briefmarke',
    },
    mc: {
      prompt: 'Wer hat den gefälschten Geburtstagsbrief geschrieben?',
      options: [
        'Amelie (blauer Füller, 14.05., schreibt richtig)',
        'Benni (schwarzer Kuli, „seit gestern“ richtig)',
        'Celine („villeicht“, „seid gestern“, 05/14, lila Fineliner, Dreiecksfaltung)',
        'Dennis (grüner Stift, 14.05., schreibt richtig)',
      ],
      correctIndex: 2,
      solution:
        'Alle fünf Merkmale des Briefes stimmen exakt mit Celinas Heften, ihrem Mäppchen und ihrer Dreiecksfaltung aus dem Klassenrat überein.',
    },
    trueFalse: {
      prompt: 'Sprachdetektiv-Check: Richtig (R) oder falsch (F)?',
      items: [
        { statement: 'Bei Zeitangaben schreibt man „seit gestern“ mit t.', isTrue: true },
        { statement: 'Das Datum „05/14“ ist die übliche deutsche Schreibweise.', isTrue: false },
        { statement: 'Ohne Briefmarke und Poststempel wurde der Brief vermutlich direkt eingeworfen.', isTrue: true },
        { statement: 'Amelie schreibt im Heft mit lila Fineliner.', isTrue: false },
      ],
    },
    matching: {
      prompt: 'Ordne jedes Indiz dem richtigen Fachbegriff oder Vergleich zu.',
      pairs: [
        { left: '„seid gestern“', right: 'Rechtschreibfehler (richtig wäre „seit“)' },
        { left: '„05/14“', right: 'Unübliches (amerikanisches) Datumsformat' },
        { left: 'Dreiecksfaltung', right: 'Genau wie Celinas Zettel im Klassenrat' },
        { left: 'Fehlende Briefmarke', right: 'Übergabe direkt in der Schule' },
      ],
    },
    openTasks: [
      {
        title: 'Brief korrigieren',
        prompt:
          'Korrigiere diesen Ausschnitt aus dem falschen Brief:\n„Hallo zusammen, ich komme am 05/14 villeicht nicht, weil ich seid gestern erkältet bin.“\nUnterstreiche alle drei Fehler und schreibe den Satz fehlerfrei ab.',
        solution:
          'Korrektur: „Hallo zusammen, ich komme am 14.05. vielleicht nicht, weil ich seit gestern erkältet bin.“ (Fehler: 05/14 → 14.05., villeicht → vielleicht, seid → seit).',
        expectation: 'Alle drei Fehler erkannt und richtig verbessert.',
        points: 3,
        afb: 'AFB I',
      },
      {
        title: 'Merkmals-Vergleich',
        prompt:
          'Notiere alle fünf Übereinstimmungen zwischen dem falschen Brief und Celine.',
        solution:
          '1) „villeicht“, 2) „seid gestern“, 3) Datumsformat „05/14“, 4) lila Fineliner + gelber Textmarker, 5) Dreiecksfaltung wie beim Klassenrat.',
        expectation: 'Alle fünf Indizien vollständig genannt.',
        points: 5,
        afb: 'AFB I',
      },
      {
        title: '„seit“ oder „seid“?',
        prompt:
          'Erkläre kurz die Eselsbrücke für „seit“ und „seid“ und bilde für beide Wörter einen eigenen Detektiv-Satz.',
        solution:
          '„seit“ mit t steht für ZeiT. „seid“ mit d ist die Verbform von „sein“ (ihr seid).\nBeispiele: „Seit gestern fehlt der Brief.“ – „Ihr seid gute Detektive!“',
        expectation: 'Regel korrekt erklärt + zwei richtige Beispielsätze.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Wie schützt sich die Klasse?',
        prompt:
          'Wie kann Lea sofort klarstellen, dass die Feier doch stattfindet, und wie verhindert man gefälschte Nachrichten in Zukunft?',
        solution:
          'Persönliche Bestätigung im Klassenraum oder auf einem gemeinsamen Zettel mit persönlicher Unterschrift; bei wichtigen Terminen kurz mündlich nachfragen, bevor man absagt.',
        expectation: 'Praktische, klassentaugliche Vorschläge.',
        points: 3,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann „seit“ und „seid“ sicher unterscheiden.',
      'Ich achte beim Lesen auf Datum, Rechtschreibung und Form.',
      'Ich prüfe Nachrichten, bevor ich ihnen blind glaube.',
    ],
  },
  {
    id: 'det-07-kunstraum',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 5–8',
    title: 'Fall 7: Geheimnis im Kunst-Raum',
    subtitle: 'Farbmischungen, Pinselspuren & nasse Böden',
    description:
      'Über Nacht wurde ein Wandbild mit Orange und Grün übermalt — obwohl beide Fertigfarben leer waren! Nutze die Farbenlehre, um den Maler zu finden.',
    accentHex: '#7e22ce',
    objectives: [
      'Die Grundfarben (Rot, Gelb, Blau) und ihre Mischfarben (Orange, Grün, Violett) anwenden',
      'Fehlende Werkzeuge und Farbspritzer logisch verbinden',
      'Einen Täter durch Natur-/Kunstwissen sicher bestimmen',
    ],
    merksatz:
      'Farben-Code: Orange = Rot + Gelb. Grün = Blau + Gelb. Violett = Rot + Blau. Wer Orange UND Grün ohne Fertigfarben gemalt hat, brauchte zwingend alle drei Grundfarben — vor allem Gelb!',
    cloze: {
      title: 'Farb-Labor im Kunst-Raum',
      text: 'Aus Rot und Gelb entsteht ___. Aus Blau und Gelb entsteht ___. Für beide Mischfarben braucht man die Grundfarbe ___. Am Boden lag ein abgebrochener ___ Nr. 12. An ___ Ärmel klebten grüne und orange Spritzer.',
      words: ['Orange', 'Grün', 'Gelb', 'Borstenpinsel', 'Jules'],
      solution: 'Orange · Grün · Gelb · Borstenpinsel · Jules',
    },
    mc: {
      prompt: 'Welche Grundfarbe wird sowohl für Orange als auch für Grün benötigt?',
      options: ['Blau', 'Rot', 'Gelb', 'Schwarz'],
      correctIndex: 2,
      solution: 'Orange = Rot + Gelb; Grün = Blau + Gelb. Gelb steckt in beiden Mischfarben!',
    },
    trueFalse: {
      prompt: 'Kreuze richtig (R) oder falsch (F) an.',
      items: [
        { statement: 'Finn arbeitete nur mit Weiß und Schwarz und braucht für Grau kein Gelb.', isTrue: true },
        { statement: 'Die Fertigfarben Orange und Grün waren im Schrank noch randvoll.', isTrue: false },
        { statement: 'Moritz nutzt Filzstifte; sein Pinselkasten war noch versiegelt.', isTrue: true },
        { statement: 'Greta war am Vortag krank und fehlte laut Klassenbuch.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Verbinde jede Mischfarbe mit den passenden Grundfarben.',
      pairs: [
        { left: 'Orange', right: 'Rot + Gelb' },
        { left: 'Grün', right: 'Blau + Gelb' },
        { left: 'Violett', right: 'Rot + Blau' },
        { left: 'Grau (unbunt)', right: 'Schwarz + Weiß' },
      ],
    },
    openTasks: [
      {
        title: 'Die Misch-Gleichung lösen',
        prompt:
          'Beweise mithilfe von zwei Farbgleichungen, warum der Täter zwingend Rot, Gelb und Blau im Einsatz hatte.',
        solution:
          'Orange = Rot + Gelb.\nGrün = Blau + Gelb.\nDa beide Fertigfarben leer waren, musste der Täter Rot, Gelb und Blau zusammen nutzen.',
        expectation: 'Beide Mischgleichungen korrekt angegeben.',
        points: 3,
        afb: 'AFB I',
      },
      {
        title: 'Vier Verdächtige prüfen',
        prompt:
          'Erkläre kurz für Finn, Greta, Moritz und Jule, wer die Tat begangen haben kann und wer nicht.',
        solution:
          'Finn: nur Weiß/Schwarz (Grau). Greta: krank (Klassenbuch) und Feinhaarpinsel Nr. 4. Moritz: Filzstifte, Pinselkasten versiegelt. Jule: arbeitete an Sonnenuntergang (Rot+Gelb) & Wiese (Blau+Gelb), Borstenpinsel Nr. 12 fehlt, grüne und orange Spritzer am Ärmel.',
        expectation: 'Alle vier Personen mit treffendem Indiz eingeordnet.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Wo liegt der Beweis im Zimmer?',
        prompt:
          'Beschreibe zwei weitere Stellen im Kunst-Raum, an denen man Spuren von Jule finden könnte (z. B. Waschbecken, Mischpalette).',
        solution:
          'Beispiele: Mischpalette mit frischen Resten aus Orange und Grün, Ausguss/Waschbecken mit gelbgrünen Schlieren, Papierhandtuch im Mülleimer mit Borstenhaaren Nr. 12.',
        expectation: 'Zwei realistische, schlüssige Fundorte im Kunst-Raum.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Rettungsplan für das Wandbild',
        prompt:
          'Die Kunstlehrerin will das Wandbild retten. Wie kann Jule zusammen mit der Klasse den Schaden sinnvoll wiedergutmachen?',
        solution:
          'Grobe Stellen nach dem Trocknen hell übermalen, Skizze gemeinsam neu aufziehen, frische Farben nachfüllen und das Bild zusammen fertigstellen — vielleicht sogar schöner als vorher.',
        expectation: 'Kreativer, fairer Vorschlag zur Wiedergutmachung.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kenne alle drei Grundfarben und drei Sekundärfarben.',
      'Ich kann Farbspuren mit Werkzeugen verknüpfen.',
      'Ich kann Beweise sachlich für alle Verdächtigen prüfen.',
    ],
  },
  {
    id: 'det-08-rucksack-bus',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 5–9',
    title: 'Fall 8: Der vertauschte Rucksack im Bus',
    subtitle: 'Logik-Tabelle & knallhartes Ausschlussverfahren',
    description:
      'Im Schulbus blieb ein roter Rucksack mit Katzen-Anhänger liegen. Löse das 4×4-Logikrätsel aus sechs eindeutigen Hinweisen!',
    accentHex: '#0369a1',
    objectives: [
      'Komplexe Hinweise Schritt für Schritt in eine Logik-Tabelle übertragen',
      'Durch Ausschlussverfahren jede Spalte eindeutig lösen',
      'Die eigene Lösung gegen alle 6 Hinweise gegenprüfen',
    ],
    merksatz:
      'Hinweise: (1) Anna sitzt in Reihe 1 und hat den blauen Rucksack. (2) Der Fußball-Anhänger hängt am grünen Rucksack in Reihe 4. (3) David sitzt in Reihe 4. (4) Der schwarze Rucksack gehört nicht Clara und steht in Reihe 2. (5) Anna hat den Schlüssel-Anhänger. (6) Ben trägt keinen Katzen-Anhänger.',
    cloze: {
      title: 'Sitzplan im Schulbus',
      text: 'In Reihe 1 sitzt ___ mit dem blauen Rucksack und dem ___-Anhänger. In Reihe 4 sitzt ___ mit dem ___ Rucksack und dem Fußball. Der schwarze Rucksack in Reihe 2 gehört ___. Der gesuchte rote Rucksack mit ___ gehört also ___.',
      words: ['Anna', 'Schlüssel', 'David', 'grünen', 'Ben', 'Katze', 'Clara'],
      solution: 'Anna · Schlüssel · David · grünen · Ben · Katze · Clara',
    },
    mc: {
      prompt: 'Wem gehört der vergessene rote Rucksack mit dem Katzen-Anhänger?',
      options: ['Anna', 'Ben', 'Clara', 'David'],
      correctIndex: 2,
      solution:
        'Clara sitzt in Reihe 3, hat den roten Rucksack und den Katzen-Anhänger. (Reihe 1: Anna/blau/Schlüssel, Reihe 2: Ben/schwarz/Stern, Reihe 3: Clara/rot/Katze, Reihe 4: David/grün/Fußball.)',
    },
    trueFalse: {
      prompt: 'Prüfe deine fertige Logik-Tabelle: Richtig (R) oder falsch (F)?',
      items: [
        { statement: 'Ben hat den schwarzen Rucksack und den Stern-Anhänger.', isTrue: true },
        { statement: 'David sitzt in Reihe 2.', isTrue: false },
        { statement: 'Clara sitzt in Reihe 3 mit dem roten Rucksack.', isTrue: true },
        { statement: 'Der Fußball-Anhänger gehört zu Anna.', isTrue: false },
      ],
    },
    matching: {
      prompt: 'Ordne jede Reihe der richtigen Person und Ausstattung zu.',
      pairs: [
        { left: 'Reihe 1', right: 'Anna · blauer Rucksack · Schlüssel-Anhänger' },
        { left: 'Reihe 2', right: 'Ben · schwarzer Rucksack · Stern-Anhänger' },
        { left: 'Reihe 3', right: 'Clara · roter Rucksack · Katzen-Anhänger' },
        { left: 'Reihe 4', right: 'David · grüner Rucksack · Fußball-Anhänger' },
      ],
    },
    openTasks: [
      {
        title: 'Logik-Tabelle vollständig lösen',
        prompt:
          'Zeichne eine Tabelle mit den Spalten: Reihe | Name | Rucksackfarbe | Anhänger.\nTrage die vier Kinder (Anna, Ben, Clara, David), Farben (blau, rot, grün, schwarz) und Anhänger (Stern, Fußball, Katze, Schlüssel) eindeutig ein.',
        solution:
          'Reihe 1: Anna | blau | Schlüssel.\nReihe 2: Ben | schwarz | Stern.\nReihe 3: Clara | rot | Katze.\nReihe 4: David | grün | Fußball.',
        expectation: 'Alle 16 Felder der Tabelle sind korrekt ausgefüllt.',
        points: 5,
        afb: 'AFB II',
      },
      {
        title: 'Lösungsweg erklären',
        prompt:
          'Mit welchem Hinweis fängt man am besten an? Erkläre in 3–4 Sätzen, wie man Schritt für Schritt auf Clara und den roten Rucksack kommt.',
        solution:
          'Zuerst Reihe 1 (Anna/blau/Schlüssel) und Reihe 4 (David/grün/Fußball) festlegen. Es bleiben Reihe 2 und 3 für Ben und Clara. Da der schwarze Rucksack in Reihe 2 nicht Clara gehört, muss er Ben gehören — also bleiben Reihe 3 und rot für Clara.',
        expectation: 'Logische Reihenfolge der Schlussfolgerungen.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Den letzten Anhänger bestimmen',
        prompt: 'Warum bekommt Ben den Stern-Anhänger und nicht die Katze?',
        solution:
          'Nach Anna (Schlüssel) und David (Fußball) bleiben nur Stern und Katze übrig. Laut Hinweis 6 trägt Ben keine Katze — also hat Ben den Stern und Clara bekommt die Katze.',
        expectation: 'Eindeutiger Ausschluss über Hinweis 6.',
        points: 3,
        afb: 'AFB I',
      },
      {
        title: 'Gegenprobe erstellen',
        prompt:
          'Schreibe selbst einen 7. Hinweis auf, der nicht mehr nötig war, aber zu deiner Lösung passt (z. B. „Direkt hinter Anna sitzt …“).',
        solution:
          'Beispiel: „Direkt hinter Anna sitzt Ben.“ oder „Der Katzen-Anhänger befindet sich genau zwischen Ben und David.“',
        expectation: 'Widerspruchsfreier Zusatzhinweis, der exakt zur Tabelle passt.',
        points: 3,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann Hinweise ordentlich in eine Tabelle eintragen.',
      'Ich löse Logikrätsel ohne Raten per Ausschluss.',
      'Ich kontrolliere am Ende jeden einzelnen Hinweis.',
    ],
  },
  {
    id: 'det-09-chemielabor',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 7–10',
    title: 'Fall 9: Schatten im Chemielabor',
    subtitle: 'pH-Test, Wetterbericht & Namenskürzel „M.“',
    description:
      'Am Mittwoch um 17:40 Uhr wurde im Chemieraum ein Reagenzglas umgestoßen. Nutze Säure-Indikator, Wetterdaten und Alibis, um den Schuldigen zu finden!',
    accentHex: '#0f766e',
    objectives: [
      'Säuren, Basen und neutrale Lösungen anhand von Lackmuspapier unterscheiden',
      'Wetterdaten nutzen, um eine Zeitlüge zu widerlegen',
      'Ähnliche Kürzel (Doppelgänger-Spur „M.“) sauber auseinanderhalten',
    ],
    merksatz:
      'Labor-Check: Blaues Lackmuspapier wird bei Säuren (pH < 7) ROT. Laugen (pH > 7) färben rotes Lackmuspapier BLAU. Destilliertes Wasser ist neutral (pH = 7). Tatzeit: Mittwoch, 17:40 Uhr — Regen setzte bereits um 17:15 Uhr ein!',
    cloze: {
      title: 'Gutachten aus dem Chemieraum',
      text: 'Die ausgelaufene Flüssigkeit färbt blaues Lackmuspapier ___ und riecht nach ___. Es handelt sich also um eine ___ (pH < 7). Deshalb scheiden Lukas (Seifenlauge, ___) und Tessa (destilliertes Wasser, ___) aus. Das offene Fenster ließ ___ herein, der ab 17:15 Uhr fiel.',
      words: ['rot', 'Essig', 'Säure', 'alkalisch', 'neutral', 'Regen'],
      solution: 'rot · Essig · Säure · alkalisch · neutral · Regen',
    },
    mc: {
      prompt: 'Wessen Ausrede wird direkt durch den Wetterbericht widerlegt?',
      options: [
        'Marie („M.“, laut Zugticket um 17:20 Uhr im Nachbarort)',
        'Marco („M.“, behauptet, um 17:30 Uhr sei es draußen noch trocken gewesen)',
        'Lukas (arbeitete mit Seifenlauge, pH > 7)',
        'Tessa (arbeitete mit destilliertem Wasser, pH = 7)',
      ],
      correctIndex: 1,
      solution:
        'Laut Wetterbericht regnete es seit 17:15 Uhr in Strömen! Marcos Behauptung über „knochentrockenes Wetter um 17:30 Uhr“ ist falsch. Außerdem hatte er nasse Regenflecken und Essigsäure-Geruch an der Hose.',
    },
    trueFalse: {
      prompt: 'Chemische & logische Prüfung — richtig (R) oder falsch (F)?',
      items: [
        { statement: 'Essigsäure hat einen pH-Wert unter 7 und färbt blaues Lackmuspapier rot.', isTrue: true },
        { statement: 'Seifenlauge reagiert neutral und hat genau den pH-Wert 7.', isTrue: false },
        { statement: 'Das Kürzel „M.“ im Kittel weist automatisch und allein auf Marie hin.', isTrue: false },
        { statement: 'Der Regen begann 25 Minuten vor dem Vorfall um 17:40 Uhr.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Verbinde Stoff oder Hinweis mit dem passenden Befund.',
      pairs: [
        { left: 'Essigsäure', right: 'Sauer (pH ≈ 3), färbt blaues Lackmuspapier rot' },
        { left: 'Seifenlauge (Lukas)', right: 'Alkalisch/basisch (pH > 7), passt nicht' },
        { left: 'Destilliertes Wasser (Tessa)', right: 'Neutral (pH = 7), geruchlos, passt nicht' },
        { left: 'Wetterbericht 17:15 Uhr', right: 'Widerlegt Marcos Behauptung für 17:30 Uhr' },
      ],
    },
    openTasks: [
      {
        title: 'Die drei Flüssigkeiten testen',
        prompt:
          'Erstelle eine kurze Übersicht für Essigsäure, Seifenlauge und destilliertes Wasser: pH-Bereich (<7 / =7 / >7) und Reaktion von Lackmuspapier.',
        solution:
          'Essigsäure: pH < 7, färbt blaues Lackmuspapier rot.\nDestilliertes Wasser: pH = 7, keine Farbänderung.\nSeifenlauge: pH > 7, färbt rotes Lackmuspapier blau.',
        expectation: 'Alle drei Stoffe chemisch korrekt eingeordnet.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Zeitlüge mit dem Wetterbericht prüfen',
        prompt:
          'Der Regen begann um 17:15 Uhr. Um 17:40 Uhr wurde das Reagenzglas entdeckt.\nWie viele Minuten regnete es bereits, als Marco angeblich um 17:30 Uhr „trocken“ rausging?',
        solution:
          '17:30 − 17:15 = 15 Minuten starker Regen! Deshalb ist Marcos Aussage unmöglich wahr.',
        expectation: 'Berechnet 15 Minuten korrekt und widerlegt Marcos Alibi.',
        points: 3,
        isCalc: true,
        afb: 'AFB II',
      },
      {
        title: 'Warum war das Kürzel „M.“ eine Falle?',
        prompt:
          'Zwei Personen tragen das Kürzel „M.“ im Kittel. Erkläre, wie man Marie zweifelsfrei entlastet und Marco überführt.',
        solution:
          'Marie hat ein Zugticket für 17:20 Uhr in den Nachbarort. Marco dagegen hat nasse Regenflecken, riecht nach Essigsäure und verstrickt sich beim Wetter um 17:30 Uhr in einen Widerspruch.',
        expectation: 'Unterscheidet beide „M.“-Kittel sauber mit konkreten Beweisen.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Sicherheit im Labor',
        prompt:
          'Nenne drei Sicherheitsregeln, die nach diesem Vorfall im Chemieraum unbedingt eingehalten werden müssen.',
        solution:
          'Beispiele: Nie allein im Labor bleiben, Schutzbrille & Kittel tragen, Gefäße sicher beschriften/abstellen, Fenster bei Sturm schließen, verschüttete Säure sofort melden und verdünnt/fachgerecht beseitigen.',
        expectation: 'Drei sinnvolle, fachgerechte Laborregeln.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann Säuren, Laugen und neutrale Stoffe am pH-Wert erkennen.',
      'Ich falle nicht auf ein mehrdeutiges Kürzel rein.',
      'Ich kann Wetterdaten zum Alibi-Check nutzen.',
    ],
  },
  {
    id: 'det-10-tresor-finale',
    subject: 'Detektivrätsel',
    gradeLevel: 'Klasse 6–10',
    title: 'Fall 10: Der große Tresor-Fall (Finale)',
    subtitle: '4-stelliger Code, Rückwärtsschrift & Kassenprüfung',
    description:
      'Das Finale! Die Einnahmen vom Kuchenverkauf (186 €) liegen im verschlossenen Tresor der Schülerzeitung. Knacke den 4-stelligen Code und enttarne den Scherzkeks!',
    accentHex: '#1e293b',
    objectives: [
      'Vier kleine Rechen- und Zählrätsel fehlerfrei zum Tresorcode verbinden',
      'Eine Quersummen-Kontrolle zur Selbstüberprüfung durchführen',
      'Eine Botschaft in Rückwärtsschrift entschlüsseln',
    ],
    merksatz:
      'Tresor-Rätsel (Code A-B-C-D): A = Ecken von Dreieck + Quadrat. B = Anzahl aller „e“ in „Kuchenverkauf bringt viel Geld“. C = 24 ÷ 8. D = Weihnachtsmonat minus 10. Kontroll-Quersumme: A + B + C + D = 16!',
    cloze: {
      title: 'Tresor-Protokoll der Schülerzeitung',
      text: 'Ein Dreieck und ein Quadrat haben zusammen ___ Ecken. Im Hinweis-Satz stecken genau ___ „e“. Die Division 24 ÷ 8 ergibt ___. Der Weihnachtsmonat (12) minus 10 ist ___. Der Tresorcode lautet also ___ und die Rückwärtsschrift „SE RAW OMIT“ heißt: „___“.',
      words: ['7', '4', '3', '2', '7432', 'TIMO WAR ES'],
      solution: '7 · 4 · 3 · 2 · 7432 · TIMO WAR ES',
    },
    mc: {
      prompt: 'Wie lautet der vollständige 4-stellige Tresorcode?',
      options: ['7423', '7432', '6432', '7532'],
      correctIndex: 1,
      solution:
        'A = 3 + 4 = 7; B = 4 („Kuchenverkauf“: 2, „viel“: 1, „Geld“: 1); C = 24 ÷ 8 = 3; D = 12 − 10 = 2. Code: 7432 (Quersumme: 7+4+3+2 = 16!).',
    },
    trueFalse: {
      prompt: 'Letzter Check vor dem Tresor-Öffnen: Richtig (R) oder falsch (F)?',
      items: [
        { statement: 'Die Quersumme von 7432 beträgt genau 16.', isTrue: true },
        { statement: 'Im Satz „Kuchenverkauf bringt viel Geld“ kommen 5 Buchstaben „e“ vor.', isTrue: false },
        { statement: '„SE RAW OMIT“ rückwärts gelesen ergibt „TIMO WAR ES“.', isTrue: true },
        { statement: '186 € geteilt durch 6 Redakteure sind 31 € pro Person.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Ordne jede Ziffer des Tresorcodes ihrer Berechnung zu.',
      pairs: [
        { left: 'Ziffer A = 7', right: 'Ecken von Dreieck (3) + Quadrat (4)' },
        { left: 'Ziffer B = 4', right: 'Anzahl „e“ in „Kuchenverkauf bringt viel Geld“' },
        { left: 'Ziffer C = 3', right: 'Ergebnis von 24 ÷ 8' },
        { left: 'Ziffer D = 2', right: 'Dezember (12) minus 10' },
      ],
    },
    openTasks: [
      {
        title: 'Tresorcode A-B-C-D berechnen',
        prompt:
          'Löse alle vier Code-Rätsel mit Rechenweg und prüfe am Ende die Quersumme (soll 16 sein):\n• A = Ecken von Dreieck + Quadrat\n• B = Anzahl „e“ in „Kuchenverkauf bringt viel Geld“\n• C = 24 ÷ 8\n• D = Weihnachtsmonat minus 10',
        solution:
          'A = 3 + 4 = 7.\nB = Kuch[e]nv[e]rkauf bringt vi[e]l G[e]ld → 4.\nC = 24 ÷ 8 = 3.\nD = 12 − 10 = 2.\nCode: 7-4-3-2. Quersumme: 7 + 4 + 3 + 2 = 16 ✅.',
        expectation: 'Alle vier Ziffern + Quersummen-Check korrekt.',
        points: 5,
        isCalc: true,
        afb: 'AFB I',
      },
      {
        title: 'Rückwärtsschrift knacken',
        prompt:
          'Im Notizbuch steht groß: „SE RAW OMIT“.\nLies von rechts nach links! Wer hat den Streich gespielt — und warum scheiden Jana, Olli und Sarah aus?',
        solution:
          'Rückwärts: „TIMO WAR ES“. Jana war ab 14:00 krank zu Hause; Olli hat die 186 €-Quittung sauber abgegeben; Sarah war nur im Medienraum. Timo ist als Scherzkeks bekannt und nutzt oft Rückwärtsschrift.',
        expectation: 'Entschlüsselt „TIMO WAR ES“ fehlerfrei und schließt die anderen aus.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Kassenprüfung nach dem Öffnen',
        prompt:
          'Der Tresor geht auf! Die 186 € sollen gleichmäßig auf die 6 Mitglieder der Schülerzeitung aufgeteilt werden (für Material). Wie viel € bekommt jede Gruppe?\nMache die Probe mit einer Malaufgabe!',
        solution:
          '186 € ÷ 6 = 31 € pro Person.\nProbe: 6 × 31 € = 186 €.',
        expectation: 'Ergebnis 31 € inklusive richtiger Umkehrprobe.',
        points: 3,
        isCalc: true,
        afb: 'AFB I',
      },
      {
        title: 'Eigene Detektiv-Botschaft für das Team',
        prompt:
          'Schreibe den Satz „GUTE ARBEIT TEAM“ in Rückwärtsschrift auf und erfinde selbst eine kurze 2-stellige Tresor-Aufgabe für deinen Sitznachbarn.',
        solution:
          'Rückwärtsschrift: „MAET TIEBRA ETUG“.\nZahlenrätsel: individuelle lösbare Aufgabe (z. B. A = 10 − 5 = 5, B = 3 × 2 = 6 → Code 56).',
        expectation: 'Korrekte Rückwärtsschrift + lösbare eigene Code-Aufgabe.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kann einen mehrstufigen Zahlencode Schritt für Schritt knacken.',
      'Ich überprüfe mein Ergebnis mit der Quersumme.',
      'Ich kann Botschaften in Rückwärtsschrift lesen und schreiben.',
      'Ich kann eine Geldbetrag-Division mit Probe kontrollieren.',
    ],
  },
];
