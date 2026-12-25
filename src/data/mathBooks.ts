export type BookDiagramKind =
  | 'rounding'
  | 'fractions'
  | 'decimals'
  | 'angles'
  | 'areaPerimeter'
  | 'cuboid'
  | 'numberLineNeg'
  | 'terms'
  | 'balance'
  | 'percentBar'
  | 'linearGraph'
  | 'probTree'
  | 'pythagoras'
  | 'parabola'
  | 'pq'
  | 'trigTriangle'
  | 'cylinder'
  | 'sexedFemale'
  | 'sexedMale'
  | 'sexedCycle'
  | 'sexedFertilization'
  | 'sexedContraception';

export interface BookExample {
  title: string;
  task: string;
  steps: string[];
  result: string;
}

export interface BookExercise {
  label: string;
  level: 'Leicht' | 'Mittel' | 'Knobeln';
  prompt: string;
  solution: string;
}

export interface BookChapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  explanation: string[];
  keyRule: {
    heading: string;
    text: string;
    formula?: string;
  };
  tip?: string;
  diagram?: BookDiagramKind;
  examples: BookExample[];
  exercises: BookExercise[];
}

export interface LearningBook {
  id: string;
  subject:
    | 'Mathematik'
    | 'Deutsch'
    | 'Englisch'
    | 'Biologie'
    | 'Physik'
    | 'Chemie'
    | 'Geschichte'
    | 'Geografie';
  title: string;
  subtitle: string;
  gradeRange: string;
  accentHex: string;
  coverDescription: string;
  editionNote: string;
  chapters: BookChapter[];
}

