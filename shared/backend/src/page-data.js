// Word lists taken unchanged from the original Wortwerkstatt page. Both versions show them,
// and the data pipeline always includes these words.

export const SUGGEST = ['sich bewerben', 'verzichten', 'die Voraussetzung', 'berücksichtigen', 'sich auseinandersetzen', 'nachhaltig', 'Bescheid geben', 'die Herausforderung', 'umgehen', 'beantragen', 'sich durchsetzen', 'die Rücksicht', 'zuverlässig', 'sich verlassen', 'vorschlagen', 'die Vereinbarung', 'ausreichend', 'sich gewöhnen', 'abhängen', 'trotzdem', 'der Zusammenhang', 'überzeugen', 'die Ahnung', 'erledigen', 'to deal with', 'to postpone', 'sich beschweren', 'die Frist', 'auffallen', 'vermeiden'];

export const VERB_PREPS = [
  ['achten', 'auf + Akk'], ['sich ärgern', 'über + Akk'], ['sich auseinandersetzen', 'mit + Dat'], ['sich bedanken', 'bei + Dat / für + Akk'],
  ['sich beschäftigen', 'mit + Dat'], ['sich beschweren', 'bei + Dat / über + Akk'], ['bestehen', 'aus + Dat / auf + Dat'], ['sich bewerben', 'um + Akk / bei + Dat'],
  ['sich beziehen', 'auf + Akk'], ['denken', 'an + Akk'], ['sich eignen', 'für + Akk'], ['sich einsetzen', 'für + Akk'], ['sich entscheiden', 'für + Akk'],
  ['sich erinnern', 'an + Akk'], ['sich freuen', 'auf + Akk (Zukunft) / über + Akk'], ['sich gewöhnen', 'an + Akk'], ['es handelt sich', 'um + Akk'],
  ['hinweisen', 'auf + Akk'], ['sich interessieren', 'für + Akk'], ['sich konzentrieren', 'auf + Akk'], ['sich kümmern', 'um + Akk'], ['leiden', 'unter + Dat'],
  ['sorgen', 'für + Akk'], ['teilnehmen', 'an + Dat'], ['überzeugen', 'von + Dat'], ['sich verlassen', 'auf + Akk'], ['verzichten', 'auf + Akk'],
  ['sich vorbereiten', 'auf + Akk'], ['warten', 'auf + Akk'], ['zweifeln', 'an + Dat'], ['abhängen', 'von + Dat'], ['Angst haben', 'vor + Dat'],
  ['beitragen', 'zu + Dat'], ['führen', 'zu + Dat'], ['gehören', 'zu + Dat'], ['reagieren', 'auf + Akk'], ['sich unterhalten', 'mit + Dat / über + Akk'], ['sich wenden', 'an + Akk'],
];

// Verb-preposition pairs as data: { 'bewerben': [{prep:'um', case:'Akk'}, {prep:'bei', case:'Dat'}], … }
export function verbPrepMap() {
  const m = {};
  for (const [v, spec] of VERB_PREPS) {
    const key = v.replace(/^sich\s+/, '').replace(/^es\s+handelt\s+sich$/, 'handeln').replace(/^Angst haben$/, 'Angst');
    for (const part of spec.split('/')) {
      const mm = /^\s*([a-zäöüß]+)\s*\+\s*(Akk|Dat|Gen)\s*(\(([^)]+)\))?/.exec(part);
      if (mm) (m[key] ||= []).push({ prep: mm[1], case: mm[2], note: mm[4] || '' });
    }
  }
  return m;
}
