// Idioms for the "5 neue Ausdrücke" button of the no-AI version, written once and reviewed by hand.
// The 70 daily idioms of the original page stay in shared/backend/src/page-data.js (IDIOMS_RAW).
// Themes and kinds are exactly the options of the original generator.
// Row: [de, literal, meaning, en, register (n neutral, u umgangssprachlich, f formell, g gehoben), example, exampleEn]
import { idiomId } from '../../../shared/backend/src/normalize.js';

export const THEMES = ['Arbeit und Meetings', 'Kundengespräche und Verhandlungen', 'Alltag und Freizeit', 'Gefühle und Stimmung', 'Streit und Diskussion', 'Geld und Wohnen', 'Zeit und Stress', 'Erfolg und Misserfolg', 'Essen und Trinken', 'Freundschaft und Familie'];
export const KINDS = { R: 'Redewendungen', S: 'Sprichwörter', U: 'umgangssprachliche Ausdrücke', F: 'Floskeln und Formulierungen für Meetings und E-Mails' };
const REG = { n: 'neutral', u: 'umgangssprachlich', f: 'formell', g: 'gehoben' };

const DATA = {
  'Arbeit und Meetings': {
    R: [
      ["etw. auf den Punkt bringen", "to bring sth to the point", "das Wichtigste kurz und klar sagen", "to get to the point", "n", "Kannst du das bitte kurz auf den Punkt bringen?", "Can you get to the point briefly, please?"],
      ["alle Hände voll zu tun haben", "to have all hands full to do", "sehr viel Arbeit haben", "to have one’s hands full", "n", "Diese Woche habe ich alle Hände voll zu tun.", "I’ve got my hands full this week."],
      ["etw. ins Rollen bringen", "to bring sth into rolling", "etwas in Gang setzen, beginnen", "to get the ball rolling", "n", "Mit dem Kick-off-Meeting haben wir das Projekt ins Rollen gebracht.", "We got the project rolling with the kick-off meeting."],
      ["jdn. mit ins Boot holen", "to fetch sb into the boat", "jdn. beteiligen, ins Team holen", "to get sb on board", "n", "Wir sollten die IT-Abteilung früh mit ins Boot holen.", "We should get the IT department on board early."],
      ["die Fäden in der Hand halten", "to hold the threads in one’s hand", "etwas steuern und kontrollieren", "to be in control, pull the strings", "n", "Im Projekt hält die Projektleiterin alle Fäden in der Hand.", "The project manager is in control of everything in the project."],
      ["Überstunden schieben", "to push overtime", "Überstunden machen", "to work overtime", "u", "Vor dem Release mussten wir alle Überstunden schieben.", "We all had to work overtime before the release."],
      ["etw. auf die Beine stellen", "to put sth on its legs", "etwas organisieren und schaffen", "to set sth up, pull sth off", "n", "In zwei Wochen haben wir eine ganze Konferenz auf die Beine gestellt.", "We put together a whole conference in two weeks."],
      ["jdm. den Rücken freihalten", "to keep sb’s back free", "jdn. entlasten, damit er sich konzentrieren kann", "to cover for sb, take the load off sb", "n", "Während du präsentierst, halte ich dir den Rücken frei.", "While you present, I’ll cover for you."],
    ],
    S: [
      ["Zeit ist Geld.", "Time is money.", "Zeit ist wertvoll, man soll sie nicht verschwenden.", "Time is money.", "n", "Lass uns anfangen – Zeit ist Geld.", "Let’s start – time is money."],
      ["Erst die Arbeit, dann das Vergnügen.", "First the work, then the pleasure.", "Zuerst erledigt man die Pflichten.", "Business before pleasure.", "n", "Erst die Arbeit, dann das Vergnügen: Nach dem Bericht gehen wir essen.", "Business before pleasure: after the report we’ll go out for dinner."],
      ["Was du heute kannst besorgen, das verschiebe nicht auf morgen.", "What you can get done today, don’t postpone to tomorrow.", "Man soll Aufgaben nicht aufschieben.", "Never put off till tomorrow what you can do today.", "n", "Ich schicke die Mail sofort – was du heute kannst besorgen, das verschiebe nicht auf morgen.", "I’ll send the e-mail right away – never put off till tomorrow what you can do today."],
      ["Ohne Fleiß kein Preis.", "Without diligence no prize.", "Erfolg braucht Arbeit.", "No pain, no gain.", "n", "Die Zertifizierung war hart, aber ohne Fleiß kein Preis.", "The certification was tough, but no pain, no gain."],
    ],
    U: [
      ["malochen", "to toil", "schwer arbeiten", "to slog, graft", "u", "Er hat die ganze Woche auf der Baustelle malocht.", "He slogged away on the building site all week."],
      ["Das kriegen wir hin.", "We’ll get that there.", "Das schaffen wir.", "We’ll manage that.", "u", "Keine Sorge, das kriegen wir bis Freitag hin.", "Don’t worry, we’ll manage that by Friday."],
      ["blaumachen", "to make blue", "ohne Grund nicht zur Arbeit gehen", "to skive off, pull a sickie", "u", "Er war nicht krank, er hat blaugemacht.", "He wasn’t ill, he skived off."],
      ["Wind von etw. bekommen", "to get wind of sth", "etwas Geheimes erfahren", "to get wind of sth", "u", "Die Chefin hat Wind von unseren Plänen bekommen.", "The boss got wind of our plans."],
      ["eine ruhige Kugel schieben", "to push a quiet ball", "sich bei der Arbeit nicht anstrengen", "to take it easy, have a cushy job", "u", "Im Sommer schiebt das Team eine ruhige Kugel.", "In summer the team takes it easy."],
      ["auf dem Schlauch stehen", "to stand on the hose", "etwas gerade nicht verstehen", "to be slow on the uptake", "u", "Sorry, ich stehe gerade auf dem Schlauch – was meinst du?", "Sorry, I’m being slow – what do you mean?"],
    ],
    F: [
      ["Ich melde mich bei Ihnen.", "I report myself to you.", "Ich kontaktiere Sie später wieder.", "I’ll get back to you.", "f", "Ich prüfe das und melde mich morgen bei Ihnen.", "I’ll check and get back to you tomorrow."],
      ["Lassen Sie uns kurz zusammenfassen.", "Let us briefly summarise.", "Zusammenfassung am Ende eines Meetings", "Let’s briefly recap.", "n", "Lassen Sie uns kurz zusammenfassen, wer was bis wann erledigt.", "Let’s briefly recap who does what by when."],
      ["Das nehme ich mit.", "I’ll take that along.", "Ich notiere es und kümmere mich darum.", "I’ll take that on board.", "n", "Guter Punkt, das nehme ich mit.", "Good point, I’ll take that on board."],
      ["Gibt es dazu noch Fragen?", "Are there still questions about it?", "Frage am Ende eines Punktes", "Any questions on that?", "n", "Gibt es dazu noch Fragen? Sonst gehen wir weiter zum nächsten Punkt.", "Any questions on that? Otherwise let’s move on to the next item."],
      ["Ich hake da noch mal nach.", "I’ll hook after it again.", "Ich frage noch einmal nach.", "I’ll follow up on that.", "n", "Die Antwort fehlt noch – ich hake da noch mal nach.", "The answer is still missing – I’ll follow up on that."],
      ["Vielen Dank vorab für Ihre Unterstützung.", "Many thanks in advance for your support.", "höflicher Dank am Ende einer Mail", "Thank you in advance for your help.", "f", "Vielen Dank vorab für Ihre Unterstützung und viele Grüße", "Thank you in advance for your help, and best regards"],
    ],
  },
  'Kundengespräche und Verhandlungen': {
    R: [
      ["jdm. entgegenkommen", "to come towards sb", "jdm. einen Kompromiss anbieten", "to meet sb halfway", "n", "Beim Preis können wir Ihnen etwas entgegenkommen.", "We can meet you halfway on the price."],
      ["die Karten auf den Tisch legen", "to put the cards on the table", "offen sagen, was man will", "to put one’s cards on the table", "n", "Lassen Sie uns die Karten auf den Tisch legen: Was ist Ihr Budget?", "Let’s put our cards on the table: what’s your budget?"],
      ["jdm. die Pistole auf die Brust setzen", "to put the pistol to sb’s chest", "jdn. unter starken Druck setzen", "to hold a gun to sb’s head", "n", "Der Kunde hat uns die Pistole auf die Brust gesetzt: bis Montag oder kein Auftrag.", "The client held a gun to our heads: by Monday or no contract."],
      ["einen Rückzieher machen", "to make a pull-back", "eine Zusage zurücknehmen", "to back out", "n", "Kurz vor der Unterschrift hat der Kunde einen Rückzieher gemacht.", "Just before signing, the client backed out."],
      ["mit offenen Karten spielen", "to play with open cards", "ehrlich und transparent sein", "to be upfront", "n", "Wir spielen mit offenen Karten: Der Termin ist knapp.", "We’re being upfront: the deadline is tight."],
      ["jdn. über den Tisch ziehen", "to pull sb over the table", "jdn. bei einem Geschäft betrügen", "to rip sb off", "u", "Pass auf, dass sie dich bei dem Vertrag nicht über den Tisch ziehen.", "Be careful they don’t rip you off with the contract."],
      ["auf einen grünen Zweig kommen", "to come onto a green branch", "Erfolg haben, eine Einigung finden", "to get somewhere", "n", "Nach drei Runden sind wir endlich auf einen grünen Zweig gekommen.", "After three rounds we finally got somewhere."],
      ["den Zuschlag bekommen", "to get the knock-down", "einen Auftrag (in einer Ausschreibung) gewinnen", "to win the contract", "n", "Wir haben den Zuschlag für das Projekt bekommen!", "We won the contract for the project!"],
    ],
    S: [
      ["Der Kunde ist König.", "The customer is king.", "Man soll Kunden sehr gut behandeln.", "The customer is always right.", "n", "Der Kunde ist König – also liefern wir auch am Samstag.", "The customer is always right – so we’ll deliver on Saturday too."],
      ["Wer nicht wagt, der nicht gewinnt.", "Who doesn’t dare doesn’t win.", "Ohne Risiko gibt es keinen Erfolg.", "Nothing ventured, nothing gained.", "n", "Wir machen ein mutiges Angebot – wer nicht wagt, der nicht gewinnt.", "We’ll make a bold offer – nothing ventured, nothing gained."],
      ["Vertrauen ist gut, Kontrolle ist besser.", "Trust is good, control is better.", "Man soll Dinge lieber überprüfen.", "Trust, but verify.", "n", "Ich lese den Vertrag noch einmal – Vertrauen ist gut, Kontrolle ist besser.", "I’ll read the contract again – trust, but verify."],
      ["Kleinvieh macht auch Mist.", "Small livestock also makes dung.", "Auch kleine Beträge summieren sich.", "Every little helps.", "u", "Zwei Prozent Rabatt? Kleinvieh macht auch Mist.", "Two percent discount? Every little helps."],
    ],
    U: [
      ["ein Schnäppchen", "a snapped-up bargain", "etwas sehr Günstiges", "a bargain", "u", "Für den Preis ist der Laptop ein echtes Schnäppchen.", "At that price the laptop is a real bargain."],
      ["jdm. etw. andrehen", "to turn sth onto sb", "jdm. etwas Unnötiges verkaufen", "to palm sth off on sb", "u", "Der Verkäufer wollte mir eine teure Garantie andrehen.", "The salesman wanted to palm off an expensive warranty on me."],
      ["Abgemacht!", "Agreed-made!", "Einverstanden, so machen wir es.", "Deal!", "u", "Zehn Prozent Rabatt bei Lieferung im Mai? – Abgemacht!", "Ten percent off for delivery in May? – Deal!"],
      ["nicht von Pappe sein", "not to be made of cardboard", "beeindruckend, stark sein", "to be no joke", "u", "Das Angebot der Konkurrenz ist nicht von Pappe.", "The competitor’s offer is no joke."],
      ["ein Fass ohne Boden", "a barrel without a bottom", "etwas, das immer mehr Geld kostet", "a bottomless pit", "n", "Das alte System ist ein Fass ohne Boden.", "The old system is a bottomless pit."],
      ["etw. für ein Butterbrot bekommen", "to get sth for a slice of bread and butter", "etwas sehr billig bekommen", "to get sth for a song", "u", "Das Auto haben wir für ein Butterbrot bekommen.", "We got the car for a song."],
    ],
    F: [
      ["Ich komme gern auf Ihr Angebot zurück.", "I gladly come back to your offer.", "Ich nehme Ihr Angebot später gern an.", "I’ll gladly take you up on your offer.", "f", "Vielen Dank, ich komme gern auf Ihr Angebot zurück.", "Thank you, I’ll gladly take you up on your offer."],
      ["Was halten Sie von folgendem Vorschlag?", "What do you hold of the following suggestion?", "einen Vorschlag einleiten", "How about the following suggestion?", "f", "Was halten Sie von folgendem Vorschlag: Wir teilen die Kosten.", "How about this suggestion: we split the costs."],
      ["Da müsste ich Rücksprache halten.", "There I would have to hold back-talk.", "Ich muss erst mit Kollegen oder der Chefin sprechen.", "I’d need to check with my colleagues or manager.", "f", "Den Rabatt kann ich nicht allein zusagen, da müsste ich Rücksprache halten.", "I can’t approve the discount alone, I’d need to check with my manager."],
      ["Bezug nehmend auf unser Telefonat …", "Taking reference to our phone call …", "Einleitung einer Mail nach einem Anruf", "Further to our phone call …", "f", "Bezug nehmend auf unser Telefonat sende ich Ihnen das Angebot.", "Further to our phone call, I’m sending you the offer."],
      ["Können wir uns in der Mitte treffen?", "Can we meet in the middle?", "einen Kompromiss vorschlagen", "Can we meet halfway?", "n", "Sie bieten 8.000, wir wollen 10.000 – können wir uns in der Mitte treffen?", "You offer 8,000, we want 10,000 – can we meet halfway?"],
      ["Für Rückfragen stehe ich Ihnen gern zur Verfügung.", "For back-questions I stand gladly at your disposal.", "Schlussformel in E-Mails", "Please don’t hesitate to contact me with any questions.", "f", "Anbei das Angebot. Für Rückfragen stehe ich Ihnen gern zur Verfügung.", "Please find the offer attached. Don’t hesitate to contact me with any questions."],
    ],
  },
  'Alltag und Freizeit': {
    R: [
      ["die Seele baumeln lassen", "to let the soul dangle", "sich entspannen", "to chill out, unwind", "n", "Am Wochenende lasse ich am See die Seele baumeln.", "At the weekend I unwind by the lake."],
      ["Hummeln im Hintern haben", "to have bumblebees in one’s bottom", "unruhig sein, nicht still sitzen können", "to have ants in one’s pants", "u", "Die Kinder haben heute Hummeln im Hintern.", "The kids have ants in their pants today."],
      ["mit dem falschen Fuß aufstehen", "to get up with the wrong foot", "schlecht gelaunt sein", "to get out of bed on the wrong side", "n", "Was ist los? Bist du mit dem falschen Fuß aufgestanden?", "What’s wrong? Did you get out of bed on the wrong side?"],
      ["jdm. einen Strich durch die Rechnung machen", "to draw a line through sb’s bill", "jds. Pläne zerstören", "to thwart sb’s plans", "n", "Das Wetter hat uns einen Strich durch die Rechnung gemacht.", "The weather thwarted our plans."],
      ["die Zeit totschlagen", "to beat the time to death", "Zeit ohne sinnvolle Beschäftigung verbringen", "to kill time", "n", "Am Flughafen haben wir mit Kartenspielen die Zeit totgeschlagen.", "At the airport we killed time playing cards."],
      ["eine Extrawurst bekommen", "to get an extra sausage", "eine Sonderbehandlung bekommen", "to get special treatment", "u", "Warum bekommt er immer eine Extrawurst?", "Why does he always get special treatment?"],
      ["ins Wasser fallen", "to fall into the water", "nicht stattfinden", "to be cancelled, fall through", "n", "Das Grillfest ist wegen des Regens ins Wasser gefallen.", "The barbecue was cancelled because of the rain."],
      ["auf Achse sein", "to be on the axle", "viel unterwegs sein", "to be on the go", "u", "Ich bin die ganze Woche auf Achse.", "I’m on the go all week."],
    ],
    S: [
      ["Kommt Zeit, kommt Rat.", "Comes time, comes advice.", "Mit der Zeit findet man eine Lösung.", "Things will work out in time.", "n", "Ich weiß noch nicht, wo wir Urlaub machen – kommt Zeit, kommt Rat.", "I don’t know yet where we’ll go on holiday – things will work out."],
      ["Der frühe Vogel fängt den Wurm.", "The early bird catches the worm.", "Wer früh anfängt, hat Vorteile.", "The early bird catches the worm.", "n", "Ich bin um sechs beim Bäcker – der frühe Vogel fängt den Wurm.", "I’m at the bakery at six – the early bird catches the worm."],
      ["Ordnung ist das halbe Leben.", "Order is half of life.", "Ordnung macht das Leben leichter.", "A tidy house, a tidy mind.", "n", "Räum dein Zimmer auf – Ordnung ist das halbe Leben!", "Tidy your room – a tidy house, a tidy mind!"],
      ["Andere Länder, andere Sitten.", "Other countries, other customs.", "Jedes Land hat eigene Gewohnheiten.", "When in Rome, do as the Romans do.", "n", "In Japan zieht man die Schuhe aus – andere Länder, andere Sitten.", "In Japan you take your shoes off – other countries, other customs."],
    ],
    U: [
      ["chillen", "to chill", "sich entspannen, nichts tun", "to chill", "u", "Heute Abend chillen wir einfach zu Hause.", "Tonight we’re just chilling at home."],
      ["Bock auf etw. haben", "to have a billy goat for sth", "Lust auf etwas haben", "to fancy sth, be up for sth", "u", "Hast du Bock auf Kino heute Abend?", "Do you fancy the cinema tonight?"],
      ["Das ist der Hammer!", "That is the hammer!", "Das ist toll oder unglaublich.", "That’s amazing! / That’s outrageous!", "u", "Das Konzert gestern war der Hammer!", "The concert yesterday was amazing!"],
      ["pennen", "to kip", "schlafen", "to crash, kip", "u", "Ich bin müde, ich geh jetzt pennen.", "I’m tired, I’m going to crash now."],
      ["Krimskrams", "knick-knacks", "viele kleine, unwichtige Dinge", "odds and ends, junk", "u", "In der Schublade liegt nur Krimskrams.", "There’s only junk in the drawer."],
      ["Na und?", "Well and?", "Das ist mir egal. Was ist daran schlimm?", "So what?", "u", "Ich trage Socken in Sandalen. Na und?", "I wear socks with sandals. So what?"],
    ],
    F: [
      ["Mach’s gut!", "Make it good!", "Abschiedsgruß unter Freunden", "Take care!", "u", "Tschüss, mach’s gut – bis nächste Woche!", "Bye, take care – see you next week!"],
      ["Schönen Feierabend!", "Nice end-of-work evening!", "Gruß nach der Arbeit", "Have a nice evening!", "n", "Ich gehe jetzt. Schönen Feierabend!", "I’m off now. Have a nice evening!"],
      ["Wie geht’s, wie steht’s?", "How goes it, how stands it?", "lockere Begrüßung", "How’s it going?", "u", "Hallo Tom, wie geht’s, wie steht’s?", "Hi Tom, how’s it going?"],
      ["Schönes Wochenende!", "Nice weekend!", "Gruß am Freitag", "Have a nice weekend!", "n", "Danke für heute und schönes Wochenende!", "Thanks for today and have a nice weekend!"],
      ["Gute Besserung!", "Good improvement!", "Wunsch an kranke Menschen", "Get well soon!", "n", "Du bist krank? Gute Besserung!", "You’re ill? Get well soon!"],
    ],
  },
  'Gefühle und Stimmung': {
    R: [
      ["auf Wolke sieben schweben", "to float on cloud seven", "sehr verliebt und glücklich sein", "to be on cloud nine", "n", "Seit sie verliebt ist, schwebt sie auf Wolke sieben.", "Since she fell in love she’s been on cloud nine."],
      ["die Nerven verlieren", "to lose the nerves", "die Kontrolle über sich verlieren", "to lose one’s cool", "n", "Bleib ruhig und verlier jetzt nicht die Nerven.", "Stay calm and don’t lose your cool now."],
      ["aus allen Wolken fallen", "to fall out of all clouds", "sehr überrascht sein", "to be flabbergasted", "n", "Als ich die Rechnung sah, bin ich aus allen Wolken gefallen.", "When I saw the bill, I was flabbergasted."],
      ["jdm. fällt ein Stein vom Herzen", "a stone falls from sb’s heart", "jd. ist sehr erleichtert", "a weight is lifted off sb’s mind", "n", "Als ich die Prüfung bestanden hatte, fiel mir ein Stein vom Herzen.", "When I had passed the exam, a weight was lifted off my mind."],
      ["sich die Haare raufen", "to tear at one’s hair", "verzweifelt sein", "to tear one’s hair out", "n", "Bei diesem Fehler raufe ich mir die Haare.", "This bug makes me tear my hair out."],
      ["Schmetterlinge im Bauch haben", "to have butterflies in the stomach", "verliebt sein", "to be head over heels in love", "n", "Wenn ich ihn sehe, habe ich Schmetterlinge im Bauch.", "When I see him, I’m head over heels."],
      ["aus der Haut fahren", "to drive out of one’s skin", "sehr wütend werden", "to hit the roof", "n", "Wenn er wieder zu spät kommt, fahre ich aus der Haut.", "If he’s late again, I’ll hit the roof."],
      ["einen Kloß im Hals haben", "to have a dumpling in the throat", "vor Rührung oder Angst kaum sprechen können", "to have a lump in one’s throat", "n", "Bei der Abschiedsrede hatte ich einen Kloß im Hals.", "During the farewell speech I had a lump in my throat."],
    ],
    S: [
      ["Geteiltes Leid ist halbes Leid.", "Shared suffering is half suffering.", "Probleme sind leichter, wenn man darüber spricht.", "A problem shared is a problem halved.", "n", "Erzähl mir, was los ist – geteiltes Leid ist halbes Leid.", "Tell me what’s wrong – a problem shared is a problem halved."],
      ["Was ich nicht weiß, macht mich nicht heiß.", "What I don’t know doesn’t make me hot.", "Was man nicht weiß, kann einen nicht ärgern.", "What you don’t know can’t hurt you.", "n", "Sag mir lieber nicht, was es gekostet hat – was ich nicht weiß, macht mich nicht heiß.", "Better not tell me what it cost – what I don’t know can’t hurt me."],
      ["Nach Regen kommt Sonnenschein.", "After rain comes sunshine.", "Nach schlechten Zeiten kommen gute.", "Every cloud has a silver lining.", "n", "Kopf hoch, nach Regen kommt Sonnenschein.", "Chin up, every cloud has a silver lining."],
      ["Lachen ist die beste Medizin.", "Laughing is the best medicine.", "Humor hilft bei Problemen.", "Laughter is the best medicine.", "n", "Schau dir eine Komödie an – Lachen ist die beste Medizin.", "Watch a comedy – laughter is the best medicine."],
    ],
    U: [
      ["Kopf hoch!", "Head up!", "Sei nicht traurig.", "Chin up!", "u", "Kopf hoch, beim nächsten Mal klappt es!", "Chin up, it’ll work next time!"],
      ["voll genervt sein", "to be fully nerved", "sehr gestresst und verärgert sein", "to be totally fed up", "u", "Ich bin voll genervt von dem Lärm.", "I’m totally fed up with the noise."],
      ["fix und alle sein", "to be quick and all", "total erschöpft sein", "to be knackered", "u", "Nach dem Umzug bin ich fix und alle.", "After the move I’m knackered."],
      ["jdm. auf die Nerven gehen", "to go onto sb’s nerves", "jdn. sehr stören", "to get on sb’s nerves", "u", "Das ständige Klingeln geht mir auf die Nerven.", "The constant ringing gets on my nerves."],
      ["null Bock haben", "to have zero billy goat", "überhaupt keine Lust haben", "to not be up for it at all", "u", "Heute habe ich null Bock auf Sport.", "I’m not up for sport at all today."],
      ["die Krise kriegen", "to get the crisis", "sich sehr aufregen, verzweifeln", "to freak out", "u", "Wenn der Drucker wieder streikt, kriege ich die Krise.", "If the printer acts up again, I’ll freak out."],
    ],
    F: [
      ["Es tut mir leid, das zu hören.", "It does me sorrow to hear that.", "Mitgefühl zeigen", "I’m sorry to hear that.", "n", "Du warst krank? Es tut mir leid, das zu hören.", "You were ill? I’m sorry to hear that."],
      ["Das freut mich für dich!", "That pleases me for you!", "Freude über gute Nachrichten zeigen", "I’m happy for you!", "n", "Du hast die Stelle bekommen? Das freut mich für dich!", "You got the job? I’m happy for you!"],
      ["Herzlichen Glückwunsch!", "Heartfelt luck-wish!", "jdm. gratulieren", "Congratulations!", "n", "Herzlichen Glückwunsch zur Beförderung!", "Congratulations on your promotion!"],
      ["Mein herzliches Beileid.", "My heartfelt condolence.", "Mitgefühl bei einem Todesfall", "My deepest sympathies.", "f", "Mein herzliches Beileid zum Tod deines Vaters.", "My deepest sympathies on the death of your father."],
      ["Kein Problem, das kann passieren.", "No problem, that can happen.", "jdn. beruhigen, der einen Fehler gemacht hat", "No worries, it happens.", "n", "Du hast den Termin vergessen? Kein Problem, das kann passieren.", "You forgot the appointment? No worries, it happens."],
    ],
  },
  'Streit und Diskussion': {
    R: [
      ["jdm. die Meinung sagen", "to tell sb the opinion", "jdm. deutlich sagen, was man kritisiert", "to give sb a piece of one’s mind", "n", "Morgen sage ich ihm mal richtig die Meinung.", "Tomorrow I’ll give him a piece of my mind."],
      ["Öl ins Feuer gießen", "to pour oil into the fire", "einen Streit noch schlimmer machen", "to add fuel to the fire", "n", "Mit diesem Kommentar hast du nur Öl ins Feuer gegossen.", "With that comment you just added fuel to the fire."],
      ["sich in die Haare kriegen", "to get into each other’s hair", "sich streiten", "to squabble", "u", "Die beiden kriegen sich ständig wegen Kleinigkeiten in die Haare.", "Those two are constantly squabbling over little things."],
      ["das Kriegsbeil begraben", "to bury the war hatchet", "einen Streit beenden", "to bury the hatchet", "n", "Nach Jahren haben die Brüder das Kriegsbeil begraben.", "After years the brothers buried the hatchet."],
      ["jdn. auf die Palme bringen", "to bring sb up the palm tree", "jdn. wütend machen", "to drive sb up the wall", "u", "Seine Ausreden bringen mich auf die Palme.", "His excuses drive me up the wall."],
      ["den Spieß umdrehen", "to turn the spear around", "jdn. mit seinen eigenen Mitteln angreifen", "to turn the tables", "n", "In der Diskussion hat sie den Spieß einfach umgedreht.", "In the discussion she simply turned the tables."],
      ["Haare spalten", "to split hairs", "sich über unwichtige Details streiten", "to split hairs", "n", "Lass uns keine Haare spalten – im Prinzip sind wir uns einig.", "Let’s not split hairs – in principle we agree."],
      ["jdm. das Wort im Mund umdrehen", "to turn the word around in sb’s mouth", "jds. Aussage absichtlich falsch darstellen", "to twist sb’s words", "n", "Das habe ich nicht gesagt – dreh mir nicht das Wort im Mund um!", "I didn’t say that – don’t twist my words!"],
    ],
    S: [
      ["Wer schreit, hat Unrecht.", "Who shouts is wrong.", "Wer laut wird, hat keine guten Argumente.", "Shouting doesn’t make you right.", "n", "Bleib ruhig – wer schreit, hat Unrecht.", "Stay calm – shouting doesn’t make you right."],
      ["Der Klügere gibt nach.", "The cleverer one gives in.", "Wer vernünftig ist, beendet den Streit.", "The wiser head gives way.", "n", "Ich lasse ihm das letzte Wort – der Klügere gibt nach.", "I’ll let him have the last word – the wiser head gives way."],
      ["Wie man in den Wald hineinruft, so schallt es heraus.", "As one calls into the forest, so it echoes out.", "Wie man andere behandelt, so wird man behandelt.", "What goes around comes around.", "n", "Sei nicht so unfreundlich – wie man in den Wald hineinruft, so schallt es heraus.", "Don’t be so rude – what goes around comes around."],
      ["Reden ist Silber, Schweigen ist Gold.", "Speaking is silver, silence is gold.", "Manchmal ist es besser, nichts zu sagen.", "Speech is silver, silence is golden.", "n", "Ich sage dazu lieber nichts – Reden ist Silber, Schweigen ist Gold.", "I’d rather not comment – speech is silver, silence is golden."],
    ],
    U: [
      ["Jetzt mach mal halblang!", "Now make it half-long!", "Übertreib nicht.", "Come off it!", "u", "Jetzt mach mal halblang, so schlimm war es nicht.", "Come off it, it wasn’t that bad."],
      ["Spinnst du?", "Are you spinning?", "Bist du verrückt?", "Are you crazy?", "u", "Spinnst du? Du kannst doch nicht einfach kündigen!", "Are you crazy? You can’t just quit!"],
      ["Das ist doch Quatsch!", "That is nonsense!", "Das ist Unsinn.", "That’s rubbish!", "u", "Das ist doch Quatsch, das stimmt überhaupt nicht.", "That’s rubbish, it’s not true at all."],
      ["Krach haben", "to have noise", "Streit haben", "to have a row", "u", "Die Nachbarn haben schon wieder Krach.", "The neighbours are having a row again."],
      ["Halt die Klappe!", "Hold the flap!", "Sei still! (unhöflich)", "Shut up!", "u", "Halt die Klappe, ich will den Film sehen!", "Shut up, I want to watch the film!"],
      ["jdn. anmeckern", "to bleat at sb", "jdn. kritisieren, mit jdm. schimpfen", "to grumble at sb", "u", "Mein Chef meckert mich wegen jeder Kleinigkeit an.", "My boss grumbles at me over every little thing."],
    ],
    F: [
      ["Da muss ich Ihnen widersprechen.", "There I must contradict you.", "höflich anderer Meinung sein", "I have to disagree with you there.", "f", "Da muss ich Ihnen widersprechen: Die Zahlen sagen etwas anderes.", "I have to disagree with you there: the figures say otherwise."],
      ["Da bin ich ganz Ihrer Meinung.", "There I am entirely of your opinion.", "zustimmen", "I completely agree with you.", "f", "Da bin ich ganz Ihrer Meinung, wir brauchen mehr Zeit.", "I completely agree, we need more time."],
      ["Ich sehe das etwas anders.", "I see that somewhat differently.", "vorsichtig widersprechen", "I see it a bit differently.", "n", "Ich sehe das etwas anders: Das Problem liegt bei der Planung.", "I see it a bit differently: the problem lies in the planning."],
      ["Lassen Sie mich bitte ausreden.", "Let me please talk to the end.", "darum bitten, nicht unterbrochen zu werden", "Please let me finish.", "f", "Lassen Sie mich bitte ausreden, dann können Sie antworten.", "Please let me finish, then you can reply."],
      ["Darf ich kurz einhaken?", "May I briefly hook in?", "höflich unterbrechen", "May I just come in here?", "n", "Darf ich kurz einhaken? Ich habe dazu eine Frage.", "May I just come in here? I have a question on that."],
      ["Auf der einen Seite …, auf der anderen Seite …", "On the one side …, on the other side …", "Argumente abwägen", "On the one hand …, on the other hand …", "n", "Auf der einen Seite ist es teuer, auf der anderen Seite spart es Zeit.", "On the one hand it’s expensive, on the other hand it saves time."],
    ],
  },
  'Geld und Wohnen': {
    R: [
      ["auf großem Fuß leben", "to live on a big foot", "viel Geld ausgeben, luxuriös leben", "to live the high life", "n", "Seit der Erbschaft leben sie auf großem Fuß.", "Since the inheritance they’ve been living the high life."],
      ["den Gürtel enger schnallen", "to buckle the belt tighter", "sparen müssen", "to tighten one’s belt", "n", "Nach der Mieterhöhung müssen wir den Gürtel enger schnallen.", "After the rent increase we have to tighten our belts."],
      ["Geld zum Fenster hinauswerfen", "to throw money out of the window", "Geld verschwenden", "to throw money down the drain", "n", "So ein teures Handy? Das ist Geld zum Fenster hinausgeworfen.", "Such an expensive phone? That’s money down the drain."],
      ["über die Runden kommen", "to come over the rounds", "mit wenig Geld gerade genug haben", "to make ends meet", "n", "Mit dem Gehalt kommen wir gerade so über die Runden.", "With this salary we can just about make ends meet."],
      ["sich etw. vom Mund absparen", "to save sth from one’s mouth", "für etwas sehr sparsam leben", "to scrimp and save for sth", "n", "Die Eltern haben sich das Studium ihrer Tochter vom Mund abgespart.", "The parents scrimped and saved for their daughter’s studies."],
      ["in den sauren Apfel beißen", "to bite into the sour apple", "etwas Unangenehmes tun müssen", "to bite the bullet", "n", "Die Heizung ist kaputt – wir müssen in den sauren Apfel beißen und sie ersetzen.", "The heating is broken – we have to bite the bullet and replace it."],
      ["Geld wie Heu haben", "to have money like hay", "sehr reich sein", "to be rolling in money", "u", "Seine Familie hat Geld wie Heu.", "His family is rolling in money."],
      ["die eigenen vier Wände", "one’s own four walls", "die eigene Wohnung, das eigene Haus", "one’s own home", "n", "Endlich wohnen wir in den eigenen vier Wänden.", "We finally live in our own home."],
    ],
    S: [
      ["Geld allein macht nicht glücklich.", "Money alone doesn’t make happy.", "Geld ist nicht das Wichtigste.", "Money can’t buy happiness.", "n", "Er verdient viel, aber Geld allein macht nicht glücklich.", "He earns a lot, but money can’t buy happiness."],
      ["Spare in der Zeit, so hast du in der Not.", "Save in time, then you have in need.", "Man soll für schlechte Zeiten sparen.", "Save for a rainy day.", "n", "Leg jeden Monat etwas zurück – spare in der Zeit, so hast du in der Not.", "Put something aside every month – save for a rainy day."],
      ["Wer den Pfennig nicht ehrt, ist des Talers nicht wert.", "Who doesn’t honour the penny isn’t worth the taler.", "Auch kleine Beträge sind wichtig.", "Look after the pennies and the pounds will look after themselves.", "g", "Heb die Münze auf – wer den Pfennig nicht ehrt, ist des Talers nicht wert.", "Pick up the coin – look after the pennies and the pounds will look after themselves."],
      ["Eigener Herd ist Goldes wert.", "One’s own stove is worth gold.", "Ein eigenes Zuhause ist sehr wertvoll.", "There’s no place like home.", "g", "Nach dem Hotel freue ich mich auf zu Hause – eigener Herd ist Goldes wert.", "After the hotel I’m looking forward to home – there’s no place like home."],
    ],
    U: [
      ["pleite sein", "to be bust", "kein Geld mehr haben", "to be broke", "u", "Am Ende des Monats bin ich immer pleite.", "At the end of the month I’m always broke."],
      ["die Kohle", "the coal", "Geld", "dough, cash", "u", "Hast du genug Kohle für das Konzert?", "Have you got enough cash for the concert?"],
      ["ein Heidengeld kosten", "to cost a heathen’s money", "sehr viel kosten", "to cost a fortune", "u", "Die Renovierung hat ein Heidengeld gekostet.", "The renovation cost a fortune."],
      ["eine Bruchbude", "a broken-down shack", "eine heruntergekommene Wohnung", "a dump", "u", "900 Euro für so eine Bruchbude? Nein danke.", "900 euros for a dump like that? No thanks."],
      ["jdn. abzocken", "to rip sb off", "zu viel Geld verlangen, betrügen", "to rip sb off", "u", "Manche Taxifahrer am Flughafen zocken Touristen ab.", "Some taxi drivers at the airport rip off tourists."],
      ["knapp bei Kasse sein", "to be tight at the till", "wenig Geld haben", "to be short of cash", "u", "Ich bin gerade knapp bei Kasse – kannst du mir 20 Euro leihen?", "I’m a bit short of cash – can you lend me 20 euros?"],
    ],
    F: [
      ["Ist die Wohnung noch frei?", "Is the flat still free?", "Frage bei der Wohnungssuche", "Is the flat still available?", "n", "Guten Tag, ich rufe wegen der Anzeige an. Ist die Wohnung noch frei?", "Hello, I’m calling about the ad. Is the flat still available?"],
      ["Wie hoch sind die Nebenkosten?", "How high are the side costs?", "Frage nach Heizung, Wasser und so weiter", "How much are the utilities?", "n", "Die Kaltmiete ist 800 Euro – und wie hoch sind die Nebenkosten?", "The basic rent is 800 euros – and how much are the utilities?"],
      ["Anbei sende ich Ihnen die Rechnung.", "Attached I send you the invoice.", "Formel in geschäftlichen E-Mails", "Please find the invoice attached.", "f", "Anbei sende ich Ihnen die Rechnung für den Monat März.", "Please find attached the invoice for March."],
      ["Wir bitten um Überweisung bis zum …", "We ask for transfer by the …", "Zahlungsaufforderung", "Please transfer the amount by …", "f", "Wir bitten um Überweisung bis zum 15. Mai.", "Please transfer the amount by 15 May."],
      ["Kann ich mit Karte zahlen?", "Can I pay with card?", "Frage beim Bezahlen", "Can I pay by card?", "n", "Kann ich mit Karte zahlen oder nur bar?", "Can I pay by card or only in cash?"],
    ],
  },
  'Zeit und Stress': {
    R: [
      ["unter Zeitdruck stehen", "to stand under time pressure", "wenig Zeit haben", "to be pressed for time", "n", "Wir stehen unter Zeitdruck, der Kunde wartet.", "We’re pressed for time, the client is waiting."],
      ["jdm. steht das Wasser bis zum Hals", "the water stands up to sb’s neck", "jd. hat große Probleme", "to be up to one’s neck in it", "n", "Mir steht das Wasser bis zum Hals – drei Deadlines in einer Woche!", "I’m up to my neck in it – three deadlines in one week!"],
      ["in letzter Minute", "in the last minute", "ganz knapp vor dem Ende", "at the last minute", "n", "Den Bericht habe ich in letzter Minute abgegeben.", "I handed in the report at the last minute."],
      ["keine Minute zu verlieren haben", "to have no minute to lose", "sehr in Eile sein", "to have no time to lose", "n", "Los, wir haben keine Minute zu verlieren!", "Come on, we’ve got no time to lose!"],
      ["jdm. läuft die Zeit davon", "time runs away from sb", "es bleibt immer weniger Zeit", "time is running out for sb", "n", "Uns läuft die Zeit davon – der Launch ist am Montag.", "Time is running out – the launch is on Monday."],
      ["kürzertreten", "to step shorter", "weniger arbeiten, sich schonen", "to ease off", "n", "Nach dem Burn-out muss sie kürzertreten.", "After the burnout she has to ease off."],
      ["am Rad drehen", "to turn at the wheel", "wegen Stress verrückt werden", "to go round the bend", "u", "Bei dem Lärm drehe ich bald am Rad.", "With this noise I’ll go round the bend soon."],
      ["auf den letzten Drücker", "on the last push", "im letzten Moment", "at the eleventh hour", "u", "Er macht alles auf den letzten Drücker.", "He does everything at the eleventh hour."],
    ],
    S: [
      ["Gut Ding will Weile haben.", "Good thing wants a while.", "Gute Arbeit braucht Zeit.", "Good things take time.", "n", "Die Software ist noch nicht fertig, aber gut Ding will Weile haben.", "The software isn’t finished yet, but good things take time."],
      ["In der Ruhe liegt die Kraft.", "In calmness lies strength.", "Wer ruhig bleibt, schafft mehr.", "Calm is strength.", "n", "Keine Panik – in der Ruhe liegt die Kraft.", "Don’t panic – calm is strength."],
      ["Eile mit Weile.", "Hurry with a while.", "Wer sich zu sehr beeilt, macht Fehler.", "More haste, less speed.", "n", "Eile mit Weile – lies die Mail noch einmal, bevor du sie abschickst.", "More haste, less speed – read the e-mail again before you send it."],
      ["Rom wurde auch nicht an einem Tag erbaut.", "Rome wasn’t built in one day either.", "Große Dinge brauchen Zeit.", "Rome wasn’t built in a day.", "n", "Du lernst seit drei Monaten Deutsch – Rom wurde auch nicht an einem Tag erbaut.", "You’ve been learning German for three months – Rome wasn’t built in a day."],
    ],
    U: [
      ["im Stress sein", "to be in stress", "sehr beschäftigt sein", "to be stressed out", "u", "Sorry, ich bin gerade total im Stress.", "Sorry, I’m totally stressed out right now."],
      ["Immer mit der Ruhe!", "Always with calm!", "Bleib ruhig, beeil dich nicht.", "Take it easy!", "u", "Immer mit der Ruhe, wir haben noch Zeit.", "Take it easy, we’ve still got time."],
      ["ratzfatz", "(sound word)", "sehr schnell", "in no time", "u", "Das Formular ist ratzfatz ausgefüllt.", "The form is filled in in no time."],
      ["total durch sein", "to be totally through", "völlig erschöpft sein", "to be completely wiped out", "u", "Nach der Nachtschicht bin ich total durch.", "After the night shift I’m completely wiped out."],
      ["Land unter", "land under (water)", "völlig überlastet", "swamped", "u", "Bei uns im Büro ist gerade Land unter.", "We’re swamped at the office right now."],
      ["auf dem Zahnfleisch gehen", "to walk on one’s gums", "völlig erschöpft sein", "to be on one’s last legs", "u", "Nach dem Projekt ging das ganze Team auf dem Zahnfleisch.", "After the project the whole team was on its last legs."],
    ],
    F: [
      ["Schaffen wir das bis Freitag?", "Do we manage that by Friday?", "nach einer Frist fragen", "Can we make it by Friday?", "n", "Schaffen wir das bis Freitag, oder brauchen wir mehr Zeit?", "Can we make it by Friday, or do we need more time?"],
      ["Könnten wir die Frist verlängern?", "Could we extend the deadline?", "um mehr Zeit bitten", "Could we extend the deadline?", "f", "Wegen mehrerer Krankheitsfälle: Könnten wir die Frist um eine Woche verlängern?", "Because of several people being ill: could we extend the deadline by a week?"],
      ["Ich bin gerade etwas knapp mit der Zeit.", "I’m currently a bit tight with time.", "wenig Zeit haben", "I’m a bit short on time right now.", "n", "Ich bin gerade etwas knapp mit der Zeit – können wir morgen telefonieren?", "I’m a bit short on time right now – can we talk tomorrow?"],
      ["Das hat oberste Priorität.", "That has top priority.", "Das ist am wichtigsten.", "That’s top priority.", "n", "Der Fehler beim Kunden hat oberste Priorität.", "The bug at the client’s is top priority."],
      ["Wann passt es Ihnen am besten?", "When does it suit you best?", "nach einem Termin fragen", "When would suit you best?", "f", "Ich würde gern einen Termin vereinbaren. Wann passt es Ihnen am besten?", "I’d like to arrange a meeting. When would suit you best?"],
    ],
  },
  'Erfolg und Misserfolg': {
    R: [
      ["den Durchbruch schaffen", "to manage the breakthrough", "endlich großen Erfolg haben", "to make one’s breakthrough", "n", "Mit ihrem zweiten Album hat sie den Durchbruch geschafft.", "She made her breakthrough with her second album."],
      ["eine Bauchlandung machen", "to make a belly landing", "scheitern", "to fall flat on one’s face", "u", "Mit dem neuen Produkt haben wir eine Bauchlandung gemacht.", "We fell flat on our faces with the new product."],
      ["auf die Nase fallen", "to fall onto one’s nose", "einen Misserfolg haben", "to come a cropper", "u", "Mit seinem ersten Start-up ist er auf die Nase gefallen.", "He came a cropper with his first start-up."],
      ["die Kurve kriegen", "to get the curve", "etwas gerade noch schaffen", "to pull it off just in time", "u", "Wir haben gerade noch die Kurve gekriegt.", "We only just managed to pull it off."],
      ["jdm. den Rang ablaufen", "to outrun sb’s rank", "besser werden als jd.", "to outstrip sb", "n", "Das kleine Start-up hat dem Konzern den Rang abgelaufen.", "The small start-up has outstripped the corporation."],
      ["baden gehen", "to go bathing", "scheitern", "to go belly up", "u", "Mit dem Plan gehen wir garantiert baden.", "With this plan we’ll definitely go belly up."],
      ["Oberwasser haben", "to have upper water", "im Vorteil sein", "to have the upper hand", "n", "Nach dem ersten Tor hatte unsere Mannschaft Oberwasser.", "After the first goal our team had the upper hand."],
      ["sich mit fremden Federn schmücken", "to adorn oneself with others’ feathers", "fremde Erfolge als eigene ausgeben", "to take credit for sb else’s work", "n", "Er schmückt sich gern mit fremden Federn.", "He likes to take credit for other people’s work."],
    ],
    S: [
      ["Hochmut kommt vor dem Fall.", "Pride comes before the fall.", "Wer zu arrogant ist, scheitert.", "Pride comes before a fall.", "n", "Er hielt sich für unschlagbar – Hochmut kommt vor dem Fall.", "He thought he was unbeatable – pride comes before a fall."],
      ["Aus Fehlern wird man klug.", "From mistakes one becomes wise.", "Man lernt aus Fehlern.", "You learn from your mistakes.", "n", "Das Projekt ist gescheitert, aber aus Fehlern wird man klug.", "The project failed, but you learn from your mistakes."],
      ["Wer zuletzt lacht, lacht am besten.", "Who laughs last laughs best.", "Erst am Ende zeigt sich, wer gewinnt.", "He who laughs last laughs longest.", "n", "Sie haben uns unterschätzt – wer zuletzt lacht, lacht am besten.", "They underestimated us – he who laughs last laughs longest."],
      ["Steter Tropfen höhlt den Stein.", "Constant dripping hollows the stone.", "Mit Ausdauer erreicht man viel.", "Constant dripping wears away the stone.", "g", "Lern jeden Tag zehn Wörter – steter Tropfen höhlt den Stein.", "Learn ten words every day – constant dripping wears away the stone."],
    ],
    U: [
      ["Das hat geklappt!", "That has clapped!", "Das war erfolgreich.", "That worked!", "u", "Die Präsentation hat super geklappt!", "The presentation went really well!"],
      ["voll daneben", "fully beside", "völlig falsch, misslungen", "totally off the mark", "u", "Mein Tipp war voll daneben.", "My guess was totally off the mark."],
      ["der Knaller", "the banger", "etwas sehr Erfolgreiches oder Tolles", "a smash hit", "u", "Das neue Feature ist der Knaller!", "The new feature is a smash hit!"],
      ["etw. verbocken", "to goat sth up", "etwas falsch machen", "to mess sth up", "u", "Ich habe die Prüfung total verbockt.", "I totally messed up the exam."],
      ["ein Volltreffer", "a full hit", "ein großer Erfolg", "a bull’s-eye", "n", "Die Werbekampagne war ein Volltreffer.", "The ad campaign was a bull’s-eye."],
      ["in die Hose gehen", "to go into the trousers", "misslingen", "to be a flop", "u", "Die Party ist leider total in die Hose gegangen.", "Unfortunately the party was a total flop."],
    ],
    F: [
      ["Herzlichen Glückwunsch zum erfolgreichen Abschluss!", "Heartfelt luck-wish to the successful completion!", "zu einem Projekt- oder Studienabschluss gratulieren", "Congratulations on successfully completing …!", "f", "Herzlichen Glückwunsch zum erfolgreichen Abschluss des Projekts!", "Congratulations on successfully completing the project!"],
      ["Das ist leider nicht optimal gelaufen.", "That has unfortunately not run optimally.", "höflich sagen, dass etwas schiefging", "Unfortunately that didn’t go ideally.", "n", "Die Lieferung ist leider nicht optimal gelaufen – wir entschuldigen uns.", "Unfortunately the delivery didn’t go ideally – we apologise."],
      ["Daraus sollten wir lernen.", "From that we should learn.", "Lehren aus einem Fehler ziehen", "We should learn from this.", "n", "Der Ausfall war ärgerlich. Daraus sollten wir lernen.", "The outage was annoying. We should learn from this."],
      ["Vielen Dank für Ihren Einsatz!", "Many thanks for your commitment!", "für gute Arbeit danken", "Thank you for your hard work!", "f", "Das Projekt war ein Erfolg. Vielen Dank für Ihren Einsatz!", "The project was a success. Thank you for your hard work!"],
      ["Wir bedauern, Ihnen mitteilen zu müssen, dass …", "We regret to have to inform you that …", "formelle Absage", "We regret to inform you that …", "f", "Wir bedauern, Ihnen mitteilen zu müssen, dass wir uns für eine andere Bewerberin entschieden haben.", "We regret to inform you that we have chosen another candidate."],
    ],
  },
  'Essen und Trinken': {
    R: [
      ["seinen Senf dazugeben", "to add one’s mustard", "ungefragt seine Meinung sagen", "to put in one’s two cents", "u", "Er muss immer seinen Senf dazugeben.", "He always has to put in his two cents."],
      ["Es geht um die Wurst.", "It’s about the sausage.", "Jetzt kommt der entscheidende Moment.", "It’s now or never.", "u", "Heute ist das Finale – jetzt geht es um die Wurst!", "Today is the final – it’s now or never!"],
      ["sich die Rosinen herauspicken", "to pick out the raisins", "sich nur das Beste nehmen", "to cherry-pick", "n", "Er pickt sich immer die Rosinen heraus und lässt uns die langweiligen Aufgaben.", "He always cherry-picks and leaves us the boring tasks."],
      ["Kohldampf haben", "to have cabbage steam", "großen Hunger haben", "to be starving", "u", "Nach dem Wandern hatten wir alle Kohldampf.", "After the hike we were all starving."],
      ["ein Haar in der Suppe finden", "to find a hair in the soup", "an allem etwas zu kritisieren finden", "to find fault with everything", "n", "Sie findet immer ein Haar in der Suppe.", "She always finds something to complain about."],
      ["Butter bei die Fische!", "Butter with the fish!", "Komm zur Sache, sei konkret!", "Let’s get down to brass tacks!", "u", "Butter bei die Fische: Wie viel kostet das Ganze?", "Let’s get down to brass tacks: how much does it all cost?"],
      ["den Braten riechen", "to smell the roast", "eine Gefahr oder einen Trick ahnen", "to smell a rat", "u", "Er wollte mich reinlegen, aber ich habe den Braten gerochen.", "He wanted to trick me, but I smelled a rat."],
      ["die Suppe auslöffeln", "to spoon up the soup", "die Folgen tragen", "to face the music", "n", "Du hast den Fehler gemacht, jetzt musst du die Suppe auch auslöffeln.", "You made the mistake, now you have to face the music."],
    ],
    S: [
      ["Der Appetit kommt beim Essen.", "Appetite comes while eating.", "Die Lust kommt, wenn man anfängt.", "Appetite comes with eating.", "n", "Erst wollte ich nicht joggen, aber der Appetit kommt beim Essen.", "At first I didn’t want to go jogging, but appetite comes with eating."],
      ["Hunger ist der beste Koch.", "Hunger is the best cook.", "Wenn man hungrig ist, schmeckt alles.", "Hunger is the best sauce.", "n", "Das trockene Brot schmeckt super – Hunger ist der beste Koch.", "The dry bread tastes great – hunger is the best sauce."],
      ["Was der Bauer nicht kennt, frisst er nicht.", "What the farmer doesn’t know, he doesn’t eat.", "Manche Menschen wollen nichts Neues probieren.", "Some people won’t try anything new.", "u", "Sushi? Nein danke – was der Bauer nicht kennt, frisst er nicht.", "Sushi? No thanks – I don’t eat what I don’t know."],
      ["Es wird nichts so heiß gegessen, wie es gekocht wird.", "Nothing is eaten as hot as it is cooked.", "Am Ende ist alles nicht so schlimm.", "Things are never as bad as they seem.", "n", "Keine Panik wegen der neuen Regeln – es wird nichts so heiß gegessen, wie es gekocht wird.", "Don’t panic about the new rules – things are never as bad as they seem."],
    ],
    U: [
      ["einen Kater haben", "to have a tomcat", "sich nach zu viel Alkohol schlecht fühlen", "to have a hangover", "u", "Nach der Party hatte ich einen schlimmen Kater.", "After the party I had a terrible hangover."],
      ["futtern", "to feed", "viel und mit Appetit essen", "to tuck in", "u", "Die Kinder haben ordentlich gefuttert.", "The kids really tucked in."],
      ["einen über den Durst trinken", "to drink one beyond thirst", "zu viel Alkohol trinken", "to have one too many", "u", "Gestern hat er einen über den Durst getrunken.", "Yesterday he had one too many."],
      ["pappsatt sein", "to be paste-full", "ganz satt sein", "to be stuffed", "u", "Danke, ich bin pappsatt.", "Thanks, I’m stuffed."],
      ["Mahlzeit!", "Mealtime!", "Gruß in der Mittagspause", "Enjoy your lunch!", "u", "„Mahlzeit!“ – So grüßt man sich mittags in vielen Büros.", "“Mahlzeit!” – that’s how people greet each other at lunchtime in many offices."],
      ["Das schmeckt nach mehr!", "That tastes of more!", "Das ist so lecker, ich will mehr davon.", "That’s moreish!", "u", "Der Kuchen schmeckt nach mehr!", "The cake is moreish!"],
    ],
    F: [
      ["Guten Appetit!", "Good appetite!", "Wunsch vor dem Essen", "Enjoy your meal!", "n", "Das Essen ist fertig. Guten Appetit!", "Dinner is ready. Enjoy your meal!"],
      ["Zum Wohl!", "To the well-being!", "Trinkspruch beim Anstoßen", "Cheers!", "n", "Auf das neue Projekt – zum Wohl!", "To the new project – cheers!"],
      ["Ich hätte gern …", "I would gladly have …", "höflich bestellen", "I’d like …", "n", "Ich hätte gern einen Cappuccino und ein Croissant, bitte.", "I’d like a cappuccino and a croissant, please."],
      ["Die Rechnung, bitte.", "The bill, please.", "im Restaurant bezahlen wollen", "The bill, please.", "n", "Entschuldigung, die Rechnung, bitte!", "Excuse me, the bill, please!"],
      ["Zusammen oder getrennt?", "Together or separately?", "Frage der Bedienung beim Bezahlen", "Together or separately?", "n", "„Zusammen oder getrennt?“ – „Getrennt, bitte.“", "“Together or separately?” – “Separately, please.”"],
      ["Darf ich Sie zum Mittagessen einladen?", "May I invite you to lunch?", "höfliche Einladung", "May I take you out for lunch?", "f", "Darf ich Sie nach dem Meeting zum Mittagessen einladen?", "May I take you out for lunch after the meeting?"],
    ],
  },
  'Freundschaft und Familie': {
    R: [
      ["mit jdm. durch dick und dünn gehen", "to go through thick and thin with sb", "in allen Situationen zusammenhalten", "to stick with sb through thick and thin", "n", "Wir sind seit der Schule Freunde und gehen durch dick und dünn.", "We’ve been friends since school and stick together through thick and thin."],
      ["ein Herz und eine Seele sein", "to be one heart and one soul", "sehr eng befreundet sein", "to be inseparable", "n", "Die beiden Schwestern sind ein Herz und eine Seele.", "The two sisters are inseparable."],
      ["das schwarze Schaf (der Familie)", "the black sheep (of the family)", "jd., der anders ist als die anderen", "the black sheep (of the family)", "n", "Mein Onkel ist das schwarze Schaf der Familie.", "My uncle is the black sheep of the family."],
      ["jdn. um den kleinen Finger wickeln", "to wrap sb around the little finger", "jdn. leicht beeinflussen", "to wrap sb around one’s little finger", "n", "Die Kleine wickelt ihren Opa um den kleinen Finger.", "The little girl has her grandpa wrapped around her little finger."],
      ["mit jdm. Pferde stehlen können", "to be able to steal horses with sb", "sich auf jdn. absolut verlassen können", "sb is game for anything", "n", "Mit Lisa kann man Pferde stehlen.", "Lisa is game for anything."],
      ["jdm. wie aus dem Gesicht geschnitten sein", "to be as if cut out of sb’s face", "jdm. sehr ähnlich sehen", "to be the spitting image of sb", "n", "Der Junge ist seinem Vater wie aus dem Gesicht geschnitten.", "The boy is the spitting image of his father."],
      ["auf einer Wellenlänge sein", "to be on one wavelength", "sich gut verstehen", "to be on the same wavelength", "n", "Wir waren sofort auf einer Wellenlänge.", "We were on the same wavelength right away."],
      ["jdm. die kalte Schulter zeigen", "to show sb the cold shoulder", "jdn. ignorieren", "to give sb the cold shoulder", "n", "Seit dem Streit zeigt sie mir die kalte Schulter.", "Since the argument she’s been giving me the cold shoulder."],
    ],
    S: [
      ["Blut ist dicker als Wasser.", "Blood is thicker than water.", "Die Familie hält zusammen.", "Blood is thicker than water.", "n", "Natürlich helfe ich meinem Bruder – Blut ist dicker als Wasser.", "Of course I’ll help my brother – blood is thicker than water."],
      ["Gleich und Gleich gesellt sich gern.", "Like and like gladly keep company.", "Ähnliche Menschen finden zusammen.", "Birds of a feather flock together.", "n", "Beide lieben Fußball – gleich und gleich gesellt sich gern.", "They both love football – birds of a feather flock together."],
      ["Gegensätze ziehen sich an.", "Opposites attract each other.", "Unterschiedliche Menschen passen oft gut zusammen.", "Opposites attract.", "n", "Er ist ruhig, sie ist laut – Gegensätze ziehen sich an.", "He’s quiet, she’s loud – opposites attract."],
      ["Den wahren Freund erkennt man in der Not.", "One recognises the true friend in need.", "Echte Freunde helfen in schweren Zeiten.", "A friend in need is a friend indeed.", "n", "Als ich krank war, hat sie jeden Tag für mich eingekauft – den wahren Freund erkennt man in der Not.", "When I was ill, she did my shopping every day – a friend in need is a friend indeed."],
    ],
    U: [
      ["der Kumpel", "the buddy", "ein guter Freund", "mate, buddy", "u", "Ich gehe mit meinen Kumpels ins Stadion.", "I’m going to the stadium with my mates."],
      ["abhängen", "to hang off", "Zeit mit Freunden verbringen, ohne viel zu tun", "to hang out", "u", "Am Samstag hängen wir einfach im Park ab.", "On Saturday we’re just hanging out in the park."],
      ["jdn. auf dem Kieker haben", "to have sb in the spyglass", "jdn. ständig kritisieren", "to have it in for sb", "u", "Mein großer Bruder hat mich immer auf dem Kieker.", "My big brother always has it in for me."],
      ["sich duzen", "to say “du” to each other", "sich mit „du“ ansprechen", "to be on first-name terms", "n", "Im Team duzen wir uns alle.", "In the team we’re all on first-name terms."],
      ["die Funkstille", "the radio silence", "kein Kontakt mehr", "radio silence", "u", "Seit dem Streit herrscht zwischen den beiden Funkstille.", "Since the argument there’s been radio silence between them."],
      ["Du bist ein Schatz!", "You are a treasure!", "Du bist sehr lieb.", "You’re a star!", "u", "Danke fürs Abholen, du bist ein Schatz!", "Thanks for picking me up, you’re a star!"],
    ],
    F: [
      ["Grüß deine Familie von mir!", "Greet your family from me!", "jdn. bitten, Grüße auszurichten", "Say hi to your family from me!", "n", "Bis bald, und grüß deine Familie von mir!", "See you soon, and say hi to your family from me!"],
      ["Alles Gute zum Geburtstag!", "All good for the birthday!", "Geburtstagswunsch", "Happy birthday!", "n", "Alles Gute zum Geburtstag und viel Glück im neuen Lebensjahr!", "Happy birthday and all the best for the year ahead!"],
      ["Lass uns mal wieder treffen!", "Let’s meet again sometime!", "den Wunsch nach einem Treffen ausdrücken", "Let’s meet up again sometime!", "n", "Schön, dich zu sehen! Lass uns mal wieder treffen.", "Great to see you! Let’s meet up again sometime."],
      ["Fühl dich wie zu Hause!", "Feel as if at home!", "Gäste begrüßen", "Make yourself at home!", "n", "Komm rein und fühl dich wie zu Hause!", "Come in and make yourself at home!"],
      ["Viele liebe Grüße", "Many dear greetings", "Gruß am Ende einer privaten Nachricht", "Lots of love", "n", "Bis Sonntag! Viele liebe Grüße, deine Anna", "See you on Sunday! Lots of love, Anna"],
      ["Wie geht es deiner Familie?", "How goes it to your family?", "Interesse zeigen", "How’s your family?", "n", "Lange nicht gesehen! Wie geht es deiner Familie?", "Long time no see! How’s your family?"],
    ],
  },
};

