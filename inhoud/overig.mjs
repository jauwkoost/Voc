// Losse gebeurtenissen op de tijdlijn, naast de slagen en verhalen
export const keerpunten = [
  [1602, 'Oprichting van de VOC', 'Zes kamers gaan samen in één compagnie met het alleenrecht op de handel met Azië.', '/voc'],
  [1609, 'Twaalfjarig Bestand', 'Spanje en de Republiek leggen de wapens twaalf jaar neer.'],
  [1619, 'Batavia', 'Jan Pieterszoon Coen verovert Jayakarta en sticht er het hoofdkwartier van de VOC.', '/handelsposten'],
  [1621, 'Oprichting van de WIC', 'De West-Indische Compagnie krijgt het monopolie op handel en kaapvaart rond de Atlantische Oceaan.'],
  [1648, 'Vrede van Münster', 'Na tachtig jaar oorlog erkent Spanje de Republiek als onafhankelijke staat.'],
  [1651, 'Acte van Navigatie', 'Engeland weert Nederlandse vrachtvaarders. Een jaar later is het oorlog.'],
  [1652, 'De Kaap', 'Jan van Riebeeck sticht een verversingspost aan de Tafelbaai.', '/handelsposten'],
  [1667, 'Vrede van Breda', 'Vijf weken na Chatham tekent Engeland de vrede. De Republiek houdt Suriname, Engeland houdt Nieuw-Nederland.'],
  [1672, 'Het Rampjaar', 'Engeland, Frankrijk, Münster en Keulen vallen tegelijk aan. In Den Haag worden Johan en Cornelis de Witt vermoord.'],
  [1674, 'Vrede van Westminster', 'Engeland stapt uit de oorlog.'],
  [1676, 'De dood van De Ruyter', 'Hij sterft bij Syracuse aan zijn verwondingen en wordt een jaar later in Amsterdam begraven.', '/zeeheld/michiel-de-ruyter'],
  [1799, 'Einde van de VOC', 'Op de laatste dag van het jaar houdt de compagnie op te bestaan. De staat neemt de schulden over.', '/voc'],
];

export const perioden = [
  [1590, 1648, 'Tegen Spanje en Portugal', 'De Republiek vecht zich vrij en vindt de weg naar Azië.'],
  [1649, 1675, 'Tegen Engeland', 'Drie oorlogen om de zee en de handel, met Chatham als hoogtepunt.'],
  [1676, 1800, 'De nadagen', 'Na De Ruyter blijft de Republiek rijk, maar de grootste jaren zijn voorbij.'],
];

export const schepen = [
  ['Spiegelretourschip', 'De grote vrachtvaarder tussen Nederland en Azië, tot ruim 45 meter lang. Genoemd naar de platte, versierde achterkant: de spiegel. Aan boord gingen vracht, soldaten, matrozen en passagiers, samen al gauw driehonderd mensen.', 'Vaart op Azië'],
  ['Fluitschip', 'Rond 1595 in Hoorn bedacht. Een lange, bolle romp met een smal dek en eenvoudig tuig. Er kon veel in en er was weinig bemanning nodig. De Sonttol werd lang mede naar de breedte van het dek berekend, dus een smal dek scheelde geld.', 'Vrachtvaart in Europa'],
  ['Jacht en pinas', 'Snelle, slanke schepen voor verkenning, berichten en escorte. Met een jacht, de Duyfken, brachten Nederlanders in 1606 als eerste Europeanen een stuk van de Australische kust in kaart.', 'Verkenning'],
  ['Linieschip', 'Het zware oorlogsschip van de admiraliteiten, met twee dekken vol geschut. De Zeven Provinciën van De Ruyter had er tachtig. Deze schepen waren van de staat, niet van de VOC.', 'Oorlog'],
  ['Fregat', 'Lichter en sneller dan een linieschip. Geschikt om konvooien te begeleiden, te verkennen en op kapers te jagen.', 'Konvooi en verkenning'],
  ['Brander', 'Een oud schip vol teer, hars en stro. De bemanning zette koers op de vijand, stak de boel aan en ging op het laatste moment in een sloep. Bij Chatham het belangrijkste wapen.', 'Oorlog'],
  ['Hoeker en hekboot', 'Ronde, stevige schepen voor de vaart tussen de posten in Azië.', 'Vaart binnen Azië'],
  ['Galjoot', 'Klein en ondiep, daardoor handig als boodschapper. Willem van de Velde zat met tekenpapier in een galjoot tussen de vloten om zeeslagen vast te leggen.', 'Berichten'],
];

