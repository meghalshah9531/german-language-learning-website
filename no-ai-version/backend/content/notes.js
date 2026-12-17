// Hand-written notes for common words (NB-2): where and how the word is used, typical mistakes of
// English-speaking learners, and a memory tip. Keyed by headword exactly as the data build writes it.
// These replace the automatic mistakes and tip of finish.js; exercises stay automatic unless given.
// Started with the original page's suggested words (SUGGEST); the "sich bewerben" note is the
// original page's own demo entry.
const u = (context, text) => ({ context, text });
const m = (wrong, right, why) => ({ wrong, right, why });

export const NOTES = {
  'sich bewerben': {
    usage: [
      u('Beruf & Karriere', 'Für Stellen, Praktika und Ausbildungsplätze: „Ich bewerbe mich als Business Analyst.“'),
      u('Aufträge & Ausschreibungen', 'Firmen bewerben sich um Projekte oder öffentliche Aufträge: „Wir bewerben uns um die Ausschreibung.“'),
      u('Studium & Förderung', 'Für Studienplätze, Stipendien oder Förderprogramme.'),
      u('Ohne „sich“ (Marketing)', '„Ein Produkt bewerben“ heißt: Werbung dafür machen.'),
    ],
    collocations: ['sich erfolgreich bewerben', 'sich initiativ bewerben', 'sich online bewerben', 'sich auf eine Ausschreibung bewerben', 'die Bewerbungsunterlagen einreichen'],
    mistakes: [
      m('Ich bewerbe für die Stelle.', 'Ich bewerbe mich um die Stelle.', 'Im Sinn von „to apply“ ist das Verb reflexiv, und „for“ heißt hier „um“ (+ Akk), nicht „für“.'),
      m('Er bewerbt sich bei Siemens.', 'Er bewirbt sich bei Siemens.', 'Starkes Verb mit Vokalwechsel e → i in der 2. und 3. Person Singular.'),
      m('Ich habe mich bei der Firma beworbt.', 'Ich habe mich bei der Firma beworben.', 'Das Partizip II ist unregelmäßig: beworben.'),
    ],
    tip: 'Gleiches Muster wie „sterben“: bewerben – bewirbt – bewarb – hat beworben (e – i – a – o).',
    exercises: [
      { task: 'Schreib den ersten Satz eines formellen Anschreibens.', hint: 'Hiermit … mich um + Akk / auf Ihre Anzeige', sample: 'Hiermit bewerbe ich mich um die ausgeschriebene Stelle als Senior Business Analyst.' },
      { task: 'Erzähl im Perfekt, wo sich ein Freund oder eine Freundin beworben hat.', hint: 'hat sich bei + Dat … beworben', sample: 'Mein Freund hat sich bei einer Bank in Frankfurt beworben.' },
      { task: 'Gib jemandem einen Rat mit Konjunktiv II.', hint: 'An deiner Stelle würde ich …', sample: 'An deiner Stelle würde ich mich auch initiativ bewerben.' },
      { task: 'Verbinde zwei Gedanken mit „obwohl“ (Verb ans Ende!).', hint: '…, obwohl ich mich … beworben habe.', sample: 'Ich wurde zum Gespräch eingeladen, obwohl ich mich sehr spät beworben habe.' },
    ],
  },
  verzichten: {
    usage: [
      u('Alltag', 'Wenn man etwas bewusst nicht nimmt oder nicht tut: „Ich verzichte heute auf Zucker.“'),
      u('Beruf', 'In Verhandlungen und Verträgen: „Wir verzichten auf eine Vertragsstrafe.“'),
      u('Höflichkeit', '„Darauf kann ich verzichten“ heißt oft ironisch: Das brauche ich wirklich nicht.'),
    ],
    mistakes: [
      m('Ich verzichte das Auto.', 'Ich verzichte auf das Auto.', '„verzichten“ hat kein direktes Objekt; es steht immer mit „auf“ + Akkusativ.'),
      m('Ich verzichte auf dem Kaffee.', 'Ich verzichte auf den Kaffee.', 'Nach „verzichten auf“ steht der Akkusativ, nicht der Dativ.'),
    ],
    tip: '„verzichten auf + Akk“ = „to do without“. Merke: Worauf verzichtest du? – Darauf!',
  },
  'die Voraussetzung': {
    usage: [
      u('Stellenanzeigen', '„Voraussetzungen“ sind die Dinge, die man für eine Stelle mitbringen muss: „Voraussetzung ist ein abgeschlossenes Studium.“'),
      u('Verträge & Regeln', '„unter der Voraussetzung, dass …“ = nur wenn eine Bedingung erfüllt ist.'),
      u('Planung', '„die Voraussetzungen schaffen“ = alles vorbereiten, damit etwas möglich wird.'),
    ],
    mistakes: [
      m('die Voraussetzung von einem Job', 'die Voraussetzung für einen Job', 'Man sagt „Voraussetzung für + Akk“.'),
      m('Unter der Voraussetzung, dass du hast Zeit, …', 'Unter der Voraussetzung, dass du Zeit hast, …', 'Nach „dass“ steht das konjugierte Verb am Ende.'),
    ],
    tip: 'Nomen auf -ung sind immer feminin: die Voraussetzung, die Bewerbung, die Erfahrung.',
  },
  berücksichtigen: {
    usage: [
      u('Beruf', 'Bei Entscheidungen und Planung: „Wir müssen die Kosten berücksichtigen.“'),
      u('E-Mail', 'Höflich: „Bitte berücksichtigen Sie, dass das Büro am Freitag geschlossen ist.“'),
      u('Bewerbung', '„Leider konnten wir Ihre Bewerbung nicht berücksichtigen.“ = eine höfliche Absage.'),
    ],
    mistakes: [
      m('Ich habe das geberücksichtigt.', 'Ich habe das berücksichtigt.', 'Verben mit „be-“ bilden das Partizip II ohne „ge-“.'),
      m('Wir müssen an die Kosten berücksichtigen.', 'Wir müssen die Kosten berücksichtigen.', '„berücksichtigen“ hat ein direktes Akkusativobjekt, keine Präposition.'),
    ],
    tip: 'Im Wort steckt „Rücksicht“: Wer etwas berücksichtigt, nimmt Rücksicht darauf.',
  },
  'sich auseinandersetzen': {
    usage: [
      u('Studium & Beruf', 'Sich intensiv mit einem Thema beschäftigen: „Ich habe mich mit dem neuen Gesetz auseinandergesetzt.“'),
      u('Konflikte', 'Mit Personen diskutieren oder streiten: „Er setzt sich mit seinem Chef auseinander.“'),
      u('Texte & Medien', 'Typisch in Aufgaben: „Setzen Sie sich kritisch mit dem Text auseinander.“'),
    ],
    mistakes: [
      m('Ich setze mit dem Problem auseinander.', 'Ich setze mich mit dem Problem auseinander.', 'Das Verb ist reflexiv: Das Reflexivpronomen fehlt.'),
      m('Ich habe mich mit dem Thema auseinandergesetzen.', 'Ich habe mich mit dem Thema auseinandergesetzt.', '„setzen“ ist schwach: Partizip II auf -t.'),
    ],
    tip: '„sich auseinandersetzen mit + Dat“: Trennbar – „auseinander“ steht im Hauptsatz am Ende.',
  },
  nachhaltig: {
    usage: [
      u('Umwelt', 'Gut für Umwelt und Zukunft: „nachhaltige Energie“, „nachhaltig einkaufen“.'),
      u('Wirtschaft', 'Langfristig und stabil: „ein nachhaltiges Wachstum“.'),
      u('Wirkung', 'Lange spürbar: „Das Gespräch hat mich nachhaltig beeindruckt.“'),
    ],
    mistakes: [
      m('ein nachhaltig Produkt', 'ein nachhaltiges Produkt', 'Vor einem Nomen braucht das Adjektiv eine Endung: ein nachhaltiges Produkt (neutral).'),
      m('Das ist mehr nachhaltig.', 'Das ist nachhaltiger.', 'Der Komparativ wird mit -er gebildet, nicht mit „mehr“.'),
    ],
    tip: 'Englisch „sustainable“ = „nachhaltig“; „die Nachhaltigkeit“ = „sustainability“.',
  },
  'die Herausforderung': {
    usage: [
      u('Beruf', 'Eine schwierige, aber interessante Aufgabe: „Das Projekt ist eine echte Herausforderung.“'),
      u('Vorstellungsgespräch', 'Positiv gemeint: „Ich suche eine neue Herausforderung.“'),
      u('Alltag', '„eine Herausforderung annehmen / meistern“ = sie akzeptieren / schaffen.'),
    ],
    mistakes: [
      m('Das ist ein Herausforderung.', 'Das ist eine Herausforderung.', 'Nomen auf -ung sind feminin: eine Herausforderung.'),
      m('Ich mache eine Herausforderung.', 'Ich nehme eine Herausforderung an.', 'Man sagt „eine Herausforderung annehmen / meistern“, nicht „machen“.'),
    ],
    tip: 'Nomen auf -ung sind immer feminin – und der Plural endet auf -en: die Herausforderungen.',
  },
  umgehen: {
    usage: [
      u('Beruf', 'Trennbar: mit Menschen oder Situationen zurechtkommen: „Sie kann gut mit Kunden umgehen.“'),
      u('Alltag', '„mit Geld umgehen“ = Geld vernünftig ausgeben.'),
      u('Untrennbar', '„ein Problem umgehen“ (umgeht, umgangen) = es vermeiden, um etwas herumgehen.'),
    ],
    mistakes: [
      m('Ich umgehe gut mit Stress.', 'Ich gehe gut mit Stress um.', 'In der Bedeutung „to deal with“ ist „umgehen“ trennbar: „um“ steht am Ende.'),
      m('Er hat mit dem Problem gut umgegeht.', 'Er ist mit dem Problem gut umgegangen.', 'Perfekt mit „sein“ und unregelmäßigem Partizip: umgegangen.'),
    ],
    tip: 'Betonung entscheidet: UMgehen (trennbar) = to deal with; umGEHEN (untrennbar) = to avoid.',
  },
  beantragen: {
    usage: [
      u('Behörden', 'Ein Dokument oder eine Leistung offiziell verlangen: „ein Visum / Elterngeld beantragen“.'),
      u('Beruf', '„Urlaub beantragen“ = einen Urlaubsantrag stellen.'),
      u('Bank', '„einen Kredit beantragen“.'),
    ],
    mistakes: [
      m('Ich beantrage für ein Visum.', 'Ich beantrage ein Visum.', '„beantragen“ hat ein direktes Akkusativobjekt – anders als englisch „apply for“.'),
      m('Ich habe Urlaub gebeantragt.', 'Ich habe Urlaub beantragt.', 'Verben mit „be-“ bilden das Partizip II ohne „ge-“.'),
    ],
    tip: 'Verwechsle nicht: sich um eine Stelle bewerben – aber einen Pass beantragen.',
  },
  'sich durchsetzen': {
    usage: [
      u('Beruf', 'Seine Meinung oder seinen Plan gegen Widerstand erreichen: „Sie hat sich im Meeting durchgesetzt.“'),
      u('Markt & Technik', 'Erfolgreich werden: „Das Produkt hat sich am Markt durchgesetzt.“'),
      u('Familie', '„sich gegen jdn. durchsetzen“ = gegen jdn. gewinnen.'),
    ],
    mistakes: [
      m('Ich habe mich durchgesetzen.', 'Ich habe mich durchgesetzt.', '„setzen“ ist schwach: Partizip II auf -t.'),
      m('Er durchsetzt sich immer.', 'Er setzt sich immer durch.', 'Trennbares Verb: „durch“ steht im Hauptsatz am Ende.'),
    ],
    tip: '„sich durchsetzen gegen + Akk“: Wer sich durchsetzt, kommt durch den Widerstand hindurch.',
  },
  'die Rücksicht': {
    usage: [
      u('Alltag', '„Rücksicht auf jdn. nehmen“ = an andere denken: „Nimm bitte Rücksicht auf die Nachbarn.“'),
      u('Formell', '„mit Rücksicht auf …“ = weil man an … denkt.'),
      u('Charakter', 'Adjektiv: „rücksichtsvoll“ (positiv), „rücksichtslos“ (negativ).'),
    ],
    mistakes: [
      m('Ich mache Rücksicht auf dich.', 'Ich nehme Rücksicht auf dich.', 'Die feste Verbindung ist „Rücksicht nehmen auf + Akk“.'),
      m('Rücksicht auf den Kindern nehmen', 'Rücksicht auf die Kinder nehmen', 'Nach „auf“ steht hier der Akkusativ.'),
    ],
    tip: '„Rücksicht nehmen auf + Akk“ – lerne das Nomen zusammen mit Verb und Präposition.',
  },
  zuverlässig: {
    usage: [
      u('Beruf', 'Eine wichtige Eigenschaft im Lebenslauf: „Ich arbeite zuverlässig und selbstständig.“'),
      u('Technik', '„ein zuverlässiges System / Auto“ = es funktioniert immer.'),
      u('Informationen', '„aus zuverlässiger Quelle“ = die Information stimmt sehr wahrscheinlich.'),
    ],
    mistakes: [
      m('Er ist ein zuverlässig Kollege.', 'Er ist ein zuverlässiger Kollege.', 'Nach „ein“ zeigt das Adjektiv das Genus: maskulin -er.'),
      m('Sie ist mehr zuverlässig als er.', 'Sie ist zuverlässiger als er.', 'Komparativ mit -er, nicht mit „mehr“.'),
    ],
    tip: 'Im Wort steckt „sich verlassen“: Auf eine zuverlässige Person kann man sich verlassen.',
  },
  'sich verlassen': {
    usage: [
      u('Beruf', '„sich auf jdn. verlassen“ = jdm. vertrauen: „Auf mein Team kann ich mich verlassen.“'),
      u('Alltag', '„Verlass dich drauf!“ = Ganz sicher!'),
      u('Ohne „sich“', '„jdn./etw. verlassen“ = weggehen: „Er verlässt das Büro um 18 Uhr.“'),
    ],
    mistakes: [
      m('Ich verlasse mich an dich.', 'Ich verlasse mich auf dich.', 'Man sagt „sich verlassen auf + Akk“.'),
      m('Du verlasst dich auf ihn.', 'Du verlässt dich auf ihn.', 'Starkes Verb: a → ä in der 2. und 3. Person Singular.'),
    ],
    tip: 'Mit „sich“ = to rely on; ohne „sich“ = to leave. Ein kleines Wort ändert alles!',
  },
  vorschlagen: {
    usage: [
      u('Meeting', 'Eine Idee anbieten: „Ich schlage vor, dass wir die Präsentation verschieben.“'),
      u('Alltag', '„jdm. etw. vorschlagen“: „Sie hat mir ein Restaurant vorgeschlagen.“'),
      u('E-Mail', 'Höflich: „Darf ich einen Termin am Dienstag vorschlagen?“'),
    ],
    mistakes: [
      m('Ich vorschlage eine Pause.', 'Ich schlage eine Pause vor.', 'Trennbares Verb: „vor“ steht im Hauptsatz am Ende.'),
      m('Er schlagt vor, …', 'Er schlägt vor, …', 'Starkes Verb: a → ä in der 2. und 3. Person Singular.'),
    ],
    tip: 'Das Nomen dazu: der Vorschlag. „einen Vorschlag machen“ = „vorschlagen“.',
  },
  'die Vereinbarung': {
    usage: [
      u('Beruf', 'Eine Abmachung: „Wir haben eine Vereinbarung über die Lieferung getroffen.“'),
      u('Termine', '„nach Vereinbarung“ = zu einem Termin, den man vorher abspricht.'),
      u('Verträge', '„Zielvereinbarung“, „Betriebsvereinbarung“ sind typische Wörter im Büro.'),
    ],
    mistakes: [
      m('Wir haben eine Vereinbarung gemacht.', 'Wir haben eine Vereinbarung getroffen.', 'Feste Verbindung: „eine Vereinbarung treffen“.'),
      m('der Vereinbarung', 'die Vereinbarung', 'Nomen auf -ung sind feminin.'),
    ],
    tip: 'Verb dazu: vereinbaren (einen Termin vereinbaren) – Nomen auf -ung sind immer „die“.',
  },
  ausreichend: {
    usage: [
      u('Alltag', '= genug: „Wir haben ausreichend Zeit.“'),
      u('Schule', 'Als Note: „ausreichend“ ist eine 4 – gerade noch bestanden.'),
      u('Beruf', '„ausreichende Deutschkenntnisse“ – häufig in Stellenanzeigen.'),
    ],
    mistakes: [
      m('Wir haben genug ausreichend Geld.', 'Wir haben ausreichend Geld.', '„ausreichend“ bedeutet schon „genug“ – nicht doppelt sagen.'),
      m('ein ausreichend Budget', 'ein ausreichendes Budget', 'Vor einem Nomen braucht das Adjektiv eine Endung.'),
    ],
    tip: 'Partizip I von „ausreichen“ (= genug sein): Das Geld reicht aus → ausreichendes Geld.',
  },
  'sich gewöhnen': {
    usage: [
      u('Umzug & Alltag', '„sich an etw. gewöhnen“: „Ich habe mich an das Wetter in Hamburg gewöhnt.“'),
      u('Beruf', '„sich an die neue Software gewöhnen“.'),
      u('Zustand', '„an etw. gewöhnt sein“ = es ist schon normal: „Ich bin an Stress gewöhnt.“'),
    ],
    mistakes: [
      m('Ich gewöhne mich zu dem Essen.', 'Ich gewöhne mich an das Essen.', 'Man sagt „sich gewöhnen an + Akk“.'),
      m('Ich bin gewöhnt zu früh aufstehen.', 'Ich bin daran gewöhnt, früh aufzustehen.', 'Mit Infinitiv: „daran gewöhnt sein, … zu + Infinitiv“.'),
    ],
    tip: 'Englisch „get used to“ = „sich gewöhnen an + Akk“ – „to“ ist hier „an“.',
  },
  abhängen: {
    usage: [
      u('Entscheidungen', '„Das hängt davon ab, ob …“ = it depends on whether …'),
      u('Beruf', '„Der Erfolg hängt vom Team ab.“'),
      u('Umgangssprache', '„abhängen“ heißt auch: Zeit ohne Plan verbringen („Wir hängen im Park ab.“).'),
    ],
    mistakes: [
      m('Das abhängt vom Wetter.', 'Das hängt vom Wetter ab.', 'Trennbares Verb: „ab“ steht im Hauptsatz am Ende.'),
      m('Es hängt auf dem Preis ab.', 'Es hängt vom Preis ab.', 'Man sagt „abhängen von + Dat“ – englisch „on“ ist hier „von“.'),
    ],
    tip: '„Es kommt darauf an“ und „Das hängt davon ab“ bedeuten beide: It depends.',
  },
  trotzdem: {
    usage: [
      u('Alltag', '= nevertheless: „Es regnet. Trotzdem gehen wir spazieren.“'),
      u('Beruf', 'Einen Gegensatz zeigen: „Das Budget ist knapp. Trotzdem schaffen wir das.“'),
      u('Gespräch', 'Allein als Antwort: „Ich habe keine Zeit.“ – „Komm trotzdem!“'),
    ],
    mistakes: [
      m('Es regnet, trotzdem wir gehen spazieren.', 'Es regnet, trotzdem gehen wir spazieren.', '„trotzdem“ ist ein Adverb auf Position 1: Danach kommt sofort das Verb.'),
      m('Trotzdem es regnet, gehen wir.', 'Obwohl es regnet, gehen wir.', 'Für einen Nebensatz braucht man „obwohl“, nicht „trotzdem“.'),
    ],
    tip: '„obwohl“ + Nebensatz (Verb am Ende), „trotzdem“ + Hauptsatz (Verb auf Position 2).',
  },
  'der Zusammenhang': {
    usage: [
      u('Beruf & Studium', 'Eine Verbindung zwischen Dingen: „Gibt es einen Zusammenhang zwischen den Zahlen?“'),
      u('Texte', '„im Zusammenhang mit …“ = in connection with …'),
      u('Verstehen', '„aus dem Zusammenhang gerissen“ = ohne den Kontext zitiert.'),
    ],
    mistakes: [
      m('die Zusammenhang', 'der Zusammenhang', 'Das Nomen ist maskulin: der Zusammenhang, die Zusammenhänge.'),
      m('ein Zusammenhang von A und B', 'ein Zusammenhang zwischen A und B', 'Man sagt „ein Zusammenhang zwischen + Dat“.'),
    ],
    tip: 'Plural mit Umlaut: der Zusammenhang → die Zusammenhänge.',
  },
  überzeugen: {
    usage: [
      u('Beruf', 'Jemanden mit Argumenten gewinnen: „Wir müssen den Kunden von unserem Konzept überzeugen.“'),
      u('Bewertung', '„Das Ergebnis überzeugt.“ = Es ist wirklich gut.'),
      u('Meinung', '„Ich bin davon überzeugt, dass …“ = I am convinced that …'),
    ],
    mistakes: [
      m('Ich habe ihn geüberzeugt.', 'Ich habe ihn überzeugt.', '„überzeugen“ ist untrennbar: Partizip II ohne „ge-“.'),
      m('Ich bin überzeugt über die Idee.', 'Ich bin von der Idee überzeugt.', 'Man sagt „von etw. (Dat) überzeugt sein“.'),
    ],
    tip: '„jdn. von etw. überzeugen“ – Akkusativ für die Person, „von“ + Dativ für die Sache.',
  },
  'die Ahnung': {
    usage: [
      u('Alltag', '„Keine Ahnung!“ = I have no idea – sehr häufig und locker.'),
      u('Wissen', '„von etw. Ahnung haben“ = sich mit etw. auskennen: „Er hat viel Ahnung von Autos.“'),
      u('Gefühl', '„eine Ahnung haben“ = etw. vermuten.'),
    ],
    mistakes: [
      m('Ich habe keine Ahnung über Physik.', 'Ich habe keine Ahnung von Physik.', 'Man sagt „Ahnung von + Dat“.'),
      m('Ich habe nicht Ahnung.', 'Ich habe keine Ahnung.', 'Nomen verneint man mit „kein“.'),
    ],
    tip: '„Keine Ahnung“ ist locker; im Beruf klingt „Das weiß ich leider nicht“ höflicher.',
  },
  erledigen: {
    usage: [
      u('Beruf', 'Aufgaben fertig machen: „Ich erledige das bis morgen.“'),
      u('Alltag', '„Einkäufe erledigen“, „Papierkram erledigen“.'),
      u('Umgangssprache', '„Ich bin total erledigt.“ = sehr müde.'),
    ],
    mistakes: [
      m('Ich habe die Aufgabe geerledigt.', 'Ich habe die Aufgabe erledigt.', 'Verben mit „er-“ bilden das Partizip II ohne „ge-“.'),
      m('Ich mache das erledigt.', 'Ich erledige das.', '„erledigen“ ist schon das Verb – man braucht kein „machen“.'),
    ],
    tip: '„Erledigt!“ allein heißt: Done! – praktisch für To-do-Listen.',
  },
  'sich beschweren': {
    usage: [
      u('Kundenservice', '„sich bei jdm. über etw. beschweren“: „Ich möchte mich über die Lieferung beschweren.“'),
      u('Alltag', 'Über Lärm, Wetter oder Kollegen klagen.'),
      u('Formell', 'Das Nomen: „die Beschwerde“ – „eine Beschwerde einreichen“.'),
    ],
    mistakes: [
      m('Der Kunde hat sich für die Lieferung beschwert.', 'Der Kunde hat sich über die Lieferung beschwert.', 'Man sagt „sich beschweren über + Akk“ (worüber?) und „bei + Dat“ (bei wem?).'),
      m('Ich beschwere über den Lärm.', 'Ich beschwere mich über den Lärm.', 'In dieser Bedeutung ist das Verb reflexiv.'),
    ],
    tip: 'Bei wem? → bei + Dat. Worüber? → über + Akk: „sich beim Chef über den Lärm beschweren“.',
  },
  'die Frist': {
    usage: [
      u('Beruf', '= deadline: „Die Frist für das Angebot endet am Freitag.“'),
      u('Behörden', '„eine Frist einhalten / verpassen / verlängern“.'),
      u('Verträge', '„die Kündigungsfrist“ = Zeit zwischen Kündigung und Ende des Vertrags.'),
    ],
    mistakes: [
      m('Ich habe die Frist gemissed.', 'Ich habe die Frist verpasst.', 'Auf Deutsch: eine Frist verpassen (nicht einhalten).'),
      m('Die Frist ist an Freitag.', 'Die Frist endet am Freitag.', 'Bei Wochentagen sagt man „am“ (an + dem).'),
    ],
    tip: 'Im Büro hört man auch „die Deadline“ – „die Frist“ ist das deutsche und formellere Wort.',
  },
  auffallen: {
    usage: [
      u('Alltag', '„Mir ist aufgefallen, dass …“ = I noticed that …'),
      u('Beruf', '„positiv/negativ auffallen“ = einen guten/schlechten Eindruck machen.'),
      u('Aussehen', '„Sie fällt mit ihrer roten Jacke auf.“ = man sieht sie sofort.'),
    ],
    mistakes: [
      m('Ich habe aufgefallen, dass …', 'Mir ist aufgefallen, dass …', 'Die Person steht im Dativ (mir), und das Perfekt bildet man mit „sein“.'),
      m('Ich falle den Fehler auf.', 'Mir fällt der Fehler auf.', 'Die Sache ist das Subjekt, die Person steht im Dativ.'),
    ],
    tip: 'Wie „gefallen“: Die Sache ist Subjekt, die Person Dativ – „Mir fällt etwas auf.“',
  },
  vermeiden: {
    usage: [
      u('Beruf', 'Fehler, Risiken, Kosten vermeiden: „Wir wollen unnötige Kosten vermeiden.“'),
      u('Alltag', '„Ich vermeide Zucker.“'),
      u('Mit Infinitiv', '„Vermeiden Sie es, … zu …“: „Vermeiden Sie es, zu spät zu kommen.“'),
    ],
    mistakes: [
      m('Ich habe den Fehler gevermeidet.', 'Ich habe den Fehler vermieden.', 'Starkes Verb: vermeiden – vermied – vermieden, ohne „ge-“.'),
      m('Ich vermeide zu essen Fleisch.', 'Ich vermeide es, Fleisch zu essen.', 'Mit Infinitiv: „es vermeiden, … zu + Infinitiv“ (Infinitiv am Ende).'),
    ],
    tip: 'Gleiches Muster wie „schreiben“: vermeiden – vermied – vermieden (ei – ie – ie).',
  },
  'sich freuen': {
    usage: [
      u('Zukunft', '„sich auf etw. freuen“ = to look forward to: „Ich freue mich auf den Urlaub.“'),
      u('Gegenwart & Vergangenheit', '„sich über etw. freuen“ = to be happy about: „Ich freue mich über dein Geschenk.“'),
      u('E-Mail', 'Schlussformel: „Ich freue mich auf Ihre Antwort.“'),
    ],
    mistakes: [
      m('Ich freue mich für das Wochenende.', 'Ich freue mich auf das Wochenende.', 'Für etwas in der Zukunft: „sich freuen auf + Akk“.'),
      m('Ich freue auf deinen Besuch.', 'Ich freue mich auf deinen Besuch.', 'Das Verb ist reflexiv.'),
    ],
    tip: 'auf = Zukunft (Vorfreude), über = schon passiert. „für jdn.“ = happy for somebody.',
  },
};
