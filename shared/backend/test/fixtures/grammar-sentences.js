// Sentences used by the grammar tests: [input, expected correction] pairs and correct sentences.
export const WRONG = [
  // the original page's SATZ_EXAMPLES
  ['Gestern ich habe mit meinem Chef über das Projekt gesprochen, weil wir haben ein Problem mit den Daten.', 'Gestern habe ich mit meinem Chef über das Projekt gesprochen, weil wir ein Problem mit den Daten haben.'],
  ['Ich freue mich über das Wochenende, weil ich fahre nach Berlin mit meiner Frau.', 'Ich freue mich über das Wochenende, weil ich nach Berlin mit meiner Frau fahre.'],
  ['Wenn ich hätte mehr Zeit, ich würde jeden Tag Deutsch lernen.', 'Wenn ich mehr Zeit hätte, würde ich jeden Tag Deutsch lernen.'],
  ['Der Kunde hat sich beschwert für die späte Lieferung und wir müssen das schnell lösen.', 'Der Kunde hat sich über die späte Lieferung beschwert und wir müssen das schnell lösen.'],
  ['Obwohl es regnet, wir gehen spazieren in dem Park.', 'Obwohl es regnet, gehen wir in dem Park spazieren.'],
  // more
  ['Ich bewerbe für die Stelle bei Siemens.', 'Ich bewerbe mich für die Stelle bei Siemens.'],
  ['Ich glaube, dass er ruft mich morgen an.', 'Ich glaube, dass er mich morgen anruft.'],
  ['Heute der Kunde hat angerufen.', 'Heute hat der Kunde angerufen.'],
  ['Um Deutsch zu lernen, ich lese jeden Tag Zeitung.', 'Um Deutsch zu lernen, lese ich jeden Tag Zeitung.'],
  ['Das ist der Mann, der hat mir geholfen.', 'Das ist der Mann, der mir geholfen hat.'],
  ['Ich warte für den Bus.', 'Ich warte auf den Bus.'],
];
export const RIGHT = [
  'Ich habe mich bei SAP beworben, weil die Stelle gut passt.', 'Während der Pause habe ich einen Kaffee getrunken.', 'Da ist er.',
  'Ich warte seit zwei Stunden auf den Bus.', 'Ich weiß nicht, ob er heute kommt.', 'Kannst du mir bitte helfen?', 'Wo hast du dich beworben?',
  'Morgen rufe ich den Kunden an.', 'Wir müssen das Angebot bis Freitag fertigstellen.', 'Er sagt, dass er morgen anrufen wird.',
  'Weil ich krank bin, bleibe ich zu Hause.', 'Ich freue mich auf den Urlaub.', 'Sie interessiert sich für Kunst.', 'Das Essen ist fertig.',
  'Meine Frau arbeitet bei Siemens.', 'Ich gehe nach Hause.', 'Ich fahre mit dem Zug nach Berlin.', 'Nach der Arbeit gehe ich ins Fitnessstudio.',
  'Ich habe keine Zeit, weil ich arbeiten muss.', 'Ich habe vor, morgen früh anzufangen.', 'Er ist größer als ich.', 'Ich glaube, er hat recht.',
  'Ich kümmere mich um die Kinder.', 'Das Buch, das ich gelesen habe, war spannend.', 'Wenn du Zeit hast, können wir uns treffen.',
  'Ich trinke Kaffee und sie trinkt Tee.', 'Er kommt um acht Uhr.', 'Ruf mich bitte an!', 'Ich verstehe nicht, was du meinst.',
  'Am Wochenende besuche ich meine Eltern.', 'Ich habe mich sehr über dein Geschenk gefreut.', 'Dass du kommst, freut mich.',
  'Ich bin müde, aber ich muss noch arbeiten.', 'Er hat sich bei mir für die Hilfe bedankt.', 'Ich habe Angst vor Spinnen.',
  'Ich lerne Deutsch, um in Deutschland zu arbeiten.', 'Er hat angerufen, als ich unterwegs war.', 'Hast du Lust, mit uns zu kommen?',
  'Sie wartet seit einer Stunde auf ihren Freund.', 'Ich versuche, mehr Deutsch zu sprechen.',
];
export const SENTENCES = [...WRONG.flat(), ...RIGHT, 'Ich freue mich über das Wochenende, weil ich fahre nach Berlin mit meine Frau.'];
