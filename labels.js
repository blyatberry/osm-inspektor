/* Deutsche Beschriftungen für OSM-Keys/Values + Icons.
   Unbekannte Keys/Values werden unverändert (roh) angezeigt. */

const KEY_LABELS = {
  'name':'Name', 'name:de':'Name (de)', 'name:en':'Name (en)', 'alt_name':'Alternativname',
  'old_name':'Früherer Name', 'short_name':'Kurzname', 'official_name':'Offizieller Name',
  'operator':'Betreiber', 'brand':'Marke', 'owner':'Eigentümer', 'ref':'Referenz/Nummer',
  'description':'Beschreibung', 'note':'Notiz', 'inscription':'Inschrift',

  'building':'Gebäudetyp', 'building:architecture':'Baustil',
  'roof:height':'Dachhöhe', 'landmark':'Landmarke', 'heritage:description':'Denkmaltyp',
  'construction:start_date':'Baubeginn', 'architect:wikipedia':'Architekt (Wikipedia)', 'building:part':'Gebäudeteil', 'building:use':'Gebäudenutzung',
  'building:levels':'Stockwerke (oberirdisch)', 'building:levels:underground':'Untergeschosse',
  'roof:levels':'Dachgeschosse', 'level':'Ebene', 'levels':'Stockwerke',
  'height':'Höhe', 'min_height':'Minimalhöhe', 'est_height':'Höhe (geschätzt)',
  'building:material':'Baumaterial', 'material':'Material',
  'roof:shape':'Dachform', 'roof:material':'Dachmaterial', 'roof:colour':'Dachfarbe',
  'building:colour':'Fassadenfarbe', 'building:flats':'Wohnungen', 'building:units':'Einheiten',
  'start_date':'Baujahr / Datum', 'construction_date':'Baujahr', 'demolished':'Abgerissen',
  'architect':'Architekt:in', 'heritage':'Denkmalschutz', 'heritage:operator':'Denkmalbehörde',
  'ref:bag':'Gebäude-ID', 'entrance':'Eingang', 'roof:orientation':'Dachausrichtung',

  'addr:street':'Straße', 'addr:housenumber':'Hausnummer', 'addr:postcode':'PLZ',
  'addr:city':'Ort', 'addr:suburb':'Stadtteil', 'addr:country':'Land',
  'addr:place':'Ortslage', 'addr:unit':'Einheit', 'addr:floor':'Etage',

  'amenity':'Einrichtung', 'shop':'Geschäft', 'office':'Büro', 'craft':'Handwerk',
  'tourism':'Tourismus', 'historic':'Historisch', 'leisure':'Freizeit', 'sport':'Sportart',
  'healthcare':'Gesundheit', 'emergency':'Notfall', 'club':'Verein', 'military':'Militär',
  'landuse':'Flächennutzung', 'natural':'Naturtyp', 'waterway':'Gewässer', 'water':'Gewässerart',
  'place':'Ortstyp', 'boundary':'Grenze', 'admin_level':'Verwaltungsebene',
  'man_made':'Bauwerk', 'power':'Energie', 'barrier':'Barriere', 'railway':'Bahn',
  'aeroway':'Flugverkehr', 'public_transport':'ÖPNV', 'route':'Route', 'aerialway':'Seilbahn',
  'geological':'Geologie', 'attraction':'Attraktion', 'playground':'Spielgerät',

  'highway':'Straße/Weg', 'surface':'Oberfläche', 'tracktype':'Wegqualität',
  'maxspeed':'Tempolimit', 'lanes':'Fahrspuren', 'oneway':'Einbahnstraße',
  'sidewalk':'Gehweg', 'cycleway':'Radweg', 'foot':'Fußgänger', 'bicycle':'Fahrrad',
  'motor_vehicle':'Kfz', 'horse':'Reiten', 'smoothness':'Befahrbarkeit', 'width':'Breite',
  'lit':'Beleuchtung', 'bridge':'Brücke', 'tunnel':'Tunnel', 'layer':'Ebene (Z)',
  'service':'Nebenstraßentyp', 'junction':'Knoten', 'traffic_calming':'Verkehrsberuhigung',
  'crossing':'Übergang', 'incline':'Steigung', 'segregated':'Getrennt',

  'opening_hours':'Öffnungszeiten', 'phone':'Telefon', 'contact:phone':'Telefon',
  'mobile':'Mobil', 'fax':'Fax', 'website':'Website', 'contact:website':'Website',
  'url':'URL', 'email':'E-Mail', 'contact:email':'E-Mail', 'facebook':'Facebook',
  'wikipedia':'Wikipedia', 'wikidata':'Wikidata', 'wikimedia_commons':'Commons',
  'image':'Bild', 'source':'Quelle', 'check_date':'Zuletzt geprüft', 'survey:date':'Erfasst am',

  'cuisine':'Küche', 'diet:vegetarian':'Vegetarisch', 'diet:vegan':'Vegan',
  'takeaway':'Zum Mitnehmen', 'delivery':'Lieferdienst', 'outdoor_seating':'Außenbereich',
  'smoking':'Rauchen', 'internet_access':'Internet', 'wifi':'WLAN', 'drive_through':'Drive-in',
  'capacity':'Kapazität', 'seats':'Sitzplätze', 'rooms':'Zimmer', 'beds':'Betten',
  'fee':'Gebühr', 'charge':'Preis', 'payment:cash':'Barzahlung', 'payment:cards':'Kartenzahlung',
  'access':'Zugang', 'private':'Privat', 'wheelchair':'Rollstuhlgerecht',
  'toilets:wheelchair':'WC barrierefrei', 'stroller':'Kinderwagen', 'dog':'Hunde',
  'parking':'Parkplatzart', 'covered':'Überdacht', 'indoor':'Innenbereich',
  'religion':'Religion', 'denomination':'Konfession',
  'operator:type':'Betreibertyp', 'ownership':'Eigentum', 'network':'Netz',
  'ele':'Höhe ü. NN', 'population':'Einwohner', 'population:date':'Einwohner (Stand)',
  'species':'Art', 'species:de':'Art (de)', 'genus':'Gattung', 'leaf_type':'Blatttyp',
  'leaf_cycle':'Belaubung', 'circumference':'Stammumfang', 'diameter_crown':'Kronendurchmesser',
  'crop':'Anbaukultur', 'trees':'Baumart', 'denotation':'Bedeutung',
  'voltage':'Spannung', 'frequency':'Frequenz', 'generator:source':'Energiequelle',
  'generator:output:electricity':'Leistung', 'substation':'Umspannwerk',
  'recycling_type':'Recyclingtyp', 'waste':'Abfallart', 'bin':'Behälter',
  'shelter':'Unterstand', 'bench':'Bank', 'colour':'Farbe', 'direction':'Ausrichtung',
  'tactile_paving':'Blindenleitsystem', 'kerb':'Bordstein', 'step_count':'Stufen',
  'handrail':'Handlauf', 'ramp':'Rampe', 'automatic_door':'Automatiktür',
  'fixme':'Zu korrigieren', 'todo':'Offene Aufgabe'
};

