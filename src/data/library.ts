import type { Exercise } from "../types";
// 154 kuratierte Standardübungen; keine Nutzerdaten.
export const library: Exercise[] = [
  {
    "id": "ex-001",
    "name": "Bankdrücken Langhantel",
    "nameEn": "Barbell Bench Press",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Langhantel, Bank",
    "instructions": "Schulterblätter zurückziehen, Füße fest, Stange kontrolliert zur unteren Brust führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte hebt sich von der Bank.",
    "alternatives": "Bankdrücken Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-002",
    "name": "Bankdrücken Kurzhantel",
    "nameEn": "Dumbbell Bench Press",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Kurzhanteln, Bank",
    "instructions": "Hanteln seitlich der Brust absenken und gleichmäßig nach oben führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hanteln gegeneinander schlagen.",
    "alternatives": "Bankdrücken Langhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-003",
    "name": "Schrägbankdrücken Langhantel",
    "nameEn": "Incline Barbell Bench Press",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Schrägbank, Langhantel",
    "instructions": "Bank leicht anstellen und zur oberen Brust absenken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Zu steiler Winkel belastet primär die Schulter.",
    "alternatives": "Schrägbankdrücken Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-004",
    "name": "Schrägbankdrücken Kurzhantel",
    "nameEn": "Incline Dumbbell Press",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Schrägbank, Kurzhanteln",
    "instructions": "Unterarme im unteren Punkt möglichst senkrecht halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Handgelenke überstrecken.",
    "alternatives": "Schrägbankdrücken Langhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-005",
    "name": "Butterfly Maschine",
    "nameEn": "Pec Deck Fly",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Butterfly-Maschine",
    "instructions": "Ellbogen leicht gebeugt lassen und Arme vor der Brust schließen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewicht aus der Schulter heraus reißen.",
    "alternatives": "Kabel-Flys stehend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-006",
    "name": "Kabel-Flys stehend",
    "nameEn": "Standing Cable Fly",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Kabelzug",
    "instructions": "Kabel auf Brusthöhe einstellen und Hände bogenförmig zusammenführen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schultern nach vorne ziehen.",
    "alternatives": "Butterfly Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-007",
    "name": "Liegestütze",
    "nameEn": "Push-Up",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Körpergewicht",
    "instructions": "Körper als Einheit absenken, Rumpf stabil halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte durchhängen lassen.",
    "alternatives": "Erhöhte Liegestütze",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-008",
    "name": "Erhöhte Liegestütze",
    "nameEn": "Incline Push-Up",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Körpergewicht, Bank",
    "instructions": "Hände auf eine feste Erhöhung setzen und Brust zum Rand führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Nur den Kopf absenken.",
    "alternatives": "Liegestütze",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-009",
    "name": "Dips brustbetont",
    "nameEn": "Chest Dip",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Dip-Barren",
    "instructions": "Oberkörper leicht vorlehnen und Schultern kontrolliert bewegen. Bei Schmerzen Bewegung beenden.",
    "mistake": "In unangenehme Schulterposition fallen.",
    "alternatives": "Assistierte Dips brustbetont",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-010",
    "name": "Assistierte Dips brustbetont",
    "nameEn": "Assisted Chest Dip",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Dip-Maschine",
    "instructions": "Unterstützung so einstellen, dass alle Wiederholungen ruhig bleiben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Am unteren Punkt federn.",
    "alternatives": "Dips brustbetont",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-011",
    "name": "Brustpresse sitzend",
    "nameEn": "Seated Chest Press",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Brustpresse",
    "instructions": "Griffe auf Brusthöhe stellen und Rücken an der Lehne lassen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schultern zur Brust zusammenziehen.",
    "alternatives": "Einarmige Brustpresse",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-012",
    "name": "Einarmige Brustpresse",
    "nameEn": "Single-Arm Chest Press",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Brustpresse",
    "instructions": "Rumpf gerade halten und die Seite kontrolliert drücken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper rotieren lassen.",
    "alternatives": "Brustpresse sitzend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-013",
    "name": "Kurzhantel-Flys flach",
    "nameEn": "Flat Dumbbell Fly",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Kurzhanteln, Bank",
    "instructions": "Arme mit weichen Ellbogen bogenförmig öffnen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit zu schweren Hanteln zu tief absenken.",
    "alternatives": "Kurzhantel-Squeeze-Press",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-014",
    "name": "Kurzhantel-Squeeze-Press",
    "nameEn": "Dumbbell Squeeze Press",
    "muscle": "Brust",
    "secondary": [
      "Trizeps",
      "Schultern"
    ],
    "equipment": "Kurzhanteln, Bank",
    "instructions": "Kurzhanteln beim Hochdrücken leicht gegeneinander pressen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Spannung zwischen den Hanteln verlieren.",
    "alternatives": "Kurzhantel-Flys flach",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-015",
    "name": "Klimmzüge Obergriff",
    "nameEn": "Pull-Up",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Klimmzugstange",
    "instructions": "Aus gestrecktem Armzug Schulterblätter nach unten ziehen und Kinn anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit Beinschwung hochspringen.",
    "alternatives": "Assistierte Klimmzüge",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-016",
    "name": "Assistierte Klimmzüge",
    "nameEn": "Assisted Pull-Up",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Assistierte Klimmzugmaschine",
    "instructions": "Mit gleichmäßiger Unterstützung volle saubere Wiederholungen ausführen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Sich aus dem oberen Punkt fallen lassen.",
    "alternatives": "Klimmzüge Obergriff",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-017",
    "name": "Latziehen breit",
    "nameEn": "Wide-Grip Lat Pulldown",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Latzug",
    "instructions": "Stange zur oberen Brust ziehen, Ellbogen nach unten führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hinter den Nacken ziehen.",
    "alternatives": "Latziehen eng neutral",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-018",
    "name": "Latziehen eng neutral",
    "nameEn": "Close-Grip Neutral Pulldown",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Latzug, Parallelgriff",
    "instructions": "Ellbogen dicht am Oberkörper nach unten führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rücken stark nach hinten werfen.",
    "alternatives": "Latziehen breit",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-019",
    "name": "Rudern Kabel sitzend",
    "nameEn": "Seated Cable Row",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Rücken stabil und Griffe zum Bauch ziehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Unterkörper zum Schwungholen einsetzen.",
    "alternatives": "Rudern Kabel einarmig",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-020",
    "name": "Rudern Kabel einarmig",
    "nameEn": "Single-Arm Cable Row",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Schulter stabil halten, Ellbogen in Richtung Hüfte führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper zu weit eindrehen.",
    "alternatives": "Rudern Kabel sitzend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-021",
    "name": "Langhantelrudern",
    "nameEn": "Barbell Bent-Over Row",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Langhantel",
    "instructions": "Rumpf abstützen, Hüftknick halten und Stange zum Bauch ziehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rücken zwischen Wiederholungen rund machen.",
    "alternatives": "Kurzhantelrudern einarmig",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-022",
    "name": "Kurzhantelrudern einarmig",
    "nameEn": "One-Arm Dumbbell Row",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kurzhantel, Bank",
    "instructions": "Freie Hand abstützen und Ellbogen zur Hüfte ziehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schulter zur Decke hochziehen.",
    "alternatives": "Langhantelrudern",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-023",
    "name": "T-Bar Rudern",
    "nameEn": "T-Bar Row",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "T-Bar",
    "instructions": "Brustposition halten und Griff zur unteren Brust führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit Knie- und Rumpfschwung ziehen.",
    "alternatives": "Brustgestütztes Rudern",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-024",
    "name": "Brustgestütztes Rudern",
    "nameEn": "Chest-Supported Row",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Rudergerät mit Brustpolster",
    "instructions": "Brust am Polster lassen und Schulterblätter kontrolliert bewegen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Brust vom Polster abheben.",
    "alternatives": "T-Bar Rudern",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-025",
    "name": "Überzüge Kabel",
    "nameEn": "Straight-Arm Pulldown",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Fast gestreckte Arme bis zur Hüfte ziehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellbogen stark beugen und trizepslastig drücken.",
    "alternatives": "Kurzhantel-Überzüge",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-026",
    "name": "Kurzhantel-Überzüge",
    "nameEn": "Dumbbell Pullover",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kurzhantel, Bank",
    "instructions": "Hantel sicher halten und nur schmerzfrei hinter Kopf führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Unteres Rückgrat stark überstrecken.",
    "alternatives": "Überzüge Kabel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-027",
    "name": "Rückenstrecken",
    "nameEn": "Back Extension",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Hyperextensionbank",
    "instructions": "Aus der Hüfte aufrichten bis Rumpf und Beine eine Linie bilden. Bei Schmerzen Bewegung beenden.",
    "mistake": "Am oberen Punkt ins Hohlkreuz schwingen.",
    "alternatives": "Reverse Hyperextensions",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-028",
    "name": "Reverse Hyperextensions",
    "nameEn": "Reverse Hyperextension",
    "muscle": "Rücken",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Reverse-Hyper-Gerät",
    "instructions": "Beine mit Gesäßspannung anheben ohne Rumpfbewegung. Bei Schmerzen Bewegung beenden.",
    "mistake": "Beine explosionsartig werfen.",
    "alternatives": "Rückenstrecken",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-029",
    "name": "Schulterdrücken Kurzhantel",
    "nameEn": "Dumbbell Shoulder Press",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Hanteln über Kopf drücken, Rippen unten lassen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Übermäßiges Hohlkreuz.",
    "alternatives": "Schulterdrücken Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-030",
    "name": "Schulterdrücken Maschine",
    "nameEn": "Machine Shoulder Press",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Schulterpresse",
    "instructions": "Sitzhöhe anpassen und Ellbogen kontrolliert nach oben führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Griffe zu tief absenken.",
    "alternatives": "Schulterdrücken Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-031",
    "name": "Seitheben Kurzhantel",
    "nameEn": "Dumbbell Lateral Raise",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Arme leicht gebeugt seitlich bis etwa Schulterhöhe anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit dem Oberkörper schwingen.",
    "alternatives": "Seitheben Kabel einarmig",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-032",
    "name": "Seitheben Kabel einarmig",
    "nameEn": "One-Arm Cable Lateral Raise",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Kabel seitlich ansetzen und den Arm aus der Schulter anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Handgelenk nach oben reißen.",
    "alternatives": "Seitheben Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-033",
    "name": "Reverse Butterfly",
    "nameEn": "Reverse Pec Deck",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Reverse-Butterfly-Maschine",
    "instructions": "Brust am Polster lassen und Arme kontrolliert öffnen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Nacken hochziehen.",
    "alternatives": "Reverse Fly Kabel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-034",
    "name": "Reverse Fly Kabel",
    "nameEn": "Cable Rear Delt Fly",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Kabel überkreuz greifen und Ellbogen nach außen führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Starkes Hohlkreuz machen.",
    "alternatives": "Reverse Butterfly",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-035",
    "name": "Frontheben Kurzhantel",
    "nameEn": "Dumbbell Front Raise",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Hantel vor dem Körper bis Schulterhöhe heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewicht durch Schwung beschleunigen.",
    "alternatives": "Frontheben Kabel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-036",
    "name": "Frontheben Kabel",
    "nameEn": "Cable Front Raise",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Zug hinter dem Körper ansetzen, Arme gleichmäßig nach vorne heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schultern nach oben schieben.",
    "alternatives": "Frontheben Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-037",
    "name": "Arnold Press",
    "nameEn": "Arnold Press",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Hände beim kontrollierten Hochdrücken drehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rotation zu ruckartig ausführen.",
    "alternatives": "Einarmiges Schulterdrücken",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-038",
    "name": "Einarmiges Schulterdrücken",
    "nameEn": "Single-Arm Shoulder Press",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Rumpf gerade halten und Hantel vertikal drücken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Zur Gegenseite ausweichen.",
    "alternatives": "Arnold Press",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-039",
    "name": "Face Pulls",
    "nameEn": "Face Pull",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kabelzug, Seil",
    "instructions": "Seil auf Gesichtshöhe zu Stirn und Ohren ziehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit dem unteren Rücken ziehen.",
    "alternatives": "Band Pull Aparts",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-040",
    "name": "Band Pull Aparts",
    "nameEn": "Band Pull Apart",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Widerstandsband",
    "instructions": "Band auf Brusthöhe auseinanderziehen ohne hochgezogene Schultern. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellbogen einknicken.",
    "alternatives": "Face Pulls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-041",
    "name": "Aufrechtes Rudern Kabel",
    "nameEn": "Cable Upright Row",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Griff mit schmerzfreiem Bewegungsweg bis Brusthöhe führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellbogen aggressiv über Schulterhöhe heben.",
    "alternatives": "Landmine Press",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-042",
    "name": "Landmine Press",
    "nameEn": "Landmine Press",
    "muscle": "Schultern",
    "secondary": [
      "Trizeps"
    ],
    "equipment": "Landmine, Hantel",
    "instructions": "Hantel schräg nach oben drücken, Rumpf stabil halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken beim Drücken kippen.",
    "alternatives": "Aufrechtes Rudern Kabel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-043",
    "name": "Bizepscurls Langhantel",
    "nameEn": "Barbell Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Langhantel",
    "instructions": "Ellbogen am Rumpf lassen und Gewicht ohne Schwung beugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper rückwärts werfen.",
    "alternatives": "Bizepscurls SZ-Stange",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-044",
    "name": "Bizepscurls SZ-Stange",
    "nameEn": "EZ-Bar Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "SZ-Stange",
    "instructions": "Handgelenksfreundlichen Griff wählen und Ellbogen ruhig halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Handgelenke abknicken.",
    "alternatives": "Bizepscurls Langhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-045",
    "name": "Kurzhantelcurls alternierend",
    "nameEn": "Alternating Dumbbell Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Unterarm beim Heben drehen und Gewicht kontrolliert senken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schultern hochziehen.",
    "alternatives": "Kurzhantelcurls sitzend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-046",
    "name": "Kurzhantelcurls sitzend",
    "nameEn": "Seated Dumbbell Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kurzhanteln, Bank",
    "instructions": "Aufrecht sitzen und Ellbogen möglichst ruhig beugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper vor und zurück bewegen.",
    "alternatives": "Kurzhantelcurls alternierend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-047",
    "name": "Hammercurls",
    "nameEn": "Hammer Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Neutralen Griff halten und Ellbogen nahe am Körper führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Kurzhantel nach innen schwingen.",
    "alternatives": "Hammercurls Seil",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-048",
    "name": "Hammercurls Seil",
    "nameEn": "Rope Hammer Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kabelzug, Seil",
    "instructions": "Seilenden neutral greifen und ohne Schulterbewegung anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Seil mit Hüftschwung nach oben ziehen.",
    "alternatives": "Hammercurls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-049",
    "name": "Scottcurls SZ",
    "nameEn": "EZ-Bar Preacher Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Scottbank, SZ-Stange",
    "instructions": "Oberarme auf Polster auflegen und langsam absenken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Im unteren Punkt ruckartig strecken.",
    "alternatives": "Scottcurls Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-050",
    "name": "Scottcurls Maschine",
    "nameEn": "Machine Preacher Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Scottcurl-Maschine",
    "instructions": "Sitz so einstellen, dass Ellenbogen zur Drehachse passen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schulter vom Polster abheben.",
    "alternatives": "Scottcurls SZ",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-051",
    "name": "Konzentrationscurls",
    "nameEn": "Concentration Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Oberarm am inneren Oberschenkel stabilisieren. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rumpf zur Hantel bewegen.",
    "alternatives": "Spider Curls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-052",
    "name": "Spider Curls",
    "nameEn": "Spider Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Schrägbank, Kurzhanteln",
    "instructions": "Brust auf geneigter Bank ablegen und Unterarme heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberarme nach hinten bewegen.",
    "alternatives": "Konzentrationscurls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-053",
    "name": "Bayesian Curls",
    "nameEn": "Bayesian Cable Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kabelzug",
    "instructions": "Seitlich vor niedrigem Kabel stehen, Oberarm leicht hinter Körper halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schulter nach vorne kippen.",
    "alternatives": "Schrägbankcurls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-054",
    "name": "Schrägbankcurls",
    "nameEn": "Incline Dumbbell Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Schrägbank, Kurzhanteln",
    "instructions": "Arme seitlich hängen lassen und ruhig anbeugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellbogen nach vorne schieben.",
    "alternatives": "Bayesian Curls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-055",
    "name": "Kabelcurls gerade Stange",
    "nameEn": "Cable Bar Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kabelzug",
    "instructions": "Aufrecht stehen, Oberarme fest und Stange zur Brust führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Leichtes Gewicht mit Schwung ersetzen.",
    "alternatives": "Einarmige Kabelcurls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-056",
    "name": "Einarmige Kabelcurls",
    "nameEn": "Single-Arm Cable Curl",
    "muscle": "Bizeps",
    "secondary": [
      "Unterarme"
    ],
    "equipment": "Kabelzug",
    "instructions": "Hand zur Schulter führen ohne Oberkörperdrehung. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schulter anheben.",
    "alternatives": "Kabelcurls gerade Stange",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-057",
    "name": "Trizepsdrücken am Kabel Seil",
    "nameEn": "Rope Triceps Pushdown",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kabelzug, Seil",
    "instructions": "Ellbogen am Rumpf lassen und Seil unten auseinanderführen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberarme nach vorne bewegen.",
    "alternatives": "Trizepsdrücken Kabel Stange",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-058",
    "name": "Trizepsdrücken Kabel Stange",
    "nameEn": "Bar Triceps Pushdown",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kabelzug, Stange",
    "instructions": "Stange aus dem Ellenbogen nach unten drücken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewicht mit dem Oberkörper herunterdrücken.",
    "alternatives": "Trizepsdrücken am Kabel Seil",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-059",
    "name": "French Press SZ",
    "nameEn": "EZ-Bar Skull Crusher",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "SZ-Stange, Bank",
    "instructions": "Unterarme Richtung Kopf absenken, Oberarme ruhig halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellbogen unkontrolliert nach außen öffnen.",
    "alternatives": "French Press Kurzhanteln",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-060",
    "name": "French Press Kurzhanteln",
    "nameEn": "Dumbbell Skull Crusher",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kurzhanteln, Bank",
    "instructions": "Hanteln beidseits des Kopfes ruhig absenken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewichte kollidieren lassen.",
    "alternatives": "French Press SZ",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-061",
    "name": "Überkopfstrecken Kabel",
    "nameEn": "Cable Overhead Triceps Extension",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kabelzug",
    "instructions": "Ellbogen nach oben ausrichten, Arme kontrolliert strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rücken stark durchbiegen.",
    "alternatives": "Überkopfstrecken Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-062",
    "name": "Überkopfstrecken Kurzhantel",
    "nameEn": "Dumbbell Overhead Extension",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Hantel mit beiden Händen stabil halten und langsam strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellbogen weit auseinanderfallen lassen.",
    "alternatives": "Überkopfstrecken Kabel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-063",
    "name": "Enges Bankdrücken",
    "nameEn": "Close-Grip Bench Press",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Langhantel, Bank",
    "instructions": "Hände etwas enger, Ellbogen seitlich unter Kontrolle führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Extrem engen Griff erzwingen.",
    "alternatives": "Diamant-Liegestütze",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-064",
    "name": "Diamant-Liegestütze",
    "nameEn": "Diamond Push-Up",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Körpergewicht",
    "instructions": "Hände enger als bei normaler Liegestütze setzen und Körper steif halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Handgelenke unangenehm verdrehen.",
    "alternatives": "Enges Bankdrücken",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-065",
    "name": "Trizeps-Kickbacks",
    "nameEn": "Triceps Kickback",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Oberarm waagerecht fixieren und Unterarm nach hinten strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberarm im Satz pendeln lassen.",
    "alternatives": "Kabel-Kickbacks",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-066",
    "name": "Kabel-Kickbacks",
    "nameEn": "Cable Triceps Kickback",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kabelzug",
    "instructions": "Arm am Körper halten und das Kabel nach hinten strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rumpf rotieren lassen.",
    "alternatives": "Trizeps-Kickbacks",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-067",
    "name": "Dips trizepsbetont",
    "nameEn": "Upright Triceps Dip",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Dip-Barren",
    "instructions": "Oberkörper eher aufrecht und Ellbogen schmal führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Bei Schulterschmerzen tief hineindrücken.",
    "alternatives": "Assistierte Dips trizepsbetont",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-068",
    "name": "Assistierte Dips trizepsbetont",
    "nameEn": "Assisted Triceps Dip",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Dip-Maschine",
    "instructions": "Unterstützung so wählen, dass der Rumpf stabil bleibt. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schulter abrupt überdehnen.",
    "alternatives": "Dips trizepsbetont",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-069",
    "name": "Einarmiges Trizepsdrücken",
    "nameEn": "Single-Arm Pushdown",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kabelzug",
    "instructions": "Ellbogen ruhig halten und Arm einzeln strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Handgelenk eindrehen.",
    "alternatives": "Reverse-Grip Pushdown",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-070",
    "name": "Reverse-Grip Pushdown",
    "nameEn": "Reverse-Grip Pushdown",
    "muscle": "Trizeps",
    "secondary": [
      "Schultern"
    ],
    "equipment": "Kabelzug",
    "instructions": "Untergriff nutzen, Ellenbogen am Körper halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Griff wegen zu hohem Gewicht verlieren.",
    "alternatives": "Einarmiges Trizepsdrücken",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-071",
    "name": "Kniebeugen Langhantel",
    "nameEn": "Barbell Back Squat",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Langhantel, Rack",
    "instructions": "Fest stehen, Knie in Richtung Zehen führen und stabil aufrichten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Fersen unkontrolliert anheben.",
    "alternatives": "Frontkniebeugen",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-072",
    "name": "Frontkniebeugen",
    "nameEn": "Barbell Front Squat",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Langhantel, Rack",
    "instructions": "Ellbogen vorne hoch halten und aufrecht in die Knie gehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellbogen fallen lassen.",
    "alternatives": "Kniebeugen Langhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-073",
    "name": "Beinpresse 45 Grad",
    "nameEn": "45-Degree Leg Press",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinpresse",
    "instructions": "Füße stabil, Knie kontrolliert beugen ohne Becken einzurollen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken am unteren Punkt von Lehne lösen.",
    "alternatives": "Horizontale Beinpresse",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-074",
    "name": "Horizontale Beinpresse",
    "nameEn": "Horizontal Leg Press",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinpresse",
    "instructions": "Sitz einstellen und mit kontrollierter Knietiefe drücken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Knie vollständig durchschlagen.",
    "alternatives": "Beinpresse 45 Grad",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-075",
    "name": "Beinstrecker",
    "nameEn": "Leg Extension",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinstrecker-Maschine",
    "instructions": "Knieachse am Gelenk ausrichten und Beine ruhig strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewicht nach unten fallen lassen.",
    "alternatives": "Einbeiniger Beinstrecker",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-076",
    "name": "Einbeiniger Beinstrecker",
    "nameEn": "Single-Leg Extension",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinstrecker-Maschine",
    "instructions": "Jedes Bein separat gleichmäßig strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken seitlich kippen.",
    "alternatives": "Beinstrecker",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-077",
    "name": "Ausfallschritte gehend",
    "nameEn": "Walking Lunge",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Langen, kontrollierten Schritt setzen und vorderes Knie stabil führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hinteres Bein nach vorne schleudern.",
    "alternatives": "Ausfallschritte rückwärts",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-078",
    "name": "Ausfallschritte rückwärts",
    "nameEn": "Reverse Lunge",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Rückwärtsschritt kontrollieren, Standfuß stabil halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Auf vorderes Knie fallen.",
    "alternatives": "Ausfallschritte gehend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-079",
    "name": "Bulgarian Split Squat",
    "nameEn": "Bulgarian Split Squat",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Kurzhanteln, Bank",
    "instructions": "Hinteren Fuß erhöht ablegen, vorderes Knie in Fußrichtung bewegen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken zur Seite drehen.",
    "alternatives": "Split Squat",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-080",
    "name": "Split Squat",
    "nameEn": "Split Squat",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Versetzte Füße fest aufstellen, senkrecht absenken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Nur auf hinteres Bein stützen.",
    "alternatives": "Bulgarian Split Squat",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-081",
    "name": "Hackenschmidt-Kniebeuge",
    "nameEn": "Hack Squat",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Hackenschmidt-Maschine",
    "instructions": "Rücken am Polster lassen und Knie bewusst beugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Zu viel Gewicht auf die Zehen verschieben.",
    "alternatives": "Pendulum Squat",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-082",
    "name": "Pendulum Squat",
    "nameEn": "Pendulum Squat",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Pendulum-Gerät",
    "instructions": "Mit stabilem Fußdruck gleichmäßig in die tiefe Position absenken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Unten abrupt einfedern.",
    "alternatives": "Hackenschmidt-Kniebeuge",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-083",
    "name": "Step-ups",
    "nameEn": "Step-Up",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Bank, Kurzhanteln",
    "instructions": "Auf einen stabilen Kasten steigen und vorderes Bein arbeiten lassen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Vom hinteren Bein stark abstoßen.",
    "alternatives": "Goblet Squat",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-084",
    "name": "Goblet Squat",
    "nameEn": "Goblet Squat",
    "muscle": "Quadrizeps",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Hantel vor Brust halten, kontrolliert zwischen die Knie absenken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rücken nach vorn zusammenklappen.",
    "alternatives": "Step-ups",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-085",
    "name": "Beinbeuger liegend",
    "nameEn": "Lying Leg Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinbeuger-Maschine",
    "instructions": "Hüfte ans Polster drücken und Fersen kontrolliert Richtung Gesäß führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte vom Polster abheben.",
    "alternatives": "Beinbeuger sitzend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-086",
    "name": "Beinbeuger sitzend",
    "nameEn": "Seated Leg Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinbeuger-Maschine",
    "instructions": "Rücken fixieren und Kniebeugung ohne Schwung ausführen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken beim Zug verschieben.",
    "alternatives": "Beinbeuger liegend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-087",
    "name": "Beinbeuger stehend",
    "nameEn": "Standing Leg Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinbeuger-Maschine",
    "instructions": "Oberschenkel ruhig halten, Ferse zum Gesäß ziehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte nach vorne werfen.",
    "alternatives": "Einbeiniger Beinbeuger sitzend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-088",
    "name": "Einbeiniger Beinbeuger sitzend",
    "nameEn": "Single-Leg Seated Leg Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Beinbeuger-Maschine",
    "instructions": "Ein Bein isoliert beugen ohne Seitneigung. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper seitlich kippen.",
    "alternatives": "Beinbeuger stehend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-089",
    "name": "Rumänisches Kreuzheben",
    "nameEn": "Romanian Deadlift",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Langhantel",
    "instructions": "Hüfte nach hinten schieben und Stange nah am Bein führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rücken unter Last einrunden.",
    "alternatives": "Rumänisches Kreuzheben Kurzhanteln",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-090",
    "name": "Rumänisches Kreuzheben Kurzhanteln",
    "nameEn": "Dumbbell Romanian Deadlift",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Hanteln an Oberschenkeln entlangführen, Hüfte weit zurücksetzen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Knie stark beugen statt Hüfte schieben.",
    "alternatives": "Rumänisches Kreuzheben",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-091",
    "name": "Nordic Curls",
    "nameEn": "Nordic Hamstring Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Partner oder Fußfixierung",
    "instructions": "Oberschenkel und Rumpf in Linie langsam nach vorne absenken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte früh einknicken.",
    "alternatives": "Assistierte Nordic Curls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-092",
    "name": "Assistierte Nordic Curls",
    "nameEn": "Assisted Nordic Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Band, Fußfixierung",
    "instructions": "Mit Bandunterstützung die Abwärtsphase kontrolliert ausführen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Band abrupt loslassen.",
    "alternatives": "Nordic Curls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-093",
    "name": "Good Mornings",
    "nameEn": "Good Morning",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Langhantel",
    "instructions": "Mit leicht gebeugten Knien aus der Hüfte nach vorne neigen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rücken bei tiefer Neigung runden.",
    "alternatives": "Good Mornings mit Band",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-094",
    "name": "Good Mornings mit Band",
    "nameEn": "Banded Good Morning",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Widerstandsband",
    "instructions": "Band über Schultergürtel legen, Hüfte gezielt nach hinten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Aus den Knien federn.",
    "alternatives": "Good Mornings",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-095",
    "name": "Beinbeuger Slider",
    "nameEn": "Sliding Leg Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Gleiter, Boden",
    "instructions": "Hüfte oben halten und Fersen langsam zum Gesäß ziehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gesäß während der Beugung absinken lassen.",
    "alternatives": "Beinbeuger Gymnastikball",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-096",
    "name": "Beinbeuger Gymnastikball",
    "nameEn": "Swiss Ball Leg Curl",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Gymnastikball",
    "instructions": "Fersen auf Ball platzieren, Ball zum Körper rollen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rumpf verdrehen.",
    "alternatives": "Beinbeuger Slider",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-097",
    "name": "Glute-Ham Raise",
    "nameEn": "Glute-Ham Raise",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "GHD-Gerät",
    "instructions": "Bewegung aus Knie und Hüfte langsam kontrollieren. Bei Schmerzen Bewegung beenden.",
    "mistake": "Kniegelenk ruckartig strecken.",
    "alternatives": "Einbeiniger RDL",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-098",
    "name": "Einbeiniger RDL",
    "nameEn": "Single-Leg Romanian Deadlift",
    "muscle": "Beinbeuger",
    "secondary": [
      "Gesäß"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Standbein leicht beugen, Hüfte quadratisch zum Boden halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken zur Seite aufklappen.",
    "alternatives": "Glute-Ham Raise",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-099",
    "name": "Hip Thrust Langhantel",
    "nameEn": "Barbell Hip Thrust",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Langhantel, Bank",
    "instructions": "Schulterblätter an Bank, Hüfte bis Rumpflinie strecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Im oberen Punkt ins Hohlkreuz fallen.",
    "alternatives": "Hip Thrust Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-100",
    "name": "Hip Thrust Maschine",
    "nameEn": "Machine Hip Thrust",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Hip-Thrust-Gerät",
    "instructions": "Polster richtig positionieren und Gesäß oben anspannen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewicht nur aus dem Rücken hochdrücken.",
    "alternatives": "Hip Thrust Langhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-101",
    "name": "Glute Bridge",
    "nameEn": "Glute Bridge",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Körpergewicht",
    "instructions": "Füße nah am Gesäß, Becken kontrolliert heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte mit Schwung überstrecken.",
    "alternatives": "Glute Bridge Langhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-102",
    "name": "Glute Bridge Langhantel",
    "nameEn": "Barbell Glute Bridge",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Langhantel, Matte",
    "instructions": "Hantel über Hüfte polstern und kontrolliert nach oben drücken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hantel direkt auf Knochen belasten.",
    "alternatives": "Glute Bridge",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-103",
    "name": "Kabel-Kickbacks",
    "nameEn": "Cable Glute Kickback",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Kabelzug, Fußmanschette",
    "instructions": "Bein aus der Hüfte nach hinten führen ohne Rumpfbewegung. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper ins Hohlkreuz ziehen.",
    "alternatives": "Kickbacks Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-104",
    "name": "Kickbacks Maschine",
    "nameEn": "Machine Glute Kickback",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Glute-Maschine",
    "instructions": "Oberkörper fixieren und das Bein nach hinten drücken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte seitlich ausdrehen.",
    "alternatives": "Kabel-Kickbacks",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-105",
    "name": "Abduktorenmaschine",
    "nameEn": "Seated Hip Abduction",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Abduktoren-Maschine",
    "instructions": "Sitzposition halten und Knie kontrolliert nach außen führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewicht zurückschnellen lassen.",
    "alternatives": "Abduktion Kabel stehend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-106",
    "name": "Abduktion Kabel stehend",
    "nameEn": "Standing Cable Abduction",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Kabelzug, Fußmanschette",
    "instructions": "Standbein stabil und freies Bein seitlich führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper zur Seite legen.",
    "alternatives": "Abduktorenmaschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-107",
    "name": "Sumo-Kniebeuge",
    "nameEn": "Sumo Squat",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Etwas breiterer Stand, Knie folgen den Zehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Knie nach innen kippen.",
    "alternatives": "Sumo-Kreuzheben",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-108",
    "name": "Sumo-Kreuzheben",
    "nameEn": "Sumo Deadlift",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Langhantel",
    "instructions": "Weit stehen, Hüfte zur Stange bringen und kontrolliert heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte vor der Stange hochschießen lassen.",
    "alternatives": "Sumo-Kniebeuge",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-109",
    "name": "Frog Pumps",
    "nameEn": "Frog Pump",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Matte",
    "instructions": "Fußsohlen gegeneinander, Knie nach außen, Becken ruhig heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Aus dem Rücken schwingen.",
    "alternatives": "Einbeinige Glute Bridge",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-110",
    "name": "Einbeinige Glute Bridge",
    "nameEn": "Single-Leg Glute Bridge",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Matte",
    "instructions": "Becken waagerecht halten und mit einem Bein anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken zur freien Seite drehen.",
    "alternatives": "Frog Pumps",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-111",
    "name": "Step-back Kickback",
    "nameEn": "Standing Glute Extension",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Widerstandsband",
    "instructions": "Band am Fuß, gestrecktes Bein nach hinten führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Rumpf nach vorne kippen.",
    "alternatives": "Seitliches Bandgehen",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-112",
    "name": "Seitliches Bandgehen",
    "nameEn": "Lateral Band Walk",
    "muscle": "Gesäß",
    "secondary": [
      "Beinbeuger"
    ],
    "equipment": "Miniband",
    "instructions": "Leicht in Knie gehen und seitlich gegen Bandspannung schreiten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Füße am Ende zusammenschlagen.",
    "alternatives": "Step-back Kickback",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-113",
    "name": "Wadenheben stehend",
    "nameEn": "Standing Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Wadenmaschine",
    "instructions": "Ferse tief kontrolliert senken und über Vorfuß anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Im unteren Punkt federn.",
    "alternatives": "Wadenheben Smith-Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-114",
    "name": "Wadenheben Smith-Maschine",
    "nameEn": "Smith Machine Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Smith-Maschine, Stufe",
    "instructions": "Stufe fest aufstellen, Fußgelenk vollständig bewegen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Knie als Schwungfeder nutzen.",
    "alternatives": "Wadenheben stehend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-115",
    "name": "Wadenheben sitzend",
    "nameEn": "Seated Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Sitzende Wadenmaschine",
    "instructions": "Kniepolster fixieren, Fersen auf und ab führen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Bewegung stark verkürzen.",
    "alternatives": "Wadenheben sitzend Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-116",
    "name": "Wadenheben sitzend Kurzhantel",
    "nameEn": "Seated Dumbbell Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Kurzhantel, Bank",
    "instructions": "Hantel auf Oberschenkeln sichern und Fersen langsam anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hantel auf Kniescheibe drücken.",
    "alternatives": "Wadenheben sitzend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-117",
    "name": "Einbeiniges Wadenheben",
    "nameEn": "Single-Leg Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Stufe",
    "instructions": "An Stütze festhalten und Sprunggelenk einzeln bewegen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Fuß seitlich einknicken.",
    "alternatives": "Einbeiniges Wadenheben Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-118",
    "name": "Einbeiniges Wadenheben Kurzhantel",
    "nameEn": "Weighted Single-Leg Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Kurzhantel, Stufe",
    "instructions": "Gewicht seitlich halten und Wade ohne Schwung trainieren. Bei Schmerzen Bewegung beenden.",
    "mistake": "Aus Gleichgewicht kippen.",
    "alternatives": "Einbeiniges Wadenheben",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-119",
    "name": "Wadenheben Beinpresse",
    "nameEn": "Leg Press Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Beinpresse",
    "instructions": "Nur im Sprunggelenk arbeiten, Knie leicht beugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Fuß von Plattform rutschen lassen.",
    "alternatives": "Einbeiniges Wadenheben Beinpresse",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-120",
    "name": "Einbeiniges Wadenheben Beinpresse",
    "nameEn": "Single-Leg Leg Press Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Beinpresse",
    "instructions": "Einen Fuß sicher am unteren Plattformbereich platzieren. Bei Schmerzen Bewegung beenden.",
    "mistake": "Knie durchdrücken.",
    "alternatives": "Wadenheben Beinpresse",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-121",
    "name": "Donkey Calf Raise",
    "nameEn": "Donkey Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Donkey-Wadenmaschine",
    "instructions": "Hüfte abknicken, Ferse tief senken und hochdrücken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Bewegung mit Rückenwippen ersetzen.",
    "alternatives": "Wadenheben gebeugt",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-122",
    "name": "Wadenheben gebeugt",
    "nameEn": "Bent-Over Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Kurzhantel, Stufe",
    "instructions": "Mit abgestütztem Oberkörper über Fußballen heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Knie schnell auf und ab federn.",
    "alternatives": "Donkey Calf Raise",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-123",
    "name": "Wadenheben mit Miniband",
    "nameEn": "Banded Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Widerstandsband",
    "instructions": "Band sicher fixieren und gegen zunehmenden Widerstand heben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Band ungesichert wegschnellen lassen.",
    "alternatives": "Wadenheben ohne Gerät",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-124",
    "name": "Wadenheben ohne Gerät",
    "nameEn": "Bodyweight Calf Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Körpergewicht",
    "instructions": "Aufrechter Stand, langsam bis auf Zehenspitzen hoch. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schwung von den Schultern holen.",
    "alternatives": "Wadenheben mit Miniband",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-125",
    "name": "Tibialis Raises",
    "nameEn": "Tibialis Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Wand",
    "instructions": "An Wand lehnen, Vorderfüße aktiv anheben. Bei Schmerzen Bewegung beenden.",
    "mistake": "Knie statt Fußgelenke bewegen.",
    "alternatives": "Tibialis Raises Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-126",
    "name": "Tibialis Raises Maschine",
    "nameEn": "Machine Tibialis Raise",
    "muscle": "Waden",
    "secondary": [],
    "equipment": "Tibialis-Maschine",
    "instructions": "Fußspitzen gegen Widerstand anheben und kontrolliert senken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Untere Position fallen lassen.",
    "alternatives": "Tibialis Raises",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-127",
    "name": "Crunches",
    "nameEn": "Crunch",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Matte",
    "instructions": "Rippen sanft Richtung Becken bringen ohne Zug am Nacken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit Händen am Kopf ziehen.",
    "alternatives": "Crunch Maschine",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-128",
    "name": "Crunch Maschine",
    "nameEn": "Machine Crunch",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Crunch-Maschine",
    "instructions": "Wirbelsäule kontrolliert einrollen, Gewicht langsam zurückführen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Aus der Hüfte nach vorne werfen.",
    "alternatives": "Crunches",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-129",
    "name": "Cable Crunch",
    "nameEn": "Kneeling Cable Crunch",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Kabelzug",
    "instructions": "Kniend Brustkorb zum Becken einrollen, Hüfte relativ stabil. Bei Schmerzen Bewegung beenden.",
    "mistake": "Nur die Hüfte nach hinten schieben.",
    "alternatives": "Cable Crunch stehend",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-130",
    "name": "Cable Crunch stehend",
    "nameEn": "Standing Cable Crunch",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Kabelzug",
    "instructions": "Seil stabil halten und Rumpf kontrolliert einrollen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Armzug statt Rumpfbeugung.",
    "alternatives": "Cable Crunch",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-131",
    "name": "Hängendes Knieheben",
    "nameEn": "Hanging Knee Raise",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Klimmzugstange",
    "instructions": "Knie Richtung Brust führen, Becken leicht kippen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit Beinen schwingen.",
    "alternatives": "Hängendes Beinheben",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-132",
    "name": "Hängendes Beinheben",
    "nameEn": "Hanging Leg Raise",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Klimmzugstange",
    "instructions": "Gestreckte Beine so hoch führen wie kontrolliert möglich. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schwung aus Schultern holen.",
    "alternatives": "Hängendes Knieheben",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-133",
    "name": "Plank",
    "nameEn": "Plank",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Matte",
    "instructions": "Ellbogen unter Schultern, Bauch und Gesäß leicht anspannen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte zu tief absinken lassen.",
    "alternatives": "Side Plank",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-134",
    "name": "Side Plank",
    "nameEn": "Side Plank",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Matte",
    "instructions": "Seitstütz auf Ellenbogen, Rumpf und Hüfte in Linie halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Becken zum Boden drehen.",
    "alternatives": "Plank",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-135",
    "name": "Reverse Crunch",
    "nameEn": "Reverse Crunch",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Matte",
    "instructions": "Knie heranziehen und Becken minimal vom Boden rollen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit Beinschwung abheben.",
    "alternatives": "Beckenheben Bank",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-136",
    "name": "Beckenheben Bank",
    "nameEn": "Bench Reverse Crunch",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Bank",
    "instructions": "Bank sicher greifen, Becken kontrolliert einrollen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schultergürtel mitreißen.",
    "alternatives": "Reverse Crunch",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-137",
    "name": "Dead Bug",
    "nameEn": "Dead Bug",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Matte",
    "instructions": "Gegengleichen Arm und Bein strecken, Lendenwirbelsäule kontrolliert. Bei Schmerzen Bewegung beenden.",
    "mistake": "Lendenwirbelsäule stark abheben.",
    "alternatives": "Bird Dog",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-138",
    "name": "Bird Dog",
    "nameEn": "Bird Dog",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Matte",
    "instructions": "Im Vierfüßler Arm und Gegenbein führen ohne zu rotieren. Bei Schmerzen Bewegung beenden.",
    "mistake": "Hüfte seitlich kippen.",
    "alternatives": "Dead Bug",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-139",
    "name": "Pallof Press",
    "nameEn": "Pallof Press",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Kabelzug",
    "instructions": "Seitlich zum Kabel stehen, Hände ohne Rumpfdrehung vorstrecken. Bei Schmerzen Bewegung beenden.",
    "mistake": "Oberkörper zum Kabel verdrehen.",
    "alternatives": "Russian Twist leicht",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-140",
    "name": "Russian Twist leicht",
    "nameEn": "Russian Twist",
    "muscle": "Bauch",
    "secondary": [],
    "equipment": "Medizinball, Matte",
    "instructions": "Rumpf kontrolliert rotieren und Becken stabil halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit den Armen hin und her schlagen.",
    "alternatives": "Pallof Press",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-141",
    "name": "Handgelenkcurls",
    "nameEn": "Wrist Curl",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kurzhantel, Bank",
    "instructions": "Unterarme ablegen, Handgelenke gleichmäßig beugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Ellenbogen beim Curl heben.",
    "alternatives": "Reverse Handgelenkcurls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-142",
    "name": "Reverse Handgelenkcurls",
    "nameEn": "Reverse Wrist Curl",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kurzhantel, Bank",
    "instructions": "Handrücken nach oben heben ohne Unterarmbewegung. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit Schultern nachhelfen.",
    "alternatives": "Handgelenkcurls",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-143",
    "name": "Reverse Curls SZ",
    "nameEn": "EZ-Bar Reverse Curl",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "SZ-Stange",
    "instructions": "Obergriff halten, Ellenbogen nahe am Körper beugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Handgelenke nach vorne knicken.",
    "alternatives": "Reverse Curls Kabel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-144",
    "name": "Reverse Curls Kabel",
    "nameEn": "Cable Reverse Curl",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kabelzug",
    "instructions": "Obergriff und stabile Handgelenke, ohne Rumpfschwung beugen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schulter nach vorne rollen.",
    "alternatives": "Reverse Curls SZ",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-145",
    "name": "Farmer's Walk",
    "nameEn": "Farmer's Walk",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kurzhanteln",
    "instructions": "Hanteln sicher halten, aufrecht und mit kurzen Schritten gehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Schultern einfallen lassen.",
    "alternatives": "Suitcase Carry",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-146",
    "name": "Suitcase Carry",
    "nameEn": "Suitcase Carry",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Kurzhantel",
    "instructions": "Einseitig Gewicht tragen ohne seitlich zu kippen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Zum Gewicht lehnen.",
    "alternatives": "Farmer's Walk",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-147",
    "name": "Dead Hang",
    "nameEn": "Dead Hang",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Klimmzugstange",
    "instructions": "Sicher greifen und Schultergürtel kontrolliert belasten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit schmerzenden Händen weitermachen.",
    "alternatives": "Handtuch-Hang",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-148",
    "name": "Handtuch-Hang",
    "nameEn": "Towel Hang",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Klimmzugstange, Handtücher",
    "instructions": "Handtücher fest sichern und Griff kontrolliert halten. Bei Schmerzen Bewegung beenden.",
    "mistake": "Unsicher befestigte Tücher verwenden.",
    "alternatives": "Dead Hang",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-149",
    "name": "Plate Pinch Hold",
    "nameEn": "Plate Pinch Hold",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Hantelscheiben",
    "instructions": "Scheiben zwischen Daumen und Fingern klemmen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Scheiben über den Füßen fallen lassen.",
    "alternatives": "Plate Pinch Carry",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-150",
    "name": "Plate Pinch Carry",
    "nameEn": "Plate Pinch Carry",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Hantelscheiben",
    "instructions": "Scheiben seitlich sicher klemmen und langsam gehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Mit unsicherem Griff hasten.",
    "alternatives": "Plate Pinch Hold",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-151",
    "name": "Pronation Kurzhantel",
    "nameEn": "Dumbbell Forearm Pronation",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Leichte Kurzhantel",
    "instructions": "Unterarm abstützen und Handfläche langsam einwärts drehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Unterarm vom Polster heben.",
    "alternatives": "Supination Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-152",
    "name": "Supination Kurzhantel",
    "nameEn": "Dumbbell Forearm Supination",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Leichte Kurzhantel",
    "instructions": "Unterarm abstützen und Handfläche langsam auswärts drehen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Gewicht mit Schwung drehen.",
    "alternatives": "Pronation Kurzhantel",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-153",
    "name": "Gripper",
    "nameEn": "Hand Gripper",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Handtrainer",
    "instructions": "Griff kontrolliert zusammendrücken und langsam öffnen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Handgelenk stark abknicken.",
    "alternatives": "Finger-Extensions mit Band",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  },
  {
    "id": "ex-154",
    "name": "Finger-Extensions mit Band",
    "nameEn": "Finger Extension Band",
    "muscle": "Unterarme",
    "secondary": [
      "Bizeps"
    ],
    "equipment": "Fingerband",
    "instructions": "Finger kontrolliert gegen Bandspannung spreizen. Bei Schmerzen Bewegung beenden.",
    "mistake": "Band abrupt aufspringen lassen.",
    "alternatives": "Gripper",
    "range": "6–15 Wdh., je nach Ziel und Kontrolle"
  }
];