export const MATH_BOOKS: LearningBook[] = [
  {
    id: 'math-book-56',
    subject: 'Mathematik',
    title: 'Mathematik-Lernbuch · Klasse 5 & 6',
    subtitle: 'Grundlagen sicher verstehen, rechnen & anwenden',
    gradeRange: 'Klasse 5–6',
    accentHex: '#0284c7',
    coverDescription:
      'Alle wichtigen Themen der Unterstufe Schritt für Schritt erklärt — mit klaren Merksätzen, Rechenbeispielen, Skizzen und gestaffelten Übungsaufgaben inklusive Lösungen.',
    editionNote: 'Schulausgabe · Mit Beispielen, Aufgaben & Lösungen',
    chapters: [
      {
        id: 'm56-1',
        number: 1,
        title: 'Natürliche Zahlen, Runden & Rechentricks',
        subtitle: 'Große Zahlen ordnen, sinnvoll runden und clever im Kopf rechnen',
        estimatedMinutes: 25,
        explanation: [
          'Natürliche Zahlen (0, 1, 2, 3, …) benutzen wir beim Zählen und Ordnen. Damit wir große Zahlen leicht vergleichen können, schreiben wir sie in einer Stellenwerttafel (Einer, Zehner, Hunderter, Tausender …).',
          'Beim Runden ersetzen wir eine Zahl durch eine einfache Nachbarzahl. Wir schauen immer auf die Ziffer rechts neben der Rundungsstelle: Bei 0, 1, 2, 3 oder 4 wird abgerundet. Bei 5, 6, 7, 8 oder 9 wird aufgerundet.',
          'Für schnelle Kopfrechnungen helfen Rechengesetze: Beim Addieren und Multiplizieren darf man Zahlen vertauschen (Kommutativgesetz) und geschickt zu Zehnern oder Hundertern zusammenfassen (Assoziativgesetz).',
        ],
        keyRule: {
          heading: 'Merksatz: Runden & Punkt vor Strich',
          text: 'Bei den Ziffern 0–4 abrunden, bei 5–9 aufrunden. Bei gemischten Aufgaben gilt immer: Klammern zuerst, dann Punkt (·, :), zuletzt Strich (+, −).',
          formula: 'a + b = b + a   ·   (a + b) + c = a + (b + c)',
        },
        tip: 'Streiche dir beim Runden die Rundungsstelle mit Bleistift an und unterstreiche die Ziffer direkt rechts daneben — so verwechselst du keine Stelle.',
        diagram: 'rounding',
        examples: [
          {
            title: 'Auf Hunderter runden',
            task: 'Runde die Zahl 4 368 auf Hunderter.',
            steps: [
              'Die Hunderterstelle ist die 3 (4 368).',
              'Die Ziffer rechts daneben (Zehnerstelle) ist eine 6.',
              'Weil 6 ≥ 5 gilt, runden wir auf: Die 3 wird zur 4, dahinter folgen Nullen.',
            ],
            result: '4 368 ≈ 4 400',
          },
          {
            title: 'Geschickt im Kopf rechnen',
            task: 'Berechne 27 + 58 + 73 + 12.',
            steps: [
              'Zahlen passend umstellen: (27 + 73) + (58 + 12).',
              'Die Klammern ergeben runde Zahlen: 100 + 70.',
            ],
            result: '170',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Runde auf Zehner: 64 · 128 · 395 · 1 042.',
            solution: '60 · 130 · 400 · 1 040',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Runde auf Tausender: 7 490 · 12 610 · 49 820.',
            solution: '7 000 · 13 000 · 50 000',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Rechne mit Rechenvorteil: 19 + 46 + 81 + 54 und 4 · 17 · 25.',
            solution: '(19+81)+(46+54) = 100 + 100 = 200 · (4·25)·17 = 100·17 = 1 700',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Beachte Punkt vor Strich: 18 + 6 · 7 − (12 − 4) : 2.',
            solution: '18 + 42 − 8 : 2 = 60 − 4 = 56',
          },
          {
            label: 'e)',
            level: 'Knobeln',
            prompt: 'Eine Zahl ergibt auf Hunderter gerundet 600. Was ist die kleinste und was die größte natürliche Zahl, die das erfüllt?',
            solution: 'Kleinste: 550 · Größte: 649',
          },
        ],
      },
      {
        id: 'm56-2',
        number: 2,
        title: 'Bruchrechnung einfach erklärt',
        subtitle: 'Anteile erkennen, kürzen, erweitern und gleichnamig addieren',
        estimatedMinutes: 35,
        explanation: [
          'Ein Bruch beschreibt einen Teil eines Ganzen. Oben steht der Zähler (wie viele Teile wir nehmen), unten steht der Nenner (in wie viele gleich große Teile das Ganze zerlegt wurde). Der Nenner darf niemals 0 sein.',
          'Beim Erweitern multiplizieren wir Zähler und Nenner mit derselben Zahl. Beim Kürzen teilen wir beide durch dieselbe Zahl. Der Wert des Bruches bleibt dabei gleich — nur die Einteilung wird feiner oder gröber.',
          'Brüche mit gleichem Nenner (gleichnamige Brüche) darf man direkt addieren oder subtrahieren: Zähler plus/minus Zähler, der Nenner bleibt unverändert. Bei verschiedenen Nennern macht man sie zuerst durch Erweitern gleichnamig.',
        ],
        keyRule: {
          heading: 'Merksatz: Erweitern, Kürzen & Addieren',
          text: 'Erweitere oder kürze immer Zähler UND Nenner mit derselben Zahl. Addiere erst, wenn beide Nenner gleich sind!',
          formula: 'a/n + b/n = (a + b) / n   ·   a/b = (a · k) / (b · k)',
        },
        tip: 'Denke beim Bruchrechnen an Pizza- oder Schokoladenstücke: ½ Pizza ist genauso viel wie 2/4 oder 4/8 Pizza.',
        diagram: 'fractions',
        examples: [
          {
            title: 'Ungleichnamige Brüche addieren',
            task: 'Berechne 1/3 + 1/4.',
            steps: [
              'Gemeinsamer Nenner von 3 und 4 ist 12 (kgV).',
              'Erweitern: 1/3 = 4/12 und 1/4 = 3/12.',
              'Zähler addieren: 4/12 + 3/12 = 7/12.',
            ],
            result: '7/12',
          },
          {
            title: 'Vollständig kürzen',
            task: 'Kürze 18/24 so weit wie möglich.',
            steps: [
              'Beide Zahlen sind durch 6 teilbar.',
              '18 : 6 = 3 und 24 : 6 = 4.',
            ],
            result: '3/4',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Kürze vollständig: 6/9 · 10/15 · 12/16 · 15/25.',
            solution: '2/3 · 2/3 · 3/4 · 3/5',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Berechne: 2/7 + 3/7 und 7/8 − 3/8 (Ergebnis kürzen!).',
            solution: '5/7 · 4/8 = 1/2',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Addiere bzw. subtrahiere: 1/2 + 1/6 · 3/4 − 1/3 · 2/5 + 3/10.',
            solution: '4/6 = 2/3 · 5/12 · 7/10',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Berechne: 3/4 von 24 € und 2/5 von 35 kg.',
            solution: '24 : 4 · 3 = 18 € · 35 : 5 · 2 = 14 kg',
          },
          {
            label: 'e)',
            level: 'Knobeln',
            prompt: 'Mia isst 1/3 einer Tafel Schokolade, Leo isst 1/4 derselben Tafel. Welcher Bruchteil bleibt übrig?',
            solution: '1 − (4/12 + 3/12) = 5/12 bleiben übrig.',
          },
        ],
      },
      {
        id: 'm56-3',
        number: 3,
        title: 'Dezimalzahlen & Prozent-Einstieg',
        subtitle: 'Kommazahlen schreiben, addieren, umwandeln und verstehen',
        estimatedMinutes: 30,
        explanation: [
          'Dezimalzahlen (Kommazahlen) trennen die ganzen Zahlen links vom Komma von den Bruchteilen rechts vom Komma: Zehntel (z), Hundertstel (h) und Tausendstel (t).',
          'Beim Addieren und Subtrahieren von Kommazahlen schreiben wir die Zahlen immer so untereinander, dass Komma genau unter Komma steht. Fehlende Stellen füllen wir mit Nullen auf (z. B. 4,5 = 4,50).',
          'Wichtige Umwandlungen solltest du auswendig kennen: 1/2 = 0,5 = 50 %; 1/4 = 0,25 = 25 %; 3/4 = 0,75 = 75 %; 1/10 = 0,1 = 10 %. Prozent (%) bedeutet wörtlich „von Hundert“.',
        ],
        keyRule: {
          heading: 'Merksatz: Komma unter Komma',
          text: 'Beim schriftlichen Addieren und Subtrahieren steht das Komma exakt untereinander. Beim Multiplizieren mit 10, 100, 1000 wandert das Komma nach rechts.',
          formula: '1/4 = 0,25 = 25 %   ·   1/2 = 0,50 = 50 %   ·   3/4 = 0,75 = 75 %',
        },
        diagram: 'decimals',
        examples: [
          {
            title: 'Dezimalzahlen addieren',
            task: 'Berechne 12,4 + 3,85.',
            steps: [
              'Null ergänzen, damit beide 2 Nachkommastellen haben: 12,40 + 3,85.',
              'Komma unter Komma addieren: 40 + 85 = 125 (1 Übertrag, ,25).',
              'Ganze addieren: 12 + 3 + 1 = 16.',
            ],
            result: '16,25',
          },
          {
            title: 'Bruch in Dezimalzahl & Prozent',
            task: 'Wandle 3/5 in eine Dezimalzahl und in Prozent um.',
            steps: [
              'Erweitere auf Hundertstel (oder Zehntel): 3/5 = 6/10 = 60/100.',
              'Als Kommazahl: 0,6. Als Prozentzahl: 60 %.',
            ],
            result: '0,6 = 60 %',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Ordne von klein nach groß: 0,45 · 0,5 · 0,09 · 0,405.',
            solution: '0,09 < 0,405 < 0,45 < 0,5',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Berechne im Kopf: 3,4 · 10 ;  0,27 · 100 ;  48,5 : 10.',
            solution: '34 ;  27 ;  4,85',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Berechne schriftlich: 14,7 + 8,65 und 20,0 − 6,38.',
            solution: '23,35 · 13,62',
          },
          {
            label: 'd)',
            level: 'Mittel',
            prompt: 'Wandle in Dezimalzahl und Prozent um: 1/4 · 3/10 · 4/5.',
            solution: '0,25 (25 %) · 0,3 (30 %) · 0,8 (80 %)',
          },
          {
            label: 'e)',
            level: 'Knobeln',
            prompt: 'Ein Rucksack kostet 40 € und wird um 25 % reduziert. Wie viel bezahlst du?',
            solution: '25 % = 1/4 von 40 € = 10 € Rabatt → 30 €.',
          },
        ],
      },
      {
        id: 'm56-4',
        number: 4,
        title: 'Winkel messen, zeichnen & berechnen',
        subtitle: 'Winkelarten unterscheiden und fehlende Winkel bestimmen',
        estimatedMinutes: 25,
        explanation: [
          'Ein Winkel entsteht, wenn zwei Halbgeraden (Schenkel) vom selben Punkt (Scheitelpunkt S) ausgehen. Winkel messen wir in Grad (°) mit dem Geodreieck.',
          'Wir unterscheiden sechs Winkelarten: spitz (0°–89°), recht (genau 90°), stumpf (91°–179°), gestreckt (genau 180°), überstumpf (181°–359°) und Vollwinkel (360°).',
          'Bei sich kreuzenden Geraden helfen zwei Regeln: Nebenwinkel liegen nebeneinander auf einer Geraden und ergeben zusammen immer 180°. Scheitelwinkel liegen sich gegenüber und sind immer gleich groß.',
        ],
        keyRule: {
          heading: 'Merksatz: Winkelsumme',
          text: 'Nebenwinkel ergänzen sich zu 180°. In jedem Dreieck ergeben alle drei Innenwinkel zusammen exakt 180°.',
          formula: 'α + β + γ = 180° (im Dreieck)   ·   α + β = 180° (Nebenwinkel)',
        },
        tip: 'Lege beim Messen die 0 des Geodreiecks exakt auf den Scheitelpunkt S. Prüfe danach kurz: Sieht der Winkel kleiner oder größer als ein rechter Winkel (90°) aus? So nimmst du nie die falsche Skala!',
        diagram: 'angles',
        examples: [
          {
            title: 'Fehlenden Winkel im Dreieck berechnen',
            task: 'In einem Dreieck sind α = 52° und β = 68°. Berechne γ.',
            steps: [
              'Alle drei Winkel zusammen ergeben 180°.',
              'α + β = 52° + 68° = 120°.',
              'γ = 180° − 120° = 60°.',
            ],
            result: 'γ = 60°',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Bestimme die Winkelart: 35° · 90° · 132° · 180° · 245°.',
            solution: 'spitz · recht · stumpf · gestreckt · überstumpf',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Ein Winkel α = 64°. Wie groß ist sein Nebenwinkel β?',
            solution: '180° − 64° = 116°',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Berechne den fehlenden Dreieckswinkel: α = 47°, β = 90°, γ = ?',
            solution: '180° − 90° − 47° = 43°',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'In einem gleichschenkligen Dreieck ist der Winkel an der Spitze 40°. Wie groß ist jeder der beiden Basiswinkel?',
            solution: '(180° − 40°) : 2 = 70° je Basiswinkel.',
          },
        ],
      },
      {
        id: 'm56-5',
        number: 5,
        title: 'Umfang & Flächeninhalt',
        subtitle: 'Rechteck, Quadrat und Dreieck sicher berechnen',
        estimatedMinutes: 30,
        explanation: [
          'Der Umfang u ist die Länge der gesamten äußeren Begrenzungslinie — stell dir vor, du baust einen Zaun um die Figur. Deshalb hat der Umfang Längeneinheiten wie cm oder m.',
          'Der Flächeninhalt A gibt an, wie groß die innere Fläche ist — stell dir vor, du verlegst Fliesen. Die Einheit ist immer eine Flächeneinheit wie cm² oder m².',
          'Ein rechtwinkliges Dreieck ist genau ein halbes Rechteck. Deshalb gilt für jedes Dreieck: Grundseite mal Höhe geteilt durch 2.',
        ],
        keyRule: {
          heading: 'Merksatz: Die wichtigsten Formeln',
          text: 'Achte vor dem Rechnen immer darauf, dass alle Längen in derselben Einheit stehen (z. B. alles in cm)!',
          formula: 'Rechteck: u = 2·(a + b),  A = a · b   ·   Dreieck: A = (g · h) / 2',
        },
        diagram: 'areaPerimeter',
        examples: [
          {
            title: 'Umfang und Fläche eines Rechtecks',
            task: 'Ein Beet ist a = 6 m lang und b = 4 m breit. Berechne u und A.',
            steps: [
              'Umfang: u = 2 · (6 m + 4 m) = 2 · 10 m = 20 m.',
              'Fläche: A = 6 m · 4 m = 24 m².',
            ],
            result: 'u = 20 m · A = 24 m²',
          },
          {
            title: 'Flächeninhalt eines Dreiecks',
            task: 'Ein Dreieck hat die Grundseite g = 8 cm und die Höhe h = 5 cm.',
            steps: [
              'Formel einsetzen: A = (8 cm · 5 cm) : 2.',
              'A = 40 cm² : 2 = 20 cm².',
            ],
            result: 'A = 20 cm²',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Ein Quadrat hat die Seitenlänge a = 7 cm. Berechne u und A.',
            solution: 'u = 28 cm · A = 49 cm²',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Rechteck mit a = 9 cm und b = 5 cm: Berechne u und A.',
            solution: 'u = 28 cm · A = 45 cm²',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Ein Zimmer ist 5 m lang und 350 cm breit. Wie viele m² Teppich braucht man?',
            solution: '350 cm = 3,5 m → A = 5 · 3,5 = 17,5 m²',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'Ein Rechteck hat den Umfang u = 30 cm und eine Seite ist a = 9 cm. Wie groß ist die Fläche A?',
            solution: 'b = 30 : 2 − 9 = 6 cm → A = 9 · 6 = 54 cm²',
          },
        ],
      },
      {
        id: 'm56-6',
        number: 6,
        title: 'Würfel, Quader & Volumen',
        subtitle: 'Rauminhalt und Oberfläche dreidimensionaler Körper berechnen',
        estimatedMinutes: 30,
        explanation: [
          'Das Volumen V beschreibt, wie viel in einen Körper hineinpasst (z. B. Wasser in ein Aquarium). Es wird in Würfeleinheiten gemessen: cm³, dm³ oder m³. Besonders wichtig: 1 Liter (l) ist genau 1 dm³ (1 000 cm³).',
          'Beim Umwandeln von Volumeneinheiten ist die Umrechnungszahl immer 1 000 (weil ein Körper Länge, Breite und Höhe hat: 10 · 10 · 10 = 1 000).',
          'Die Oberfläche O ist die Summe aller 6 Seitenflächen zusammen — also wie viel Geschenkpapier man zum Einpacken braucht.',
        ],
        keyRule: {
          heading: 'Merksatz: Volumen & Oberfläche',
          text: 'Merke dir die Brücke zum Alltag: 1 Liter = 1 dm³ = 1 000 cm³.',
          formula: 'Quader: V = a · b · c   ·   O = 2·(a·b + a·c + b·c)   ·   Würfel: V = a³',
        },
        diagram: 'cuboid',
        examples: [
          {
            title: 'Aquarium-Volumen in Litern',
            task: 'Ein Aquarium ist 50 cm lang, 30 cm breit und 40 cm hoch. Wie viele Liter passen hinein?',
            steps: [
              'Volumen in cm³: V = 50 · 30 · 40 = 60 000 cm³.',
              'In dm³ (Liter) umrechnen (durch 1 000): 60 000 : 1 000 = 60 dm³.',
            ],
            result: '60 Liter',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Wandle um: 3 dm³ in cm³ · 4 500 cm³ in l · 2 m³ in dm³.',
            solution: '3 000 cm³ · 4,5 l · 2 000 dm³',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Ein Würfel hat die Kantenlänge a = 4 cm. Berechne V und O.',
            solution: 'V = 64 cm³ · O = 6 · 16 = 96 cm²',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Ein Karton ist a = 8 cm, b = 5 cm, c = 3 cm groß. Berechne V und O.',
            solution: 'V = 120 cm³ · O = 2·(40+24+15) = 158 cm²',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'Ein Quader hat V = 180 cm³, Länge a = 6 cm und Breite b = 5 cm. Wie hoch ist er?',
            solution: 'c = 180 : (6 · 5) = 180 : 30 = 6 cm',
          },
        ],
      },
    ],
  },
  {
    id: 'math-book-78',
    subject: 'Mathematik',
    title: 'Mathematik-Lernbuch · Klasse 7 & 8',
    subtitle: 'Rationale Zahlen, Terme, Gleichungen, Prozent & lineare Funktionen',
    gradeRange: 'Klasse 7–8',
    accentHex: '#7c3aed',
    coverDescription:
      'Vom Rechnen mit negativen Zahlen bis zu linearen Funktionen und Wahrscheinlichkeitsrechnung — anschaulich erklärt mit vielen durchgerechneten Musterlösungen.',
    editionNote: 'Schulausgabe · Mit Beispielen, Aufgaben & Lösungen',
    chapters: [
      {
        id: 'm78-1',
        number: 1,
        title: 'Rationale Zahlen',
        subtitle: 'Mit positiven und negativen Zahlen sicher rechnen',
        estimatedMinutes: 25,
        explanation: [
          'Rationale Zahlen (ℚ) enthalten alle positiven und negativen ganzen Zahlen, Brüche und Dezimalzahlen. Auf der Zahlengeraden liegen negative Zahlen links von der 0.',
          'Beim Addieren hilft das Bild vom Thermometer oder Kontostand: (−5) + 8 bedeutet, es war 5° kalt und wird 8° wärmer → +3°.',
          'Vorzeichen-Regel bei Mal und Geteilt: Gleiche Vorzeichen ergeben Plus (+), verschiedene Vorzeichen ergeben Minus (−).',
        ],
        keyRule: {
          heading: 'Merksatz: Vorzeichenregeln',
          text: '+(+) → +   ·   −(−) → +   ·   +(−) → −   ·   −(+) → −. Zwei gleiche Zeichen geben Plus, zwei verschiedene geben Minus.',
          formula: '(−a) · (−b) = +a·b   ·   (−a) · (+b) = −a·b',
        },
        diagram: 'numberLineNeg',
        examples: [
          {
            title: 'Klammern auflösen',
            task: 'Berechne (−7) − (−12) + (−4).',
            steps: [
              'Doppelte Zeichen vereinfachen: −7 + 12 − 4.',
              'Schrittweise rechnen: −7 + 12 = 5; dann 5 − 4 = 1.',
            ],
            result: '+1',
          },
          {
            title: 'Multiplizieren & Dividieren',
            task: 'Berechne (−6) · (−4) : (−8).',
            steps: [
              '(−6) · (−4) = +24 (gleiche Zeichen → Plus).',
              '(+24) : (−8) = −3 (verschiedene Zeichen → Minus).',
            ],
            result: '−3',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Berechne: (−9) + 15 ;  4 − 11 ;  (−6) − (−6).',
            solution: '6 ;  −7 ;  0',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Berechne: (−5) · 7 ;  (−3) · (−4) ;  (−48) : (−6).',
            solution: '−35 ;  +12 ;  +8',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Beachte Punkt vor Strich: −4 + 3 · (−6) − (−10) : 2.',
            solution: '−4 − 18 + 5 = −17',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'Die Temperatur fällt nachts von +3,5 °C um 8,2 °C und steigt morgens um 2,9 °C. Wie warm ist es dann?',
            solution: '3,5 − 8,2 + 2,9 = −1,8 °C',
          },
        ],
      },
      {
        id: 'm78-2',
        number: 2,
        title: 'Terme vereinfachen & Klammern',
        subtitle: 'Gleichartige Glieder zusammenfassen und sicher ausmultiplizieren',
        estimatedMinutes: 30,
        explanation: [
          'Ein Term ist ein sinnvoller Rechenausdruck mit Zahlen, Rechenzeichen und Variablen (z. B. x oder y). Variablen sind Platzhalter für Zahlen.',
          'Addieren und subtrahieren darfst du nur gleichartige Glieder — also solche mit genau denselben Variablen und Hochzahlen (z. B. 3x + 5x = 8x, aber 3x + 5y bleibt stehen!).',
          'Beim Ausmultiplizieren wird der Faktor vor der Klammer mit jedem Term in der Klammer multipliziert (Distributivgesetz). Achte besonders auf ein Minus vor der Klammer: Es dreht alle Vorzeichen in der Klammer um!',
        ],
        keyRule: {
          heading: 'Merksatz: Distributivgesetz & Minusklammer',
          text: 'Jeden Term in der Klammer mit dem Faktor davor malnehmen. Steht ein Minus vor der Klammer, wechseln alle Rechenzeichen darin.',
          formula: 'a · (b + c) = a·b + a·c   ·   −(b − c) = −b + c',
        },
        diagram: 'terms',
        examples: [
          {
            title: 'Ausmultiplizieren & zusammenfassen',
            task: 'Vereinfache 3·(2x − 4) − (x − 5).',
            steps: [
              'Erste Klammer auflösen: 6x − 12.',
              'Minusklammer auflösen (Vorzeichen drehen!): −x + 5.',
              'Zusammenfassen: (6x − x) + (−12 + 5) = 5x − 7.',
            ],
            result: '5x − 7',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Fasse zusammen: 4a + 7b − 2a + 3b.',
            solution: '2a + 10b',
          },
          {
            label: 'b)',
            level: 'Leicht',
            prompt: 'Multipliziere aus: 5·(x + 3) und −2·(4y − 6).',
            solution: '5x + 15 · −8y + 12',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Vereinfache: 2·(3x − 1) + 4·(x + 5) − 3x.',
            solution: '6x − 2 + 4x + 20 − 3x = 7x + 18',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'Stelle den Term für den Umfang eines Rechtecks mit den Seiten (x + 3) und (2x − 1) auf und vereinfache ihn.',
            solution: '2·(x + 3 + 2x − 1) = 2·(3x + 2) = 6x + 4',
          },
        ],
      },
      {
        id: 'm78-3',
        number: 3,
        title: 'Lineare Gleichungen lösen',
        subtitle: 'Nach x umstellen mit Äquivalenzumformungen & Probe',
        estimatedMinutes: 30,
        explanation: [
          'Stell dir eine Gleichung wie eine Balkenwaage im Gleichgewicht vor: Was du auf der linken Seite veränderst, musst du exakt genauso auf der rechten Seite tun (Äquivalenzumformung).',
          'Unser Ziel: x soll am Ende allein auf einer Seite stehen. Reihenfolge: 1. Klammern auflösen & zusammenfassen, 2. Alle x-Glieder auf eine Seite, alle Zahlen auf die andere, 3. Durch die Zahl vor dem x teilen.',
          'Mache zum Schluss immer die Probe, indem du deine Lösung in die Ausgangsgleichung einsetzt. Stimmt links = rechts, ist dein Ergebnis garantiert richtig!',
        ],
        keyRule: {
          heading: 'Merksatz: Waage-Prinzip',
          text: 'Führe hinter dem Strich | immer auf beiden Seiten dieselbe Umkehroperation aus: + ↔ − und · ↔ :',
          formula: 'a·x + b = c   ⇒   a·x = c − b   ⇒   x = (c − b) / a',
        },
        diagram: 'balance',
        examples: [
          {
            title: 'Gleichung mit x auf beiden Seiten',
            task: 'Löse 5x − 7 = 2x + 11.',
            steps: [
              '5x − 7 = 2x + 11   | − 2x  →  3x − 7 = 11',
              '3x − 7 = 11        | + 7   →  3x = 18',
              '3x = 18            | : 3   →  x = 6',
              'Probe: 5·6 − 7 = 23 und 2·6 + 11 = 23 ✓',
            ],
            result: 'x = 6',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Löse: 4x + 5 = 25 und 7x − 9 = 12.',
            solution: 'x = 5 · x = 3',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Löse: 8x − 4 = 3x + 21.',
            solution: '5x = 25 → x = 5',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Löse mit Klammer: 3·(x + 4) = 2x + 19.',
            solution: '3x + 12 = 2x + 19 → x = 7',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'Wenn man das Dreifache einer Zahl um 8 vergrößert, erhält man 35. Wie heißt die Zahl?',
            solution: '3x + 8 = 35 → 3x = 27 → x = 9',
          },
        ],
      },
      {
        id: 'm78-4',
        number: 4,
        title: 'Prozent- und Zinsrechnung',
        subtitle: 'Rabatte, Preiserhöhungen und Jahreszinsen im Alltag berechnen',
        estimatedMinutes: 30,
        explanation: [
          'In der Prozentrechnung gibt es drei Grundbegriffe: Grundwert G (das Ganze = 100 %), Prozentwert W (der Anteil) und Prozentsatz p % (wie viel Prozent es sind).',
          'Die Zinsrechnung funktioniert genau wie die Prozentrechnung, nur mit Bankbegriffen: Kapital K (entspricht G), Zinsen Z (entspricht W) und Zinssatz p %.',
          'Praktischer Shortcut bei Preiserhöhung oder Rabatt: +15 % bedeutet „mal 1,15“; −20 % Rabatt bedeutet „mal 0,80“.',
        ],
        keyRule: {
          heading: 'Merksatz: Prozentformel',
          text: 'W = G · p/100. Stelle die Formel um, wenn G oder p gesucht sind.',
          formula: 'W = G · p / 100   ·   p = (W / G) · 100   ·   G = (W · 100) / p',
        },
        diagram: 'percentBar',
        examples: [
          {
            title: 'Rabatt berechnen',
            task: 'Ein Fahrrad kostet 320 € und ist um 15 % reduziert. Was kostet es neu?',
            steps: [
              'Rabatt: W = 320 € · 15 / 100 = 48 €.',
              'Neuer Preis: 320 € − 48 € = 272 € (kurz: 320 · 0,85 = 272 €).',
            ],
            result: '272 €',
          },
          {
            title: 'Jahreszinsen berechnen',
            task: 'Auf einem Sparkonto liegen 800 € zu 2,5 % Zinsen pro Jahr.',
            steps: [
              'Z = K · p / 100 = 800 · 2,5 / 100 = 20 €.',
            ],
            result: '20 € Zinsen im Jahr',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Berechne den Prozentwert: 20 % von 150 € und 12 % von 400 m.',
            solution: '30 € · 48 m',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Von 25 Schülern kommen 15 mit dem Fahrrad. Wie viel Prozent sind das?',
            solution: '(15 / 25) · 100 = 60 %',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Ein Handy kostete 240 € und wird um 15 % billiger. Wie hoch ist der neue Preis?',
            solution: '240 · 0,85 = 204 €',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'Nach einer Preiserhöhung um 10 % kostet ein Ticket 55 €. Wie teuer war es vorher?',
            solution: '110 % = 55 € → 1 % = 0,50 € → 100 % = 50 €',
          },
        ],
      },
      {
        id: 'm78-5',
        number: 5,
        title: 'Lineare Funktionen',
        subtitle: 'Steigung m, y-Achsenabschnitt b und Geraden zeichnen',
        estimatedMinutes: 35,
        explanation: [
          'Der Graph einer linearen Funktion ist immer eine gerade Linie. Ihre Gleichung lautet y = m · x + b.',
          'Der Wert b heißt y-Achsenabschnitt: Hier schneidet die Gerade die y-Achse (Punkt (0 | b)).',
          'Die Zahl m heißt Steigung: Sie verrät, wie steil die Gerade steigt oder fällt. Geht man 1 Einheit nach rechts, geht die Gerade um m Einheiten nach oben (bei m > 0) oder nach unten (bei m < 0).',
        ],
        keyRule: {
          heading: 'Merksatz: Geradengleichung & Steigungsdreieck',
          text: 'Erst b auf der y-Achse markieren, dann mit dem Steigungsdreieck m einen zweiten Punkt einzeichnen und verbinden.',
          formula: 'f(x) = m · x + b   ·   m = (y₂ − y₁) / (x₂ − x₁)',
        },
        diagram: 'linearGraph',
        examples: [
          {
            title: 'Punktprobe & Funktionswert',
            task: 'Gegeben ist f(x) = 2x − 1. Berechne f(3) und prüfe, ob P(2 | 3) auf der Geraden liegt.',
            steps: [
              'f(3) = 2 · 3 − 1 = 5.',
              'Für P(2 | 3): f(2) = 2 · 2 − 1 = 3. Stimmt mit y = 3 überein → P liegt auf der Geraden!',
            ],
            result: 'f(3) = 5 · P liegt auf der Geraden',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Lies Steigung m und Achsenabschnitt b ab: y = 3x + 2 · y = −0,5x + 4.',
            solution: 'm = 3, b = 2 · m = −0,5, b = 4',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Berechne die Nullstelle (wo y = 0 ist) von f(x) = 2x − 6.',
            solution: '0 = 2x − 6 → 2x = 6 → x = 3 → N(3 | 0)',
          },
          {
            label: 'c)',
            level: 'Mittel',
            prompt: 'Bestimme die Steigung m durch A(1 | 2) und B(4 | 8).',
            solution: 'm = (8 − 2) / (4 − 1) = 6 / 3 = 2',
          },
          {
            label: 'd)',
            level: 'Knobeln',
            prompt: 'Ein Handy-Tarif kostet 9 € Grundgebühr plus 0,50 € pro GB. Stelle die Funktionsgleichung auf und berechne die Kosten für 8 GB.',
            solution: 'f(x) = 0,5x + 9 → f(8) = 4 + 9 = 13 €',
          },
        ],
      },
      {
        id: 'm78-6',
        number: 6,
        title: 'Wahrscheinlichkeit & Baumdiagramme',
        subtitle: 'Laplace-Versuche berechnen und Pfadregeln sicher nutzen',
        estimatedMinutes: 25,
        explanation: [
          'Bei einem Zufallsversuch, bei dem alle Ergebnisse gleich wahrscheinlich sind (z. B. fairer Würfel oder Münze), heißt er Laplace-Versuch. Die Wahrscheinlichkeit ist: günstige Ergebnisse geteilt durch alle möglichen Ergebnisse.',
          'Bei mehrstufigen Versuchen (z. B. zweimal ziehen) zeichnet man ein Baumdiagramm. Entlang eines Pfades werden die Wahrscheinlichkeiten multipliziert (1. Pfadregel).',
          'Führen mehrere Pfade zum gesuchten Ereignis, addiert man deren Pfadwahrscheinlichkeiten (2. Pfadregel).',
        ],
        keyRule: {
          heading: 'Merksatz: Die zwei Pfadregeln',
          text: 'Entlang des Pfades: MAL (·). Mehrere passende Pfade zusammenzählen: PLUS (+). Die Summe aller Ergebnisse ist immer 1 (100 %).',
          formula: 'P(E) = günstige / mögliche   ·   Gegenereignis: P(Ē) = 1 − P(E)',
        },
        diagram: 'probTree',
        examples: [
          {
            title: 'Zweimal Münze werfen',
            task: 'Wie groß ist die Wahrscheinlichkeit für zweimal „Kopf“?',
            steps: [
              '1. Wurf Kopf: P = 1/2.',
              '2. Wurf Kopf: P = 1/2.',
              '1. Pfadregel: 1/2 · 1/2 = 1/4 = 0,25 = 25 %.',
            ],
            result: '1/4 = 25 %',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Ein fairer Würfel wird einmal geworfen. Wie groß ist P(gerade Zahl) und P(größer als 4)?',
            solution: '3/6 = 1/2 (50 %) · 2/6 = 1/3 (≈ 33,3 %)',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'In einem Beutel sind 3 rote und 7 blaue Kugeln. Es wird zweimal mit Zurücklegen gezogen. Wie groß ist P(rot, rot)?',
            solution: '3/10 · 3/10 = 9/100 = 9 %',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Derselbe Beutel (3 rot, 7 blau), aber OHNE Zurücklegen! Berechne P(zwei rote Kugeln).',
            solution: '3/10 · 2/9 = 6/90 = 1/15 (≈ 6,7 %)',
          },
        ],
      },
    ],
  },
  {
    id: 'math-book-910',
    subject: 'Mathematik',
    title: 'Mathematik-Lernbuch · Klasse 9 & 10',
    subtitle: 'Pythagoras, Parabeln, Trigonometrie & Körper — Prüfungswissen kompakt',
    gradeRange: 'Klasse 9–10',
    accentHex: '#d97706',
    coverDescription:
      'Alles Wichtige für die Mittelstufe und Abschlussprüfung: kompakt auf den Punkt gebracht mit Skizzen, Schritt-für-Schritt-Lösungen und typischen Prüfungsaufgaben.',
    editionNote: 'Prüfungsausgabe · Mit Beispielen, Aufgaben & Lösungen',
    chapters: [
      {
        id: 'm910-1',
        number: 1,
        title: 'Satz des Pythagoras',
        subtitle: 'Fehlende Seiten im rechtwinkligen Dreieck berechnen',
        estimatedMinutes: 30,
        explanation: [
          'Der Satz des Pythagoras gilt nur in rechtwinkligen Dreiecken! Die längste Seite gegenüber dem rechten Winkel heißt Hypotenuse (oft c). Die beiden Seiten am rechten Winkel heißen Katheten (a und b).',
          'Die Fläche des Quadrats über der Hypotenuse ist genau so groß wie die Summe der Flächen der beiden Quadrate über den Katheten: a² + b² = c².',
          'Ist eine Kathete gesucht, musst du umstellen und subtrahieren: a² = c² − b². Am Ende nie das Wurzelziehen (√) vergessen!',
        ],
        keyRule: {
          heading: 'Merksatz: Pythagoras',
          text: 'Kathete² + Kathete² = Hypotenuse². Die Hypotenuse ist immer die längste Seite gegenüber dem 90°-Winkel!',
          formula: 'c = √(a² + b²)   ·   a = √(c² − b²)',
        },
        diagram: 'pythagoras',
        examples: [
          {
            title: 'Hypotenuse berechnen',
            task: 'Katheten sind a = 6 cm und b = 8 cm. Berechne die Hypotenuse c.',
            steps: [
              'c² = 6² + 8² = 36 + 64 = 100.',
              'Wurzel ziehen: c = √100 = 10.',
            ],
            result: 'c = 10 cm',
          },
          {
            title: 'Kathete berechnen',
            task: 'Eine 5 m lange Leiter lehnt an einer Wand. Der Fuß steht 3 m von der Wand entfernt. Wie hoch reicht sie?',
            steps: [
              'Leiter = Hypotenuse c = 5 m, Abstand = b = 3 m.',
              'a² = 5² − 3² = 25 − 9 = 16  ⇒  a = √16 = 4.',
            ],
            result: '4 m Höhe',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Berechne c: a = 9 cm, b = 12 cm.',
            solution: 'c = √(81 + 144) = √225 = 15 cm',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Gegeben c = 13 m und a = 5 m. Berechne die andere Kathete b.',
            solution: 'b = √(169 − 25) = √144 = 12 m',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Berechne die Länge der Diagonale d eines Rechtecks mit a = 12 cm und b = 5 cm.',
            solution: 'd = √(144 + 25) = √169 = 13 cm',
          },
        ],
      },
      {
        id: 'm910-2',
        number: 2,
        title: 'Quadratische Funktionen & Parabeln',
        subtitle: 'Scheitelpunktform, Öffnung und Verschiebung verstehen',
        estimatedMinutes: 35,
        explanation: [
          'Der Graph einer quadratischen Funktion ist eine Parabel. Die einfachste heißt Normalparabel: f(x) = x².',
          'In der Scheitelpunktform f(x) = a·(x − d)² + e kannst du den Scheitelpunkt direkt ablesen: S(d | e). Achtung: In der Klammer steht das umgekehrte Vorzeichen!',
          'Der Faktor a bestimmt Öffnung und Form: Ist a > 0, ist die Parabel nach oben geöffnet; ist a < 0, nach unten. Für |a| > 1 ist sie schmaler (gestreckt), für |a| < 1 breiter (gestaucht).',
        ],
        keyRule: {
          heading: 'Merksatz: Scheitelpunktform',
          text: 'Bei (x − 3)² + 2 ist der Scheitelpunkt S(+3 | +2). Bei (x + 4)² − 1 ist er S(−4 | −1).',
          formula: 'f(x) = a · (x − d)² + e   ⇒   Scheitelpunkt S(d | e)',
        },
        diagram: 'parabola',
        examples: [
          {
            title: 'Scheitelpunkt & Öffnung ablesen',
            task: 'Bestimme Scheitelpunkt und Form von f(x) = −2·(x + 1)² + 3.',
            steps: [
              'a = −2 → nach unten geöffnet und schmaler (gestreckt).',
              'Aus (x + 1) folgt d = −1; hinten steht e = +3.',
            ],
            result: 'S(−1 | 3), nach unten geöffnet, gestreckt',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Lies den Scheitelpunkt ab: f(x) = (x − 4)² + 1 · g(x) = (x + 2)² − 5.',
            solution: 'S(4 | 1) · S(−2 | −5)',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Berechne f(−1) und f(5) für f(x) = (x − 2)² − 4.',
            solution: 'f(−1) = 9 − 4 = 5 · f(5) = 9 − 4 = 5',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Gib die Scheitelpunktform einer nach oben geöffneten Normalparabel mit S(3 | −2) an und wandle sie in Normalform um.',
            solution: 'f(x) = (x − 3)² − 2 = x² − 6x + 9 − 2 = x² − 6x + 7',
          },
        ],
      },
      {
        id: 'm910-3',
        number: 3,
        title: 'Quadratische Gleichungen (pq-Formel)',
        subtitle: 'Nullstellen und Gleichungen mit x² sicher lösen',
        estimatedMinutes: 30,
        explanation: [
          'Bevor du die pq-Formel anwendest, muss die Gleichung in der Normalform stehen: x² + p·x + q = 0. Wichtig: Vor dem x² darf nur eine 1 stehen (sonst erst durch den Vorfaktor teilen!).',
          'Die Zahl unter der Wurzel heißt Diskriminante D = (p/2)² − q. Sie entscheidet über die Anzahl der Lösungen: D > 0 → 2 Lösungen, D = 0 → 1 Lösung, D < 0 → keine reelle Lösung.',
        ],
        keyRule: {
          heading: 'Merksatz: Die pq-Formel',
          text: 'Erst auf = 0 bringen und vor x² auf 1 teilen, dann p und q mit Vorzeichen sauber ablesen!',
          formula: 'x₁,₂ = −(p/2) ± √((p/2)² − q)',
        },
        diagram: 'pq',
        examples: [
          {
            title: 'Gleichung mit pq-Formel lösen',
            task: 'Löse x² − 6x + 8 = 0.',
            steps: [
              'Ablesen: p = −6, q = +8 → −p/2 = +3.',
              'Einsetzen: x₁,₂ = 3 ± √(3² − 8) = 3 ± √1 = 3 ± 1.',
              'x₁ = 3 + 1 = 4,  x₂ = 3 − 1 = 2.',
            ],
            result: 'L = {2 ; 4}',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Löse ohne pq-Formel (Wurzelziehen): x² = 49 und 2x² − 18 = 0.',
            solution: 'x = ±7 · x = ±3',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Löse mit der pq-Formel: x² + 4x − 5 = 0.',
            solution: 'x₁,₂ = −2 ± √(4 + 5) = −2 ± 3 → x₁ = 1, x₂ = −5',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Erst umformen, dann lösen: 2x² − 8x + 6 = 0.',
            solution: ':2 → x² − 4x + 3 = 0 → x₁ = 3, x₂ = 1',
          },
        ],
      },
      {
        id: 'm910-4',
        number: 4,
        title: 'Trigonometrie (sin, cos, tan)',
        subtitle: 'Seiten und Winkel im rechtwinkligen Dreieck berechnen',
        estimatedMinutes: 30,
        explanation: [
          'In einem rechtwinkligen Dreieck hängen die Seitenverhältnisse fest vom spitzen Winkel α ab. Gegenkathete liegt α gegenüber, Ankathete liegt direkt an α, Hypotenuse gegenüber dem rechten Winkel.',
          'Gute Merkhilfe für die Formeln (GAGA HühnerHof AG): Sinus = Gegenkathete / Hypotenuse, Kosinus = Ankathete / Hypotenuse, Tangens = Gegenkathete / Ankathete.',
          'Achte am Taschenrechner immer darauf, dass er auf „DEG“ (Gradmaß) eingestellt ist!',
        ],
        keyRule: {
          heading: 'Merksatz: sin, cos, tan',
          text: 'Winkel gesucht? Nutze die Umkehrtaste sin⁻¹, cos⁻¹ oder tan⁻¹.',
          formula: 'sin(α) = G/H   ·   cos(α) = A/H   ·   tan(α) = G/A',
        },
        diagram: 'trigTriangle',
        examples: [
          {
            title: 'Gegenkathete berechnen',
            task: 'Im rechtwinkligen Dreieck sind H = 10 cm und α = 30°. Berechne die Gegenkathete G.',
            steps: [
              'sin(30°) = G / 10.',
              'Nach G umstellen: G = 10 · sin(30°) = 10 · 0,5 = 5.',
            ],
            result: 'G = 5 cm',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Welches Seitenverhältnis passt? (1) G und H · (2) A und H · (3) G und A.',
            solution: '(1) Sinus · (2) Kosinus · (3) Tangens',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Berechne den Winkel α, wenn Gegenkathete G = 6 cm und Ankathete A = 6 cm sind.',
            solution: 'tan(α) = 6/6 = 1 → α = 45°',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Ein Baum wirft bei 45° Sonnenhöhe einen 14 m langen Schatten. Wie hoch ist der Baum?',
            solution: 'h = 14 · tan(45°) = 14 · 1 = 14 m',
          },
        ],
      },
      {
        id: 'm910-5',
        number: 5,
        title: 'Körper berechnen: Zylinder, Kegel & Pyramide',
        subtitle: 'Grundfläche, Höhe und Volumen auf einen Blick',
        estimatedMinutes: 30,
        explanation: [
          'Prisma und Zylinder sind „gerade“ Körper (oben und unten gleich groß). Für ihr Volumen gilt immer: Grundfläche G mal Körperhöhe h.',
          'Pyramide und Kegel laufen spitz zu. Deshalb passt ihr Volumen genau dreimal in den passenden geraden Körper: V = 1/3 · G · h.',
          'Bei runden Körpern brauchst du die Kreiszahl π ≈ 3,14: Die Kreisfläche ist A = π · r², der Kreisumfang u = 2 · π · r.',
        ],
        keyRule: {
          heading: 'Merksatz: Spitzkörper = 1/3',
          text: 'Gerader Körper (Zylinder, Prisma): V = G · h. Spitzer Körper (Kegel, Pyramide): V = (1/3) · G · h.',
          formula: 'Zylinder: V = π · r² · h   ·   Kegel: V = (1/3) · π · r² · h',
        },
        diagram: 'cylinder',
        examples: [
          {
            title: 'Volumen einer Getränkedose (Zylinder)',
            task: 'Eine Dose hat den Radius r = 3 cm und die Höhe h = 12 cm. Berechne V (π ≈ 3,14).',
            steps: [
              'Grundfläche: G = π · 3² = 3,14 · 9 ≈ 28,26 cm².',
              'Volumen: V = 28,26 · 12 ≈ 339,1 cm³ (≈ 339 ml).',
            ],
            result: 'V ≈ 339 cm³ (0,34 l)',
          },
        ],
        exercises: [
          {
            label: 'a)',
            level: 'Leicht',
            prompt: 'Eine quadratische Pyramide hat a = 6 cm und h = 8 cm. Berechne das Volumen.',
            solution: 'G = 36 cm² → V = (1/3) · 36 · 8 = 96 cm³',
          },
          {
            label: 'b)',
            level: 'Mittel',
            prompt: 'Ein Zylinder hat r = 5 cm und h = 10 cm. Berechne V (mit π ≈ 3,14).',
            solution: 'V = 3,14 · 25 · 10 = 785 cm³',
          },
          {
            label: 'c)',
            level: 'Knobeln',
            prompt: 'Ein Kegel hat denselben Radius r = 5 cm und dieselbe Höhe h = 10 cm wie der Zylinder. Wie groß ist sein Volumen?',
            solution: 'V = 785 / 3 ≈ 261,7 cm³',
          },
        ],
      },
    ],
  },
];
