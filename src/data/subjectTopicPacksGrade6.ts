import { TopicPackSpec } from './subjectTopicPacksTypes';

export const TOPIC_PACKS_GRADE_6: TopicPackSpec[] = [
  // ===================== PHYSIK (Klasse 6: Magnetschwebebahn & Akustik) =====================
  {
    id: 'phy_maglev',
    subject: 'Physik',
    gradeLevel: 'Klasse 6',
    title: 'Magnetschwebebahn & Magnetismus',
    subtitle: 'Pole, Elektromagnete, Schweben, Linearantrieb & Transrapid-Technik',
    description:
      'Wie Dauermagnete und Elektromagnete wirken, wie eine Magnetschwebebahn berührungsfrei schwebt, beschleunigt und bremst — inkl. Chancen und Grenzen.',
    accentHex: '#d97706',
    objectives: [
      'Magnetische Pole (Nordpol/Südpol) sowie Anziehung und Abstoßung sicher anwenden',
      'Aufbau und Steuerbarkeit eines Elektromagneten (Spule, Eisenkern, Stromstärke) erklären',
      'Schweben, Seitenführung und Linearantrieb einer Magnetschwebebahn (z. B. Transrapid) beschreiben',
    ],
    merksatz:
      'Gleichnamige Pole stoßen sich ab, ungleichnamige ziehen sich an. Eine Magnetschwebebahn nutzt schaltbare Elektromagnete im Fahrzeug und am Fahrweg: Dadurch schwebt sie berührungsfrei ohne Rollreibung und wird durch wandernde Magnetfelder angetrieben.',
    cloze: {
      title: 'Funktionsprinzip der Magnetschwebebahn',
      text: 'Jeder Magnet besitzt einen Nordpol und einen [[1:Südpol]]. Gleichnamige Pole stoßen sich ab, während ungleichnamige Pole sich [[2:anziehen]]. In einer Magnetschwebebahn sorgen regelbare [[3:Elektromagnete]] für das Schweben über dem Fahrweg. Weil keine Räder auf Schienen rollen, entfällt beim Fahren die [[4:Rollreibung]].',
      words: ['Südpol', 'anziehen', 'Elektromagnete', 'Rollreibung'],
      solution: '1. Südpol · 2. anziehen · 3. Elektromagnete · 4. Rollreibung',
    },
    mc: {
      prompt: 'Warum setzt eine Magnetschwebebahn Elektromagnete statt ausschließlich fester Dauermagnete ein?',
      options: [
        'Weil Dauermagnete niemals Eisen anziehen können.',
        'Weil man Elektromagnete über den Strom ein- und ausschalten, umpolen und fein regeln kann.',
        'Weil Elektromagnete keinen Strom benötigen.',
        'Weil Elektromagnete immer leichter als Luft sind.',
      ],
      correctIndex: 1,
      solution:
        'Richtig ist: Elektromagnete lassen sich über den elektrischen Strom gezielt ein-/ausschalten, in ihrer Stärke regeln (Abstand halten!) und für den Antrieb blitzschnell umpolen.',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch? Prüfe Aussagen zu Magnetismus und Magnetschwebebahn.',
      items: [
        {
          statement: 'Wenn man einen Stabmagneten in der Mitte durchbricht, erhält man wieder zwei vollständige Magnete mit je einem Nord- und Südpol.',
          isTrue: true,
        },
        {
          statement: 'Ein Eisenkern im Inneren einer stromdurchflossenen Spule verstärkt das Magnetfeld deutlich.',
          isTrue: true,
        },
        {
          statement: 'Eine Magnetschwebebahn benötigt besonders große Stahlräder für die Beschleunigung auf 400 km/h.',
          isTrue: false,
        },
        {
          statement: 'Ohne Rollreibung zwischen Rad und Schiene bleibt bei hohem Tempo vor allem der Luftwiderstand als Bremskraft.',
          isTrue: true,
        },
      ],
    },
    matching: {
      prompt: 'Bauteil der Magnetschwebebahn und Aufgabe zuordnen',
      pairs: [
        { left: 'Tragmagnet (unten)', right: 'Hält das Fahrzeug ca. 10 mm schwebend am Fahrweg' },
        { left: 'Führungsmagnet (seitlich)', right: 'Stabilisiert die Spur seitlich ohne Berührung' },
        { left: 'Langstator im Fahrweg', right: 'Erzeugt ein Wanderfeld für Antrieb und Bremsen' },
        { left: 'Abstandssensor', right: 'Misst laufend den Luftspalt und regelt den Strom nach' },
      ],
    },
    openTasks: [
      {
        title: 'Dauermagnet vs. Elektromagnet',
        prompt: 'Nenne die drei wesentlichen Bauteile eines einfachen Elektromagneten und erkläre zwei Möglichkeiten, seine Magnetkraft deutlich zu verstärken.',
        solution:
          'Bauteile: Stromquelle, aufgewickelter isolierter Draht (Spule) und ein Eisenkern im Inneren.\nVerstärkung: 1. Stromstärke erhöhen; 2. Mehr Drahtwindungen verwenden (oder weichmagnetischen Eisenkern einsetzen).',
        expectation: 'Spule, Eisenkern, Stromquelle sowie mindestens zwei Verstärkungsmaßnahmen korrekt benannt.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Wie kommt die Bahn vorwärts? (Linearantrieb)',
        prompt: 'Erkläre anschaulich, wie wechselnde Magnetpole am Fahrweg (Wanderfeld) die schwebende Bahn nach vorn ziehen und auch wieder abbremsen können.',
        solution:
          'Vor den Magneten des Fahrzeugs wird am Fahrweg jeweils der entgegengesetzte Pol geschaltet (Anziehung nach vorn), dahinter der gleiche Pol (Abstoßung). Wandert dieses Muster im Takt nach vorn, fährt die Bahn mit. Zum Bremsen wird das Wanderfeld entgegengesetzt geschaltet.',
        expectation: 'Zusammenspiel von Anziehung voran, Abstoßung dahinter und Umpolung verständlich erklärt.',
        points: 5,
        afb: 'AFB II',
      },
      {
        title: 'Schwebespalt konstant halten',
        prompt: 'Wenn viele Fahrgäste einsteigen, wird der Zug schwerer und droht abzusinken. Wie sorgt die Technik dafür, dass der etwa 1 cm breite Schwebespalt trotzdem gleich bleibt?',
        solution:
          'Sensoren messen tausendmal pro Sekunde den genauen Abstand zum Fahrweg. Wird der Zug schwerer, erhöht die Steuerung automatisch die Stromstärke in den Tragmagneten, sodass ihre Hubkraft sofort zunimmt.',
        expectation: 'Regelkreis aus Abstandssensor und Erhöhung der Stromstärke korrekt beschrieben.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Magnetschwebebahn vs. ICE – Vor- und Nachteile bewerten',
        prompt: 'Nenne zwei Vorteile einer Magnetschwebebahn gegenüber einem klassischen Rad-Schiene-Zug (z. B. ICE) und erkläre einen wichtigen Grund, warum es bisher nur wenige Strecken gibt.',
        solution:
          'Vorteile: Sehr hohe Geschwindigkeiten (über 430 km/h), kein Verschleiß durch Rad-Schiene-Reibung, leiser bei mittlerem Tempo, starke Steigungen möglich.\nNachteil/Grund: Sehr hohe Baukosten für komplett neue eigene Fahrwege und nicht kompatibel mit dem vorhandenen Schienennetz.',
        expectation: 'Je zwei Vorteile und ein überzeugender wirtschaftlicher/infrastruktureller Nachteil genannt.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich wende die Polgesetze (Anziehung/Abstoßung) sicher auf Alltags- und Technikbeispiele an.',
      'Ich erkläre Aufbau, Regelbarkeit und Verstärkung eines Elektromagneten.',
      'Ich beschreibe Schweben, Führung, Antrieb und Vor-/Nachteile einer Magnetschwebebahn.',
    ],
  },
  {
    id: 'phy_acoustics_6',
    subject: 'Physik',
    gradeLevel: 'Klasse 6',
    title: 'Akustik: Schall, Töne & Lärmschutz',
    subtitle: 'Schallerzeugung, Schallausbreitung, Tonhöhe, Lautstärke & Ohrschutz',
    description:
      'Wie schwingende Körper Schall erzeugen, warum man im Weltall nichts hört und wie man sich wirksam vor Lärm schützt.',
    accentHex: '#d97706',
    objectives: [
      'Zusammenhang zwischen mechanischer Schwingung, Schallquelle und Schallempfänger erklären',
      'Schallausbreitung in Gasen, Flüssigkeiten und Festkörpern vergleichen',
      'Frequenz (Tonhöhe in Hz) und Amplitude (Lautstärke in dB) unterscheiden',
    ],
    merksatz:
      'Schall entsteht immer durch schwingende Körper und breitet sich als Welle in Luft, Wasser oder festen Stoffen aus – niemals im Vakuum. Schnelle Schwingungen (hohe Frequenz) ergeben hohe Töne, starke Ausschläge (große Amplitude) ergeben laute Töne.',
    cloze: {
      title: 'Wie wir Töne und Geräusche hören',
      text: 'Jede Schallquelle führt schnelle hin- und hergehende [[1:Schwingungen]] aus. Damit sich Schall ausbreiten kann, braucht er einen Stoff als Träger; im luftleeren [[2:Vakuum]] hört man nichts. Die Tonhöhe hängt von der Frequenz ab und wird in [[3:Hertz]] gemessen. Die Lautstärke gibt man in [[4:Dezibel]] an.',
      words: ['Schwingungen', 'Vakuum', 'Hertz', 'Dezibel'],
      solution: '1. Schwingungen · 2. Vakuum · 3. Hertz · 4. Dezibel',
    },
    mc: {
      prompt: 'Was passiert mit dem Ton einer Gitarrensaite, wenn man sie stärker anzupft (größere Auslenkung)?',
      options: [
        'Der Ton wird deutlich höher.',
        'Der Ton wird lauter, die Tonhöhe bleibt aber gleich.',
        'Der Ton breitet sich nicht mehr in der Luft aus.',
        'Die Frequenz verdoppelt sich.',
      ],
      correctIndex: 1,
      solution: 'Richtig ist: Die Amplitude wird größer, daher wird der Ton lauter bei gleicher Tonhöhe.',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'In festen Stoffen (z. B. Eisenbahnschiene) breitet sich Schall schneller aus als in Luft.', isTrue: true },
        { statement: 'Der Schall legt in Luft rund 340 Meter pro Sekunde zurück.', isTrue: true },
        { statement: 'Astronauten können auf dem Mond ohne Funkgerät miteinander sprechen, weil der Mond nahe der Erde liegt.', isTrue: false },
        { statement: 'Dauerhafter Lärm über 85 dB kann das Gehör schädigen.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Akustische Begriffe zuordnen',
      pairs: [
        { left: 'Frequenz (Hz)', right: 'Anzahl der Schwingungen pro Sekunde (Tonhöhe)' },
        { left: 'Amplitude', right: 'Stärke der Auslenkung (Lautstärke)' },
        { left: 'Ultraschall', right: 'Töne über 20.000 Hz (für Fledermäuse hörbar)' },
        { left: 'Echo', right: 'Zurückgeworfener Schall an einer glatten Wand' },
      ],
    },
    openTasks: [
      {
        title: 'Schallgeschwindigkeit beim Gewitter',
        prompt: 'Du siehst einen Blitz und hörst den Donner genau 6 Sekunden später. Berechne, wie weit das Gewitter entfernt ist (Schallgeschwindigkeit in Luft: ca. 340 m/s).',
        solution: 'Entfernung = 340 m/s × 6 s = 2.040 m ≈ 2,04 km.',
        expectation: 'Multiplikation v · t korrekt ausgeführt und in km angegeben.',
        points: 4,
        isCalc: true,
        afb: 'AFB I',
      },
      {
        title: 'Klingel unter der Vakuumglocke',
        prompt: 'Ein eingeschalteter Wecker steht unter einer Glasglocke. Nach und nach wird die Luft herausgepumpt. Beschreibe deine Beobachtung und begründe physikalisch.',
        solution: 'Der Wecker wird immer leiser, bis im Vakuum gar kein Klingeln mehr zu hören ist, obwohl der Klöppel weiter sichtbar schlägt. Ohne Luftteilchen kann keine Schallwelle weitergeleitet werden.',
        expectation: 'Verschwinden des Tons und fehlendes Übertragungsmedium begründet.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Hohe vs. tiefe Töne bei Instrumenten',
        prompt: 'Warum klingen lange, dicke Gitarrensaiten tiefer als kurze, dünne Saiten?',
        solution: 'Lange und schwere Saiten schwingen langsamer (geringere Frequenz in Hertz) und erzeugen deshalb tiefere Töne als kurze, leichte Saiten.',
        expectation: 'Schwingungsgeschwindigkeit bzw. Frequenz mit Tonhöhe verknüpft.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Lärmschutz im Alltag',
        prompt: 'Nenne drei wirksame Maßnahmen, wie man sich oder andere vor starkem Straßen- oder Freizeitlärm schützen kann.',
        solution: '1. Gehörschutz/Kapselgehörschutz auf Konzerten oder Baustellen; 2. Lärmschutzwände und Schallschutzfenster an Hauptstraßen; 3. Kopfhörer-Lautstärke begrenzen und Flüsterasphalt einsetzen.',
        expectation: 'Drei praxisnahe Schutzmaßnahmen am Sender, Übertragungsweg oder Empfänger.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich unterscheide Tonhöhe (Frequenz) und Lautstärke (Amplitude).',
      'Ich berechne Entfernungen mit der Schallgeschwindigkeit in Luft.',
      'Ich erkläre, warum Schall ein Medium braucht und wie wir das Gehör schützen.',
    ],
  },

  // ===================== MATHEMATIK (Klasse 6 Ergänzungen) =====================
  {
    id: 'math_decimals_6',
    subject: 'Mathematik',
    gradeLevel: 'Klasse 6',
    title: 'Dezimalzahlen & Größen im Alltag',
    subtitle: 'Stellenwerttafel, Runden, Rechnen mit Kommazahlen & Umwandeln von Brüchen',
    description:
      'Dezimalbrüche sicher vergleichen, schriftlich addieren, subtrahieren, multiplizieren und in Brüche sowie Einheiten umrechnen.',
    accentHex: '#0284c7',
    objectives: [
      'Nachkommastellen (Zehntel, Hundertstel, Tausendstel) in der Stellenwerttafel bestimmen',
      'Dezimalzahlen der Größe nach ordnen und sinnvoll runden',
      'Mit Kommazahlen sicher schriftlich rechnen und zwischen Bruch und Dezimalzahl wechseln',
    ],
    merksatz:
      'Beim Addieren und Subtrahieren von Dezimalzahlen schreibt man immer Komma unter Komma. Beim Multiplizieren hat das Ergebnis so viele Nachkommastellen, wie beide Faktoren zusammen besitzen.',
    formulaLatex: '\\frac{1}{2}=0{,}5 \\quad \\frac{1}{4}=0{,}25 \\quad \\frac{3}{4}=0{,}75 \\quad \\frac{1}{5}=0{,}2',
    cloze: {
      title: 'Regeln für Dezimalzahlen',
      text: 'Die erste Ziffer hinter dem Komma nennt man [[1:Zehntel]], die zweite Hundertstel. Beim schriftlichen Addieren muss stets [[2:Komma]] unter Komma stehen. Wenn man eine Dezimalzahl mit 100 multipliziert, rückt das Komma um [[3:zwei]] Stellen nach rechts. Der Bruch drei Viertel entspricht der Dezimalzahl [[4:0,75]].',
      words: ['Zehntel', 'Komma', 'zwei', '0,75'],
      solution: '1. Zehntel · 2. Komma · 3. zwei · 4. 0,75',
    },
    mc: {
      prompt: 'Welche Dezimalzahl ist am größten?',
      options: ['0,409', '0,49', '0,099', '0,485'],
      correctIndex: 1,
      solution: 'Richtig ist 0,49 (= 0,490 > 0,485 > 0,409 > 0,099).',
    },
    trueFalse: {
      prompt: 'Wahr oder Falsch?',
      items: [
        { statement: 'Nullen ganz am Ende hinter dem Komma (z. B. 2,5 = 2,50) verändern den Wert nicht.', isTrue: true },
        { statement: '0,6 · 0,4 ergibt 2,4.', isTrue: false },
        { statement: 'Gerundet auf eine Nachkommastelle (Zehntel) ergibt 3,47 den Wert 3,5.', isTrue: true },
        { statement: '1/8 entspricht als Dezimalzahl genau 0,125.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Bruch und passende Dezimalzahl verbinden',
      pairs: [
        { left: '1/2', right: '0,5' },
        { left: '1/4', right: '0,25' },
        { left: '3/5', right: '0,6' },
        { left: '7/100', right: '0,07' },
      ],
    },
    openTasks: [
      {
        title: 'Schriftlich mit Dezimalzahlen rechnen',
        prompt: 'Berechne schriftlich:\na) 14,78 + 5,6 + 0,34\nb) 20,5 − 7,86\nc) 3,4 · 1,2',
        solution: 'a) 20,72\nb) 12,64\nc) 4,08 (34 · 12 = 408, zwei Nachkommastellen).',
        expectation: 'Kommastellung und Nachkommastellen bei allen drei Teilaufgaben korrekt.',
        points: 6,
        isCalc: true,
        afb: 'AFB I',
      },
      {
        title: 'Brüche und Dezimalzahlen umwandeln',
        prompt: 'Wandle um: a) 3/20 in eine Dezimalzahl; b) 0,35 in einen vollständig gekürzten Bruch.',
        solution: 'a) 3/20 = 15/100 = 0,15\nb) 0,35 = 35/100 = 7/20.',
        expectation: 'Erweitern auf Zehnerpotenz bzw. vollständiges Kürzen korrekt.',
        points: 4,
        isCalc: true,
        afb: 'AFB II',
      },
      {
        title: 'Klassenausflug einkaufen',
        prompt: 'Für ein Klassenpicknick kauft Mia 4 Packungen Brötchen zu je 1,85 € und 3 Flaschen Saft zu je 1,49 €. Sie bezahlt mit einem 20-€-Schein. Wie viel Wechselgeld bekommt sie zurück?',
        solution: '4 · 1,85 € = 7,40 €; 3 · 1,49 € = 4,47 €; Summe = 11,87 €. Wechselgeld: 20,00 € − 11,87 € = 8,13 €.',
        expectation: 'Zwischensummen, Gesamtsumme und Rückgeld mit Einheit berechnet.',
        points: 5,
        isCalc: true,
        afb: 'AFB II',
      },
      {
        title: 'Fehleranalyse Kommastelle',
        prompt: 'Tom rechnet 2,5 : 0,5 = 0,5 und meint: „Dividieren macht eine Zahl immer kleiner.“ Erkläre, warum Tom falsch liegt, und gib das richtige Ergebnis an.',
        solution: 'Wenn man durch eine Zahl zwischen 0 und 1 teilt, wird das Ergebnis größer: Wie oft passt 0,5 in 2,5? Genau 5-mal! Das richtige Ergebnis lautet 5.',
        expectation: 'Kommaverschiebung (25 : 5 = 5) und Alltagsbegründung erklärt.',
        points: 4,
        isCalc: true,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich ordne und runde Dezimalzahlen sicher.',
      'Ich addiere, subtrahiere und multipliziere Dezimalzahlen fehlerfrei.',
      'Ich wandle wichtige Brüche und Dezimalzahlen ineinander um.',
    ],
  },
  {
    id: 'math_angles_6',
    subject: 'Mathematik',
    gradeLevel: 'Klasse 6',
    title: 'Winkel, Kreise & Achsensymmetrie',
    subtitle: 'Winkelarten, Geodreieck-Messung, Winkelsumme & Spiegelungen',
    description:
      'Winkel präzise messen und zeichnen, Winkelarten klassifizieren sowie Symmetrieachsen und Kreisbegriffe sicher nutzen.',
    accentHex: '#0284c7',
    objectives: [
      'Spitze, rechte, stumpfe, gestreckte und überstumpfe Winkel nach Gradmaß unterscheiden',
      'Winkel mit dem Geodreieck exakt messen und zeichnen',
      'Neben- und Scheitelwinkel sowie Symmetrieachsen konstruieren und begründen',
    ],
    merksatz:
      'Ein Vollkreis hat 360°, ein gestreckter Winkel 180° und ein rechter Winkel 90°. Nebenwinkel ergänzen sich stets zu 180°, Scheitelwinkel sind genau gleich groß.',
    cloze: {
      title: 'Grundwissen Winkel und Kreis',
      text: 'Ein Winkel von genau 90° heißt [[1:rechter]] Winkel. Ist ein Winkel zwischen 0° und 90° groß, nennt man ihn [[2:spitzer]] Winkel. Im Kreis ist der Durchmesser doppelt so lang wie der [[3:Radius]]. Zwei sich gegenüberliegende Winkel an einer Geradenkreuzung heißen [[4:Scheitelwinkel]] und sind gleich groß.',
      words: ['rechter', 'spitzer', 'Radius', 'Scheitelwinkel'],
      solution: '1. rechter · 2. spitzer · 3. Radius · 4. Scheitelwinkel',
    },
    mc: {
      prompt: 'Wie groß ist ein stumpfer Winkel?',
      options: [
        'Genau 90°',
        'Zwischen 90° und 180°',
        'Kleiner als 90°',
        'Zwischen 180° und 360°',
      ],
      correctIndex: 1,
      solution: 'Richtig ist „Zwischen 90° und 180°“.',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Ein Kreis hat unendlich viele Symmetrieachsen.', isTrue: true },
        { statement: 'Die Innenwinkelsumme in jedem Dreieck beträgt 360°.', isTrue: false },
        { statement: 'Ein Quadrat besitzt genau 4 Symmetrieachsen.', isTrue: true },
        { statement: 'Die Uhrzeiger bilden um 3:00 Uhr einen rechten Winkel von 90°.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Gradmaß und Winkelart zuordnen',
      pairs: [
        { left: '38°', right: 'Spitzer Winkel' },
        { left: '90°', right: 'Rechter Winkel' },
        { left: '135°', right: 'Stumpfer Winkel' },
        { left: '240°', right: 'Überstumpfer Winkel' },
      ],
    },
    openTasks: [
      {
        title: 'Winkelarten bestimmen',
        prompt: 'Bestimme die Winkelart zu folgenden Größen: α = 18°, β = 180°, γ = 112°, δ = 295°.',
        solution: 'α = spitzer Winkel, β = gestreckter Winkel, γ = stumpfer Winkel, δ = überstumpfer Winkel.',
        expectation: 'Alle vier Winkel korrekt klassifiziert.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Winkel an Geradenkreuzung berechnen',
        prompt: 'Zwei Geraden schneiden sich. Ein Winkel beträgt α = 62°. Wie groß sind sein Nebenwinkel β und sein Scheitelwinkel γ?',
        solution: 'Nebenwinkel β = 180° − 62° = 118°; Scheitelwinkel γ = 62°.',
        expectation: '180°-Ergänzung und Gleichheit der Scheitelwinkel angewendet.',
        points: 4,
        isCalc: true,
        afb: 'AFB II',
      },
      {
        title: 'Überstumpfen Winkel mit dem Geodreieck zeichnen',
        prompt: 'Beschreibe in 2–3 Schritten, wie du mit einem normalen Geodreieck einen überstumpfen Winkel von 230° zeichnest.',
        solution: 'Möglichkeit 1: 360° − 230° = 130° abtragen und außen den 230°-Bogen markieren. Möglichkeit 2: 180° (gestreckten Winkel) verlängern und weitere 50° antragen.',
        expectation: 'Einer der beiden korrekten Konstruktionswege nachvollziehbar beschrieben.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Uhrzeiger-Winkel Knobelaufgabe',
        prompt: 'Welchen kleineren Winkel schließen Stunden- und Minutenzeiger einer analogen Uhr genau um 4:00 Uhr ein? Begründe deine Rechnung.',
        solution: 'Ein Vollkreis (360°) hat 12 Stundenabschnitte, also 360° : 12 = 30° pro Stunde. Bei 4:00 Uhr liegen 4 Abschnitte dazwischen: 4 · 30° = 120°.',
        expectation: '30° je Stundenfeld und Multiplikation mit 4 nachvollziehbar.',
        points: 4,
        isCalc: true,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich benenne alle sechs Winkelarten richtig.',
      'Ich berechne Neben-, Scheitel- und Dreieckswinkel sicher.',
      'Ich zeichne und messe spitze, stumpfe und überstumpfe Winkel präzise.',
    ],
  },

  // ===================== DEUTSCH (Klasse 6 Ergänzungen) =====================
  {
    id: 'de_fables_6',
    subject: 'Deutsch',
    gradeLevel: 'Klasse 6',
    title: 'Fabeln lesen, untersuchen & umschreiben',
    subtitle: 'Aufbau, Tiereigenschaften, Lehre/Moral & eigenes Fabelschreiben',
    description:
      'Klassische Fabeln (z. B. Äsop, La Fontaine, Lessing) analysieren, Tiereigenschaften entschlüsseln und eigene Fabeln verfassen.',
    accentHex: '#dc2626',
    objectives: [
      'Merkmale und typischen dreiteiligen Aufbau einer Fabel (Ausgangssituation – Konflikt – Lösung/Lehre) erkennen',
      'Typische menschliche Schwächen und Stärken hinter den Fabeltieren deuten',
      'Eine eigene Fabel anschaulich im Präteritum und mit passender Moral formulieren',
    ],
    merksatz:
      'Fabeln sind kurze, lehrreiche Erzählungen, in denen meist Tiere mit menschlichen Eigenschaften sprechen und handeln. Am Ende steht eine oft sprichwörtliche Lehre (Moral) für uns Menschen.',
    cloze: {
      title: 'Was eine Fabel ausmacht',
      text: 'In einer Fabel handeln meist [[1:Tiere]], die wie Menschen sprechen und denken. Typischerweise treten nur wenige Figuren als Gegenspieler auf, etwa der schlaue [[2:Fuchs]] und der eitle Rabe. Erzählt wird meist im [[3:Präteritum]]. Am Schluss vermittelt die Geschichte eine allgemein gültige [[4:Lehre]] (Moral).',
      words: ['Tiere', 'Fuchs', 'Präteritum', 'Lehre'],
      solution: '1. Tiere · 2. Fuchs · 3. Präteritum · 4. Lehre',
    },
    mc: {
      prompt: 'Welche menschliche Eigenschaft verkörpert in klassischen Fabeln meistens der Fuchs?',
      options: [
        'Besondere Langsamkeit',
        'List, Schläue und Schmeichelei',
        'Gutmütige Naivität',
        'Fleiß und Sparsamkeit',
      ],
      correctIndex: 1,
      solution: 'Richtig ist „List, Schläue und Schmeichelei“.',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Fabeln spielen an genau datierten historischen Orten mit hunderten Nebenfiguren.', isTrue: false },
        { statement: 'Der Aufbau einer Fabel gliedert sich häufig in Ausgangssituation, Konflikt (Rede/Gegenrede) und Lösung.', isTrue: true },
        { statement: 'Die Ameise steht in Fabeln oft für Fleiß und Vorsorge.', isTrue: true },
        { statement: 'Eine Fabel hat das Ziel, dem Leser einen Spiegel vorzuhalten und zum Nachdenken anzuregen.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Fabeltier und typische Eigenschaft verbinden',
      pairs: [
        { left: 'Löwe', right: 'Macht, Stolz, Herrschaft' },
        { left: 'Lamm', right: 'Unschuld, Wehrlosigkeit' },
        { left: 'Esel', right: 'Sturheit oder Gutgläubigkeit' },
        { left: 'Rabe', right: 'Eitelkeit und Leichtgläubigkeit' },
      ],
    },
    openTasks: [
      {
        title: 'Aufbau einer Fabel benennen',
        prompt: 'Nenne die drei bzw. vier typischen Bausteine im Aufbau einer Fabel in der richtigen Reihenfolge.',
        solution: '1. Ausgangssituation (Ort, Figuren), 2. Konflikt / Handlung mit Rede und Gegenrede, 3. Lösung / Ergebnis, 4. Lehre (Moral).',
        expectation: 'Schritte des klassischen Fabelaufbaus vollständig genannt.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Fabel „Fuchs und Rabe“ deuten',
        prompt: 'In „Der Fuchs und der Rabe“ lobt der Fuchs den Gesang des Raben, bis der Rabe den Schnabel öffnet und den Käse verliert. Formuliere eine passende Moral dazu.',
        solution: 'Wer sich durch falsche Schmeicheleien blenden lässt, verliert leicht das, was er hat (Vorsicht vor Schmeichlern!).',
        expectation: 'Treffende Lehre auf menschliches Verhalten übertragen.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Wörtliche Rede richtig setzen',
        prompt: 'Schreibe den Dialog korrekt mit Satzzeichen und Anführungszeichen:\nDer Hase spottete du bist viel zu langsam für ein Wettrennen Die Schildkröte antwortete wir werden sehen wer zuerst am Ziel ist',
        solution: 'Der Hase spottete: „Du bist viel zu langsam für ein Wettrennen!“ Die Schildkröte antwortete: „Wir werden sehen, wer zuerst am Ziel ist.“',
        expectation: 'Doppelpunkt, Anführungszeichen unten/oben und Satzschlusszeichen korrekt.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Kurze Fabel selbst verfassen',
        prompt: 'Schreibe eine kurze eigene Fabel (5–7 Sätze) mit zwei Tieren zu dem Sprichwort: „Hochmut kommt vor dem Fall.“',
        solution: 'Beispiel: Ein prächtiger Pfau prahlte vor einer unscheinbaren Ente mit seinen Federn und weigerte sich, bei einem Sturm Schutz im Schilf zu suchen. Der Wind zerzauste sein schweres Rad, während die Ente sicher im Wasser schwamm. Nasse und beschämte Federn lehrten ihn Bescheidenheit. Lehre: Hochmut kommt vor dem Fall.',
        expectation: 'Passende Tierrollen, Konflikt, Präteritum und stimmiger Bezug zur Moral.',
        points: 6,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich erkenne den Aufbau und typische Tiereigenschaften in Fabeln.',
      'Ich formuliere die Lehre einer Fabel präzise.',
      'Ich schreibe eigene Fabeln im Präteritum mit richtiger Zeichensetzung bei wörtlicher Rede.',
    ],
  },
  {
    id: 'de_reports_6',
    subject: 'Deutsch',
    gradeLevel: 'Klasse 6',
    title: 'Sachlich berichten & Vorgänge beschreiben',
    subtitle: 'W-Fragen, Zeitungsbericht, Unfallbericht & Rezept-/Bastelanleitung',
    description:
      'Sachliche Informationstexte ohne Wertung verfassen, W-Fragen vollständig beantworten und Abläufe logisch gliedern.',
    accentHex: '#dc2626',
    objectives: [
      'Den Unterschied zwischen spannender Erzählung und sachlichem Bericht klar einhalten',
      'Alle wichtigen W-Fragen (Wer? Was? Wann? Wo? Wie? Warum?) im Bericht abdecken',
      'Eine Vorgangsbeschreibung übersichtlich im Präsens und mit genauen Zeitangaben schreiben',
    ],
    merksatz:
      'Ein Bericht informiert sachlich, knapp und objektiv im Präteritum über ein vergangenes Ereignis (W-Fragen!). Eine Vorgangsbeschreibung erklärt im Präsens Schritt für Schritt, wie etwas immer wieder gelingt.',
    cloze: {
      title: 'Bericht und Vorgangsbeschreibung im Vergleich',
      text: 'Ein Unfall- oder Zeitungsbericht verzichtet auf Gefühle und schmückende Adjektive und bleibt streng [[1:sachlich]]. Er beantwortet die wichtigsten [[2:W-Fragen]] und steht meist in der Zeitform [[3:Präteritum]]. Eine Bau- oder Kochanleitung gehört zu den Vorgangsbeschreibungen und wird im [[4:Präsens]] geschrieben.',
      words: ['sachlich', 'W-Fragen', 'Präteritum', 'Präsens'],
      solution: '1. sachlich · 2. W-Fragen · 3. Präteritum · 4. Präsens',
    },
    mc: {
      prompt: 'Welcher Satz passt am besten in einen sachlichen Bericht?',
      options: [
        'Plötzlich tauchte wie aus dem Nichts ein riesiges, furchterregendes Feuerwehrauto auf!',
        'Um 14:15 Uhr rückte die Feuerwehr mit drei Fahrzeugen zur Turnhalle der Schiller-Schule aus.',
        'Zum Glück ging alles noch einmal super gut aus – puh!',
        'Der arme Hausmeister bekam bestimmt einen Riesenschreck.',
      ],
      correctIndex: 1,
      solution: 'Richtig ist der zweite Satz: präzise Zeit-, Orts- und Faktenangabe ohne Wertung.',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Im Bericht dürfen eigene Vermutungen als sichere Tatsachen dargestellt werden.', isTrue: false },
        { statement: 'Bei einem Bericht steht die korrekte zeitliche Reihenfolge der Ereignisse im Mittelpunkt.', isTrue: true },
        { statement: 'In einer Vorgangsbeschreibung helfen Satzanfänge wie „Zuerst“, „Danach“ und „Abschließend“.', isTrue: true },
        { statement: 'Einkaufs- oder Materiallisten gehören oft an den Anfang einer Vorgangsbeschreibung.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'W-Frage und passende Information verbinden',
      pairs: [
        { left: 'Wer?', right: 'Klasse 6b mit Frau Weber' },
        { left: 'Wann?', right: 'Am Dienstag, 12. Mai, gegen 10:30 Uhr' },
        { left: 'Wo?', right: 'Auf dem Schulhof neben der Sporthalle' },
        { left: 'Warum?', right: 'Weil der Alarmknopf versehentlich gedrückt wurde' },
      ],
    },
    openTasks: [
      {
        title: 'Erzählung vs. Bericht umformulieren',
        prompt: 'Formuliere folgenden Satz sachlich für einen Schulbericht um:\n„Wahnsinn! Gestern Nachmittag flitzte unser total verrückter Klassenhamster blitzschnell aus seinem Käfig und versteckte sich fies unterm Schrank!“',
        solution: 'Am gestrigen Nachmittag entkam der Klassenhamster aus seinem Käfig und versteckte sich unter einem Schrank im Klassenraum.',
        expectation: 'Wertende Ausrufe und schmückende Adjektive gestrichen, sachliches Präteritum.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Fehlende W-Frage finden',
        prompt: 'Lies die Notiz: „Gestern stürzte ein Radfahrer vor dem Bäcker und verletzte sich leicht am Knie.“ Welche zwei wichtigen W-Fragen fehlen noch für einen guten Bericht?',
        solution: 'Es fehlen vor allem genaue Angaben zu „Wann?“ (Uhrzeit), „Wie?“ (Unfallhergang), „Warum?“ (Ursache, z. B. nasses Laub) und ggf. „Wo?“ (genauer Straßenname/Ort).',
        expectation: 'Mindestens zwei fehlende W-Fragen treffend benannt.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Vorgangsbeschreibung gliedern',
        prompt: 'Schreibe eine knappe, klare Vorgangsbeschreibung (4 Schritte im Präsens) dafür, wie man ein Fahrrad verkehrssicher prüft oder einen Papierflieger faltet.',
        solution: 'Beispiel Fahrradcheck: Zuerst prüft man den Luftdruck beider Reifen. Danach kontrolliert man Vorder- und Hinterradbremse auf sichere Wirkung. Anschließend testet man Klingel sowie Vorder- und Rücklicht. Abschließend stellt man die Sattelhöhe passend ein.',
        expectation: 'Präsens, logische Schrittfolge und passende Satzverknüpfer.',
        points: 5,
        afb: 'AFB II',
      },
      {
        title: 'Kurzen Bericht verfassen',
        prompt: 'Verfasse anhand dieser Stichpunkte einen sachlichen Kurzbericht (4–5 Sätze):\nSchul-Sponsorenlauf · Freitag 9–11 Uhr · Sportplatz · 240 Schülerinnen und Schüler · 1.850 € Spenden für neue Pausenspielgeräte.',
        solution: 'Am Freitag fand zwischen 9:00 und 11:00 Uhr auf dem Sportplatz der jährliche Sponsorenlauf statt. Rund 240 Schülerinnen und Schüler aller Jahrgänge nahmen daran teil. Gemeinsam erliefen sie einen Spendenbetrag von 1.850 Euro. Mit dem Geld werden nun neue Spielgeräte für den Pausenhof angeschafft.',
        expectation: 'Alle Stichpunkte sachlich, chronologisch und im Präteritum verarbeitet.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich beachte beim Berichten alle W-Fragen und bleibe sachlich im Präteritum.',
      'Ich vermeide Gefühlsausbrüche und Übertreibungen in Sachtexten.',
      'Ich schreibe Vorgangsbeschreibungen übersichtlich und im Präsens.',
    ],
  },

  // ===================== ENGLISCH (Klasse 6 Ergänzungen) =====================
  {
    id: 'en_future_modals_6',
    subject: 'Englisch',
    gradeLevel: 'Klasse 6',
    title: 'Going-to-Future, Modal Verbs & London',
    subtitle: 'Zukunftspläne ausdrücken, Höflichkeit/Regeln & Sightseeing-Wortschatz',
    description:
      'Pläne und Absichten mit „going to“ formulieren, Modalverben (can, must, may, should) sicher einsetzen und über eine Klassenfahrt nach London schreiben.',
    accentHex: '#7c3aed',
    objectives: [
      'Zukunftspläne und feste Absichten mit am/is/are + going to + Infinitiv bilden',
      'Modalverben (can/can’t, must/mustn’t, needn’t, should) sinngemäß anwenden',
      'Wortschatz rund um London, Reisen und Wegbeschreibungen sicher verwenden',
    ],
    merksatz:
      'Für feste Pläne und Dinge, die man bereits deutlich kommen sieht, benutzt man am/is/are + going to + Grundform (z. B. „We are going to visit London“). Modalverben bekommen bei he/she/it niemals ein -s!',
    cloze: {
      title: 'Planning our school trip to London',
      text: 'Next week our class [[1:is]] going to travel to London by coach. First, we are going to [[2:visit]] the Tower of London. On the underground you [[3:must]] buy a ticket before you enter. My friend Leo says he [[4:can]] take great photos from the London Eye.',
      words: ['is', 'visit', 'must', 'can'],
      solution: '1. is · 2. visit · 3. must · 4. can',
    },
    mc: {
      prompt: 'Which sentence expresses a rule („Es ist verboten, hier Fotos zu machen“)?',
      options: [
        'You needn’t take photos here.',
        'You mustn’t take photos here.',
        'You are going to take photos here.',
        'You may take photos here.',
      ],
      correctIndex: 1,
      solution: 'Correct: „You mustn’t take photos here.“ („mustn’t“ = nicht dürfen / Verbot).',
    },
    trueFalse: {
      prompt: 'True or False? Check the English grammar rules.',
      items: [
        { statement: '„She can swims fast“ is grammatically correct.', isTrue: false },
        { statement: '„We aren’t going to stay in a hotel“ is a correct negative sentence.', isTrue: true },
        { statement: '„mustn’t“ means „nicht müssen“ (= you don’t have to).', isTrue: false },
        { statement: '„Excuse me, how do I get to Trafalgar Square?“ is polite when asking for directions.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Match modal verb to German meaning',
      pairs: [
        { left: 'mustn’t', right: 'nicht dürfen (Verbot)' },
        { left: 'needn’t / don’t have to', right: 'nicht brauchen / nicht müssen' },
        { left: 'should', right: 'sollte (Ratschlag)' },
        { left: 'may', right: 'dürfen / vielleicht sein' },
      ],
    },
    openTasks: [
      {
        title: 'Weekend plans with going-to-future',
        prompt: 'Complete the sentences with „going to“:\n1. Tom ______ (play) football on Saturday.\n2. We ______ (not/watch) TV tonight.',
        solution: '1. is going to play\n2. aren’t going to watch (are not going to watch).',
        expectation: 'Correct form of „to be“ + going to + infinitive.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'mustn’t or needn’t?',
        prompt: 'Fill in „mustn’t“ or „needn’t“:\n1. In the museum you ______ touch the old paintings.\n2. Today is Sunday, so I ______ get up at 6 a.m.',
        solution: '1. mustn’t (Verbot)\n2. needn’t (nicht nötig).',
        expectation: 'Clear distinction between prohibition and lack of necessity.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Asking for the way in London',
        prompt: 'Write a short dialogue (4 lines) between a tourist asking for the way to Buckingham Palace and a friendly Londoner.',
        solution: 'Tourist: Excuse me, how do I get to Buckingham Palace?\nLocal: Go straight on, then turn left at the traffic lights.\nTourist: Is it far from here?\nLocal: No, just five minutes on foot. You can’t miss it!',
        expectation: 'Polite opening, clear direction phrases, natural dialogue.',
        points: 5,
        afb: 'AFB II',
      },
      {
        title: 'Postcard from London',
        prompt: 'Write 4 sentences on a postcard to your parents: mention one sight you saw yesterday (Simple Past) and two plans for tomorrow (going-to-future).',
        solution: 'Dear Mum and Dad, yesterday we visited the British Museum and saw old Egyptian treasures. Tomorrow we are going to ride on the London Eye and we are going to eat fish and chips near the Thames!',
        expectation: 'Accurate contrast between Simple Past and going-to-future.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'I use am/is/are + going to + verb for plans and intentions.',
      'I distinguish „mustn’t“ (prohibition) from „needn’t“ (no need).',
      'I can ask for and give simple directions in English.',
    ],
  },
  {
    id: 'en_comparison_6',
    subject: 'Englisch',
    gradeLevel: 'Klasse 6',
    title: 'Comparison of Adjectives & Adverbs',
    subtitle: 'Adjektive steigern (-er/-est vs. more/most) & Vergleiche mit as…as',
    description:
      'Einsilbige, mehrsilbige und unregelmäßige Adjektive sicher steigern sowie Personen, Tiere und Hobbys vergleichen.',
    accentHex: '#7c3aed',
    objectives: [
      'Kurze Adjektive mit -er / -est und lange Adjektive mit more / most steigern',
      'Unregelmäßige Steigerungen (good–better–best, bad–worse–worst) sicher beherrschen',
      'Vergleiche mit „than“ und „as … as“ bilden sowie Adjektiv und Adverb unterscheiden',
    ],
    merksatz:
      'Kurze Adjektive (1 Silbe oder -y am Ende) steigert man mit -er/-est (fast – faster – fastest, happy – happier). Lange Adjektive erhalten more/most (interesting – more interesting). Nach Vergleichen folgt „than“.',
    cloze: {
      title: 'How to compare things in English',
      text: 'A cheetah is [[1:faster]] than a lion. For longer adjectives like „exciting“ we use [[2:more]] exciting. The irregular superlative of „good“ is the [[3:best]]. When two things are equal, we say: My bike is as good [[4:as]] yours.',
      words: ['faster', 'more', 'best', 'as'],
      solution: '1. faster · 2. more · 3. best · 4. as',
    },
    mc: {
      prompt: 'Which sentence is grammatically correct?',
      options: [
        'Maths is more easy than French.',
        'My dog is bigger as your dog.',
        'London is bigger than Munich.',
        'This book is the interestingest one.',
      ],
      correctIndex: 2,
      solution: 'Correct: „London is bigger than Munich.“ (big doubles the g; compare with „than“).',
    },
    trueFalse: {
      prompt: 'True or False?',
      items: [
        { statement: '„funny“ becomes „funnier – the funniest“ (y changes to i).', isTrue: true },
        { statement: 'The comparative of „bad“ is „badder“.', isTrue: false },
        { statement: 'Adverbs of manner usually end in -ly (e.g. „He runs quickly“).', isTrue: true },
        { statement: 'In „the tallest boy in our class“, we use „the“ before the superlative.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Match adjective to its comparative & superlative',
      pairs: [
        { left: 'good', right: 'better – the best' },
        { left: 'bad', right: 'worse – the worst' },
        { left: 'heavy', right: 'heavier – the heaviest' },
        { left: 'comfortable', right: 'more comfortable – the most comfortable' },
      ],
    },
    openTasks: [
      {
        title: 'Fill in comparative or superlative',
        prompt: '1. Mount Everest is ______ (high) mountain in the world.\n2. Today the weather is ______ (bad) than yesterday.',
        solution: '1. the highest\n2. worse.',
        expectation: 'Superlative with „the“ and irregular comparative „worse“.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Make comparisons',
        prompt: 'Write 2 comparative sentences comparing a train and a bicycle using „fast“ and „expensive“.',
        solution: 'A train is faster than a bicycle. / A train ticket is more expensive than riding a bicycle (or: A train is more expensive than a bike).',
        expectation: 'Correct -er / more + than structure.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Adjective or Adverb?',
        prompt: 'Choose the right word:\n1. Emma is a very ______ (careful / carefully) driver.\n2. Please speak ______ (quiet / quietly) in the library.',
        solution: '1. careful (describes the noun „driver“)\n2. quietly (describes how to speak).',
        expectation: 'Correct distinction between describing a noun vs. a verb.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Compare two animals or sports',
        prompt: 'Write 4 sentences comparing your two favourite animals or sports using at least one -er form, one more…than form, and one „not as … as“ sentence.',
        solution: 'Example: Dogs are friendlier than cats. However, cats are more independent than dogs. A cat is not as loud as a dog, and dogs are often the best companions for long walks.',
        expectation: 'All three comparison patterns applied accurately.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'I know when to use -er/-est vs. more/most.',
      'I know the irregular forms of good, bad, much/many.',
      'I distinguish adjectives (What is it like?) from adverbs (How does someone do it?).',
    ],
  },

  // ===================== BIOLOGIE (Klasse 6 Ergänzungen) =====================
  {
    id: 'bio_mammals_6',
    subject: 'Biologie',
    gradeLevel: 'Klasse 6',
    title: 'Säugetiere: Bau, Lebensräume & Überwinterung',
    subtitle: 'Kennzeichen, Gebissformen (Raub-/Pflanzen-/Allesfresser) & Winterstrategien',
    description:
      'Wie Säugetiere an Land, im Wasser und in der Luft angepasst sind, wie man Schädel an den Zähnen erkennt und wie Tiere den Winter überstehen.',
    accentHex: '#15803d',
    objectives: [
      'Die gemeinsamen Kennzeichen aller Säugetiere (Fell, Milchdrüsen, gleichwarm, Lunge, Lebendgeburt) benennen',
      'Schneide-, Eck- und Backenzähne den Ernährungstypen zuordnen',
      'Winterschlaf, Winterruhe, Winterstarre und Winteraktivität unterscheiden',
    ],
    merksatz:
      'Säugetiere sind gleichwarme Wirbeltiere, die meist ein Fell tragen, durch Lungen atmen, lebende Junge zur Welt bringen und diese mit Muttermilch säugen. Das Gebiss verrät genau, wovon sich ein Tier ernährt.',
    cloze: {
      title: 'Kennzeichen und Überwinterung der Säugetiere',
      text: 'Alle Säugetiere halten ihre Körpertemperatur konstant, sie sind [[1:gleichwarm]]. Ihre Jungen werden anfangs mit [[2:Muttermilch]] ernährt. Fleischfresser wie der Wolf besitzen besonders spitze [[3:Eckzähne]] zum Festhalten der Beute. Der Igel senkt im Winter seine Körpertemperatur stark ab und hält einen tiefen [[4:Winterschlaf]].',
      words: ['gleichwarm', 'Muttermilch', 'Eckzähne', 'Winterschlaf'],
      solution: '1. gleichwarm · 2. Muttermilch · 3. Eckzähne · 4. Winterschlaf',
    },
    mc: {
      prompt: 'Welches Tier ist ein echtes Säugetier, obwohl es im Wasser lebt?',
      options: ['Der Weiße Hai', 'Der Delfin', 'Der Lachs', 'Der Tintenfisch'],
      correctIndex: 1,
      solution: 'Richtig ist der Delfin (atmet mit Lungen Luft, bringt lebende Junge zur Welt und säugt sie).',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Eichhörnchen und Braunbären wachen in ihrer Winterruhe gelegentlich auf, um versteckte Vorräte zu fressen.', isTrue: true },
        { statement: 'Pflanzenfresser wie das Rind besitzen besonders scharfe Reißzähne zum Zerkleinern von Fleisch.', isTrue: false },
        { statement: 'Fledermäuse sind die einzigen Säugetiere, die aktiv fliegen können.', isTrue: true },
        { statement: 'Wechselwarme Tiere wie der Frosch fallen bei Kälte in eine Winterstarre.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Überwinterungsstrategie und Beispieltier verbinden',
      pairs: [
        { left: 'Winterschlaf', right: 'Igel, Murmeltier, Fledermaus (stark abgesenkte Temperatur)' },
        { left: 'Winterruhe', right: 'Eichhörnchen, Dachs, Bär (wacht zwischendurch auf)' },
        { left: 'Winteraktivität', right: 'Fuchs, Reh, Wildschwein (dichteres Winterfell)' },
        { left: 'Winterstarre', right: 'Eidechse, Grasfrosch (wechselwarm, starr bis Frühling)' },
      ],
    },
    openTasks: [
      {
        title: 'Zähne und Nahrung untersuchen',
        prompt: 'Woran erkennst du beim Vergleich zweier Tierschädel, welches Tier ein Fleischfresser (z. B. Katze) und welches ein Pflanzenfresser (z. B. Pferd) ist?',
        solution: 'Fleischfresser: lange, spitze Eckzähne (Fangzähne) und zackige Reißzähne. Pflanzenfresser: breite, geriffelte Mahlbackenzähne zum Zerreiben harter Gräser, oft Lücke statt großer Eckzähne.',
        expectation: 'Bau von Eck- und Backenzähnen mit Funktion verknüpft.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Winterschlaf vs. Winterruhe',
        prompt: 'Warum darf man einen schlafenden Igel im Winterlaubhaufen möglichst nicht aufwecken?',
        solution: 'Das Aufheizen des Körpers von ca. 5 °C zurück auf 36 °C verbraucht extrem viel gespeicherte Fettenergie, sodass der Igel den restlichen Winter verhungern könnte.',
        expectation: 'Hoher Energieverlust beim Aufwärmen erklärt.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Anpassung des Maulwurfs oder Seehunds',
        prompt: 'Wähle entweder den Maulwurf (unterirdisch) oder den Seehund (Wasser) und nenne drei körperliche Anpassungen an seinen Lebensraum.',
        solution: 'Maulwurf: schaufelförmige Grabpfoten, samtartiges Fell ohne Strichrichtung, verkümmerte Augen / verschließbare Ohren. (Oder Seehund: stromlinienförmiger Körper, dicke Speckschicht, Flossen, verschließbare Nasenlöcher).',
        expectation: 'Drei passende Struktur-Funktions-Merkmale genannt.',
        points: 5,
        afb: 'AFB II',
      },
      {
        title: 'Tierspuren im Winter deuten',
        prompt: 'Füchse haben im Winter ein viel dichteres Fell als im Sommer und jagen weiterhin aktiv. Warum sparen sie trotzdem Energie?',
        solution: 'Das isolierende Winterfell verringert den Wärmeverlust stark (Luftpolster). Zudem bewegen sie sich energiesparend im Schnürgang und nutzen ihren buschigen Schwanz beim Schlafen als Kälteschutz für Nase und Pfoten.',
        expectation: 'Wärmeisolation durch Fell und angepasstes Verhalten beschrieben.',
        points: 4,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich nenne die fünf wichtigsten Merkmale aller Säugetiere.',
      'Ich erkenne Raubtier-, Pflanzenfresser- und Allesfressergebiss.',
      'Ich erkläre Winterschlaf, Winterruhe und Winterstarre am Beispiel.',
    ],
  },
  {
    id: 'bio_flowers_6',
    subject: 'Biologie',
    gradeLevel: 'Klasse 6',
    title: 'Blütenpflanzen: Bau, Bestäubung & Keimung',
    subtitle: 'Blütenorgane, Insekten- vs. Windbestäubung, Fruchtbildung & Samenkeimung',
    description:
      'Vom Aufbau der Kirschblüte über die Zusammenarbeit zwischen Bienen und Blumen bis zu den Keimungsbedingungen eines Samens.',
    accentHex: '#15803d',
    objectives: [
      'Kelchblätter, Kronblätter, Staubblätter und Stempel (Fruchtknoten, Griffel, Narbe) unterscheiden',
      'Insektenbestäubung und Windbestäubung anhand von Blütenmerkmalen erkennen',
      'Bestäubung, Befruchtung sowie Keimungsbedingungen (Wasser, Wärme, Luft) erklären',
    ],
    merksatz:
      'Bei der Bestäubung gelangt Blütenstaub (Pollen) von den Staubbeuteln auf die klebrige Narbe des Stempels. Nach der Befruchtung im Fruchtknoten wachsen Samen und Frucht heran.',
    cloze: {
      title: 'Vom Pollen bis zur Frucht',
      text: 'Bunte [[1:Kronblätter]] und süßer Nektar locken Insekten wie Bienen an. Die männlichen [[2:Staubblätter]] bilden den Blütenstaub (Pollen). Gelangt dieser auf die [[3:Narbe]] des Stempels, spricht man von Bestäubung. Im [[4:Fruchtknoten]] entstehen nach der Befruchtung die Samen.',
      words: ['Kronblätter', 'Staubblätter', 'Narbe', 'Fruchtknoten'],
      solution: '1. Kronblätter · 2. Staubblätter · 3. Narbe · 4. Fruchtknoten',
    },
    mc: {
      prompt: 'Welche Faktoren benötigt ein Bohnensamen unbedingt, um erfolgreich zu keimen?',
      options: [
        'Viel Licht, Dünger und Wind',
        'Wasser, passende Wärme und Sauerstoff (Luft)',
        'Frost, Dunkelheit und trockenen Sand',
        'Nektar und Insekten',
      ],
      correctIndex: 1,
      solution: 'Richtig ist „Wasser, passende Wärme und Sauerstoff (Luft)“.',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Windbestäubte Pflanzen (z. B. Gräser, Hasel) haben meist unscheinbare Blüten und produzieren sehr viele leichte Pollen.', isTrue: true },
        { statement: 'Bestäubung und Befruchtung bedeuten genau dasselbe.', isTrue: false },
        { statement: 'Die Keimblätter versorgen den jungen Keimling zuerst mit gespeicherten Nährstoffen.', isTrue: true },
        { statement: 'Ohne Insektenbestäubung gäbe es deutlich weniger Äpfel, Kirschen und Erdbeeren.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Blütenbestandteil und Funktion verbinden',
      pairs: [
        { left: 'Kelchblätter', right: 'Schützen die noch geschlossene Knospe' },
        { left: 'Kronblätter', right: 'Locken durch Farbe und Duft Insekten an' },
        { left: 'Staubblatt', right: 'Bildet die Pollenkörner' },
        { left: 'Stempel mit Fruchtknoten', right: 'Empfängt Pollen und bildet Samen/Frucht' },
      ],
    },
    openTasks: [
      {
        title: 'Bestäubung und Befruchtung unterscheiden',
        prompt: 'Erkläre den genauen Unterschied zwischen Bestäubung und Befruchtung bei einer Blütenpflanze.',
        solution: 'Bestäubung: Übertragung von Pollen auf die Narbe des Stempels (z. B. durch Biene oder Wind). Befruchtung: Verschmelzung des Pollenschlauch-Zellkerns mit der Eizelle im Fruchtknoten.',
        expectation: 'Beide Vorgänge räumlich und zeitlich sauber unterschieden.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Insektenblüte vs. Windblüte',
        prompt: 'Warum bildet eine Haselstrauch-Blüte keinen Nektar und keine leuchtend bunten Kronblätter?',
        solution: 'Sie wird vom Wind bestäubt und muss keine Insekten anlocken. Stattdessen investiert die Pflanze Energie in riesige Mengen leichten, trockenen Pollens und fiederförmige Narben.',
        expectation: 'Zusammenhang zwischen Bestäuber (Wind) und Blütenbau erklärt.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Keimungsexperiment planen',
        prompt: 'Wie kannst du mit drei Schalen Kressesamen experimentell beweisen, dass Samen für die Keimung sowohl Wasser als auch Wärme brauchen?',
        solution: 'Schale 1 (Kontrolle): feuchtes Tuch bei Zimmertemperatur → keimt. Schale 2: trockenes Tuch bei Zimmertemperatur → keimt nicht (Wasser fehlt). Schale 3: feuchtes Tuch im Kühlschrank → keimt nicht/kaum (Wärme fehlt).',
        expectation: 'Kontrollansatz und Änderung jeweils nur einer Bedingung korrekt.',
        points: 5,
        afb: 'AFB II',
      },
      {
        title: 'Folgen des Bienensterbens',
        prompt: 'Welchen Nutzen haben sowohl die Honigbiene als auch der Apfelbaum vom Blütenbesuch, und welche Folgen hätte ein starker Rückgang wilder Bestäuber?',
        solution: 'Beide profitieren (Symbiose/gegenseitiger Nutzen): Die Biene erhält Nektar und Pollen als Nahrung, der Apfelbaum wird bestäubt und bildet Früchte. Ohne Bestäuber brächen Ernten bei Obst, Gemüse und vielen Wildpflanzen ein.',
        expectation: 'Wechselseitiger Nutzen und ökologische/landwirtschaftliche Folgen benannt.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich benenne alle Teile einer Zwitterblüte sicher.',
      'Ich unterscheide Insekten- und Windbestäubung.',
      'Ich plane ein faires Experiment zu den Keimungsbedingungen.',
    ],
  },

  // ===================== CHEMIE / NAWI (Klasse 6) =====================
  {
    id: 'chem_water_states_6',
    subject: 'Chemie',
    gradeLevel: 'Klasse 6',
    title: 'Laborführerschein, Wasser & Aggregatzustände',
    subtitle: 'Sicherheitsregeln, Glasgeräte, Teilchenmodell & Zustandsübergänge',
    description:
      'Einstieg in chemisches und naturwissenschaftliches Arbeiten: Verhalten im Fachraum, Aggregatzustände des Wassers und Übergänge.',
    accentHex: '#0f766e',
    objectives: [
      'Wichtige Sicherheitsregeln und Grundgeräte im Labor (Reagenzglas, Becherglas, Erlenmeyerkolben) beherrschen',
      'Die drei Aggregatzustände fest, flüssig und gasförmig im Teilchenmodell beschreiben',
      'Alle Übergänge (Schmelzen, Verdampfen, Kondensieren, Erstarren, Sublimieren) benennen',
    ],
    merksatz:
      'Jeder Stoff kann – je nach Temperatur – fest, flüssig oder gasförmig vorliegen. Dabei verändern sich niemals die kleinsten Teilchen selbst, sondern nur ihr Abstand, ihre Ordnung und ihre Bewegung.',
    cloze: {
      title: 'Aggregatzustände und Sicherheit im Labor',
      text: 'Beim Experimentieren im Chemieraum trägt man stets eine [[1:Schutzbrille]] und bindet lange Haare zusammen. Im festen Zustand liegen die Teilchen geordnet und dicht beieinander. Wird Eis erwärmt, beginnt es bei 0 °C zu [[2:schmelzen]]. Geht flüssiges Wasser beim Erhitzen in Wasserdampf über, nennt man das [[3:Verdampfen]]; kühlt Dampf an einer kalten Scheibe ab, entsteht durch [[4:Kondensieren]] wieder flüssiges Wasser.',
      words: ['Schutzbrille', 'schmelzen', 'Verdampfen', 'Kondensieren'],
      solution: '1. Schutzbrille · 2. schmelzen · 3. Verdampfen · 4. Kondensieren',
    },
    mc: {
      prompt: 'Was passiert mit der Temperatur von reinem Wasser, während es bei normalem Luftdruck kocht (siedet)?',
      options: [
        'Sie steigt sofort auf 200 °C weiter.',
        'Sie bleibt bei etwa 100 °C konstant, solange flüssiges Wasser verdampft.',
        'Sie fällt auf 0 °C ab.',
        'Sie schwankt zwischen 20 °C und 80 °C.',
      ],
      correctIndex: 1,
      solution: 'Richtig ist: Die Siedetemperatur von reinem Wasser bleibt bei 100 °C konstant, weil die zugeführte Wärme zum Lösen der Teilchen benötigt wird.',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Im Gaszustand bewegen sich die Teilchen besonders schnell und haben große Abstände zueinander.', isTrue: true },
        { statement: 'Bei einem Experiment darf man an unbekannten Chemikalien direkt tief schnüffeln oder sie probieren.', isTrue: false },
        { statement: 'Erstarren ist der umgekehrte Vorgang zum Schmelzen.', isTrue: true },
        { statement: 'Die Dichte von Eis ist kleiner als die von flüssigem Wasser, weshalb Eis auf Seen oben schwimmt.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Übergang des Aggregatzustands richtig zuordnen',
      pairs: [
        { left: 'fest → flüssig', right: 'Schmelzen (z. B. Eiswürfel in der Sonne)' },
        { left: 'flüssig → gasförmig', right: 'Verdampfen / Verdunsten' },
        { left: 'gasförmig → flüssig', right: 'Kondensieren (z. B. beschlagener Spiegel)' },
        { left: 'flüssig → fest', right: 'Erstarren / Gefrieren' },
      ],
    },
    openTasks: [
      {
        title: 'Vier wichtige Laborregeln',
        prompt: 'Nenne vier zentrale Sicherheitsregeln, die vor jedem Versuch mit Glasgeräten und dem Gasbrenner einzuhalten sind.',
        solution: '1. Schutzbrille aufsetzen; 2. Lange Haare zusammenbinden und keine weiten Ärmel tragen; 3. Im Labor weder essen noch trinken; 4. Reagenzglasöffnung niemals auf Personen richten.',
        expectation: 'Vier klare und korrekte Sicherheitsregeln.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Verdunsten vs. Sieden erklären',
        prompt: 'Nasse Wäsche trocknet auf der Leine schon bei 20 °C, obwohl Wasser erst bei 100 °C siedet. Erkläre den Unterschied zwischen Verdunsten und Sieden.',
        solution: 'Beim Sieden (100 °C) bilden sich überall in der Flüssigkeit Dampfblasen. Beim Verdunsten lösen sich bereits bei niedrigeren Temperaturen die schnellsten Teilchen an der Wasseroberfläche und gehen in die Luft über.',
        expectation: 'Oberflächenprozess bei jeder Temperatur vs. Blasenbildung im Inneren bei 100 °C.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Beschlagene Brille im Winter',
        prompt: 'Warum beschlägt eine kalte Brille sofort mit winzigen Wassertropfen, wenn man im Winter aus der Kälte in ein warmes Klassenzimmer kommt?',
        solution: 'Die warme Zimmerluft enthält unsichtbaren Wasserdampf. Trifft dieser auf die kalten Brillengläser, kühlt er ab und kondensiert zu feinen flüssigen Wassertröpfchen.',
        expectation: 'Fachbegriff Kondensieren und Abkühlung von Wasserdampf korrekt verwendet.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Anomalie des Wassers & Teich im Winter',
        prompt: 'Warum friert ein tiefer Teich im Winter nicht von unten komplett durch, sodass Fische am Grund überleben können?',
        solution: 'Wasser hat bei +4 °C seine größte Dichte und sinkt nach unten. Kälteres Wasser und Eis (0 °C) haben eine geringere Dichte, steigen nach oben und bilden an der Oberfläche eine isolierende Eisschicht.',
        expectation: 'Dichtemaximum bei 4 °C und Schwimmen der Eisschicht erklärt.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich kenne wichtige Laborregeln und einfache Glasgeräte.',
      'Ich benenne alle Aggregatzustände und Zustandsübergänge sicher.',
      'Ich erkläre Schmelzen, Verdunsten und Kondensieren im Teilchenmodell.',
    ],
  },

  // ===================== GESCHICHTE (Klasse 6 Ergänzung) =====================
  {
    id: 'hist_stoneage_egypt_6',
    subject: 'Geschichte',
    gradeLevel: 'Klasse 6',
    title: 'Steinzeit & Hochkultur im Alten Ägypten',
    subtitle: 'Jäger & Sammler, Sesshaftwerdung, Nil, Pharao, Hieroglyphen & Pyramiden',
    description:
      'Vom Nomadentum der Altsteinzeit über die Jungsteinzeit bis zur frühen Hochkultur am Nil mit Verwaltung, Schrift und Götterwelt.',
    accentHex: '#b45309',
    objectives: [
      'Lebensweise der Altsteinzeit (Jäger und Sammler) mit der Jungsteinzeit (Ackerbau und Viehzucht) vergleichen',
      'Bedeutung des Nils („Geschenk des Nils“) für Landwirtschaft und Entstehung eines Staates erklären',
      'Gesellschaftsaufbau (Pharao, Beamte, Bauern), Hieroglyphen und Jenseitsglauben im Alten Ägypten beschreiben',
    ],
    merksatz:
      'In der Jungsteinzeit wurden die Menschen erstmals sesshaft, bauten Getreide an und züchteten Haustiere (Neolithische Revolution). Im Alten Ägypten ermöglichte die jährliche Nilschwemme reiche Ernten, Arbeitsteilung, Hieroglyphen und den Staat unter dem Pharao.',
    cloze: {
      title: 'Von der Steinzeit zum Staat am Nil',
      text: 'In der Altsteinzeit zogen die Menschen als [[1:Nomaden]] umher und lebten vom Jagen und Sammeln. In der Jungsteinzeit wurden sie durch Ackerbau und Viehzucht [[2:sesshaft]]. Im Alten Ägypten sorgte die regelmäßige Überschwemmung des [[3:Nil]] für fruchtbaren Schlamm. An der Spitze der Gesellschaft stand der [[4:Pharao]], der zugleich als Gottkönig verehrt wurde.',
      words: ['Nomaden', 'sesshaft', 'Nil', 'Pharao'],
      solution: '1. Nomaden · 2. sesshaft · 3. Nil · 4. Pharao',
    },
    mc: {
      prompt: 'Welche Erfindung veränderte das Leben der Menschen beim Übergang zur Jungsteinzeit am stärksten?',
      options: [
        'Die Dampfmaschine',
        'Ackerbau, Viehzucht und feste Dörfer',
        'Das Internet',
        'Ritterrüstungen aus Stahl',
      ],
      correctIndex: 1,
      solution: 'Richtig ist „Ackerbau, Viehzucht und feste Dörfer“ (Neolithische Revolution).',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Hieroglyphen waren die Bilderschrift der alten Ägypter, aufgeschrieben unter anderem auf Papyrus.', isTrue: true },
        { statement: 'Der Nil überschwemmte Ägypten planlos das ganze Jahr ohne Nutzen für die Bauern.', isTrue: false },
        { statement: 'Mumifizierung und Grabbeigaben dienten dem Glauben an ein Weiterleben im Jenseits.', isTrue: true },
        { statement: 'Erste Werkzeuge der Steinzeit bestanden meist aus Feuerstein, Holz und Knochen.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Begriff aus Steinzeit / Ägypten richtig zuordnen',
      pairs: [
        { left: 'Faustkeil', right: 'Wichtigstes Universalwerkzeug der Altsteinzeit' },
        { left: 'Papyrus', right: 'Schreibmaterial aus einer Nilpflanze' },
        { left: 'Wesir & Schreiber', right: 'Wichtige Beamte zur Verwaltung von Ernte & Steuern' },
        { left: 'Pyramide', right: 'Monumentales Grabmal für einen Pharao' },
      ],
    },
    openTasks: [
      {
        title: 'Altsteinzeit vs. Jungsteinzeit',
        prompt: 'Vergleiche das Leben der Menschen in Alt- und Jungsteinzeit anhand von zwei Merkmalen: Nahrungsbeschaffung und Wohnen.',
        solution: 'Altsteinzeit: Jäger und Sammler, zogen den Tierherden nach, lebten in Zelten oder Höhlen. Jungsteinzeit: Bauern und Viehzüchter, lebten sesshaft in festen Lehm- oder Holzhäusern.',
        expectation: 'Beide Kriterien für beide Epochen klar gegenübergestellt.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Warum nennt man Ägypten „Geschenk des Nils“?',
        prompt: 'Erkläre, warum mitten in der Wüste rund um den Nil eine mächtige Hochkultur entstehen konnte.',
        solution: 'Jeden Sommer trat der Nil über die Ufer und hinterließ fruchtbaren schwarzen Schlamm. Durch gemeinsam organisierte Kanäle und Deiche ließen sich reiche Getreideüberschüsse erzielen.',
        expectation: 'Fruchtbarer Nilschlamm und gemeinsame Bewässerungsorganisation erwähnt.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Bedeutung der Schrift (Hieroglyphen)',
        prompt: 'Wozu brauchten die Ägypter Schreiber und Hieroglyphen, als der Staat immer größer wurde?',
        solution: 'Um Ernteerträge, Getreidelager, Steuern, Nilwasserstände und Gesetze genau festzuhalten sowie Befehle des Pharaos im ganzen Land weiterzugeben.',
        expectation: 'Verwaltungs- und Kommunikationsfunktion der Schrift erläutert.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Wer baute die Pyramiden?',
        prompt: 'Lange dachte man, nur versklavte Gefangene hätten die Pyramiden gebaut. Heutige Funde zeigen Arbeiterdörfer mit guter Verpflegung. Warum arbeiteten ägyptische Bauern in der Überschwemmungszeit dort mit?',
        solution: 'Während der Nilschwemme konnten die Bauern ohnehin keine Felder bestellen. Gegen Verpflegung, Unterkunft und im Glauben an ihren göttlichen Pharao halfen zehntausende organisierte Arbeiter auf der Baustelle.',
        expectation: 'Jahreszeitliche Arbeitsfreiheit, Versorgung und religiöse Motivation genannt.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich unterscheide Altsteinzeit und Jungsteinzeit sicher.',
      'Ich erkläre die Rolle von Nil, Bewässerung und Arbeitsteilung in Ägypten.',
      'Ich beschreibe die gesellschaftliche Pyramide rund um den Pharao.',
    ],
  },

  // ===================== GEOGRAFIE (Klasse 6 Ergänzung) =====================
  {
    id: 'geo_germany_europe_6',
    subject: 'Geografie',
    gradeLevel: 'Klasse 6',
    title: 'Deutschland & Europa: Großlandschaften & Flüsse',
    subtitle: 'Bundesländer, Naturräume von Küste bis Alpen, Flüsse & Nachbarstaaten',
    description:
      'Orientierung in Deutschland und Europa: die vier Großlandschaften von Nord nach Süd, alle 16 Bundesländer, wichtige Flüsse und europäische Nachbarn.',
    accentHex: '#059669',
    objectives: [
      'Die vier Großlandschaften Deutschlands von Nord nach Süd (Tiefland, Mittelgebirge, Alpenvorland, Alpen) benennen',
      'Bundesländer, Hauptstädte sowie die neun Nachbarstaaten Deutschlands verorten',
      'Wichtige deutsche und europäische Flüsse (Rhein, Elbe, Donau) und Gebirge zuordnen',
    ],
    merksatz:
      'Deutschland gliedert sich von Norden nach Süden in vier Großlandschaften: Norddeutsches Tiefland, Mittelgebirgszone, Alpenvorland und Alpen. Deutschland grenzt an neun Nachbarstaaten und liegt im Herzen Europas.',
    cloze: {
      title: 'Deutschland von der Küste bis zu den Alpen',
      text: 'Ganz im Norden an Nord- und Ostsee erstreckt sich das flache [[1:Norddeutsche]] Tiefland. In der Mitte folgen bewaldete Gebirge wie der Harz oder der Schwarzwald in der [[2:Mittelgebirgszone]]. Ganz im Süden liegt das Hochgebirge der [[3:Alpen]] mit der Zugspitze als höchstem Berg. Ein großer Fluss, der durch mehrere Länder Europas ins Schwarze Meer fließt, ist die [[4:Donau]].',
      words: ['Norddeutsche', 'Mittelgebirgszone', 'Alpen', 'Donau'],
      solution: '1. Norddeutsche · 2. Mittelgebirgszone · 3. Alpen · 4. Donau',
    },
    mc: {
      prompt: 'Welcher Berg ist mit 2.962 Metern der höchste Gipfel Deutschlands?',
      options: ['Der Brocken', 'Die Zugspitze', 'Der Feldberg', 'Der Mont Blanc'],
      correctIndex: 1,
      solution: 'Richtig ist die Zugspitze (Wettersteingebirge / Bayerische Alpen).',
    },
    trueFalse: {
      prompt: 'Richtig oder Falsch?',
      items: [
        { statement: 'Deutschland besteht aus insgesamt 16 Bundesländern, darunter drei Stadtstaaten (Berlin, Hamburg, Bremen).', isTrue: true },
        { statement: 'Die Elbe fließt von Süden nach Norden und mündet bei Hamburg in die Nordsee.', isTrue: true },
        { statement: 'Spanien hat eine direkte Landgrenze mit Deutschland.', isTrue: false },
        { statement: 'Ebbe und Flut (Gezeiten) prägen das Wattenmeer an der deutschen Nordseeküste.', isTrue: true },
      ],
    },
    matching: {
      prompt: 'Großlandschaft / Land und typisches Merkmal verbinden',
      pairs: [
        { left: 'Norddeutsches Tiefland', right: 'Wattenmeer, Geest, Marsch, eiszeitliche Seen' },
        { left: 'Mittelgebirge', right: 'Harz, Eifel, Schwarzwald, Erzgebirge' },
        { left: 'Alpenvorland', right: 'Schotterebenen, Bodensee, Donau' },
        { left: 'Alpen', right: 'Schroffe Gipfel, Täler, Zugspitze' },
      ],
    },
    openTasks: [
      {
        title: 'Nachbarstaaten im Uhrzeigersinn',
        prompt: 'Nenne mindestens sechs der neun direkten Nachbarstaaten Deutschlands.',
        solution: 'Dänemark, Polen, Tschechien, Österreich, Schweiz, Frankreich, Luxemburg, Belgien, Niederlande.',
        expectation: 'Mindestens sechs Nachbarländer korrekt aufgezählt.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Bundesländer und Hauptstädte zuordnen',
        prompt: 'Nenne zu folgenden Bundesländern die jeweilige Landeshauptstadt:\na) Bayern  b) Nordrhein-Westfalen  c) Sachsen  d) Niedersachsen',
        solution: 'a) München, b) Düsseldorf, c) Dresden, d) Hannover.',
        expectation: 'Alle vier Landeshauptstädte richtig angegeben.',
        points: 4,
        afb: 'AFB I',
      },
      {
        title: 'Warum liegen große Städte oft an Flüssen?',
        prompt: 'Hamburg liegt an der Elbe, Köln am Rhein und Regensburg an der Donau. Nenne drei Gründe, warum sich große Städte früher besonders häufig an Flüssen entwickelten.',
        solution: '1. Günstiger Transportweg für Handelsschiffe; 2. Trinkwasser- und Fischversorgung; 3. Fruchtbare Flussauen und einfache Wasserkraft für Mühlen.',
        expectation: 'Drei geografisch-wirtschaftliche Standortvorteile benannt.',
        points: 4,
        afb: 'AFB II',
      },
      {
        title: 'Reise von der Nordsee in die Alpen planen',
        prompt: 'Beschreibe in 4–5 Sätzen, wie sich Landschaft und Höhenlage verändern, wenn du mit dem Zug von Hamburg nach Garmisch-Partenkirchen fährst.',
        solution: 'Du startest auf Meereshöhe im flachen Norddeutschen Tiefland. In der Mitte Deutschlands durchquerst du sanft gewellte, bewaldete Mittelgebirge und tiefe Flusstäler. Südlich von München steigt das leicht hügelige Alpenvorland immer weiter an, bis du schließlich im Hochgebirge der steilen Alpen ankommst.',
        expectation: 'Abfolge der Großlandschaften mit zunehmender Höhe anschaulich beschrieben.',
        points: 5,
        afb: 'AFB III',
      },
    ],
    checklistItems: [
      'Ich benenne alle vier Großlandschaften Deutschlands von Nord nach Süd.',
      'Ich kenne wichtige Flüsse, Bundesländer und Nachbarstaaten Deutschlands.',
      'Ich erkläre, warum Flüsse und Küsten wichtige Wirtschaftsräume in Europa sind.',
    ],
  },
];