// [naam, gebied, jaren, tekst, lengtegraad, breedtegraad, compagnie]
export const posten = [
  ['Amsterdam', 'De Republiek', 'Thuishaven', 'Hier zat de grootste kamer van de VOC. Van de rede van Texel vertrokken de schepen.', 4.9, 52.4, 'thuis'],
  ['Kaap de Goede Hoop', 'Afrika', '1652 - 1795', 'Halverwege de reis. Jan van Riebeeck begon er een tuin en een fort, zodat de schepen vers water en eten konden innemen. De post groeide uit tot een kolonie.', 18.4, -33.9, 'voc'],
  ['Mauritius', 'Afrika', '1638 - 1710', 'Tussenstation in de Indische Oceaan, twee keer bewoond en twee keer verlaten. In deze tijd stierf de dodo uit.', 57.5, -20.3, 'voc'],
  ['Mokka', 'Westen van Azië', 'Vanaf 1620', 'Haven in Jemen waar de VOC koffie inkocht.', 43.2, 13.3, 'voc'],
  ['Gamron', 'Westen van Azië', '1623 - 1759', 'Nu Bandar Abbas in Iran. Hier kwam Perzische zijde vandaan.', 56.3, 27.2, 'voc'],
  ['Suratte', 'India', '1616 - 1795', 'Drukke handelsstad in Gujarat. Goed voor katoen en indigo.', 72.8, 21.2, 'voc'],
  ['Cochin', 'India', '1663 - 1795', 'Veroverd op de Portugezen. Middelpunt van de peperhandel aan de kust van Malabar.', 76.2, 9.9, 'voc'],
  ['Paliacatta', 'India', '1610 - 1781', 'Hoofdkantoor aan de kust van Coromandel, waar het fijnste katoen werd gemaakt.', 80.3, 13.4, 'voc'],
  ['Hougly', 'India', '1635 - 1795', 'Kantoor in Bengalen. Zijde, salpeter en opium.', 88.4, 22.9, 'voc'],
  ['Colombo', 'Ceylon', '1656 - 1796', 'Veroverd op de Portugezen na een beleg van zeven maanden. Ceylon was de bron van kaneel.', 79.9, 6.9, 'voc'],
  ['Malakka', 'Zuidoost-Azië', '1641 - 1795', 'Wie Malakka had, beheerste de zeestraat tussen India en China.', 102.2, 2.2, 'voc'],
  ['Padang', 'Zuidoost-Azië', 'Vanaf 1663', 'Peper en goud van de westkust van Sumatra.', 100.4, -0.9, 'voc'],
  ['Batavia', 'Zuidoost-Azië', '1619 - 1799', 'Het hoofdkwartier, nu Jakarta. Hier zat de gouverneur-generaal en kwamen alle vloten, goederen en brieven samen.', 106.8, -6.1, 'voc'],
  ['Makassar', 'Zuidoost-Azië', 'Vanaf 1667', 'Na een zware oorlog tegen sultan Hasanuddin kreeg de VOC hier haar monopolie.', 119.4, -5.1, 'voc'],
  ['Ambon', 'Molukken', 'Vanaf 1605', 'De eerste vaste post van de VOC in Azië, en het centrum van de teelt van kruidnagel.', 128.2, -3.7, 'voc'],
  ['Ternate', 'Molukken', 'Vanaf 1607', 'Kruidnageleiland met een eigen sultan, met wie de VOC verdragen sloot.', 127.4, 0.8, 'voc'],
  ['Banda', 'Molukken', 'Vanaf 1609', 'De enige plek ter wereld met nootmuskaat. In 1621 veroverde Coen de eilanden met geweld. Van de naar schatting 15.000 bewoners bleven er maar weinig over: de rest werd gedood, verhongerde, vluchtte of werd weggevoerd.', 129.9, -4.5, 'voc'],
  ['Fort Zeelandia', 'Oost-Azië', '1624 - 1662', 'Post op Formosa, nu Taiwan, voor de handel met China. Verloren aan Zheng Chenggong, in Nederland Coxinga genoemd.', 120.2, 23.0, 'voc'],
  ['Kanton', 'Oost-Azië', '18e eeuw', 'Hier kocht de VOC thee, porselein en zijde.', 113.3, 23.1, 'voc'],
  ['Deshima', 'Oost-Azië', '1641 - 1799', 'Een kunstmatig eilandje bij Nagasaki. Ruim twee eeuwen waren Nederlanders de enige Europeanen die met Japan mochten handelen.', 129.9, 32.7, 'voc'],
  ['Nieuw-Amsterdam', 'Amerika', '1625 - 1664', 'Bevervellen aan de Hudson. Nu heet het New York.', -74.0, 40.7, 'wic'],
  ['Curaçao', 'Amerika', 'Vanaf 1634', 'Natuurlijke haven bij Venezuela. Werd een groot centrum van de slavenhandel.', -69.0, 12.2, 'wic'],
  ['Paramaribo', 'Amerika', 'Vanaf 1667', 'Suriname werd in 1667 door Zeeuwen veroverd. Suiker, koffie en cacao werden verbouwd door mensen in slavernij.', -55.2, 5.8, 'wic'],
  ['Recife', 'Amerika', '1630 - 1654', 'Hoofdplaats van Nederlands-Brazilië, onder Johan Maurits van Nassau.', -34.9, -8.0, 'wic'],
  ['Elmina', 'Afrika', '1637 - 1872', 'Fort aan de Goudkust, nu Ghana. Eerst voor goud, daarna vooral voor de handel in mensen.', -1.3, 5.1, 'wic'],
];

