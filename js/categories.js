/*
 * PassTheMaster — categories.
 * Each answer is "Main name|alias|alias". List answers roughly from MOST to LEAST
 * obvious: the Master is far more likely to hold the ones near the top.
 * `traps` are wrong-but-tempting answers that get a custom roast instead of
 * a plain "not valid". `exact: true` turns off typo tolerance (for short words).
 */
(function (root) {
  "use strict";

  var CATEGORIES = [
    {
      id: "beatles", emoji: "🎸", prompt: "Name a member of The Beatles",
      answers: [
        "John Lennon|John|Lennon", "Paul McCartney|Paul|McCartney", "Ringo Starr|Ringo|Starr|Richard Starkey",
        "George Harrison|George|Harrison"
      ],
      traps: { "Pete Best|Stuart Sutcliffe": "Left before the fame. The Master only counts the Fab Four.", "Yoko Ono|Yoko": "Didn't break up the band, isn't in the band." }
    },
    {
      id: "spice-girls", emoji: "🌶️", prompt: "Name a Spice Girl",
      answers: [
        "Posh Spice|Posh|Victoria Beckham|Victoria Adams|Victoria", "Baby Spice|Baby|Emma Bunton|Emma",
        "Scary Spice|Scary|Mel B|Melanie Brown", "Sporty Spice|Sporty|Mel C|Melanie Chisholm",
        "Ginger Spice|Ginger|Geri Halliwell|Geri Horner|Geri"
      ],
      traps: { "Old Spice": "That's a deodorant, you absolute walnut." }
    },
    {
      id: "oceans", emoji: "🌊", prompt: "Name one of the world's oceans",
      answers: ["Pacific|Pacific Ocean", "Atlantic|Atlantic Ocean", "Indian|Indian Ocean", "Arctic|Arctic Ocean", "Southern|Southern Ocean|Antarctic Ocean|Antarctic"],
      traps: { "Mediterranean|Mediterranean Sea|North Sea|Irish Sea|Dead Sea|Caribbean": "That's a sea. The Master asked for an ocean. Read the question." }
    },
    {
      id: "chess", emoji: "♟️", prompt: "Name a chess piece",
      answers: ["Queen", "King", "Knight|Horse", "Pawn", "Bishop", "Rook|Castle"],
      traps: { "Checker|Draught": "Wrong game entirely. The Master flips the board." }
    },
    {
      id: "rainbow", emoji: "🌈", prompt: "Name a colour of the rainbow",
      answers: ["Red", "Blue", "Green", "Yellow", "Orange", "Purple|Violet", "Indigo"],
      exact: true,
      traps: { "Pink|Black|White|Brown|Grey|Gray|Gold": "Not in the rainbow. Richard Of York would be ashamed." }
    },
    {
      id: "continents", emoji: "🗺️", prompt: "Name a continent",
      answers: ["Africa", "Asia", "Europe", "North America", "South America", "Australia|Oceania|Australasia", "Antarctica"],
      traps: { "America": "Which one? The Master needs specifics.", "Atlantis": "Sunk. Like your chances." }
    },
    {
      id: "weekdays", emoji: "📅", prompt: "Name a day of the week",
      answers: ["Monday|Mon", "Friday|Fri", "Saturday|Sat", "Sunday|Sun", "Wednesday|Wed", "Tuesday|Tue|Tues", "Thursday|Thu|Thurs"],
      traps: { "Caturday": "Only on the internet." }
    },
    {
      id: "dwarfs", emoji: "⛏️", prompt: "Name one of the Seven Dwarfs",
      answers: ["Dopey", "Grumpy", "Happy", "Sleepy", "Doc", "Sneezy", "Bashful"],
      traps: { "Snow White": "She's the one who isn't a dwarf. Hence the whole plot." }
    },
    {
      id: "noble-gases", emoji: "🎈", prompt: "Name a noble gas",
      answers: ["Helium", "Neon", "Argon", "Krypton", "Xenon", "Radon", "Oganesson"],
      traps: { "Oxygen|Hydrogen|Nitrogen|Carbon dioxide|Chlorine": "Gas? Yes. Noble? Not even slightly." }
    },
    {
      id: "pl-winners", emoji: "🏆", prompt: "Name a club that won the Premier League (up to 2025)",
      answers: [
        "Manchester United|Man Utd|Man United|Man U|United", "Manchester City|Man City|City", "Liverpool|LFC",
        "Chelsea", "Arsenal", "Leicester City|Leicester", "Blackburn Rovers|Blackburn"
      ],
      traps: { "Everton": "The Master is a Merseysider and still can't let you have that one.", "Tottenham|Spurs|Tottenham Hotspur": "Spurs? Winning the league? The Master laughed so hard it nearly fell off its throne." }
    },
    {
      id: "world-cup", emoji: "⚽", prompt: "Name a country that won the FIFA World Cup before 2026",
      answers: ["Brazil", "Germany|West Germany", "Argentina", "France", "Italy", "England", "Spain", "Uruguay"],
      traps: { "Netherlands|Holland": "Three finals, zero trophies. The Master feels for them, briefly.", "Scotland": "In your dreams. Literally only in your dreams." }
    },
    {
      id: "planets", emoji: "🪐", prompt: "Name a planet in our solar system",
      answers: ["Mars", "Earth", "Jupiter", "Saturn", "Venus", "Mercury", "Neptune", "Uranus"],
      traps: { "Pluto": "Pluto got demoted in 2006. Keep up.", "Sun": "That's a star, genius.", "Moon": "That's a moon. It says so on the tin." }
    },
    {
      id: "numbers", emoji: "🔢", prompt: "Pick a whole number from 1 to 10",
      answers: ["7|Seven", "3|Three", "5|Five", "4|Four", "8|Eight", "6|Six", "2|Two", "9|Nine", "1|One", "10|Ten"],
      exact: true,
      traps: { "0|Zero|11|Eleven|Pi": "Outside the range. The Master is literal." }
    },
    {
      id: "months", emoji: "🗓️", prompt: "Name a month of the year",
      answers: [
        "December|Dec", "January|Jan", "July|Jul", "June|Jun", "August|Aug", "October|Oct", "May",
        "April|Apr", "March|Mar", "September|Sep|Sept", "November|Nov", "February|Feb"
      ],
      traps: { "Smarch": "Lousy Smarch weather. Not a month." }
    },
    {
      id: "zodiac", emoji: "♈", prompt: "Name a sign of the zodiac",
      answers: [
        "Leo", "Scorpio", "Aries", "Gemini", "Virgo", "Pisces", "Cancer", "Taurus",
        "Libra", "Sagittarius", "Capricorn", "Aquarius"
      ],
      traps: { "Ophiuchus": "The 13th sign. The Master respects the deep cut, but no." }
    },
    {
      id: "breakfast", emoji: "🍳", prompt: "Name something in a Full English breakfast",
      answers: [
        "Bacon", "Sausage|Sausages|Bangers", "Egg|Eggs|Fried egg|Scrambled egg|Poached egg", "Beans|Baked beans",
        "Toast", "Black pudding", "Mushrooms|Mushroom", "Tomato|Tomatoes|Grilled tomato", "Hash brown|Hash browns",
        "Fried bread", "Brown sauce|HP sauce", "Ketchup|Tomato ketchup|Red sauce", "Tea|Cup of tea|Brew",
        "White pudding", "Bubble and squeak", "Orange juice|OJ", "Coffee", "Butter"
      ],
      traps: { "Croissant|Avocado|Avocado toast": "In a FULL ENGLISH? The Master is calling the police." }
    },
    {
      id: "south-america", emoji: "🌎", prompt: "Name a country in South America",
      answers: [
        "Brazil", "Argentina", "Colombia", "Peru", "Chile", "Venezuela", "Ecuador", "Bolivia",
        "Uruguay", "Paraguay", "Guyana", "Suriname"
      ],
      traps: { "Mexico": "That's North America. The Master packed you a map.", "Panama|Costa Rica": "Central America. So close, geographically speaking." }
    },
    {
      id: "insects", emoji: "🐞", prompt: "Name an insect",
      answers: [
        "Bee|Honeybee|Honey bee", "Ant", "Butterfly", "Fly|Housefly|House fly", "Mosquito", "Wasp", "Beetle",
        "Ladybird|Ladybug", "Grasshopper", "Dragonfly", "Moth", "Cockroach|Roach", "Bumblebee|Bumble bee", "Cricket",
        "Termite", "Flea", "Louse|Lice|Nit|Head lice", "Caterpillar", "Praying mantis|Mantis", "Stick insect",
        "Earwig", "Firefly|Lightning bug", "Glow worm", "Cicada", "Locust", "Aphid|Greenfly|Blackfly", "Hornet",
        "Weevil", "Damselfly", "Mayfly", "Gnat", "Midge", "Horsefly|Horse fly", "Bluebottle",
        "Daddy long legs|Crane fly", "Silverfish", "Dung beetle", "Stag beetle", "Scarab|Scarab beetle",
        "Bed bug|Bedbug", "Tsetse fly", "Lacewing", "Shield bug|Stink bug", "Water boatman", "Pond skater",
        "Fruit fly", "Maggot"
      ],
      traps: {
        "Spider|Tarantula": "Eight legs! Arachnid! The Master is standing on a chair.",
        "Woodlouse|Woodlice": "That's a crustacean. Genuinely. Look it up.",
        "Scorpion|Tick|Mite": "Arachnid. The Master counts legs for a living.",
        "Centipede|Millipede|Worm|Slug|Snail": "Not an insect. The Master is disgusted on two levels."
      }
    },
    {
      id: "cocktails", emoji: "🍹", prompt: "Name a cocktail",
      answers: [
        "Mojito", "Margarita", "Martini", "Pina Colada", "Cosmopolitan|Cosmo", "Espresso Martini", "Old Fashioned",
        "Pornstar Martini|Passion fruit martini", "Daiquiri|Strawberry daiquiri", "Bloody Mary", "Long Island Iced Tea",
        "Sex on the Beach", "Aperol Spritz|Spritz", "Negroni", "Manhattan", "Mai Tai", "Tequila Sunrise", "Caipirinha",
        "Moscow Mule", "White Russian", "Black Russian", "Whisky Sour|Whiskey Sour", "Amaretto Sour", "Cuba Libre|Rum and Coke",
        "Tom Collins", "Sidecar", "Mint Julep", "Mimosa", "Bellini", "Kir Royale|Kir", "Sangria", "Paloma",
        "Dark and Stormy|Dark n Stormy", "Zombie", "Hurricane", "Singapore Sling", "Gimlet", "Sazerac", "Boulevardier",
        "French 75", "Bramble", "Hugo Spritz|Hugo", "Screwdriver", "Harvey Wallbanger", "Grasshopper", "Brandy Alexander",
        "Irish Coffee", "Pimms|Pimms Cup", "Mudslide", "Blue Lagoon", "Woo Woo", "Sea Breeze", "Bucks Fizz",
        "Rusty Nail", "Godfather", "Aviation", "Corpse Reviver", "Clover Club", "Pisco Sour", "Michelada", "Snowball",
        "Appletini", "Lemon Drop", "Gin and Tonic|G and T|GT"
      ],
      traps: { "Jagerbomb|Vodka Red Bull|VK": "That's not a cocktail, that's a Tuesday night in Concert Square." }
    },
    {
      id: "cats", emoji: "🐅", prompt: "Name a member of the cat family (big or small, wild)",
      answers: [
        "Lion", "Tiger", "Leopard", "Cheetah", "Jaguar", "Panther|Black panther", "Puma|Cougar|Mountain lion",
        "Lynx", "Snow leopard", "Ocelot", "Bobcat", "Caracal", "Serval", "Clouded leopard", "Wildcat|Scottish wildcat",
        "Margay", "Jaguarundi", "Sand cat", "Fishing cat", "Pallas cat|Manul", "Liger", "Tigon", "Sabre-toothed tiger|Smilodon"
      ],
      traps: { "Garfield|Tom|Cat in the Hat": "Cartoon. The Master wants nature documentaries.", "Hyena": "Looks catty, is actually its own thing. Nice try." }
    },
    {
      id: "rhymes-cat", emoji: "🐈", prompt: "Name a word that rhymes with CAT",
      exact: true,
      answers: [
        "Hat", "Bat", "Mat", "Rat", "Sat", "Fat", "Pat", "Flat", "Chat", "That", "Splat", "Vat", "Brat", "Spat",
        "Gnat", "Slat", "Drat", "Scat", "Tat", "At", "Matt", "Combat", "Format", "Acrobat", "Aristocrat", "Habitat",
        "Diplomat", "Thermostat", "Democrat", "Doormat", "Wombat", "Cravat", "Laundromat", "Copycat", "Chitchat",
        "Bureaucrat", "Autocrat", "Dingbat", "Hazmat", "Nonfat", "Sprat", "Begat", "Polecat", "Tomcat", "Wildcat",
        "Bobcat", "Meerkat", "Muskrat", "Ziggurat", "Fruitbat|Fruit bat", "Pussycat", "Thereat", "Whereat", "Expat",
        "Technocrat", "Plutocrat", "Rat-a-tat", "Stat", "Prat", "Zat", "Kat"
      ],
      traps: { "Cat": "Rhyming a word with itself. The Master has seen toddlers with more ambition." }
    },
    {
      id: "dinosaurs", emoji: "🦖", prompt: "Name a dinosaur",
      answers: [
        "Tyrannosaurus Rex|T-Rex|T Rex|Tyrannosaurus|Trex", "Triceratops", "Velociraptor|Raptor", "Stegosaurus",
        "Brachiosaurus", "Diplodocus", "Spinosaurus", "Ankylosaurus", "Brontosaurus", "Iguanodon", "Allosaurus",
        "Apatosaurus", "Parasaurolophus", "Pachycephalosaurus", "Archaeopteryx", "Giganotosaurus", "Carnotaurus",
        "Dilophosaurus", "Gallimimus", "Compsognathus", "Deinonychus", "Megalosaurus", "Oviraptor", "Protoceratops",
        "Therizinosaurus", "Utahraptor", "Argentinosaurus", "Baryonyx", "Styracosaurus", "Maiasaura", "Microraptor",
        "Troodon", "Hadrosaurus", "Edmontosaurus", "Coelophysis", "Plateosaurus", "Kentrosaurus", "Mamenchisaurus",
        "Herrerasaurus", "Eoraptor", "Corythosaurus", "Lambeosaurus", "Ceratosaurus", "Suchomimus", "Albertosaurus"
      ],
      traps: {
        "Pterodactyl|Pteranodon|Pterosaur": "Flying reptile, NOT a dinosaur. The Master is unbearably smug about this.",
        "Plesiosaur|Plesiosaurus|Mosasaurus|Ichthyosaur": "Marine reptile, not a dinosaur. The Master went to the museum.",
        "Dimetrodon": "Older than the dinosaurs. Not a dinosaur. Classic trap.",
        "Mammoth|Woolly mammoth|Sabre-toothed tiger": "That's a mammal. Wrong era, wrong everything.",
        "Barney|Indominus Rex": "Fictional. The Master has also seen the films."
      }
    },
    {
      id: "pasta", emoji: "🍝", prompt: "Name a type of pasta",
      answers: [
        "Spaghetti", "Penne", "Fusilli|Twists|Twirls", "Macaroni", "Lasagne|Lasagna", "Tagliatelle", "Linguine", "Ravioli",
        "Tortellini", "Farfalle|Bow tie|Bow ties|Bows", "Rigatoni", "Fettuccine", "Gnocchi", "Conchiglie|Shells", "Orzo",
        "Cannelloni", "Pappardelle", "Orecchiette", "Vermicelli", "Tortiglioni", "Ziti", "Bucatini", "Capellini|Angel hair",
        "Cavatappi", "Ditalini", "Gemelli", "Radiatori", "Rotini", "Paccheri", "Casarecce", "Strozzapreti", "Trofie",
        "Campanelle", "Agnolotti", "Cappelletti", "Mafaldine", "Lumache", "Stelline", "Anelli", "Fregola", "Garganelli",
        "Manicotti", "Tortelloni", "Mezzelune"
      ],
      traps: { "Noodles|Ramen|Udon": "That's noodles. An Italian grandmother somewhere just fainted." }
    },
    {
      id: "gemstones", emoji: "💎", prompt: "Name a gemstone",
      answers: [
        "Diamond", "Ruby", "Emerald", "Sapphire", "Pearl", "Amethyst", "Opal", "Topaz", "Jade", "Garnet", "Aquamarine",
        "Turquoise", "Onyx", "Peridot", "Tanzanite", "Citrine", "Tourmaline", "Moonstone", "Lapis Lazuli", "Amber",
        "Quartz|Rose quartz", "Jasper", "Agate", "Obsidian", "Malachite", "Zircon", "Spinel", "Alexandrite",
        "Tigers Eye|Tiger eye", "Bloodstone", "Carnelian", "Morganite", "Jet", "Coral", "Hematite", "Labradorite",
        "Beryl", "Kunzite", "Iolite", "Sunstone", "Fluorite"
      ],
      traps: { "Cubic Zirconia|Rhinestone|Glass": "That's a fake. The Master can tell.", "Kryptonite|Infinity Stone": "Fictional. And frankly dangerous." }
    },
    {
      id: "uk-cities", emoji: "🏙️", prompt: "Name a city in the UK",
      answers: [
        "London", "Manchester", "Liverpool", "Birmingham", "Leeds", "Glasgow", "Edinburgh", "Bristol", "Cardiff",
        "Belfast", "Sheffield", "Newcastle|Newcastle upon Tyne", "Nottingham", "Leicester", "Oxford", "Cambridge",
        "Brighton|Brighton and Hove", "Southampton", "York", "Bath", "Aberdeen", "Dundee", "Swansea", "Coventry",
        "Bradford", "Hull|Kingston upon Hull", "Plymouth", "Portsmouth", "Stoke-on-Trent|Stoke", "Derby",
        "Wolverhampton", "Sunderland", "Exeter", "Norwich", "Canterbury", "Lincoln", "Durham", "Chester", "Carlisle",
        "Inverness", "Stirling", "Perth", "Newport", "Lancaster", "Preston", "Salford", "Wakefield", "Peterborough",
        "Worcester", "Winchester", "Gloucester", "Hereford", "Lichfield", "Ripon", "Wells", "Truro", "Ely",
        "Chelmsford", "Southend|Southend-on-Sea", "Milton Keynes", "Doncaster", "Colchester", "St Albans",
        "Armagh", "Derry|Londonderry", "Lisburn", "Newry", "Bangor", "St Davids", "St Asaph", "Wrexham",
        "Westminster", "Dunfermline"
      ],
      traps: { "Birkenhead|Bootle|Wigan|Warrington|Blackpool|Reading|Croydon": "That's a town, not a city. The Master checked the royal charter." }
    },
    {
      id: "flowers", emoji: "🌸", prompt: "Name a flower",
      answers: [
        "Rose", "Tulip", "Daisy", "Sunflower", "Lily", "Daffodil", "Orchid", "Lavender", "Carnation", "Poppy",
        "Bluebell", "Dandelion", "Iris", "Violet", "Pansy", "Marigold", "Chrysanthemum", "Hydrangea", "Peony", "Lotus",
        "Jasmine", "Geranium", "Begonia", "Petunia", "Crocus", "Snowdrop", "Hyacinth", "Primrose", "Buttercup",
        "Foxglove", "Lilac", "Magnolia", "Camellia", "Azalea", "Rhododendron", "Dahlia", "Gerbera", "Freesia",
        "Gardenia", "Hibiscus", "Honeysuckle", "Forget-me-not", "Sweet pea", "Cornflower", "Anemone", "Aster",
        "Bougainvillea", "Lupin|Lupine", "Snapdragon", "Zinnia", "Cosmos", "Gladiolus|Gladioli", "Amaryllis", "Clematis",
        "Wisteria", "Fuchsia", "Heather", "Edelweiss", "Protea", "Lily of the valley", "Cherry blossom|Sakura",
        "Thistle", "Clover", "Bird of paradise", "Calendula", "Nasturtium", "Sweet william", "Delphinium",
        "Ranunculus", "Alstroemeria", "Gypsophila|Babys breath", "Morning glory", "Periwinkle", "Cyclamen",
        "Poinsettia", "Water lily", "Lobelia", "Verbena", "Salvia", "Allium"
      ],
      traps: { "Cauliflower": "It has 'flower' in it. That's where the similarity ends." }
    },
    {
      id: "trees", emoji: "🌳", prompt: "Name a type of tree",
      answers: [
        "Oak", "Pine", "Maple", "Birch|Silver birch", "Willow|Weeping willow", "Ash", "Elm", "Beech", "Cedar", "Spruce",
        "Fir|Douglas fir", "Redwood", "Sequoia", "Palm|Palm tree", "Yew", "Horse chestnut|Conker tree", "Sweet chestnut|Chestnut",
        "Sycamore", "Poplar", "Holly", "Hawthorn", "Rowan|Mountain ash", "Hazel", "Alder", "Larch", "Cypress",
        "Eucalyptus|Gum tree", "Magnolia", "Cherry", "Apple", "Pear", "Plum", "Olive", "Lemon", "Orange", "Fig",
        "Walnut", "Baobab", "Banyan", "Acacia", "Mahogany", "Teak", "Ebony", "Lime|Linden", "Juniper", "Hornbeam",
        "Aspen", "Hickory", "Dogwood", "Ginkgo", "Monkey puzzle", "Rubber tree", "Jacaranda", "Mango", "Hemlock",
        "Tulip tree", "Joshua tree", "Dragon tree", "Christmas tree", "Coconut|Coconut palm", "Cork oak", "Almond",
        "Cottonwood", "Sassafras", "Elder|Elderberry"
      ],
      traps: { "Bamboo": "Bamboo is a grass. The Master has a botany degree.", "Bonsai": "That's a tiny tree haircut, not a species.", "Family tree": "Lovely. Not a plant." }
    },
    {
      id: "instruments", emoji: "🎻", prompt: "Name a musical instrument",
      answers: [
        "Guitar|Electric guitar|Acoustic guitar", "Piano", "Drums|Drum|Drum kit", "Violin|Fiddle", "Trumpet", "Flute",
        "Saxophone|Sax", "Cello", "Clarinet", "Bass guitar|Bass", "Harp", "Trombone", "Ukulele|Uke", "Harmonica",
        "Keyboard", "Organ", "Accordion", "Banjo", "Tuba", "French horn|Horn", "Oboe", "Bassoon", "Viola",
        "Double bass|Upright bass|Contrabass", "Xylophone", "Glockenspiel", "Triangle", "Tambourine", "Bagpipes",
        "Recorder", "Piccolo", "Cornet", "Euphonium", "Mandolin", "Sitar", "Tabla", "Bongos", "Congas", "Cymbals",
        "Timpani|Kettle drum", "Marimba", "Vibraphone", "Harpsichord", "Synthesizer|Synth|Synthesiser", "Didgeridoo",
        "Kazoo", "Maracas", "Castanets", "Steel drum|Steel pan", "Lute", "Lyre", "Zither", "Balalaika", "Bodhran",
        "Melodica", "Ocarina", "Cajon", "Djembe", "Theremin", "Bugle", "Pan pipes|Pan flute", "Tin whistle|Penny whistle",
        "Snare drum", "Gong", "Cowbell", "Koto", "Shamisen", "Erhu", "Hurdy-gurdy", "Dulcimer", "Celesta", "Sousaphone",
        "Bouzouki", "Kalimba|Thumb piano", "Handpan", "Harmonium"
      ],
      traps: { "Voice|Vocals": "The Master has heard you sing. That is not an instrument.", "Air guitar": "Imaginary. Like your chances." }
    },
    {
      id: "ball-sports", emoji: "🏀", prompt: "Name a sport played with a ball",
      answers: [
        "Football|Soccer", "Basketball", "Tennis", "Cricket", "Rugby|Rugby union|Rugby league", "Golf", "Baseball",
        "Volleyball", "American football|NFL|Gridiron", "Hockey|Field hockey", "Table tennis|Ping pong", "Netball",
        "Handball", "Water polo", "Squash", "Snooker", "Pool|Billiards", "Bowling|Ten-pin bowling|Tenpin bowling",
        "Lacrosse", "Polo", "Softball", "Dodgeball", "Rounders", "Bowls|Lawn bowls", "Croquet", "Hurling",
        "Gaelic football", "Australian rules football|Aussie rules|AFL", "Futsal", "Beach volleyball", "Padel",
        "Racquetball", "Pickleball", "Korfball", "Sepak takraw", "Kickball", "Petanque|Boules", "Bocce",
        "Pelota|Basque pelota|Jai alai", "Fives", "Real tennis", "Footvolley", "Teqball", "Goalball", "Tchoukball",
        "Wallball", "Kabaddi"
      ],
      traps: {
        "Ice hockey": "That's a puck. The Master wears glasses but not THAT strong.",
        "Badminton": "Shuttlecock. Feathers. Not a ball. The Master is a stickler.",
        "Curling": "A stone. Pushed. With brooms. Not a ball.",
        "Quidditch": "The Master would love to see you try it, though."
      }
    },
    {
      id: "herbs-spices", emoji: "🌿", prompt: "Name a herb or spice",
      answers: [
        "Basil", "Oregano", "Thyme", "Rosemary", "Parsley", "Mint", "Coriander|Cilantro", "Sage", "Cinnamon",
        "Black pepper|Pepper|Peppercorn", "Paprika|Smoked paprika", "Cumin", "Turmeric", "Ginger", "Dill", "Chives",
        "Bay leaf|Bay", "Nutmeg", "Cloves|Clove", "Cardamom", "Chilli|Chili|Chilli powder|Chilli flakes", "Garlic",
        "Saffron", "Tarragon", "Cayenne|Cayenne pepper", "Fennel|Fennel seed", "Star anise", "Aniseed|Anise", "Vanilla",
        "Allspice", "Mustard|Mustard seed", "Fenugreek", "Sumac", "Zaatar", "Lemongrass", "Marjoram", "Caraway",
        "Mace", "Juniper", "Garam masala", "Curry powder", "Chinese five spice|Five spice", "Lavender", "Chervil",
        "Lovage", "Sorrel", "Borage", "Sesame", "Poppy seed", "Nigella|Black seed|Kalonji", "Asafoetida|Hing",
        "Lime leaves|Kaffir lime leaves", "Curry leaves", "Horseradish", "Wasabi", "Celery salt", "Ras el hanout"
      ],
      traps: { "Salt|Sea salt": "Salt is a mineral, you absolute rock.", "Ketchup|Mayo|Mayonnaise": "That's a condiment. The Master's eye is twitching." }
    },
    {
      id: "cheese", emoji: "🧀", prompt: "Name a type of cheese",
      answers: [
        "Cheddar", "Mozzarella", "Brie", "Parmesan|Parmigiano Reggiano", "Feta", "Gouda", "Camembert", "Stilton",
        "Edam", "Emmental|Swiss|Swiss cheese|Emmentaler", "Gruyere", "Halloumi", "Ricotta", "Mascarpone", "Cream cheese|Philadelphia",
        "Cottage cheese", "Goats cheese|Goat cheese|Chevre", "Blue cheese", "Roquefort", "Gorgonzola", "Manchego",
        "Red Leicester", "Double Gloucester", "Wensleydale", "Lancashire", "Cheshire", "Caerphilly", "Monterey Jack",
        "Colby", "Pepper jack", "Provolone", "Pecorino", "Paneer", "Burrata", "Taleggio", "Comte", "Raclette",
        "Jarlsberg", "Havarti", "Boursin", "Port Salut", "Reblochon", "Munster", "Limburger", "Brunost|Gjetost",
        "Danish blue", "Dolcelatte", "Fontina", "Asiago", "Grana Padano", "Queso fresco", "Babybel", "American cheese",
        "Leerdammer", "Shropshire Blue", "Stinking Bishop", "Cornish Yarg|Yarg", "Applewood", "Dairylea"
      ],
      traps: { "Cheesecake": "That's a dessert wearing a cheese costume." }
    },
    {
      id: "pizza", emoji: "🍕", prompt: "Name a pizza topping",
      answers: [
        "Pepperoni", "Cheese|Mozzarella", "Mushroom|Mushrooms", "Ham", "Pineapple", "Onion|Onions|Red onion",
        "Peppers|Pepper|Green pepper|Bell pepper", "Olives|Olive|Black olives", "Sausage", "Chicken", "Bacon",
        "Jalapenos|Jalapeno", "Spinach", "Tomato|Tomatoes", "Sweetcorn|Corn", "Beef|Minced beef|Ground beef",
        "Anchovies|Anchovy", "Tuna", "Chorizo", "Salami", "Prosciutto|Parma ham", "Basil", "Rocket|Arugula", "Garlic",
        "BBQ sauce|Barbecue sauce", "Pesto", "Artichoke", "Feta", "Goats cheese|Goat cheese", "Parmesan",
        "Chilli flakes|Chilli|Chili", "Egg", "Prawns|Shrimp", "Meatballs", "Sun-dried tomatoes", "Capers", "Oregano",
        "Nduja", "Pulled pork", "Doner meat|Kebab meat|Kebab", "Ricotta", "Gorgonzola", "Aubergine|Eggplant",
        "Courgette|Zucchini", "Broccoli", "Potato", "Truffle", "Hot honey|Honey", "Spicy beef", "Pastrami"
      ],
      traps: { "Chips|Fries": "On a pizza? The Master needs a lie down." }
    },
    {
      id: "fruit", emoji: "🍓", prompt: "Name a fruit",
      answers: [
        "Apple", "Banana", "Orange", "Strawberry", "Grape|Grapes", "Pear", "Mango", "Pineapple", "Watermelon", "Cherry",
        "Peach", "Lemon", "Kiwi|Kiwi fruit", "Raspberry", "Blueberry", "Plum", "Lime", "Melon", "Coconut", "Pomegranate",
        "Grapefruit", "Apricot", "Blackberry", "Papaya|Pawpaw", "Passion fruit", "Lychee|Litchi", "Fig", "Nectarine",
        "Cantaloupe", "Honeydew|Honeydew melon", "Avocado", "Tomato", "Clementine", "Tangerine", "Satsuma", "Mandarin",
        "Date", "Guava", "Dragon fruit|Pitaya", "Star fruit|Carambola", "Persimmon|Sharon fruit", "Quince", "Cranberry",
        "Gooseberry", "Blackcurrant", "Redcurrant", "Elderberry", "Mulberry", "Rhubarb", "Olive", "Durian",
        "Jackfruit", "Rambutan", "Mangosteen", "Kumquat", "Plantain", "Damson", "Greengage", "Loganberry",
        "Boysenberry", "Cloudberry", "Ugli fruit", "Physalis|Cape gooseberry", "Tamarind", "Soursop", "Feijoa",
        "Medlar", "Sloe", "Acai", "Goji berry|Goji", "Yuzu", "Lingonberry", "Breadfruit", "Ackee", "Kiwano|Horned melon",
        "Longan", "Pomelo", "Bilberry", "Huckleberry", "Prickly pear", "Cherimoya|Custard apple", "Salak|Snake fruit"
      ],
      traps: { "Fruit pastilles|Jelly babies|Skittles": "That's sweets. The Master's dentist says no." }
    },
    {
      id: "veg", emoji: "🥕", prompt: "Name a vegetable",
      answers: [
        "Carrot", "Potato", "Broccoli", "Onion", "Peas|Pea", "Cabbage", "Cauliflower", "Lettuce", "Spinach", "Cucumber",
        "Pepper|Bell pepper|Capsicum", "Sweetcorn|Corn|Maize|Corn on the cob", "Mushroom", "Courgette|Zucchini",
        "Aubergine|Eggplant", "Leek", "Garlic", "Celery", "Asparagus", "Brussels sprout|Sprouts|Sprout|Brussel sprout",
        "Green beans|Green bean|French beans|String beans", "Runner beans|Runner bean", "Broad beans|Broad bean|Fava beans",
        "Kale", "Beetroot|Beet", "Parsnip", "Turnip", "Swede|Rutabaga", "Radish", "Sweet potato", "Yam", "Pumpkin",
        "Butternut squash|Squash", "Artichoke|Globe artichoke", "Celeriac", "Fennel", "Kohlrabi", "Okra|Ladies fingers",
        "Pak choi|Bok choy", "Chard|Swiss chard", "Rocket|Arugula", "Watercress", "Spring onion|Scallion|Green onion",
        "Shallot", "Chilli|Chili|Chilli pepper", "Beansprouts|Bean sprouts", "Mangetout|Snow pea|Snow peas",
        "Sugar snap peas|Sugar snap", "Edamame", "Jerusalem artichoke", "Cassava", "Taro", "Endive", "Chicory",
        "Radicchio", "Marrow", "Horseradish", "Daikon", "Bamboo shoots|Bamboo shoot", "Water chestnut", "Salsify",
        "Samphire", "Collard greens|Collards", "Mustard greens", "Tomato", "Gherkin", "Rhubarb"
      ],
      traps: { "Chips|Crisps|Fries": "A potato that's been through a lot. Doesn't count.", "Ketchup": "Some politicians tried. The Master did not agree." }
    },
    {
      id: "dogs", emoji: "🐕", prompt: "Name a breed of dog",
      answers: [
        "Labrador|Labrador retriever|Lab", "Golden retriever", "German shepherd|Alsatian", "Poodle", "French bulldog|Frenchie",
        "Bulldog|English bulldog|British bulldog", "Beagle", "Rottweiler", "Dachshund|Sausage dog", "Pug", "Chihuahua",
        "Husky|Siberian husky", "Boxer", "Border collie", "Yorkshire terrier|Yorkie", "Shih Tzu", "Dalmatian",
        "Great Dane", "Doberman|Dobermann|Doberman pinscher", "Cocker spaniel", "Springer spaniel",
        "Staffordshire bull terrier|Staffie|Staffy|Staffordshire", "Jack Russell|Jack Russell terrier", "Corgi",
        "Pomeranian", "Greyhound", "Whippet", "Bichon frise|Bichon", "Cavalier King Charles spaniel|King Charles spaniel|Cavalier",
        "Saint Bernard|St Bernard", "Bernese mountain dog", "Newfoundland", "Shiba Inu", "Akita", "Chow chow",
        "Samoyed", "Alaskan malamute|Malamute", "Weimaraner", "Vizsla", "Pointer", "Irish setter|Setter|English setter",
        "Bloodhound", "Basset hound", "Afghan hound", "Irish wolfhound", "Schnauzer", "West Highland terrier|Westie",
        "Scottish terrier|Scottie", "Bull terrier", "Pit bull|American pit bull terrier", "Maltese", "Lhasa apso",
        "Shar pei", "Rough collie|Collie", "Old English sheepdog|Sheepdog", "Shetland sheepdog|Sheltie", "Cockapoo",
        "Labradoodle", "Cavapoo", "Basenji", "Papillon", "Border terrier", "Airedale|Airedale terrier", "Mastiff",
        "Cane corso", "Rhodesian ridgeback", "Australian shepherd", "Kelpie", "Lurcher", "Saluki", "Bullmastiff",
        "Boston terrier", "Pekingese", "Havanese", "Spitz", "Dingo", "Goldendoodle", "Bedlington terrier"
      ],
      traps: { "Wolf|Fox": "Wild animal. The Master suggests you don't try to walk it.", "Scooby Doo|Snoopy": "Cartoon. Breed unknown. Ruh-roh." }
    },
    {
      id: "birds", emoji: "🐦", prompt: "Name a bird",
      answers: [
        "Robin", "Eagle", "Pigeon", "Sparrow", "Owl", "Parrot", "Penguin", "Crow", "Seagull|Gull", "Blackbird", "Swan",
        "Duck", "Flamingo", "Ostrich", "Peacock|Peafowl|Peahen", "Hawk", "Falcon|Peregrine falcon", "Kingfisher",
        "Woodpecker", "Hummingbird", "Pelican", "Toucan", "Magpie", "Starling", "Wren", "Blue tit", "Great tit",
        "Goldfinch", "Chaffinch", "Finch", "Thrush", "Swallow", "Swift", "House martin|Martin", "Heron", "Stork",
        "Crane", "Puffin", "Albatross", "Vulture", "Condor", "Red kite|Kite", "Buzzard", "Kestrel", "Osprey", "Goose",
        "Chicken|Hen|Rooster|Cockerel", "Turkey", "Pheasant", "Partridge", "Grouse", "Quail", "Dove", "Raven", "Jackdaw",
        "Rook", "Jay", "Blue jay", "Cuckoo", "Nightingale", "Skylark|Lark", "Emu", "Kiwi", "Cassowary",
        "Budgie|Budgerigar", "Cockatoo", "Macaw", "Parakeet", "Canary", "Lovebird", "Cormorant", "Gannet",
        "Kookaburra", "Moorhen", "Coot", "Mallard", "Sandpiper", "Curlew", "Lapwing", "Plover", "Oystercatcher",
        "Tern", "Bullfinch", "Greenfinch", "Nuthatch", "Dunnock", "Yellowhammer", "Roadrunner", "Mockingbird",
        "Cardinal", "Ibis", "Egret", "Spoonbill", "Hornbill", "Lyrebird", "Secretary bird", "Dodo", "Liver bird"
      ],
      traps: { "Bat": "Mammal with wings. The Master isn't falling for it.", "Pterodactyl": "Reptile. Extinct. Not a bird. Three strikes." }
    },
    {
      id: "cars", emoji: "🚗", prompt: "Name a car manufacturer",
      answers: [
        "Ford", "Toyota", "BMW", "Mercedes|Mercedes-Benz|Merc", "Audi", "Volkswagen|VW", "Ferrari", "Tesla", "Honda",
        "Nissan", "Lamborghini|Lambo", "Porsche", "Vauxhall", "Kia", "Hyundai", "Mazda", "Jaguar", "Land Rover|Range Rover",
        "Aston Martin", "Bentley", "Rolls-Royce|Rolls Royce", "McLaren", "Mini", "Chevrolet|Chevy", "Peugeot", "Renault",
        "Fiat", "Volvo", "Subaru", "Mitsubishi", "Suzuki", "Lexus", "Lotus", "Opel", "Citroen", "Alfa Romeo", "Maserati",
        "Saab", "Skoda", "Seat", "Cupra", "Dacia", "Bugatti", "Jeep", "Dodge", "Chrysler", "Cadillac", "Buick", "GMC",
        "Lincoln", "Infiniti", "Acura", "Genesis", "BYD", "MG", "Polestar", "Rivian", "Lucid", "Smart", "DS", "Alpine",
        "Koenigsegg", "Pagani", "Lancia", "Daewoo", "Rover", "Morgan", "TVR", "Hummer", "Chery", "Geely", "Tata",
        "Mahindra", "Proton", "Lada", "Trabant", "Abarth", "Ram", "Pontiac", "Datsun", "Reliant", "Triumph", "Austin",
        "Hillman", "Talbot", "Xpeng", "Nio", "Ineos", "Maybach", "De Lorean|DeLorean"
      ],
      traps: { "Harley Davidson|Ducati|Yamaha|Kawasaki": "Motorbikes. The Master can count wheels.", "Uber": "That's a taxi app. The Master takes the bus." }
    },
    {
      id: "transport", emoji: "🚆", prompt: "Name a mode of transport",
      answers: [
        "Car", "Bus", "Train", "Bicycle|Bike|Cycle|Cycling", "Plane|Aeroplane|Airplane|Aircraft", "Boat", "Ship",
        "Motorbike|Motorcycle", "Taxi|Cab", "Tram", "Underground|Tube|Subway|Metro|Merseyrail", "Helicopter", "Scooter",
        "Lorry|Truck", "Van", "Ferry", "Coach", "Walking|Walk|On foot|Feet", "Skateboard", "Horse", "Hot air balloon",
        "Rocket", "Submarine", "Yacht", "Canoe", "Kayak", "Rowing boat|Row boat", "Sailboat|Sailing boat", "Hovercraft",
        "Jet ski", "Tuk tuk|Auto rickshaw", "Rickshaw", "Gondola", "Cable car", "Monorail", "Segway", "Unicycle",
        "Tandem", "Roller skates|Rollerblades|Skates", "Snowmobile", "Sledge|Sled|Sleigh", "Camel", "Elephant", "Donkey",
        "Airship|Zeppelin|Blimp", "Glider", "Jetpack", "Space shuttle|Spaceship", "Tractor", "Moped", "Limousine|Limo",
        "Narrowboat|Barge", "Raft", "Paddleboard", "Minibus", "Funicular", "Carriage|Horse and carriage", "E-scooter",
        "Pogo stick", "Running|Run", "Swimming|Swim", "Hitchhiking"
      ],
      traps: { "Broomstick|Broom": "Only if you're a witch. The Master checked: you're not.", "Teleportation|Teleport": "Not yet. Not for you." }
    },
    {
      id: "body-parts", emoji: "🦵", prompt: "Name a part of the human body",
      answers: [
        "Head", "Arm", "Leg", "Hand", "Foot|Feet", "Eye", "Nose", "Mouth", "Ear", "Finger", "Toe", "Knee", "Elbow",
        "Shoulder", "Neck", "Back", "Chest", "Stomach|Belly|Tummy", "Hip", "Ankle", "Wrist", "Thumb", "Heel", "Chin",
        "Cheek", "Forehead", "Eyebrow", "Eyelash", "Eyelid", "Lip", "Tongue", "Tooth|Teeth", "Hair", "Skin",
        "Nail|Fingernail|Toenail", "Thigh", "Calf", "Shin", "Bum|Buttocks|Bottom|Backside|Bum cheek|Glutes", "Waist",
        "Palm", "Knuckle", "Jaw", "Throat", "Belly button|Navel", "Armpit", "Brain", "Heart", "Lung", "Liver",
        "Kidney", "Skull", "Spine|Backbone", "Rib", "Bone", "Muscle", "Nostril", "Temple", "Scalp", "Collarbone|Clavicle",
        "Sole", "Groin", "Torso", "Abdomen", "Forearm", "Earlobe", "Gums", "Pupil", "Iris", "Retina", "Pelvis",
        "Kneecap|Patella", "Achilles|Achilles tendon", "Hamstring", "Bicep|Biceps", "Tricep|Triceps", "Appendix",
        "Bladder", "Intestine|Gut|Bowel", "Vein", "Artery", "Blood", "Pancreas", "Spleen", "Gallbladder", "Femur",
        "Tibia", "Oesophagus|Esophagus", "Windpipe|Trachea", "Uvula", "Sternum|Breastbone", "Shoulder blade|Scapula"
      ],
      traps: { "Tail": "The Master has inspected you thoroughly. No tail." }
    },
    {
      id: "jobs", emoji: "👷", prompt: "Name a job",
      answers: [
        "Doctor", "Teacher", "Nurse", "Police officer|Policeman|Policewoman|Cop|Police", "Firefighter|Fireman|Firewoman",
        "Lawyer", "Accountant", "Engineer", "Chef|Cook", "Pilot", "Dentist", "Vet|Veterinarian", "Farmer", "Plumber",
        "Electrician", "Builder", "Carpenter|Joiner", "Mechanic", "Scientist", "Architect", "Pharmacist", "Banker",
        "Journalist", "Actor|Actress", "Singer", "Musician", "Artist", "Writer|Author|Novelist", "Photographer",
        "Hairdresser", "Barber", "Waiter|Waitress|Server", "Cleaner", "Postman|Postwoman|Postal worker",
        "Cashier|Shop assistant|Retail assistant|Sales assistant", "Soldier", "Sailor", "Judge", "Surgeon", "Paramedic",
        "Software developer|Programmer|Developer|Coder|Software engineer", "Designer", "Librarian", "Baker", "Butcher",
        "Fisherman", "Tailor", "Gardener", "Lifeguard", "Astronaut", "Footballer", "Athlete", "Receptionist",
        "Secretary|PA", "Manager", "CEO", "Lecturer|Professor", "Psychologist", "Therapist|Counsellor", "Social worker",
        "Estate agent|Realtor", "Taxi driver", "Bus driver", "Lorry driver|Truck driver|HGV driver", "Security guard|Bouncer",
        "Bartender|Barman|Barmaid", "Dancer", "Comedian", "Magician", "Clown", "Politician|MP", "Economist",
        "Entrepreneur", "Consultant", "Analyst|Financial analyst", "Auditor", "Actuary", "Stockbroker|Trader",
        "Investment banker", "Financial advisor|Financial adviser", "Optician|Optometrist", "Midwife", "Carer",
        "Translator", "Interpreter", "Tour guide", "Flight attendant|Air hostess|Cabin crew|Steward", "Zookeeper",
        "Locksmith", "Roofer", "Painter and decorator|Decorator|Painter", "Bricklayer", "Welder", "Miner",
        "Radiographer", "Physiotherapist|Physio", "Dietitian|Nutritionist", "Detective", "Spy", "Model", "DJ",
        "Influencer|YouTuber", "Priest|Vicar", "Undertaker|Funeral director", "Jockey", "Referee", "Coach",
        "Personal trainer", "Plasterer", "Window cleaner", "Binman|Refuse collector", "Milkman", "Shepherd",
        "Blacksmith", "Jeweller", "Florist", "Barista", "Sommelier", "Archaeologist", "Historian", "Astronomer",
        "Biologist", "Chemist", "Physicist", "Mathematician", "Statistician", "Geologist", "Surveyor", "Solicitor",
        "Barrister", "Paralegal", "Data scientist", "Marketing manager|Marketer", "Recruiter", "Student"
      ],
      traps: { "Unemployed|Nothing": "The Master respects the honesty, if nothing else." }
    },
    {
      id: "shakespeare", emoji: "🎭", prompt: "Name a play by Shakespeare",
      answers: [
        "Romeo and Juliet", "Hamlet", "Macbeth", "Othello", "A Midsummer Nights Dream|Midsummer Nights Dream",
        "King Lear", "The Tempest|Tempest", "Twelfth Night", "Much Ado About Nothing", "Julius Caesar",
        "The Merchant of Venice|Merchant of Venice", "As You Like It", "The Taming of the Shrew|Taming of the Shrew",
        "Richard III|Richard 3|Richard the Third", "Henry V|Henry 5|Henry the Fifth", "Antony and Cleopatra",
        "The Comedy of Errors|Comedy of Errors", "Richard II|Richard 2|Richard the Second",
        "Henry IV|Henry 4|Henry the Fourth", "Henry VI|Henry 6|Henry the Sixth", "Henry VIII|Henry 8|Henry the Eighth",
        "King John", "Coriolanus", "Titus Andronicus", "Timon of Athens", "Troilus and Cressida", "Measure for Measure",
        "Alls Well That Ends Well", "The Merry Wives of Windsor|Merry Wives of Windsor", "The Winters Tale|Winters Tale",
        "Cymbeline", "Pericles", "Loves Labours Lost|Loves Labour Lost", "The Two Gentlemen of Verona|Two Gentlemen of Verona",
        "The Two Noble Kinsmen|Two Noble Kinsmen"
      ],
      traps: { "Doctor Faustus|Faustus": "That's Marlowe. Shakespeare's rival. The Master is scandalised.", "Shakespeare in Love": "That's a film. With Gwyneth Paltrow." }
    },
    {
      id: "greek-gods", emoji: "⚡", prompt: "Name a Greek god or goddess",
      answers: [
        "Zeus", "Poseidon", "Hades", "Athena|Athene", "Apollo", "Aphrodite", "Ares", "Hermes", "Hera", "Artemis",
        "Demeter", "Dionysus", "Hephaestus", "Hestia", "Persephone", "Eros", "Nike", "Gaia", "Kronos|Cronus",
        "Uranus|Ouranos", "Pan", "Helios", "Selene", "Eos", "Hypnos", "Thanatos", "Nemesis", "Hecate", "Iris", "Tyche",
        "Morpheus", "Rhea", "Atlas", "Prometheus", "Hebe", "Asclepius", "Nyx", "Eris", "Phobos", "Triton", "Oceanus",
        "Themis", "Mnemosyne", "Boreas", "Zephyrus", "Aeolus", "Heracles|Hercules", "Chaos", "Harmonia", "Deimos"
      ],
      traps: { "Thor|Odin|Loki": "Norse. Wrong pantheon. The Master throws a thunderbolt anyway.", "Jupiter|Mars|Venus|Neptune|Mercury": "That's the Roman version. The Master is a Greek purist." }
    },
    {
      id: "board-games", emoji: "🎲", prompt: "Name a board game",
      answers: [
        "Monopoly", "Chess", "Scrabble", "Cluedo|Clue", "Snakes and Ladders", "Risk", "Ludo", "Draughts|Checkers",
        "Trivial Pursuit", "Connect Four|Connect 4", "Guess Who", "Backgammon", "Battleships|Battleship", "Operation",
        "Mouse Trap", "Catan|Settlers of Catan", "Game of Life|Life", "Ticket to Ride", "Pandemic", "Carcassonne", "Go",
        "Othello|Reversi", "Mahjong", "Sorry", "Pictionary", "Articulate", "Kerplunk", "Hungry Hippos|Hungry Hungry Hippos",
        "Mastermind", "Stratego", "Boggle", "Frustration|Trouble", "Downfall", "Codenames", "Azul", "Wingspan",
        "Splendor", "Terraforming Mars", "Gloomhaven", "Mancala", "Nine Mens Morris", "Chinese checkers", "Cranium",
        "Rummikub", "Shogi", "Chinese chess|Xiangqi", "Halma", "Dixit", "Kingdomino", "Hotels", "Escape from Colditz",
        "HeroQuest|Hero Quest", "Dominion", "Agricola", "Twilight Struggle", "Scattergories", "Game of Thrones board game"
      ],
      traps: { "Uno|Poker|Snap|Go Fish": "That's a card game. Nice try.", "Jenga|Twister": "No board. The Master looked.", "Fortnite|FIFA": "That's a video game. Go outside." }
    },
    {
      id: "dances", emoji: "💃", prompt: "Name a style of dance",
      answers: [
        "Ballet", "Salsa", "Tango", "Waltz", "Hip hop", "Breakdancing|Breaking|Breakdance", "Tap|Tap dance|Tap dancing",
        "Jazz", "Contemporary", "Ballroom", "Cha cha|Cha cha cha", "Rumba", "Samba", "Foxtrot", "Quickstep",
        "Paso doble", "Jive", "Charleston", "Swing", "Lindy hop", "Flamenco", "Bachata", "Merengue", "Zumba",
        "Line dancing", "Irish dancing|Irish dance|Riverdance", "Morris dancing|Morris", "Belly dancing|Belly dance",
        "Bollywood", "Pole dancing", "Disco", "Twerking|Twerk", "Krump|Krumping", "Square dance|Square dancing",
        "Ceilidh", "Polka", "Conga", "Macarena", "Haka", "Can-can|Cancan", "Vogue|Voguing", "Popping", "Locking",
        "Robot", "Kizomba", "Lambada", "Mambo", "Highland dancing|Highland fling", "Clog dancing", "Hula",
        "Bhangra", "Kathak", "Capoeira", "Street dance", "Modern|Modern dance", "Folk|Folk dance", "Limbo",
        "Viennese waltz", "Shuffle", "Floss"
      ],
      traps: { "Dad dancing": "Painfully real. Not a recognised style." }
    },
    {
      id: "money-slang", emoji: "💷", prompt: "Name a slang word for money",
      answers: [
        "Quid", "Dosh", "Cash", "Dough", "Bread", "Moolah|Moola", "Wonga", "Readies", "Brass", "Loot", "Bucks", "Bob",
        "Grand", "Monkey", "Pony", "Ton", "Score", "Lolly", "Spondulicks|Spondoolies", "Smackers|Smackeroos", "Clams",
        "Bones", "Greenbacks", "Benjamins", "Wad", "Lucre|Filthy lucre", "Shrapnel", "Coppers", "Fiver", "Tenner",
        "Bands", "Racks", "Stacks", "Lettuce", "Cheddar", "Cabbage", "Nicker", "Sovs", "Wedge", "Bank", "Paper",
        "Squids", "P"
      ],
      exact: true,
      traps: { "Money": "That's not slang, that's the actual word. The Master is unimpressed." }
    },
    {
      id: "investments", emoji: "📈", prompt: "Name something you can invest in",
      answers: [
        "Stocks|Shares|Equities|Stock market", "Property|Real estate|Houses|Housing|Bricks and mortar", "Gold",
        "Bonds", "Crypto|Cryptocurrency", "Bitcoin", "Index funds|Index fund|Tracker fund", "ETFs|ETF|Exchange traded fund",
        "Savings account|Savings", "ISA|Stocks and shares ISA|Cash ISA|Lifetime ISA|LISA", "Pension|SIPP|Pension fund",
        "Premium Bonds", "Gilts|Government bonds|Treasuries", "Mutual funds|Unit trust|Unit trusts|Funds", "Silver",
        "Commodities", "Oil", "Forex|Foreign exchange|Currencies", "Options", "Futures", "Derivatives", "REITs|REIT",
        "Hedge funds|Hedge fund", "Private equity", "Venture capital|Startups|Start-ups", "Art", "Wine", "Classic cars",
        "Watches", "Antiques", "Trading cards|Pokemon cards", "Ethereum", "Corporate bonds", "Annuity", "Land",
        "Peer to peer lending|P2P lending|P2P", "Treasury bills|T-bills", "Certificate of deposit|CD|Fixed term deposit",
        "Platinum", "Copper", "Whisky casks|Whisky", "Yourself|Education|Your education", "NFTs|NFT", "Dividend stocks",
        "Small business|A business", "Farmland", "Lego", "Infrastructure"
      ],
      traps: { "Lottery|Lottery tickets|Scratch cards|Gambling": "That's not investing, that's a tax on hope. The Master took FIN101.", "Mattress|Under the mattress": "That's storage, not investing. Inflation says hi." }
    },
    {
      id: "economists", emoji: "🧮", prompt: "Name a famous economist",
      answers: [
        "Adam Smith|Smith", "John Maynard Keynes|Keynes", "Karl Marx|Marx", "Milton Friedman|Friedman",
        "Friedrich Hayek|Hayek", "David Ricardo|Ricardo", "Thomas Malthus|Malthus", "Paul Krugman|Krugman",
        "Joseph Stiglitz|Stiglitz", "Ben Bernanke|Bernanke", "Alan Greenspan|Greenspan", "Janet Yellen|Yellen",
        "Thomas Piketty|Piketty", "Amartya Sen", "Joseph Schumpeter|Schumpeter", "John Stuart Mill|JS Mill",
        "Alfred Marshall", "Paul Samuelson|Samuelson", "Ludwig von Mises|Mises|Von Mises", "Vilfredo Pareto|Pareto",
        "Thorstein Veblen|Veblen", "Daniel Kahneman|Kahneman", "Richard Thaler|Thaler", "Gary Becker",
        "Robert Solow|Solow", "Kenneth Arrow", "John Nash|Nash", "Mervyn King", "Mark Carney|Carney", "Mario Draghi|Draghi",
        "Esther Duflo|Duflo", "Abhijit Banerjee", "Mariana Mazzucato|Mazzucato", "Kate Raworth|Raworth",
        "Steven Levitt|Levitt", "Jeffrey Sachs|Sachs", "Larry Summers|Lawrence Summers", "Nouriel Roubini|Roubini",
        "Hyman Minsky|Minsky", "Irving Fisher", "Arthur Laffer|Laffer", "Ronald Coase|Coase", "Elinor Ostrom|Ostrom",
        "Jean-Baptiste Say", "Robert Shiller|Shiller", "Eugene Fama|Fama", "Harry Markowitz|Markowitz",
        "William Sharpe", "Myron Scholes|Scholes", "Fischer Black", "Robert Merton", "Andrew Bailey",
        "Francois Quesnay|Quesnay", "Ha-Joon Chang", "Yanis Varoufakis|Varoufakis", "Gary Stevenson"
      ],
      traps: { "Warren Buffett|Buffett|Elon Musk|Jeff Bezos": "An investor/billionaire, not an economist. The Master marks you down.", "Rishi Sunak|Rachel Reeves": "A politician. Being in charge of the economy is not the same thing, apparently." }
    },
    {
      id: "indices", emoji: "📊", prompt: "Name a stock market index",
      answers: [
        "FTSE 100|FTSE|Footsie", "S&P 500|S and P 500|SP500|S and P|SP 500", "Dow Jones|Dow|Dow Jones Industrial Average",
        "Nasdaq|Nasdaq Composite|Nasdaq 100", "Nikkei|Nikkei 225", "DAX", "CAC 40|CAC", "Hang Seng", "FTSE 250",
        "Russell 2000", "Euro Stoxx 50|Stoxx 50|Euro Stoxx", "FTSE All-Share|All Share", "IBEX 35|IBEX", "FTSE MIB",
        "AEX", "SMI|Swiss Market Index", "ASX 200", "TSX|S&P TSX", "Sensex|BSE Sensex", "Nifty|Nifty 50", "KOSPI",
        "Shanghai Composite|SSE Composite", "Shenzhen Component", "Bovespa|Ibovespa", "MSCI World", "Straits Times|STI",
        "OMX", "ISEQ", "Wilshire 5000", "VIX", "MSCI Emerging Markets", "FTSE AIM|AIM"
      ],
      traps: { "LSE|London Stock Exchange|NYSE|New York Stock Exchange": "That's an exchange, not an index. The Master just felt a disturbance in the markets." }
    },
    {
      id: "currencies", emoji: "💱", prompt: "Name a currency",
      answers: [
        "Pound|Pound sterling|Sterling|British pound|GBP", "Dollar|US dollar|USD", "Euro|EUR", "Yen|Japanese yen",
        "Rupee", "Yuan|Renminbi|RMB", "Franc|Swiss franc", "Peso", "Rouble|Ruble", "Won", "Krona", "Krone", "Real",
        "Rand", "Lira", "Dinar", "Dirham", "Riyal|Rial", "Baht", "Ringgit", "Zloty", "Forint", "Shekel", "Dong",
        "Rupiah", "Naira", "Shilling", "Koruna", "Leu", "Lev", "Hryvnia", "Cedi", "Kwacha", "Birr", "Taka", "Kip",
        "Tenge", "Lari", "Dram", "Manat", "Som", "Somoni", "Tugrik", "Kyat", "Riel", "Pula", "Lilangeni", "Loti",
        "Ouguiya", "Dalasi", "Leone", "Escudo", "Guarani", "Boliviano", "Sol", "Colon", "Quetzal", "Lempira",
        "Cordoba", "Balboa", "Gourde", "Kuna", "Drachma", "Deutsche Mark|Mark", "Florin|Guilder"
      ],
      traps: { "Bitcoin|Dogecoin|Ethereum": "Crypto. The Master's bank manager won't accept it, and neither will the Master.", "Monopoly money": "The Master once bought Mayfair with that. Still doesn't count." }
    },
    {
      id: "colours", emoji: "🎨", prompt: "Name a colour",
      answers: [
        "Red", "Blue", "Green", "Yellow", "Purple", "Orange", "Pink", "Black", "White", "Brown", "Grey|Gray",
        "Turquoise", "Gold", "Silver", "Navy|Navy blue", "Maroon", "Beige", "Cream", "Lilac", "Lavender", "Violet",
        "Indigo", "Magenta", "Cyan", "Teal", "Aqua", "Burgundy", "Crimson", "Scarlet", "Coral", "Peach", "Salmon",
        "Mauve", "Khaki", "Olive", "Lime", "Mint", "Emerald", "Jade", "Ruby", "Amber", "Bronze", "Copper", "Charcoal",
        "Ivory", "Tan", "Taupe", "Ochre", "Mustard", "Sky blue", "Royal blue", "Cobalt", "Azure", "Fuchsia", "Plum",
        "Rust", "Sepia", "Champagne", "Periwinkle", "Chartreuse", "Vermilion", "Cerise", "Puce", "Ultramarine",
        "Sapphire", "Baby blue", "Hot pink", "Neon green", "Off-white", "Magnolia", "Terracotta", "Lemon"
      ],
      traps: { "Clear|Transparent": "The absence of a colour. Deep. Wrong, but deep." }
    },
    {
      id: "letters", emoji: "🔤", prompt: "Pick a letter of the alphabet",
      exact: true,
      answers: [
        "A", "Z", "B", "X", "Q", "E", "S", "M", "J", "K", "P", "C", "R", "T", "L", "D", "O", "I", "N", "G", "H",
        "Y", "F", "W", "U", "V"
      ],
      traps: { "Alpha|Omega|Beta": "Greek. The Master asked for the alphabet, singular, English, normal." }
    },
    {
      id: "europe", emoji: "🇪🇺", prompt: "Name a country in Europe",
      answers: [
        "France", "Germany", "Spain", "Italy", "United Kingdom|UK|Britain|Great Britain|GB", "Portugal", "Greece",
        "Netherlands|Holland|The Netherlands", "Belgium", "Switzerland", "Sweden", "Norway", "Poland",
        "Ireland|Republic of Ireland|Eire", "Austria", "Denmark", "Russia", "Finland", "England", "Scotland", "Wales",
        "Northern Ireland", "Iceland", "Ukraine", "Croatia", "Czech Republic|Czechia", "Hungary", "Romania", "Bulgaria",
        "Serbia", "Turkey|Turkiye", "Slovakia", "Slovenia", "Luxembourg", "Monaco", "Malta", "Cyprus", "Albania",
        "Montenegro", "Bosnia and Herzegovina|Bosnia", "North Macedonia|Macedonia", "Kosovo", "Lithuania", "Latvia",
        "Estonia", "Belarus", "Moldova", "Andorra", "Liechtenstein", "San Marino", "Vatican City|Vatican|Holy See",
        "Georgia", "Armenia", "Azerbaijan", "Kazakhstan"
      ],
      traps: { "Europe|EU|European Union": "That's the continent/club, not a country. The Master sighs in Brussels.", "Scandinavia|Balkans": "That's a region. The Master wants a country.", "Australia": "That's Australia. With an L. And an entire ocean." }
    },
    {
      id: "eu-capitals", emoji: "🏛️", prompt: "Name a capital city in Europe",
      answers: [
        "London", "Paris", "Berlin", "Madrid", "Rome", "Lisbon", "Dublin", "Amsterdam", "Brussels", "Vienna", "Athens",
        "Oslo", "Stockholm", "Copenhagen", "Helsinki", "Warsaw", "Prague", "Budapest", "Moscow", "Bern|Berne",
        "Reykjavik", "Edinburgh", "Cardiff", "Belfast", "Kyiv|Kiev", "Bucharest", "Sofia", "Belgrade", "Zagreb",
        "Ljubljana", "Bratislava", "Vilnius", "Riga", "Tallinn", "Minsk", "Chisinau", "Tirana", "Skopje", "Sarajevo",
        "Podgorica", "Pristina", "Luxembourg|Luxembourg City", "Valletta", "Monaco", "Vaduz", "Andorra la Vella",
        "San Marino", "Vatican City|Vatican", "Nicosia", "Ankara", "Tbilisi", "Yerevan", "Baku"
      ],
      traps: {
        "Zurich|Geneva": "Switzerland's capital is Bern. The Master is ruthlessly precise.",
        "Istanbul": "Biggest city, not the capital. That's Ankara.",
        "Barcelona|Milan|Munich|Manchester|Liverpool": "Great city. Not a capital. The Master is sorry. (It's not.)"
      }
    },
    {
      id: "us-states", emoji: "🇺🇸", prompt: "Name a US state",
      answers: [
        "California", "Texas", "Florida", "New York", "Hawaii", "Alaska", "Nevada", "Washington", "Georgia", "Ohio",
        "Michigan", "Illinois", "Arizona", "Colorado", "Massachusetts", "Pennsylvania", "New Jersey", "Virginia",
        "North Carolina", "South Carolina", "Tennessee", "Louisiana", "Oregon", "Utah", "Kentucky", "Alabama",
        "Mississippi", "Missouri", "Kansas", "Nebraska", "Oklahoma", "Arkansas", "Iowa", "Minnesota", "Wisconsin",
        "Indiana", "Maryland", "Delaware", "Connecticut", "Rhode Island", "Vermont", "New Hampshire", "Maine",
        "Montana", "Idaho", "Wyoming", "North Dakota", "South Dakota", "New Mexico", "West Virginia"
      ],
      traps: { "Washington DC|DC|District of Columbia": "Not a state. They've been asking for decades.", "Puerto Rico|Guam": "Territory, not a state.", "Hollywood|Los Angeles|Chicago|Miami": "That's a city. The Master owns a map." }
    },
    {
      id: "africa", emoji: "🌍", prompt: "Name a country in Africa",
      answers: [
        "Egypt", "South Africa", "Nigeria", "Kenya", "Morocco", "Ghana", "Ethiopia", "Algeria", "Tunisia", "Libya",
        "Sudan", "South Sudan", "Uganda", "Tanzania", "Rwanda", "Burundi", "Somalia", "Djibouti", "Eritrea", "Zimbabwe",
        "Zambia", "Malawi", "Mozambique", "Madagascar", "Botswana", "Namibia", "Angola",
        "Democratic Republic of the Congo|DRC|DR Congo|Congo Kinshasa|Zaire",
        "Republic of the Congo|Congo|Congo Brazzaville", "Cameroon", "Gabon", "Equatorial Guinea",
        "Central African Republic|CAR", "Chad", "Niger", "Mali", "Burkina Faso", "Senegal", "Gambia|The Gambia",
        "Guinea", "Guinea-Bissau", "Sierra Leone", "Liberia", "Ivory Coast|Cote dIvoire|Cote d Ivoire", "Togo", "Benin",
        "Mauritania", "Cape Verde|Cabo Verde", "Sao Tome and Principe", "Seychelles", "Mauritius", "Comoros", "Lesotho",
        "Eswatini|Swaziland"
      ],
      traps: { "Africa": "That's the continent. All 54 countries of it.", "Wakanda": "Fictional. The Master checked the UN list." }
    },
    {
      id: "asia", emoji: "🌏", prompt: "Name a country in Asia",
      answers: [
        "China", "Japan", "India", "Thailand", "South Korea|Korea|Republic of Korea", "Vietnam", "Indonesia",
        "Philippines", "Malaysia", "Singapore", "North Korea", "Pakistan", "Bangladesh", "Sri Lanka", "Nepal",
        "Saudi Arabia", "United Arab Emirates|UAE|Emirates", "Iran", "Iraq", "Israel", "Afghanistan", "Qatar", "Kuwait",
        "Bahrain", "Oman", "Yemen", "Jordan", "Lebanon", "Syria", "Palestine", "Turkey|Turkiye", "Russia", "Mongolia",
        "Kazakhstan", "Uzbekistan", "Turkmenistan", "Kyrgyzstan", "Tajikistan", "Myanmar|Burma", "Cambodia", "Laos",
        "Brunei", "Bhutan", "Maldives", "East Timor|Timor-Leste", "Taiwan", "Georgia", "Armenia", "Azerbaijan", "Cyprus"
      ],
      traps: { "Hong Kong|Macau|Dubai|Bali": "Not a country. The Master has been there though. Lovely.", "Asia": "That's the whole continent, mate." }
    },
    {
      id: "elements", emoji: "⚗️", prompt: "Name a chemical element",
      answers: [
        "Oxygen", "Hydrogen", "Carbon", "Gold", "Iron", "Helium", "Nitrogen", "Silver", "Copper", "Sodium", "Calcium",
        "Lead", "Uranium", "Neon", "Aluminium|Aluminum", "Zinc", "Potassium", "Lithium", "Magnesium", "Chlorine",
        "Platinum", "Mercury", "Sulphur|Sulfur", "Tin", "Phosphorus", "Plutonium", "Silicon", "Nickel", "Titanium",
        "Argon", "Fluorine", "Iodine", "Cobalt", "Radium", "Chromium", "Krypton", "Tungsten", "Xenon", "Boron",
        "Bromine", "Arsenic", "Manganese", "Beryllium", "Caesium|Cesium", "Radon", "Polonium", "Barium", "Strontium",
        "Bismuth", "Cadmium", "Palladium", "Vanadium", "Selenium", "Germanium", "Gallium", "Indium", "Thorium",
        "Antimony", "Osmium", "Iridium", "Rhodium", "Ruthenium", "Molybdenum", "Zirconium", "Niobium", "Tantalum",
        "Hafnium", "Rhenium", "Thallium", "Tellurium", "Scandium", "Yttrium", "Rubidium", "Francium", "Astatine",
        "Actinium", "Protactinium", "Neptunium", "Americium", "Curium", "Berkelium", "Californium", "Einsteinium",
        "Fermium", "Mendelevium", "Nobelium", "Lawrencium", "Rutherfordium", "Dubnium", "Seaborgium", "Bohrium",
        "Hassium", "Meitnerium", "Darmstadtium", "Roentgenium", "Copernicium", "Nihonium", "Flerovium", "Moscovium",
        "Livermorium", "Tennessine", "Oganesson", "Lanthanum", "Cerium", "Praseodymium", "Neodymium", "Promethium",
        "Samarium", "Europium", "Gadolinium", "Terbium", "Dysprosium", "Holmium", "Erbium", "Thulium", "Ytterbium",
        "Lutetium", "Technetium"
      ],
      traps: {
        "Water|Steel|Bronze|Brass": "That's a compound or alloy. The Master did GCSE Chemistry. Twice.",
        "Kryptonite|Vibranium|Adamantium|Unobtainium": "Fictional. The Master is not a comic book.",
        "Fire|Earth|Air": "Ancient Greek elements. The Master is old, but not THAT old."
      }
    },
    {
      id: "painters", emoji: "🖼️", prompt: "Name a famous painter",
      answers: [
        "Leonardo da Vinci|Da Vinci|Leonardo", "Pablo Picasso|Picasso", "Vincent van Gogh|Van Gogh", "Claude Monet|Monet",
        "Michelangelo", "Rembrandt", "Salvador Dali|Dali", "Frida Kahlo|Kahlo", "Andy Warhol|Warhol", "Banksy",
        "Raphael", "Henri Matisse|Matisse", "Johannes Vermeer|Vermeer", "Edvard Munch|Munch", "Gustav Klimt|Klimt",
        "Pierre-Auguste Renoir|Renoir", "Edgar Degas|Degas", "Paul Cezanne|Cezanne", "JMW Turner|Turner|William Turner",
        "John Constable|Constable", "Jackson Pollock|Pollock", "Georgia OKeeffe|OKeeffe", "Caravaggio",
        "Sandro Botticelli|Botticelli", "Francisco Goya|Goya", "Diego Velazquez|Velazquez", "El Greco", "Titian",
        "Paul Gauguin|Gauguin", "Henri de Toulouse-Lautrec|Toulouse-Lautrec", "Edouard Manet|Manet", "Georges Seurat|Seurat",
        "Wassily Kandinsky|Kandinsky", "Piet Mondrian|Mondrian", "Rene Magritte|Magritte", "Joan Miro|Miro",
        "Mark Rothko|Rothko", "Roy Lichtenstein|Lichtenstein", "David Hockney|Hockney", "Francis Bacon",
        "Lucian Freud", "LS Lowry|Lowry", "Hieronymus Bosch|Bosch", "Pieter Bruegel|Bruegel|Brueghel",
        "Albrecht Durer|Durer", "Jan van Eyck|Van Eyck", "Thomas Gainsborough|Gainsborough", "Edward Hopper|Hopper",
        "Gustave Courbet|Courbet", "Eugene Delacroix|Delacroix", "Marc Chagall|Chagall", "Paul Klee|Klee",
        "Damien Hirst|Hirst", "Tracey Emin|Emin", "Jean-Michel Basquiat|Basquiat", "Keith Haring|Haring", "Bob Ross",
        "Peter Paul Rubens|Rubens", "Caspar David Friedrich", "Egon Schiele|Schiele", "Amedeo Modigliani|Modigliani",
        "Camille Pissarro|Pissarro", "Mary Cassatt|Cassatt", "Artemisia Gentileschi|Gentileschi",
        "Katsushika Hokusai|Hokusai", "Giotto", "Yayoi Kusama|Kusama"
      ],
      traps: { "Donatello": "Sculptor. Also a ninja turtle. Neither is a painter.", "Rodin": "Sculptor. The Thinker is thinking you got that wrong." }
    },
    {
      id: "languages", emoji: "🗣️", prompt: "Name a language",
      answers: [
        "English", "Spanish", "French", "German", "Mandarin|Chinese|Mandarin Chinese", "Arabic", "Italian", "Japanese",
        "Portuguese", "Russian", "Hindi", "Korean", "Dutch", "Greek", "Welsh", "Latin", "Turkish", "Polish", "Swedish",
        "Urdu", "Bengali|Bangla", "Punjabi", "Vietnamese", "Thai", "Indonesian", "Malay", "Persian|Farsi", "Hebrew",
        "Scottish Gaelic|Gaelic", "Irish|Irish Gaelic", "Norwegian", "Danish", "Finnish", "Hungarian", "Czech",
        "Romanian", "Ukrainian", "Swahili", "Tamil", "Telugu", "Cantonese", "Tagalog|Filipino", "Afrikaans", "Zulu",
        "Yoruba", "Igbo", "Hausa", "Amharic", "Somali", "Icelandic", "Catalan", "Basque", "Croatian", "Serbian",
        "Bulgarian", "Slovak", "Slovenian", "Lithuanian", "Latvian", "Estonian", "Albanian", "Armenian", "Georgian",
        "Kurdish", "Pashto", "Nepali", "Sinhala", "Khmer", "Lao", "Burmese", "Mongolian", "Maori", "Hawaiian",
        "Cornish", "Esperanto", "Sign language|BSL|ASL|British Sign Language", "Yiddish", "Gujarati", "Marathi",
        "Kannada", "Malayalam", "Xhosa", "Maltese", "Luxembourgish", "Breton", "Manx", "Sanskrit", "Inuktitut",
        "Quechua", "Navajo", "Cherokee", "Scouse"
      ],
      traps: { "Klingon|Elvish|Dothraki|Parseltongue": "Fictional. The Master speaks it fluently, but it still doesn't count.", "Python|JavaScript|Java|HTML": "Programming language. The Master meant the human kind." }
    },
    {
      id: "fast-food", emoji: "🍔", prompt: "Name a fast food chain",
      answers: [
        "McDonalds|Maccies|Maccas|Mickey Ds|Mcdonald", "KFC|Kentucky Fried Chicken", "Burger King|BK", "Subway",
        "Greggs", "Dominos|Dominoes", "Pizza Hut", "Nandos", "Five Guys", "Taco Bell", "Wendys", "Starbucks",
        "Papa Johns", "Popeyes", "Wimpy", "Chick-fil-A|Chick fil A", "In-N-Out|In and Out|In n Out", "Shake Shack",
        "Dunkin|Dunkin Donuts", "Krispy Kreme", "Tim Hortons", "Pret|Pret a Manger", "Costa|Costa Coffee", "Leon",
        "Wingstop", "Chipotle", "Arbys", "Sonic", "Jack in the Box", "Carls Jr", "Hardees", "Dairy Queen",
        "Little Caesars", "Panda Express", "Wagamama", "Itsu", "Tortilla", "German Doner Kebab|GDK", "Chicken Cottage",
        "Morleys", "Dixy Chicken|Dixy", "White Castle", "Jollibee", "Church's Chicken|Churchs Chicken",
        "Byron", "Honest Burgers", "Slim Chickens"
      ],
      traps: { "Chippy|Chip shop": "A local legend, not a chain. The Master tips its hat.", "Deliveroo|Just Eat|Uber Eats": "That's a delivery app. It brings the food, it isn't the food." }
    },
    {
      id: "bread", emoji: "🥖", prompt: "Name a type of bread",
      answers: [
        "White|White bread", "Brown|Brown bread", "Sourdough", "Baguette|French stick", "Wholemeal|Whole wheat",
        "Ciabatta", "Naan|Nan", "Pitta|Pita", "Bagel", "Focaccia", "Croissant", "Brioche", "Rye", "Garlic bread",
        "Barm|Barm cake|Bap|Bread roll|Roll|Bun|Cob|Batch|Muffin|Bread cake", "Tortilla|Wrap", "Chapati|Roti", "Crumpet",
        "English muffin", "Soda bread", "Pumpernickel", "Paratha", "Bloomer", "Granary", "Seeded|Multigrain",
        "Challah", "Matzo|Matzah", "Cornbread", "Banana bread", "Flatbread", "Lavash", "Injera", "Pretzel",
        "Panettone", "Stollen", "Teacake", "Hot cross bun", "Malt loaf", "Spelt", "Milk bread", "Fougasse", "Pandoro",
        "Bao|Bao bun", "Arepa", "Farl", "Pan de mie|Pain de mie", "Breadstick|Grissini", "Puri", "Kulcha", "Bhatura"
      ],
      traps: { "Toast": "That's just bread that's been through something.", "Breadcrumbs": "Bread, deceased." }
    },
    {
      id: "liverpool", emoji: "🎡", prompt: "Name a Liverpool landmark or icon",
      answers: [
        "Liver Building|Royal Liver Building|Liver Birds|Liver Bird", "Anfield", "Albert Dock|Royal Albert Dock",
        "Cavern Club|Cavern|The Cavern", "Goodison Park|Goodison", "Mersey|River Mersey", "Mersey Ferry|Ferry across the Mersey",
        "Liverpool Cathedral|Anglican Cathedral", "Metropolitan Cathedral|Paddys Wigwam|Catholic Cathedral",
        "Penny Lane", "Strawberry Field|Strawberry Fields", "Lime Street|Lime Street Station", "St Georges Hall",
        "Liverpool One|L1", "Tate Liverpool|Tate", "Pier Head", "Bold Street", "Superlambanana|Superlambananas",
        "Beatles Statue|Beatles", "Echo Arena|M and S Bank Arena|M&S Bank Arena", "Sefton Park",
        "Palm House", "Radio City Tower|St Johns Beacon|Radio City", "Mathew Street|Matthew Street", "Chinatown|Chinese Arch",
        "World Museum", "Museum of Liverpool", "Walker Art Gallery|Walker", "Cunard Building", "Port of Liverpool Building",
        "Three Graces", "Everyman|Everyman Theatre", "Philharmonic|Philharmonic Hall|The Phil", "Liverpool Empire|Empire Theatre",
        "Bombed Out Church|St Lukes", "Williamson Tunnels", "Speke Hall", "Aintree|Grand National", "Crosby Beach|Another Place",
        "Formby", "Concert Square", "Baltic Triangle", "Hope Street", "John Lennon Airport|Liverpool Airport",
        "Everton Stadium|Hill Dickinson Stadium|Bramley-Moore Dock", "Wheel of Liverpool|Liverpool Wheel",
        "Scouse", "LJMU|Liverpool John Moores|John Moores University", "University of Liverpool|Victoria Building",
        "Mersey Tunnel|Queensway Tunnel|Kingsway Tunnel", "Princes Park", "Stanley Park", "Williamson Square",
        "Croxteth Hall", "Calderstones Park", "Otterspool Promenade|Otterspool", "Exchange Flags", "Town Hall|Liverpool Town Hall"
      ],
      traps: { "Old Trafford|Etihad": "Wrong end of the M62. The Master is personally offended.", "Blackpool Tower": "Different town. The Master has been. It was windy." }
    }
    ,
    {
      id: "monopoly", emoji: "🎩", prompt: "Name a property or square on the UK Monopoly board",
      answers: [
        "Mayfair", "Park Lane", "Old Kent Road", "Go", "Jail|Just Visiting", "Free Parking", "Go to Jail", "Kings Cross Station|Kings Cross",
        "Oxford Street", "Bond Street", "Regent Street", "Trafalgar Square", "Leicester Square", "Piccadilly", "Whitechapel Road|Whitechapel",
        "Liverpool Street Station|Liverpool Street", "Fleet Street", "Strand|The Strand", "Pall Mall", "Whitehall", "Euston Road",
        "The Angel Islington|Angel Islington|The Angel", "Pentonville Road", "Coventry Street", "Northumberland Avenue", "Bow Street",
        "Marlborough Street", "Vine Street", "Marylebone Station|Marylebone", "Fenchurch Street Station|Fenchurch Street",
        "Electric Company", "Water Works|Waterworks", "Chance", "Community Chest", "Income Tax", "Super Tax"
      ],
      traps: { "Boardwalk|Park Place|Baltic Avenue": "That's the American board. The Master plays the proper one." }
    },
    {
      id: "tube-lines", emoji: "🚇", prompt: "Name a London Underground line",
      answers: [
        "Central", "Northern", "Piccadilly", "Victoria", "Jubilee", "District", "Circle", "Bakerloo", "Metropolitan",
        "Hammersmith and City|Hammersmith", "Waterloo and City", "Elizabeth|Elizabeth line|Crossrail"
      ],
      traps: { "Overground|DLR|Docklands Light Railway": "Not technically the Underground. The Master is a pedant AND a trainspotter." }
    },
    {
      id: "greek-letters", emoji: "Ω", prompt: "Name a letter of the Greek alphabet",
      answers: [
        "Alpha", "Beta", "Omega", "Delta", "Pi", "Gamma", "Sigma", "Theta", "Lambda", "Epsilon", "Zeta", "Mu", "Phi", "Psi",
        "Chi", "Kappa", "Tau", "Rho", "Eta", "Iota", "Nu", "Xi", "Omicron", "Upsilon"
      ],
      exact: true
    },
    {
      id: "taylor-swift", emoji: "🎤", prompt: "Name a Taylor Swift studio album",
      answers: [
        "1989", "Folklore", "Red", "Reputation", "Midnights", "Lover", "Fearless", "The Tortured Poets Department|TTPD|Tortured Poets Department",
        "Speak Now", "Evermore", "Taylor Swift|Debut", "The Life of a Showgirl|Life of a Showgirl"
      ],
      traps: { "Shake It Off|Love Story|Anti-Hero|Cruel Summer": "That's a song, not an album. Swifties are typing angrily." }
    },
    {
      id: "pixar", emoji: "🧸", prompt: "Name a Pixar film",
      answers: [
        "Toy Story", "Finding Nemo", "Up", "Monsters Inc|Monsters, Inc", "The Incredibles|Incredibles", "Cars", "Inside Out",
        "Coco", "Ratatouille", "WALL-E|Wall E", "Toy Story 2", "Toy Story 3", "Toy Story 4", "Brave", "Finding Dory",
        "Monsters University", "Incredibles 2", "Inside Out 2", "A Bugs Life", "Cars 2", "Cars 3", "Soul", "Luca", "Turning Red",
        "Onward", "The Good Dinosaur|Good Dinosaur", "Elemental", "Lightyear", "Elio"
      ],
      traps: { "Frozen|Moana|Encanto|Shrek|The Lion King|Tangled|Zootopia|Zootropolis": "Not Pixar. The desk lamp is disappointed in you." }
    },
    {
      id: "superheroes", emoji: "🦸", prompt: "Name a superhero",
      answers: [
        "Spider-Man|Spiderman", "Batman", "Superman", "Iron Man", "Wonder Woman", "Captain America", "Thor", "Hulk|The Hulk",
        "Black Panther", "Wolverine", "The Flash|Flash", "Aquaman", "Black Widow", "Captain Marvel", "Deadpool", "Doctor Strange",
        "Green Lantern", "Ant-Man|Antman", "Hawkeye", "Daredevil", "Scarlet Witch|Wanda", "Vision", "Robin", "Supergirl", "Cyborg",
        "Shazam", "Green Arrow", "Storm", "Cyclops", "Jean Grey", "Rogue", "Gambit", "Silver Surfer", "Moon Knight", "Ms Marvel",
        "She-Hulk", "Star-Lord|Starlord", "Groot", "Rocket|Rocket Raccoon", "Gamora", "Nightwing", "Batgirl", "Martian Manhunter",
        "Blue Beetle", "Falcon", "Wasp", "Mister Fantastic|Mr Fantastic", "Invisible Woman", "Human Torch", "The Thing",
        "Professor X", "Beast", "Iceman", "Nightcrawler", "Colossus", "Blade", "Ghost Rider", "Luke Cage", "Iron Fist",
        "Jessica Jones", "Hellboy", "Black Canary", "Zatanna", "Starfire", "Raven", "Beast Boy", "Winter Soldier|Bucky",
        "War Machine", "Shang-Chi", "Captain Britain", "Squirrel Girl"
      ],
      traps: { "Joker|Thanos|Loki|Lex Luthor|Magneto|Venom": "That's a villain. The Master relates, but no." }
    },
    {
      id: "friends", emoji: "☕", prompt: "Name a character from Friends",
      answers: [
        "Rachel|Rachel Green", "Ross|Ross Geller", "Joey|Joey Tribbiani", "Chandler|Chandler Bing", "Monica|Monica Geller",
        "Phoebe|Phoebe Buffay", "Gunther", "Janice", "Mike|Mike Hannigan", "Ursula", "Carol", "Susan", "Emily", "Richard",
        "Ben", "Emma", "Jack Geller", "Judy Geller", "Frank Jr|Frank Buffay", "Tag", "Paolo", "Mr Heckles|Heckles",
        "Ugly Naked Guy", "Estelle", "Julie", "Kathy", "Charlie", "Barry", "Mindy", "Marcel", "Erica", "Mona", "Joshua",
        "Pete", "David", "Eddie", "Treeger|Mr Treeger", "Amy", "Jill", "Gavin", "Rachel's dad|Dr Green"
      ]
    },
    {
      id: "scientists", emoji: "🔬", prompt: "Name a famous scientist",
      answers: [
        "Albert Einstein|Einstein", "Isaac Newton|Newton", "Charles Darwin|Darwin", "Marie Curie|Curie", "Stephen Hawking|Hawking",
        "Galileo|Galileo Galilei", "Nikola Tesla|Tesla", "Thomas Edison|Edison", "Michael Faraday|Faraday", "Louis Pasteur|Pasteur",
        "Niels Bohr|Bohr", "Richard Feynman|Feynman", "Nicolaus Copernicus|Copernicus", "Johannes Kepler|Kepler", "Gregor Mendel|Mendel",
        "Rosalind Franklin", "Alan Turing|Turing", "Archimedes", "Ada Lovelace|Lovelace", "Edwin Hubble|Hubble", "Carl Sagan|Sagan",
        "Robert Oppenheimer|Oppenheimer", "Max Planck|Planck", "Werner Heisenberg|Heisenberg", "Erwin Schrodinger|Schrodinger",
        "Paul Dirac|Dirac", "James Clerk Maxwell|Maxwell", "Ernest Rutherford|Rutherford", "John Dalton|Dalton",
        "Antoine Lavoisier|Lavoisier", "Dmitri Mendeleev|Mendeleev", "Carl Linnaeus|Linnaeus", "Robert Hooke|Hooke",
        "Robert Boyle|Boyle", "Alexander Fleming|Fleming", "Edward Jenner|Jenner", "Francis Crick|Crick", "James Watson",
        "Jane Goodall|Goodall", "Peter Higgs|Higgs", "Enrico Fermi|Fermi", "Alfred Nobel|Nobel", "Alessandro Volta|Volta",
        "Andre-Marie Ampere|Ampere", "Lord Kelvin|Kelvin", "James Joule|Joule", "William Herschel|Herschel", "Edmond Halley|Halley",
        "Tycho Brahe|Brahe", "Hippocrates", "Carl Friedrich Gauss|Gauss", "Leonhard Euler|Euler", "Emmy Noether|Noether",
        "Lise Meitner|Meitner", "Dorothy Hodgkin|Hodgkin", "Jonas Salk|Salk", "Joseph Lister|Lister", "Robert Koch|Koch",
        "Antonie van Leeuwenhoek|Leeuwenhoek", "Brian Cox", "Neil deGrasse Tyson|Neil Degrasse Tyson", "Mary Anning|Anning",
        "Grace Hopper", "Katherine Johnson", "Alexander Graham Bell|Graham Bell", "Guglielmo Marconi|Marconi", "Aristotle",
        "Pythagoras", "Euclid", "Tim Berners-Lee|Berners-Lee", "Jocelyn Bell Burnell", "David Attenborough|Attenborough"
      ],
      traps: { "Bill Nye|Bill Gates|Steve Jobs|Elon Musk": "Famous, yes. Scientist, the Master has notes.", "Frankenstein|Doc Brown|Rick Sanchez": "Fictional. Mad, but fictional." }
    },
    {
      id: "composers", emoji: "🎼", prompt: "Name a classical composer",
      answers: [
        "Mozart", "Beethoven", "Bach", "Tchaikovsky", "Chopin", "Vivaldi", "Handel", "Haydn", "Schubert", "Brahms", "Wagner",
        "Verdi", "Puccini", "Debussy", "Ravel", "Strauss|Johann Strauss|Richard Strauss", "Liszt", "Mendelssohn", "Mahler",
        "Elgar", "Holst", "Vaughan Williams", "Purcell", "Britten", "Rachmaninoff|Rachmaninov", "Stravinsky", "Prokofiev",
        "Shostakovich", "Dvorak", "Grieg", "Sibelius", "Rossini", "Bizet", "Saint-Saens", "Satie", "Gershwin", "Bernstein",
        "Copland", "Philip Glass|Glass", "Einaudi|Ludovico Einaudi", "Paganini", "Schumann", "Berlioz", "Mussorgsky",
        "Rimsky-Korsakov", "Offenbach", "Delius", "Monteverdi", "Pachelbel", "Telemann", "Gluck", "Bruckner", "Mascagni",
        "Faure", "Orff", "Barber|Samuel Barber", "Arvo Part", "John Williams", "Hildegard of Bingen|Hildegard", "Clara Schumann"
      ],
      traps: { "Andrea Bocelli|Katherine Jenkins|Pavarotti": "Brilliant singer. Didn't write it, though." }
    },
    {
      id: "chocolate", emoji: "🍫", prompt: "Name a chocolate bar",
      answers: [
        "Dairy Milk|Cadbury Dairy Milk", "Mars|Mars bar", "Snickers|Marathon", "Twix", "KitKat|Kit Kat", "Galaxy", "Bounty",
        "Milky Way", "Crunchie", "Flake", "Twirl", "Wispa", "Double Decker", "Boost", "Lion|Lion bar", "Toblerone", "Yorkie",
        "Aero", "Picnic", "Fudge", "Freddo", "Caramel|Cadbury Caramel", "Starbar", "Topic", "Turkish Delight|Frys Turkish Delight",
        "Frys Chocolate Cream", "Time Out", "Drifter", "Kinder Bueno|Bueno", "Hersheys|Hershey bar", "Reeses|Reeses Cup",
        "Milkybar", "Fruit and Nut", "Whole Nut", "Ritter Sport", "Lindt|Lindor", "Tonys Chocolonely|Tonys", "Green and Blacks",
        "Butterfinger", "Baby Ruth", "3 Musketeers|Three Musketeers", "Almond Joy", "Mounds", "Payday", "Crunch|Nestle Crunch",
        "Daim", "Ripple", "Fuse", "Moro", "Wonka|Wonka bar", "Dream", "Marble", "Biscuit Boost", "Galaxy Caramel", "Kinder|Kinder Chocolate",
        "Mint Crisp", "Peppermint Aero", "Tiffin", "Chomp", "Curly Wurly", "Fry's Peppermint Cream"
      ],
      traps: { "Ferrero Rocher|Maltesers|Smarties|M&Ms|Celebrations|Quality Street|Roses": "Chocolate, yes. A bar? The Master has measured it. No." }
    },
    {
      id: "crisps", emoji: "🥔", prompt: "Name a crisp flavour",
      answers: [
        "Salt and Vinegar", "Cheese and Onion", "Ready Salted|Plain|Salted|Lightly Salted", "Prawn Cocktail", "Smoky Bacon|Bacon",
        "Roast Chicken|Chicken", "Beef|Roast Beef|Beef and Onion", "Sour Cream and Onion|Sour Cream and Chive", "Barbecue|BBQ",
        "Sweet Chilli|Thai Sweet Chilli", "Pickled Onion", "Salt and Pepper|Sea Salt and Black Pepper|Salt and Black Pepper",
        "Worcester Sauce", "Paprika", "Tomato Ketchup|Ketchup", "Marmite", "Flame Grilled Steak|Steak", "Lamb and Mint",
        "Chicken Tikka|Tikka", "Pizza", "Jalapeno|Jalapeno and Cheese", "Chilli|Hot and Spicy|Spicy", "Mature Cheddar|Cheddar|Cheese",
        "Honey Mustard", "Truffle", "Sea Salt and Cider Vinegar|Cider Vinegar", "Turkey and Stuffing", "Pigs in Blankets",
        "Sausage and Tomato", "Prawn", "Spring Onion", "Sour Cream", "Onion", "Ham and Mustard", "Mexican Chilli",
        "Cheese and Branston|Branston Pickle", "Lime and Black Pepper", "Hoisin Duck|Crispy Duck", "Southern Fried Chicken",
        "Salt and Malt Vinegar", "Wasabi", "Balsamic Vinegar", "Chip Shop Curry|Curry", "Brussels Sprout", "Fish and Chips"
      ],
      traps: { "Pringles|Walkers|Doritos|Monster Munch|Quavers|Wotsits|Skips": "That's a brand, not a flavour. The Master wants the TASTE." }
    },
    {
      id: "cereal", emoji: "🥣", prompt: "Name a breakfast cereal",
      answers: [
        "Cornflakes|Corn Flakes", "Weetabix", "Coco Pops|Cocoa Pops", "Rice Krispies|Rice Bubbles", "Frosties|Frosted Flakes",
        "Cheerios", "Shreddies", "Crunchy Nut|Crunchy Nut Cornflakes", "Special K", "Porridge|Oats|Oatmeal|Ready Brek",
        "Shredded Wheat", "Bran Flakes", "Golden Grahams", "Lucky Charms", "Froot Loops|Fruit Loops", "Cinnamon Toast Crunch",
        "Cookie Crisp", "Honey Monster Puffs|Sugar Puffs|Puffs", "Muesli", "Granola", "Alpen", "Fruit n Fibre|Fruit and Fibre",
        "All-Bran|All Bran", "Coco Shreddies", "Capn Crunch|Captain Crunch", "Honey Nut Cheerios", "Lion|Lion Cereal",
        "Curiously Cinnamon|Cinnamon Grahams", "Krave", "Clusters", "Oatibix", "Corn Pops", "Raisin Bran", "Grape-Nuts|Grape Nuts",
        "Chex", "Kix", "Trix", "Apple Jacks", "Ricicles", "Start", "Golden Nuggets", "Weetos", "Cheerios Oat Crisp",
        "Malt Wheats|Malties", "Bran Buds", "Puffed Rice", "Choco Krispies", "Nesquik cereal|Nesquik", "Cini Minis"
      ],
      traps: { "Toast|Bacon|Eggs": "That's breakfast. Not cereal. Read the bowl." }
    },
    {
      id: "pokemon", emoji: "⚡", prompt: "Name a Pokémon from the original 151",
      answers: [
        "Pikachu", "Charizard", "Bulbasaur", "Squirtle", "Charmander", "Eevee", "Mewtwo", "Mew", "Snorlax", "Jigglypuff", "Psyduck",
        "Gengar", "Meowth", "Magikarp", "Gyarados", "Dragonite", "Blastoise", "Venusaur", "Lapras", "Ditto", "Onix", "Machamp",
        "Alakazam", "Vaporeon", "Jolteon", "Flareon", "Raichu", "Articuno", "Zapdos", "Moltres", "Geodude", "Zubat", "Slowpoke",
        "Cubone", "Abra", "Growlithe", "Arcanine", "Vulpix", "Ninetales", "Clefairy", "Ivysaur", "Charmeleon", "Wartortle",
        "Caterpie", "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate",
        "Spearow", "Fearow", "Ekans", "Arbok", "Sandshrew", "Sandslash", "Nidoran", "Nidorina", "Nidoqueen", "Nidorino", "Nidoking",
        "Clefable", "Wigglytuff", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth", "Diglett",
        "Dugtrio", "Persian", "Golduck", "Mankey", "Primeape", "Poliwag", "Poliwhirl", "Poliwrath", "Kadabra", "Machop", "Machoke",
        "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", "Tentacruel", "Graveler", "Golem", "Ponyta", "Rapidash", "Slowbro",
        "Magnemite", "Magneton", "Farfetchd", "Doduo", "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", "Cloyster",
        "Gastly", "Haunter", "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", "Exeggutor", "Marowak",
        "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan",
        "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Starmie", "Mr Mime", "Scyther", "Jynx", "Electabuzz", "Magmar",
        "Pinsir", "Tauros", "Porygon", "Omanyte", "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Dratini", "Dragonair"
      ],
      traps: { "Lucario|Greninja|Togepi|Pichu|Lugia|Umbreon|Espeon|Sylveon|Rayquaza|Garchomp|Blaziken|Gardevoir": "Not one of the original 151. The Master is a Gen 1 purist.", "Ash|Misty|Brock|Team Rocket": "That's a trainer, not a Pokémon." }
    },
    {
      id: "footballers", emoji: "👟", prompt: "Name a famous footballer (past or present)",
      answers: [
        "Lionel Messi|Messi", "Cristiano Ronaldo|Ronaldo|CR7", "Pele", "Diego Maradona|Maradona", "David Beckham|Beckham",
        "Wayne Rooney|Rooney", "Steven Gerrard|Gerrard", "Mohamed Salah|Salah|Mo Salah", "Harry Kane|Kane", "Jude Bellingham|Bellingham",
        "Erling Haaland|Haaland", "Kylian Mbappe|Mbappe", "Neymar", "Zinedine Zidane|Zidane", "Thierry Henry|Henry", "Ronaldinho",
        "Kaka", "Johan Cruyff|Cruyff", "Franz Beckenbauer|Beckenbauer", "George Best|Best", "Bobby Charlton", "Bobby Moore",
        "Gary Lineker|Lineker", "Alan Shearer|Shearer", "Michael Owen", "Frank Lampard|Lampard", "John Terry", "Rio Ferdinand",
        "Paul Scholes|Scholes", "Ryan Giggs|Giggs", "Eric Cantona|Cantona", "Dennis Bergkamp|Bergkamp", "Didier Drogba|Drogba",
        "Fernando Torres|Torres", "Luis Suarez|Suarez", "Kenny Dalglish|Dalglish", "Ian Rush", "Robbie Fowler|Fowler",
        "Trent Alexander-Arnold|Trent|Alexander-Arnold|TAA", "Virgil van Dijk|Van Dijk", "Alisson|Alisson Becker", "Roberto Firmino|Firmino",
        "Sadio Mane|Mane", "Bukayo Saka|Saka", "Declan Rice", "Phil Foden|Foden", "Kevin De Bruyne|De Bruyne|KDB", "Luka Modric|Modric",
        "Andres Iniesta|Iniesta", "Xavi", "Sergio Ramos", "Iker Casillas|Casillas", "Gianluigi Buffon|Buffon", "Paolo Maldini|Maldini",
        "Andrea Pirlo|Pirlo", "Francesco Totti|Totti", "Robert Lewandowski|Lewandowski", "Thomas Muller|Muller", "Manuel Neuer|Neuer",
        "Toni Kroos|Kroos", "Karim Benzema|Benzema", "Antoine Griezmann|Griezmann", "Paul Pogba|Pogba", "N'Golo Kante|Kante",
        "Robin van Persie|Van Persie", "Arjen Robben|Robben", "Zlatan Ibrahimovic|Zlatan|Ibrahimovic", "Samuel Eto'o|Etoo",
        "Yaya Toure", "Sergio Aguero|Aguero", "David Silva", "Son Heung-min|Son|Sonny", "Jamie Vardy|Vardy", "Lamine Yamal|Yamal",
        "Vinicius Junior|Vinicius|Vini Jr", "Rodri", "Pedri", "Ronaldo Nazario|R9|Brazilian Ronaldo", "Jamie Carragher|Carragher",
        "Dixie Dean", "Duncan Ferguson", "Tim Cahill", "Peter Crouch|Crouch", "Paul Gascoigne|Gazza|Gascoigne",
        "Mary Earps|Earps", "Alessia Russo|Russo", "Lucy Bronze", "Beth Mead", "Leah Williamson", "Chloe Kelly", "Marta",
        "Megan Rapinoe|Rapinoe", "Alex Morgan", "Sam Kerr", "Aitana Bonmati|Bonmati", "Alexia Putellas|Putellas", "Lauren James"
      ],
      traps: { "Jurgen Klopp|Klopp|Pep Guardiola|Guardiola|Alex Ferguson|Arne Slot|Jose Mourinho|Mourinho": "That's a manager. The Master wants someone who actually kicks the ball." }
    },
    {
      id: "sea-creatures", emoji: "🐙", prompt: "Name a sea creature",
      answers: [
        "Shark", "Whale", "Dolphin", "Octopus", "Jellyfish", "Starfish|Sea star", "Crab", "Lobster", "Seal", "Turtle|Sea turtle",
        "Squid", "Clownfish", "Seahorse", "Stingray|Ray", "Eel", "Shrimp|Prawn", "Oyster", "Mussel", "Clam", "Coral", "Sea urchin",
        "Walrus", "Sea lion", "Orca|Killer whale", "Narwhal", "Manatee", "Dugong", "Pufferfish|Blowfish", "Swordfish", "Tuna",
        "Cod", "Anglerfish", "Barracuda", "Manta ray", "Hammerhead|Hammerhead shark", "Great white|Great white shark", "Blue whale",
        "Humpback|Humpback whale", "Beluga", "Sperm whale", "Krill", "Plankton", "Sea cucumber", "Sea anemone|Anemone", "Nautilus",
        "Cuttlefish", "Sea otter", "Sardine", "Mackerel", "Herring", "Halibut", "Plaice", "Marlin", "Moray eel", "Lionfish",
        "Parrotfish", "Sunfish", "Barnacle", "Scallop", "Conch", "Hermit crab", "Sea slug|Nudibranch", "Sea snake", "Flying fish",
        "Blobfish", "Sponge", "Haddock", "Anchovy", "Seabass|Sea bass", "Grouper", "Whale shark", "Basking shark", "Porpoise"
      ],
      traps: { "Mermaid|Kraken|Nemo|Spongebob": "Fictional. The Master has checked the whole ocean.", "Goldfish|Piranha|Trout|Pike": "Freshwater. Wrong water, mate." }
    },
    {
      id: "farm-animals", emoji: "🐄", prompt: "Name a farm animal",
      answers: [
        "Cow|Cattle", "Pig", "Sheep", "Chicken|Hen", "Horse", "Goat", "Duck", "Donkey", "Turkey", "Goose", "Llama", "Alpaca",
        "Rabbit", "Bull", "Lamb", "Rooster|Cockerel", "Pony", "Calf", "Ox|Oxen", "Mule", "Piglet", "Sheepdog|Dog", "Cat|Barn cat",
        "Buffalo|Water buffalo", "Yak", "Guinea fowl", "Quail", "Bee|Honeybee", "Emu", "Ostrich", "Ferret", "Guinea pig", "Camel",
        "Reindeer", "Bison", "Peacock", "Heifer", "Ram", "Ewe", "Boar|Sow", "Kid", "Foal", "Chick", "Duckling"
      ],
      traps: { "Tractor": "That's a vehicle. Lovely though. Very rural." }
    },
    {
      id: "supermarkets", emoji: "🛒", prompt: "Name a UK supermarket",
      answers: [
        "Tesco", "Sainsburys", "Asda", "Aldi", "Lidl", "Morrisons", "Waitrose", "M&S|Marks and Spencer|Marks & Spencer|Marks and Sparks",
        "Co-op|Coop|The Co-op", "Iceland", "Ocado", "Booths", "Spar", "Farmfoods", "Heron Foods|Heron", "Budgens", "Costco",
        "Londis", "Nisa", "Whole Foods", "Makro", "B&M|B and M", "Home Bargains", "Jack's|Jacks", "Kwik Save", "Safeway",
        "Somerfield", "Netto", "Fine Fare", "Morrisons Daily", "One Stop", "Premier", "Amazon Fresh", "Getir", "Gorillas"
      ],
      traps: { "Walmart|Kroger|Trader Joes|Target": "American. The Master shops on this side of the pond." }
    },
    {
      id: "social-apps", emoji: "📱", prompt: "Name a social media app (past or present)",
      answers: [
        "Instagram|Insta", "TikTok", "Facebook", "Snapchat", "X|Twitter", "YouTube", "WhatsApp", "LinkedIn", "Reddit", "Pinterest",
        "Threads", "BeReal", "Tumblr", "Discord", "Telegram", "Twitch", "Bluesky", "Mastodon", "WeChat", "Weibo", "Myspace",
        "Bebo", "Vine", "Clubhouse", "Messenger|Facebook Messenger", "Signal", "Quora", "Flickr", "VK", "Line", "Kik", "Strava",
        "Tinder", "Hinge", "Bumble", "Yik Yak", "Google Plus", "Friends Reunited", "MSN|MSN Messenger", "Habbo|Habbo Hotel",
        "Club Penguin", "Ask.fm|AskFM", "Periscope", "Xiaohongshu|RedNote", "Douyin", "Truth Social", "Nextdoor", "Letterboxd", "Goodreads"
      ],
      traps: { "Google|Netflix|Spotify|Amazon": "Very popular. Not social media. The Master is offline in protest." }
    },
    {
      id: "clothing", emoji: "👕", prompt: "Name an item of clothing",
      answers: [
        "T-shirt|Tee|T shirt", "Jeans", "Shirt", "Jumper|Sweater|Pullover", "Hoodie", "Dress", "Skirt", "Trousers", "Jacket",
        "Coat", "Socks", "Shorts", "Hat", "Scarf", "Gloves", "Pants|Underpants|Boxers|Knickers|Briefs", "Bra", "Vest", "Tie", "Suit",
        "Blazer", "Cardigan", "Leggings", "Tracksuit", "Pyjamas|Pajamas|PJs", "Dressing gown|Robe|Bathrobe", "Swimsuit|Swimming costume|Cossie",
        "Bikini", "Blouse", "Polo shirt", "Waistcoat", "Dungarees|Overalls", "Onesie", "Poncho", "Kilt", "Sari", "Kimono", "Beanie",
        "Cap|Baseball cap", "Belt", "Tights", "Joggers|Trackies", "Gilet", "Parka", "Raincoat|Mac|Cagoule", "Trench coat", "Fleece",
        "Crop top", "Tank top", "Jumpsuit", "Playsuit|Romper", "Sarong", "Toga", "Apron", "Bow tie", "Mittens", "Balaclava",
        "Bandana", "Polo neck|Turtleneck", "Chinos", "Cargo trousers|Cargos", "Culottes", "Kaftan", "Corset", "Petticoat", "Thong",
        "Shell suit", "Body warmer", "Puffer jacket|Puffer", "Bomber jacket"
      ],
      traps: { "Shoes|Trainers|Boots|Sandals": "Footwear. The Master files that separately.", "Watch|Necklace|Ring|Earrings": "That's an accessory. You can't wear a ring as a coat." }
    },
    {
      id: "shoes", emoji: "👠", prompt: "Name a type of shoe",
      answers: [
        "Trainers|Sneakers|Runners", "Boots", "High heels|Heels", "Sandals", "Flip flops|Thongs", "Slippers", "Loafers", "Brogues",
        "Wellies|Wellington boots|Wellingtons|Rain boots", "Crocs", "Uggs|Ugg boots", "Doc Martens|DMs|Docs", "Stilettos", "Wedges",
        "Platforms", "Espadrilles", "Moccasins", "Clogs", "Mules", "Chelsea boots", "Ankle boots", "Ballet flats|Flats|Pumps",
        "Plimsolls", "Football boots|Boots and studs", "Hiking boots|Walking boots", "Ski boots", "Tap shoes", "Ballet shoes",
        "Court shoes", "Kitten heels", "Mary Janes", "Slingbacks", "Peep toes", "Oxfords", "Derbies|Derby", "Monk straps",
        "Boat shoes|Deck shoes", "Jelly shoes|Jellies", "Cowboy boots", "Thigh high boots", "Desert boots", "Winklepickers",
        "Sliders|Slides", "Golf shoes", "Running shoes", "Birkenstocks", "Converse|Chucks", "Vans", "Brothel creepers|Creepers",
        "Snow boots", "Spikes|Running spikes", "Bowling shoes", "Climbing shoes", "Gladiator sandals", "Combat boots", "Clarks"
      ],
      traps: { "Socks": "That's what goes INSIDE the shoe. The Master is not impressed." }
    },
    {
      id: "cat-breeds", emoji: "🐱", prompt: "Name a breed of cat",
      answers: [
        "Persian", "Siamese", "Maine Coon", "Bengal", "Sphynx|Sphinx", "Ragdoll", "British Shorthair", "Scottish Fold", "Russian Blue",
        "Abyssinian", "Burmese", "Birman", "Norwegian Forest", "Devon Rex", "Cornish Rex", "Exotic Shorthair", "Himalayan", "Oriental",
        "Savannah", "Tonkinese", "Manx", "Siberian", "Turkish Van", "Turkish Angora|Angora", "American Shorthair", "Egyptian Mau",
        "Somali", "Balinese", "Chartreux", "Ocicat", "Bombay", "Munchkin", "Selkirk Rex", "Burmilla", "Havana Brown", "Korat",
        "Snowshoe", "Singapura", "LaPerm", "Toyger", "Ragamuffin", "Lykoi", "Nebelung", "Peterbald", "Japanese Bobtail"
      ],
      traps: { "Tabby|Ginger|Tortoiseshell|Calico|Tuxedo": "That's a colour pattern, not a breed. The Master has a cat. It's judging you too.", "Moggy|Moggie|Alley cat": "A beloved mix. Not a breed." }
    },
    {
      id: "weather", emoji: "⛈️", prompt: "Name a type of weather",
      answers: [
        "Rain", "Snow", "Sun|Sunshine|Sunny", "Wind|Windy", "Fog", "Hail", "Thunder", "Lightning", "Storm", "Cloud|Cloudy", "Drizzle",
        "Sleet", "Frost", "Mist", "Hurricane", "Tornado", "Blizzard", "Heatwave", "Drought", "Monsoon", "Typhoon", "Cyclone", "Smog",
        "Haze", "Gale", "Breeze", "Thunderstorm", "Flood", "Ice", "Black ice", "Dew", "Humid|Humidity", "Overcast", "Showers",
        "Downpour", "Squall", "Whirlwind", "Sandstorm", "Dust storm", "Hailstorm", "Snowstorm", "Cold snap", "Freezing rain",
        "Waterspout", "Rainbow", "Heat", "Cold", "Indian summer", "Polar vortex", "Graupel", "Virga", "Monsoon rain"
      ],
      traps: { "Earthquake|Volcano|Tsunami": "That's geology being dramatic, not weather.", "Scouse weather|Grim": "Accurate. Not a type." }
    },
    {
      id: "car-parts", emoji: "🔧", prompt: "Name a part of a car",
      answers: [
        "Wheel", "Engine", "Steering wheel", "Tyre|Tire", "Brakes|Brake", "Windscreen|Windshield", "Seat", "Door", "Headlights|Headlight",
        "Bonnet|Hood", "Boot|Trunk", "Bumper", "Battery", "Exhaust", "Mirror|Wing mirror|Rear view mirror|Side mirror", "Gearbox|Transmission",
        "Clutch", "Windscreen wipers|Wipers", "Radiator", "Seatbelt|Seat belt", "Horn", "Dashboard|Dash", "Accelerator|Gas pedal|Pedal",
        "Handbrake|Parking brake", "Spark plug", "Alternator", "Piston", "Axle", "Suspension", "Airbag", "Fuel tank|Petrol tank",
        "Indicator|Indicators|Blinker", "Gear stick|Gear lever|Stick shift", "Hubcap", "Roof", "Sunroof", "Carburettor|Carburetor",
        "Crankshaft", "Camshaft", "Timing belt|Cambelt", "Fan belt", "Radio|Stereo", "Speedometer", "Odometer", "Glovebox|Glove compartment",
        "Number plate|License plate|Registration plate", "Tailpipe", "Spoiler", "Grille", "Chassis", "Steering column", "Brake pads",
        "Brake lights", "Fog lights", "Window", "Spare tyre|Spare wheel", "Catalytic converter", "Turbo|Turbocharger", "Cylinder",
        "Driveshaft", "Starter motor", "Oil filter", "Air filter", "Fuel injector", "Wing", "Mudflap", "Cup holder", "Cigarette lighter",
        "Rev counter|Tachometer", "Sat nav|GPS", "Head rest|Headrest", "Arm rest|Armrest", "Ignition", "Key|Car key", "Petrol cap|Fuel cap"
      ]
    },
    {
      id: "kitchen", emoji: "🥄", prompt: "Name a kitchen utensil or bit of cookware",
      answers: [
        "Spoon", "Fork", "Knife", "Spatula", "Whisk", "Ladle", "Frying pan|Pan|Skillet", "Saucepan", "Tongs", "Peeler|Potato peeler",
        "Grater|Cheese grater", "Colander", "Sieve", "Rolling pin", "Chopping board|Cutting board", "Tin opener|Can opener",
        "Bottle opener", "Corkscrew", "Masher|Potato masher", "Kitchen scissors|Scissors", "Measuring jug|Jug|Measuring cup",
        "Garlic press", "Pestle and mortar|Mortar and pestle", "Zester", "Mandoline", "Slotted spoon", "Wooden spoon", "Pizza cutter",
        "Baster", "Funnel", "Skewer", "Oven glove|Oven mitt", "Salad spinner", "Pastry brush", "Ice cream scoop", "Nutcracker", "Wok",
        "Pot|Stock pot", "Baking tray|Baking sheet", "Mixing bowl|Bowl", "Casserole dish|Dutch oven", "Roasting tin|Roasting pan",
        "Cake tin", "Muffin tin", "Sauce boat|Gravy boat", "Teapot", "Kettle", "Cafetiere|French press", "Egg timer", "Egg cup",
        "Apple corer|Corer", "Melon baller", "Lemon squeezer|Juicer", "Cleaver", "Piping bag", "Cookie cutter", "Trivet", "Steamer",
        "Thermometer|Meat thermometer", "Weighing scales|Scales", "Tea towel", "Sharpener|Knife sharpener", "Griddle pan", "Ramekin",
        "Chopsticks", "Spork", "Butter knife", "Cheese knife", "Bread knife", "Blender", "Toaster", "Microwave", "Slow cooker|Crockpot",
        "Air fryer", "Food processor", "Stand mixer|Mixer"
      ]
    },
    {
      id: "rhymes-day", emoji: "🌞", prompt: "Name a word that rhymes with DAY",
      exact: true,
      answers: [
        "Say", "Play", "May", "Way", "Hey", "Stay", "Pay", "Bay", "Hay", "Ray", "Grey|Gray", "Okay|OK", "Away", "Today", "Pray|Prey",
        "Tray", "Clay", "Spray", "Sway", "Weigh", "Lay", "Slay", "Fray", "Stray", "Bray", "Neigh", "Sleigh", "They", "Obey",
        "Display", "Delay", "Decay", "Ballet", "Buffet", "Cafe", "Array", "Essay", "Holiday", "Birthday", "Anyway", "Relay",
        "Replay", "Hooray", "Dismay", "Betray", "Convey", "Survey", "Portray", "Bouquet", "Beret", "Gourmet", "Fiance", "Matinee",
        "Ole", "Yay", "Nay", "Jay", "Kay", "Gay", "Fey", "Flay", "Splay", "Allay", "Astray", "Sorbet", "Valet", "Chalet", "Crochet",
        "Duvet", "Puree", "Toupee", "Monday", "Friday", "Sunday", "Doorway", "Hallway", "Highway", "Runway", "Subway", "Railway",
        "Screenplay", "Foreplay", "Overstay", "Mayday", "Payday", "Heyday", "Midday", "Someday", "Yesterday", "Cabaret", "Communique",
        "Resume", "Disarray", "Waylay", "Ricochet", "Lingerie", "Negligee", "Protege", "Soiree", "Entree", "Melee"
      ],
      traps: { "Day": "Rhyming it with itself. The Master has seen goldfish with more ambition." }
    },
    {
      id: "central-america", emoji: "🌴", prompt: "Name a country in North America, Central America or the Caribbean",
      answers: [
        "USA|United States|America|United States of America|US", "Canada", "Mexico", "Jamaica", "Cuba", "Costa Rica", "Panama",
        "Bahamas|The Bahamas", "Barbados", "Dominican Republic", "Haiti", "Guatemala", "Honduras", "El Salvador", "Nicaragua",
        "Belize", "Trinidad and Tobago|Trinidad", "Grenada", "Saint Lucia|St Lucia", "Antigua and Barbuda|Antigua", "Dominica",
        "Saint Kitts and Nevis|St Kitts and Nevis|St Kitts", "Saint Vincent and the Grenadines|St Vincent"
      ],
      traps: { "Puerto Rico|Bermuda|Greenland|Cayman Islands|Aruba": "A territory, not an independent country. The Master checked the passport.", "Brazil|Colombia|Venezuela": "South America. Close, but the Master has a map." }
    },
    {
      id: "fictional-wizards", emoji: "🪄", prompt: "Name a fictional wizard, witch or sorcerer",
      answers: [
        "Gandalf", "Harry Potter|Harry", "Dumbledore|Albus Dumbledore", "Merlin", "Hermione|Hermione Granger", "Voldemort",
        "Ron Weasley|Ron", "Saruman", "Doctor Strange", "Snape|Severus Snape", "Rincewind", "Mickey Mouse|Sorcerers Apprentice",
        "Jafar", "Glinda", "Wicked Witch of the West|Elphaba", "Sabrina", "Willow|Willow Rosenberg", "Rasputin", "Morgana|Morgan le Fay",
        "Radagast", "Howl", "Prospero", "Gargamel", "Ursula", "Maleficent", "Hagrid", "McGonagall|Minerva McGonagall", "Draco|Draco Malfoy",
        "Neville|Neville Longbottom", "Luna|Luna Lovegood", "Sirius Black|Sirius", "Bellatrix|Bellatrix Lestrange", "Yennefer",
        "Geralt", "Zatanna", "Scarlet Witch|Wanda", "Raistlin", "Elminster", "Zedd", "Ged|Sparrowhawk", "Granny Weatherwax",
        "Mildred Hubble|Worst Witch", "Meg|Meg and Mog", "Winnie the Witch", "The Grand High Witch",
        "Professor Quirrell|Quirrell", "Lockhart|Gilderoy Lockhart", "Tim the Enchanter", "Zordon", "Shazam the wizard", "Oz|The Wizard of Oz",
        "Kiki", "Tasha", "Madame Mim", "Jadis|White Witch", "Coraline's Beldam|Beldam", "Sanderson Sisters|Winifred Sanderson",
        "Mad Madam Mim", "Zelena", "Regina", "Agatha Harkness"
      ],
      traps: { "Me|You|The Master|Passthemaster": "Flattery will get you nowhere. Well. Slightly somewhere. But no." }
    }
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = CATEGORIES;
  else root.PTM_CATEGORIES = CATEGORIES;
})(typeof window !== "undefined" ? window : this);