const VALUE_LABELS = {
  // Gebäude
  'yes':'ja', 'no':'nein', 'limited':'eingeschränkt', 'designated':'ausgewiesen',
  'house':'Wohnhaus', 'residential':'Wohngebäude', 'apartments':'Mehrfamilienhaus',
  'detached':'Einfamilienhaus', 'semidetached_house':'Doppelhaushälfte', 'terrace':'Reihenhaus',
  'commercial':'Gewerbe', 'retail':'Einzelhandel', 'industrial':'Industrie',
  'warehouse':'Lagerhalle', 'office':'Bürogebäude', 'garage':'Garage', 'garages':'Garagen',
  'roof':'Überdachung', 'shed':'Schuppen', 'hut':'Hütte', 'barn':'Scheune', 'farm':'Bauernhaus',
  'church':'Kirche', 'chapel':'Kapelle', 'cathedral':'Kathedrale', 'mosque':'Moschee',
  'synagogue':'Synagoge', 'school':'Schulgebäude', 'university':'Universitätsgebäude',
  'kindergarten':'Kindergarten', 'hospital':'Krankenhaus', 'hotel':'Hotel',
  'train_station':'Bahnhofsgebäude', 'civic':'Öffentliches Gebäude', 'public':'Öffentl. Gebäude',
  'gate':'Tor', 'monument':'Denkmal', 'memorial':'Gedenkstätte', 'attraction':'Attraktion',
  'artwork':'Kunstwerk', 'viewpoint':'Aussichtspunkt', 'information':'Information',
  'ruins':'Ruine', 'wayside_cross':'Wegkreuz', 'castle':'Burg/Schloss', 'tower':'Turm',
  'construction':'Im Bau', 'ruins':'Ruine', 'greenhouse':'Gewächshaus', 'carport':'Carport',
  'service':'Betriebsgebäude', 'bungalow':'Bungalow', 'dormitory':'Wohnheim',
  // Dachformen
  'flat':'Flachdach', 'gabled':'Satteldach', 'hipped':'Walmdach', 'pyramidal':'Zeltdach',
  'skillion':'Pultdach', 'half-hipped':'Krüppelwalmdach', 'gambrel':'Mansarddach',
  'round':'Runddach', 'dome':'Kuppel', 'onion':'Zwiebelturm', 'mansard':'Mansarddach',
  // Materialien
  'brick':'Ziegel', 'concrete':'Beton', 'wood':'Holz', 'stone':'Stein', 'glass':'Glas',
  'metal':'Metall', 'steel':'Stahl', 'plaster':'Putz', 'tile':'Ziegel/Fliese',
  'roof_tiles':'Dachziegel', 'slate':'Schiefer', 'copper':'Kupfer', 'thatch':'Reet',
  // Oberflächen
  'asphalt':'Asphalt', 'paved':'befestigt', 'unpaved':'unbefestigt', 'gravel':'Schotter',
  'ground':'Erdboden', 'grass':'Rasen', 'sand':'Sand', 'dirt':'Erde', 'compacted':'verdichtet',
  'paving_stones':'Pflastersteine', 'sett':'Kopfsteinpflaster', 'cobblestone':'Kopfsteinpflaster',
  'concrete:plates':'Betonplatten', 'fine_gravel':'Feinschotter', 'wood_chips':'Hackschnitzel',
  // Straßen
  'motorway':'Autobahn', 'trunk':'Schnellstraße', 'primary':'Bundesstraße',
  'secondary':'Landstraße', 'tertiary':'Kreisstraße', 'unclassified':'Nebenstraße',
  'living_street':'Verkehrsberuhigter Bereich', 'pedestrian':'Fußgängerzone',
  'footway':'Fußweg', 'path':'Pfad', 'cycleway':'Radweg', 'track':'Wirtschaftsweg',
  'steps':'Treppe', 'bridleway':'Reitweg', 'motorway_link':'Autobahnauffahrt',
  'primary_link':'Auffahrt (Bundesstr.)', 'secondary_link':'Auffahrt (Landstr.)',
  'crossing':'Übergang', 'traffic_signals':'Ampel', 'turning_circle':'Wendehammer',
  'bus_stop':'Bushaltestelle', 'street_lamp':'Straßenlaterne', 'stop':'Stoppschild',
  'give_way':'Vorfahrt gewähren', 'driveway':'Zufahrt', 'parking_aisle':'Parkplatzweg',
  'alley':'Gasse',
  // Amenity/Shop
  'restaurant':'Restaurant', 'cafe':'Café', 'fast_food':'Imbiss', 'bar':'Bar', 'pub':'Kneipe',
  'biergarten':'Biergarten', 'ice_cream':'Eisdiele', 'bakery':'Bäckerei',
  'pharmacy':'Apotheke', 'doctors':'Arztpraxis', 'dentist':'Zahnarzt', 'clinic':'Klinik',
  'bank':'Bank', 'atm':'Geldautomat', 'post_office':'Post', 'post_box':'Briefkasten',
  'police':'Polizei', 'fire_station':'Feuerwehr', 'townhall':'Rathaus', 'library':'Bibliothek',
  'theatre':'Theater', 'cinema':'Kino', 'museum':'Museum', 'toilets':'Toiletten',
  'drinking_water':'Trinkwasser', 'bench':'Sitzbank', 'waste_basket':'Abfalleimer',
  'recycling':'Recycling', 'parking':'Parkplatz', 'bicycle_parking':'Fahrradparkplatz',
  'fuel':'Tankstelle', 'charging_station':'Ladestation', 'car_wash':'Autowäsche',
  'place_of_worship':'Gotteshaus', 'community_centre':'Gemeindezentrum', 'shelter':'Unterstand',
  'supermarket':'Supermarkt', 'convenience':'Kiosk/Späti', 'butcher':'Metzgerei',
  'clothes':'Bekleidung', 'hairdresser':'Friseur', 'florist':'Blumenladen',
  'kiosk':'Kiosk', 'books':'Buchhandlung', 'car_repair':'Kfz-Werkstatt', 'optician':'Optiker',
  'doityourself':'Baumarkt', 'furniture':'Möbel', 'electronics':'Elektronik',
  // Natur / Nutzung
  'tree':'Baum', 'wood':'Wald', 'forest':'Wald', 'scrub':'Gebüsch', 'heath':'Heide',
  'meadow':'Wiese', 'grassland':'Grasland', 'water':'Wasserfläche', 'wetland':'Feuchtgebiet',
  'beach':'Strand', 'rock':'Fels', 'cliff':'Kliff', 'peak':'Gipfel', 'spring':'Quelle',
  'farmland':'Ackerland', 'farmyard':'Hofstelle', 'orchard':'Obstplantage',
  'vineyard':'Weinberg', 'allotments':'Kleingärten', 'cemetery':'Friedhof',
  'quarry':'Steinbruch', 'railway':'Bahnanlage', 'village_green':'Dorfanger',
  'recreation_ground':'Freizeitgelände', 'garden':'Garten', 'park':'Park',
  'playground':'Spielplatz', 'pitch':'Sportplatz', 'sports_centre':'Sportzentrum',
  'swimming_pool':'Schwimmbecken', 'nature_reserve':'Naturschutzgebiet',
  'river':'Fluss', 'stream':'Bach', 'canal':'Kanal', 'ditch':'Graben', 'drain':'Abfluss',
  'lake':'See', 'pond':'Teich', 'reservoir':'Stausee', 'basin':'Becken',
  // Sonstiges
  'administrative':'Verwaltungsgrenze', 'postal_code':'Postleitzahlgebiet',
  'low_emission_zone':'Umweltzone', 'political':'Wahlkreis/politisch',
  'timezone':'Zeitzone', 'traditional':'Traditionelles Gebiet',
  'physiogeographical':'Naturraum', 'protected_area':'Schutzgebiet',
  'multipolygon':'Multipolygon', 'route':'Route', 'site':'Objektgruppe',
  'square':'Platz', 'pedestrian_area':'Fußgängerbereich', 'common':'Allmende',
  'marketplace':'Marktplatz', 'courtyard':'Innenhof', 'traffic_island':'Verkehrsinsel',
  'private':'privat', 'permissive':'geduldet', 'customers':'Kunden', 'destination':'Anlieger',
  'public':'öffentlich', 'unknown':'unbekannt', 'multi-storey':'Parkhaus',
  'underground':'Tiefgarage', 'surface':'ebenerdig', 'rooftop':'Dachparkplatz',
  'christian':'Christlich', 'muslim':'Muslimisch', 'jewish':'Jüdisch',
  'catholic':'Katholisch', 'protestant':'Evangelisch', 'lutheran':'Lutherisch',
  'neoclassicism':'Klassizismus', 'baroque':'Barock', 'gothic':'Gotik',
  'renaissance':'Renaissance', 'modern':'Moderne', 'brutalist':'Brutalismus',
  'deciduous':'Laubbaum', 'evergreen':'Immergrün', 'broadleaved':'Laubbaum',
  'needleleaved':'Nadelbaum', 'mixed':'Mischwald'
};

