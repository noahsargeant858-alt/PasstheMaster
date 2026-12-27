/*
 * PassTheMaster — prompts.
 *
 * Each prompt only lists the WIZARD'S answers: the obvious ones he might be holding, most obvious first.
 * Anything else a player types is judged live by Claude (the spellbook), so these are not full dictionaries.
 * Exception: `closed: true` prompts have a small, fixed set of answers (planets, days of the week...),
 * and the list IS the full set, so nothing needs judging.
 *
 * "Main name|alias|alias". `traps` get a custom roast instead of a plain "not valid".
 * `exact: true` turns off typo suggestions (short words, rhymes). `day: "YYYY-MM-DD"` makes a
 * prompt open that day's Daily Run (fresh prompts land here every night), after which it joins Survival.
 * `rule: {re, text}` is a hard pattern every answer must match (checked on the answer with spaces and
 * punctuation stripped, e.g. "a$" for "ends with A"). `fit` lists words a real answer's Wikipedia
 * summary should mention ("dinosaur", "theropod"...), used to sanity-check answers when there's no spellbook.
 */
(function (root) {
  "use strict";

  var CATEGORIES = [
    { id: "beatles", emoji: "🎸", prompt: "Name a member of The Beatles", closed: true,
      answers: [
        "John Lennon|John|Lennon", "Paul McCartney|Paul|McCartney", "Ringo Starr|Ringo|Starr|Richard Starkey",
        "George Harrison|George|Harrison"
      ],
      traps: {
        "Pete Best|Stuart Sutcliffe": "Left before the fame. The Master only counts the Fab Four.",
        "Yoko Ono|Yoko": "Didn't break up the band, isn't in the band."
      }
    },
    { id: "spice-girls", emoji: "🌶️", prompt: "Name a Spice Girl", closed: true,
      answers: [
        "Posh Spice|Posh|Victoria Beckham|Victoria Adams|Victoria", "Baby Spice|Baby|Emma Bunton|Emma",
        "Scary Spice|Scary|Mel B|Melanie Brown", "Sporty Spice|Sporty|Mel C|Melanie Chisholm",
        "Ginger Spice|Ginger|Geri Halliwell|Geri Horner|Geri"
      ],
      traps: {
        "Old Spice": "That's a deodorant, you absolute walnut."
      }
    },
    { id: "oceans", emoji: "🌊", prompt: "Name one of the world's oceans", closed: true,
      answers: [
        "Pacific|Pacific Ocean", "Atlantic|Atlantic Ocean", "Indian|Indian Ocean", "Arctic|Arctic Ocean",
        "Southern|Southern Ocean|Antarctic Ocean|Antarctic"
      ],
      traps: {
        "Mediterranean|Mediterranean Sea|North Sea|Irish Sea|Dead Sea|Caribbean": "That's a sea. The Master asked for an ocean. Read the question."
      }
    },
    { id: "chess", emoji: "♟️", prompt: "Name a chess piece", closed: true,
      answers: [
        "Queen", "King", "Knight|Horse", "Pawn", "Bishop", "Rook|Castle"
      ],
      traps: {
        "Checker|Draught": "Wrong game entirely. The Master flips the board."
      }
    },
    { id: "rainbow", emoji: "🌈", prompt: "Name a colour of the rainbow", closed: true, exact: true,
      answers: [
        "Red", "Blue", "Green", "Yellow", "Orange", "Purple|Violet", "Indigo"
      ],
      traps: {
        "Pink|Black|White|Brown|Grey|Gray|Gold": "Not in the rainbow. Richard Of York would be ashamed."
      }
    },
    { id: "continents", emoji: "🗺️", prompt: "Name a continent", closed: true,
      answers: [
        "Africa", "Asia", "Europe", "North America", "South America", "Australia|Oceania|Australasia", "Antarctica"
      ],
      traps: {
        "America": "Which one? The Master needs specifics.",
        "Atlantis": "Sunk. Like your chances."
      }
    },
    { id: "weekdays", emoji: "📅", prompt: "Name a day of the week", closed: true,
      answers: [
        "Monday|Mon", "Friday|Fri", "Saturday|Sat", "Sunday|Sun", "Wednesday|Wed", "Tuesday|Tue|Tues",
        "Thursday|Thu|Thurs"
      ],
      traps: {
        "Caturday": "Only on the internet."
      }
    },
    { id: "dwarfs", emoji: "⛏️", prompt: "Name one of the Seven Dwarfs", closed: true,
      answers: [
        "Dopey", "Grumpy", "Happy", "Sleepy", "Doc", "Sneezy", "Bashful"
      ],
      traps: {
        "Snow White": "She's the one who isn't a dwarf. Hence the whole plot."
      }
    },
    { id: "noble-gases", emoji: "🎈", prompt: "Name a noble gas", closed: true,
      answers: [
        "Helium", "Neon", "Argon", "Krypton", "Xenon", "Radon", "Oganesson"
      ],
      traps: {
        "Oxygen|Hydrogen|Nitrogen|Carbon dioxide|Chlorine": "Gas? Yes. Noble? Not even slightly."
      }
    },
    { id: "pl-winners", emoji: "🏆", prompt: "Name a club that has won the Premier League", closed: true,
      answers: [
        "Manchester United|Man Utd|Man United|Man U|United", "Manchester City|Man City|City", "Liverpool|LFC",
        "Chelsea", "Arsenal", "Leicester City|Leicester", "Blackburn Rovers|Blackburn"
      ],
      traps: {
        "Everton": "The Master is a Merseysider and still can't let you have that one.",
        "Tottenham|Spurs|Tottenham Hotspur": "Spurs? Winning the league? The Master laughed so hard it nearly fell off its throne."
      }
    },
    { id: "world-cup", emoji: "⚽", prompt: "Name a country that has won the FIFA World Cup", closed: true,
      answers: [
        "Brazil", "Germany|West Germany", "Argentina", "France", "Italy", "England", "Spain", "Uruguay"
      ],
      traps: {
        "Netherlands|Holland": "Three finals, zero trophies. The Master feels for them, briefly.",
        "Scotland": "In your dreams. Literally only in your dreams."
      }
    },
    { id: "planets", emoji: "🪐", prompt: "Name a planet in our solar system", closed: true,
      answers: [
        "Mars", "Earth", "Jupiter", "Saturn", "Venus", "Mercury", "Neptune", "Uranus"
      ],
      traps: {
        "Pluto": "Pluto got demoted in 2006. Keep up.",
        "Sun": "That's a star, genius.",
        "Moon": "That's a moon. It says so on the tin."
      }
    },
    { id: "numbers", emoji: "🔢", prompt: "Pick a whole number from 1 to 10", closed: true, exact: true,
      answers: [
        "7|Seven", "3|Three", "5|Five", "4|Four", "8|Eight", "6|Six", "2|Two", "9|Nine", "1|One", "10|Ten"
      ],
      traps: {
        "0|Zero|11|Eleven|Pi": "Outside the range. The Master is literal."
      }
    },
    { id: "months", emoji: "🗓️", prompt: "Name a month of the year", closed: true,
      answers: [
        "December|Dec", "January|Jan", "July|Jul", "June|Jun", "August|Aug", "October|Oct", "May", "April|Apr",
        "March|Mar", "September|Sep|Sept", "November|Nov", "February|Feb"
      ],
      traps: {
        "Smarch": "Lousy Smarch weather. Not a month."
      }
    },
    { id: "zodiac", emoji: "♈", prompt: "Name a sign of the zodiac", closed: true,
      answers: [
        "Leo", "Scorpio", "Aries", "Gemini", "Virgo", "Pisces", "Cancer", "Taurus", "Libra", "Sagittarius",
        "Capricorn", "Aquarius"
      ],
      traps: {
        "Ophiuchus": "The 13th sign. The Master respects the deep cut, but no."
      }
    },
    { id: "breakfast", emoji: "🍳", prompt: "Name something in a Full English breakfast",
      fit: [
        "food", "dish", "drink", "sausage", "pudding", "sauce", "bread", "egg", "meat", "bacon", "fish", "vegetable",
        "fruit", "beverage", "condiment", "potato", "potatoes", "juice", "tea", "coffee", "cereal", "toast", "fried",
        "breakfast", "mushroom", "tomato", "tomatoes", "bean", "preserve", "jam", "spread", "herring", "kipper",
        "onion"
      ],
      answers: [
        "Bacon", "Sausage|Sausages|Bangers", "Egg|Eggs|Fried egg|Scrambled egg|Poached egg", "Beans|Baked beans",
        "Toast", "Black pudding", "Mushrooms|Mushroom|Fried mushrooms|Grilled mushrooms",
        "Tomato|Tomatoes|Grilled tomato|Grilled tomatoes|Fried tomato|Fried tomatoes", "Hash brown|Hash browns",
        "Fried bread", "Brown sauce|HP sauce", "Ketchup|Tomato ketchup|Red sauce|Tomato sauce",
        "Tea|Cup of tea|Brew", "White pudding", "Bubble and squeak", "Orange juice|OJ", "Coffee", "Butter",
        "Marmalade", "Fried potatoes|Sauteed potatoes|Potatoes", "Kippers|Kipper", "Hog's pudding",
        "Fried onions|Onions"
      ],
      traps: {
        "Croissant|Avocado|Avocado toast|Avocado on toast|Smashed avocado": "In a FULL ENGLISH? The Master is calling the police."
      }
    },
    { id: "south-america", emoji: "🌎", prompt: "Name a country in South America", closed: true,
      answers: [
        "Brazil", "Argentina", "Colombia", "Peru", "Chile", "Venezuela", "Ecuador", "Bolivia", "Uruguay", "Paraguay",
        "Guyana", "Suriname"
      ],
      traps: {
        "Mexico": "That's North America. The Master packed you a map.",
        "Panama|Costa Rica": "Central America. So close, geographically speaking."
      }
    },
    { id: "insects", emoji: "🐞", prompt: "Name an insect",
      fit: [
        "insect", "beetle", "butterfly", "butterflies", "moth", "bee", "wasp", "ant", "fly", "flies", "bug",
        "termite", "grasshopper", "cricket", "cicada", "flea", "louse", "lice", "aphid", "dragonfly", "dragonflies",
        "damselfly", "damselflies", "mantis", "mantid", "earwig", "weevil", "mayfly", "mayflies", "ladybird",
        "ladybug", "arthropod", "hexapod", "hornet", "midge", "gnat", "mosquito", "mosquitoes", "locust",
        "silverfish", "lacewing", "firefly", "fireflies", "glowworm", "cockroach", "roach", "stick insect"
      ],
      answers: [
        "Bee|Honeybee|Honey bee", "Ant", "Butterfly", "Fly|Housefly|House fly", "Mosquito", "Wasp", "Beetle",
        "Ladybird|Ladybug", "Grasshopper", "Dragonfly", "Moth", "Cockroach|Roach", "Bumblebee|Bumble bee", "Cricket",
        "Termite", "Flea", "Louse|Lice|Nit|Head lice", "Caterpillar", "Praying mantis|Mantis", "Stick insect",
        "Earwig", "Firefly|Lightning bug", "Glow worm", "Cicada", "Locust", "Aphid|Greenfly|Blackfly", "Hornet",
        "Weevil", "Damselfly", "Mayfly"
      ],
      traps: {
        "Spider|Tarantula": "Eight legs! Arachnid! The Master is standing on a chair.",
        "Woodlouse|Woodlice": "That's a crustacean. Genuinely. Look it up.",
        "Scorpion|Tick|Mite": "Arachnid. The Master counts legs for a living.",
        "Centipede|Millipede|Worm|Slug|Snail": "Not an insect. The Master is disgusted on two levels."
      }
    },
    { id: "cocktails", emoji: "🍹", prompt: "Name a cocktail",
      fit: [
        "cocktail", "drink", "beverage", "liqueur", "rum", "gin", "vodka", "whisky", "whiskey", "tequila", "brandy",
        "punch", "spirit", "wine", "champagne", "aperitif", "liquor", "highball", "sour", "julep", "spritz",
        "mixed drink"
      ],
      answers: [
        "Mojito", "Margarita", "Martini", "Pina Colada", "Cosmopolitan|Cosmo", "Espresso Martini", "Old Fashioned",
        "Pornstar Martini|Passion fruit martini", "Daiquiri|Strawberry daiquiri", "Bloody Mary",
        "Long Island Iced Tea", "Sex on the Beach", "Aperol Spritz|Spritz", "Negroni", "Manhattan", "Mai Tai",
        "Tequila Sunrise", "Caipirinha", "Moscow Mule", "White Russian", "Black Russian", "Whisky Sour|Whiskey Sour",
        "Amaretto Sour", "Cuba Libre|Rum and Coke", "Tom Collins", "Sidecar", "Mint Julep", "Mimosa", "Bellini",
        "Kir Royale|Kir"
      ],
      traps: {
        "Jagerbomb|Vodka Red Bull|VK": "That's not a cocktail, that's a Tuesday night in Concert Square."
      }
    },
    { id: "cats", emoji: "🐅", prompt: "Name a wild cat (big or small)",
      fit: [
        "cat", "felid", "felidae", "feline", "lion", "tiger", "leopard", "lynx", "panther", "cougar", "puma",
        "jaguar", "cheetah", "ocelot", "bobcat", "caracal", "serval", "wildcat", "felinae", "pantherinae",
        "machairodont", "sabre-toothed", "saber-toothed"
      ],
      answers: [
        "Lion", "Tiger", "Leopard", "Cheetah", "Jaguar", "Panther|Black panther", "Puma|Cougar|Mountain lion",
        "Lynx", "Snow leopard", "Ocelot", "Bobcat", "Caracal", "Serval", "Clouded leopard",
        "Wildcat|Scottish wildcat", "Margay", "Jaguarundi", "Sand cat", "Fishing cat", "Pallas cat|Manul",
        "Sabre-toothed tiger|Smilodon"
      ],
      traps: {
        "Garfield|Tom|Cat in the Hat": "Cartoon. The Master wants nature documentaries.",
        "Hyena": "Looks catty, is actually its own thing. Nice try.",
        "Liger|Tigon": "A zoo-bred hybrid. The Master said WILD.",
        "Cat|House cat|Domestic cat|Moggy|Kitten": "Too domestic. The Master said WILD."
      }
    },
    { id: "rhymes-cat", emoji: "🐈", prompt: "Name a word that rhymes with CAT", exact: true,
      rule: { re: "at(t|te)?s?$", text: "That doesn't rhyme with CAT. Say them both out loud." },
      answers: [
        "Hat", "Bat", "Mat", "Rat", "Sat", "Fat", "Pat", "Flat", "Chat", "That", "Splat", "Vat", "Brat", "Spat",
        "Gnat", "Slat", "Drat", "Scat", "Tat", "At", "Matt", "Combat", "Format", "Acrobat", "Aristocrat", "Habitat",
        "Diplomat", "Thermostat", "Democrat", "Doormat"
      ],
      traps: {
        "Cat": "Rhyming a word with itself. The Master has seen toddlers with more ambition."
      }
    },
    { id: "dinosaurs", emoji: "🦖", prompt: "Name a dinosaur",
      fit: [
        "dinosaur", "theropod", "sauropod", "sauropodomorph", "ornithopod", "ceratopsian", "ceratopsid", "hadrosaur",
        "hadrosaurid", "ankylosaur", "ankylosaurid", "stegosaur", "stegosaurian", "ornithischian", "saurischian",
        "tyrannosaur", "tyrannosaurid", "dromaeosaur", "dromaeosaurid", "pachycephalosaur", "spinosaurid",
        "abelisaurid", "titanosaur", "iguanodont", "maniraptoran", "coelurosaur", "carnosaur", "allosaurid",
        "troodontid", "oviraptorosaur", "therizinosaur", "ornithomimid", "nodosaur", "nodosaurid"
      ],
      answers: [
        "Tyrannosaurus Rex|T-Rex|T Rex|Tyrannosaurus|Trex", "Triceratops", "Velociraptor|Raptor", "Stegosaurus",
        "Brachiosaurus", "Diplodocus", "Spinosaurus", "Ankylosaurus", "Brontosaurus", "Iguanodon", "Allosaurus",
        "Apatosaurus", "Parasaurolophus", "Pachycephalosaurus", "Archaeopteryx", "Giganotosaurus", "Carnotaurus",
        "Dilophosaurus", "Gallimimus", "Compsognathus", "Deinonychus", "Megalosaurus", "Oviraptor", "Protoceratops",
        "Therizinosaurus", "Utahraptor", "Argentinosaurus", "Baryonyx", "Styracosaurus", "Maiasaura"
      ],
      traps: {
        "Pterodactyl|Pteranodon|Pterosaur": "Flying reptile, NOT a dinosaur. The Master is unbearably smug about this.",
        "Plesiosaur|Plesiosaurus|Mosasaurus|Ichthyosaur": "Marine reptile, not a dinosaur. The Master went to the museum.",
        "Dimetrodon": "Older than the dinosaurs. Not a dinosaur. Classic trap.",
        "Mammoth|Woolly mammoth|Sabre-toothed tiger": "That's a mammal. Wrong era, wrong everything.",
        "Barney|Indominus Rex": "Fictional. The Master has also seen the films."
      }
    },
    { id: "pasta", emoji: "🍝", prompt: "Name a type of pasta",
      fit: [
        "pasta", "noodle", "dumpling", "macaroni", "spaghetti", "lasagne", "lasagna", "ravioli", "gnocchi"
      ],
      answers: [
        "Spaghetti", "Penne", "Fusilli|Twists|Twirls", "Macaroni", "Lasagne|Lasagna", "Tagliatelle", "Linguine",
        "Ravioli", "Tortellini", "Farfalle|Bow tie|Bow ties|Bows", "Rigatoni", "Fettuccine", "Gnocchi",
        "Conchiglie|Shells", "Orzo", "Cannelloni", "Pappardelle", "Orecchiette", "Vermicelli", "Tortiglioni", "Ziti",
        "Bucatini", "Capellini|Angel hair", "Cavatappi", "Ditalini", "Gemelli", "Radiatori", "Rotini", "Paccheri",
        "Casarecce"
      ],
      traps: {
        "Noodles|Ramen|Udon": "That's noodles. An Italian grandmother somewhere just fainted."
      }
    },
    { id: "gemstones", emoji: "💎", prompt: "Name a gemstone",
      fit: [
        "gem", "gemstone", "mineral", "crystal", "stone", "jewel", "quartz", "beryl", "corundum", "opal", "garnet",
        "jade", "amber", "pearl", "diamond", "chalcedony", "feldspar", "silicate", "jewellery", "jewelry",
        "carbonate", "rock", "resin"
      ],
      answers: [
        "Diamond", "Ruby", "Emerald", "Sapphire", "Pearl", "Amethyst", "Opal", "Topaz", "Jade", "Garnet",
        "Aquamarine", "Turquoise", "Onyx", "Peridot", "Tanzanite", "Citrine", "Tourmaline", "Moonstone",
        "Lapis Lazuli", "Amber", "Quartz|Rose quartz", "Jasper", "Agate", "Obsidian", "Malachite", "Zircon",
        "Spinel", "Alexandrite", "Tigers Eye|Tiger eye", "Bloodstone"
      ],
      traps: {
        "Cubic Zirconia|Rhinestone|Glass": "That's a fake. The Master can tell.",
        "Kryptonite|Infinity Stone": "Fictional. And frankly dangerous."
      }
    },
    { id: "uk-cities", emoji: "🏙️", prompt: "Name a city in the UK",
      fit: [
        "city", "cities", "town", "capital", "county", "borough", "metropolitan", "settlement", "unitary",
        "conurbation", "district", "parish", "port"
      ],
      answers: [
        "London", "Manchester", "Liverpool", "Birmingham", "Leeds", "Glasgow", "Edinburgh", "Bristol", "Cardiff",
        "Belfast", "Sheffield", "Newcastle|Newcastle upon Tyne", "Nottingham", "Leicester", "Oxford", "Cambridge",
        "Brighton|Brighton and Hove", "Southampton", "York", "Bath", "Aberdeen", "Dundee", "Swansea", "Coventry",
        "Bradford", "Hull|Kingston upon Hull", "Plymouth", "Portsmouth", "Stoke-on-Trent|Stoke", "Derby"
      ],
      traps: {
        "Birkenhead|Bootle|Wigan|Warrington|Blackpool|Reading|Croydon": "That's a town, not a city. The Master checked the royal charter."
      }
    },
    { id: "flowers", emoji: "🌸", prompt: "Name a flower",
      fit: [
        "flower", "flowering", "plant", "genus", "species", "shrub", "herb", "herbaceous", "bulb", "orchid", "lily",
        "lilies", "rose", "perennial", "annual", "cultivar", "bloom", "daisy", "daisies", "vine", "climber",
        "wildflower", "angiosperm"
      ],
      answers: [
        "Rose", "Tulip", "Daisy", "Sunflower", "Lily", "Daffodil", "Orchid", "Lavender", "Carnation", "Poppy",
        "Bluebell", "Dandelion", "Iris", "Violet", "Pansy", "Marigold", "Chrysanthemum", "Hydrangea", "Peony",
        "Lotus", "Jasmine", "Geranium", "Begonia", "Petunia", "Crocus", "Snowdrop", "Hyacinth", "Primrose",
        "Buttercup", "Foxglove"
      ],
      traps: {
        "Cauliflower": "It has 'flower' in it. That's where the similarity ends."
      }
    },
    { id: "trees", emoji: "🌳", prompt: "Name a type of tree",
      fit: [
        "tree", "shrub", "conifer", "genus", "species", "plant", "palm", "oak", "timber", "deciduous", "evergreen",
        "woody", "angiosperm", "gymnosperm", "pine", "maple", "willow", "cultivar"
      ],
      answers: [
        "Oak", "Pine", "Maple", "Birch|Silver birch", "Willow|Weeping willow", "Ash", "Elm", "Beech", "Cedar",
        "Spruce", "Fir|Douglas fir", "Redwood", "Sequoia", "Palm|Palm tree", "Yew", "Horse chestnut|Conker tree",
        "Sweet chestnut|Chestnut", "Sycamore", "Poplar", "Holly", "Hawthorn", "Rowan|Mountain ash", "Hazel", "Alder",
        "Larch", "Cypress", "Eucalyptus|Gum tree", "Magnolia", "Cherry", "Apple"
      ],
      traps: {
        "Bamboo": "Bamboo is a grass. The Master has a botany degree.",
        "Bonsai": "That's a tiny tree haircut, not a species.",
        "Family tree": "Lovely. Not a plant."
      }
    },
    { id: "instruments", emoji: "🎻", prompt: "Name a musical instrument",
      fit: [
        "instrument", "drum", "percussion", "keyboard", "organ", "guitar", "flute", "horn", "pipe", "string",
        "woodwind", "brass", "harp", "bell", "synthesizer", "synthesiser", "idiophone", "aerophone", "chordophone",
        "membranophone", "electrophone", "lute", "zither", "whistle", "piano", "violin", "fiddle", "reed", "bagpipe",
        "trumpet", "clarinet", "oboe", "saxophone", "cymbal", "xylophone", "accordion", "harmonica", "sitar",
        "ukulele", "banjo", "mandolin", "cello", "bass", "trombone", "tuba", "recorder", "kazoo", "theremin",
        "triangle", "tambourine"
      ],
      answers: [
        "Guitar|Electric guitar|Acoustic guitar", "Piano", "Drums|Drum|Drum kit", "Violin|Fiddle", "Trumpet",
        "Flute", "Saxophone|Sax", "Cello", "Clarinet", "Bass guitar|Bass", "Harp", "Trombone", "Ukulele|Uke",
        "Harmonica", "Keyboard", "Organ", "Accordion", "Banjo", "Tuba", "French horn|Horn", "Oboe", "Bassoon",
        "Viola", "Double bass|Upright bass|Contrabass", "Xylophone", "Glockenspiel", "Triangle", "Tambourine",
        "Bagpipes", "Recorder"
      ],
      traps: {
        "Voice|Vocals": "The Master has heard you sing. That is not an instrument.",
        "Air guitar": "Imaginary. Like your chances."
      }
    },
    { id: "ball-sports", emoji: "🏀", prompt: "Name a sport played with a ball",
      fit: [
        "sport", "game", "ball", "football", "rugby", "hockey", "tennis", "cricket", "golf", "basketball",
        "baseball", "volleyball", "handball", "polo", "racket", "racquet", "bat-and-ball", "team"
      ],
      answers: [
        "Football|Soccer", "Basketball", "Tennis", "Cricket", "Rugby|Rugby union|Rugby league", "Golf", "Baseball",
        "Volleyball", "American football|NFL|Gridiron", "Hockey|Field hockey", "Table tennis|Ping pong", "Netball",
        "Handball", "Water polo", "Squash", "Snooker", "Pool|Billiards", "Bowling|Ten-pin bowling|Tenpin bowling",
        "Lacrosse", "Polo", "Softball", "Dodgeball", "Rounders", "Bowls|Lawn bowls", "Croquet", "Hurling",
        "Gaelic football", "Australian rules football|Aussie rules|AFL", "Futsal", "Beach volleyball"
      ],
      traps: {
        "Ice hockey": "That's a puck. The Master wears glasses but not THAT strong.",
        "Badminton": "Shuttlecock. Feathers. Not a ball. The Master is a stickler.",
        "Curling": "A stone. Pushed. With brooms. Not a ball.",
        "Quidditch": "The Master would love to see you try it, though."
      }
    },
    { id: "herbs-spices", emoji: "🌿", prompt: "Name a herb or spice",
      fit: [
        "herb", "spice", "plant", "seasoning", "seed", "condiment", "flavour", "flavor", "flavouring", "flavoring",
        "genus", "species", "leaf", "leaves", "root", "bark", "pepper", "aromatic", "culinary", "rhizome", "berry",
        "berries", "cultivar", "mint", "chili", "chilli"
      ],
      answers: [
        "Basil", "Oregano", "Thyme", "Rosemary", "Parsley", "Mint", "Coriander|Cilantro", "Sage", "Cinnamon",
        "Black pepper|Pepper|Peppercorn", "Paprika|Smoked paprika", "Cumin", "Turmeric", "Ginger", "Dill", "Chives",
        "Bay leaf|Bay", "Nutmeg", "Cloves|Clove", "Cardamom", "Chilli|Chili|Chilli powder|Chilli flakes", "Garlic",
        "Saffron", "Tarragon", "Cayenne|Cayenne pepper", "Fennel|Fennel seed", "Star anise", "Aniseed|Anise",
        "Vanilla", "Allspice"
      ],
      traps: {
        "Salt|Sea salt": "Salt is a mineral, you absolute rock.",
        "Ketchup|Mayo|Mayonnaise": "That's a condiment. The Master's eye is twitching."
      }
    },
    { id: "cheese", emoji: "🧀", prompt: "Name a type of cheese",
      fit: [
        "cheese"
      ],
      answers: [
        "Cheddar", "Mozzarella", "Brie", "Parmesan|Parmigiano Reggiano", "Feta", "Gouda", "Camembert", "Stilton",
        "Edam", "Emmental|Swiss|Swiss cheese|Emmentaler", "Gruyere", "Halloumi", "Ricotta", "Mascarpone",
        "Cream cheese|Philadelphia", "Cottage cheese", "Goats cheese|Goat cheese|Chevre", "Blue cheese", "Roquefort",
        "Gorgonzola", "Manchego", "Red Leicester", "Double Gloucester", "Wensleydale", "Lancashire", "Cheshire",
        "Caerphilly", "Monterey Jack", "Colby", "Pepper jack"
      ],
      traps: {
        "Cheesecake": "That's a dessert wearing a cheese costume."
      }
    },
    { id: "pizza", emoji: "🍕", prompt: "Name a pizza topping",
      answers: [
        "Pepperoni", "Cheese|Mozzarella", "Mushroom|Mushrooms", "Ham", "Pineapple", "Onion|Onions|Red onion",
        "Peppers|Pepper|Green pepper|Bell pepper", "Olives|Olive|Black olives", "Sausage", "Chicken", "Bacon",
        "Jalapenos|Jalapeno", "Spinach", "Tomato|Tomatoes", "Sweetcorn|Corn", "Beef|Minced beef|Ground beef",
        "Anchovies|Anchovy", "Tuna", "Chorizo", "Salami", "Prosciutto|Parma ham", "Basil", "Rocket|Arugula",
        "Garlic", "BBQ sauce|Barbecue sauce", "Pesto", "Artichoke", "Feta", "Goats cheese|Goat cheese", "Parmesan"
      ],
      traps: {
        "Chips|Fries": "On a pizza? The Master needs a lie down."
      }
    },
    { id: "fruit", emoji: "🍓", prompt: "Name a fruit",
      fit: [
        "fruit", "berry", "berries", "plant", "tree", "genus", "species", "cultivar", "citrus", "drupe", "pome",
        "melon", "gourd", "vine", "hybrid", "shrub", "apple", "banana", "grape", "nut"
      ],
      answers: [
        "Apple", "Banana", "Orange", "Strawberry", "Grape|Grapes", "Pear", "Mango", "Pineapple", "Watermelon",
        "Cherry", "Peach", "Lemon", "Kiwi|Kiwi fruit", "Raspberry", "Blueberry", "Plum", "Lime", "Melon", "Coconut",
        "Pomegranate", "Grapefruit", "Apricot", "Blackberry", "Papaya|Pawpaw", "Passion fruit", "Lychee|Litchi",
        "Fig", "Nectarine", "Cantaloupe", "Honeydew|Honeydew melon"
      ],
      traps: {
        "Fruit pastilles|Jelly babies|Skittles": "That's sweets. The Master's dentist says no."
      }
    },
    { id: "veg", emoji: "🥕", prompt: "Name a vegetable",
      fit: [
        "vegetable", "plant", "root", "tuber", "legume", "bean", "brassica", "cultivar", "species", "genus", "crop",
        "leaf", "leaves", "squash", "gourd", "onion", "cabbage", "pea", "fungus", "fungi", "mushroom", "herb",
        "lettuce", "potato", "potatoes", "tomato", "tomatoes", "pepper", "maize", "corn", "seaweed", "allium"
      ],
      answers: [
        "Carrot", "Potato", "Broccoli", "Onion", "Peas|Pea", "Cabbage", "Cauliflower", "Lettuce", "Spinach",
        "Cucumber", "Pepper|Bell pepper|Capsicum", "Sweetcorn|Corn|Maize|Corn on the cob", "Mushroom",
        "Courgette|Zucchini", "Aubergine|Eggplant", "Leek", "Garlic", "Celery", "Asparagus",
        "Brussels sprout|Sprouts|Sprout|Brussel sprout", "Green beans|Green bean|French beans|String beans",
        "Runner beans|Runner bean", "Broad beans|Broad bean|Fava beans", "Kale", "Beetroot|Beet", "Parsnip",
        "Turnip", "Swede|Rutabaga", "Radish", "Sweet potato"
      ],
      traps: {
        "Chips|Crisps|Fries": "A potato that's been through a lot. Doesn't count.",
        "Ketchup": "Some politicians tried. The Master did not agree."
      }
    },
    { id: "dogs", emoji: "🐕", prompt: "Name a breed of dog",
      fit: [
        "dog", "breed", "hound", "terrier", "spaniel", "retriever", "sheepdog", "mastiff", "poodle", "pointer",
        "setter", "collie", "canine", "lapdog", "gundog", "herding", "spitz", "pinscher", "schnauzer", "bulldog",
        "shepherd"
      ],
      answers: [
        "Labrador|Labrador retriever|Lab", "Golden retriever", "German shepherd|Alsatian", "Poodle",
        "French bulldog|Frenchie", "Bulldog|English bulldog|British bulldog", "Beagle", "Rottweiler",
        "Dachshund|Sausage dog", "Pug", "Chihuahua", "Husky|Siberian husky", "Boxer", "Border collie",
        "Yorkshire terrier|Yorkie", "Shih Tzu", "Dalmatian", "Great Dane", "Doberman|Dobermann|Doberman pinscher",
        "Cocker spaniel", "Springer spaniel", "Staffordshire bull terrier|Staffie|Staffy|Staffordshire",
        "Jack Russell|Jack Russell terrier", "Corgi", "Pomeranian", "Greyhound", "Whippet", "Bichon frise|Bichon",
        "Cavalier King Charles spaniel|King Charles spaniel|Cavalier", "Saint Bernard|St Bernard"
      ],
      traps: {
        "Wolf|Fox": "Wild animal. The Master suggests you don't try to walk it.",
        "Scooby Doo|Snoopy": "Cartoon. Breed unknown. Ruh-roh.",
        "Hot dog|Corn dog": "That's lunch, not a breed. The Master has eaten worse."
      }
    },
    { id: "birds", emoji: "🐦", prompt: "Name a bird",
      fit: [
        "bird", "songbird", "raptor", "passerine", "owl", "parrot", "duck", "gull", "finch", "warbler", "hawk",
        "eagle", "falcon", "heron", "penguin", "pigeon", "dove", "crow", "corvid", "waterfowl", "seabird", "wader",
        "fowl", "poultry", "aves", "avian", "flightless", "ratite"
      ],
      answers: [
        "Robin", "Eagle", "Pigeon", "Sparrow", "Owl", "Parrot", "Penguin", "Crow", "Seagull|Gull", "Blackbird",
        "Swan", "Duck", "Flamingo", "Ostrich", "Peacock|Peafowl|Peahen", "Hawk", "Falcon|Peregrine falcon",
        "Kingfisher", "Woodpecker", "Hummingbird", "Pelican", "Toucan", "Magpie", "Starling", "Wren", "Blue tit",
        "Great tit", "Goldfinch", "Chaffinch", "Finch"
      ],
      traps: {
        "Bat": "Mammal with wings. The Master isn't falling for it.",
        "Pterodactyl": "Reptile. Extinct. Not a bird. Three strikes."
      }
    },
    { id: "cars", emoji: "🚗", prompt: "Name a car manufacturer",
      fit: [
        "car", "automobile", "automaker", "automotive", "manufacturer", "motor", "vehicle", "company", "brand",
        "marque", "corporation", "carmaker"
      ],
      answers: [
        "Ford", "Toyota", "BMW", "Mercedes|Mercedes-Benz|Merc", "Audi", "Volkswagen|VW", "Ferrari", "Tesla", "Honda",
        "Nissan", "Lamborghini|Lambo", "Porsche", "Vauxhall", "Kia", "Hyundai", "Mazda", "Jaguar",
        "Land Rover|Range Rover", "Aston Martin", "Bentley", "Rolls-Royce|Rolls Royce", "McLaren", "Mini",
        "Chevrolet|Chevy", "Peugeot", "Renault", "Fiat", "Volvo", "Subaru", "Mitsubishi"
      ],
      traps: {
        "Harley Davidson|Ducati|Yamaha|Kawasaki": "Motorbikes. The Master can count wheels.",
        "Uber": "That's a taxi app. The Master takes the bus."
      }
    },
    { id: "transport", emoji: "🚆", prompt: "Name a mode of transport",
      fit: [
        "transport", "transportation", "vehicle", "travel", "ship", "boat", "aircraft", "train", "rail", "railway",
        "road", "car", "bicycle", "cycle", "bus", "tram", "carriage", "vessel", "craft", "locomotion", "ride",
        "riding", "walking", "mobility", "conveyance", "lift", "elevator", "spacecraft", "rocket", "cable car",
        "ferry", "taxi", "motorcycle", "scooter", "sled", "sledge", "horse", "skateboard", "transporter", "airship",
        "balloon", "hovercraft", "glider", "canoe", "kayak", "raft", "yacht", "cart", "wagon", "lorry", "truck",
        "van", "coach", "monorail", "funicular", "escalator", "gondola", "rickshaw", "jet", "plane", "airplane",
        "aeroplane", "helicopter", "submarine", "unicycle", "moped", "tractor", "camel", "donkey", "mule",
        "elephant", "skate", "ski", "snowboard", "surfboard", "zip line", "wheel"
      ],
      answers: [
        "Car", "Bus", "Train", "Bicycle|Bike|Cycle|Cycling", "Plane|Aeroplane|Airplane|Aircraft", "Boat", "Ship",
        "Motorbike|Motorcycle", "Taxi|Cab", "Tram", "Underground|Tube|Subway|Metro|Merseyrail", "Helicopter",
        "Scooter", "Lorry|Truck", "Van", "Ferry", "Coach", "Walking|Walk|On foot|Feet", "Skateboard", "Horse",
        "Hot air balloon", "Rocket", "Submarine", "Yacht", "Canoe", "Kayak", "Rowing boat|Row boat",
        "Sailboat|Sailing boat", "Hovercraft", "Jet ski"
      ],
      traps: {
        "Broomstick|Broom": "Only if you're a witch. The Master checked: you're not.",
        "Teleportation|Teleport": "Not yet. Not for you."
      }
    },
    { id: "body-parts", emoji: "🦵", prompt: "Name a part of the human body",
      fit: [
        "body", "anatomy", "anatomical", "organ", "bone", "muscle", "tissue", "gland", "joint", "nerve", "vein",
        "artery", "skin", "limb", "human", "tooth", "teeth", "cell", "part", "vertebrate", "skeletal", "blood",
        "brain", "heart", "lung", "eye", "ear", "hair", "nail", "abdomen", "torso", "chest", "face", "head", "neck",
        "arm", "leg", "hand", "foot", "feet", "finger", "toe", "mouth", "nose", "tongue", "lip", "knee", "hip",
        "shoulder", "mammal", "region", "structure", "ligament", "tendon", "cartilage", "duct", "membrane", "cavity"
      ],
      answers: [
        "Head", "Arm", "Leg", "Hand", "Foot|Feet", "Eye", "Nose", "Mouth", "Ear", "Finger", "Toe", "Knee", "Elbow",
        "Shoulder", "Neck", "Back", "Chest", "Stomach|Belly|Tummy", "Hip", "Ankle", "Wrist", "Thumb", "Heel", "Chin",
        "Cheek", "Forehead", "Eyebrow", "Eyelash", "Eyelid", "Lip"
      ],
      traps: {
        "Tail": "The Master has inspected you thoroughly. No tail."
      }
    },
    { id: "jobs", emoji: "👷", prompt: "Name a job",
      fit: [
        "occupation", "job", "profession", "professional", "worker", "person", "people", "employee", "trade",
        "tradesperson", "tradesman", "career", "practitioner", "specialist", "officer", "official", "role",
        "craftsman", "craftsperson", "artisan", "operator", "technician", "service", "staff", "crew", "member"
      ],
      answers: [
        "Doctor", "Teacher", "Nurse", "Police officer|Policeman|Policewoman|Cop|Police",
        "Firefighter|Fireman|Firewoman", "Lawyer", "Accountant", "Engineer", "Chef|Cook", "Pilot", "Dentist",
        "Vet|Veterinarian", "Farmer", "Plumber", "Electrician", "Builder", "Carpenter|Joiner", "Mechanic",
        "Scientist", "Architect", "Pharmacist", "Banker", "Journalist", "Actor|Actress", "Singer", "Musician",
        "Artist", "Writer|Author|Novelist", "Photographer", "Hairdresser"
      ],
      traps: {
        "Unemployed|Nothing": "The Master respects the honesty, if nothing else."
      }
    },
    { id: "shakespeare", emoji: "🎭", prompt: "Name a play by Shakespeare",
      fit: [
        "shakespeare"
      ],
      answers: [
        "Romeo and Juliet", "Hamlet", "Macbeth", "Othello", "A Midsummer Nights Dream|Midsummer Nights Dream",
        "King Lear", "The Tempest|Tempest", "Twelfth Night", "Much Ado About Nothing", "Julius Caesar",
        "The Merchant of Venice|Merchant of Venice", "As You Like It", "The Taming of the Shrew|Taming of the Shrew",
        "Richard III|Richard 3|Richard the Third", "Henry V|Henry 5|Henry the Fifth", "Antony and Cleopatra",
        "The Comedy of Errors|Comedy of Errors", "Richard II|Richard 2|Richard the Second",
        "Henry IV|Henry 4|Henry the Fourth", "Henry VI|Henry 6|Henry the Sixth",
        "Henry VIII|Henry 8|Henry the Eighth", "King John", "Coriolanus", "Titus Andronicus", "Timon of Athens",
        "Troilus and Cressida", "Measure for Measure", "Alls Well That Ends Well",
        "The Merry Wives of Windsor|Merry Wives of Windsor", "The Winters Tale|Winters Tale"
      ],
      traps: {
        "Doctor Faustus|Faustus": "That's Marlowe. Shakespeare's rival. The Master is scandalised.",
        "Shakespeare in Love": "That's a film. With Gwyneth Paltrow."
      }
    },
    { id: "greek-gods", emoji: "🏛️", prompt: "Name a Greek god or goddess",
      fit: [
        "god", "goddess", "deity", "deities", "titan", "titaness", "olympian", "mythology", "mythological",
        "primordial", "nymph", "personification", "divine", "divinity", "immortal", "demigod"
      ],
      answers: [
        "Zeus", "Poseidon", "Hades", "Athena|Athene", "Apollo", "Aphrodite", "Ares", "Hermes", "Hera", "Artemis",
        "Demeter", "Dionysus", "Hephaestus", "Hestia", "Persephone", "Eros", "Nike", "Gaia", "Kronos|Cronus",
        "Uranus|Ouranos", "Pan", "Helios", "Selene", "Eos", "Hypnos", "Thanatos", "Nemesis", "Hecate", "Iris", "Tyche"
      ],
      traps: {
        "Thor|Odin|Loki": "Norse. Wrong pantheon. The Master throws a thunderbolt anyway.",
        "Jupiter|Mars|Venus|Neptune|Mercury": "That's the Roman version. The Master is a Greek purist."
      }
    },
    { id: "board-games", emoji: "🎲", prompt: "Name a board game",
      fit: [
        "game", "board"
      ],
      answers: [
        "Monopoly", "Chess", "Scrabble", "Cluedo|Clue", "Snakes and Ladders", "Risk", "Ludo", "Draughts|Checkers",
        "Trivial Pursuit", "Connect Four|Connect 4", "Guess Who", "Backgammon", "Battleships|Battleship",
        "Operation", "Mouse Trap", "Catan|Settlers of Catan", "Game of Life|Life", "Ticket to Ride", "Pandemic",
        "Carcassonne", "Go", "Othello|Reversi", "Mahjong", "Sorry", "Pictionary", "Articulate",
        "Hungry Hippos|Hungry Hungry Hippos", "Mastermind", "Stratego"
      ],
      traps: {
        "Uno|Poker|Snap|Go Fish": "That's a card game. Nice try.",
        "Fortnite|FIFA": "That's a video game. Go outside.",
        "Jenga|Twister|Kerplunk": "No board. The Master looked."
      }
    },
    { id: "dances", emoji: "💃", prompt: "Name a style of dance",
      fit: [
        "dance", "dancing", "ballet", "ballroom", "step", "folk", "choreography", "dancer"
      ],
      answers: [
        "Ballet", "Salsa", "Tango", "Waltz", "Hip hop", "Breakdancing|Breaking|Breakdance",
        "Tap|Tap dance|Tap dancing", "Jazz", "Contemporary", "Ballroom", "Cha cha|Cha cha cha", "Rumba", "Samba",
        "Foxtrot", "Quickstep", "Paso doble", "Jive", "Charleston", "Swing", "Lindy hop", "Flamenco", "Bachata",
        "Merengue", "Zumba", "Line dancing", "Irish dancing|Irish dance|Riverdance", "Morris dancing|Morris",
        "Belly dancing|Belly dance", "Bollywood", "Pole dancing"
      ],
      traps: {
        "Dad dancing": "Painfully real. Not a recognised style."
      }
    },
    { id: "money-slang", emoji: "💷", prompt: "Name a slang word for money", exact: true,
      answers: [
        "Quid", "Dosh", "Cash", "Dough", "Bread", "Moolah|Moola", "Wonga", "Readies", "Brass", "Loot", "Bucks",
        "Bob", "Grand", "Monkey", "Pony", "Ton", "Score", "Lolly", "Spondulicks|Spondoolies", "Smackers|Smackeroos",
        "Clams", "Bones", "Greenbacks", "Benjamins", "Wad", "Lucre|Filthy lucre", "Shrapnel", "Coppers", "Fiver",
        "Tenner"
      ],
      traps: {
        "Money": "That's not slang, that's the actual word. The Master is unimpressed."
      }
    },
    { id: "investments", emoji: "📈", prompt: "Name something you can invest in",
      answers: [
        "Stocks|Shares|Equities|Stock market", "Property|Real estate|Houses|Housing|Bricks and mortar", "Gold",
        "Bonds", "Crypto|Cryptocurrency", "Bitcoin", "Index funds|Index fund|Tracker fund",
        "ETFs|ETF|Exchange traded fund", "Savings account|Savings",
        "ISA|Stocks and shares ISA|Cash ISA|Lifetime ISA|LISA", "Pension|SIPP|Pension fund", "Premium Bonds",
        "Gilts|Government bonds|Treasuries", "Mutual funds|Unit trust|Unit trusts|Funds", "Silver", "Commodities",
        "Oil", "Forex|Foreign exchange|Currencies", "Options", "Futures", "Derivatives", "REITs|REIT",
        "Hedge funds|Hedge fund", "Private equity", "Venture capital|Startups|Start-ups", "Art", "Wine",
        "Classic cars", "Watches", "Antiques"
      ],
      traps: {
        "Lottery|Lottery tickets|Scratch cards|Gambling": "That's not investing, that's a tax on hope. The Master took FIN101.",
        "Mattress|Under the mattress": "That's storage, not investing. Inflation says hi."
      }
    },
    { id: "economists", emoji: "🧮", prompt: "Name a famous economist",
      fit: [
        "economist", "economics", "economic", "banker", "governor", "statistician", "philosopher", "sociologist",
        "chancellor", "central bank", "monetary", "political economy", "nobel"
      ],
      answers: [
        "Adam Smith|Smith", "John Maynard Keynes|Keynes", "Karl Marx|Marx", "Milton Friedman|Friedman",
        "Friedrich Hayek|Hayek", "David Ricardo|Ricardo", "Thomas Malthus|Malthus", "Paul Krugman|Krugman",
        "Joseph Stiglitz|Stiglitz", "Ben Bernanke|Bernanke", "Alan Greenspan|Greenspan", "Janet Yellen|Yellen",
        "Thomas Piketty|Piketty", "Amartya Sen", "Joseph Schumpeter|Schumpeter", "John Stuart Mill|JS Mill",
        "Alfred Marshall", "Paul Samuelson|Samuelson", "Ludwig von Mises|Mises|Von Mises", "Vilfredo Pareto|Pareto",
        "Thorstein Veblen|Veblen", "Daniel Kahneman|Kahneman", "Richard Thaler|Thaler", "Gary Becker",
        "Robert Solow|Solow", "Kenneth Arrow", "John Nash|Nash", "Mervyn King", "Mark Carney|Carney",
        "Mario Draghi|Draghi"
      ],
      traps: {
        "Warren Buffett|Buffett|Elon Musk|Jeff Bezos": "An investor/billionaire, not an economist. The Master marks you down.",
        "Rishi Sunak": "A politician. Being in charge of the economy is not the same thing, apparently."
      }
    },
    { id: "indices", emoji: "📊", prompt: "Name a stock market index",
      fit: [
        "index", "indices", "stock", "market", "exchange", "benchmark", "equity", "equities", "shares", "average"
      ],
      answers: [
        "FTSE 100|FTSE|Footsie", "S&P 500|S and P 500|SP500|S and P|SP 500",
        "Dow Jones|Dow|Dow Jones Industrial Average", "Nasdaq|Nasdaq Composite|Nasdaq 100", "Nikkei|Nikkei 225",
        "DAX", "CAC 40|CAC", "Hang Seng", "FTSE 250", "Russell 2000", "Euro Stoxx 50|Stoxx 50|Euro Stoxx",
        "FTSE All-Share|All Share", "IBEX 35|IBEX", "FTSE MIB", "AEX", "SMI|Swiss Market Index", "ASX 200",
        "TSX|S&P TSX", "Sensex|BSE Sensex", "Nifty|Nifty 50", "KOSPI", "Shanghai Composite|SSE Composite",
        "Shenzhen Component", "Bovespa|Ibovespa", "MSCI World", "Straits Times|STI", "OMX", "ISEQ", "Wilshire 5000",
        "VIX"
      ],
      traps: {
        "LSE|London Stock Exchange|NYSE|New York Stock Exchange": "That's an exchange, not an index. The Master just felt a disturbance in the markets."
      }
    },
    { id: "currencies", emoji: "💱", prompt: "Name a currency",
      fit: [
        "currency", "currencies", "money", "coin", "unit", "monetary", "cryptocurrency", "legal tender", "banknote",
        "denomination", "cash"
      ],
      answers: [
        "Pound|Pound sterling|Sterling|British pound|GBP", "Dollar|US dollar|USD", "Euro|EUR", "Yen|Japanese yen",
        "Rupee", "Yuan|Renminbi|RMB", "Franc|Swiss franc", "Peso", "Rouble|Ruble", "Won", "Krona", "Krone", "Real",
        "Rand", "Lira", "Dinar", "Dirham", "Riyal|Rial", "Baht", "Ringgit", "Zloty", "Forint", "Shekel", "Dong",
        "Rupiah", "Naira", "Shilling", "Koruna", "Leu", "Lev"
      ],
      traps: {
        "Bitcoin|Dogecoin|Ethereum": "Crypto. The Master's bank manager won't accept it, and neither will the Master.",
        "Monopoly money": "The Master once bought Mayfair with that. Still doesn't count."
      }
    },
    { id: "colours", emoji: "🎨", prompt: "Name a colour",
      fit: [
        "colour", "color", "shade", "hue", "pigment", "dye", "tint", "tone", "spectrum"
      ],
      answers: [
        "Red", "Blue", "Green", "Yellow", "Purple", "Orange", "Pink", "Black", "White", "Brown", "Grey|Gray",
        "Turquoise", "Gold", "Silver", "Navy|Navy blue", "Maroon", "Beige", "Cream", "Lilac", "Lavender", "Violet",
        "Indigo", "Magenta", "Cyan", "Teal", "Aqua", "Burgundy", "Crimson", "Scarlet", "Coral"
      ],
      traps: {
        "Clear|Transparent": "The absence of a colour. Deep. Wrong, but deep."
      }
    },
    { id: "letters", emoji: "🔤", prompt: "Pick a letter of the alphabet", closed: true, exact: true,
      answers: [
        "A", "Z", "B", "X", "Q", "E", "S", "M", "J", "K", "P", "C", "R", "T", "L", "D", "O", "I", "N", "G", "H", "Y",
        "F", "W", "U", "V"
      ],
      traps: {
        "Alpha|Omega|Beta": "Greek. The Master asked for the alphabet, singular, English, normal."
      }
    },
    { id: "europe", emoji: "🇪🇺", prompt: "Name a country in Europe", closed: true,
      answers: [
        "France", "Germany", "Spain", "Italy", "United Kingdom|UK|Britain|Great Britain|GB", "Portugal", "Greece",
        "Netherlands|Holland|The Netherlands", "Belgium", "Switzerland", "Sweden", "Norway", "Poland",
        "Ireland|Republic of Ireland|Eire", "Austria", "Denmark", "Russia", "Finland", "England", "Scotland",
        "Wales", "Northern Ireland", "Iceland", "Ukraine", "Croatia", "Czech Republic|Czechia", "Hungary", "Romania",
        "Bulgaria", "Serbia", "Turkey|Turkiye", "Slovakia", "Slovenia", "Luxembourg", "Monaco", "Malta", "Cyprus",
        "Albania", "Montenegro", "Bosnia and Herzegovina|Bosnia", "North Macedonia|Macedonia", "Kosovo", "Lithuania",
        "Latvia", "Estonia", "Belarus", "Moldova", "Andorra", "Liechtenstein", "San Marino",
        "Vatican City|Vatican|Holy See", "Georgia", "Armenia", "Azerbaijan", "Kazakhstan"
      ],
      traps: {
        "Europe|EU|European Union": "That's the continent/club, not a country. The Master sighs in Brussels.",
        "Scandinavia|Balkans": "That's a region. The Master wants a country.",
        "Australia": "That's Australia. With an L. And an entire ocean."
      }
    },
    { id: "eu-capitals", emoji: "🏛️", prompt: "Name a capital city in Europe", closed: true,
      answers: [
        "London", "Paris", "Berlin", "Madrid", "Rome", "Lisbon", "Dublin", "Amsterdam", "Brussels", "Vienna",
        "Athens", "Oslo", "Stockholm", "Copenhagen", "Helsinki", "Warsaw", "Prague", "Budapest", "Moscow",
        "Bern|Berne", "Reykjavik", "Edinburgh", "Cardiff", "Belfast", "Kyiv|Kiev", "Bucharest", "Sofia", "Belgrade",
        "Zagreb", "Ljubljana", "Bratislava", "Vilnius", "Riga", "Tallinn", "Minsk", "Chisinau", "Tirana", "Skopje",
        "Sarajevo", "Podgorica", "Pristina", "Luxembourg|Luxembourg City", "Valletta", "Monaco", "Vaduz",
        "Andorra la Vella", "San Marino", "Vatican City|Vatican", "Nicosia", "Ankara", "Tbilisi", "Yerevan", "Baku",
        "Astana|Nur-Sultan"
      ],
      traps: {
        "Zurich|Geneva": "Switzerland's capital is Bern. The Master is ruthlessly precise.",
        "Istanbul": "Biggest city, not the capital. That's Ankara.",
        "Barcelona|Milan|Munich|Manchester|Liverpool": "Great city. Not a capital. The Master is sorry. (It's not.)"
      }
    },
    { id: "us-states", emoji: "🇺🇸", prompt: "Name a US state", closed: true,
      answers: [
        "California", "Texas", "Florida", "New York", "Hawaii", "Alaska", "Nevada", "Washington", "Georgia", "Ohio",
        "Michigan", "Illinois", "Arizona", "Colorado", "Massachusetts", "Pennsylvania", "New Jersey", "Virginia",
        "North Carolina", "South Carolina", "Tennessee", "Louisiana", "Oregon", "Utah", "Kentucky", "Alabama",
        "Mississippi", "Missouri", "Kansas", "Nebraska", "Oklahoma", "Arkansas", "Iowa", "Minnesota", "Wisconsin",
        "Indiana", "Maryland", "Delaware", "Connecticut", "Rhode Island", "Vermont", "New Hampshire", "Maine",
        "Montana", "Idaho", "Wyoming", "North Dakota", "South Dakota", "New Mexico", "West Virginia"
      ],
      traps: {
        "Washington DC|DC|District of Columbia": "Not a state. They've been asking for decades.",
        "Puerto Rico|Guam": "Territory, not a state.",
        "Hollywood|Los Angeles|Chicago|Miami": "That's a city. The Master owns a map."
      }
    },
    { id: "africa", emoji: "🌍", prompt: "Name a country in Africa", closed: true,
      answers: [
        "Egypt", "South Africa", "Nigeria", "Kenya", "Morocco", "Ghana", "Ethiopia", "Algeria", "Tunisia", "Libya",
        "Sudan", "South Sudan", "Uganda", "Tanzania", "Rwanda", "Burundi", "Somalia", "Djibouti", "Eritrea",
        "Zimbabwe", "Zambia", "Malawi", "Mozambique", "Madagascar", "Botswana", "Namibia", "Angola",
        "Democratic Republic of the Congo|DRC|DR Congo|Congo Kinshasa|Zaire",
        "Republic of the Congo|Congo Brazzaville|Congo-Brazzaville", "Cameroon", "Gabon", "Equatorial Guinea",
        "Central African Republic|CAR", "Chad", "Niger", "Mali", "Burkina Faso", "Senegal", "Gambia|The Gambia",
        "Guinea", "Guinea-Bissau", "Sierra Leone", "Liberia", "Ivory Coast|Cote dIvoire|Cote d Ivoire", "Togo",
        "Benin", "Mauritania", "Cape Verde|Cabo Verde", "Sao Tome and Principe", "Seychelles", "Mauritius",
        "Comoros", "Lesotho", "Eswatini|Swaziland"
      ],
      traps: {
        "Africa": "That's the continent. All 54 countries of it.",
        "Wakanda": "Fictional. The Master checked the UN list."
      }
    },
    { id: "asia", emoji: "🌏", prompt: "Name a country in Asia", closed: true,
      answers: [
        "China", "Japan", "India", "Thailand", "South Korea|Korea|Republic of Korea", "Vietnam", "Indonesia",
        "Philippines", "Malaysia", "Singapore", "North Korea", "Pakistan", "Bangladesh", "Sri Lanka", "Nepal",
        "Saudi Arabia", "United Arab Emirates|UAE|Emirates", "Iran", "Iraq", "Israel", "Afghanistan", "Qatar",
        "Kuwait", "Bahrain", "Oman", "Yemen", "Jordan", "Lebanon", "Syria", "Palestine", "Turkey|Turkiye", "Russia",
        "Mongolia", "Kazakhstan", "Uzbekistan", "Turkmenistan", "Kyrgyzstan", "Tajikistan", "Myanmar|Burma",
        "Cambodia", "Laos", "Brunei", "Bhutan", "Maldives", "East Timor|Timor-Leste", "Taiwan", "Georgia", "Armenia",
        "Azerbaijan", "Cyprus"
      ],
      traps: {
        "Hong Kong|Macau|Dubai|Bali": "Not a country. The Master has been there though. Lovely.",
        "Asia": "That's the whole continent, mate."
      }
    },
    { id: "elements", emoji: "⚗️", prompt: "Name a chemical element", closed: true,
      answers: [
        "Oxygen", "Hydrogen", "Carbon", "Gold", "Iron", "Helium", "Nitrogen", "Silver", "Copper", "Sodium",
        "Calcium", "Lead", "Uranium", "Neon", "Aluminium|Aluminum", "Zinc", "Potassium", "Lithium", "Magnesium",
        "Chlorine", "Platinum", "Mercury", "Sulphur|Sulfur", "Tin", "Phosphorus", "Plutonium", "Silicon", "Nickel",
        "Titanium", "Argon", "Fluorine", "Iodine", "Cobalt", "Radium", "Chromium", "Krypton", "Tungsten", "Xenon",
        "Boron", "Bromine", "Arsenic", "Manganese", "Beryllium", "Caesium|Cesium", "Radon", "Polonium", "Barium",
        "Strontium", "Bismuth", "Cadmium", "Palladium", "Vanadium", "Selenium", "Germanium", "Gallium", "Indium",
        "Thorium", "Antimony", "Osmium", "Iridium", "Rhodium", "Ruthenium", "Molybdenum", "Zirconium", "Niobium",
        "Tantalum", "Hafnium", "Rhenium", "Thallium", "Tellurium", "Scandium", "Yttrium", "Rubidium", "Francium",
        "Astatine", "Actinium", "Protactinium", "Neptunium", "Americium", "Curium", "Berkelium", "Californium",
        "Einsteinium", "Fermium", "Mendelevium", "Nobelium", "Lawrencium", "Rutherfordium", "Dubnium", "Seaborgium",
        "Bohrium", "Hassium", "Meitnerium", "Darmstadtium", "Roentgenium", "Copernicium", "Nihonium", "Flerovium",
        "Moscovium", "Livermorium", "Tennessine", "Oganesson", "Lanthanum", "Cerium", "Praseodymium", "Neodymium",
        "Promethium", "Samarium", "Europium", "Gadolinium", "Terbium", "Dysprosium", "Holmium", "Erbium", "Thulium",
        "Ytterbium", "Lutetium", "Technetium"
      ],
      traps: {
        "Water|Steel|Bronze|Brass": "That's a compound or alloy. The Master did GCSE Chemistry. Twice.",
        "Kryptonite|Vibranium|Adamantium|Unobtainium": "Fictional. The Master is not a comic book.",
        "Fire|Earth|Air": "Ancient Greek elements. The Master is old, but not THAT old."
      }
    },
    { id: "painters", emoji: "🖼️", prompt: "Name a famous painter",
      fit: [
        "painter", "artist", "painting", "paintings", "illustrator", "printmaker", "muralist", "sculptor",
        "draughtsman", "draftsman", "artwork", "art"
      ],
      answers: [
        "Leonardo da Vinci|Da Vinci|Leonardo", "Pablo Picasso|Picasso", "Vincent van Gogh|Van Gogh",
        "Claude Monet|Monet", "Michelangelo", "Rembrandt", "Salvador Dali|Dali", "Frida Kahlo|Kahlo",
        "Andy Warhol|Warhol", "Banksy", "Raphael", "Henri Matisse|Matisse", "Johannes Vermeer|Vermeer",
        "Edvard Munch|Munch", "Gustav Klimt|Klimt", "Pierre-Auguste Renoir|Renoir", "Edgar Degas|Degas",
        "Paul Cezanne|Cezanne", "JMW Turner|Turner|William Turner", "John Constable|Constable",
        "Jackson Pollock|Pollock", "Georgia OKeeffe|OKeeffe", "Caravaggio", "Sandro Botticelli|Botticelli",
        "Francisco Goya|Goya", "Diego Velazquez|Velazquez", "El Greco", "Titian", "Paul Gauguin|Gauguin",
        "Henri de Toulouse-Lautrec|Toulouse-Lautrec"
      ],
      traps: {
        "Donatello": "Sculptor. Also a ninja turtle. Neither is a painter.",
        "Rodin": "Sculptor. The Thinker is thinking you got that wrong."
      }
    },
    { id: "languages", emoji: "🗣️", prompt: "Name a language",
      fit: [
        "language", "languages", "dialect", "tongue", "spoken", "creole", "pidgin", "sign", "lingua franca",
        "linguistic"
      ],
      answers: [
        "English", "Spanish", "French", "German", "Mandarin|Chinese|Mandarin Chinese", "Arabic", "Italian",
        "Japanese", "Portuguese", "Russian", "Hindi", "Korean", "Dutch", "Greek", "Welsh", "Latin", "Turkish",
        "Polish", "Swedish", "Urdu", "Bengali|Bangla", "Punjabi", "Vietnamese", "Thai", "Indonesian", "Malay",
        "Persian|Farsi", "Hebrew", "Scottish Gaelic|Gaelic", "Irish|Irish Gaelic"
      ],
      traps: {
        "Klingon|Elvish|Dothraki|Parseltongue": "Fictional. The Master speaks it fluently, but it still doesn't count.",
        "Python|JavaScript|Java|HTML": "Programming language. The Master meant the human kind."
      }
    },
    { id: "fast-food", emoji: "🍔", prompt: "Name a fast food chain",
      fit: [
        "restaurant", "restaurants", "chain", "fast food", "fast-food", "food", "franchise", "company", "brand",
        "takeaway", "takeout", "drive-through", "pizzeria", "coffeehouse", "bakery", "cafe", "café", "diner"
      ],
      answers: [
        "McDonalds|Maccies|Maccas|Mickey Ds|Mcdonald", "KFC|Kentucky Fried Chicken", "Burger King|BK", "Subway",
        "Greggs", "Dominos|Dominoes", "Pizza Hut", "Nandos", "Five Guys", "Taco Bell", "Wendys", "Starbucks",
        "Papa Johns", "Popeyes", "Wimpy", "Chick-fil-A|Chick fil A", "In-N-Out|In and Out|In n Out", "Shake Shack",
        "Dunkin|Dunkin Donuts", "Krispy Kreme", "Tim Hortons", "Pret|Pret a Manger", "Costa|Costa Coffee", "Leon",
        "Wingstop", "Chipotle", "Arbys", "Sonic", "Jack in the Box", "Carls Jr"
      ],
      traps: {
        "Chippy|Chip shop": "A local legend, not a chain. The Master tips its hat.",
        "Deliveroo|Just Eat|Uber Eats": "That's a delivery app. It brings the food, it isn't the food."
      }
    },
    { id: "bread", emoji: "🥖", prompt: "Name a type of bread",
      fit: [
        "bread", "flatbread", "loaf", "loaves", "bun", "roll", "dough", "baked", "pastry", "cracker", "biscuit",
        "cake", "dumpling", "sourdough", "bagel", "pancake", "wafer", "toast", "yeast", "leavened", "unleavened"
      ],
      answers: [
        "White|White bread", "Brown|Brown bread", "Sourdough", "Baguette|French stick", "Wholemeal|Whole wheat",
        "Ciabatta", "Naan|Nan", "Pitta|Pita", "Bagel", "Focaccia", "Croissant", "Brioche", "Rye", "Garlic bread",
        "Barm|Barm cake|Bap|Bread roll|Roll|Bun|Cob|Batch|Muffin|Bread cake", "Tortilla|Wrap", "Chapati|Roti",
        "Crumpet", "English muffin", "Soda bread", "Pumpernickel", "Paratha", "Bloomer", "Granary",
        "Seeded|Multigrain", "Challah", "Matzo|Matzah", "Cornbread", "Banana bread", "Flatbread"
      ],
      traps: {
        "Toast": "That's just bread that's been through something.",
        "Breadcrumbs": "Bread, deceased."
      }
    },
    { id: "liverpool", emoji: "🎡", prompt: "Name a Liverpool landmark or icon",
      answers: [
        "Liver Building|Royal Liver Building|Liver Birds|Liver Bird", "Anfield", "Albert Dock|Royal Albert Dock",
        "Cavern Club|Cavern|The Cavern", "Goodison Park|Goodison", "Mersey|River Mersey",
        "Mersey Ferry|Ferry across the Mersey", "Liverpool Cathedral|Anglican Cathedral",
        "Metropolitan Cathedral|Paddys Wigwam|Catholic Cathedral", "Penny Lane",
        "Strawberry Field|Strawberry Fields", "Lime Street|Lime Street Station", "St Georges Hall",
        "Liverpool One|L1", "Tate Liverpool|Tate", "Pier Head", "Bold Street", "Superlambanana|Superlambananas",
        "Beatles Statue|Beatles", "Echo Arena|M and S Bank Arena|M&S Bank Arena", "Sefton Park", "Palm House",
        "Radio City Tower|St Johns Beacon|Radio City", "Mathew Street|Matthew Street", "Chinatown|Chinese Arch",
        "World Museum", "Museum of Liverpool", "Walker Art Gallery|Walker", "Cunard Building",
        "Port of Liverpool Building"
      ],
      traps: {
        "Old Trafford|Etihad": "Wrong end of the M62. The Master is personally offended.",
        "Blackpool Tower": "Different town. The Master has been. It was windy."
      }
    },
    { id: "monopoly", emoji: "🎩", prompt: "Name a property or square on the UK Monopoly board", closed: true,
      answers: [
        "Mayfair", "Park Lane", "Old Kent Road", "Go", "Jail|Just Visiting", "Free Parking", "Go to Jail",
        "Kings Cross Station|Kings Cross", "Oxford Street", "Bond Street", "Regent Street", "Trafalgar Square",
        "Leicester Square", "Piccadilly", "Whitechapel Road|Whitechapel",
        "Liverpool Street Station|Liverpool Street", "Fleet Street", "Strand|The Strand", "Pall Mall", "Whitehall",
        "Euston Road", "The Angel Islington|Angel Islington|The Angel", "Pentonville Road", "Coventry Street",
        "Northumberland Avenue", "Bow Street", "Marlborough Street", "Vine Street", "Marylebone Station|Marylebone",
        "Fenchurch Street Station|Fenchurch Street", "Electric Company", "Water Works|Waterworks", "Chance",
        "Community Chest", "Income Tax", "Super Tax"
      ],
      traps: {
        "Boardwalk|Park Place|Baltic Avenue": "That's the American board. The Master plays the proper one."
      }
    },
    { id: "tube-lines", emoji: "🚇", prompt: "Name a London Underground line", closed: true,
      answers: [
        "Central", "Northern", "Piccadilly", "Victoria", "Jubilee", "District", "Circle", "Bakerloo", "Metropolitan",
        "Hammersmith and City|Hammersmith", "Waterloo and City"
      ],
      traps: {
        "Overground|DLR|Docklands Light Railway": "Not technically the Underground. The Master is a pedant AND a trainspotter.",
        "Elizabeth|Elizabeth line|Crossrail": "It's on the Tube map, but it isn't the Underground. The Master is a pedant AND a trainspotter."
      }
    },
    { id: "greek-letters", emoji: "🔣", prompt: "Name a letter of the Greek alphabet", closed: true, exact: true,
      answers: [
        "Alpha", "Beta", "Omega", "Delta", "Pi", "Gamma", "Sigma", "Theta", "Lambda", "Epsilon", "Zeta", "Mu", "Phi",
        "Psi", "Chi", "Kappa", "Tau", "Rho", "Eta", "Iota", "Nu", "Xi", "Omicron", "Upsilon"
      ]
    },
    { id: "taylor-swift", emoji: "🎤", prompt: "Name a Taylor Swift studio album", closed: true,
      answers: [
        "1989", "Folklore", "Red", "Reputation", "Midnights", "Lover", "Fearless",
        "The Tortured Poets Department|TTPD|Tortured Poets Department", "Speak Now", "Evermore",
        "Taylor Swift|Debut", "The Life of a Showgirl|Life of a Showgirl"
      ],
      traps: {
        "Shake It Off|Love Story|Anti-Hero|Cruel Summer": "That's a song, not an album. Swifties are typing angrily."
      }
    },
    { id: "pixar", emoji: "🧸", prompt: "Name a Pixar film", closed: true,
      answers: [
        "Toy Story", "Finding Nemo", "Up", "Monsters Inc|Monsters, Inc", "The Incredibles|Incredibles", "Cars",
        "Inside Out", "Coco", "Ratatouille", "WALL-E|Wall E", "Toy Story 2", "Toy Story 3", "Toy Story 4", "Brave",
        "Finding Dory", "Monsters University", "Incredibles 2", "Inside Out 2", "A Bugs Life", "Cars 2", "Cars 3",
        "Soul", "Luca", "Turning Red", "Onward", "The Good Dinosaur|Good Dinosaur", "Elemental", "Lightyear", "Elio",
        "Hoppers", "Toy Story 5"
      ],
      traps: {
        "Frozen|Moana|Encanto|Shrek|The Lion King|Tangled|Zootopia|Zootropolis": "Not Pixar. The desk lamp is disappointed in you."
      }
    },
    { id: "superheroes", emoji: "🦸", prompt: "Name a superhero",
      fit: [
        "superhero", "superheroine", "hero", "heroine", "character", "comic", "comics", "marvel", "dc", "vigilante",
        "mutant", "superheroes", "superpower", "antihero"
      ],
      answers: [
        "Spider-Man|Spiderman", "Batman", "Superman", "Iron Man", "Wonder Woman", "Captain America", "Thor",
        "Hulk|The Hulk", "Black Panther", "Wolverine", "The Flash|Flash", "Aquaman", "Black Widow", "Captain Marvel",
        "Deadpool", "Doctor Strange", "Green Lantern", "Ant-Man|Antman", "Hawkeye", "Daredevil",
        "Scarlet Witch|Wanda", "Vision", "Robin", "Supergirl", "Cyborg", "Shazam", "Green Arrow", "Storm", "Cyclops",
        "Jean Grey"
      ],
      traps: {
        "Joker|Thanos|Loki|Lex Luthor|Magneto|Venom": "That's a villain. The Master relates, but no."
      }
    },
    { id: "friends", emoji: "☕", prompt: "Name a character from Friends",
      answers: [
        "Rachel|Rachel Green", "Ross|Ross Geller", "Joey|Joey Tribbiani", "Chandler|Chandler Bing",
        "Monica|Monica Geller", "Phoebe|Phoebe Buffay", "Gunther", "Janice", "Mike|Mike Hannigan", "Ursula", "Carol",
        "Susan", "Emily", "Richard", "Ben", "Emma", "Jack Geller", "Judy Geller", "Frank Jr|Frank Buffay", "Tag",
        "Paolo", "Mr Heckles|Heckles", "Ugly Naked Guy", "Estelle", "Julie", "Kathy", "Charlie", "Barry", "Mindy",
        "Marcel"
      ]
    },
    { id: "scientists", emoji: "🔬", prompt: "Name a famous scientist",
      fit: [
        "scientist", "physicist", "chemist", "biologist", "mathematician", "astronomer", "engineer", "inventor",
        "naturalist", "geologist", "geneticist", "physician", "psychologist", "botanist", "zoologist", "researcher",
        "polymath", "philosopher", "crystallographer", "astrophysicist", "cosmologist", "microbiologist",
        "biochemist", "neuroscientist", "computer scientist", "primatologist", "palaeontologist", "paleontologist",
        "ethologist", "anthropologist", "statistician", "nurse", "doctor", "surgeon", "pharmacologist",
        "bacteriologist", "virologist", "ecologist", "oceanographer", "meteorologist", "economist", "nobel", "science"
      ],
      answers: [
        "Albert Einstein|Einstein", "Isaac Newton|Newton", "Charles Darwin|Darwin", "Marie Curie|Curie",
        "Stephen Hawking|Hawking", "Galileo|Galileo Galilei", "Nikola Tesla|Tesla", "Thomas Edison|Edison",
        "Michael Faraday|Faraday", "Louis Pasteur|Pasteur", "Niels Bohr|Bohr", "Richard Feynman|Feynman",
        "Nicolaus Copernicus|Copernicus", "Johannes Kepler|Kepler", "Gregor Mendel|Mendel", "Rosalind Franklin",
        "Alan Turing|Turing", "Archimedes", "Ada Lovelace|Lovelace", "Edwin Hubble|Hubble", "Carl Sagan|Sagan",
        "Robert Oppenheimer|Oppenheimer", "Max Planck|Planck", "Werner Heisenberg|Heisenberg",
        "Erwin Schrodinger|Schrodinger", "Paul Dirac|Dirac", "James Clerk Maxwell|Maxwell",
        "Ernest Rutherford|Rutherford", "John Dalton|Dalton", "Antoine Lavoisier|Lavoisier"
      ],
      traps: {
        "Bill Nye|Bill Gates|Steve Jobs|Elon Musk": "Famous, yes. Scientist, the Master has notes.",
        "Frankenstein|Doc Brown|Rick Sanchez": "Fictional. Mad, but fictional."
      }
    },
    { id: "composers", emoji: "🎼", prompt: "Name a classical composer",
      fit: [
        "composer", "musician", "pianist", "organist", "conductor", "songwriter", "violinist", "music",
        "harpsichordist", "cellist", "lutenist", "guitarist"
      ],
      answers: [
        "Mozart|Wolfgang Amadeus Mozart", "Beethoven|Ludwig van Beethoven", "Bach|Johann Sebastian Bach|JS Bach",
        "Tchaikovsky|Pyotr Ilyich Tchaikovsky|Peter Tchaikovsky", "Chopin|Frederic Chopin",
        "Vivaldi|Antonio Vivaldi", "Handel|George Frideric Handel|George Frederick Handel", "Haydn|Joseph Haydn",
        "Schubert|Franz Schubert", "Brahms|Johannes Brahms", "Wagner|Richard Wagner", "Verdi|Giuseppe Verdi",
        "Puccini|Giacomo Puccini", "Debussy|Claude Debussy", "Ravel|Maurice Ravel",
        "Strauss|Johann Strauss|Richard Strauss", "Liszt|Franz Liszt", "Mendelssohn|Felix Mendelssohn",
        "Mahler|Gustav Mahler", "Elgar|Edward Elgar", "Holst|Gustav Holst",
        "Vaughan Williams|Ralph Vaughan Williams", "Purcell|Henry Purcell", "Britten|Benjamin Britten",
        "Rachmaninoff|Rachmaninov|Sergei Rachmaninoff|Sergei Rachmaninov", "Stravinsky|Igor Stravinsky",
        "Prokofiev|Sergei Prokofiev", "Shostakovich|Dmitri Shostakovich", "Dvorak|Antonin Dvorak",
        "Grieg|Edvard Grieg"
      ],
      traps: {
        "Andrea Bocelli|Katherine Jenkins|Pavarotti": "Brilliant singer. Didn't write it, though."
      }
    },
    { id: "chocolate", emoji: "🍫", prompt: "Name a chocolate bar",
      fit: [
        "chocolate", "confectionery", "candy", "sweet", "bar", "brand", "snack", "wafer", "biscuit", "caramel",
        "nougat", "toffee", "praline", "cocoa"
      ],
      answers: [
        "Dairy Milk|Cadbury Dairy Milk", "Mars|Mars bar", "Snickers|Marathon", "Twix", "KitKat|Kit Kat", "Galaxy",
        "Bounty", "Milky Way", "Crunchie", "Flake", "Twirl", "Wispa", "Double Decker", "Boost", "Lion|Lion bar",
        "Toblerone", "Yorkie", "Aero", "Picnic", "Fudge", "Freddo", "Caramel|Cadbury Caramel", "Starbar", "Topic",
        "Turkish Delight|Frys Turkish Delight", "Frys Chocolate Cream", "Time Out", "Drifter", "Kinder Bueno|Bueno",
        "Hersheys|Hershey bar"
      ],
      traps: {
        "Ferrero Rocher|Maltesers|Smarties|M&Ms|Celebrations|Quality Street|Roses": "Chocolate, yes. A bar? The Master has measured it. No."
      }
    },
    { id: "crisps", emoji: "🥔", prompt: "Name a crisp flavour",
      answers: [
        "Salt and Vinegar", "Cheese and Onion", "Ready Salted|Plain|Salted|Lightly Salted", "Prawn Cocktail",
        "Smoky Bacon|Bacon", "Roast Chicken|Chicken", "Beef|Roast Beef|Beef and Onion",
        "Sour Cream and Onion|Sour Cream and Chive", "Barbecue|BBQ", "Sweet Chilli|Thai Sweet Chilli",
        "Pickled Onion", "Salt and Pepper|Sea Salt and Black Pepper|Salt and Black Pepper", "Worcester Sauce",
        "Paprika", "Tomato Ketchup|Ketchup", "Marmite", "Flame Grilled Steak|Steak", "Lamb and Mint",
        "Chicken Tikka|Tikka", "Pizza", "Jalapeno|Jalapeno and Cheese", "Chilli|Hot and Spicy|Spicy",
        "Mature Cheddar|Cheddar|Cheese", "Honey Mustard", "Truffle", "Sea Salt and Cider Vinegar|Cider Vinegar",
        "Turkey and Stuffing", "Pigs in Blankets", "Sausage and Tomato", "Prawn"
      ],
      traps: {
        "Pringles|Walkers|Doritos|Monster Munch|Quavers|Wotsits|Skips": "That's a brand, not a flavour. The Master wants the TASTE."
      }
    },
    { id: "cereal", emoji: "🥣", prompt: "Name a breakfast cereal",
      fit: [
        "cereal", "breakfast", "brand", "oat", "oats", "cornflake", "cornflakes", "granola", "muesli", "porridge",
        "wheat", "rice", "bran", "flakes"
      ],
      answers: [
        "Cornflakes|Corn Flakes", "Weetabix", "Coco Pops|Cocoa Pops", "Rice Krispies|Rice Bubbles",
        "Frosties|Frosted Flakes", "Cheerios", "Shreddies", "Crunchy Nut|Crunchy Nut Cornflakes", "Special K",
        "Porridge|Oats|Oatmeal|Ready Brek", "Shredded Wheat", "Bran Flakes", "Golden Grahams", "Lucky Charms",
        "Froot Loops|Fruit Loops", "Cinnamon Toast Crunch", "Cookie Crisp", "Honey Monster Puffs|Sugar Puffs|Puffs",
        "Muesli", "Granola", "Alpen", "Fruit n Fibre|Fruit and Fibre", "All-Bran|All Bran", "Coco Shreddies",
        "Capn Crunch|Captain Crunch", "Honey Nut Cheerios", "Lion|Lion Cereal",
        "Curiously Cinnamon|Cinnamon Grahams", "Krave", "Clusters"
      ],
      traps: {
        "Toast|Bacon|Eggs": "That's breakfast. Not cereal. Read the bowl."
      }
    },
    { id: "pokemon", emoji: "👾", prompt: "Name a Pokémon from the original 151", closed: true,
      answers: [
        "Pikachu", "Charizard", "Bulbasaur", "Squirtle", "Charmander", "Eevee", "Mewtwo", "Mew", "Snorlax",
        "Jigglypuff", "Psyduck", "Gengar", "Meowth", "Magikarp", "Gyarados", "Dragonite", "Blastoise", "Venusaur",
        "Lapras", "Ditto", "Onix", "Machamp", "Alakazam", "Vaporeon", "Jolteon", "Flareon", "Raichu", "Articuno",
        "Zapdos", "Moltres", "Geodude", "Zubat", "Slowpoke", "Cubone", "Abra", "Growlithe", "Arcanine", "Vulpix",
        "Ninetales", "Clefairy", "Ivysaur", "Charmeleon", "Wartortle", "Caterpie", "Metapod", "Butterfree", "Weedle",
        "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate", "Spearow", "Fearow", "Ekans",
        "Arbok", "Sandshrew", "Sandslash", "Nidoran", "Nidorina", "Nidoqueen", "Nidorino", "Nidoking", "Clefable",
        "Wigglytuff", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth",
        "Diglett", "Dugtrio", "Persian", "Golduck", "Mankey", "Primeape", "Poliwag", "Poliwhirl", "Poliwrath",
        "Kadabra", "Machop", "Machoke", "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", "Tentacruel",
        "Graveler", "Golem", "Ponyta", "Rapidash", "Slowbro", "Magnemite", "Magneton", "Farfetchd", "Doduo",
        "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", "Cloyster", "Gastly", "Haunter", "Drowzee",
        "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", "Exeggutor", "Marowak", "Hitmonlee",
        "Hitmonchan", "Lickitung", "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan",
        "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Starmie", "Mr Mime", "Scyther", "Jynx", "Electabuzz",
        "Magmar", "Pinsir", "Tauros", "Porygon", "Omanyte", "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Dratini",
        "Dragonair"
      ],
      traps: {
        "Lucario|Greninja|Togepi|Pichu|Lugia|Umbreon|Espeon|Sylveon|Rayquaza|Garchomp|Blaziken|Gardevoir": "Not one of the original 151. The Master is a Gen 1 purist.",
        "Ash|Misty|Brock|Team Rocket": "That's a trainer, not a Pokémon."
      }
    },
    { id: "footballers", emoji: "👟", prompt: "Name a famous footballer (past or present)",
      fit: [
        "footballer", "football", "soccer", "player", "striker", "midfielder", "defender", "goalkeeper", "forward",
        "winger", "manager", "coach", "captain"
      ],
      answers: [
        "Lionel Messi|Messi", "Cristiano Ronaldo|CR7", "Pele|Pelé",
        "Ronaldo Nazario|Ronaldo Nazário|R9|Ronaldo Luis Nazario de Lima", "Diego Maradona|Maradona",
        "David Beckham|Beckham", "Wayne Rooney|Rooney", "Steven Gerrard|Gerrard", "Mohamed Salah|Salah|Mo Salah",
        "Harry Kane|Kane", "Jude Bellingham|Bellingham", "Erling Haaland|Haaland", "Kylian Mbappe|Mbappe", "Neymar",
        "Zinedine Zidane|Zidane", "Thierry Henry|Henry", "Ronaldinho", "Kaka", "Johan Cruyff|Cruyff",
        "Franz Beckenbauer|Beckenbauer", "George Best|Best", "Bobby Charlton", "Bobby Moore", "Gary Lineker|Lineker",
        "Alan Shearer|Shearer", "Michael Owen", "Frank Lampard|Lampard", "John Terry", "Rio Ferdinand",
        "Paul Scholes|Scholes", "Ryan Giggs|Giggs"
      ]
    },
    { id: "sea-creatures", emoji: "🐙", prompt: "Name a sea creature",
      fit: [
        "fish", "species", "genus", "marine", "sea", "ocean", "oceans", "whale", "shark", "crustacean", "mollusc",
        "mollusk", "cephalopod", "jellyfish", "coral", "animal", "mammal", "eel", "ray", "seal", "turtle", "crab",
        "lobster", "octopus", "squid", "starfish", "echinoderm", "invertebrate", "cetacean", "dolphin", "plankton",
        "seabird", "saltwater", "reef", "sponge", "anemone", "cnidarian", "shellfish", "bivalve", "pinniped",
        "sirenian"
      ],
      answers: [
        "Shark", "Whale", "Dolphin", "Octopus", "Jellyfish", "Starfish|Sea star", "Crab", "Lobster", "Seal",
        "Turtle|Sea turtle", "Squid", "Clownfish", "Seahorse", "Stingray|Ray", "Eel", "Shrimp|Prawn", "Oyster",
        "Mussel", "Clam", "Coral", "Sea urchin", "Walrus", "Sea lion", "Orca|Killer whale", "Narwhal", "Manatee",
        "Dugong", "Pufferfish|Blowfish", "Swordfish", "Tuna"
      ],
      traps: {
        "Mermaid|Kraken|Nemo|Spongebob": "Fictional. The Master has checked the whole ocean.",
        "Goldfish|Piranha": "Freshwater. Wrong water, mate."
      }
    },
    { id: "farm-animals", emoji: "🐄", prompt: "Name a farm animal",
      fit: [
        "animal", "livestock", "breed", "domesticated", "domestic", "poultry", "cattle", "sheep", "pig", "goat",
        "horse", "chicken", "duck", "goose", "turkey", "mammal", "bird", "camelid", "bovine", "equine", "ovine",
        "porcine", "farm", "fowl", "donkey", "llama", "alpaca", "ox", "oxen", "buffalo", "yak", "rabbit"
      ],
      answers: [
        "Cow|Cattle", "Pig", "Sheep", "Chicken|Hen", "Horse", "Goat", "Duck", "Donkey", "Turkey", "Goose", "Llama",
        "Alpaca", "Rabbit", "Bull", "Lamb", "Rooster|Cockerel", "Pony", "Calf", "Ox|Oxen", "Mule", "Piglet",
        "Sheepdog|Dog", "Cat|Barn cat", "Buffalo|Water buffalo", "Yak", "Guinea fowl", "Quail", "Bee|Honeybee",
        "Emu", "Ostrich"
      ],
      traps: {
        "Tractor": "That's a vehicle. Lovely though. Very rural."
      }
    },
    { id: "supermarkets", emoji: "🛒", prompt: "Name a UK supermarket",
      fit: [
        "supermarket", "retailer", "retail", "grocery", "groceries", "grocer", "chain", "store", "shop", "company",
        "cooperative", "co-operative", "hypermarket", "discount"
      ],
      answers: [
        "Tesco", "Sainsburys", "Asda", "Aldi", "Lidl", "Morrisons", "Waitrose",
        "M&S|Marks and Spencer|Marks & Spencer|Marks and Sparks", "Co-op|Coop|The Co-op", "Iceland", "Ocado",
        "Booths", "Spar", "Farmfoods", "Heron Foods|Heron", "Budgens", "Costco", "Londis", "Nisa", "Whole Foods",
        "Makro", "B&M|B and M", "Home Bargains", "Jack's|Jacks", "Kwik Save", "Safeway", "Somerfield", "Netto",
        "Fine Fare", "Morrisons Daily"
      ],
      traps: {
        "Walmart|Kroger|Trader Joes|Target": "American. The Master shops on this side of the pond."
      }
    },
    { id: "social-apps", emoji: "📱", prompt: "Name a social media app (past or present)",
      fit: [
        "app", "application", "social", "network", "networking", "platform", "service", "website", "software",
        "messaging", "media", "microblogging", "video-sharing", "photo-sharing"
      ],
      answers: [
        "Instagram|Insta", "TikTok", "Facebook", "Snapchat", "X|Twitter", "YouTube", "WhatsApp", "LinkedIn",
        "Reddit", "Pinterest", "Threads", "BeReal", "Tumblr", "Discord", "Telegram", "Twitch", "Bluesky", "Mastodon",
        "WeChat", "Weibo", "Myspace", "Bebo", "Vine", "Clubhouse", "Messenger|Facebook Messenger", "Signal", "Quora",
        "Flickr", "VK", "Line"
      ],
      traps: {
        "Google|Netflix|Spotify|Amazon": "Very popular. Not social media. The Master is offline in protest."
      }
    },
    { id: "clothing", emoji: "👕", prompt: "Name an item of clothing",
      fit: [
        "clothing", "garment", "clothes", "wear", "worn", "dress", "coat", "jacket", "shirt", "trousers", "skirt",
        "hat", "headgear", "headwear", "footwear", "underwear", "apparel", "fashion", "accessory", "accessories",
        "sleeve", "fabric", "knitwear", "outerwear", "sportswear", "swimwear", "nightwear", "costume", "uniform",
        "glove", "scarf", "sock", "shoe", "boot", "trouser", "jumper", "sweater", "vest"
      ],
      answers: [
        "T-shirt|Tee|T shirt", "Jeans", "Shirt", "Jumper|Sweater|Pullover", "Hoodie", "Dress", "Skirt", "Trousers",
        "Jacket", "Coat", "Socks", "Shorts", "Hat", "Scarf", "Gloves", "Pants|Underpants|Boxers|Knickers|Briefs",
        "Bra", "Vest", "Tie", "Suit", "Blazer", "Cardigan", "Leggings", "Tracksuit", "Pyjamas|Pajamas|PJs",
        "Dressing gown|Robe|Bathrobe", "Swimsuit|Swimming costume|Cossie", "Bikini", "Blouse", "Polo shirt"
      ],
      traps: {
        "Shoes|Trainers|Boots|Sandals": "Footwear. The Master files that separately.",
        "Watch|Necklace|Ring|Earrings": "That's an accessory. You can't wear a ring as a coat."
      }
    },
    { id: "shoes", emoji: "👠", prompt: "Name a type of shoe",
      fit: [
        "shoe", "footwear", "boot", "sandal", "slipper", "trainer", "sneaker", "heel", "clog", "moccasin", "loafer",
        "pump", "brogue", "flip-flop"
      ],
      answers: [
        "Trainers|Sneakers|Runners", "Boots", "High heels|Heels", "Sandals", "Flip flops|Thongs", "Slippers",
        "Loafers", "Brogues", "Wellies|Wellington boots|Wellingtons|Rain boots", "Crocs", "Uggs|Ugg boots",
        "Doc Martens|DMs|Docs", "Stilettos", "Wedges", "Platforms", "Espadrilles", "Moccasins", "Clogs", "Mules",
        "Chelsea boots", "Ankle boots", "Ballet flats|Flats|Pumps", "Plimsolls", "Football boots|Boots and studs",
        "Hiking boots|Walking boots", "Ski boots", "Tap shoes", "Ballet shoes", "Court shoes", "Kitten heels"
      ],
      traps: {
        "Socks": "That's what goes INSIDE the shoe. The Master is not impressed."
      }
    },
    { id: "cat-breeds", emoji: "🐱", prompt: "Name a breed of cat",
      fit: [
        "cat", "breed", "feline"
      ],
      answers: [
        "Persian", "Siamese", "Maine Coon", "Bengal", "Sphynx|Sphinx", "Ragdoll", "British Shorthair",
        "Scottish Fold", "Russian Blue", "Abyssinian", "Burmese", "Birman", "Norwegian Forest", "Devon Rex",
        "Cornish Rex", "Exotic Shorthair", "Himalayan", "Oriental", "Savannah", "Tonkinese", "Manx", "Siberian",
        "Turkish Van", "Turkish Angora|Angora", "American Shorthair", "Egyptian Mau", "Somali", "Balinese",
        "Chartreux", "Ocicat"
      ],
      traps: {
        "Tabby|Ginger|Tortoiseshell|Calico|Tuxedo": "That's a colour pattern, not a breed. The Master has a cat. It's judging you too.",
        "Moggy|Moggie|Alley cat": "A beloved mix. Not a breed."
      }
    },
    { id: "weather", emoji: "⛈️", prompt: "Name a type of weather",
      fit: [
        "weather", "meteorological", "meteorology", "precipitation", "wind", "storm", "rain", "snow", "cloud", "fog",
        "phenomenon", "phenomena", "atmospheric", "atmosphere", "climate", "ice", "hail", "lightning", "thunder",
        "thunderstorm", "sleet", "frost", "mist", "drizzle", "heat", "heatwave", "sunshine", "temperature",
        "cyclone", "tornado", "hurricane", "typhoon", "monsoon", "blizzard", "drought", "rainbow", "dew", "smog",
        "haze", "gale", "breeze", "squall"
      ],
      answers: [
        "Rain", "Snow", "Sun|Sunshine|Sunny", "Wind|Windy", "Fog", "Hail", "Thunder", "Lightning", "Storm",
        "Cloud|Cloudy", "Drizzle", "Sleet", "Frost", "Mist", "Hurricane", "Tornado", "Blizzard", "Heatwave",
        "Drought", "Monsoon", "Typhoon", "Cyclone", "Smog", "Haze", "Gale", "Breeze", "Thunderstorm", "Flood", "Ice",
        "Black ice"
      ],
      traps: {
        "Earthquake|Volcano|Tsunami": "That's geology being dramatic, not weather.",
        "Scouse weather|Grim": "Accurate. Not a type."
      }
    },
    { id: "car-parts", emoji: "🔧", prompt: "Name a part of a car",
      fit: [
        "car", "vehicle", "automobile", "automotive", "engine", "component", "part", "device", "system", "wheel",
        "brake", "tyre", "tire", "motor", "mechanism", "assembly", "seat", "window", "light", "mirror", "pedal",
        "gear", "transmission", "battery", "steering"
      ],
      answers: [
        "Wheel", "Engine", "Steering wheel", "Tyre|Tire", "Brakes|Brake", "Windscreen|Windshield", "Seat", "Door",
        "Headlights|Headlight", "Bonnet|Hood", "Boot|Trunk", "Bumper", "Battery", "Exhaust",
        "Mirror|Wing mirror|Rear view mirror|Side mirror", "Gearbox|Transmission", "Clutch",
        "Windscreen wipers|Wipers", "Radiator", "Seatbelt|Seat belt", "Horn", "Dashboard|Dash",
        "Accelerator|Gas pedal|Pedal", "Handbrake|Parking brake", "Spark plug", "Alternator", "Piston", "Axle",
        "Suspension", "Airbag"
      ]
    },
    { id: "kitchen", emoji: "🥄", prompt: "Name a kitchen utensil or bit of cookware",
      fit: [
        "kitchen", "cookware", "utensil", "cooking", "cook", "tool", "pan", "pot", "knife", "knives", "appliance",
        "device", "implement", "container", "dish", "bowl", "spoon", "food", "kitchenware", "bakeware", "cutlery",
        "vessel", "grater", "whisk", "sieve", "colander", "oven", "kettle", "baking", "tableware"
      ],
      answers: [
        "Spoon", "Fork", "Knife", "Spatula", "Whisk", "Ladle", "Frying pan|Pan|Skillet", "Saucepan", "Tongs",
        "Peeler|Potato peeler", "Grater|Cheese grater", "Colander", "Sieve", "Rolling pin",
        "Chopping board|Cutting board", "Tin opener|Can opener", "Bottle opener", "Corkscrew",
        "Masher|Potato masher", "Kitchen scissors|Scissors", "Measuring jug|Jug|Measuring cup", "Garlic press",
        "Pestle and mortar|Mortar and pestle", "Zester", "Mandoline", "Slotted spoon", "Wooden spoon",
        "Pizza cutter", "Baster", "Funnel"
      ]
    },
    { id: "rhymes-day", emoji: "🌞", prompt: "Name a word that rhymes with DAY", exact: true,
      rule: { re: "(ay|ey|eigh|ae|et|ok|é|ée)s?$", text: "That doesn't rhyme with DAY. Say them both out loud." },
      answers: [
        "Say", "Play", "May", "Way", "Hey", "Stay", "Pay", "Bay", "Hay", "Ray", "Grey|Gray", "Okay|OK", "Away",
        "Today", "Pray|Prey", "Tray", "Clay", "Spray", "Sway", "Weigh", "Lay", "Slay", "Fray", "Stray", "Bray",
        "Neigh", "Sleigh", "They", "Obey", "Display"
      ],
      traps: {
        "Day": "Rhyming it with itself. The Master has seen goldfish with more ambition."
      }
    },
    { id: "central-america", emoji: "🌴", prompt: "Name a country in North America, Central America or the Caribbean", closed: true,
      answers: [
        "USA|United States|America|United States of America|US", "Canada", "Mexico", "Jamaica", "Cuba", "Costa Rica",
        "Panama", "Bahamas|The Bahamas", "Barbados", "Dominican Republic", "Haiti", "Guatemala", "Honduras",
        "El Salvador", "Nicaragua", "Belize", "Trinidad and Tobago|Trinidad", "Grenada", "Saint Lucia|St Lucia",
        "Antigua and Barbuda|Antigua", "Dominica", "Saint Kitts and Nevis|St Kitts and Nevis|St Kitts",
        "Saint Vincent and the Grenadines|St Vincent"
      ],
      traps: {
        "Puerto Rico|Bermuda|Greenland|Cayman Islands|Aruba": "A territory, not an independent country. The Master checked the passport.",
        "Brazil|Colombia|Venezuela": "South America. Close, but the Master has a map."
      }
    },
    { id: "fictional-wizards", emoji: "🪄", prompt: "Name a fictional wizard, witch or sorcerer",
      fit: [
        "wizard", "witch", "sorcerer", "sorceress", "magician", "mage", "warlock", "enchanter", "enchantress",
        "character", "fictional", "magic", "magical", "necromancer", "druid", "conjurer"
      ],
      answers: [
        "Gandalf", "Harry Potter|Harry", "Dumbledore|Albus Dumbledore", "Merlin", "Hermione|Hermione Granger",
        "Voldemort", "Ron Weasley|Ron", "Saruman", "Doctor Strange", "Snape|Severus Snape", "Rincewind",
        "Mickey Mouse|Sorcerers Apprentice", "Jafar", "Glinda", "Wicked Witch of the West|Elphaba", "Sabrina",
        "Willow|Willow Rosenberg", "Rasputin", "Morgana|Morgan le Fay", "Radagast", "Howl", "Prospero", "Gargamel",
        "Ursula", "Maleficent", "Hagrid", "McGonagall|Minerva McGonagall", "Draco|Draco Malfoy",
        "Neville|Neville Longbottom", "Luna|Luna Lovegood"
      ],
      traps: {
        "Me|You|The Master|Passthemaster": "Flattery will get you nowhere. Well. Slightly somewhere. But no."
      }
    },
    { id: "christmas-songs", emoji: "🎄", prompt: "Name a Christmas song", day: "2026-12-26",
      fit: [
        "song", "single", "carol", "hymn", "christmas", "music", "album", "track", "ballad", "recording", "lullaby"
      ],
      answers: [
        "All I Want for Christmas Is You", "Last Christmas", "Jingle Bells", "Fairytale of New York", "Silent Night",
        "Rudolph the Red-Nosed Reindeer|Rudolph", "Do They Know It's Christmas", "Merry Christmas Everyone",
        "White Christmas", "Merry Xmas Everybody|Merry Christmas Everybody", "Driving Home for Christmas",
        "Jingle Bell Rock", "Santa Claus Is Coming to Town", "Let It Snow", "Feliz Navidad", "Step into Christmas",
        "Wonderful Christmastime", "Rockin' Around the Christmas Tree", "Frosty the Snowman",
        "I Wish It Could Be Christmas Everyday", "Mistletoe and Wine", "Stay Another Day", "Walking in the Air",
        "Away in a Manger", "O Come All Ye Faithful", "Hark the Herald Angels Sing", "Deck the Halls",
        "We Wish You a Merry Christmas", "Little Drummer Boy", "Santa Baby", "Underneath the Tree",
        "Sausage Rolls for Everyone"
      ]
    },
    { id: "city-ends-a", emoji: "🏙️", prompt: "Name a city that ends with the letter A", day: "2026-12-26",
      rule: { re: "a$", text: "It has to END with the letter A." },
      fit: [
        "city", "cities", "town", "capital", "municipality", "metropolis", "port", "settlement", "commune",
        "prefecture", "county", "urban", "metropolitan", "village", "borough", "district"
      ],
      answers: [
        "Barcelona", "Vienna", "Atlanta", "Sofia", "Valencia", "Jakarta", "Havana", "Lima", "Riga", "Geneva",
        "Philadelphia", "Osaka", "Manila", "Canberra", "Casablanca", "Ankara", "Accra", "Doha", "Malaga", "Granada",
        "Bratislava", "Ljubljana", "Valletta", "Kolkata", "Tampa", "Omaha", "Pasadena", "Verona", "Bologna", "Genoa",
        "Marbella", "Kampala", "Addis Ababa"
      ],
      traps: {
        "Madrid|Paris|London|Rome": "Look at the last letter. Slowly. With your eyes."
      }
    },
    { id: "z-countries", emoji: "💤", prompt: "Name a country with the letter Z in its name", day: "2026-12-26", closed: true,
      answers: [
        "Brazil", "New Zealand", "Switzerland", "Zimbabwe", "Zambia", "Venezuela", "Belize", "Kazakhstan",
        "Mozambique", "Tanzania", "Czech Republic|Czechia", "Azerbaijan", "Uzbekistan", "Kyrgyzstan",
        "Bosnia and Herzegovina|Bosnia"
      ],
      traps: {
        "Swaziland": "It's called Eswatini now. No Z. The Master reads the news.",
        "Zaire": "Hasn't existed since 1997. The Master is old, but not that old."
      }
    },
    { id: "four-letter-countries", emoji: "4️⃣", prompt: "Name a country with a four-letter name", day: "2026-12-26", closed: true,
      answers: [
        "Peru", "Cuba", "Iran", "Iraq", "Chad", "Fiji", "Mali", "Oman", "Laos", "Togo", "Eire|Éire", "Niue"
      ],
      traps: {
        "Guam|Bali|Java": "Not an independent country. Nice try, globetrotter.",
        "Wales|Spain|Italy|China": "Count the letters. The Master can wait. (He can't.)"
      }
    },
    { id: "has-zip", emoji: "🤐", prompt: "Name something that has a zip", day: "2026-12-26",
      answers: [
        "Jacket", "Hoodie", "Jeans", "Suitcase", "Backpack|Rucksack", "Purse", "Wallet", "Pencil case", "Tent",
        "Sleeping bag", "Boots", "Handbag", "Coat", "Trousers", "Skirt", "Dress", "Cushion cover", "Duvet cover",
        "Laptop bag", "Makeup bag", "Lunch bag", "Gilet", "Fleece", "Wetsuit", "Onesie", "Bum bag|Fanny pack",
        "Freezer bag|Ziplock bag", "Garment bag", "Cardigan", "Tracksuit"
      ]
    },
    { id: "has-handle", emoji: "🫖", prompt: "Name something that has a handle", day: "2026-12-26",
      answers: [
        "Door", "Mug", "Cup", "Suitcase", "Bag", "Kettle", "Frying pan|Pan", "Knife", "Hammer", "Umbrella", "Broom",
        "Toothbrush", "Drawer", "Bucket", "Jug", "Teapot", "Fridge", "Screwdriver", "Hairbrush",
        "Tennis racket|Racket", "Shopping trolley", "Basket", "Saucepan", "Iron", "Watering can", "Spade|Shovel",
        "Axe", "Toilet", "Car door", "Pram|Buggy"
      ]
    },
    { id: "uniform-jobs", emoji: "👮", prompt: "Name a job where you wear a uniform", day: "2026-12-26",
      fit: [
        "occupation", "job", "profession", "professional", "worker", "person", "people", "employee", "trade",
        "tradesperson", "tradesman", "career", "practitioner", "specialist", "officer", "official", "role",
        "craftsman", "craftsperson", "artisan", "operator", "technician", "service", "staff", "crew", "member"
      ],
      answers: [
        "Police officer|Police|Policeman|Policewoman", "Nurse", "Firefighter|Fireman", "Soldier", "Pilot", "Chef",
        "Security guard", "Postman|Postal worker|Postwoman", "Flight attendant|Air hostess|Cabin crew|Steward",
        "Paramedic", "Waiter|Waitress", "Footballer", "Prison officer", "Bus driver", "Train driver",
        "Traffic warden", "Sailor", "Surgeon", "Dentist", "Mechanic", "Lifeguard", "Referee", "Judge", "Butler",
        "Zookeeper", "Cashier", "Astronaut", "Pharmacist", "Delivery driver", "Hotel porter|Bellboy"
      ]
    },
    { id: "ology", emoji: "🎓", prompt: "Name a word that ends in -OLOGY", day: "2026-12-26",
      rule: { re: "ology$", text: "It has to end in -OLOGY." },
      answers: [
        "Biology", "Psychology", "Sociology", "Geology", "Technology", "Theology", "Archaeology", "Astrology",
        "Zoology", "Ecology", "Anthropology", "Criminology", "Mythology", "Meteorology", "Cardiology", "Neurology",
        "Radiology", "Ideology", "Apology", "Methodology", "Terminology", "Pathology", "Dermatology", "Oncology",
        "Chronology", "Ornithology", "Etymology", "Entomology", "Physiology", "Egyptology", "Virology", "Toxicology"
      ]
    },
    { id: "student-fridge", emoji: "🧊", prompt: "Name something you'd find in a student's fridge", day: "2026-12-27",
      answers: [
        "Milk", "Beer|Lager", "Cheese", "Butter", "Eggs", "Leftover pizza|Pizza", "Ketchup", "Yoghurt|Yogurt", "Ham",
        "Mayonnaise|Mayo", "Vodka", "Energy drink|Red Bull|Monster", "Chicken", "Mould|Mold", "Orange juice", "Wine",
        "Cider", "Coke|Coca-Cola", "Sausages", "Bacon", "Leftovers|Takeaway|Leftover takeaway", "Hummus", "Pesto",
        "Jam", "Chocolate", "Lettuce", "Carrots", "Out of date milk", "Jagerbomb|Jager", "Margarine"
      ]
    },
    { id: "number-films", emoji: "🎬", prompt: "Name a film with a number in its title", day: "2026-12-27",
      rule: { re: "[0-9]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand|million|billion|first|second|third|fifth|dozen|zero|half|double|triple|single", text: "There's no number in that title. The Master counted." },
      fit: [
        "film", "movie", "picture", "motion picture", "comedy", "drama", "thriller", "animated", "documentary",
        "musical", "western", "horror"
      ],
      answers: [
        "101 Dalmatians", "Oceans Eleven|Ocean's 11", "2001 A Space Odyssey|2001", "1917", "300",
        "10 Things I Hate About You", "21 Jump Street", "The Sixth Sense", "Se7en|Seven", "50 First Dates",
        "28 Days Later", "127 Hours", "The 40-Year-Old Virgin|40 Year Old Virgin", "Apollo 13", "12 Angry Men",
        "12 Years a Slave", "Toy Story 2", "Fantastic Four", "The Hateful Eight", "Super 8", "District 9",
        "Three Billboards Outside Ebbing Missouri|Three Billboards", "8 Mile", "The Fifth Element",
        "Four Weddings and a Funeral", "500 Days of Summer", "2012", "9 to 5", "13 Going on 30",
        "The Magnificent Seven"
      ]
    },
    { id: "striped-animals", emoji: "🦓", prompt: "Name an animal with stripes", day: "2026-12-27",
      fit: [
        "animal", "species", "genus", "mammal", "fish", "bird", "insect", "reptile", "snake", "amphibian", "breed",
        "cat", "dog", "horse", "bee", "wasp", "lemur", "skunk", "badger", "raccoon", "chipmunk", "tiger", "zebra",
        "beetle", "moth", "butterfly", "caterpillar", "larva", "spider", "lizard", "frog", "eel", "shark",
        "antelope", "okapi", "bongo", "hyena", "numbat", "tapir", "squirrel", "invertebrate", "subspecies"
      ],
      answers: [
        "Zebra", "Tiger", "Bee|Bumblebee", "Skunk", "Raccoon", "Wasp", "Badger", "Clownfish", "Chipmunk", "Okapi",
        "Ring-tailed lemur|Lemur", "Tabby cat|Cat", "Zebrafish", "Striped hyena|Hyena", "Bongo", "Kudu", "Numbat",
        "Tapir", "Coral snake", "Angelfish", "Lionfish", "Tiger shark", "Garter snake", "Mackerel", "Striped bass",
        "Thylacine|Tasmanian tiger", "Hoopoe", "Tiger moth", "Zebra shark", "Bengal tiger"
      ]
    },
    { id: "yellow-things", emoji: "💛", prompt: "Name something that is yellow", day: "2026-12-27",
      answers: [
        "Banana", "Sun", "Lemon", "Taxi|New York taxi", "Butter", "Sunflower", "Cheese", "Sweetcorn|Corn",
        "Egg yolk|Yolk", "Rubber duck|Duck", "School bus", "Daffodil", "Pineapple", "Mustard", "Canary",
        "Minion|Minions", "Pikachu", "SpongeBob", "Homer Simpson|The Simpsons|Simpsons", "Highlighter",
        "Post-it note|Post-it", "Yellow card", "Custard", "Chick", "Tennis ball", "Smiley face|Emoji",
        "Hi-vis jacket|Hi-vis", "Big Bird", "Tweety", "Yellow Submarine"
      ]
    },
    { id: "scousers", emoji: "🎸", prompt: "Name a famous Scouser (born or raised on Merseyside)", day: "2026-12-27",
      fit: [
        "actor", "actress", "singer", "musician", "footballer", "comedian", "writer", "author", "presenter",
        "broadcaster", "politician", "entertainer", "personality", "player", "boxer", "athlete", "artist", "poet",
        "playwright", "novelist", "songwriter", "rapper", "dancer", "model", "director", "producer", "journalist",
        "businessman", "businesswoman", "entrepreneur", "chef", "scientist", "engineer", "inventor", "monarch",
        "king", "queen", "prince", "princess", "lawyer", "activist", "born", "person", "people", "cyclist", "diver",
        "golfer", "swimmer", "driver", "jockey", "magician", "designer", "drummer", "guitarist", "vocalist", "band",
        "manager", "coach", "economist", "philosopher", "astronaut", "explorer", "mathematician", "physicist",
        "chemist", "illustrator", "cartoonist"
      ],
      answers: [
        "Paul McCartney", "John Lennon", "Ringo Starr", "George Harrison", "Cilla Black", "Wayne Rooney",
        "Steven Gerrard", "Jamie Carragher", "Trent Alexander-Arnold|Trent", "Jodie Comer",
        "Paul O'Grady|Lily Savage", "John Bishop", "Stephen Graham", "Kim Cattrall", "Craig Charles",
        "Holly Johnson", "Ricky Tomlinson", "Melanie C|Mel C|Sporty Spice", "Coleen Rooney", "Gerry Marsden",
        "Cherie Blair", "Rex Harrison", "Willy Russell", "Alan Bleasdale", "Rita Tushingham", "Jason Isaacs",
        "Ian McCulloch", "Liz McClarnon", "Jamie Webster", "Frank Cottrell-Boyce", "Tony Bellew", "Dixie Dean"
      ],
      traps: {
        "Jurgen Klopp|Klopp|Mo Salah|Salah|Arne Slot": "An honorary Scouser, maybe. Born or raised on Merseyside? No. The Master checked."
      }
    },
    { id: "scared-of", emoji: "😱", prompt: "Name something people are scared of", day: "2026-12-27",
      answers: [
        "Spiders", "Snakes", "Heights", "Clowns", "The dark|Dark|Darkness", "Death|Dying", "Flying",
        "Public speaking", "Needles|Injections", "Sharks", "Ghosts", "Dentists|The dentist", "Failure", "Rejection",
        "Being alone|Loneliness", "Wasps|Bees", "Thunder|Thunderstorms", "Drowning|Deep water",
        "Small spaces|Enclosed spaces|Claustrophobia", "Rats|Mice", "Dogs", "Germs", "Commitment", "Exams",
        "Missing out|FOMO", "Getting old|Ageing|Aging", "Crowds", "Hospitals", "Debt|Being broke", "Birds|Pigeons"
      ]
    },
    { id: "beach-pack", emoji: "🏖️", prompt: "Name something you'd pack for a beach holiday", day: "2026-12-27",
      answers: [
        "Sunscreen|Suncream|Sun cream|Sun lotion", "Swimsuit|Swimming costume|Bikini|Swimming trunks|Swimmers",
        "Towel|Beach towel", "Sunglasses", "Flip flops", "Sun hat|Hat", "Book", "Passport", "Shorts",
        "Phone charger|Charger", "Bucket and spade", "Camera", "Toothbrush", "After sun",
        "Speaker|Bluetooth speaker", "Snorkel", "Beach ball", "Parasol|Umbrella", "Lilo|Inflatable|Pool float",
        "Sandals", "Kindle", "Headphones", "Cash|Money", "Insect repellent|Mosquito spray", "Water bottle", "Sarong",
        "Medication|Medicine", "Snacks", "Plug adapter|Adapter", "Kaftan"
      ]
    },
    { id: "hospital-tv", emoji: "🏥", prompt: "Name a TV show set in a hospital", day: "2026-12-27",
      fit: [
        "television", "tv", "series", "drama", "show", "sitcom", "soap", "programme", "program", "miniseries",
        "comedy"
      ],
      answers: [
        "Grey's Anatomy|Greys Anatomy", "Casualty", "Holby City", "ER", "Scrubs", "House|House MD",
        "The Good Doctor", "Chicago Med", "MASH|M*A*S*H", "New Amsterdam", "This Is Going to Hurt", "The Knick",
        "Call the Midwife", "Green Wing", "Private Practice", "The Resident", "24 Hours in A&E", "Code Black",
        "The Pitt", "Bodies", "Getting On", "St Elsewhere", "Chicago Hope", "Doogie Howser", "Transplant",
        "Monday Mornings", "Critical", "Diagnosis Murder", "Kingdom Hospital", "Night Shift"
      ]
    },
    { id: "wheels-not-car", emoji: "🛞", prompt: "Name something with wheels that isn't a car", day: "2026-12-28",
      answers: [
        "Bike|Bicycle", "Bus", "Lorry|Truck", "Skateboard", "Train", "Motorbike|Motorcycle", "Scooter", "Wheelchair",
        "Pram|Buggy|Pushchair|Stroller", "Shopping trolley|Trolley", "Suitcase", "Tractor", "Roller skates",
        "Wheelbarrow", "Tram", "Office chair", "Van", "Aeroplane|Plane", "Tricycle|Trike", "Unicycle", "Caravan",
        "Rollerblades", "Go-kart|Go kart", "Quad bike", "Segway", "Tank", "Lawnmower", "Hoverboard", "Forklift",
        "Hospital bed"
      ],
      traps: {
        "Car|Cars|Automobile|Motor car|Motorcar|Taxi|Cab|Limo|Limousine|SUV|Jeep": "That IS a car. Read the question again. Slowly."
      }
    },
    { id: "duos", emoji: "👯", prompt: "Name a famous duo", day: "2026-12-28",
      answers: [
        "Ant and Dec", "Batman and Robin", "Tom and Jerry", "Laurel and Hardy", "Simon and Garfunkel",
        "Holmes and Watson|Sherlock and Watson", "Romeo and Juliet", "Bonnie and Clyde", "Mario and Luigi",
        "Wallace and Gromit", "Morecambe and Wise", "Ben and Jerry", "French and Saunders", "Daft Punk",
        "The White Stripes", "Rick and Morty", "Mulder and Scully", "Bert and Ernie", "Timon and Pumbaa",
        "Woody and Buzz", "Thelma and Louise", "Starsky and Hutch", "Penn and Teller", "Key and Peele",
        "Hall and Oates", "Pet Shop Boys", "Eurythmics", "Chuckle Brothers|The Chuckle Brothers", "Phineas and Ferb",
        "Shaggy and Scooby"
      ]
    },
    { id: "red-white-flags", emoji: "🚩", prompt: "Name a country whose flag is only red and white", day: "2026-12-28", closed: true,
      answers: [
        "Japan", "Canada", "Switzerland", "Poland", "Denmark", "Austria", "Indonesia", "Monaco", "Peru", "Singapore",
        "Tunisia", "Turkey|Turkiye", "Bahrain", "Georgia", "Malta", "Latvia", "Tonga", "England", "Qatar"
      ],
      traps: {
        "USA|United States|UK|United Kingdom|France|Netherlands": "There's blue on that, mate. The Master sees in colour."
      }
    },
    { id: "pairs", emoji: "🧦", prompt: "Name something that comes in a pair", day: "2026-12-28",
      answers: [
        "Shoes", "Socks", "Gloves", "Earrings", "Eyes", "Ears", "Glasses", "Trousers|Jeans", "Chopsticks", "Dice",
        "Twins", "Headphones|Earbuds", "Lungs", "Kidneys", "Scissors", "Pliers", "Handcuffs", "Skis", "Mittens",
        "Curtains", "Wings", "Boots", "Tongs", "Binoculars", "Slippers", "Contact lenses", "Pants|Knickers",
        "Speakers", "Bookends", "Hands"
      ]
    },
    { id: "famous-toms", emoji: "🎭", prompt: "Name a famous person called Tom", day: "2026-12-28",
      fit: [
        "actor", "actress", "singer", "musician", "footballer", "comedian", "writer", "author", "presenter",
        "broadcaster", "politician", "entertainer", "personality", "player", "boxer", "athlete", "artist", "poet",
        "playwright", "novelist", "songwriter", "rapper", "dancer", "model", "director", "producer", "journalist",
        "businessman", "businesswoman", "entrepreneur", "chef", "scientist", "engineer", "inventor", "monarch",
        "king", "queen", "prince", "princess", "lawyer", "activist", "born", "person", "people", "cyclist", "diver",
        "golfer", "swimmer", "driver", "jockey", "magician", "designer", "drummer", "guitarist", "vocalist", "band",
        "manager", "coach", "economist", "philosopher", "astronaut", "explorer", "mathematician", "physicist",
        "chemist", "illustrator", "cartoonist"
      ],
      answers: [
        "Tom Hanks", "Tom Cruise", "Tom Holland", "Tom Hardy", "Tom Jones", "Tom Daley", "Tom Brady",
        "Tom Hiddleston", "Tom Felton", "Tom Kerridge", "Tom Grennan", "Tom Selleck", "Tom Ford", "Tom Petty",
        "Tom Odell", "Tom Fletcher", "Tom Walker", "Tom Allen", "Tom Ellis", "Tom Hollander", "Tom Baker",
        "Tom Stoppard", "Tom Morello", "Tom Wilkinson", "Tom Courtenay", "Tom Parker", "Tom Kenny", "Tom Watson",
        "Tom Pidcock", "Tom Hooper"
      ],
      traps: {
        "Tom Cat|Tom and Jerry|Tom Sawyer|Tom Thumb": "Fictional. The Master said PERSON. Read the scroll."
      }
    },
    { id: "furniture", emoji: "🛋️", prompt: "Name a piece of furniture", day: "2026-12-28",
      fit: [
        "furniture", "chair", "table", "seat", "seating", "bed", "cabinet", "desk", "sofa", "couch", "stool",
        "bench", "shelf", "shelves", "shelving", "wardrobe", "cupboard", "storage", "dresser", "chest", "ottoman",
        "furnishing", "headboard", "bookcase", "sideboard"
      ],
      answers: [
        "Chair", "Table", "Sofa|Couch|Settee", "Bed", "Wardrobe", "Desk", "Bookshelf|Bookcase",
        "Chest of drawers|Drawers", "Stool", "Bench", "Armchair", "Coffee table", "Dining table", "Cupboard",
        "Dresser", "Bedside table|Nightstand", "Futon", "Ottoman", "Footstool", "Sideboard", "Recliner", "Bunk bed",
        "Cabinet", "TV stand|TV unit", "Rocking chair", "Hammock", "Shelf", "Beanbag", "Cot|Crib", "Chaise longue"
      ]
    },
    { id: "pub-things", emoji: "🍺", prompt: "Name something you'd find in a pub", day: "2026-12-28",
      answers: [
        "Beer|Pints|Pint", "Bar", "Bartender|Barman|Barmaid", "Pool table|Pool", "Dartboard|Darts", "Crisps",
        "Fruit machine|Slot machine", "Jukebox", "Beer mat|Coaster", "TV|Telly", "Pub quiz|Quiz", "Bar stool|Stools",
        "Toilets|Toilet", "Landlord", "Fireplace|Fire", "Wine", "Pork scratchings", "Peanuts", "Dog", "Karaoke",
        "Pint glass|Glasses", "Tables", "Menu", "Cider", "Gin", "Whisky", "Sky Sports", "Beer garden", "Lager",
        "Sticky carpet|Carpet"
      ]
    },
    { id: "double-o", emoji: "👀", prompt: "Name a word with a double O in it", day: "2026-12-28", exact: true,
      rule: { re: "oo", text: "It needs a double O in it." },
      answers: [
        "Book", "Moon", "Food", "Door", "Good", "Look", "Cool", "School", "Room", "Pool", "Floor", "Foot", "Wood",
        "Blood", "Boot", "Tooth", "Spoon", "Soon", "Zoo", "Too", "Goose", "Balloon", "Cookie", "Noodle", "Shampoo",
        "Igloo", "Bamboo", "Kangaroo", "Football", "Cartoon", "Afternoon", "Bedroom"
      ]
    },
    { id: "wedding", emoji: "💒", prompt: "Name something you'd see at a wedding", day: "2026-12-29",
      answers: [
        "Bride", "Groom", "Wedding cake|Cake", "Rings|Ring|Wedding ring", "Wedding dress|Dress", "Flowers|Bouquet",
        "Confetti", "Champagne", "Vicar|Priest", "Best man", "Bridesmaid|Bridesmaids", "Speeches|Speech",
        "First dance", "Veil", "Photographer", "DJ", "Church", "Kiss", "Suit", "Disco", "Drunk uncle", "Vows",
        "Guests", "Buffet", "Tears|Crying", "Garter", "Page boy", "Flower girl", "Prosecco", "Seating plan"
      ]
    },
    { id: "collect", emoji: "🗃️", prompt: "Name something people collect", day: "2026-12-29",
      answers: [
        "Stamps", "Coins", "Records|Vinyl", "Pokemon cards|Trading cards", "Football stickers|Stickers",
        "Seashells|Shells", "Comics", "Books", "Art", "Antiques", "Cars", "Watches", "Funko Pops", "Lego",
        "Postcards", "Fridge magnets|Magnets", "Rocks|Stones", "Dolls", "Barbies|Barbie", "Teddy bears",
        "Trainers|Sneakers", "Autographs", "Wine", "Teapots", "Spoons", "Butterflies", "Pin badges|Pins|Badges",
        "Snow globes", "Keyrings", "Beanie Babies"
      ]
    },
    { id: "london-landmarks", emoji: "🎡", prompt: "Name a London landmark", day: "2026-12-29",
      fit: [
        "london", "westminster", "greenwich", "southwark", "camden", "kensington", "lambeth", "chelsea", "hackney",
        "islington", "thames", "richmond", "wembley", "mayfair", "soho", "whitehall"
      ],
      answers: [
        "Big Ben|Elizabeth Tower", "London Eye", "Tower Bridge", "Buckingham Palace", "Tower of London", "The Shard",
        "St Paul's Cathedral|St Pauls", "Westminster Abbey", "Trafalgar Square", "Houses of Parliament|Parliament",
        "Piccadilly Circus", "Nelson's Column", "Hyde Park", "Covent Garden", "The Gherkin",
        "Natural History Museum", "British Museum", "Kew Gardens", "The O2|O2 Arena|Millennium Dome",
        "Wembley Stadium|Wembley", "Hampton Court", "Tate Modern", "Shakespeare's Globe|The Globe", "Camden Market",
        "Abbey Road", "10 Downing Street|Downing Street", "Cutty Sark", "Royal Observatory|Greenwich Observatory",
        "Battersea Power Station", "Marble Arch", "Harrods"
      ],
      traps: {
        "Eiffel Tower|Statue of Liberty|Colosseum": "Wrong city. The Master doesn't do geography for free."
      }
    },
    { id: "high-street", emoji: "🏪", prompt: "Name a type of shop on a UK high street", day: "2026-12-29",
      answers: [
        "Bakery|Bakers", "Butchers|Butcher", "Chemist|Pharmacy", "Charity shop", "Newsagent|Newsagents",
        "Barbers|Barber", "Hairdressers|Hairdresser", "Bank", "Coffee shop|Cafe", "Bookshop", "Florist",
        "Bookies|Betting shop", "Off licence|Offy", "Vape shop", "Phone shop", "Shoe shop", "Supermarket",
        "Pound shop", "Jewellers|Jeweller", "Opticians|Optician", "Estate agent|Estate agents", "Takeaway",
        "Nail salon|Nail bar", "Post office", "Fishmonger", "Greengrocer", "Toy shop", "Sports shop", "Pawn shop",
        "Launderette", "Tattoo parlour|Tattoo shop"
      ],
      traps: {
        "Greggs|Boots|Tesco|Primark": "That's a brand. The Master wants the TYPE of shop."
      }
    },
    { id: "trainer-brands", emoji: "👟", prompt: "Name a brand of trainers", day: "2026-12-29",
      fit: [
        "brand", "company", "manufacturer", "footwear", "shoe", "sportswear", "clothing", "apparel", "sneaker",
        "trainer", "corporation", "retailer", "athletic", "multinational"
      ],
      answers: [
        "Nike", "Adidas", "Puma", "New Balance", "Reebok", "Converse", "Vans", "Asics", "Skechers", "Fila",
        "Under Armour", "Hoka", "On|On Running", "Salomon", "Saucony", "Brooks", "Mizuno", "Lacoste", "Veja",
        "Kappa", "Le Coq Sportif", "Onitsuka Tiger", "Diadora", "Hi-Tec", "Air Jordan|Jordan", "Yeezy", "Gola",
        "Dunlop", "Karrimor", "K-Swiss"
      ]
    },
    { id: "famous-ships", emoji: "🚢", prompt: "Name a famous ship", day: "2026-12-29",
      fit: [
        "ship", "vessel", "boat", "liner", "battleship", "warship", "frigate", "yacht", "schooner", "galleon",
        "steamship", "submarine", "cruise", "carrier", "ferry", "barque", "clipper", "ark", "sloop", "brig",
        "carrack", "caravel", "tanker", "icebreaker", "destroyer", "cruiser", "flagship", "steamer", "longship",
        "trireme", "shipwreck", "wreck", "lifeboat"
      ],
      answers: [
        "Titanic|RMS Titanic", "Mayflower", "Queen Mary", "HMS Victory|Victory", "Mary Rose", "Cutty Sark",
        "Black Pearl", "Santa Maria", "Bismarck", "Lusitania|RMS Lusitania", "Endurance", "HMS Beagle|Beagle",
        "HMS Bounty|Bounty", "Noah's Ark|The Ark", "Golden Hind", "QE2|Queen Elizabeth 2", "Endeavour",
        "Mary Celeste|Marie Celeste", "Flying Dutchman", "Costa Concordia", "Ever Given", "Exxon Valdez", "Yamato",
        "Graf Spee", "HMS Belfast", "Britannia|Royal Yacht Britannia", "Pequod", "Argo", "Icon of the Seas",
        "RRS Sir David Attenborough|Sir David Attenborough", "Boaty McBoatface"
      ],
      traps: {
        "Enterprise|Millennium Falcon": "That's a spaceship. Wrong ocean entirely."
      }
    },
    { id: "round-things", emoji: "⚪", prompt: "Name something that is round", day: "2026-12-29",
      answers: [
        "Ball", "Wheel", "Coin", "Plate", "Pizza", "Clock", "Moon", "Sun", "Orange", "Globe|Earth|Planet", "Ring",
        "Doughnut|Donut", "Biscuit|Cookie", "Button", "Bubble", "CD|Disc", "Hula hoop", "Frisbee", "Bagel",
        "Eye|Pupil", "Steering wheel", "Tyre", "Football", "Drum", "Lid", "Record|Vinyl", "Ferris wheel", "Pancake",
        "Dartboard", "Roundabout", "Marble"
      ]
    },
    { id: "famous-harrys", emoji: "👑", prompt: "Name a famous Harry (real or fictional)", day: "2026-12-29",
      fit: [
        "actor", "actress", "singer", "musician", "footballer", "comedian", "writer", "author", "presenter",
        "broadcaster", "politician", "entertainer", "personality", "player", "boxer", "athlete", "artist", "poet",
        "playwright", "novelist", "songwriter", "rapper", "dancer", "model", "director", "producer", "journalist",
        "businessman", "businesswoman", "entrepreneur", "chef", "scientist", "engineer", "inventor", "monarch",
        "king", "queen", "prince", "princess", "lawyer", "activist", "born", "person", "people", "cyclist", "diver",
        "golfer", "swimmer", "driver", "jockey", "magician", "designer", "drummer", "guitarist", "vocalist", "band",
        "manager", "coach", "economist", "philosopher", "astronaut", "explorer", "mathematician", "physicist",
        "chemist", "illustrator", "cartoonist", "character", "fictional", "wizard", "film", "series"
      ],
      answers: [
        "Harry Styles", "Harry Potter", "Harry Kane", "Prince Harry", "Harry Houdini|Houdini", "Harry Redknapp",
        "Harry Hill", "Harry Maguire", "Harry Enfield", "Harry Belafonte", "Harry Truman|Harry S Truman",
        "Harry Judd", "Harry Connick Jr", "Harry Kewell", "Harry Melling", "Harry Winks", "Harry Secombe",
        "Harry Dean Stanton", "Harry Nilsson", "Dirty Harry|Harry Callahan", "Harry Lime", "Harry Hole",
        "Harry Osborn", "Harry and the Hendersons", "Harry Wilson", "Harry Shearer", "Harry Chapin", "Harry Lloyd",
        "Harry Hamlin", "Harry Corbett"
      ]
    },
    { id: "olympic-sports", emoji: "🏅", prompt: "Name an Olympic sport (summer or winter)", day: "2026-12-30",
      fit: [
        "sport", "olympic", "olympics", "game", "discipline", "event", "athletic", "athletics", "racing",
        "martial art", "combat sport", "team"
      ],
      answers: [
        "Athletics", "Swimming", "Gymnastics", "Rowing", "Cycling", "Boxing", "Football", "Tennis", "Basketball",
        "Diving", "Sailing", "Hockey", "Judo", "Fencing", "Archery", "Taekwondo", "Wrestling", "Volleyball",
        "Beach volleyball", "Equestrian|Horse riding|Showjumping|Dressage", "Weightlifting", "Table tennis",
        "Badminton", "Canoeing|Kayaking", "Handball", "Water polo", "Triathlon", "Golf", "Rugby sevens|Rugby",
        "Skateboarding", "Surfing", "Climbing|Sport climbing", "Breaking|Breakdancing", "Curling", "Bobsleigh",
        "Figure skating|Ice skating", "Snowboarding", "Skiing"
      ],
      traps: {
        "Darts|Snooker": "Not at the Olympics. The Master is lobbying for darts."
      }
    },
    { id: "x-words", emoji: "❌", prompt: "Name a word that contains the letter X", day: "2026-12-30", exact: true,
      rule: { re: "x", text: "It needs the letter X in it." },
      answers: [
        "Box", "Fox", "Six", "Taxi", "Mix", "Fix", "Wax", "Next", "Text", "Tax", "Exit", "Extra", "Exam", "Example",
        "Xylophone", "X-ray", "Oxygen", "Relax", "Index", "Toxic", "Mexico", "Saxophone", "Boxing", "Excellent",
        "Expensive", "Explain", "Axe", "Ox", "Fax", "Luxury", "Complex", "Maximum", "Flexible", "Anxious"
      ]
    },
    { id: "toolbox", emoji: "🧰", prompt: "Name something you'd find in a toolbox", day: "2026-12-30",
      fit: [
        "tool", "device", "implement", "hardware", "fastener", "screw", "nail", "instrument", "equipment", "utensil",
        "hand tool", "power tool", "measuring", "adhesive", "tape", "wrench", "spanner", "hammer", "saw", "drill",
        "pliers", "chisel", "file", "clamp"
      ],
      answers: [
        "Hammer", "Screwdriver", "Spanner|Wrench", "Pliers", "Tape measure", "Nails", "Screws", "Saw|Hacksaw",
        "Drill", "Allen key", "Spirit level|Level", "Stanley knife|Utility knife", "Duct tape|Gaffer tape|Tape",
        "Chisel", "File", "Sandpaper", "Bolts", "Nuts", "Torch|Flashlight", "Pencil", "Clamp", "Mallet",
        "Wire cutters", "Gloves", "Socket set|Sockets", "Glue", "Electrical tape", "Crowbar", "WD-40", "Washers"
      ]
    },
    { id: "student-loan", emoji: "💸", prompt: "Name something a student spends their loan on", day: "2026-12-30",
      answers: [
        "Rent", "Alcohol|Booze|Drink", "Food", "Takeaways|Takeaway", "Clothes", "Textbooks|Books", "Laptop",
        "Nights out|Clubbing", "Festival tickets|Festivals", "Holiday", "Phone", "Gym membership|Gym",
        "Travel|Train tickets", "Bills", "Netflix|Subscriptions|Spotify", "Uber|Taxis", "Fancy dress",
        "Gigs|Concerts", "Coffee", "Pizza", "Vapes|Cigarettes", "Railcard", "Bike", "Haircut", "Trainers",
        "Video games|Games", "Bedding", "Stationery", "Mattress", "Tattoo"
      ]
    },
    { id: "cartoons", emoji: "📺", prompt: "Name a cartoon character", day: "2026-12-30",
      fit: [
        "character", "cartoon", "animated", "animation", "fictional", "comic", "mascot", "series", "anime", "manga",
        "strip"
      ],
      answers: [
        "Mickey Mouse", "Bugs Bunny", "SpongeBob|SpongeBob SquarePants", "Homer Simpson|Homer",
        "Scooby-Doo|Scooby Doo", "Tom", "Jerry", "Donald Duck", "Bart Simpson|Bart", "Peppa Pig", "Shrek", "Pikachu",
        "Goofy", "Daffy Duck", "Popeye", "Fred Flintstone", "Garfield", "Snoopy", "Charlie Brown", "Winnie the Pooh",
        "Pink Panther", "Patrick Star", "Peter Griffin", "Stewie Griffin|Stewie", "Tweety", "Road Runner",
        "Wile E Coyote", "Bluey", "Dora the Explorer|Dora", "Johnny Bravo", "Ben 10", "Danger Mouse"
      ]
    },
    { id: "famous-paintings", emoji: "🖼️", prompt: "Name a famous painting", day: "2026-12-30",
      fit: [
        "painting", "paintings", "portrait", "artwork", "art", "painted", "canvas", "fresco", "mural", "triptych",
        "masterpiece", "work", "oil", "tempera", "watercolour", "watercolor", "panel", "series", "print", "woodblock"
      ],
      answers: [
        "Mona Lisa", "The Starry Night|Starry Night", "The Scream", "The Last Supper", "Girl with a Pearl Earring",
        "Sunflowers", "The Birth of Venus", "Guernica", "Water Lilies", "The Persistence of Memory|Melting clocks",
        "American Gothic", "The Night Watch", "The Creation of Adam", "The Kiss",
        "The Great Wave off Kanagawa|The Great Wave", "Las Meninas", "The Hay Wain", "Nighthawks",
        "The Fighting Temeraire", "Whistler's Mother", "The Garden of Earthly Delights",
        "Liberty Leading the People", "The Raft of the Medusa", "Napoleon Crossing the Alps",
        "A Sunday on La Grande Jatte", "The Son of Man", "Campbell's Soup Cans", "Impression, Sunrise",
        "Lady with an Ermine", "The Arnolfini Portrait", "Ophelia"
      ],
      traps: {
        "Picasso|Van Gogh|Da Vinci|Monet|Rembrandt": "That's the painter. The Master asked for the PAINTING."
      }
    },
    { id: "melts", emoji: "🫠", prompt: "Name something that melts", day: "2026-12-30",
      answers: [
        "Ice", "Ice cream", "Chocolate", "Butter", "Snow", "Cheese", "Candle|Wax", "Ice cube", "Glacier",
        "Ice lolly", "Metal", "Plastic", "Glass", "Gold", "Snowman", "Crayon", "Sugar", "Marshmallow", "Steel",
        "Iron", "Lead", "Icicle", "Jelly", "Margarine", "Lip balm", "Gummy bears", "Frost", "Solder",
        "Polar ice caps|Ice caps", "My heart|Heart"
      ]
    },
    { id: "seaside-towns", emoji: "🎢", prompt: "Name a seaside town in the UK", day: "2026-12-30",
      fit: [
        "town", "city", "village", "resort", "seaside", "coastal", "coast", "port", "harbour", "harbor", "borough",
        "parish", "settlement", "bay"
      ],
      answers: [
        "Blackpool", "Brighton", "Bournemouth", "Scarborough", "Whitby", "Skegness", "Margate",
        "Southend|Southend-on-Sea", "Newquay", "Weymouth", "Torquay", "St Ives", "Great Yarmouth", "Llandudno",
        "Southport", "New Brighton", "Rhyl", "Bridlington", "Eastbourne", "Hastings", "Cromer", "Tenby", "Padstow",
        "Falmouth", "Clacton|Clacton-on-Sea", "Whitstable", "Morecambe", "Weston-super-Mare|Weston", "Filey",
        "Bognor Regis", "Aberystwyth", "Portrush"
      ]
    },
    { id: "plug-in", emoji: "🔌", prompt: "Name something in your house you plug in", day: "2026-12-31",
      answers: [
        "TV|Television|Telly", "Kettle", "Toaster", "Phone charger|Charger", "Laptop", "Fridge|Freezer", "Microwave",
        "Washing machine", "Lamp", "Hair dryer|Hairdryer", "Hoover|Vacuum|Vacuum cleaner", "Iron",
        "Straighteners|Hair straighteners", "Dishwasher", "Oven|Cooker", "Computer|PC",
        "Games console|PlayStation|Xbox", "Router|Wi-Fi", "Air fryer", "Blender", "Electric toothbrush", "Fan",
        "Heater", "Speaker", "Printer", "Kettle lead", "Tumble dryer", "Slow cooker",
        "Fairy lights|Christmas lights", "Electric blanket"
      ]
    },
    { id: "place-dishes", emoji: "🌍", prompt: "Name a food or drink named after a place", day: "2026-12-31",
      fit: [
        "dish", "food", "cuisine", "cake", "pudding", "pastry", "sauce", "sausage", "cheese", "bread", "soup",
        "stew", "drink", "wine", "cocktail", "dessert", "snack", "biscuit", "pie", "tart", "sandwich", "meal",
        "recipe", "ingredient", "vegetable", "mustard", "delicacy", "confectionery", "beverage", "spirit", "beer",
        "ale", "condiment", "noodle", "curry", "salad", "bun", "chocolate", "sweet", "candy", "egg", "chicken",
        "beef", "pork", "lamb", "fish", "rice", "pasta"
      ],
      answers: [
        "Spaghetti Bolognese|Bolognese", "Yorkshire pudding", "Bakewell tart", "Cornish pasty", "Hamburger|Burger",
        "Frankfurter", "Champagne", "Cheddar", "Brie", "Parmesan", "Peking duck", "Chicken Kiev",
        "Black Forest gateau", "Eccles cake", "Lancashire hotpot", "Scotch egg", "Danish pastry", "Brussels sprouts",
        "Swiss roll", "Jaffa cakes", "Buffalo wings", "Welsh rarebit", "Eton mess", "Worcestershire sauce",
        "Dijon mustard", "Neapolitan ice cream", "Turkish delight", "Manhattan|Manhattan clam chowder",
        "Philly cheesesteak", "Bombay mix", "Singapore noodles"
      ],
      traps: {
        "Lasagne|Pizza|Chips|Sushi": "Delicious. Not named after a place. The Master is hungry and annoyed.",
        "Victoria sponge|Margherita|Margherita pizza|Eggs Benedict": "Named after a person, not a place. The Master knows his history."
      }
    },
    { id: "university-subjects", emoji: "📚", prompt: "Name a subject you can study at university", day: "2026-12-31",
      fit: [
        "study", "studies", "discipline", "science", "sciences", "field", "academic", "branch", "subject", "art",
        "arts", "engineering", "theory", "practice", "profession", "humanities", "degree", "education", "research",
        "knowledge", "medicine", "law", "philosophy", "language", "literature", "history", "mathematics"
      ],
      answers: [
        "Business|Business Studies", "Law", "Medicine", "Psychology", "English|English Literature", "History",
        "Maths|Mathematics", "Economics", "Computer Science", "Engineering", "Nursing", "Biology", "Chemistry",
        "Physics", "Accounting and Finance|Accounting|Finance", "Sociology", "Criminology", "Politics", "Philosophy",
        "Geography", "Art|Fine Art", "Drama", "Music", "Sports Science", "Architecture", "Marketing",
        "Media Studies", "Film Studies", "Dentistry", "Pharmacy"
      ]
    },
    { id: "things-in-wallet", emoji: "👛", prompt: "Name something you'd keep in a wallet or purse", day: "2026-12-31",
      answers: [
        "Money|Cash", "Bank card|Debit card|Card", "Credit card", "Driving licence|Driver's license|ID", "Receipts",
        "Coins", "Notes|Bank notes", "Photos|Photo", "Loyalty cards|Clubcard|Nectar card", "Student card|Student ID",
        "Railcard", "Gift card|Gift voucher", "Bus pass", "Condom", "Lottery ticket", "Business cards", "Stamps",
        "Coffee card", "Keys", "Library card", "Membership card|Gym card", "Plasters", "Hair bobble", "Lip balm",
        "Phone", "Passport photo", "Tickets", "Oyster card", "Blood donor card", "Fortune cookie note"
      ]
    }
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = CATEGORIES;
  else root.PTM_CATEGORIES = CATEGORIES;
})(typeof window !== "undefined" ? window : this);