// Vaarroutes als [lengtegraad, breedtegraad]
export const routes = [
  ['voc', [[4.9, 52.4], [2, 51], [-6, 48.5], [-13, 40], [-20, 28], [-25, 15], [-25, 2], [-30, -12], [-26, -26], [-8, -35], [10, -36], [18.4, -33.9]]],
  ['voc', [[18.4, -33.9], [24, -38], [45, -39.5], [70, -38], [88, -32], [98, -20], [104, -9], [106.8, -6.1]]],
  ['voc', [[106.8, -6.1], [107, 2], [110, 10], [115, 17], [120.2, 23], [125, 29], [129.9, 32.7]]],
  ['voc', [[106.8, -6.1], [113, -5.5], [119.4, -5.1], [125, -5.5], [129.9, -4.5]]],
  ['voc', [[106.8, -6.1], [105, 0], [102.2, 2.2], [96, 6], [88, 5.5], [79.9, 6.9], [76.2, 9.9], [72.8, 21.2]]],
  ['wic', [[4.9, 52.4], [2, 51], [-6, 48.5], [-25, 45], [-50, 42], [-74, 40.7]]],
  ['wic', [[-6, 48.5], [-13, 38], [-19, 20], [-17, 10], [-9, 3], [-1.3, 5.1]]],
  ['wic', [[-1.3, 5.1], [-12, 0], [-30, 4], [-45, 8], [-55.2, 5.8]]],
  ['wic', [[-45, 8], [-60, 12.5], [-69, 12.2]]],
  ['wic', [[-12, 0], [-25, -5], [-34.9, -8]]],
];