/* Icon-Auswahl: [key, {value: icon}, Fallback] – erster Treffer gewinnt (Reihenfolge = Priorität) */
const ICON_RULES = [
  ['building', {church:'⛪', chapel:'⛪', cathedral:'⛪', mosque:'🕌', synagogue:'🕍',
      school:'🏫', university:'🎓', kindergarten:'🧸', hospital:'🏥', hotel:'🏨',
      apartments:'🏢', office:'🏢', commercial:'🏢', retail:'🏬', industrial:'🏭',
      warehouse:'🏭', house:'🏠', detached:'🏠', residential:'🏘️', terrace:'🏘️',
      garage:'🚗', garages:'🚗', train_station:'🚉', farm:'🚜', barn:'🚜',
      construction:'🚧', ruins:'🏚️', gate:'🚪'}, '🏢'],
  ['amenity', {restaurant:'🍽️', cafe:'☕', fast_food:'🍔', bar:'🍸', pub:'🍺',
      biergarten:'🍺', ice_cream:'🍦', pharmacy:'💊', doctors:'🩺', dentist:'🦷',
      hospital:'🏥', bank:'🏦', atm:'🏧', post_office:'📮', post_box:'📮',
      police:'🚓', fire_station:'🚒', townhall:'🏛️', library:'📚', theatre:'🎭',
      cinema:'🎬', school:'🏫', university:'🎓', kindergarten:'🧸', toilets:'🚻',
      drinking_water:'🚰', bench:'🪑', waste_basket:'🗑️', recycling:'♻️',
      parking:'🅿️', bicycle_parking:'🚲', fuel:'⛽', charging_station:'🔌',
      place_of_worship:'⛪', shelter:'🏕️', fountain:'⛲', clock:'🕐'}, '📍'],
  ['shop', {}, '🛒'],
  ['building:part', {}, '🧱'],
  ['tourism', {hotel:'🏨', museum:'🏛️', artwork:'🗿', viewpoint:'🔭',
      information:'ℹ️', attraction:'🎡', camp_site:'⛺', guest_house:'🛏️'}, '🧳'],
  ['historic', {}, '🏛️'],
  ['leisure', {park:'🌳', garden:'🌷', playground:'🛝', pitch:'⚽',
      sports_centre:'🏟️', swimming_pool:'🏊', fitness_centre:'🏋️', nature_reserve:'🌿'}, '🎯'],
  ['natural', {tree:'🌳', wood:'🌲', water:'💧', peak:'⛰️', rock:'🪨',
      beach:'🏖️', scrub:'🌿', spring:'💦', wetland:'🪷'}, '🌿'],
  ['waterway', {}, '💧'],
  ['highway', {bus_stop:'🚏', crossing:'🚸', traffic_signals:'🚦',
      street_lamp:'💡', steps:'🪜', footway:'🚶', path:'🥾', cycleway:'🚲'}, '🛣️'],
  ['railway', {station:'🚉', tram_stop:'🚊', level_crossing:'🚧'}, '🚆'],
  ['aeroway', {}, '✈️'],
  ['public_transport', {}, '🚏'],
  ['landuse', {forest:'🌲', farmland:'🌾', meadow:'🌱', residential:'🏘️',
      industrial:'🏭', commercial:'🏢', retail:'🏬', cemetery:'⚰️',
      allotments:'🥕', vineyard:'🍇', orchard:'🍎', grass:'🌱'}, '🗺️'],
  ['man_made', {tower:'🗼', water_tower:'🚰', chimney:'🏭', bridge:'🌉',
      mast:'📡', surveillance:'📷', street_cabinet:'🗄️'}, '🔧'],
  ['power', {}, '⚡'],
  ['barrier', {gate:'🚪', fence:'🚧', bollard:'🚧', wall:'🧱'}, '🚧'],
  ['office', {}, '💼'],
  ['craft', {}, '🔨'],
  ['healthcare', {}, '🩺'],
  ['emergency', {}, '🚨'],
  ['boundary', {}, '🗺️'],
  ['place', {city:'🏙️', town:'🏙️', village:'🏘️', hamlet:'🏘️',
      suburb:'🏙️', neighbourhood:'🏘️', island:'🏝️'}, '📌'],
  ['addr:housenumber', {}, '🏠'],
  ['name', {}, '🏷️']
];

