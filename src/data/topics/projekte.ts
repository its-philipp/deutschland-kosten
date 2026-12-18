import type { TopicConfig, Money, EstimatorInput, EstimatorOption } from './types';

const urls = [
  "https://cdn.verbraucherzentrale.de/cdn/ff/-klZcF7dVT8SONOzv09fQ9tTIP9S1_kYfy5lJFd_6kA/1759925774/public/2025-10/verbraucherzeitung-4-2025-internet.pdf#page=3",
  "https://www.aroundhome.de/badezimmer/preise-kosten/",
  "https://baukostenradar.de/kosten/dachsanierung/frankfurt",
  "https://solarexperten-energie.de/preisstudie-photovoltaik-2026.html",
  "https://www.immobilienscout24.de/umzug/umzugskosten.html",
  "https://www.adac.de/rund-ums-fahrzeug/elektromobilitaet/laden/wallbox-kosten/",
  "https://www.co2online.de/energie-sparen/heizenergie-sparen/lueften-lueftungsanlagen-fenster/fenster-tauschen/"
];
const stand = '2026-12-18';
function menge(label:string, einheit:string, wert:number, max:number, min=1): EstimatorInput {
  return { id:'menge', label, einheit, min, max, step:1, default:wert };
}
// With only a published interval the UI hides the internal midpoint.
function preis(min:number, max:number, typ=(min+max)/2):Money { return {min,typ,max}; }
function je(p:Money) { return {kind:'proEinheit' as const, input:'menge', stufen:[{preis:p}]}; }
function projekt(i:number, slug:string, quelle:string, question:string, answer:string,
  input:EstimatorInput | null, optionen:[string,EstimatorOption['amount']][],
  tipp:string, frage:string, antwort:string):TopicConfig {
  return {
    slug, angebotsvergleich:true, vertical:i===4?'wohnen':'handwerk', question, title:question,
    description:answer, answer, exact:false, verified:true, updated:stand,
    kennzahl:i===0?'durchschnitt':i===3?undefined:'ohne-mitte',
    inputs:input?[input]:[],
    groups:[{ id:'umfang', kind:'single', label:'Leistungsumfang', defaults:['fall0'],
      options:optionen.map(([label,amount],n)=>({id:'fall'+n,label,amount})) }],
    assumptions:[tipp,frage+' '+antwort,'Die Spanne dient zur Orientierung. Regionale Lohnkosten und Arbeiten vor Ort können den Preis verändern.'],
    sources:[{label:quelle,url:urls[i],retrieved:stand}],
  };
}
export const projekte: TopicConfig[] = [
  projekt(0,'waermepumpe','Verbraucherzentrale · Angebotsauswertung 2025, Seite 3',
    'Was kostet eine Luft-Wasser-Wärmepumpe?',
    'Für ein Einfamilienhaus lagen die Angebote von 2025 zwischen 29.000 und 62.000 Euro. Ziehen Sie einen bereits zugesagten Zuschuss separat ab.',
    null,[['Gesamtangebot vor Förderung',preis(29000,62000,43000)]],
    'Lassen Sie Elektroarbeiten, Heizkörpertausch und Ausbau der alten Heizung einzeln ausweisen.',
    'Ist das eine Preisgarantie?', 'Die Spanne stammt aus konkreten Angeboten. Der Durchschnitt von 43.000 Euro ist kein Festpreis.'),
  projekt(1,'badsanierung','Aroundhome · Badsanierung mit Handwerkerkosten',
    'Was kostet die Sanierung eines Badezimmers?',
    'Eine Badsanierung kostet zur Orientierung 1.200 bis 3.500 Euro pro Quadratmeter. Mit der Bodenfläche schätzen Sie das Budget samt Handwerkerkosten.',
    menge('Bodenfläche','m²',8,40),[['Sanierung einschließlich Handwerk',je(preis(1200,3500))]],
    'Behalten Sie die Anschlüsse an ihrer Position und lassen Sie das Versetzen separat anbieten.',
    'Warum kann ein kleines Bad teurer sein?', 'Dusche, WC und Anschlüsse fallen auch bei kleiner Fläche an. Die lineare Rechnung ist dann besonders unsicher.'),
  projekt(2,'dachsanierung','Baukostenradar · Spalte Deutschland, ohne Frankfurter Standortfaktor',
    'Was kostet eine Dachsanierung?',
    'Eine Neueindeckung mit Lattung liegt bei 120 bis 250 Euro je Quadratmeter Dachfläche. Vergleichen Sie die Variante mit Aufsparrendämmung.',
    menge('Geneigte Dachfläche aller Dachseiten','m²',120,600),
    [['Neueindeckung mit Lattung',je(preis(120,250))],['Sanierung mit Aufsparrendämmung',je(preis(250,450))]],
    'Vergleichen Sie Gerüst, Entsorgung und Anschlüsse an Schornsteine in beiden Angeboten.',
    'Muss ich die Varianten addieren?', 'Nein. Die gedämmte Variante ist ein Gesamtansatz. Verwenden Sie die Dachfläche statt der Wohnfläche.'),
  projekt(3,'photovoltaik','Solarexperten · 218 Angebote bis 40 kWp ohne Speicher, 2026',
    'Was kostet Photovoltaik ohne Speicher?',
    'Bei 10 kWp liegt die mittlere Hälfte der Angebote ohne Speicher zwischen 14.490 und 19.650 Euro. Der Rechner berücksichtigt die Größenklasse.',
    menge('Anlagenleistung in ganzen kWp','kWp',10,40,4),
    [['Anlage mit Wechselrichter und Montage',{kind:'proEinheit', input:'menge', stufen:[
      {bis:9,preis:preis(1553,2251,2010)}, {bis:11,preis:preis(1449,1965,1698)},
      {bis:13,preis:preis(1292,1737,1487)}, {bis:16,preis:preis(1072,1532,1318)},
      {bis:21,preis:preis(1065,1383,1257)}, {preis:preis(877,1105,999)}]}]],
    'Vergleichen Sie Angebote gleicher Leistung ohne Speicher. Lassen Sie einen Batteriespeicher separat ausweisen.',
    'Warum springt der Betrag?', 'Die Quartile und der Median je kWp wechseln mit der Größenklasse. Ein Sprung bedeutet keinen garantierten Rabatt. Die Spanne zeigt die mittleren 50 Prozent der Angebote.'),
  projekt(4,'umzug','ImmoScout24 · Kalkulation nach Volumen und Strecke',
    'Was kostet ein Umzug mit Spedition?',
    'Für das Umzugsgut fallen ungefähr 20 bis 25 Euro je Kubikmeter und für die Strecke 0,70 bis 0,80 Euro je gefahrenem Kilometer an.',
    menge('Volumen des Umzugsguts','m³',30,150),
    [['Volumen und Fahrt',{kind:'summe',teile:[je(preis(20,25)),{kind:'proEinheit',input:'km',stufen:[{preis:preis(0.7,0.8)}]}]}]],
    'Sortieren Sie vor dem Angebot aus und klären Sie, ob Anfahrt und Rückfahrt mitgerechnet werden.',
    'Was kommt dazu?', 'Die Rechnung umfasst nur Volumen und gefahrene Kilometer. Einpacken, Möbelmontage, lange Tragewege und Halteverbote separat anfragen.'),
  projekt(5,'wallbox-installation','ADAC · Installation im Einfamilienhaus',
    'Was kostet die Installation einer Wallbox?',
    'Die Installation im Einfamilienhaus kostet etwa 500 bis 3.000 Euro ohne Wallbox. Bei kurzen Leitungen und freiem Zählerplatz ist oft weniger Aufwand nötig.',
    null,[['Aufwand noch unbekannt',preis(500,3000)],['Direkt am modernen Schrank, unter fünf Meter Kabel',preis(500,800)],['Zehn bis zwanzig Meter Kabel und kleinere Anpassungen',preis(800,1500)]],
    'Bitten Sie den Fachbetrieb um getrennte Preise für Kabelweg und Änderungen am Zählerschrank.',
    'Ist die Ladestation enthalten?', 'Nein. Addieren Sie den Gerätepreis und prüfen Sie, ob Tiefbau im Angebot enthalten ist.'),
  projekt(6,'fenstertausch','co2online · Standardfenster samt Einbau',
    'Was kostet es, Fenster auszutauschen?',
    'Ein Standardfenster kostet inklusive Einbau etwa 500 bis 1.500 Euro. Mit der Anzahl vergleichbarer Fenster erhalten Sie die Spanne für das ganze Vorhaben.',
    menge('Anzahl der Standardfenster','Stück',6,60),
    [['Standardfenster mit Montage',je(preis(500,1500))]],
    'Lassen Sie Ausbau und Entsorgung der alten Fenster sowie Arbeiten an den Laibungen getrennt aufführen.',
    'Gilt der Stückpreis für Terrassentüren?', 'Nein. Bodentiefe Elemente und Sondermaße sollten Sie gesondert kalkulieren.'),
];
projekte[4].inputs!.push({...menge('Gefahrene Strecke','km',20,3000,0),id:'km'});
