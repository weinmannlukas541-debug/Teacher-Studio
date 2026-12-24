export interface DetectiveWitness {
  name: string;
  statement: string;
}

export interface DetectiveRiddle {
  id: string;
  caseNumber: string;
  title: string;
  location: string;
  time: string;
  difficulty: 'Leicht' | 'Mittel' | 'Knifflig';
  story: string;
  clues?: string[];
  witnesses: DetectiveWitness[];
  questions: string[];
  solution: string;
}

export const DETECTIVE_RIDDLES: DetectiveRiddle[] = [
  {
    id: 'fall-01',
    caseNumber: 'FALL 01',
    title: 'Der verschwundene Klassenpokal',
    location: 'Klasse 6b (2. Stock)',
    time: 'Pause, 10:05–10:15 Uhr',
    difficulty: 'Leicht',
    story:
      'In der großen Pause verschwindet der goldene Wanderpokal aus der Klasse 6b. Auf dem Fensterbrett liegt ein einzelner linker schwarzer Fahrradhandschuh, und im Flur zieht sich eine Spur aus grünem Kreidestaub.',
    witnesses: [
      {
        name: 'Mia',
        statement: '„Ich war die ganze Pause im Sekretariat. Frau Klein kann das bestätigen.“',
      },
      {
        name: 'Jonas',
        statement: '„Ich habe mir in der Bücherei Bücher ausgeliehen – Stempel von 10:08 und 10:14 Uhr!“',
      },
      {
        name: 'Lukas',
        statement: '„Ich war unten beim Fußball und bin nur 2 Minuten wegen meiner Handschuhe rein.“',
      },
      {
        name: 'Herr Braun (Sportlehrer)',
        statement: '„Lukas lief um 10:04 Uhr ins Schulhaus und kam erst um 10:17 Uhr zurück.“',
      },
    ],
    questions: [
      'Wer hat den Pokal mitgenommen?',
      'Wie viele Minuten war Lukas wirklich weg – und passt das zu seiner Aussage?',
      'Wieso scheiden Mia und Jonas als Täter sicher aus?',
      'Welche zwei Spuren im Schulhaus sind wichtig?',
      'Wo würdest du zuerst nach dem Pokal suchen?',
    ],
    solution:
      '1) Lukas. 2) 13 Minuten (10:04–10:17 Uhr) statt 2 Minuten – genau in der Tatzeit 10:05–10:15 Uhr. 3) Mia hat Frau Kleins Bestätigung, Jonas hat zwei Ausleihstempel (10:08 & 10:14). 4) Der linke schwarze Fahrradhandschuh und die grüne Kreidespur. 5) In Lukas’ Spind, Sporttasche oder Fahrradkorb.',
  },
  {
    id: 'fall-02',
    caseNumber: 'FALL 02',
    title: 'Stromausfall um 19 Uhr',
    location: 'Mehrfamilienhaus, 3. Stock',
    time: 'Freitagabend, 19:00–19:30 Uhr',
    difficulty: 'Leicht',
    story:
      'Im ganzen Haus fällt um genau 19:00 Uhr der Strom aus – erst um 19:30 Uhr geht das Licht wieder an. In genau dieser Zeit wird das Paket vor Wohnung 4 gestohlen. Die Polizei befragt die Nachbarn.',
    witnesses: [
      {
        name: 'Herr Weber',
        statement: '„Als um 19 Uhr alles dunkel war, habe ich ruhig bei Kerzenschein gelesen.“',
      },
      {
        name: 'Frau Klein',
        statement: '„Ich habe in der Zeit auf meinem Sofa ferngesehen und gar nichts gehört.“',
      },
      {
        name: 'Max (Nachbar gegenüber)',
        statement: '„Ich war im Flur mit der Taschenlampe – vor Wohnung 4 sah ich eine Frau mit Pantoffeln.“',
      },
    ],
    questions: [
      'Wer lügt eindeutig?',
      'Warum kann diese Aussage niemals stimmen?',
      'Wie lange dauerte der Stromausfall genau?',
      'Welcher Hinweis von Max passt zur Lügnerin?',
      'Warum ist Herr Webers Aussage dagegen glaubwürdig?',
    ],
    solution:
      '1) Frau Klein. 2) Ein normaler Fernseher läuft ohne Strom nicht. 3) 30 Minuten (19:00–19:30 Uhr). 4) Er sah eine Frau mit Pantoffeln direkt vor Wohnung 4. 5) Eine Kerze und ein Buch brauchen keinen Strom.',
  },
  {
    id: 'fall-03',
    caseNumber: 'FALL 03',
    title: 'Die kaputte Schaufensterscheibe',
    location: 'Kiosk an der Hauptstraße',
    time: 'Sonntagmorgen, 08:15 Uhr',
    difficulty: 'Mittel',
    story:
      'Am Sonntagmorgen ruft Kiosk-Besitzer Herr Vogel die Polizei: „Ein Einbrecher hat von außen meine Scheibe eingeworfen und die Kasse geleert!“ Doch Detektivin Berg schaut sich den Boden genau an und runzelt die Stirn: Fast alle Glasscherben liegen draußen auf dem Gehweg, im Laden liegen nur winzige Splitter.',
    witnesses: [
      {
        name: 'Herr Vogel (Besitzer)',
        statement: '„Der Dieb stand draußen und schlug die Scheibe mit einem Stein ein!“',
      },
      {
        name: 'Bäckerin Frau Graf',
        statement: '„Um 7:45 Uhr war die Scheibe noch heil. Danach habe ich nur ein lautes Klirren gehört.“',
      },
      {
        name: 'Polizist Koch',
        statement: '„Einen Stein haben wir weder im Laden noch vor der Tür gefunden.“',
      },
    ],
    questions: [
      'Hat wirklich ein Einbrecher von außen zugeschlagen?',
      'Wohin fallen Scherben, wenn man eine Scheibe von außen einwirft?',
      'Was verrät dir das fehlende Tatwerkzeug (kein Stein)?',
      'Welches Motiv könnte Herr Vogel für den Trick haben?',
      'Welche Frage sollte Detektivin Berg Frau Graf noch stellen?',
    ],
    solution:
      '1) Nein, Herr Vogel hat sie selbst von innen kaputtgeschlagen. 2) Nach innen in den Laden. 3) Es gab gar keinen Stein von draußen – die Geschichte ist erfunden. 4) Z. B. Versicherungsbetrug oder eigenes Verschulden vertuschen. 5) Ob sie jemanden vor dem Kiosk gesehen oder Herrn Vogel früh im Laden bemerkt hat.',
  },
  {
    id: 'fall-04',
    caseNumber: 'FALL 04',
    title: 'Der Diebstahl in der Bibliothek',
    location: 'Schulbibliothek',
    time: 'Donnerstag, 13:15–13:30 Uhr',
    difficulty: 'Leicht',
    story:
      'Ein seltener Comic-Band ist aus dem Regal verschwunden. Am Boden findet die Bibliothekarin einen Schuhabdruck in Größe 39 mit Sternenprofil und die abgerissene Ecke von Seite 142.',
    witnesses: [
      {
        name: 'Ben (Gr. 42, Streifenprofil)',
        statement: '„Ich war mit meiner Klasse in der Turnhalle.“',
      },
      {
        name: 'Emma (Gr. 39, Sternenprofil)',
        statement: '„Ich war von 13:10 bis 13:45 Uhr beim Zahnarzt – hier ist der Stempel.“',
      },
      {
        name: 'Felix (Gr. 39, Sternenprofil)',
        statement: '„Ich war längst zu Hause!“ (In seiner Federmappe liegt eine kleine Papierecke.)',
      },
      {
        name: 'Bibliothekarin',
        statement: '„Um 13:22 Uhr rannte jemand mit rotem Rucksack aus dem Raum.“',
      },
    ],
    questions: [
      'Wer hat den Comic gestohlen?',
      'Warum passt Ben nicht zum Schuhabdruck?',
      'Warum war Emma trotz passender Schuhe eine falsche Fährte?',
      'Welches Beweisstück überführt den Täter am deutlichsten?',
      'Was sollte man als Nächstes überprüfen (z. B. beim Rucksack)?',
    ],
    solution:
      '1) Felix. 2) Ben hat Größe 42 und Streifenprofil statt 39 mit Sternenprofil. 3) Emma hat ein gestempeltes Zahnarzt-Alibi (13:10–13:45 Uhr). 4) Die abgerissene Ecke von Seite 142 in Felix’ Federmappe. 5) Ob Felix einen roten Rucksack besitzt und ob die Ecke exakt zur Seite 142 passt.',
  },
  {
    id: 'fall-05',
    caseNumber: 'FALL 05',
    title: 'Wer hat die Pause-Kekse gegessen?',
    location: 'Klassenzimmer',
    time: '2. Pause, 11:30–11:50 Uhr',
    difficulty: 'Leicht',
    story:
      'Nach der Pause ist die Keksdose auf dem Lehrerpult leer. Eine Krümelspur führt genau bis Reihe 3, Platz links. Auf dem Deckel klebt frische blaue Tinte, daneben liegt eine gelbe Büroklammer.',
    witnesses: [
      {
        name: 'Mila (Reihe 1 rechts)',
        statement: '„Ich schreibe nur mit Bleistift und war die ganze Pause im Musikraum.“',
      },
      {
        name: 'Leon (Reihe 2 links)',
        statement: '„Ich war draußen bei der Tischtennisplatte. Mein Stift ist ein schwarzer Gelstift.“',
      },
      {
        name: 'Sina (Reihe 3 links)',
        statement: '„Ich habe das Zimmer in der Pause gar nicht betreten!“ (Ihr blauer Füller lief morgens aus.)',
      },
      {
        name: 'Tom (Reihe 3 rechts)',
        statement: '„Ich war um 11:38 Uhr kurz drin – die Dose war noch halb voll und Sina stand davor.“',
      },
    ],
    questions: [
      'Wer hat die Kekse gegessen?',
      'Welcher Satz widerspricht direkt Toms Beobachtung?',
      'Warum scheiden Mila und Leon wegen der Tinte aus?',
      'Wohin führt die Krümelspur genau?',
      'Welche zwei Sachspuren liegen zusätzlich an der Dose?',
    ],
    solution:
      '1) Sina. 2) Sina sagt, sie habe das Zimmer nicht betreten – Tom sah sie aber um 11:38 Uhr direkt vor der Dose. 3) Mila nutzt Bleistift, Leon einen schwarzen Gelstift. 4) Bis Reihe 3, Platz links (Sinas Platz). 5) Blaue Tinte auf dem Deckel und eine gelbe Büroklammer daneben.',
  },
  {
    id: 'fall-06',
    caseNumber: 'FALL 06',
    title: 'Das rote Fahrrad am Osttor',
    location: 'Fahrradständer Nord',
    time: 'Freitag, 15:05 Uhr',
    difficulty: 'Mittel',
    story:
      'Um genau 15:05 Uhr wird ein rotes Fahrrad geklaut. Das Zahlenschloss ist nicht aufgebrochen. Die Südtor-Kamera zeigt kein rotes Rad – am Zaun des Osttors hängt ein Fetzen einer grauen Regenjacke. Vom Ständer zum Osttor braucht man zu Fuß 6 Min., mit dem Rad 2 Min. Vom Osttor zum Bäcker sind es mit dem Rad 6 Min.',
    witnesses: [
      {
        name: 'Bäckerin',
        statement: '„Genau um 15:13 Uhr sauste jemand auf dem roten Rad bei mir vorbei!“',
      },
      {
        name: 'Paul (blaue Jacke)',
        statement: '„Ich fuhr um 15:05 Uhr am Südtor los – auf dem Kamerabild bin ich zu sehen.“',
      },
      {
        name: 'David (graue Regenjacke, Riss am Ärmel)',
        statement: '„Ich bin gemütlich zu Fuß zum Osttor spaziert und hatte es gar nicht eilig.“',
      },
    ],
    questions: [
      'Durch welches Tor ist der Dieb geflohen – und woher weißt du das?',
      'Wann wäre man frühestens beim Bäcker, wenn man bis zum Osttor zu Fuß geht?',
      'Wie viele Minuten dauert die Fahrt, wenn man sofort ab dem Ständer radelt?',
      'Was verrät das nicht aufgebrochene Zahlenschloss über den Täter?',
      'Wer ist der Dieb und welches Kleidungsstück beweist es?',
    ],
    solution:
      '1) Osttor (Südtor-Kamera zeigt kein rotes Rad; Jackenfetzen hängt am Osttor). 2) 15:05 + 6 + 6 = 15:17 Uhr. 3) 2 + 6 = 8 Minuten (Ankunft genau 15:13 Uhr!). 4) Der Dieb kannte den Zahlencode – also vermutlich jemand aus der Schule. 5) David (graue Regenjacke mit Riss am Ärmel).',
  },
  {
    id: 'fall-07',
    caseNumber: 'FALL 07',
    title: 'Schatten im Chemielabor',
    location: 'Chemieraum',
    time: 'Mittwoch, 17:40 Uhr',
    difficulty: 'Mittel',
    story:
      'Im Chemieraum wurde ein Reagenzglas mit stark riechender Essigsäure umgestoßen. Blaues Lackmuspapier färbt sich in der Pfütze sofort rot. Ein Fenster steht offen, der Boden ist 1 Meter weit nass vom Regen – laut Wetterbericht regnet es seit genau 17:15 Uhr in Strömen. Auf dem Stuhl liegt ein Kittel mit dem Kürzel „M.“.',
    witnesses: [
      {
        name: 'Marco (Kürzel „M.“)',
        statement: '„Ich bin um 17:30 Uhr rausgegangen – da war es draußen noch knochentrocken!“',
      },
      {
        name: 'Marie (Kürzel „M.“)',
        statement: '„Ich hatte nachmittags frei. Mein Zugticket zeigt 17:20 Uhr im Nachbarort.“',
      },
      {
        name: 'Lukas',
        statement: '„Ich habe im Labor nur mit Seifenlauge gearbeitet – die ist nicht sauer.“',
      },
    ],
    questions: [
      'Woran erkennt man chemisch, dass die Flüssigkeit eine Säure ist?',
      'Wie viele Minuten regnete es bereits, als Marco angeblich um 17:30 Uhr ging?',
      'Warum war das Kürzel „M.“ im Kittel zunächst eine Falle?',
      'Wer ist zweifelsfrei entlastet – und wodurch?',
      'Wer hat das Reagenzglas umgestoßen?',
    ],
    solution:
      '1) Sie riecht nach Essig und färbt blaues Lackmuspapier rot (pH < 7). 2) 15 Minuten (17:15–17:30 Uhr). 3) Sowohl Marco als auch Marie haben das Kürzel „M.“. 4) Marie (Zugticket 17:20 im Nachbarort) und Lukas (Seifenlauge ist alkalisch, nicht sauer). 5) Marco.',
  },
  {
    id: 'fall-08',
    caseNumber: 'FALL 08',
    title: 'Der falsche Geburtstagsbrief',
    location: 'Schließfach von Lea',
    time: 'Montagmorgen',
    difficulty: 'Mittel',
    story:
      'In Leas Fach liegt ein gefälschter „Absagebrief“ für ihre Feier. Er hat keine Briefmarke, ist als Dreieck gefaltet und mit lila Fineliner geschrieben. Darin steht: „Ich komme am 05/14 villeicht nicht, weil ich seid gestern krank bin.“',
    witnesses: [
      {
        name: 'Amelie',
        statement: '„Ich schreibe nur mit blauem Füller. Datum schreibe ich immer 14.05.“',
      },
      {
        name: 'Benni',
        statement: '„Ich habe keinen lila Stift. Und ich weiß, dass man ‚seit gestern‘ mit t schreibt.“',
      },
      {
        name: 'Celine',
        statement: '„Ich war das nicht!“ (In ihrem Heft steht ‚villeicht‘, ‚seid gestern‘ und ‚05/14‘; im Mäppchen liegt ein lila Fineliner.)',
      },
      {
        name: 'Klassensprecher',
        statement: '„Celine faltet ihre Zettel im Klassenrat immer genau als Dreieck.“',
      },
    ],
    questions: [
      'Wer hat den falschen Brief geschrieben?',
      'Finde alle drei Schreib-/Datumsfehler im Zitat aus dem Brief.',
      'Was verrät die fehlende Briefmarke über den Absender?',
      'Welche zwei Gegenstände/Gewohnheiten passen außerdem genau zu Celine?',
      'Warum kann Amelie es nicht gewesen sein?',
    ],
    solution:
      '1) Celine. 2) „05/14“ → „14.05.“, „villeicht“ → „vielleicht“, „seid gestern“ → „seit gestern“. 3) Der Brief kam nicht per Post, sondern wurde direkt in der Schule eingeworfen. 4) Lila Fineliner im Mäppchen und Dreiecksfaltung. 5) Sie schreibt mit blauem Füller und nutzt das normale Format „14.05.“.',
  },
  {
    id: 'fall-09',
    caseNumber: 'FALL 09',
    title: 'Der vergessene Rucksack im Bus',
    location: 'Schulbus, Linie 4',
    time: 'Dienstag, 14:10 Uhr',
    difficulty: 'Knifflig',
    story:
      'Im Schulbus blieb ein roter Rucksack mit Katzen-Anhänger liegen. Vier Kinder (Anna, Ben, Clara, David) saßen hintereinander in Reihe 1 bis 4. Jeder hatte eine eigene Rucksackfarbe (blau, rot, grün, schwarz) und einen eigenen Anhänger (Schlüssel, Stern, Katze, Fußball).',
    clues: [
      'Anna sitzt in Reihe 1 mit dem blauen Rucksack und dem Schlüssel-Anhänger.',
      'David sitzt in Reihe 4 mit dem grünen Rucksack und dem Fußball-Anhänger.',
      'Der schwarze Rucksack steht in Reihe 2 und gehört nicht Clara.',
      'Ben trägt keinen Katzen-Anhänger.',
    ],
    witnesses: [
      {
        name: 'Busfahrer',
        statement: '„Einer der vier Rucksäcke rutschte in Reihe 3 unter den Sitz!“',
      },
    ],
    questions: [
      'Wem gehört der rote Rucksack mit dem Katzen-Anhänger?',
      'In welcher Reihe sitzt Ben – und welche Farbe hat sein Rucksack?',
      'Welcher Anhänger hängt an Bens Rucksack?',
      'Welche beiden Personen stehen durch die Hinweise sofort fest?',
      'Wer sitzt genau hinter Anna?',
    ],
    solution:
      '1) Clara (Reihe 3). 2) Reihe 2, schwarzer Rucksack. 3) Stern-Anhänger (da Ben keine Katze trägt). 4) Anna (Reihe 1: blau, Schlüssel) und David (Reihe 4: grün, Fußball). 5) Ben (Reihe 2).',
  },
  {
    id: 'fall-10',
    caseNumber: 'FALL 10',
    title: 'Der geknackte Tresor-Zettel',
    location: 'Redaktion der Schülerzeitung',
    time: 'Freitag, letzte Stunde',
    difficulty: 'Knifflig',
    story:
      'Der kleine Geldtresor mit den Kuchenverkauf-Einnahmen (186 €) ist zu – jemand hat den Zettel mit der Nummer versteckt! Auf dem Tisch klebt nur ein Zettel mit vier Hinweisen und einer seltsamen Zeile in Rückwärtsschrift: „SE RAW OMIT“.',
    clues: [
      '1. Ziffer: Ecken von einem Dreieck und einem Quadrat zusammen.',
      '2. Ziffer: Wie viele „e“ stecken im Satz „Kuchenverkauf bringt viel Geld“?',
      '3. Ziffer: 24 ÷ 8.',
      '4. Ziffer: Monat, in dem Weihnachten liegt, minus 10.',
    ],
    witnesses: [
      {
        name: 'Jana',
        statement: '„Ich war ab 14 Uhr krank zu Hause.“',
      },
      {
        name: 'Olli',
        statement: '„Ich habe die Quittung über 186 € sauber abgegeben.“',
      },
      {
        name: 'Sarah',
        statement: '„Timo hat sich heute wieder den ganzen Nachmittag Zettel rückwärts geschrieben.“',
      },
    ],
    questions: [
      'Wie lautet der 4-stellige Tresorcode?',
      'Was ergibt die Quersumme der vier Code-Ziffern (Kontrolle)?',
      'Was heißt die Rückwärtsschrift „SE RAW OMIT“ richtig gelesen?',
      'Warum scheiden Jana und Olli als Scherzkeks aus?',
      'Wie viel € bekommt jeder, wenn die 186 € gleichmäßig durch 6 geteilt werden?',
    ],
    solution:
      '1) 7-4-3-2 (3+4=7 · Kuch[e]nv[e]rkauf bringt vi[e]l G[e]ld=4 · 24÷8=3 · 12−10=2). 2) 7+4+3+2 = 16. 3) „TIMO WAR ES“. 4) Jana war ab 14 Uhr krank, Olli hat die Quittung ordentlich abgegeben. 5) 186 € ÷ 6 = 31 € pro Person.',
  },
];
