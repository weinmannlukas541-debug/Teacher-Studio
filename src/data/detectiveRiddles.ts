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
      'Woran erkennt man sofort, dass die Ausrede nicht stimmt?',
    ],
    solution:
      'Lukas war es. Er behauptet, nur 2 Minuten weg gewesen zu sein, fehlte laut Sportlehrer aber 13 Minuten (10:04–10:17 Uhr) – genau in der Tatzeit. Außerdem fehlt ihm sein linker schwarzer Fahrradhandschuh, der auf dem Fensterbrett lag.',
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
    ],
    solution:
      'Frau Klein lügt. Ohne Strom läuft kein Fernseher – also konnte sie zwischen 19:00 und 19:30 Uhr nicht auf dem Sofa fernsehen. Wahrscheinlich war sie selbst draußen im Flur am Paket.',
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
      'Welches Detail verrät sofort die Wahrheit?',
    ],
    solution:
      'Nein – Herr Vogel hat die Scheibe selbst von innen eingeschlagen (z. B. für die Versicherung). Wenn eine Scheibe von außen eingeworfen wird, fliegen die Glasscherben nach innen in den Laden, nicht nach draußen auf den Gehweg.',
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
      'Wer hat den Comic genommen?',
      'Warum war Emma trotz passender Schuhe eine falsche Fährte?',
    ],
    solution:
      'Felix war es. Seine Schuhe passen exakt zum Abdruck, er hat keinen Zeugen für sein Alibi und die abgerissene Ecke von Seite 142 steckte in seiner Federmappe. Emma ist durch den Zahnarzt-Stempel eindeutig entlastet.',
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
      'Nenne mindestens zwei Beweise, die es zeigen.',
    ],
    solution:
      'Sina hat die Kekse gegessen. Die Krümel führen zu ihrem Platz (Reihe 3 links), ihr blauer Füller ist ausgelaufen, sie behauptet fälschlich, nicht im Zimmer gewesen zu sein – und Tom hat sie um 11:38 Uhr direkt vor der Dose gesehen.',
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
      'Wann wäre man frühestens beim Bäcker, wenn man bis zum Osttor zu Fuß geht?',
      'Wer war der Fahrraddieb und warum?',
    ],
    solution:
      'David war es. Zu Fuß bis zum Osttor + Rad bis zum Bäcker dauert 6 + 6 = 12 Minuten (Ankunft 15:17 Uhr). Das Rad war aber schon nach 8 Minuten (15:13 Uhr) dort – er fuhr also sofort ab dem Ständer los. Zudem passt der Jackenfetzen am Zaun zu seinem Riss.',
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
      'Wer hat das Reagenzglas umgestoßen?',
      'Welche zwei Hinweise entlarven die Lüge?',
    ],
    solution:
      'Marco war es. Es regnete bereits seit 17:15 Uhr – seine Aussage, um 17:30 Uhr sei es noch trocken gewesen, ist eine Lüge. Marie ist durch ihr Zugticket entlastet und Lukas’ Seifenlauge passt nicht zur Essigsäure.',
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
      'Finde alle Fehler im Zitat aus dem Brief.',
    ],
    solution:
      'Celine hat den Brief geschrieben – fünf Merkmale passen genau (lila Fineliner, Dreiecksfaltung, „05/14“, „villeicht“, „seid gestern“). Richtig wäre: „14.05.“, „vielleicht“ und „seit gestern“.',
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
      'In welcher Reihe sitzen Ben und Clara?',
    ],
    solution:
      'Clara gehört der rote Rucksack mit dem Katzen-Anhänger (Reihe 3). Auflösung: Reihe 1 = Anna (blau, Schlüssel) · Reihe 2 = Ben (schwarz, Stern) · Reihe 3 = Clara (rot, Katze) · Reihe 4 = David (grün, Fußball).',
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
      'Wer hat den Streich gespielt (lies die Rückwärtsschrift)?',
    ],
    solution:
      'Tresorcode: 7-4-3-2 (3+4 = 7 · Kuch[e]nv[e]rkauf bringt vi[e]l G[e]ld = 4 · 24÷8 = 3 · 12−10 = 2). Rückwärts gelesen heißt „SE RAW OMIT“: „TIMO WAR ES“ – Timo hat den Streich gespielt!',
  },
];
