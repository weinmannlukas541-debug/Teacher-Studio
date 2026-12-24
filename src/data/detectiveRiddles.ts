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
  tips: [string, string, string];
  solution: string;
}

export interface BigDetectiveRiddle {
  id: string;
  caseNumber: string;
  title: string;
  location: string;
  time: string;
  difficulty: 'Mittel' | 'Knifflig' | 'Profi';
  story: string[];
  evidence: string[];
  witnesses: DetectiveWitness[];
  suspects: string[];
  questions: string[];
  tips: [string, string, string];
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
    tips: [
      'Vergleiche genau, wer von 10:05 bis 10:15 Uhr einen echten Zeugen oder Beweis hat.',
      'Rechne die Zeitspanne zwischen 10:04 und 10:17 Uhr aus!',
      'Achte darauf, was auf dem Fensterbrett lag und warum jemand ins Schulhaus lief.',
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
    tips: [
      'Frage dich: Was braucht man für die Aktivitäten von Herrn Weber und Frau Klein?',
      'Zwischen 19:00 und 19:30 Uhr gab es im gesamten Haus keinen Strom!',
      'Funktioniert ein Fernseher bei einem Stromausfall?',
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
    tips: [
      'Stell dir vor, du wirfst einen Ball von draußen gegen eine Scheibe – wohin fliegt das Glas?',
      'Schau genau auf den Satz: „Fast alle Glasscherben liegen draußen auf dem Gehweg.“',
      'Wenn die Scherben draußen liegen, wurde die Scheibe von innen kaputtgemacht!',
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
    tips: [
      'Zwei Personen haben die richtige Schuhgröße und das richtige Profil – wer von beiden hat ein echtes Alibi?',
      'Ein Zahnarzt-Stempel beweist genau, wo Emma zwischen 13:10 und 13:45 Uhr war.',
      'Achte auf die kleine Papierecke in Felix’ Federmappe!',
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
    tips: [
      'Folge zuerst der Krümelspur – wer sitzt in Reihe 3, Platz links?',
      'Vergleiche die Farbe der Tinte am Deckel mit den Stiften der Kinder.',
      'Lies die Aussagen von Sina und Tom direkt hintereinander!',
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
    tips: [
      'Rechne beide Zeiten ab 15:05 Uhr aus: einmal zu Fuß bis zum Osttor, einmal komplett mit dem Rad.',
      'Die Bäckerin sah das rote Rad exakt 8 Minuten nach dem Diebstahl (15:13 Uhr)!',
      'Schau, wessen Jacke genau zum Fetzen am Osttor passt.',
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
    tips: [
      'Es gibt zwei Personen mit dem Anfangsbuchstaben „M.“ – schau genau auf ihre Beweise.',
      'Prüfe die Uhrzeit des Regens (17:15 Uhr) gegen Marcos Behauptung (17:30 Uhr).',
      'Blaues Lackmuspapier wird bei Säuren rot – Seifenlauge ist alkalisch!',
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
    tips: [
      'Suche im Briefzitat nach einem ungewöhnlichen Datum und zwei Rechtschreibfehlern.',
      'Eselsbrücke: „seit“ mit t gehört zu ZeiT!',
      'Vergleiche Stiftfarbe und Faltung mit allen Aussagen.',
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
    tips: [
      'Zeichne 4 Zeilen für Reihe 1 bis 4 auf einen Schmierzettel und trage Anna (1) und David (4) zuerst ein.',
      'Für Reihe 2 und 3 bleiben nur noch Ben und Clara übrig.',
      'Da der schwarze Rucksack in Reihe 2 nicht Clara gehört, muss er Ben gehören!',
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
    tips: [
      'Zähle die „e“ ganz langsam Buchstabe für Buchstabe in jedem einzelnen Wort!',
      'Weihnachten ist im Dezember – der wievielte Monat ist das?',
      'Lies „SE RAW OMIT“ von ganz rechts nach ganz links!',
    ],
    solution:
      '1) 7-4-3-2 (3+4=7 · Kuch[e]nv[e]rkauf bringt vi[e]l G[e]ld=4 · 24÷8=3 · 12−10=2). 2) 7+4+3+2 = 16. 3) „TIMO WAR ES“. 4) Jana war ab 14 Uhr krank, Olli hat die Quittung ordentlich abgegeben. 5) 186 € ÷ 6 = 31 € pro Person.',
  },
];

export const BIG_DETECTIVE_RIDDLES: BigDetectiveRiddle[] = [
  {
    id: 'gross-01',
    caseNumber: 'GROSS 01',
    title: 'Das Geheimnis der verschwundenen Goldmünze',
    location: 'Ausstellungsraum der Schule',
    time: 'Dienstag, 14:00–14:25 Uhr',
    difficulty: 'Mittel',
    story: [
      'Bei der kleinen Schul-Ausstellung wurde zwischen 14:00 und 14:25 Uhr eine wertvolle alte Goldmünze aus der Glasvitrine gestohlen. Merkwürdig ist: Die Vitrine zeigt keinerlei Kratzer – das Schloss war ordentlich mit dem 3-stelligen Zahlencode geöffnet worden.',
      'Der Zettel mit dem Code lag in der Schublade von Frau Sommer. Am Boden vor dem Blumenkübel am Hintereingang findet die Detektiv-AG feuchte rote Tonerde-Krümel und einen einzelnen abgerissenen blauen Kunststoffknopf. Genau um 14:18 Uhr fiel außerdem der Bewegungsmelder am Hintereingang für 20 Sekunden aus, weil jemand ein Stromkabel gelockert hatte.',
    ],
    evidence: [
      'Unbeschädigte Glasvitrine (3-stelliger Code wurde eingegeben)',
      'Feuchte rote Tonerde-Krümel vom Hintereingang',
      'Ein abgerissener blauer Kunststoffknopf',
      'Bewegungsmelder um 14:18 Uhr für 20 Sek. unterbrochen (gelockertes Kabel)',
    ],
    witnesses: [
      {
        name: 'Frau Sommer (Leiterin)',
        statement:
          '„Ich war von 13:55 bis 14:30 Uhr durchgehend in der Cafeteria. Meine Quittung ist von 14:14 Uhr, und zwei Eltern saßen neben mir.“',
      },
      {
        name: 'Tobias (Technik-AG, blauer Kittel)',
        statement:
          '„Ich habe nur um 14:05 Uhr kurz den Beamer überprüft und bin dann direkt nach Hause gegangen.“ (An seinem Kittel fehlt ein blauer Knopf, an seinen Schuhen klebt rote Tonerde.)',
      },
      {
        name: 'Nadine (Klassenfotografin)',
        statement:
          '„Ich stand im Schulhof und habe um 14:12 und 14:20 Uhr Fotos gemacht – beide haben einen Zeitstempel.“',
      },
      {
        name: 'Herr Kramer (Hausmeister)',
        statement:
          '„Um 14:16 Uhr sah ich einen Jungen im blauen Kittel direkt neben dem Blumenkübel am Hintereingang vorbeischleichen.“',
      },
    ],
    suspects: ['Frau Sommer', 'Tobias', 'Nadine', 'Herr Kramer'],
    questions: [
      'Wie viele Minuten dauerte das Tatzeitfenster (14:00–14:25 Uhr) genau?',
      'Warum war es vermutlich kein fremder Einbrecher, der die Vitrine aufgebrochen hat?',
      'Wer kannte sich mit dem gelockerten Stromkabel des Bewegungsmelders am ehesten aus?',
      'Welche zwei Personen sind sicher entlastet – und durch welche Beweise?',
      'Welche zwei Sachspuren verbinden den Täter direkt mit dem Hintereingang?',
      'Welcher Widerspruch steckt zwischen Tobias’ Aussage und Herrn Kramers Beobachtung?',
      'Wie könntest du den blauen Knopf endgültig als Beweis überprüfen?',
      'Wo könnte der Täter die Goldmünze auf seinem Weg versteckt haben?',
    ],
    tips: [
      'Schau genau auf die Uhrzeit 14:18 Uhr und wer in der Technik-AG ist.',
      'Frau Sommer hat eine Quittung und Eltern als Zeugen; Nadine hat Fotos mit Zeitstempel.',
      'Vergleiche Tobias’ blauen Kittel und seine Schuhe mit den Spuren am Blumenkübel!',
    ],
    solution:
      'Tobias war es. 1) 25 Minuten. 2) Keine Kratzer – der Code wurde eingegeben. 3) Tobias (Technik-AG). 4) Frau Sommer (Cafeteria-Quittung 14:14 + Eltern) & Nadine (Fotos 14:12/14:20). 5) Rote Tonerde-Krümel + blauer Knopf. 6) Tobias behauptet, nach 14:05 direkt heimgegangen zu sein – Herr Kramer sah ihn aber um 14:16 am Hintereingang. 7) Form/Farbe/Fadenrest des Knopfes exakt mit Tobias’ Kittel vergleichen. 8) Jackentasche, Rucksack, Fahrradrahmen oder Versteck am Hintereingang.',
  },
  {
    id: 'gross-02',
    caseNumber: 'GROSS 02',
    title: 'Sabotage beim Seifenkisten-Rennen',
    location: 'Rennstrecke am Sportplatz',
    time: 'Samstag, 10:15–10:40 Uhr',
    difficulty: 'Mittel',
    story: [
      'Kurz vor dem großen Start um 11:00 Uhr testet Lena zum Glück noch einmal ihre Bremse – und erschrickt: Der Bremszug ihrer grünen Seifenkiste wurde zwischen 10:15 und 10:40 Uhr absichtlich gelockert!',
      'Direkt neben dem Vorderrad liegt ein 10er-Gabelschlüssel mit einem kleinen gelben Lackpunkt am Griff und ein halbes Zitronenbonbon-Papier. Auf der weißen Abdeckung der Seifenkiste prangt ein dunkler Fingerabdruck mit Fahrradfett. Lena selbst trägt die ganze Zeit saubere weiße Rennhandschuhe.',
    ],
    evidence: [
      'Locker geschraubter Bremszug an Lenas grüner Seifenkiste',
      '10er-Gabelschlüssel mit kleinem gelbem Lackpunkt (Markierung von Team Rot)',
      'Halbes Zitronenbonbon-Papier neben dem Vorderrad',
      'Schwarzer Fingerabdruck mit Fahrradfett (Lena trägt weiße Handschuhe)',
    ],
    witnesses: [
      {
        name: 'Kai (Team Rot)',
        statement:
          '„Ich habe von 10:10 bis 10:45 Uhr nur mein Fahrrad am Grillstand geputzt.“',
      },
      {
        name: 'Grillwirt',
        statement:
          '„Stimmt nicht ganz: Um 10:22 Uhr lief Kai Richtung Seifenkisten los und kam erst um 10:35 Uhr mit ganz dunklen Fettfingern zurück!“',
      },
      {
        name: 'Miriam (Team Blau)',
        statement:
          '„Ich habe durchgehend an der Anmeldung Startnummern verteilt – Herr Weber stand die ganze Zeit neben mir.“',
      },
      {
        name: 'Jonas (Lenas Beifahrer)',
        statement:
          '„Ich saß ab 10:15 Uhr mit zwei Freunden auf der Tribüne. Außerdem hatte ich nur einen 13er-Schlüssel dabei.“',
      },
      {
        name: 'Herr Beck (Schiedsrichter)',
        statement:
          '„Um 10:28 Uhr hörte ich Werkzeugklappern an der grünen Kiste und sah jemanden ein Zitronenbonbon lutschen.“',
      },
    ],
    suspects: ['Kai (Team Rot)', 'Miriam (Team Blau)', 'Jonas', 'Herr Beck'],
    questions: [
      'Warum ist zum Glück niemand in Gefahr geraten?',
      'Wie viele Minuten lang fehlte Kai laut Grillwirt beim Grillstand?',
      'Wieso passt der gefundene Gabelschlüssel eindeutig nicht zu Jonas?',
      'Welcher Hinweis auf dem Schlüssel führt direkt zu einem bestimmten Team?',
      'Welche zwei Beobachtungen (Grillwirt & Herr Beck) ergänzen sich perfekt?',
      'Warum kann Miriam die Kiste nicht manipuliert haben?',
      'Wieso beweist der schwarze Fett-Abdruck, dass es nicht Lena selbst war?',
      'Welche faire Konsequenz sollte die Rennleitung für so eine Sabotage festlegen?',
    ],
    tips: [
      'Vergleiche Kais Aussage mit der des Grillwirts – achte auf die Uhrzeiten!',
      'Team Rot markiert sein Werkzeug mit gelben Lackpunkten.',
      'Rechne aus, wie lange Kai fehlte (10:22 bis 10:35 Uhr) – liegt 10:28 Uhr genau dazwischen?',
    ],
    solution:
      'Kai (Team Rot) war es. 1) Weil Lena die Bremse vor dem Start getestet hat. 2) 13 Minuten (10:22–10:35). 3) Jonas hatte nur einen 13er-Schlüssel, nicht einen 10er. 4) Der gelbe Lackpunkt gehört zu Team Rot. 5) Kai fehlte 10:22–10:35 Uhr und Herr Beck hörte um 10:28 Werkzeugklappern. 6) Durchgehend bei der Anmeldung mit Zeuge Herr Weber. 7) Lena trug weiße Handschuhe. 8) Disqualifikation, Entschuldigung & Reparaturpflicht / Sicherheitsgespräch.',
  },
  {
    id: 'gross-03',
    caseNumber: 'GROSS 03',
    title: 'Der nächtliche Einbruch ins Baumhaus',
    location: 'Baumhaus im Hinterhof',
    time: 'Freitagabend, 20:30–21:15 Uhr',
    difficulty: 'Knifflig',
    story: [
      'Am Samstagmorgen entdecken Mila und Sam, dass jemand am Freitagabend zwischen 20:30 und 21:15 Uhr in ihr Baumhaus geklettert ist. Weg ist nur die große Taschenlampe – alles andere blieb liegen.',
      'Am Leiterholz kleben zwei weiße Wollfäden. Im weichen Beet unter der Leiter finden sie nasse Schuhabdrücke in Größe 41 und einen angeknabberten roten Apfel, der sauber bis auf den Stiel abgenagt wurde. Seltsam: Das Gartentor quietscht sehr laut – und Wachhund Bello bellt eigentlich bei jedem Fremden sofort los. Diese Nacht blieb Bello völlig still!',
    ],
    evidence: [
      'Fehlende große Taschenlampe im Baumhaus',
      'Zwei weiße Wollfäden am Leiterholz',
      'Nasse Schuhabdrücke Größe 41 im Beet unter der Leiter',
      'Roter Apfel, sauber bis auf den Stiel abgenagt',
      'Wachhund Bello bellte trotz quietschendem Gartentor überhaupt nicht',
    ],
    witnesses: [
      {
        name: 'Tom (Nachbarsjunge, Gr. 41)',
        statement:
          '„Ich war den ganzen Freitagabend bei meiner Oma und habe überhaupt nichts gehört.“ (Er trägt oft einen weißen Wollpulli.)',
      },
      {
        name: 'Toms Oma',
        statement:
          '„Stimmt nicht – Tom ist schon um 20:15 Uhr losgelaufen! Er hatte noch einen roten Apfel aus meinem Korb in der Jacke.“',
      },
      {
        name: 'Frau König (Nachbarin)',
        statement:
          '„Um 20:50 Uhr flackerte kurz Licht im Baumhaus. Aber Bello blieb im Garten ganz still – als würde er die Person kennen!“',
      },
      {
        name: 'Elias (Cousin, Gr. 38)',
        statement:
          '„Ich habe ab 20:00 Uhr bei Freunden übernachtet – meine Eltern können das bestätigen.“',
      },
      {
        name: 'Sina (Freundin, Gr. 37)',
        statement:
          '„Ich habe eine Apfelallergie und war im Kino – hier ist mein Ticket (19:30–21:40 Uhr).“',
      },
    ],
    suspects: ['Tom', 'Elias', 'Sina', 'Frau König'],
    questions: [
      'Warum war das laute Quietschen des Gartentors für die Ermittler so wichtig?',
      'Wieso konnte ein völlig Fremder kaum unbemerkt durch das Gartentor gehen?',
      'Welche zwei Fehler macht Tom in seiner eigenen Aussage?',
      'Nenne drei Sachspuren, die exakt zu Tom passen.',
      'Warum scheidet Sina gleich aus ZWEI Gründen sicher aus?',
      'Welche Schuhgröße beweist, dass Elias nicht auf der Leiter stand?',
      'Was beobachtete Frau König exakt um 20:50 Uhr?',
      'Wofür könnte Tom die Taschenlampe gebraucht haben – und wie klärt man es freundlich?',
    ],
    tips: [
      'Frage dich: Bei wem bellt ein Wachhund NICHT?',
      'Vergleiche Toms Aussage mit der seiner Oma (Uhrzeit 20:15 Uhr & roter Apfel!).',
      'Kombiniere Schuhgröße 41, weiße Wollfäden und Apfel-Allergie!',
    ],
    solution:
      'Tom war es. 1) Wenn es quietscht, hätte Bello bei Fremden sofort gebellt. 2) Bello kennt Tom als Nachbarsjungen und blieb still. 3) Er behauptet, den ganzen Abend bei Oma gewesen zu sein – sie schickte ihn aber um 20:15 los. 4) Größe 41, weiße Wollfäden (Pulli), roter Apfel von Oma (plus Bello bleibt ruhig). 5) Apfelallergie + Kinoticket 19:30–21:40. 6) Elias hat nur Gr. 38 statt 41. 7) Licht im Baumhaus & stillen Hund. 8) Z. B. für seinen dunklen Heimweg oder zum Lesen; ruhig ansprechen und zurückgeben lassen.',
  },
  {
    id: 'gross-04',
    caseNumber: 'GROSS 04',
    title: 'Das Rätsel um das letzte Notenblatt',
    location: 'Probenraum der Musikschule',
    time: 'Donnerstag, 17:45–18:10 Uhr',
    difficulty: 'Profi',
    story: [
      'Vor dem großen Konzert um 18:30 Uhr ist plötzlich die Mappe mit dem letzten Solo-Notenblatt vom Notenpult im Probenraum verschwunden. Das Fenster zum Kastanienbaum steht einen Spalt offen, und auf dem Parkett klebt nasses grünes Kastanienlaub.',
      'Statt der Notenmappe liegen auf dem Pult zwei Dinge: ein kleiner Harzblock (Geigen-Kolophonium) mit dem eingeritzten Buchstaben „R.“ und ein halber Busfahrschein der Linie 7, abgestempelt genau um 17:38 Uhr direkt an der Haltestelle vor der Musikschule.',
    ],
    evidence: [
      'Fehlende Solo-Notenmappe (Tatzeit 17:45–18:10 Uhr)',
      'Geigen-Kolophonium (Harzblock) mit eingeritztem „R.“',
      'Abgestempelter Busfahrschein Linie 7 (17:38 Uhr vor der Schule)',
      'Nasses Kastanienlaub vor dem angelehnten Fenster',
    ],
    witnesses: [
      {
        name: 'Romy (Geige, „R.“)',
        statement:
          '„Ich kann es gar nicht gewesen sein – ich bin erst um 18:15 Uhr in der Musikschule angekommen!“',
      },
      {
        name: 'Rafael (Trompete, „R.“)',
        statement:
          '„Ich habe von 17:40 bis 18:15 Uhr mit fünf anderen im Flur eingespielt.“ (Musiklehrerin bestätigt.)',
      },
      {
        name: 'Ben (Schlagzeug)',
        statement:
          '„Ich war ab 17:30 Uhr durchgehend auf der Hauptbühne beim Aufbauen.“ (Hausmeister bestätigt.)',
      },
      {
        name: 'Lara (Klavier)',
        statement:
          '„Um 18:02 Uhr ging ich am Kastanienbaum vorbei. Das Fenster war angelehnt, und dahinter stand jemand mit einem Geigenkasten.“',
      },
    ],
    suspects: ['Romy', 'Rafael', 'Ben', 'Lara'],
    questions: [
      'Wozu braucht man ein Kolophonium – und zu welchem Instrument gehört es?',
      'Warum war das Kürzel „R.“ am Anfang nicht sofort eindeutig?',
      'Wie widerlegt der Busfahrschein (17:38 Uhr) Romys eigene Aussage?',
      'Welche Rolle spielt die Trompete bzw. Rafaels Aussage beim Ausschließen?',
      'Wer hat Ben für die gesamte Tatzeit ein bestätigtes Alibi gegeben?',
      'Was sah Lara um 18:02 Uhr am angelehnten Fenster genau?',
      'Warum klebte nasses Kastanienlaub im Probenraum auf dem Parkett?',
      'Verfasse in 2–3 Sätzen deinen vollständigen Ermittlungsschluss für die Musikschule.',
    ],
    tips: [
      'Ein Geigen-Kolophonium gehört nicht zu Trompete oder Schlagzeug!',
      'Prüfe die Uhrzeit auf dem abgestempelten Busfahrschein (17:38 Uhr) gegen Romys Ankunft (18:15 Uhr).',
      'Kombiniere Laras Beobachtung um 18:02 Uhr (Geigenkasten!) mit dem „R.“ auf dem Harzblock.',
    ],
    solution:
      'Romy war es. 1) Zum Einreiben des Geigenbogens (Geige). 2) Romy und Rafael beginnen beide mit „R.“. 3) Der Schein zeigt, dass jemand der Linie 7 schon 17:38 vor der Schule war – 37 Min. früher als Romy zugibt. 4) Rafael spielt Trompete (kein Kolophonium) und hat mit 5 anderen + Lehrerin ein Alibi. 5) Der Hausmeister. 6) Eine Person mit Geigenkasten hinter dem angelehnten Fenster. 7) Jemand öffnete das Fenster oder lehnte es an, wodurch Laub hereinkam. 8) Romy war früher da (Ticket 17:38), ließ ihr Kolophonium („R.“) liegen und wurde um 18:02 mit Geigenkasten am Fenster gesehen.',
  },
];