/* Haupt-Tags: bestimmen Untertitel, Icon-Reihenfolge und ob ein Objekt "inhaltlich" etwas ist */
const MAIN_KEYS = ['building', 'building:part', 'amenity', 'shop', 'tourism', 'historic',
  'leisure', 'natural', 'landuse', 'highway', 'railway', 'waterway', 'man_made', 'power',
  'barrier', 'office', 'craft', 'healthcare', 'emergency', 'aeroway', 'public_transport',
  'place', 'boundary', 'route'];

/* Wie "key=yes" im Untertitel gelesen wird */
const YES_LABELS = { building: 'Gebäude', 'building:part': 'Gebäudeteil', bridge: 'Brücke',
  tunnel: 'Tunnel', barrier: 'Barriere', boundary: 'Grenze' };

function labelKey(k){ return KEY_LABELS[k] || k; }
function labelValue(k, v){
  if (k === 'name' || k.startsWith('name:') || k.startsWith('addr:')) return v;
  if (v.includes(';')) return v.split(';').map(x => VALUE_LABELS[x.trim()] || x.trim()).join(', ');
  return VALUE_LABELS[v] || v;
}
function iconFor(tags){
  for (const [k, map, def] of ICON_RULES) if (tags[k]) return map[tags[k]] || def;
  return '📄';
}
