'use strict';
// More 📱 Longshots questions: music, telly, film, games, apps, UK life and a bit of general knowledge.
// Same format as longshots.js: "Name|alias": tier (1 obvious … 5 keeper's goal).

module.exports = [
  // ---- music
  { pack: 'culture', q: 'Name a Spice Girl (real name or Spice name)', a: {
    'Victoria Beckham|Posh|Posh Spice|Victoria': 1, 'Mel B|Scary|Scary Spice|Melanie Brown': 1, 'Geri Halliwell|Ginger|Ginger Spice|Geri': 1,
    'Emma Bunton|Baby|Baby Spice|Emma': 2, 'Mel C|Sporty|Sporty Spice|Melanie C|Melanie Chisholm': 2 } },
  { pack: 'culture', q: 'Name a member of Girls Aloud', people: true, a: {
    'Cheryl|Cheryl Cole|Cheryl Tweedy': 1, 'Nadine Coyle|Nadine': 2, 'Kimberley Walsh|Kimberley': 2, 'Nicola Roberts|Nicola': 2, 'Sarah Harding|Sarah': 3 } },
  { pack: 'culture', q: 'Name a member of JLS', people: true, a: {
    'Aston Merrygold|Aston': 1, 'Marvin Humes|Marvin': 1, 'Oritsé Williams|Oritse Williams|Oritsé|Oritse': 2, 'JB Gill|JB': 2 } },
  { pack: 'culture', q: 'Name a member of Take That (past or present)', people: true, a: {
    'Gary Barlow': 1, 'Robbie Williams': 1, 'Mark Owen': 2, 'Howard Donald': 3, 'Jason Orange': 3 } },
  { pack: 'culture', q: 'Name a member of BTS', a: {
    'Jungkook|Jung Kook': 1, 'V|Taehyung|Kim Taehyung': 1, 'Jimin': 1, 'RM|Rap Monster|Namjoon': 2, 'Jin': 2, 'Suga|Yoongi|Agust D': 2, 'J-Hope|J Hope|Hoseok': 2 } },
  { pack: 'culture', q: 'Name a Beatle (Pete Best and Stuart Sutcliffe count)', people: true, a: {
    'John Lennon': 1, 'Paul McCartney': 1, 'Ringo Starr|Ringo': 1, 'George Harrison': 2, 'Pete Best': 5, 'Stuart Sutcliffe': 5 } },
  { pack: 'culture', q: 'Name an Arctic Monkeys studio album', a: {
    'AM': 1, "Whatever People Say I Am, That's What I'm Not|Whatever People Say I Am": 2, 'Favourite Worst Nightmare': 2,
    'Tranquility Base Hotel & Casino|Tranquility Base Hotel and Casino|Tranquility Base': 3, 'Humbug': 4, 'Suck It and See': 4, 'The Car': 4 } },
  { pack: 'culture', q: 'Name an Ed Sheeran studio album', a: {
    'Divide|÷': 1, 'Plus|+': 1, 'Multiply|x|×': 1, 'Equals|=': 2, 'Subtract|Minus|-': 3, 'No.6 Collaborations Project|No 6 Collaborations Project|Collaborations Project': 3,
    'Autumn Variations': 4, 'Play': 4 } },
  { pack: 'culture', q: 'Name a Beyoncé studio album', a: {
    'Lemonade': 1, 'Renaissance': 1, 'Cowboy Carter': 1, 'Beyoncé|Beyonce|Self-titled': 2, 'Dangerously in Love': 2, 'I Am... Sasha Fierce|I Am Sasha Fierce|Sasha Fierce': 2,
    '4': 3, "B'Day|B Day": 3 } },
  { pack: 'culture', q: 'Name an Adele studio album', a: { '21': 1, '25': 2, '30': 2, '19': 3 } },
  { pack: 'culture', q: 'Name a Rihanna studio album', a: {
    'Anti': 1, 'Loud': 1, 'Good Girl Gone Bad': 1, 'Rated R': 2, 'Talk That Talk': 2, 'Unapologetic': 2, 'A Girl Like Me': 4, 'Music of the Sun': 4 } },
  { pack: 'culture', q: 'Name a Kanye West (Ye) album', a: {
    'Graduation': 1, 'The College Dropout|College Dropout': 1, 'My Beautiful Dark Twisted Fantasy|MBDTF': 1, 'Late Registration': 2, 'Yeezus': 2,
    'The Life of Pablo|Life of Pablo|TLOP': 2, 'Donda': 2, '808s & Heartbreak|808s and Heartbreak|808s': 2, 'Watch the Throne': 3, 'Ye': 3,
    'Jesus Is King': 3, 'Kids See Ghosts': 4, 'Vultures 1|Vultures': 3, 'Vultures 2': 4, 'Donda 2': 4, 'Bully': 4 } },
  { pack: 'culture', q: 'Name a Coldplay studio album', a: {
    'Parachutes': 1, 'A Rush of Blood to the Head|Rush of Blood to the Head': 1, 'Viva la Vida|Viva la Vida or Death and All His Friends': 1, 'X&Y|X and Y': 2,
    'Mylo Xyloto': 2, 'A Head Full of Dreams|Head Full of Dreams': 2, 'Ghost Stories': 3, 'Music of the Spheres': 3, 'Everyday Life': 4, 'Moon Music': 4 } },
  { pack: 'culture', q: 'Name a Stormzy studio album', a: {
    'Gang Signs & Prayer|Gang Signs and Prayer': 1, 'Heavy Is the Head': 1, 'This Is What I Mean': 2 } },
  { pack: 'culture', q: 'Name a Billie Eilish studio album', a: {
    'When We All Fall Asleep, Where Do We Go?|When We All Fall Asleep Where Do We Go|When We All Fall Asleep': 1, 'Happier Than Ever': 1,
    'Hit Me Hard and Soft': 2 } },
  { pack: 'culture', q: 'Name someone who has won The X Factor (UK)', people: true, a: {
    'Little Mix': 1, 'Leona Lewis': 1, 'James Arthur': 1, 'Alexandra Burke': 2, 'Matt Cardle': 2, 'Joe McElderry': 2, 'Shayne Ward': 2,
    'Sam Bailey': 3, 'Ben Haenow': 3, 'Louisa Johnson': 3, 'Leon Jackson': 3, 'Matt Terry': 4, 'Rak-Su|Raksu': 4, 'Dalton Harris': 5, 'Steve Brookstein': 5 } },
  { pack: 'culture', q: 'Name someone who has been a judge on The X Factor (UK)', people: true, a: {
    'Simon Cowell': 1, 'Louis Walsh': 1, 'Cheryl|Cheryl Cole': 1, 'Sharon Osbourne': 1, 'Gary Barlow': 2, 'Nicole Scherzinger': 2, 'Dannii Minogue': 2,
    'Tulisa|Tulisa Contostavlos': 2, 'Kelly Rowland': 3, 'Mel B': 3, 'Rita Ora': 3, 'Robbie Williams': 3, 'Louis Tomlinson': 3, 'Nick Grimshaw|Grimmy': 3,
    'Ayda Field': 4 } },
  { pack: 'culture', q: "Name a winner of Britain's Got Talent", people: true, a: {
    'Diversity': 1, 'Ashleigh and Pudsey|Pudsey|Ashleigh & Pudsey': 1, 'Paul Potts': 1, 'George Sampson': 2, 'Tokio Myers': 3, 'Lost Voice Guy|Lee Ridley': 3,
    'Jules and Matisse|Jules O\'Dwyer|Matisse': 3, 'Collabro': 3, 'Attraction': 4, 'Spelbound': 4, 'Jai McDowall': 4, 'Richard Jones': 4,
    'Colin Thackery': 4, 'Jon Courtenay': 4, 'Axel Blake': 4, 'Viggo Venn': 3, 'Sydnie Christmas': 4, 'Harry Moulding': 5 } },
  { pack: 'culture', q: "Name a winner of I'm a Celebrity... since 2010", people: true, a: {
    'Jill Scott': 1, 'Sam Thompson': 1, 'Danny Jones': 1, 'Harry Redknapp': 1, 'Jacqueline Jossa': 2, 'Giovanna Fletcher': 2, 'Danny Miller': 2,
    'Stacey Solomon': 2, 'Scarlett Moffatt': 2, 'Vicky Pattison': 2, 'Georgia Toffolo|Toff': 3, 'Carl Fogarty|Foggy': 3, 'Kian Egan': 3,
    'Charlie Brooks': 4, 'Dougie Poynter': 4 } },
  { pack: 'culture', q: 'Name someone who has hosted or narrated Love Island UK', people: true, a: {
    'Maya Jama': 1, 'Caroline Flack': 1, 'Laura Whitmore': 1, 'Iain Stirling': 1 } },

  // ---- telly and film
  { pack: 'culture', q: 'Name a Stark from Game of Thrones (Jon Snow counts)', a: {
    'Arya|Arya Stark': 1, 'Sansa|Sansa Stark': 1, 'Jon Snow|Jon': 1, 'Ned|Eddard|Ned Stark|Eddard Stark': 1, 'Bran|Bran Stark|Brandon': 1,
    'Robb|Robb Stark': 2, 'Catelyn|Catelyn Stark|Cat': 2, 'Rickon|Rickon Stark': 3, 'Benjen|Benjen Stark': 4, 'Lyanna|Lyanna Stark': 4 } },
  { pack: 'culture', q: 'Name a Weasley from Harry Potter', a: {
    'Ron|Ronald': 1, 'Ginny|Ginevra': 1, 'Fred': 1, 'George': 1, 'Molly': 2, 'Arthur': 2, 'Percy': 2, 'Bill': 3, 'Charlie': 3 } },
  { pack: 'culture', q: 'Name an actor who has played Batman in a live-action film', people: true, a: {
    'Christian Bale': 1, 'Robert Pattinson': 1, 'Ben Affleck': 1, 'Michael Keaton': 2, 'George Clooney': 2, 'Val Kilmer': 3, 'Adam West': 3 } },
  { pack: 'culture', q: 'Name an actor who has played the Joker in a film', people: true, a: {
    'Heath Ledger': 1, 'Joaquin Phoenix': 1, 'Jared Leto': 2, 'Jack Nicholson': 2, 'Barry Keoghan': 4, 'Cesar Romero': 5 } },
  { pack: 'culture', q: 'Name an actor who has played the Doctor in Doctor Who', people: true, a: {
    'David Tennant': 1, 'Matt Smith': 1, 'Jodie Whittaker': 1, 'Peter Capaldi': 2, 'Ncuti Gatwa': 2, 'Christopher Eccleston': 2, 'Tom Baker': 3,
    'Peter Davison': 4, 'Jon Pertwee': 4, 'Sylvester McCoy': 4, 'Colin Baker': 4, 'Paul McGann': 4, 'William Hartnell': 5, 'Patrick Troughton': 5,
    'John Hurt': 5, 'Jo Martin': 5 } },
  { pack: 'culture', q: 'Name a Toy Story character', a: {
    'Woody|Sheriff Woody': 1, 'Buzz Lightyear|Buzz': 1, 'Jessie': 1, 'Rex': 2, 'Hamm': 2, 'Slinky|Slinky Dog': 2, 'Mr Potato Head|Mr. Potato Head': 2,
    'Bo Peep|Bo': 2, 'Bullseye': 3, 'Lotso|Lots-o\'-Huggin\' Bear': 3, 'Forky': 3, 'Zurg|Emperor Zurg': 3, 'Sid': 3, 'Andy': 2, 'Aliens|Little Green Men|Alien': 3,
    'Wheezy': 4, 'Stinky Pete|The Prospector|Prospector': 4, 'Ken': 3, 'Barbie': 3, 'Duke Caboom': 4, 'Gabby Gabby': 4, 'Mrs Potato Head|Mrs. Potato Head': 3,
    'Trixie': 5, 'Buttercup': 5, 'Sarge': 4, 'Bonnie': 4, 'Ducky': 5, 'Bunny': 5, 'Big Baby': 4 } },
  { pack: 'culture', q: 'Name an official Disney Princess', a: {
    'Cinderella': 1, 'Ariel': 1, 'Belle': 1, 'Jasmine': 1, 'Snow White': 1, 'Rapunzel': 1, 'Aurora|Sleeping Beauty': 2, 'Mulan': 2, 'Moana': 2,
    'Pocahontas': 2, 'Tiana': 2, 'Merida': 3, 'Raya': 4 } },
  { pack: 'culture', q: 'Name a member of the Simpson family', a: {
    'Homer': 1, 'Marge': 1, 'Bart': 1, 'Lisa': 1, 'Maggie': 1, 'Grampa|Abe|Abraham|Grandpa': 2, 'Patty': 3, 'Selma': 3, 'Mona': 4, 'Herb|Uncle Herb': 5 } },
  { pack: 'culture', q: 'Name a character from Peaky Blinders', a: {
    'Tommy Shelby|Tommy|Thomas Shelby': 1, 'Arthur Shelby|Arthur': 1, 'Polly|Aunt Polly|Polly Gray': 1, 'Ada Shelby|Ada': 2, 'John Shelby|John': 2,
    'Alfie Solomons|Alfie': 2, 'Michael Gray|Michael': 2, 'Grace|Grace Burgess': 2, 'Finn Shelby|Finn': 3, 'Inspector Campbell|Campbell': 3,
    'Lizzie|Lizzie Stark': 3, 'Oswald Mosley|Mosley': 4, 'Linda': 4, 'Esme': 4, 'Johnny Dogs': 4, 'Jeremiah Jesus': 5, 'Luca Changretta': 4 } },
  { pack: 'culture', q: 'Name a character from Breaking Bad', a: {
    'Walter White|Walt|Heisenberg': 1, 'Jesse Pinkman|Jesse': 1, 'Saul Goodman|Saul': 1, 'Hank Schrader|Hank': 2, 'Skyler White|Skyler': 2,
    'Gus Fring|Gus|Gustavo Fring': 2, 'Mike Ehrmantraut|Mike': 2, 'Walter Jr|Flynn|Walt Jr': 3, 'Marie Schrader|Marie': 3, 'Tuco|Tuco Salamanca': 3,
    'Todd|Todd Alquist': 4, 'Jane|Jane Margolis': 4, 'Hector Salamanca|Hector': 4, 'Badger': 4, 'Skinny Pete': 4, 'Lydia': 5, 'Gale|Gale Boetticher': 5 } },
  { pack: 'culture', q: 'Name a character from The Inbetweeners', a: {
    'Will|Will McKenzie': 1, 'Simon|Simon Cooper': 1, 'Jay|Jay Cartwright': 1, 'Neil|Neil Sutherland': 1, 'Mr Gilbert|Gilbert': 2, 'Carli|Carli D\'Amato': 2,
    'Charlotte|Charlotte Hinchcliffe': 3, 'Mark Donovan|Donovan': 4, 'Polly McKenzie|Polly': 4, 'Big John': 5 } },
  { pack: 'culture', q: 'Name a character from Only Fools and Horses', a: {
    'Del Boy|Del|Derek Trotter': 1, 'Rodney|Rodney Trotter|Dave': 1, 'Uncle Albert|Albert': 1, 'Trigger': 1, 'Boycie': 2, 'Grandad': 2, 'Marlene': 3,
    'Denzil': 3, 'Raquel': 3, 'Cassandra': 3, 'Mickey Pearce': 4, 'Mike|Mike Fisher': 4, 'Damien': 4, 'Sid': 5 } },
  { pack: 'culture', q: 'Name a character from Peep Show', a: {
    'Mark|Mark Corrigan': 1, 'Jeremy|Jez|Jeremy Usborne': 1, 'Super Hans|Hans': 1, 'Sophie|Sophie Chapman': 2, 'Johnson|Alan Johnson': 2, 'Dobby': 3,
    'Big Suze|Suze': 3, 'Toni': 4, 'Jeff|Jeff Heaney': 4, 'Nancy': 4, 'Gerard': 5 } },
  { pack: 'culture', q: 'Name a character from The Office (UK version)', a: {
    'David Brent|Brent': 1, 'Gareth Keenan|Gareth': 1, 'Tim Canterbury|Tim': 1, 'Dawn Tinsley|Dawn': 1, 'Finchy|Chris Finch': 2, 'Keith|Keith Bishop': 2,
    'Neil Godwin|Neil': 3, 'Lee': 4, 'Jennifer Taylor-Clarke|Jennifer': 4, 'Malcolm': 5 } },
  { pack: 'culture', q: 'Name a Hogwarts house', a: { 'Gryffindor': 1, 'Slytherin': 1, 'Hufflepuff': 2, 'Ravenclaw': 2 } },

  // ---- games and tech
  { pack: 'culture', q: 'Name a character from the Super Mario games', a: {
    'Mario': 1, 'Luigi': 1, 'Princess Peach|Peach': 1, 'Bowser': 1, 'Yoshi': 1, 'Toad': 2, 'Wario': 2, 'Waluigi': 2, 'Daisy|Princess Daisy': 3,
    'Donkey Kong|DK': 2, 'Rosalina': 3, 'Bowser Jr|Bowser Junior': 3, 'Koopa Troopa|Koopa': 3, 'Shy Guy': 3, 'Boo': 3, 'King Boo': 4, 'Toadette': 4,
    'Birdo': 4, 'Dry Bones': 4, 'Lakitu': 4, 'Goomba': 3, 'Kamek': 5, 'Pauline': 5, 'Diddy Kong': 4 } },
  { pack: 'culture', q: 'Name a PlayStation console', a: {
    'PS5|PlayStation 5': 1, 'PS4|PlayStation 4': 1, 'PS3|PlayStation 3': 1, 'PS2|PlayStation 2': 1, 'PS1|PlayStation|PSone|PlayStation 1': 2,
    'PSP|PlayStation Portable': 2, 'PS Vita|PlayStation Vita|Vita': 3, 'PS5 Pro|PlayStation 5 Pro': 3, 'PS4 Pro|PlayStation 4 Pro': 3, 'PlayStation Portal|PS Portal': 4 } },
  { pack: 'culture', q: 'Name a Nintendo console (handhelds count)', a: {
    'Switch|Nintendo Switch': 1, 'Wii': 1, 'Switch 2|Nintendo Switch 2': 1, 'DS|Nintendo DS': 1, 'Game Boy|Gameboy': 2, 'GameCube': 2, 'Wii U': 2,
    '3DS|Nintendo 3DS': 2, 'N64|Nintendo 64': 2, 'Game Boy Advance|GBA': 3, 'Game Boy Color|Game Boy Colour|GBC': 3, 'SNES|Super Nintendo|Super NES': 3,
    'NES|Nintendo Entertainment System': 3, 'Switch Lite': 3, '2DS|Nintendo 2DS': 4, 'DS Lite': 4, 'Virtual Boy': 5 } },
  { pack: 'culture', q: 'Name a mob from Minecraft', a: {
    'Creeper': 1, 'Zombie': 1, 'Skeleton': 1, 'Enderman': 1, 'Spider': 1, 'Pig': 1, 'Cow': 1, 'Sheep': 1, 'Chicken': 1, 'Villager': 2, 'Ender Dragon': 2,
    'Wither': 2, 'Ghast': 2, 'Blaze': 2, 'Slime': 2, 'Witch': 2, 'Iron Golem|Golem': 2, 'Warden': 2, 'Piglin': 3, 'Axolotl': 3, 'Wolf|Dog': 2, 'Cat': 3,
    'Horse': 2, 'Llama': 3, 'Bee': 3, 'Fox': 3, 'Phantom': 3, 'Drowned': 3, 'Pillager': 3, 'Squid': 3, 'Allay': 4, 'Sniffer': 4, 'Camel': 4,
    'Silverfish': 4, 'Magma Cube': 3, 'Guardian': 3, 'Shulker': 4, 'Evoker': 4, 'Vex': 4, 'Ravager': 4, 'Hoglin': 4, 'Strider': 4, 'Breeze': 4,
    'Armadillo': 5, 'Mooshroom': 4, 'Panda': 3, 'Polar Bear': 3, 'Turtle': 3, 'Dolphin': 3, 'Parrot': 3, 'Rabbit': 3, 'Frog': 3, 'Goat': 3, 'Bat': 3 } },
  { pack: 'culture', q: 'Name a dating app', a: {
    'Tinder': 1, 'Hinge': 1, 'Bumble': 1, 'Grindr': 2, 'Plenty of Fish|POF': 2, 'Match|Match.com': 3, 'Raya': 3, 'Feeld': 3, 'OkCupid': 3, 'Badoo': 4,
    'eHarmony': 3, 'Happn': 4, 'Muzz': 4, 'Her': 4, 'Coffee Meets Bagel': 5, 'Thursday': 5 } },
  { pack: 'culture', q: 'Name a food delivery app in the UK', a: {
    'Deliveroo': 1, 'Uber Eats|UberEats': 1, 'Just Eat': 1, 'Gopuff|Go Puff': 4, 'Snappy Shopper': 4, 'Beelivery': 5, 'Getir': 5 } },
  { pack: 'culture', q: 'Name a UK mobile network', a: {
    'EE': 1, 'O2': 1, 'Vodafone': 1, 'Three|3': 1, 'giffgaff': 2, 'Tesco Mobile': 2, 'Sky Mobile': 2, 'Lebara': 3, 'Lycamobile|Lyca': 3, 'iD Mobile|iD': 3,
    'Voxi': 3, 'Smarty': 3, 'BT Mobile': 3, 'Virgin Mobile|Virgin Media|Virgin Media O2': 3, 'Asda Mobile': 4, 'Talkmobile': 5 } },
  { pack: 'culture', q: 'Name a UK bank or building society', a: {
    'Barclays': 1, 'HSBC': 1, 'Lloyds': 1, 'NatWest': 1, 'Santander': 1, 'Monzo': 1, 'Halifax': 2, 'Nationwide': 2, 'Starling': 2, 'Revolut': 2,
    'TSB': 3, 'Metro Bank': 3, 'Chase': 3, 'Virgin Money': 3, 'RBS|Royal Bank of Scotland': 3, 'First Direct': 3, 'Co-operative Bank|Co-op Bank': 4,
    'Bank of Scotland': 4, 'Tesco Bank': 4, 'Yorkshire Building Society': 5, 'Coventry Building Society': 5, 'Skipton Building Society': 5, 'Kroo': 5 } },
  { pack: 'culture', q: 'Name a chicken shop chain in the UK', a: {
    "KFC|Kentucky Fried Chicken": 1, "Nando's|Nandos": 1, 'Popeyes': 2, 'Wingstop': 2, 'Chicken Cottage': 3, "Morley's|Morleys": 3, "Sam's Chicken|Sams Chicken": 3,
    'Dixy Chicken|Dixy': 3, 'PFC': 4, 'Chick-fil-A|Chick fil A': 4, 'Chicken Shop': 4, 'Absolute Chicken': 5 } },

  // ---- UK and general knowledge
  { pack: 'culture', q: 'Name a property on the UK Monopoly board (stations count)', a: {
    'Mayfair': 1, 'Park Lane': 1, 'Old Kent Road': 1, 'Whitechapel Road|Whitechapel': 2, 'Oxford Street': 2, 'Regent Street': 2, 'Bond Street': 2,
    'Trafalgar Square': 2, 'Leicester Square': 2, 'Piccadilly': 2, "King's Cross Station|Kings Cross": 2, 'Liverpool Street Station|Liverpool Street': 3,
    'Marylebone Station|Marylebone': 3, 'Fenchurch Street Station|Fenchurch Street': 3, 'Strand|The Strand': 3, 'Fleet Street': 3, 'Coventry Street': 3,
    'Euston Road': 3, 'Pall Mall': 3, 'Whitehall': 3, 'The Angel Islington|Angel Islington': 3, 'Pentonville Road': 4, 'Northumberland Avenue': 4,
    'Bow Street': 4, 'Marlborough Street': 4, 'Vine Street': 4 } },
  { pack: 'culture', q: 'Name a suspect in classic Cluedo', a: {
    'Colonel Mustard|Mustard': 1, 'Miss Scarlett|Scarlett|Miss Scarlet': 1, 'Professor Plum|Plum': 1, 'Reverend Green|Green|Mr Green': 2,
    'Mrs Peacock|Peacock': 2, 'Mrs White|White': 2, 'Dr Orchid|Orchid': 5 } },
  { pack: 'culture', q: 'Name a weapon in classic Cluedo', a: {
    'Candlestick': 1, 'Rope': 1, 'Dagger|Knife': 1, 'Revolver|Gun|Pistol': 1, 'Lead Piping|Lead Pipe|Pipe': 2, 'Spanner|Wrench': 2 } },
  { pack: 'culture', q: 'Name a Teletubby', a: { 'Po': 1, 'Tinky Winky': 1, 'Dipsy': 1, 'Laa-Laa|Laa Laa': 1, 'Noo-Noo|Noo Noo': 5 } },
  { pack: 'culture', q: 'Name a Mr Men or Little Miss character', people: true, a: {
    'Mr Tickle': 1, 'Mr Happy': 1, 'Mr Greedy': 1, 'Mr Bump': 1, 'Mr Messy': 2, 'Mr Strong': 2, 'Mr Grumpy': 2, 'Mr Silly': 2, 'Mr Small': 2,
    'Mr Lazy': 2, 'Mr Noisy': 2, 'Mr Clever': 2, 'Mr Rush': 3, 'Mr Nosey': 3, 'Mr Sneeze': 3, 'Mr Bounce': 3, 'Mr Funny': 3, 'Mr Muddle': 3,
    'Mr Chatterbox': 3, 'Mr Tall': 3, 'Mr Worry': 3, 'Mr Clumsy': 3, 'Mr Forgetful': 3, 'Mr Mischief': 3, 'Mr Uppity': 4, 'Mr Topsy-Turvy|Mr Topsy Turvy': 4,
    'Mr Daydream': 4, 'Mr Snow': 4, 'Mr Wrong': 4, 'Mr Perfect': 3, 'Mr Cheerful': 4, 'Mr Cool': 4, 'Mr Rude': 4, 'Mr Skinny': 4, 'Mr Slow': 4,
    'Mr Quiet': 4, 'Mr Fussy': 4, 'Mr Busy': 4, 'Mr Nonsense': 4, 'Mr Impossible': 4, 'Mr Mean': 4, 'Mr Dizzy': 4, 'Mr Brave': 4,
    'Little Miss Sunshine': 1, 'Little Miss Naughty': 2, 'Little Miss Bossy': 2, 'Little Miss Chatterbox': 3, 'Little Miss Giggles': 3,
    'Little Miss Hug': 3, 'Little Miss Shy': 3, 'Little Miss Princess': 3, 'Little Miss Scatterbrain': 3, 'Little Miss Tiny': 3, 'Little Miss Splendid': 4,
    'Little Miss Trouble': 3, 'Little Miss Magic': 3, 'Little Miss Late': 4, 'Little Miss Helpful': 4, 'Little Miss Neat': 4, 'Little Miss Fun': 4 } },
  { pack: 'culture', q: 'Name a sign of the zodiac', a: {
    'Leo': 1, 'Aries': 1, 'Scorpio': 1, 'Gemini': 1, 'Taurus': 2, 'Virgo': 2, 'Libra': 2, 'Pisces': 2, 'Cancer': 2, 'Sagittarius': 3, 'Aquarius': 3, 'Capricorn': 3 } },
  { pack: 'culture', q: 'Name a Pokémon type', a: {
    'Fire': 1, 'Water': 1, 'Grass': 1, 'Electric': 1, 'Psychic': 2, 'Normal': 2, 'Flying': 2, 'Ghost': 2, 'Dragon': 2, 'Fighting': 3, 'Poison': 3,
    'Ground': 3, 'Rock': 3, 'Ice': 3, 'Bug': 3, 'Dark': 3, 'Fairy': 4, 'Steel': 4 } },
  { pack: 'culture', q: 'Name a piece in chess', a: { 'King': 1, 'Queen': 1, 'Pawn': 1, 'Knight|Horse': 2, 'Rook|Castle': 2, 'Bishop': 2 } },
  { pack: 'culture', q: 'Name a planet in our solar system', a: {
    'Mars': 1, 'Jupiter': 1, 'Earth': 1, 'Saturn': 1, 'Venus': 2, 'Mercury': 2, 'Neptune': 2, 'Uranus': 2 } },
  { pack: 'culture', q: 'Name a country that borders France (on mainland Europe)', a: {
    'Spain': 1, 'Germany': 1, 'Italy': 1, 'Belgium': 1, 'Switzerland': 2, 'Luxembourg': 3, 'Monaco': 3, 'Andorra': 4 } },
  { pack: 'culture', q: 'Name a country that borders Germany', a: {
    'France': 1, 'Poland': 1, 'Austria': 1, 'Netherlands|Holland': 2, 'Switzerland': 2, 'Belgium': 2, 'Denmark': 3, 'Czech Republic|Czechia': 3, 'Luxembourg': 3 } },
  { pack: 'culture', q: 'Name a country in South America', a: {
    'Brazil': 1, 'Argentina': 1, 'Colombia': 1, 'Peru': 2, 'Chile': 2, 'Venezuela': 2, 'Ecuador': 2, 'Bolivia': 3, 'Uruguay': 3, 'Paraguay': 3,
    'Guyana': 4, 'Suriname': 5 } },
  { pack: 'culture', q: 'Name a city in Scotland', a: {
    'Edinburgh': 1, 'Glasgow': 1, 'Aberdeen': 2, 'Dundee': 2, 'Inverness': 3, 'Stirling': 3, 'Perth': 4, 'Dunfermline': 5 } },
  { pack: 'culture', q: 'Name a city in Wales', a: {
    'Cardiff': 1, 'Swansea': 1, 'Newport': 2, 'Wrexham': 2, 'Bangor': 3, 'St Davids|St David\'s': 5, 'St Asaph': 5 } },
  { pack: 'culture', q: 'Name a London borough (the City of London counts)', a: {
    'Camden': 1, 'Hackney': 1, 'Islington': 1, 'Westminster|City of Westminster': 1, 'Southwark': 1, 'Lambeth': 1, 'Croydon': 1, 'Tower Hamlets': 2,
    'Newham': 2, 'Brent': 2, 'Ealing': 2, 'Greenwich': 2, 'Lewisham': 2, 'Haringey': 2, 'Wandsworth': 2, 'Hammersmith and Fulham|Hammersmith & Fulham': 2,
    'Kensington and Chelsea|Kensington & Chelsea': 2, 'Barnet': 2, 'Enfield': 2, 'Hounslow': 3, 'Hillingdon': 3, 'Harrow': 3, 'Richmond upon Thames|Richmond': 3,
    'Waltham Forest': 3, 'Redbridge': 3, 'Barking and Dagenham|Barking & Dagenham': 3, 'Havering': 4, 'Bexley': 4, 'Bromley': 3, 'Merton': 4, 'Sutton': 4,
    'Kingston upon Thames|Kingston': 4, 'City of London|The City': 4 } },
  { pack: 'culture', q: 'Name a Chancellor of the Exchequer since 2010', people: true, a: {
    'Rachel Reeves': 1, 'Rishi Sunak|Rishi': 1, 'Jeremy Hunt': 1, 'George Osborne': 2, 'Kwasi Kwarteng': 2, 'Philip Hammond': 3, 'Sajid Javid': 3,
    'Nadhim Zahawi': 4 } },
  { pack: 'culture', q: 'Name something you might find in a full English breakfast', a: {
    'Bacon': 1, 'Sausage|Sausages': 1, 'Eggs|Egg|Fried egg|Scrambled eggs': 1, 'Beans|Baked beans': 1, 'Toast': 1, 'Black pudding': 2, 'Mushrooms': 2,
    'Tomatoes|Tomato|Grilled tomato': 2, 'Hash browns|Hash brown': 2, 'Fried bread': 3, 'Bubble and squeak|Bubble & squeak': 4, 'White pudding': 5 } },
  { pack: 'culture', q: 'Name a colour of the rainbow', a: {
    'Red': 1, 'Blue': 1, 'Green': 1, 'Yellow': 1, 'Orange': 2, 'Violet': 3, 'Indigo': 4 } },
  // ---------------------------------------------------------------- added Dec 2026
  { pack: 'culture', q: 'Name a Marvel Cinematic Universe film', a: {
    'Avengers: Endgame|Endgame': 1, 'Avengers: Infinity War|Infinity War': 1, 'Iron Man': 1, 'The Avengers|Avengers Assemble|Avengers': 1, 'Black Panther': 1,
    'Spider-Man: No Way Home|No Way Home': 1, 'Guardians of the Galaxy': 1, 'Iron Man 2': 2, 'Iron Man 3': 2, 'Thor': 2, 'Thor: Ragnarok|Ragnarok': 2,
    'Captain America: The First Avenger|The First Avenger': 2, 'Captain America: The Winter Soldier|The Winter Soldier|Winter Soldier': 2,
    'Captain America: Civil War|Civil War': 2, 'Avengers: Age of Ultron|Age of Ultron': 2, 'Ant-Man|Ant Man': 2, 'Doctor Strange': 2, 'Captain Marvel': 2,
    'Spider-Man: Homecoming|Homecoming': 2, 'Spider-Man: Far From Home|Far From Home': 2, 'Black Widow': 2, 'Deadpool & Wolverine|Deadpool and Wolverine': 2,
    'The Incredible Hulk': 3, 'Thor: The Dark World|The Dark World': 3, 'Guardians of the Galaxy Vol. 2|Guardians of the Galaxy 2': 3,
    'Guardians of the Galaxy Vol. 3|Guardians of the Galaxy 3': 3, 'Ant-Man and the Wasp': 3, 'Shang-Chi and the Legend of the Ten Rings|Shang-Chi|Shang Chi': 3,
    'Eternals': 3, 'Doctor Strange in the Multiverse of Madness|Multiverse of Madness': 3, 'Thor: Love and Thunder|Love and Thunder': 3,
    'Black Panther: Wakanda Forever|Wakanda Forever': 3, 'The Fantastic Four: First Steps|Fantastic Four: First Steps|First Steps': 3,
    'Ant-Man and the Wasp: Quantumania|Quantumania': 4, 'The Marvels': 4, 'Captain America: Brave New World|Brave New World': 4, 'Thunderbolts*|Thunderbolts': 4 } },
  { pack: 'culture', q: 'Name a Disney animated film released since 2010 (not Pixar)', a: {
    'Frozen': 1, 'Frozen II|Frozen 2': 1, 'Moana': 1, 'Encanto': 1, 'Tangled': 1, 'Zootropolis|Zootopia': 1, 'Big Hero 6': 2, 'Wreck-It Ralph|Wreck It Ralph': 2,
    'Moana 2': 2, 'Ralph Breaks the Internet|Ralph Breaks the Internet: Wreck-It Ralph 2|Wreck-It Ralph 2': 3, 'Raya and the Last Dragon|Raya': 3, 'Wish': 3,
    'Zootropolis 2|Zootopia 2': 3, 'Strange World': 4, 'Winnie the Pooh': 5 } },
  { pack: 'culture', q: 'Name an Oasis song', a: {
    'Wonderwall': 1, "Don't Look Back in Anger|Dont Look Back in Anger": 1, 'Champagne Supernova': 2, 'Live Forever': 2, 'Supersonic': 2,
    'Stop Crying Your Heart Out': 2, 'Some Might Say': 3, 'Roll with It': 3, 'Cigarettes & Alcohol|Cigarettes and Alcohol': 3, 'Whatever': 3,
    "Rock 'n' Roll Star|Rock n Roll Star|Rock and Roll Star": 3, 'Morning Glory': 3, 'Little by Little': 3, 'Half the World Away': 3, 'The Masterplan|Masterplan': 3,
    "D'You Know What I Mean?|Do You Know What I Mean|D'You Know What I Mean": 3, 'Stand by Me': 3, 'All Around the World': 3, 'Acquiesce': 3, 'Slide Away': 3,
    'Talk Tonight': 3, "She's Electric|Shes Electric": 3, 'Lyla': 4, 'The Importance of Being Idle': 4, 'Shakermaker': 4, 'Songbird': 4, 'Go Let It Out': 4,
    'Cast No Shadow': 4, 'Hello': 4, 'Columbia': 4, 'Gas Panic!|Gas Panic': 5, 'The Shock of the Lightning': 4 } },
  { pack: 'culture', q: 'Name an Eon James Bond film', a: {
    'Skyfall': 1, 'Casino Royale': 1, 'Goldfinger': 1, 'No Time to Die': 1, 'Spectre': 1, 'GoldenEye|Golden Eye': 1, 'Dr. No|Dr No|Doctor No': 2,
    'From Russia with Love': 2, 'Thunderball': 2, 'You Only Live Twice': 2, 'Live and Let Die': 2, 'The Spy Who Loved Me': 2, 'Moonraker': 2,
    'Quantum of Solace': 2, 'Die Another Day': 2, 'Tomorrow Never Dies': 2, 'The World Is Not Enough': 2, 'The Man with the Golden Gun': 2,
    'Diamonds Are Forever': 3, 'For Your Eyes Only': 3, 'Octopussy': 3, 'A View to a Kill': 3, 'Licence to Kill|License to Kill': 3,
    "On Her Majesty's Secret Service|OHMSS": 3, 'The Living Daylights': 3 } },
  { pack: 'culture', q: 'Name a Fast & Furious film', a: {
    'The Fast and the Furious|Fast and Furious': 1, '2 Fast 2 Furious|Too Fast Too Furious': 1, 'The Fast and the Furious: Tokyo Drift|Tokyo Drift': 1,
    'Fast Five|Fast 5': 2, 'Furious 7|Fast 7|Furious Seven': 2, 'Fast & Furious 6|Fast and Furious 6|Fast 6': 2, 'Fast X|Fast 10': 2,
    'The Fate of the Furious|Fast 8|F8': 3, 'F9|Fast 9|F9: The Fast Saga': 3, 'Hobbs & Shaw|Hobbs and Shaw|Fast & Furious Presents: Hobbs & Shaw': 3,
    'Fast & Furious (2009)|Fast & Furious 4|Fast 4': 4 } },
  { pack: 'culture', q: "Name a Simpsons character who isn't one of the Simpson family", a: {
    'Ned Flanders|Flanders': 1, 'Mr Burns|Montgomery Burns|Burns': 1, 'Moe Szyslak|Moe': 1, 'Milhouse Van Houten|Milhouse': 1, 'Krusty the Clown|Krusty': 1,
    'Waylon Smithers|Smithers': 2, 'Barney Gumble|Barney': 2, 'Apu Nahasapeemapetilon|Apu': 2, 'Chief Wiggum|Clancy Wiggum': 2, 'Ralph Wiggum|Ralph': 2,
    'Nelson Muntz|Nelson': 2, 'Sideshow Bob': 2, 'Principal Skinner|Seymour Skinner|Skinner': 2, 'Itchy': 3, 'Scratchy': 3, 'Edna Krabappel|Mrs Krabappel': 3,
    'Comic Book Guy': 3, 'Otto Mann|Otto': 3, 'Groundskeeper Willie|Willie': 3, 'Lenny Leonard|Lenny': 3, 'Carl Carlson|Carl': 3, 'Patty Bouvier|Patty': 3,
    'Selma Bouvier|Selma': 3, 'Dr Hibbert|Julius Hibbert': 3, 'Troy McClure': 4, 'Kent Brockman': 4, 'Martin Prince|Martin': 4, 'Hans Moleman': 4,
    'Professor Frink|Frink': 4, 'Cletus': 4, 'Fat Tony': 4, 'Rod Flanders|Rod': 4, 'Todd Flanders|Todd': 4, 'Mayor Quimby|Quimby': 4, 'Dr Nick|Dr Nick Riviera': 4,
    'Superintendent Chalmers|Chalmers': 4, 'Jimbo Jones|Jimbo': 4, 'Snake': 4, 'Disco Stu': 5, 'Gil': 5, 'Lionel Hutz': 5 } },
  { pack: 'culture', q: 'Name a child or grandchild of King Charles III', people: true, a: {
    'Prince William|William': 1, 'Prince Harry|Harry': 1, 'Prince George|George': 1, 'Princess Charlotte|Charlotte': 1, 'Prince Louis|Louis': 2,
    'Prince Archie|Archie': 2, 'Princess Lilibet|Lilibet|Lili': 3 } },
  { pack: 'culture', q: 'Name a London airport', a: {
    'Heathrow': 1, 'Gatwick': 1, 'Stansted': 2, 'Luton': 2, 'London City|City Airport': 3, 'Southend': 4 } },
  { pack: 'culture', q: 'Name a UK national newspaper', a: {
    'The Sun|Sun': 1, 'Daily Mail|The Mail|Mail': 1, 'The Guardian|Guardian': 1, 'The Times|Times': 1, 'Daily Mirror|The Mirror|Mirror': 2,
    'The Daily Telegraph|The Telegraph|Telegraph': 2, 'Metro': 2, 'Daily Express|The Express|Express': 3, 'Daily Star|The Star': 3, 'The Independent|Independent': 3,
    'Financial Times|FT': 3, 'The i|i|i Paper': 4, 'The Observer|Observer': 4, 'The Sunday Times': 4, 'Morning Star': 5 } },
  { pack: 'culture', q: 'Name a Hogwarts teacher from the Harry Potter books', people: true, a: {
    'Albus Dumbledore|Dumbledore': 1, 'Severus Snape|Snape': 1, 'Minerva McGonagall|McGonagall': 1, 'Rubeus Hagrid|Hagrid': 1, 'Remus Lupin|Lupin': 2,
    'Quirinus Quirrell|Quirrell': 2, 'Gilderoy Lockhart|Lockhart': 2, 'Alastor Moody|Mad-Eye Moody|Moody|Mad Eye Moody': 2, 'Horace Slughorn|Slughorn': 2,
    'Dolores Umbridge|Umbridge': 2, 'Sybill Trelawney|Trelawney': 2, 'Filius Flitwick|Flitwick': 2, 'Pomona Sprout|Sprout': 3, 'Rolanda Hooch|Madam Hooch|Hooch': 3,
    'Cuthbert Binns|Binns|Professor Binns': 4, 'Firenze': 4, 'Amycus Carrow|Alecto Carrow|Carrow': 4, 'Wilhelmina Grubbly-Plank|Grubbly-Plank': 5,
    'Aurora Sinistra|Sinistra': 5, 'Septima Vector|Vector': 5, 'Charity Burbage|Burbage': 5 } },
  { pack: 'culture', q: 'Name a fizzy drink brand', a: {
    'Coca-Cola|Coke|Coca Cola': 1, 'Pepsi': 1, 'Fanta': 1, 'Sprite': 1, 'Dr Pepper': 2, 'Irn-Bru|Irn Bru': 2, '7Up|7 Up|Seven Up': 2, 'Tango': 2,
    'Lucozade': 3, 'Vimto': 3, 'Mountain Dew': 3, 'Lilt': 4, 'Tizer': 4, 'Schweppes': 4, 'Rubicon': 4, 'Dandelion & Burdock|Dandelion and Burdock': 5, 'Um Bongo': 5 } },
  { pack: 'culture', q: 'Name a social media app (past or present)', a: {
    'Instagram': 1, 'TikTok': 1, 'Snapchat': 1, 'Facebook': 1, 'X|Twitter': 1, 'YouTube': 2, 'Threads': 3, 'BeReal': 3, 'Pinterest': 3, 'LinkedIn': 3, 'Reddit': 3,
    'Bluesky': 4, 'Tumblr': 4, 'Discord': 3, 'Twitch': 3, 'Vine': 4, 'Myspace|MySpace': 4, 'Bebo': 5 } },
  { pack: 'culture', q: 'Name a Doctor Who villain or monster', a: {
    'Daleks|Dalek': 1, 'Cybermen|Cyberman': 1, 'The Master|Master|Missy': 2, 'Weeping Angels|Weeping Angel': 2, 'Davros': 3, 'Sontarans|Sontaran': 3,
    'The Silence|Silence': 3, 'Zygons|Zygon': 4, 'Silurians|Silurian': 4, 'Slitheen': 4, 'Autons|Auton': 4, 'Ice Warriors|Ice Warrior': 5, 'The Rani|Rani': 5 } },
  { pack: 'culture', q: 'Name an EastEnders character', people: true, a: {
    'Phil Mitchell': 1, 'Dot Cotton': 1, 'Peggy Mitchell': 1, 'Ian Beale': 1, 'Kat Slater': 1, 'Den Watts|Dirty Den': 2, 'Pat Butcher': 2, 'Alfie Moon': 2,
    'Grant Mitchell': 2, 'Sharon Watts|Sharon Mitchell': 2, 'Bianca Jackson|Bianca Butcher': 2, 'Mick Carter': 2, 'Ricky Butcher': 3, 'Max Branning': 3,
    'Stacey Slater': 3, 'Linda Carter': 3, 'Shirley Carter': 3, 'Angie Watts': 3, 'Nick Cotton': 3, 'Pauline Fowler': 3, 'Roxy Mitchell': 3, 'Ronnie Mitchell': 3,
    'Ben Mitchell': 3, 'Billy Mitchell': 3, 'Sonia Fowler|Sonia': 3, 'Martin Fowler': 3, 'Tanya Branning': 3, 'Jean Slater': 3, 'Janine Butcher': 3,
    'Arthur Fowler': 4, 'Mark Fowler': 4, 'Lauren Branning': 4, 'Abi Branning': 4, 'Masood Ahmed': 4, 'Big Mo|Mo Harris': 4, 'Frank Butcher': 4 } },
];