// Flat list: { id, de, literal, meaning, en, register, theme, kind, example, exampleEn }
export const GEN_IDIOMS = Object.entries(DATA).flatMap(([theme, kinds]) =>
  Object.entries(kinds).flatMap(([k, rows]) => rows.map(r => ({
    id: idiomId(r[0]), de: r[0], literal: r[1], meaning: r[2], en: r[3], register: REG[r[4]] || r[4],
    theme, kind: KINDS[k], example: r[5], exampleEn: r[6],
  }))));

// "5 neue Ausdrücke": unseen items of the chosen theme and kind first, then the same kind from other
// themes, then other kinds of the same theme. `exclude` holds ids or German texts already shown.
export function pickIdioms(theme, kind, exclude = [], n = 5, rnd = Math.random) {
  const seen = new Set(exclude.map(x => String(x).toLowerCase()));
  const fresh = GEN_IDIOMS.filter(x => !seen.has(x.id) && !seen.has(x.de.toLowerCase()));
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const tiers = [
    fresh.filter(x => x.theme === theme && x.kind === kind),
    fresh.filter(x => x.theme !== theme && x.kind === kind),
    fresh.filter(x => x.theme === theme && x.kind !== kind),
  ];
  const out = [];
  for (const t of tiers) for (const x of shuffle(t)) { if (out.length >= n) break; out.push(x); }
  return { items: out, exact: Math.min(n, tiers[0].length), left: fresh.length - out.length };
}
