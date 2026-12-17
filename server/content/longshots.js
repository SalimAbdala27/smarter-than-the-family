'use strict';
// Longshots: any correct answer scores, but the rarer it is, the further out you shoot from.
// Each answer is "Name|alias|alias": tier, where tier 1 is the obvious one (a 6-yard tap-in)
// and tier 5 is the one nobody says (a 100-yard keeper's goal).
// `people: true` lets a surname on its own count (e.g. "Saka" for Bukayo Saka) when it's unambiguous.
// Answers not on the list can still be allowed by the host on the replay screen (they count as long range).

module.exports = [
  // ---------------------------------------------------------------- ⚽ FOOTBALL (2010s to now)
  { pack: 'football', q: 'Name a Premier League Golden Boot winner since 2010', people: true, a: {
    'Mohamed Salah|Mo Salah': 1, 'Harry Kane': 1, 'Erling Haaland': 1, 'Jamie Vardy': 2, 'Son Heung-min|Heung-min Son|Sonny': 2, 'Luis Suárez': 2,
    'Sergio Agüero|Aguero': 2, 'Robin van Persie|RVP|Van Persie': 3, 'Pierre-Emerick Aubameyang|Aubameyang|Auba': 3, 'Sadio Mané': 3,
    'Dimitar Berbatov': 4, 'Carlos Tevez': 4 } },
  { pack: 'football', q: 'Name a club in the 2025/26 Premier League', a: {
    'Arsenal': 1, 'Liverpool': 1, 'Manchester City|Man City|City': 1, 'Manchester United|Man United|Man Utd|United': 1, 'Chelsea': 1,
    'Tottenham Hotspur|Tottenham|Spurs': 1, 'Newcastle United|Newcastle': 2, 'Aston Villa|Villa': 2, 'West Ham United|West Ham': 2, 'Everton': 2,
    'Brighton & Hove Albion|Brighton': 3, 'Crystal Palace|Palace': 3, 'Fulham': 3, 'Brentford': 3, 'Wolverhampton Wanderers|Wolves': 3,
    'Nottingham Forest|Forest|Nottm Forest': 3, 'AFC Bournemouth|Bournemouth': 3, 'Leeds United|Leeds': 3, 'Burnley': 4, 'Sunderland': 4 } },
  { pack: 'football', q: 'Name a club that has won the Champions League since 2010', a: {
    'Real Madrid': 1, 'Barcelona|Barca': 1, 'Liverpool': 1, 'Manchester City|Man City': 1, 'Chelsea': 2, 'Bayern Munich|Bayern': 2,
    'Paris Saint-Germain|PSG|Paris SG': 3, 'Inter Milan|Inter|Internazionale': 4 } },
  { pack: 'football', q: 'Name an England player who scored at Euro 2024', people: true, a: {
    'Harry Kane': 1, 'Jude Bellingham': 1, 'Bukayo Saka': 2, 'Cole Palmer': 3, 'Ollie Watkins': 3 } },
  { pack: 'football', q: 'Name a club that has won the Premier League', a: {
    'Manchester United|Man United|Man Utd': 1, 'Manchester City|Man City': 1, 'Chelsea': 1, 'Liverpool': 1, 'Arsenal': 2,
    'Leicester City|Leicester': 3, 'Blackburn Rovers|Blackburn': 5 } },
  { pack: 'football', q: 'Name a manager who has won the Premier League', people: true, a: {
    'Sir Alex Ferguson|Alex Ferguson|Fergie': 1, 'Pep Guardiola': 1, 'Jürgen Klopp|Jurgen Klopp': 1, 'José Mourinho|Jose Mourinho': 1, 'Arsène Wenger|Arsene Wenger': 1,
    'Arne Slot': 2, 'Antonio Conte': 2, 'Carlo Ancelotti': 2, 'Roberto Mancini': 2, 'Claudio Ranieri': 3, 'Manuel Pellegrini': 3, 'Kenny Dalglish': 4 } },
  { pack: 'football', q: 'Name someone who has managed Chelsea since 2010 (caretakers count)', people: true, a: {
    'José Mourinho|Jose Mourinho': 1, 'Frank Lampard': 1, 'Thomas Tuchel': 1, 'Antonio Conte': 2, 'Graham Potter': 2, 'Mauricio Pochettino|Poch': 2,
    'Enzo Maresca': 2, 'Maurizio Sarri': 3, 'Roberto Di Matteo|Di Matteo|RDM': 3, 'Rafael Benítez|Rafa Benitez|Rafa': 3, 'Carlo Ancelotti': 3,
    'André Villas-Boas|Andre Villas-Boas|AVB|Villas-Boas': 4, 'Guus Hiddink': 4, 'Liam Rosenior': 4, 'Bruno Saltor': 5 } },
  { pack: 'football', q: "Name a men's Ballon d'Or winner since 2008", people: true, a: {
    'Lionel Messi|Leo Messi': 1, 'Cristiano Ronaldo|Ronaldo|CR7': 1, 'Luka Modrić|Luka Modric': 3, 'Karim Benzema': 3, 'Rodri|Rodrigo Hernández': 3, 'Ousmane Dembélé|Ousmane Dembele': 4 } },
  { pack: 'football', q: "Name a country that has won the men's World Cup", a: {
    'Brazil': 1, 'Germany|West Germany': 1, 'Argentina': 1, 'France': 1, 'Italy': 2, 'Spain': 2, 'England': 2, 'Uruguay': 5 } },
  { pack: 'football', q: "Name a country that has won the men's Euros", a: {
    'Spain': 1, 'Germany|West Germany': 1, 'Italy': 2, 'France': 2, 'Portugal': 2, 'Netherlands|Holland': 3, 'Greece': 3, 'Denmark': 4,
    'Soviet Union|USSR': 5, 'Czechoslovakia': 5 } },
  { pack: 'football', q: 'Name an England manager since 2000 (caretakers count)', people: true, a: {
    'Gareth Southgate': 1, 'Thomas Tuchel': 1, 'Roy Hodgson': 2, 'Fabio Capello': 2, 'Sven-Göran Eriksson|Sven Goran Eriksson|Sven': 2,
    'Steve McClaren': 3, 'Sam Allardyce|Big Sam': 3, 'Lee Carsley': 4, 'Stuart Pearce': 5, 'Peter Taylor': 5 } },
  { pack: 'football', q: 'Name a club Cristiano Ronaldo has played for', a: {
    'Manchester United|Man United|Man Utd': 1, 'Real Madrid': 1, 'Juventus|Juve': 2, 'Al-Nassr|Al Nassr': 2, 'Sporting Lisbon|Sporting|Sporting CP': 4 } },
  { pack: 'football', q: 'Name a club Zlatan Ibrahimović played for', a: {
    'Paris Saint-Germain|PSG': 1, 'Manchester United|Man United|Man Utd': 2, 'AC Milan|Milan': 2, 'Barcelona|Barca': 2, 'Inter Milan|Inter': 3,
    'Juventus|Juve': 3, 'Ajax': 3, 'LA Galaxy|Galaxy': 4, 'Malmö|Malmo': 5 } },
  { pack: 'football', q: 'Name a club Romelu Lukaku has played for', a: {
    'Chelsea': 1, 'Manchester United|Man United|Man Utd': 1, 'Everton': 2, 'Inter Milan|Inter': 2, 'Roma|AS Roma': 3, 'Napoli': 3,
    'West Bromwich Albion|West Brom': 4, 'Anderlecht': 4 } },
  { pack: 'football', q: 'Name a club José Mourinho has managed', a: {
    'Chelsea': 1, 'Manchester United|Man United|Man Utd': 1, 'Real Madrid': 1, 'Tottenham Hotspur|Tottenham|Spurs': 2, 'Inter Milan|Inter': 2,
    'Porto|FC Porto': 2, 'Roma|AS Roma': 3, 'Fenerbahçe|Fenerbahce': 4, 'Benfica': 4, 'União de Leiria|Uniao de Leiria|Leiria': 5 } },
  { pack: 'football', q: "Name a PFA Players' Player of the Year since 2015", people: true, a: {
    'Mohamed Salah|Mo Salah': 1, 'Kevin De Bruyne|KDB|De Bruyne': 1, 'Erling Haaland': 2, 'Virgil van Dijk|VVD|Van Dijk': 2, 'Eden Hazard': 2,
    'Phil Foden': 3, "N'Golo Kanté|N'Golo Kante|Kante": 3, 'Riyad Mahrez': 4 } },
  { pack: 'football', q: 'Name a city that has hosted a Champions League final since 2010', a: {
    'London|Wembley': 1, 'Istanbul': 2, 'Madrid': 2, 'Paris': 2, 'Lisbon': 2, 'Munich': 3, 'Kyiv|Kiev': 3, 'Cardiff': 3, 'Berlin': 4, 'Porto': 4, 'Milan': 4 } },
  { pack: 'football', q: 'Name a club Erling Haaland has played for', a: {
    'Manchester City|Man City': 1, 'Borussia Dortmund|Dortmund|BVB': 1, 'Red Bull Salzburg|Salzburg': 2, 'Molde': 3, 'Bryne': 5 } },
  { pack: 'football', q: 'Name a club Harry Kane has played for (loans count)', a: {
    'Tottenham Hotspur|Tottenham|Spurs': 1, 'Bayern Munich|Bayern': 1, 'Leicester City|Leicester': 4, 'Millwall': 4, 'Norwich City|Norwich': 4, 'Leyton Orient|Orient': 4 } },
  { pack: 'football', q: 'Name a club Raheem Sterling has played for (loans count)', a: {
    'Liverpool': 1, 'Manchester City|Man City': 1, 'Chelsea': 1, 'Arsenal': 3 } },
  { pack: 'football', q: 'Name a club Jack Grealish has played for (loans count)', a: {
    'Aston Villa|Villa': 1, 'Manchester City|Man City': 1, 'Everton': 2, 'Notts County': 5 } },
  { pack: 'football', q: 'Name a player who has played for both Arsenal and Chelsea', people: true, a: {
    'Ashley Cole': 1, 'Cesc Fàbregas|Cesc Fabregas|Cesc': 1, 'Olivier Giroud': 1, 'Petr Čech|Petr Cech': 1, 'David Luiz': 1, 'Jorginho': 1, 'Kai Havertz': 1,
    'Raheem Sterling': 2, 'Pierre-Emerick Aubameyang|Aubameyang|Auba': 2, 'William Gallas': 2, 'Nicolas Anelka': 3, 'Emmanuel Petit': 4,
    'Lassana Diarra': 4, 'Yossi Benayoun': 4 } },
  { pack: 'football', q: 'Name a club Jadon Sancho has played for (loans count)', a: {
    'Manchester United|Man United|Man Utd': 1, 'Borussia Dortmund|Dortmund|BVB': 1, 'Chelsea': 2, 'Aston Villa|Villa': 3 } },
  { pack: 'football', q: 'Name a Premier League club Danny Welbeck has played for (loans count)', a: {
    'Manchester United|Man United|Man Utd': 1, 'Arsenal': 1, 'Brighton & Hove Albion|Brighton': 1, 'Watford': 3, 'Sunderland': 4 } },

  // ---------------------------------------------------------------- 📱 POP CULTURE & MORE
  { pack: 'culture', q: 'Name a member of One Direction', people: true, a: {
    'Harry Styles|Harry': 1, 'Zayn Malik|Zayn': 1, 'Niall Horan|Niall': 2, 'Louis Tomlinson|Louis': 2, 'Liam Payne|Liam': 2 } },
  { pack: 'culture', q: 'Name a member of Little Mix', people: true, a: {
    'Perrie Edwards|Perrie': 1, 'Jesy Nelson|Jesy': 2, 'Leigh-Anne Pinnock|Leigh-Anne|Leigh Anne': 2, 'Jade Thirlwall|Jade': 2 } },
  { pack: 'culture', q: 'Name a member of the Sidemen', a: {
    'KSI|JJ|Olajide Olatunji': 1, 'Miniminter|Simon|Simon Minter|Mini': 2, 'Behzinga|Ethan|Ethan Payne|Behz': 2, 'W2S|Harry|Wroetoshaw|Harry Lewis': 2,
    'Zerkaa|Josh|Josh Bradley': 3, 'TBJZL|Tobi|Tobi Brown|Tobjizzle': 3, 'Vikkstar123|Vikkstar|Vik|Vikram Barn': 3 } },
  { pack: 'culture', q: 'Name a Taylor Swift studio album', a: {
    '1989': 1, 'Reputation': 1, 'Folklore': 1, 'Midnights': 1, 'Red': 2, 'Lover': 2, 'Fearless': 2, 'The Tortured Poets Department|TTPD|Tortured Poets Department|Tortured Poets': 2,
    'The Life of a Showgirl|Life of a Showgirl|Showgirl': 2, 'Evermore': 3, 'Speak Now': 3, 'Taylor Swift|Debut': 5 } },
  { pack: 'culture', q: 'Name a Drake album or mixtape', a: {
    'Views': 1, 'Scorpion': 1, 'Take Care': 2, 'Certified Lover Boy|CLB': 2, 'Nothing Was the Same|NWTS': 3, 'Her Loss': 3, 'For All the Dogs': 3,
    'Thank Me Later': 4, 'Honestly, Nevermind|Honestly Nevermind': 4, "If You're Reading This It's Too Late|IYRTITL": 4, 'More Life': 4,
    'Some Sexy Songs 4 U': 4, 'Dark Lane Demo Tapes': 5, 'What a Time to Be Alive': 5, 'So Far Gone': 5 } },
  { pack: 'culture', q: 'Name someone who has won Love Island UK (All Stars counts)', people: true, a: {
    'Dani Dyer': 1, 'Ekin-Su Cülcüloğlu|Ekin-Su|Ekin Su': 1, 'Davide Sanclimenti|Davide': 1, 'Jack Fincham': 2, 'Kem Cetinay|Kem': 2, 'Amber Gill': 2,
    'Greg O\'Shea': 2, 'Millie Court|Millie': 2, 'Liam Reardon': 2, 'Amber Davies': 3, 'Paige Turley': 3, 'Finley Tapp|Finn Tapp': 3,
    'Jess Harding': 3, 'Sammy Root': 3, 'Kai Fagan': 3, 'Sanam Harrinanan|Sanam': 3, 'Molly Smith': 3, 'Tom Clare': 3, 'Gabby Allen': 3,
    'Toni Laites': 3, 'Mimii Ngulube|Mimii': 4, 'Josh Oyinsan': 4, 'Cach Mercer': 4, 'Casey O\'Gorman': 4, 'Cara De La Hoyde': 4,
    'Nathan Massey': 4, 'Jess Hayes': 5, 'Max Morley': 5 } },
  { pack: 'culture', q: 'Name a character from Stranger Things', a: {
    'Eleven|El': 1, 'Dustin|Dustin Henderson': 1, 'Mike|Mike Wheeler': 1, 'Lucas|Lucas Sinclair': 2, 'Will|Will Byers': 1, 'Steve|Steve Harrington': 1,
    'Max|Max Mayfield': 2, 'Hopper|Jim Hopper': 2, 'Joyce|Joyce Byers': 2, 'Nancy|Nancy Wheeler': 2, 'Jonathan|Jonathan Byers': 3,
    'Eddie|Eddie Munson': 2, 'Robin|Robin Buckley': 3, 'Vecna|Henry Creel|One': 2, 'Billy|Billy Hargrove': 3, 'Erica|Erica Sinclair': 4,
    'Murray|Murray Bauman': 4, 'Argyle': 4, 'Barb|Barbara Holland': 3, 'Bob|Bob Newby': 4, 'Dr Brenner|Brenner|Papa': 4, 'Holly|Holly Wheeler': 5, 'Karen|Karen Wheeler': 5 } },
  { pack: 'culture', q: 'Name a character from Gavin & Stacey', a: {
    'Gavin': 1, 'Stacey': 1, 'Smithy|Neil Smith': 1, 'Nessa|Vanessa': 1, 'Bryn|Uncle Bryn': 1, 'Pam': 2, 'Mick': 2, 'Gwen': 2, 'Dawn': 3, 'Pete': 3,
    'Doris': 3, 'Jason': 3, 'Neil the Baby|Neil': 3, 'Rudi': 4, 'Cath': 4, 'Dave Coaches|Dave': 2, 'Sonia': 5, 'Seth': 5, 'Budgie': 4 } },
  { pack: 'culture', q: 'Name a country that has won Eurovision since 2010', a: {
    'Sweden': 1, 'Ukraine': 1, 'Italy': 2, 'Netherlands|Holland': 2, 'Switzerland': 2, 'Israel': 2, 'Austria': 2, 'Portugal': 3, 'Denmark': 3,
    'Germany': 3, 'Azerbaijan': 4 } },
  { pack: 'culture', q: 'Name an actor who has played James Bond in an Eon film', people: true, a: {
    'Daniel Craig': 1, 'Sean Connery': 1, 'Pierce Brosnan': 1, 'Roger Moore': 2, 'Timothy Dalton': 3, 'George Lazenby': 4 } },
  { pack: 'culture', q: 'Name a Kardashian or Jenner sibling', a: {
    'Kim|Kim Kardashian': 1, 'Kylie|Kylie Jenner': 1, 'Khloé|Khloe|Khloé Kardashian': 1, 'Kendall|Kendall Jenner': 1, 'Kourtney|Kourtney Kardashian': 2,
    'Rob|Rob Kardashian': 3 } },
  { pack: 'culture', q: 'Name an app or product owned by Meta', a: {
    'Instagram|Insta': 1, 'WhatsApp': 1, 'Facebook': 1, 'Messenger|Facebook Messenger': 2, 'Threads': 2, 'Quest|Meta Quest|Oculus': 4, 'Ray-Ban Meta|Meta Ray-Bans|Ray-Ban glasses': 5 } },
  { pack: 'culture', q: 'Name a London Underground line', a: {
    'Central': 1, 'Northern': 1, 'Jubilee': 1, 'Victoria': 1, 'Piccadilly': 1, 'District': 2, 'Circle': 2, 'Bakerloo': 2, 'Metropolitan|Met': 3,
    'Hammersmith & City|Hammersmith and City': 3, 'Waterloo & City|Waterloo and City': 4 } },
  { pack: 'culture', q: 'Name a Pixar film', a: {
    'Toy Story': 1, 'Finding Nemo': 1, 'Monsters, Inc.|Monsters Inc': 1, 'Cars': 1, 'Up': 1, 'Inside Out': 1, 'The Incredibles|Incredibles': 1,
    'Coco': 2, 'Ratatouille': 2, 'WALL-E|Wall E': 2, 'Finding Dory': 2, 'Toy Story 2': 2, 'Toy Story 3': 2, 'Toy Story 4': 2, 'Inside Out 2': 2,
    'Incredibles 2': 3, 'Monsters University': 3, 'Cars 2': 3, 'Cars 3': 3, 'Brave': 3, "A Bug's Life|Bugs Life": 3, 'Soul': 3, 'Luca': 3,
    'Turning Red': 3, 'Elemental': 4, 'Onward': 4, 'Lightyear': 4, 'The Good Dinosaur|Good Dinosaur': 4, 'Elio': 5 } },
  { pack: 'culture', q: 'Name one of the six Avengers from the first Avengers film (2012)', a: {
    'Iron Man|Tony Stark': 1, 'Captain America|Cap|Steve Rogers': 1, 'Thor': 1, 'Hulk|Bruce Banner|The Hulk': 1, 'Black Widow|Natasha|Natasha Romanoff': 2,
    'Hawkeye|Clint Barton': 3 } },
  { pack: 'culture', q: 'Name a starter Pokémon from any main-series game', a: {
    'Charmander': 1, 'Bulbasaur': 1, 'Squirtle': 1, 'Pikachu': 3, 'Eevee': 4, 'Chikorita': 3, 'Cyndaquil': 3, 'Totodile': 3, 'Treecko': 3,
    'Torchic': 3, 'Mudkip': 3, 'Turtwig': 4, 'Chimchar': 4, 'Piplup': 3, 'Snivy': 4, 'Tepig': 4, 'Oshawott': 4, 'Chespin': 5, 'Fennekin': 4,
    'Froakie': 4, 'Rowlet': 4, 'Litten': 4, 'Popplio': 4, 'Grookey': 4, 'Scorbunny': 4, 'Sobble': 4, 'Sprigatito': 5, 'Fuecoco': 5, 'Quaxly': 5 } },
  { pack: 'culture', q: 'Name a Formula 1 world champion since 2000', people: true, a: {
    'Lewis Hamilton': 1, 'Max Verstappen': 1, 'Lando Norris': 2, 'Sebastian Vettel': 2, 'Michael Schumacher': 2, 'Fernando Alonso': 2,
    'Jenson Button': 3, 'Nico Rosberg': 3, 'Kimi Räikkönen|Kimi Raikkonen|Kimi': 3 } },
  { pack: 'culture', q: 'Name a UK supermarket chain', a: {
    'Tesco': 1, "Sainsbury's|Sainsburys": 1, 'Asda': 1, 'Aldi': 1, 'Lidl': 1, 'Morrisons': 2, 'Waitrose': 2, 'M&S|Marks & Spencer|Marks and Spencer': 2,
    'Co-op|Coop|Co-operative': 2, 'Iceland': 3, 'Ocado': 4, 'Farmfoods': 4, 'Spar': 4, 'Budgens': 5, 'Booths': 5, 'Costcutter': 5, 'Costco': 4 } },
  { pack: 'culture', q: 'Name a Grand Theft Auto game', a: {
    'GTA V|GTA 5|Grand Theft Auto V|Five': 1, 'GTA San Andreas|San Andreas': 1, 'GTA Vice City|Vice City': 2, 'GTA IV|GTA 4|Grand Theft Auto IV': 2,
    'GTA VI|GTA 6|Grand Theft Auto VI': 2, 'GTA III|GTA 3|Grand Theft Auto III': 3, 'GTA Online': 3, 'Liberty City Stories': 4, 'Vice City Stories': 4,
    'Chinatown Wars': 5, 'GTA 2|Grand Theft Auto 2': 5, 'GTA London|London 1969': 5 } },
  { pack: 'culture', q: 'Name an Apple product line', a: {
    'iPhone': 1, 'iPad': 1, 'AirPods': 1, 'MacBook|MacBook Air|MacBook Pro': 1, 'Apple Watch|Watch': 1, 'iMac': 2, 'Mac|Macintosh': 2, 'Apple TV': 2,
    'iPod': 2, 'AirTag': 3, 'HomePod': 3, 'Apple Pencil|Pencil': 3, 'Vision Pro|Apple Vision Pro': 3, 'Mac mini': 4, 'Mac Studio': 4, 'Mac Pro': 4, 'Magic Mouse': 4 } },
  { pack: 'culture', q: 'Name someone who has presented or judged Bake Off', people: true, a: {
    'Paul Hollywood': 1, 'Mary Berry': 1, 'Prue Leith': 1, 'Noel Fielding': 1, 'Matt Lucas': 2, 'Alison Hammond': 2, 'Sandi Toksvig': 3,
    'Mel Giedroyc|Mel': 3, 'Sue Perkins|Sue': 3 } },
  { pack: 'culture', q: 'Name a UK Prime Minister since 1997', people: true, a: {
    'Boris Johnson|Boris': 1, 'Keir Starmer': 1, 'Rishi Sunak|Rishi': 1, 'Liz Truss': 1, 'Theresa May': 2, 'David Cameron': 2, 'Tony Blair': 2, 'Gordon Brown': 3 } },
  { pack: 'culture', q: 'Name a main character from Friends', a: {
    'Joey|Joey Tribbiani': 1, 'Chandler|Chandler Bing': 1, 'Rachel|Rachel Green': 1, 'Ross|Ross Geller': 1, 'Monica|Monica Geller': 1, 'Phoebe|Phoebe Buffay': 1,
    'Gunther': 4, 'Janice': 4, 'Mike|Mike Hannigan': 5, 'Ugly Naked Guy': 5 } },
  { pack: 'culture', q: 'Name an emotion character from Inside Out or Inside Out 2', a: {
    'Joy': 1, 'Sadness': 1, 'Anger': 1, 'Fear': 2, 'Disgust': 2, 'Anxiety': 2, 'Envy': 3, 'Embarrassment': 3, 'Ennui': 4, 'Nostalgia': 5 } },
  { pack: 'culture', q: 'Name a Harry Potter film', a: {
    "Philosopher's Stone|Philosophers Stone": 1, 'Chamber of Secrets': 1, 'Prisoner of Azkaban': 1, 'Goblet of Fire': 1, 'Order of the Phoenix': 2,
    'Half-Blood Prince|Half Blood Prince': 2, 'Deathly Hallows|Deathly Hallows Part 1|Deathly Hallows Part 2': 2 } },
  { pack: 'culture', q: 'Name a streaming service available in the UK', a: {
    'Netflix': 1, 'Disney+|Disney Plus': 1, 'Amazon Prime Video|Prime Video|Amazon Prime|Prime': 1, 'Apple TV+|Apple TV Plus|Apple TV': 2, 'NOW|Now TV': 2,
    'BBC iPlayer|iPlayer': 2, 'ITVX': 3, 'Channel 4|4oD|All 4': 3, 'Paramount+|Paramount Plus': 3, 'YouTube Premium|YouTube': 3, 'DAZN': 4,
    'Discovery+|Discovery Plus': 4, 'BritBox': 5, 'MUBI': 5, 'Crunchyroll': 5, 'Spotify': 4 } },
];
