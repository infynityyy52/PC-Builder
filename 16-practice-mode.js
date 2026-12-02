/* ===== v2.1.8 — PRACTICE COMPONENT SEARCH AND LIVE INSTALL TOAST ===== */
const PRACTICE_STORAGE_KEY = 'pcBuilder_practice_build_v1';
const PRACTICE_CATEGORIES = ['CPU','GPU','RAM','Motherboard','Storage','PSU','Cooling','Case','OS'];
const PRACTICE_CATEGORY_LABELS = {
  CPU: {ru:'Процессоры', en:'Processors'},
  GPU: {ru:'Видеокарты', en:'Graphics Cards'},
  RAM: {ru:'Оперативная память', en:'Memory'},
  Motherboard: {ru:'Материнские платы', en:'Motherboards'},
  Storage: {ru:'Накопители', en:'Storage'},
  PSU: {ru:'Блоки питания', en:'Power Supplies'},
  Cooling: {ru:'Охлаждение', en:'Cooling'},
  Case: {ru:'Корпуса', en:'Cases'},
  OS: {ru:'Операционные системы', en:'Operating Systems'},
  ALL: {ru:'Все детали', en:'All Components'}
};
const PRACTICE_DEFAULT_BUILD = {
  CPU:'cpu-i3-10100', GPU:'gpu-gt-1030', RAM:'ram-ddr3-8', Motherboard:'starter-easy-mb',
  Storage:'storage-ssd-256-sata', PSU:'psu-450', Cooling:'cooling-cooler-stock', Case:'case-case-basic', OS:'os-windows-10-home'
};
const PRACTICE_STARTER_PRICE = {
  'starter-easy-case':120, 'starter-easy-mb':195, 'starter-easy-cooling':60,
  'starter-easy-storage':140, 'starter-hard-gpu':0,
  'starter-hard-case':90, 'starter-hard-mb':180, 'starter-hard-cooling':60,
  'starter-hardcore-ram':60, 'starter-hardcore-gpu':0, 'starter-hardcore-mb':180, 'starter-hardcore-cooling':60
};
const PRACTICE_GAMES = [
  // id, title, reference FPS for Ryzen 5 5600 + GTX 1660 Super at 1080p High (native), GPU weight, CPU weight, optional cap, PC availability
  // Anchors were cross-checked against same-pair estimates/benchmarks where available. Titles without
  // comparable public data remain conservative estimates, not claimed as measured results.
  ['minecraft','Minecraft Java (Vanilla, no shaders)',175,0.30,0.70],
  ['valorant','VALORANT',290,0.25,0.75],
  ['cs2','Counter-Strike 2',175,0.42,0.58],
  ['apex','Apex Legends',110,0.65,0.35],
  ['overwatch2','Overwatch 2',155,0.55,0.45],
  ['roblox','Roblox',145,0.35,0.65],
  ['fortnite','Fortnite',90,0.55,0.45],
  ['gtav','Grand Theft Auto V',92,0.62,0.38],
  ['gtaiv','Grand Theft Auto IV',56,0.38,0.62],
  ['gtavi','Grand Theft Auto VI',null,0.65,0.35,null,false],
  ['rdr1','Red Dead Redemption',92,0.68,0.32],
  ['rdr2','Red Dead Redemption 2',55,0.78,0.22],
  ['cyberpunk','Cyberpunk 2077',39,0.84,0.16], // independent same-pair result: about 39 FPS at 1080p High

  ['elden-ring','Elden Ring',60,0.82,0.18,60],
  ['dark-souls-remastered','Dark Souls Remastered',60,0.72,0.28,60],
  ['dark-souls-3','Dark Souls III',60,0.70,0.30,60],
  ['forza5','Forza Horizon 5',70,0.78,0.22],
  ['doom','DOOM Eternal',135,0.86,0.14],
  ['witcher3','The Witcher 3',58,0.74,0.26],
  ['war-thunder','War Thunder',105,0.62,0.38],
  ['helldivers2','Helldivers 2',28,0.82,0.18],
  ['hogwarts','Hogwarts Legacy',23,0.82,0.18],
  ['pubg','PUBG: BATTLEGROUNDS',95,0.58,0.42],
  ['dota2','Dota 2',155,0.30,0.70],
  ['lol','League of Legends',285,0.25,0.75],
  ['rainbow6','Rainbow Six Siege',180,0.62,0.38],
  ['bg3',"Baldur's Gate 3",40,0.70,0.30],
  ['starfield','Starfield',20,0.82,0.18], // same-pair 1080p High estimates cluster around 20 FPS
  // Additional titles. Reference FPS are model estimates for the same anchor PC, not measured benchmarks.
  ['muck','Muck',175,0.56,0.44],
  ['valheim','Valheim',66,0.70,0.30],
  ['terraria','Terraria',220,0.30,0.70], // uncapped hardware potential; default in-game cap is described in the modal
  ['the-forest','The Forest',82,0.72,0.28],
  ['sons-of-the-forest','Sons of the Forest',31,0.84,0.16],
  ['lethal-company','Lethal Company',125,0.42,0.58],
  ['phasmophobia','Phasmophobia',78,0.62,0.38],
  ['rust','Rust',61,0.68,0.32],
  ['subnautica','Subnautica',86,0.66,0.34],
  ['raft','Raft',92,0.58,0.42],
  ['project-zomboid','Project Zomboid',145,0.26,0.74],
  ['euro-truck-simulator-2','Euro Truck Simulator 2',105,0.46,0.54],
  ['the-finals','THE FINALS',46,0.84,0.16],
  ['dead-by-daylight','Dead by Daylight',105,0.66,0.34,120]
];

// Resolution and upscaler availability is recorded per title. 1440p is the
// common PC "2K" option; 2160p is 4K. Missing entries are intentionally hidden.
const PRACTICE_RESOLUTION_OPTIONS = {
  '720p': {label:{ru:'720p · HD',en:'720p · HD'}, width:1280, height:720},
  '1080p': {label:{ru:'1080p · Full HD',en:'1080p · Full HD'}, width:1920, height:1080},
  '1440p': {label:{ru:'2K · 1440p · QHD',en:'2K · 1440p · QHD'}, width:2560, height:1440},
  '2160p': {label:{ru:'4K · 2160p · UHD',en:'4K · 2160p · UHD'}, width:3840, height:2160}
};
const PRACTICE_ALL_RESOLUTIONS = ['720p','1080p','1440p','2160p'];
const PRACTICE_GAME_CAPABILITIES = {
  minecraft: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  valorant: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  cs2: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr']},
  apex: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  overwatch2: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  roblox: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  fortnite: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['dlss','xess']},
  gtav: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss']},
  gtaiv: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  gtavi: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  rdr1: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  rdr2: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss']},
  cyberpunk: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss','xess']},
  'elden-ring': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  'dark-souls-remastered': {resolutions:['720p','1080p','1440p','2160p'], upscalers:[]},
  'dark-souls-3': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  forza5: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss']},
  doom: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['dlss']},
  witcher3: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss','xess']},
  'war-thunder': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss','xess']},
  helldivers2: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss','xess']},
  hogwarts: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss','xess']},
  pubg: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss']},
  dota2: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr']},
  lol: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  rainbow6: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['dlss']},
  bg3: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss']},
  starfield: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss','xess']},
  muck: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  valheim: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr']},
  terraria: {resolutions:['720p','1080p','1440p','2160p'], upscalers:[]},
  'the-forest': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  'sons-of-the-forest': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss']},
  'lethal-company': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  phasmophobia: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  rust: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss']},
  subnautica: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  raft: {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  'project-zomboid': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  'euro-truck-simulator-2': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]},
  'the-finals': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:['fsr','dlss','xess']},
  'dead-by-daylight': {resolutions:PRACTICE_ALL_RESOLUTIONS, upscalers:[]}
};
const PRACTICE_UPSCALER_OPTIONS = {
  off: {label:{ru:'Выкл.',en:'Off'}},
  quality: {label:{ru:'Качество',en:'Quality'}},
  balanced: {label:{ru:'Баланс',en:'Balanced'}},
  performance: {label:{ru:'Производительность',en:'Performance'}},
  ultra: {label:{ru:'Ультра производительность',en:'Ultra Performance'}}
};
// Estimated native-to-upscaled FPS gains by technology and mode. These are
// intentionally separate: DLSS generally has an advantage on RTX tensor cores,
// XeSS is tuned for Arc XMX hardware, while FSR is the broad-compatibility path.
// The gain is blended by the game's GPU-bound share, so CPU-limited titles gain less.
const PRACTICE_UPSCALER_GAINS = {
  fsr:  {quality:1.12, balanced:1.23, performance:1.36, ultra:1.48},
  dlss: {quality:1.24, balanced:1.35, performance:1.49, ultra:1.62},
  xess: {quality:1.17, balanced:1.28, performance:1.42, ultra:1.55}
};
let practiceSelectedGame = null;
let practiceGameSettings = {resolution:'1080p',quality:'high',fsr:'off',dlss:'off',xess:'off'};
const PRACTICE_GRAPHICS_QUALITY_OPTIONS = {
  low:{label:{ru:'Низкое',en:'Low'}},
  medium:{label:{ru:'Среднее',en:'Medium'}},
  high:{label:{ru:'Высокое',en:'High'}},
  ultra:{label:{ru:'Ультра',en:'Ultra'}}
};
const PRACTICE_GRAPHICS_QUALITY_FACTORS = {low:1.18,medium:1.08,high:1,ultra:.88};

const PRACTICE_GAME_INFO = {
  minecraft: {year:2011, genre:{ru:'Песочница / выживание',en:'Sandbox / survival'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Открытая блочная вселенная, где можно исследовать мир, добывать ресурсы, строить собственные сооружения и создавать предметы.',en:'An open block-based world where you can explore, gather resources, build your own creations, and craft items.'}},
  valorant: {year:2020, genre:{ru:'Тактический командный шутер',en:'Tactical team shooter'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Соревновательная командная игра 5 на 5 с раундовыми матчами, точной стрельбой и персонажами с уникальными способностями.',en:'A competitive 5v5 game with round-based matches, precise aim, and characters with unique abilities.'}},
  cs2: {year:2023, genre:{ru:'Тактический шутер',en:'Tactical shooter'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Командный соревновательный шутер с раундовыми матчами, где две стороны выполняют разные задачи на карте.',en:'A competitive team shooter with round-based matches, where two sides pursue different objectives on each map.'}},
  apex: {year:2019, genre:{ru:'Королевская битва',en:'Battle royale'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Командная королевская битва с героями, каждый из которых обладает собственным набором способностей.',en:'A squad-based battle royale featuring Legends, each with their own set of abilities.'}},
  overwatch2: {year:2022, genre:{ru:'Командный геройский шутер',en:'Team-based hero shooter'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Динамичные командные матчи, в которых герои разных ролей сражаются за контроль над целями.',en:'Fast-paced team matches where heroes with different roles compete to control objectives.'}},
  roblox: {year:2006, genre:{ru:'Игровая платформа',en:'Gaming platform'}, platform:{ru:'ПК, мобильные устройства и консоли',en:'PC, mobile, and consoles'}, description:{ru:'Онлайн-платформа с множеством пользовательских игр и виртуальных миров самых разных жанров.',en:'An online platform hosting a wide variety of user-created games and virtual worlds.'}},
  fortnite: {year:2017, genre:{ru:'Королевская битва / экшен',en:'Battle royale / action'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Многопользовательская игра с режимом королевской битвы, строительством и дополнительными пользовательскими режимами.',en:'A multiplayer game featuring battle royale, building, and a wide range of additional community modes.'}},
  gtav: {year:2013, genre:{ru:'Открытый мир / экшен',en:'Open-world action'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Приключение в вымышленном городе Лос-Сантос с открытым миром, несколькими главными героями и большим количеством занятий.',en:'An open-world adventure in the fictional city of Los Santos, featuring multiple protagonists and a wide range of activities.'}},
  gtaiv: {year:2008, genre:{ru:'Открытый мир / экшен',en:'Open-world action'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'История Нико Беллика в Либерти-Сити, рассказанная в формате приключения с открытым миром.',en:'The story of Niko Bellic in Liberty City, told through an open-world action adventure.'}},
  gtavi: {year:2026, genre:{ru:'Открытый мир / экшен',en:'Open-world action'}, platform:{ru:'PlayStation 5 и Xbox Series X|S; версия для ПК не объявлена',en:'PlayStation 5 and Xbox Series X|S; PC version not announced'}, description:{ru:'Новая часть серии переносит игроков в штат Леонида и возвращает их в современный Вайс-Сити. Релиз состоялся 19 ноября 2026 года на консолях.',en:'The latest entry takes players to the state of Leonida and returns to modern-day Vice City. It launched on consoles on November 19, 2026.'}},
  rdr1: {year:2010, genre:{ru:'Приключение / вестерн',en:'Western action-adventure'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Вестерн с открытым миром, в котором бывший преступник Джон Марстон отправляется на поиски людей из своего прошлого.',en:'An open-world Western following former outlaw John Marston as he tracks down people from his past.'}},
  rdr2: {year:2018, genre:{ru:'Приключение / вестерн',en:'Western action-adventure'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Большое сюжетное приключение на Диком Западе. Игрок исследует мир вместе с Артуром Морганом и бандой Ван дер Линде.',en:'A large story-driven Western adventure. Explore the frontier as Arthur Morgan alongside the Van der Linde gang.'}},
  cyberpunk: {year:2020, genre:{ru:'Ролевая игра / открытый мир',en:'Open-world role-playing'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Футуристическая ролевая игра в Найт-Сити. Игрок создаёт персонажа по имени Ви и проходит историю в большом технологичном мегаполисе.',en:'A futuristic role-playing game set in Night City. Create a character named V and follow a story in a sprawling high-tech metropolis.'}},
  'elden-ring': {year:2022, genre:{ru:'Ролевая игра / action RPG',en:'Action role-playing'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Фэнтезийная ролевая игра с большим открытым миром, исследованием локаций и непростыми испытаниями.',en:'A fantasy action RPG with a vast open world, exploration, and demanding challenges.'}},
  'dark-souls-remastered': {year:2018, genre:{ru:'Фэнтезийная action RPG',en:'Fantasy action RPG'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Обновлённая версия первой Dark Souls: исследование взаимосвязанного мира, запоминающиеся локации и сложные игровые испытания.',en:'A refreshed version of the first Dark Souls, with an interconnected world, memorable locations, and challenging encounters.'}},
  'dark-souls-3': {year:2016, genre:{ru:'Фэнтезийная action RPG',en:'Fantasy action RPG'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Мрачная фэнтезийная ролевая игра с исследованием мира, разнообразными противниками и напряжёнными испытаниями.',en:'A dark fantasy action RPG built around exploration, varied enemies, and challenging encounters.'}},
  forza5: {year:2021, genre:{ru:'Гоночная игра / открытый мир',en:'Open-world racing'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Гоночная игра с открытым миром Мексики, большим автопарком и фестивалем Horizon.',en:'An open-world racing game set in Mexico, featuring a large car collection and the Horizon Festival.'}},
  doom: {year:2020, genre:{ru:'Научно-фантастический шутер',en:'Sci-fi shooter'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Быстрый научно-фантастический экшен с динамичными сражениями, перемещением и большим арсеналом игровых возможностей.',en:'A fast-paced sci-fi action game focused on dynamic combat, movement, and a broad range of gameplay options.'}},
  witcher3: {year:2015, genre:{ru:'Ролевая игра / открытый мир',en:'Open-world role-playing'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Фэнтезийное приключение о ведьмаке Геральте, который путешествует по большому миру, выполняет задания и ищет следы Цири.',en:'A fantasy adventure about Geralt the Witcher, who travels a vast world, takes on contracts, and searches for Ciri.'}},
  'war-thunder': {year:2013, genre:{ru:'Военная техника / симулятор',en:'Vehicle combat / simulator'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Многопользовательская игра о технике разных эпох с самолётами, наземными машинами и морскими судами.',en:'A multiplayer vehicle game spanning different eras, with aircraft, ground vehicles, and naval vessels.'}},
  helldivers2: {year:2024, genre:{ru:'Кооперативный научно-фантастический экшен',en:'Co-op sci-fi action'}, platform:{ru:'ПК и PlayStation 5',en:'PC and PlayStation 5'}, description:{ru:'Кооперативная игра, в которой отряд выполняет совместные задания на разных планетах и координирует свои действия.',en:'A co-op game where a squad completes missions across different planets and coordinates as a team.'}},
  hogwarts: {year:2023, genre:{ru:'Приключение / фэнтези',en:'Fantasy action-adventure'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Приключение в волшебном мире XIX века: игрок становится учеником Хогвартса и исследует школу и окрестности.',en:'An adventure in the 1800s Wizarding World, where the player becomes a Hogwarts student and explores the school and its surroundings.'}},
  pubg: {year:2017, genre:{ru:'Королевская битва',en:'Battle royale'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Многопользовательская королевская битва, в которой участники соревнуются за победу на большой карте.',en:'A multiplayer battle royale where players compete to be the last one standing on a large map.'}},
  dota2: {year:2013, genre:{ru:'MOBA',en:'MOBA'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Командная стратегия, где две команды выбирают героев, развивают их способности и стараются разрушить базу соперника.',en:'A team strategy game where two sides choose heroes, develop their abilities, and try to destroy the opposing base.'}},
  lol: {year:2009, genre:{ru:'MOBA',en:'MOBA'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Командная стратегическая игра с чемпионами, линиями и общими целями на карте.',en:'A team-based strategy game built around champions, lanes, and shared map objectives.'}},
  rainbow6: {year:2015, genre:{ru:'Тактический командный шутер',en:'Tactical team shooter'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Тактические матчи 5 на 5 с уникальными оперативниками, разрушаемым окружением и акцентом на командную координацию.',en:'5v5 tactical matches featuring unique operators, destructible environments, and an emphasis on team coordination.'}},
  bg3: {year:2023, genre:{ru:'Ролевая игра / фэнтези',en:'Fantasy role-playing'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Большая сюжетная ролевая игра в мире Dungeons & Dragons с командой спутников, решениями игрока и пошаговыми боями.',en:'A large story-driven RPG set in the Dungeons & Dragons universe, with companions, player choices, and turn-based combat.'}},
  starfield: {year:2023, genre:{ru:'Научно-фантастическая ролевая игра',en:'Sci-fi role-playing'}, platform:{ru:'ПК и Xbox',en:'PC and Xbox'}, description:{ru:'Научно-фантастическая ролевая игра о путешествиях по космосу, исследовании планет, выполнении заданий и собственном корабле.',en:'A sci-fi RPG about travelling through space, exploring planets, completing missions, and building your own ship.'}},
  muck: {year:2021, genre:{ru:'Выживание / roguelike',en:'Survival / roguelike'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Бесплатная игра о выживании на острове: собирай ресурсы, создавай инструменты, строй укрытия и сражайся с монстрами в одиночку или вместе с друзьями.',en:'A free island-survival game: gather resources, craft tools, build shelter, and fight monsters alone or with friends.'}},
  valheim: {year:'2021 (ранний доступ)', genre:{ru:'Выживание / песочница',en:'Survival / sandbox'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Выживание в процедурном мире, вдохновлённом скандинавской мифологией: исследование, строительство базы, крафт и сражения с боссами. Ранний доступ начался в 2021 году.',en:'A survival adventure in a procedurally generated world inspired by Norse mythology, with exploration, base building, crafting, and boss fights. Early Access began in 2021.'}},
  terraria: {year:2011, genre:{ru:'2D-песочница / приключение',en:'2D sandbox / adventure'}, platform:{ru:'ПК, консоли и мобильные устройства',en:'PC, consoles, and mobile'}, description:{ru:'Двухмерная песочница с исследованием, строительством, добычей ресурсов, созданием экипировки и битвами с боссами.',en:'A 2D sandbox built around exploration, construction, resource gathering, gear crafting, and boss battles.'}},
  'the-forest': {year:2018, genre:{ru:'Выживание / хоррор',en:'Survival horror'}, platform:{ru:'ПК и PlayStation',en:'PC and PlayStation'}, description:{ru:'Выживание в лесу после авиакатастрофы: добывай ресурсы, строй убежище и исследуй опасный полуостров.',en:'Survive in a forest after a plane crash: gather resources, build shelter, and explore a dangerous peninsula.'}},
  'sons-of-the-forest': {year:2024, genre:{ru:'Выживание / хоррор',en:'Survival horror'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Продолжение The Forest с открытым островом, строительством, выживанием и кооперативом. В раннем доступе игра вышла в 2023 году, полный релиз состоялся в 2024-м.',en:'The Forest follow-up, featuring an open island, building, survival, and co-op. Early Access began in 2023; the full release followed in 2024.'}},
  'lethal-company': {year:2023, genre:{ru:'Кооперативный хоррор / экшен',en:'Co-op horror / action'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Кооперативная игра о сборе металлолома на заброшенных лунах: команде нужно выполнить квоту и вернуться на корабль.',en:'A co-op game about scavenging abandoned moons: the crew must meet its quota and return to the ship.'}},
  phasmophobia: {year:2020, genre:{ru:'Кооперативный психологический хоррор',en:'Co-op psychological horror'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Кооперативное расследование паранормальных явлений: команда использует оборудование, чтобы определить тип призрака.',en:'A co-op paranormal investigation where a team uses equipment to identify the type of ghost.'}},
  rust: {year:2018, genre:{ru:'Выживание / мультиплеер',en:'Survival / multiplayer'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Многопользовательское выживание: добывай ресурсы, строй базу, создавай предметы и взаимодействуй с другими игроками.',en:'A multiplayer survival game: gather resources, build a base, craft items, and interact with other players.'}},
  subnautica: {year:2018, genre:{ru:'Подводное выживание / исследование',en:'Underwater survival / exploration'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Исследование океанической планеты: погружайся на глубину, собирай ресурсы, строй подводные базы и раскрывай тайны мира.',en:'Explore an ocean planet: dive deeper, gather resources, build underwater bases, and uncover the world’s secrets.'}},
  raft: {year:2022, genre:{ru:'Выживание / крафт',en:'Survival / crafting'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Выживание посреди океана на небольшом плоту: собирай плавающие ресурсы, расширяй платформу и исследуй острова.',en:'Survive in the middle of the ocean on a small raft: collect floating resources, expand your platform, and explore islands.'}},
  'project-zomboid': {year:2013, genre:{ru:'Изометрическое выживание',en:'Isometric survival'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Хардкорная песочница о выживании во время зомби-эпидемии с управлением потребностями, поиском припасов и строительством убежища.',en:'A hardcore survival sandbox about a zombie outbreak, with needs management, scavenging, and shelter building.'}},
  'euro-truck-simulator-2': {year:2012, genre:{ru:'Автомобильный симулятор',en:'Driving simulator'}, platform:{ru:'ПК',en:'PC'}, description:{ru:'Симулятор дальнобойщика: доставляй грузы по Европе, развивай собственную транспортную компанию и покупай грузовики.',en:'A truck-driving simulator: deliver cargo across Europe, grow a transport company, and buy trucks.'}},
  'the-finals': {year:2023, genre:{ru:'Командный шутер',en:'Team-based shooter'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Командный соревновательный шутер с разрушаемыми аренами, быстрым темпом и матчами за денежную награду.',en:'A competitive team shooter featuring destructible arenas, fast-paced matches, and cash-based objectives.'}},
  'dead-by-daylight': {year:2016, genre:{ru:'Асимметричный сетевой хоррор',en:'Asymmetric multiplayer horror'}, platform:{ru:'ПК и консоли',en:'PC and consoles'}, description:{ru:'Асимметричные матчи, в которых один игрок выступает охотником, а остальные пытаются выжить и выбраться.',en:'Asymmetric matches where one player is the hunter and the others try to survive and escape.'}}
};

const PRACTICE_PROGRAMS = [
  ['blender','Blender'],['photoshop','Adobe Photoshop'],['premiere','Adobe Premiere Pro'],['davinci','DaVinci Resolve'],['vscode','Visual Studio Code']
];
const practiceGameMap = new Map(PRACTICE_GAMES.map(([id,name,base,gpuWeight,cpuWeight,fpsCap,pcAvailable]) => [id,{id,name,base,gpuWeight,cpuWeight,fpsCap:fpsCap||null,pcAvailable:pcAvailable!==false}]));
const practiceAliasMap = new Map([
  ['cs','cs2'],['c s','cs2'],['cs go','cs2'],['counter strike','cs2'],['counter-strike','cs2'],['counter strike 2','cs2'],['cs 2','cs2'],['кс2','cs2'],['кс 2','cs2'],['контр страйк 2','cs2'],
  ['майнкрафт','minecraft'],['minecraft','minecraft'],['апекс','apex'],['apex legends','apex'],['роблокс','roblox'],
  ['overwatch','overwatch2'],['overwatch 2','overwatch2'],['овер','overwatch2'],['оверватч','overwatch2'],
  ['dark souls','dark-souls-3'],['dark souls 3','dark-souls-3'],['dark souls iii','dark-souls-3'],['дарк соулс','dark-souls-3'],['дарк соулс 3','dark-souls-3'],
  ['dark souls remastered','dark-souls-remastered'],['ds remastered','dark-souls-remastered'],
  ['gta 4','gtaiv'],['gta4','gtaiv'],['gta iv','gtaiv'],['grand theft auto iv','gtaiv'],['гта 4','gtaiv'],
  ['gta 5','gtav'],['gta5','gtav'],['gta v','gtav'],['grand theft auto v','gtav'],['гта 5','gtav'],
  ['gta 6','gtavi'],['gta6','gtavi'],['gta vi','gtavi'],['grand theft auto vi','gtavi'],['гта 6','gtavi'],
  ['red dead redemption','rdr1'],['red dead redemption 1','rdr1'],['red dead 1','rdr1'],['rdr 1','rdr1'],['rdr1','rdr1'],['ред дед 1','rdr1'],
  ['red dead 2','rdr2'],['red dead redemption 2','rdr2'],['rdr 2','rdr2'],['rdr2','rdr2'],['ред дед 2','rdr2'],
  ['cyberpunk 2077','cyberpunk'],['elden ring','elden-ring'],['forza horizon 5','forza5'],['war thunder','war-thunder'],['doom eternal','doom'],
  ['the witcher 3','witcher3'],['witcher 3','witcher3'],['helldivers 2','helldivers2'],['hogwarts legacy','hogwarts'],
  ['pubg','pubg'],['dota 2','dota2'],['league of legends','lol'],['lol','lol'],['rainbow six siege','rainbow6'],['r6','rainbow6'],["baldur's gate 3",'bg3'],['bg3','bg3'],['starfield','starfield'],
  ['muck','muck'],['мук','muck'],['valheim','valheim'],['вальхейм','valheim'],['terraria','terraria'],['террария','terraria'],
  ['the forest','the-forest'],['форест','the-forest'],['sons of the forest','sons-of-the-forest'],['sons of forest','sons-of-the-forest'],
  ['lethal company','lethal-company'],['летал компани','lethal-company'],['phasmophobia','phasmophobia'],['фазмофобия','phasmophobia'],
  ['rust','rust'],['раст','rust'],['subnautica','subnautica'],['сабнавтика','subnautica'],['raft','raft'],['рафт','raft'],
  ['project zomboid','project-zomboid'],['project zomboid','project-zomboid'],['зомбоид','project-zomboid'],
  ['euro truck simulator 2','euro-truck-simulator-2'],['ets2','euro-truck-simulator-2'],['евро трак симулятор 2','euro-truck-simulator-2'],
  ['the finals','the-finals'],['финалс','the-finals'],['dead by daylight','dead-by-daylight'],['дбд','dead-by-daylight']
]);
let practiceActive = false;
let practiceCategory = 'ALL';
let practiceOpenFamilies = new Map();
let practiceLastInteraction = null;
let practiceBuild = null;
let practiceInitialized = false;
let practiceEquipToastTimer = null;

function practiceLang(pair){ return pair[currentLanguage() === 'ru' ? 'ru' : 'en']; }
function practiceLabel(category){ return practiceLang(PRACTICE_CATEGORY_LABELS[category] || {ru:category,en:category}); }
function practiceName(item){
  if (!item) return '—';
  if (typeof translateRuText === 'function' && isEnglish()) return translateRuText(item.name);
  return item.name;
}
// Practice prices are approximate real-world US retail/used-market estimates in USD,
// not the fictional catalog economy used by the career modes. Updated for v2.2.2.
const PRACTICE_REAL_PRICE_USD = {
  // CPUs
  'cpu-cel-g5905':45,'cpu-cel-g6900':65,'cpu-j2900':20,'cpu-pentium-g6400':40,'cpu-pentium-g7400':65,
  'cpu-i3-10100':75,'cpu-i3-12100f':85,'cpu-i3-13100f':100,'cpu-i5-10400f':85,'cpu-i5-12400f':115,'cpu-i5-13400f':165,'cpu-i5-14600k':245,
  'cpu-i7-10700k':170,'cpu-i7-12700k':220,'cpu-i7-13700k':300,'cpu-i7-14700k':360,'cpu-i9-11900k':210,'cpu-i9-12900k':300,'cpu-i9-13900k':440,'cpu-i9-14900k':510,
  'cpu-ultra5-245k':220,'cpu-ultra7-265k':330,'cpu-ultra9-285k':510,'cpu-xeon-e-2336':240,'cpu-xeon-e-2388g':390,'cpu-xeon-w-1290p':310,
  'cpu-r3-3100':45,'cpu-r3-4100':55,'cpu-r5-3600':70,'cpu-r5-5600':125,'cpu-r5-7600':185,'cpu-r5-9600x':245,
  'cpu-r7-5700x':145,'cpu-r7-5800x3d':260,'cpu-r7-7800x3d':365,'cpu-r7-9700x':320,'cpu-r9-5900x':220,'cpu-r9-7900x':335,'cpu-r9-7950x':460,'cpu-r9-9950x':570,'cpu-r9-9950x3d':720,
  // NVIDIA GPUs
  'gpu-gt-610':12,'gpu-gt-710':15,'gpu-gt-730':22,'gpu-gt-1030':42,'gpu-gt-1630':65,
  'gpu-gtx-1050':45,'gpu-gtx-1050ti':55,'gpu-gtx-1060':65,'gpu-gtx-1070':80,'gpu-gtx-1080':105,'gpu-gtx-1080ti':135,'gpu-gtx-1650':90,'gpu-gtx-1660s':115,
  'gpu-rtx-2060':125,'gpu-rtx-2070':160,'gpu-rtx-3060':190,'gpu-rtx-4060':255,'gpu-rtx-4070':470,'gpu-rtx-4070s':520,'gpu-rtx-4080s':900,'gpu-rtx-4090':1550,
  'gpu-rtx-5050':260,'gpu-rtx-5060':320,'gpu-rtx-5060ti':410,'gpu-rtx-5070':590,'gpu-rtx-5070ti':780,'gpu-rtx-5080':1080,'gpu-rtx-5090':2200,
  // AMD Radeon RX + Intel Arc
  'gpu-rx-550':25,'gpu-rx-560':32,'gpu-rx-570':42,'gpu-rx-580':55,'gpu-rx-590':65,'gpu-rx-6400':75,'gpu-rx-6500xt':85,
  'gpu-rx-5500xt':95,'gpu-rx-5600xt':125,'gpu-rx-5700xt':145,'gpu-rx-6600':155,'gpu-rx-6600xt':180,'gpu-rx-6650xt':195,'gpu-rx-6700xt':235,'gpu-rx-6750xt':265,
  'gpu-rx-6800':310,'gpu-rx-6800xt':350,'gpu-rx-6900xt':390,'gpu-rx-6950xt':420,'gpu-rx-7600':235,'gpu-rx-7600xt':275,'gpu-rx-7700xt':335,'gpu-rx-7800xt':420,
  'gpu-rx-7900gre':480,'gpu-rx-7900xt':620,'gpu-rx-7900xtx':740,'gpu-rx-9050':225,'gpu-rx-9060':270,'gpu-rx-9060xt':345,'gpu-rx-9070gre':480,'gpu-rx-9070':570,'gpu-rx-9070xt':680,
  'gpu-arc-a580':105,'gpu-arc-a750':145,'gpu-arc-b580':260,
  // Motherboards
  'motherboard-mb-h410-basic':65,'motherboard-mb-b560':95,'motherboard-mb-b560-gaming':135,'motherboard-mb-b660':120,'motherboard-mb-b760':145,'motherboard-mb-b760-ddr4':140,'motherboard-mb-b760-wifi':185,
  'motherboard-mb-z690':220,'motherboard-mb-z790':260,'motherboard-mb-b860':170,'motherboard-mb-z890':290,'motherboard-mb-z790-256':650,'motherboard-mb-z890-256':850,
  'motherboard-mb-a320':55,'motherboard-mb-b450':75,'motherboard-mb-b550':105,'motherboard-mb-b550-wifi':145,'motherboard-mb-b650':165,'motherboard-mb-x670':240,'motherboard-mb-x870':310,'motherboard-mb-x870e-256':650,
  // Cases
  'case-case-office':38,'case-case-basic':50,'case-case-airflow':80,'case-case-mesh':90,'case-case-glass':115,'case-case-dual-chamber':155,'case-case-showcase':210,
  // Cooling
  'cooling-cooler-stock':15,'cooling-cooler-basic':22,'cooling-cooler-tower':40,'cooling-cooler-dual-tower':65,'cooling-cooler-premium-air':90,
  'cooling-cooler-aio-240':75,'cooling-cooler-aio-360':110,'cooling-cooler-aio-420':145,
  // Operating systems: approximate license/resale value; Linux distributions are free.
  'os-windows-xp':18,'os-windows-vista':15,'os-windows-7-lite':18,'os-windows-7-home':25,'os-windows-81-home':35,
  'os-windows-10-home':120,'os-windows-10-pro':180,'os-windows-11-home':140,'os-windows-11-pro':200,
  'os-linux-mint':0,'os-ubuntu':0,'os-debian':0,'os-fedora':0,'os-arch':0,'os-opensuse':0,
  'os-macos':0,'os-macos-14-sonoma':0,'os-macos-13-ventura':0,'os-macos-12-monterey':0,'os-macos-11-big-sur':0,'os-macos-10-15-catalina':0,'os-macos-10-14-mojave':0
};
function practiceRealWorldPrice(item){
  if(!item) return 0;
  if(Object.prototype.hasOwnProperty.call(PRACTICE_REAL_PRICE_USD,item.id)) return PRACTICE_REAL_PRICE_USD[item.id];
  if(item.category==='RAM'){
    const gb=Number(ramCapacityGb(item))||4;
    const type=ramType(item);
    const perGb=type==='DDR5'?21.54:type==='DDR4'?7.80:6.06;
    return Math.max(5,Math.round(gb*perGb));
  }
  if(item.category==='Storage'){
    const match=String(item.name).match(/(\d+(?:\.\d+)?)\s*(GB|TB)/i);
    if(!match) return 10;
    const amount=Number(match[1])*(match[2].toUpperCase()==='GB'?0.001:1);
    const isHdd=item.group==='HDD'||/HDD/i.test(item.name);
    const perTb=isHdd?66.66:(/Gen5|PCIe 5/i.test(item.name)?260:175);
    return Math.max(3,Math.round(amount*perTb));
  }
  if(item.category==='PSU'){
    const watts=Number(item.psuWattage)||Number((String(item.name).match(/(\d+)\s*W/i)||[])[1])||450;
    const cert=String(item.psuCertificate||item.psuCertificateLabel||item.name).toLowerCase();
    const multiplier=cert.includes('gold')?1.28:cert.includes('silver')?1.16:cert.includes('bronze')?1.07:1;
    return Math.round(watts*0.16*multiplier);
  }
  if(item.category==='OS' && ['Linux','Apple'].includes(item.group)) return 0;
  if(item.starter) return 0;
  // Deliberately avoid the fictional in-game basePrice as a fallback.
  const fallback={CPU:100,GPU:100,RAM:32,OS:25,Storage:20,PSU:70,Motherboard:90,Cooling:30,Case:45};
  return fallback[item.category]||0;
}
function practiceItemPrice(item){ return practiceRealWorldPrice(item); }

function practiceNormaliseBuild(build){
  const map = {
    'starter-easy-case':'case-case-basic','starter-easy-mb':'motherboard-mb-h410-basic','starter-easy-cooling':'cooling-cooler-stock','starter-easy-storage':'storage-ssd-256-sata'
  };
  const out = Object.fromEntries(PRACTICE_CATEGORIES.map(c => [c, null]));
  PRACTICE_CATEGORIES.forEach(c => {
    const id = build?.[c];
    out[c] = map[id] || id || null;
  });
  return out;
}
function practiceLoadBuild(){
  try {
    const raw = localStorage.getItem(PRACTICE_STORAGE_KEY);
    if (raw) {
      const parsed = practiceNormaliseBuild(JSON.parse(raw));
      if (Object.values(parsed).some(Boolean)) return parsed;
    }
  } catch {}
  if (state?.installed) {
    const fromState = practiceNormaliseBuild(state.installed);
    if (Object.values(fromState).some(Boolean)) return fromState;
  }
  return { ...PRACTICE_DEFAULT_BUILD };
}
function practiceSaveBuild(){
  try { localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(practiceBuild)); } catch {}
}
function practiceAllItems(){
  return SHOP.filter(item => !item.legacy && !item.starter && !item.hardcoreOnly);
}
function practiceFamilyForItem(item){
  if (item.category === 'CPU' && item.group === 'AMD' && /^Ryzen/i.test(item.series)) return 'Ryzen';
  if (item.category === 'GPU' && item.group === 'AMD' && /^Radeon RX/i.test(item.series)) return 'Radeon RX';
  if (item.category === 'GPU' && item.group === 'NVIDIA') return 'GeForce';
  if (item.category === 'CPU' && item.group === 'Intel' && /^Core/i.test(item.series)) return 'Core';
  return item.series;
}
function practiceFamilyItems(family, group, category){
  return practiceAllItems().filter(item => {
    if (group && item.group !== group) return false;
    if (category && category !== 'ALL' && item.category !== category) return false;
    return practiceFamilyForItem(item) === family;
  }).sort((a,b) => (Number(a.performance)||0) - (Number(b.performance)||0));
}
function practiceRootGroups(category){
  const items = practiceAllItems().filter(item => {
    if (category === 'ALL') return ['CPU','GPU'].includes(item.category);
    return item.category === category;
  });
  const groups = [...new Set(items.map(item => item.group).filter(Boolean))];
  const preferred = category === 'ALL' ? ['AMD','Intel','NVIDIA'] : (CATALOG_GROUP_ORDER[category] || []);
  return groups.sort((a,b) => {
    const ai = preferred.indexOf(a), bi = preferred.indexOf(b);
    if (ai !== -1 || bi !== -1) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    return String(a).localeCompare(String(b), 'en');
  });
}
function practiceFamilyNames(group, category){
  const items = practiceAllItems().filter(item => {
    if (category === 'ALL' && !['CPU','GPU'].includes(item.category)) return false;
    if (category !== 'ALL' && item.category !== category) return false;
    return item.group === group;
  });
  const families=[...new Set(items.map(practiceFamilyForItem))];
  if(category==='ALL' && group==='AMD'){
    const order=['Radeon RX','Ryzen'];
    return families.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  }
  return families.sort((a,b) => {
    const pa = Math.min(...items.filter(i => practiceFamilyForItem(i)===a).map(i => Number(i.performance)||0), Infinity);
    const pb = Math.min(...items.filter(i => practiceFamilyForItem(i)===b).map(i => Number(i.performance)||0), Infinity);
    return pa - pb || String(a).localeCompare(String(b),'en');
  });
}
function practiceBranchModel(){
  const cat = practiceCategory;
  return practiceRootGroups(cat).map(group => ({ group, children: practiceFamilyNames(group, cat) }));
}
function practiceRootDisplay(group){
  if (group === 'Power') return practiceLang({ru:'Питание',en:'Power'});
  if (group === 'Case') return practiceLang({ru:'Корпуса',en:'Cases'});
  if (group === 'Air') return practiceLang({ru:'Воздушное',en:'Air'});
  if (group === 'Liquid') return practiceLang({ru:'Жидкостное',en:'Liquid'});
  if (group === 'Desktop') return practiceLang({ru:'Desktop',en:'Desktop'});
  return group;
}
function practiceRenderCategories(){
  const bar=$('practiceCategoryBar'); if(!bar) return;
  const cats=['ALL',...PRACTICE_CATEGORIES];
  bar.innerHTML=cats.map(c => `<button type="button" class="practice-category-tab${practiceCategory===c?' active':''}" data-practice-category="${c}">${practiceLabel(c)}</button>`).join('');
  bar.querySelectorAll('[data-practice-category]').forEach(btn => btn.addEventListener('click',()=>{
    practiceCategory=btn.dataset.practiceCategory; practiceOpenFamilies=new Map(); practiceLastInteraction=null; practiceRender();
  }));
}
function practiceSetFamilyOpen(group,family){
  const opened=[...(practiceOpenFamilies.get(group)||[])];
  const index=opened.indexOf(family);
  if(index>=0) opened.splice(index,1);
  else opened.push(family);
  if(opened.length) practiceOpenFamilies.set(group,opened);
  else practiceOpenFamilies.delete(group);
}
function practiceInlineItemCards(group,family,childCount){
  const items=practiceFamilyItems(family,group,practiceCategory);
  if(!items.length) return '';
  const columns=childCount===1?3:2;
  return `<div class="practice-inline-items" style="--practice-item-columns:${columns}">${items.map(item=>{
    const selected=practiceBuild?.[item.category]===item.id;
    const last=practiceLastInteraction?.group===group&&practiceLastInteraction?.family===family&&practiceLastInteraction?.itemId===item.id;
    const fullAction=selected?practiceLang({ru:'Установлено',en:'Equipped'}):practiceLang({ru:'Установить',en:'Use'});
    const compactAction=selected?practiceLang({ru:'Готово',en:'Equipped'}):practiceLang({ru:'Уст.',en:'Use'});
    return `<article class="practice-item-card${selected?' selected':''}${last?' last-interacted':''}"><div class="practice-item-main"><b>${practiceName(item)}</b><span>${practiceLabel(item.category)} · ${Number(item.performance)||0} power</span><small>${practiceName({name:item.desc || ''})}</small></div><div class="practice-item-actions"><span>$${formatMoney(practiceItemPrice(item))}</span><button type="button" title="${fullAction}" aria-label="${fullAction}: ${practiceName(item)}" class="small practice-use-button${selected?' practice-equipped':''}" data-practice-use="${item.id}" data-practice-group="${encodeURIComponent(group)}" data-practice-family="${encodeURIComponent(family)}"><span class="practice-use-full">${fullAction}</span><span class="practice-use-compact">${compactAction}</span></button></div></article>`;
  }).join('')}</div>`;
}
function practiceRenderTree(){
  const tree=$('practiceTree'); if(!tree) return;
  const model=practiceBranchModel();
  if(!model.length){ tree.innerHTML=`<div class="practice-empty">${practiceLang({ru:'В этой категории пока нет деталей.',en:'No components are available in this category yet.'})}</div>`; return; }
  tree.innerHTML=model.map(branch=>{
    const children=branch.children;
    const opened=(practiceOpenFamilies.get(branch.group)||[]).filter(family=>children.includes(family));
    const activeGroup=practiceLastInteraction?.group===branch.group;
    return `<section class="practice-branch${activeGroup?' last-interacted-branch':''}" data-practice-branch="${encodeURIComponent(branch.group)}">
      <div class="practice-node practice-root-node"><span>${practiceRootDisplay(branch.group)}</span></div>
      <div class="practice-children${children.length>3?' many-families':''}" data-family-count="${children.length}" data-open-count="${opened.length}" style="--practice-family-count:${children.length};--practice-open-count:${Math.max(1,opened.length)}">
        ${children.map(family=>{
          const selected=opened.includes(family);
          const active=practiceLastInteraction?.group===branch.group&&practiceLastInteraction?.family===family;
          return `<div class="practice-family-column${active?' last-interacted':''}"><button type="button" class="practice-node practice-series-node${selected?' selected':''}" data-practice-series="${encodeURIComponent(branch.group)}" data-practice-family="${encodeURIComponent(family)}" aria-expanded="${selected?'true':'false'}"><span>${family}</span></button>${selected?practiceInlineItemCards(branch.group,family,children.length):''}</div>`;
        }).join('')}
      </div>
    </section>`;
  }).join('');
  tree.querySelectorAll('[data-practice-series]').forEach(btn=>btn.addEventListener('click',()=>{
    const next={group:decodeURIComponent(btn.dataset.practiceSeries),family:decodeURIComponent(btn.dataset.practiceFamily)};
    practiceLastInteraction={...next,itemId:null};
    practiceSetFamilyOpen(next.group,next.family);
    practiceRenderTree();
  }));
  tree.querySelectorAll('[data-practice-use]').forEach(btn=>btn.addEventListener('click',()=>{
    const group=decodeURIComponent(btn.dataset.practiceGroup||'');
    const family=decodeURIComponent(btn.dataset.practiceFamily||'');
    practiceLastInteraction={group,family,itemId:btn.dataset.practiceUse};
    practiceEquip(btn.dataset.practiceUse);
  }));
}
function practiceRenderItems(){
  // Component lists now expand directly beneath the selected series node in practiceRenderTree().
  const wrap=$('practiceItems');
  if(wrap){wrap.classList.add('hidden');wrap.innerHTML='';}
}
function practiceEquip(itemId){
  const item=itemById(itemId); if(!item) return;
  practiceBuild[item.category]=item.id;
  practiceSaveBuild();
  practiceRenderBuild();
  practiceRenderItems();
  practiceRenderTree();
}
function practiceGetPartSuggestions(value){
  const query=practiceNormalizeSearch(value);
  if(query.length<2) return [];
  return practiceAllItems().map(item=>{
    const name=practiceNormalizeSearch(item.name);
    const id=practiceNormalizeSearch(item.id.replace(/^gpu-|^cpu-|^ram-|^motherboard-|^storage-|^psu-|^cooling-|^case-|^os-/,''));
    let score=0;
    if(name===query||id===query) score=130;
    else if(name.startsWith(query)||id.startsWith(query)) score=112;
    else if(name.includes(query)||id.includes(query)) score=94;
    else {
      const words=String(item.name+' '+item.id).toLowerCase().split(/[^a-z0-9а-яё]+/i).filter(Boolean);
      if(words.some(word=>practiceNormalizeSearch(word).startsWith(query))) score=86;
      else if(query.length>=4 && words.some(word=>{
        const normalized=practiceNormalizeSearch(word);
        return Math.abs(normalized.length-query.length)<=1 && practiceLevenshtein(query,normalized)<=1;
      })) score=74;
    }
    return {item,score};
  }).filter(entry=>entry.score>=72)
    .sort((a,b)=>b.score-a.score||(Number(a.item.performance)||0)-(Number(b.item.performance)||0))
    .slice(0,8).map(entry=>entry.item);
}
function practiceRenderPartSuggestions(){
  const input=$('practicePartSearch'),list=$('practicePartSuggestions');
  if(!input||!list) return [];
  const items=practiceGetPartSuggestions(input.value);
  list.innerHTML=items.map((item,index)=>`<button type="button" class="practice-part-suggestion${index===0?' active':''}" role="option" aria-selected="${index===0?'true':'false'}" data-practice-part-id="${item.id}"><span><b>${practiceName(item)}</b><small>${practiceLabel(item.category)} · ${Number(item.performance)||0} power</small></span><em>$${formatMoney(practiceItemPrice(item))}</em></button>`).join('');
  list.hidden=!items.length;
  return items;
}
function practiceShowEquipToast(item){
  const toast=$('practiceEquipToast'),title=$('practiceEquipToastTitle'),name=$('practiceEquipToastName');
  if(!toast||!item) return;
  if(practiceEquipToastTimer) clearTimeout(practiceEquipToastTimer);
  if(title) title.textContent=practiceLang({ru:'Деталь успешно установлена',en:'Component equipped successfully'});
  if(name) name.textContent=practiceName(item);
  toast.classList.remove('hidden');
  requestAnimationFrame(()=>toast.classList.add('show'));
  practiceEquipToastTimer=setTimeout(()=>{
    toast.classList.remove('show');
    setTimeout(()=>toast.classList.add('hidden'),240);
    practiceEquipToastTimer=null;
  },5000);
}
function practiceChoosePartSuggestion(id){
  const item=itemById(id);
  const input=$('practicePartSearch'),list=$('practicePartSuggestions');
  if(!item||!input) return;
  input.value=item.name;
  if(list){list.hidden=true;list.innerHTML='';}
  practiceCategory=item.category;
  practiceOpenFamilies=new Map();
  const group=item.group||'';
  const family=practiceFamilyForItem(item);
  if(group&&family) practiceOpenFamilies.set(group,[family]);
  practiceLastInteraction={group,family,itemId:item.id};
  practiceEquip(item.id);
  practiceRenderCategories();
  practiceShowEquipToast(item);
}
function practiceInitPartSearch(){
  const input=$('practicePartSearch'),list=$('practicePartSuggestions');
  if(!input||!list||input.dataset.bound==='1') return;
  input.dataset.bound='1';
  input.addEventListener('input',practiceRenderPartSuggestions);
  input.addEventListener('keydown',event=>{
    const options=[...list.querySelectorAll('[data-practice-part-id]')];
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      if(!options.length) return;
      event.preventDefault();
      const current=options.findIndex(option=>option.classList.contains('active'));
      const next=event.key==='ArrowDown'?(current+1)%options.length:(current<=0?options.length-1:current-1);
      options.forEach((option,index)=>{option.classList.toggle('active',index===next);option.setAttribute('aria-selected',index===next?'true':'false');});
    }else if(event.key==='Enter'){
      const active=options.find(option=>option.classList.contains('active'))||options[0];
      if(active){event.preventDefault();practiceChoosePartSuggestion(active.dataset.practicePartId);}
    }else if(event.key==='Escape') list.hidden=true;
  });
  list.addEventListener('mousedown',event=>event.preventDefault());
  list.addEventListener('pointerdown',event=>event.preventDefault());
  list.addEventListener('click',event=>{
    const button=event.target.closest('[data-practice-part-id]');
    if(button) practiceChoosePartSuggestion(button.dataset.practicePartId);
  });
  input.addEventListener('blur',()=>setTimeout(()=>{list.hidden=true;},130));
}
function practiceClearBuild(){
  practiceBuild=Object.fromEntries(PRACTICE_CATEGORIES.map(c=>[c,null]));
  practiceSaveBuild(); practiceRender();
}
function practiceCompatibility(build){
  const items=Object.fromEntries(PRACTICE_CATEGORIES.map(c=>[c,itemById(build?.[c])]));
  let checks=0, passed=0;
  const need=['CPU','Motherboard','RAM','Storage','PSU','Cooling','Case'];
  need.forEach(c=>{checks++; if(items[c]) passed++;});
  if(items.CPU && items.Motherboard){ checks++; passed += partPlatform(items.CPU)===motherboardSpec(items.Motherboard)?.platform ? 1:0; }
  if(items.RAM && items.Motherboard){ checks++; passed += ramType(items.RAM)===motherboardSpec(items.Motherboard)?.ramType && ramCapacityGb(items.RAM)<=Number(motherboardSpec(items.Motherboard)?.maxRamGb||Infinity) ? 1:0; }
  if(items.GPU && items.PSU && isDiscreteGpu(items.GPU)){ checks++; passed += numericWatts(items.PSU)>=gpuRecommendedPsu(items.GPU) ? 1:0; }
  if(items.CPU && items.Cooling){ checks++; passed += coolingCapacity(items.Cooling)>=cpuTdp(items.CPU) ? 1:0; }
  if(items.OS){ checks++; passed++; }
  if(items.GPU || items.CPU){ checks++; passed++; }
  const percent=checks ? Math.round((passed/checks)*100) : 0;
  const labels=[];
  if(items.CPU&&items.Motherboard&&partPlatform(items.CPU)!==motherboardSpec(items.Motherboard)?.platform) labels.push(practiceLang({ru:'CPU и плата используют разные платформы.',en:'CPU and motherboard use different platforms.'}));
  if(items.RAM&&items.Motherboard&&(ramType(items.RAM)!==motherboardSpec(items.Motherboard)?.ramType || ramCapacityGb(items.RAM)>Number(motherboardSpec(items.Motherboard)?.maxRamGb||Infinity))) labels.push(practiceLang({ru:'RAM не подходит плате.',en:'RAM does not match the motherboard.'}));
  if(items.GPU&&items.PSU&&isDiscreteGpu(items.GPU)&&numericWatts(items.PSU)<gpuRecommendedPsu(items.GPU)) labels.push(practiceLang({ru:'БП слаб для видеокарты.',en:'The PSU is too weak for the GPU.'}));
  if(items.CPU&&items.Cooling&&coolingCapacity(items.Cooling)<cpuTdp(items.CPU)) labels.push(practiceLang({ru:'Охлаждение слабее требований CPU.',en:'Cooling is below the CPU requirement.'}));
  return {percent, issues:labels};
}
function practiceBuildPower(){
  return PRACTICE_CATEGORIES.reduce((sum,c)=>{const item=itemById(practiceBuild?.[c]); return sum+(item?Number(effectiveItemPerformance(item))||0:0);},0);
}
function practiceBuildCost(){
  return PRACTICE_CATEGORIES.reduce((sum,c)=>sum+practiceItemPrice(itemById(practiceBuild?.[c])),0);
}
function practiceRenderBuild(){
  const power=$('practicePower'), compat=$('practiceCompatibility'), cost=$('practiceCost'), slots=$('practiceBuildSlots');
  if(!power||!compat||!cost||!slots) return;
  const p=practiceBuildPower(), c=practiceCompatibility(practiceBuild), price=practiceBuildCost();
  power.textContent=String(Math.round(p));
  compat.textContent=`${c.percent}%`;
  compat.classList.toggle('good',c.percent>=90);
  compat.classList.toggle('warn',c.percent>=60&&c.percent<90);
  compat.classList.toggle('bad',c.percent<60);
  cost.textContent=`$${formatMoney(price)}`;
  const costLabel=$('practiceCostLabel'); if(costLabel) costLabel.textContent=practiceLang({ru:'Рыночная оценка (USD)',en:'Market estimate (USD)'});
  slots.innerHTML=PRACTICE_CATEGORIES.map(cat=>{
    const item=itemById(practiceBuild?.[cat]);
    return `<button type="button" class="practice-build-slot${item?' filled':''}" data-practice-slot="${cat}"><span>${practiceLabel(cat)}</span><b>${practiceName(item)}</b><small>${item?`$${formatMoney(practiceItemPrice(item))}`:practiceLang({ru:'Не выбрано',en:'Not selected'})}</small><i aria-hidden="true">×</i></button>`;
  }).join('');
  slots.querySelectorAll('[data-practice-slot]').forEach(btn=>btn.addEventListener('click',()=>{
    const c=btn.dataset.practiceSlot;
    if(!practiceBuild[c]){practiceCategory=c;practiceOpenFamilies=new Map();practiceLastInteraction=null;practiceRender();return;}
    practiceBuild[c]=null;practiceSaveBuild();practiceRender();
  }));
  const issues=$('practiceCompatibilityIssues');
  if(issues) issues.innerHTML=c.issues.length?`<div class="practice-compat-issues">${c.issues.map(x=>`<span>⚠ ${x}</span>`).join('')}</div>`:'';
}
function practiceNormalizeSearch(value){
  return String(value||'').toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9а-яё]+/gi,'');
}
function practiceLevenshtein(a,b){
  if(a===b) return 0;
  if(!a.length) return b.length;
  if(!b.length) return a.length;
  let prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const next=[i];
    for(let j=1;j<=b.length;j++) next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    prev=next;
  }
  return prev[b.length];
}
function practiceSuggestionCatalog(){
  const entries=PRACTICE_GAMES.map(([id,name])=>({kind:'game',id,name,aliases:[]}));
  PRACTICE_PROGRAMS.forEach(([id,name])=>entries.push({kind:'program',id,name,aliases:[]}));
  for(const [alias,id] of practiceAliasMap){
    const entry=entries.find(item=>item.kind==='game'&&item.id===id);
    if(entry) entry.aliases.push(alias);
  }
  return entries;
}
function practiceSuggestionScore(query,entry){
  const q=practiceNormalizeSearch(query);
  if(!q) return 0;
  const candidates=[entry.name,...entry.aliases].map(practiceNormalizeSearch).filter(Boolean);
  let best=0;
  for(const candidate of candidates){
    if(candidate===q) best=Math.max(best,120);
    else if(candidate.startsWith(q)) best=Math.max(best,105-Math.min(15,candidate.length-q.length)*.15);
    else if(candidate.includes(q)) best=Math.max(best,88-Math.min(20,candidate.indexOf(q))*.3);
    else if(q.length>=2){
      const tokens=String(entry.name+' '+entry.aliases.join(' ')).toLocaleLowerCase().split(/[^a-z0-9а-яё]+/i).filter(Boolean);
      for(const token of tokens){
        const normalized=practiceNormalizeSearch(token);
        if(normalized.startsWith(q)) best=Math.max(best,96);
        else if(normalized.length>=q.length && normalized.length<=q.length+2){
          const distance=practiceLevenshtein(q,normalized);
          if(distance<=1) best=Math.max(best,76-distance*10);
        }
      }
    }
  }
  return best;
}
function practiceGetFpsSuggestions(value){
  const query=String(value||'').trim();
  if(practiceNormalizeSearch(query).length<2) return [];
  return practiceSuggestionCatalog().map(entry=>({...entry,score:practiceSuggestionScore(query,entry)}))
    .filter(entry=>entry.score>=72)
    .sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name))
    .slice(0,6);
}
function practiceRenderFpsSuggestions(){
  const input=$('practiceFpsInput'), list=$('practiceFpsSuggestions');
  if(!input||!list) return [];
  const entries=practiceGetFpsSuggestions(input.value);
  list.innerHTML=entries.map((entry,index)=>`<button type="button" class="practice-fps-suggestion${index===0?' active':''}" role="option" aria-selected="${index===0?'true':'false'}" data-practice-suggestion-kind="${entry.kind}" data-practice-suggestion-id="${entry.id}"><span>${entry.name}</span><small>${entry.kind==='game'?practiceLang({ru:'Игра',en:'Game'}):practiceLang({ru:'Программа',en:'Application'})}</small></button>`).join('');
  list.hidden=!entries.length;
  return entries;
}
function practiceChooseFpsSuggestion(kind,id){
  const entry=practiceSuggestionCatalog().find(item=>item.kind===kind&&item.id===id);
  const input=$('practiceFpsInput'), list=$('practiceFpsSuggestions');
  if(!entry||!input) return;
  input.value=entry.name;
  if(list){list.hidden=true;list.innerHTML='';}
  practiceRunFps();
}
function practiceHandleFpsKeydown(event){
  const list=$('practiceFpsSuggestions');
  const options=[...(list?.querySelectorAll('[data-practice-suggestion-id]')||[])];
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){
    if(!options.length) return;
    event.preventDefault();
    const current=options.findIndex(option=>option.classList.contains('active'));
    const next=event.key==='ArrowDown'?(current+1)%options.length:(current<=0?options.length-1:current-1);
    options.forEach((option,index)=>{option.classList.toggle('active',index===next);option.setAttribute('aria-selected',index===next?'true':'false');});
    return;
  }
  if(event.key==='Enter'){
    const active=options.find(option=>option.classList.contains('active'));
    if(active){event.preventDefault();practiceChooseFpsSuggestion(active.dataset.practiceSuggestionKind,active.dataset.practiceSuggestionId);}
    else practiceRunFps();
  }else if(event.key==='Escape'&&list){list.hidden=true;}
}
function practiceInitFpsSuggestions(){
  practiceInitGameModal();
  const input=$('practiceFpsInput'),list=$('practiceFpsSuggestions');
  if(!input||!list||input.dataset.suggestionsReady==='1') return;
  input.dataset.suggestionsReady='1';
  input.addEventListener('input',practiceRenderFpsSuggestions);
  input.addEventListener('keydown',practiceHandleFpsKeydown);
  list.addEventListener('mousedown',event=>event.preventDefault());
  list.addEventListener('pointerdown',event=>event.preventDefault());
  list.addEventListener('click',event=>{
    const button=event.target.closest('[data-practice-suggestion-id]');
    if(button) practiceChooseFpsSuggestion(button.dataset.practiceSuggestionKind,button.dataset.practiceSuggestionId);
  });
  input.addEventListener('blur',()=>{setTimeout(()=>{if(list)list.hidden=true;},120);});
}
function practiceFindQuery(value){
  const raw=String(value||'').trim().toLowerCase();
  if(!raw) return null;
  if(practiceGameMap.has(raw)) return {kind:'game',...practiceGameMap.get(raw)};
  if(practiceAliasMap.has(raw)){ const id=practiceAliasMap.get(raw); return {kind:'game',...practiceGameMap.get(id)}; }
  for(const entry of PRACTICE_GAMES){ if(entry[1].toLowerCase().includes(raw) || raw.includes(entry[1].toLowerCase())) return {kind:'game',...practiceGameMap.get(entry[0])}; }
  for(const [id,name] of PRACTICE_PROGRAMS){ if(name.toLowerCase().includes(raw)||raw.includes(name.toLowerCase())||id===raw) return {kind:'program',id,name}; }
  return {kind:'unknown',name:value};
}
function practiceHasDiscreteGpu(gpu){
  if(!gpu || gpu.category!=='GPU') return false;
  const id=String(gpu.id||'').toLowerCase(), name=String(gpu.name||'').toLowerCase();
  return !id.startsWith('starter-') && !/integrated|встроенн/.test(name);
}
function practiceGpuTechnology(gpu){
  if(!practiceHasDiscreteGpu(gpu)) return 'integrated';
  const id=String(gpu.id||'').toLowerCase(), name=String(gpu.name||'').toLowerCase();
  if(id.includes('gpu-rtx') || /geforce\s+rtx/.test(name)) return 'rtx';
  if(id.includes('gpu-arc') || /intel\s+arc/.test(name)) return 'arc';
  return 'other';
}
// Approximate integrated-GPU tiers for CPUs in the catalogue. An explicit null
// means the CPU has no iGPU and needs a discrete graphics card to render games.
function practiceIntegratedGraphicsScore(cpu){
  if(!cpu || cpu.category!=='CPU') return null;
  const id=String(cpu.id||'').toLowerCase();
  const profiles={
    'cpu-j2900':1.5,
    'cpu-cel-g5905':2.1, 'cpu-cel-g6900':2.8,
    'cpu-pentium-g6400':2.8, 'cpu-pentium-g7400':3.4,
    'cpu-i3-10100':3.4,
    'cpu-i5-14600k':6.2,
    'cpu-i7-10700k':3.8, 'cpu-i7-12700k':5.5, 'cpu-i7-13700k':6.1, 'cpu-i7-14700k':6.3,
    'cpu-i9-11900k':4.0, 'cpu-i9-12900k':5.8, 'cpu-i9-13900k':6.2, 'cpu-i9-14900k':6.4,
    'cpu-ultra5-245k':8.0, 'cpu-ultra7-265k':8.5, 'cpu-ultra9-285k':8.7,
    'cpu-xeon-e-2388g':4.5, 'cpu-xeon-w-1290p':3.8,
    'cpu-r5-7600':3.3, 'cpu-r5-9600x':3.5,
    'cpu-r7-7800x3d':3.3, 'cpu-r7-9700x':3.6,
    'cpu-r9-7900x':3.5, 'cpu-r9-7950x':3.5, 'cpu-r9-9950x':3.7, 'cpu-r9-9950x3d':3.7
  };
  return Object.prototype.hasOwnProperty.call(profiles,id) ? profiles[id] : null;
}
function practiceGraphicsDevice(cpu,gpu){
  if(practiceHasDiscreteGpu(gpu)) return {type:'discrete',score:Math.max(0,Number(effectiveItemPerformance(gpu))||0)};
  const integratedScore=practiceIntegratedGraphicsScore(cpu);
  if(integratedScore!==null) return {type:'integrated',score:integratedScore};
  return {type:'none',score:0};
}
function practiceUpscalerFactor(key,mode,game,resolutionKey){
  const gain=Number(PRACTICE_UPSCALER_GAINS[key]?.[mode]);
  if(!Number.isFinite(gain) || gain<=1) return 1;
  const gpuBoundShare=Math.max(.15,Math.min(.95,Number(game?.gpuWeight)||.5));
  const resolutionBoost={'720p':.78,'1080p':1,'1440p':1.07,'2160p':1.12}[resolutionKey]||1;
  return 1+(gain-1)*gpuBoundShare*resolutionBoost;
}
function practiceGameCapabilities(game){
  return PRACTICE_GAME_CAPABILITIES[game?.id] || {resolutions:['720p','1080p'],upscalers:[]};
}
function practiceGameUpscalerList(game){
  const cpu=itemById(practiceBuild?.CPU), gpu=itemById(practiceBuild?.GPU);
  if(practiceGraphicsDevice(cpu,gpu).type==='none') return [];
  const supported=practiceGameCapabilities(game).upscalers||[], technology=practiceGpuTechnology(gpu);
  const list=[];
  if(supported.includes('fsr')) list.push('fsr');
  if(technology==='rtx' && supported.includes('dlss')) list.push('dlss');
  if(technology==='arc' && supported.includes('xess')) list.push('xess');
  return list;
}
function practiceRenderGameSettings(game){
  const host=$('practiceGameSettings');
  if(!host) return;
  const language=currentLanguage()==='ru'?'ru':'en';
  const capabilities=practiceGameCapabilities(game);
  const resolutions=(capabilities.resolutions||[]).filter(key=>PRACTICE_RESOLUTION_OPTIONS[key]);
  if(!resolutions.length){host.innerHTML='';return;}
  if(!resolutions.includes(practiceGameSettings.resolution)) practiceGameSettings.resolution=resolutions.includes('1080p')?'1080p':resolutions[0];
  const labels={
    resolution:{ru:'Разрешение',en:'Resolution'},
    quality:{ru:'Качество графики',en:'Graphics quality'},
    fsr:{ru:'AMD FSR',en:'AMD FSR'},
    dlss:{ru:'NVIDIA DLSS',en:'NVIDIA DLSS'},
    xess:{ru:'Intel XeSS',en:'Intel XeSS'}
  };
  const selectHtml=(key,options)=>{
    const value=practiceGameSettings[key]||'off';
    return `<label class="practice-game-setting"><span>${labels[key][language]}</span><select data-practice-game-setting="${key}">${options.map(option=>`<option value="${option.value}"${value===option.value?' selected':''}>${option.label}</option>`).join('')}</select></label>`;
  };
  const resolutionOptions=resolutions.map(key=>({value:key,label:PRACTICE_RESOLUTION_OPTIONS[key].label[language]}));
  const qualityOptions=Object.entries(PRACTICE_GRAPHICS_QUALITY_OPTIONS).map(([value,item])=>({value,label:item.label[language]}));
  const controls=[selectHtml('resolution',resolutionOptions),selectHtml('quality',qualityOptions)];
  practiceGameUpscalerList(game).forEach(key=>{
    const opts=Object.entries(PRACTICE_UPSCALER_OPTIONS).map(([value,item])=>({value,label:item.label[language]}));
    controls.push(selectHtml(key,opts));
  });
  host.innerHTML=`<div class="practice-game-settings-grid">${controls.join('')}</div>`;
  host.querySelectorAll('[data-practice-game-setting]').forEach(select=>select.addEventListener('change',()=>{
    const key=select.dataset.practiceGameSetting;
    practiceGameSettings[key]=select.value;
    if(['fsr','dlss','xess'].includes(key)&&select.value!=='off'){
      ['fsr','dlss','xess'].forEach(other=>{if(other!==key) practiceGameSettings[other]='off';});
    }
    practiceRenderGameSettings(practiceSelectedGame);
    practiceRecalculateGameModal();
  }));
}
function practiceFpsEstimate(game,settings={}){
  const cpu=itemById(practiceBuild?.CPU), gpu=itemById(practiceBuild?.GPU), ram=itemById(practiceBuild?.RAM);
  if(!cpu || game?.pcAvailable===false) return null;
  const graphics=practiceGraphicsDevice(cpu,gpu);
  // A CPU with no iGPU and an empty/placeholder GPU slot cannot render frames.
  // Return zero so the UI uses the red <10 floor, and explain the hardware limit.
  if(graphics.type==='none') return 0;
  const cpuPerf=Math.max(0,Number(effectiveItemPerformance(cpu))||0);
  // Catalog values are relative indices, not percentages. Do not floor weak
  // CPUs/GPUs at an arbitrary midrange value: that exaggerated low-end results.
  const cpuFactor=Math.min(1.85,Math.max(.20,Math.pow(Math.max(.01,cpuPerf)/45,.48)));
  const gpuFactor=graphics.type==='discrete'
    ? Math.min(2.65,Math.max(.07,Math.pow(Math.max(.01,graphics.score)/32,.76)))
    : Math.min(.55,Math.max(.045,Math.pow(Math.max(.01,graphics.score)/32,.76)*.92));
  const ramGb=ram?ramCapacityGb(ram):0;
  const ramFactor=ramGb>=32?1.04:ramGb>=16?1:ramGb>=8?.84:.72;
  // Weighted geometric scaling behaves closer to a bottleneck model than a linear average:
  // a strong CPU cannot artificially compensate for a very weak GPU in a GPU-heavy game.
  // The exponents are the game's relative CPU/GPU sensitivity and sum to one in this catalogue.
  const gpuWeight=Math.max(0,Number(game.gpuWeight)||0);
  const cpuWeight=Math.max(0,Number(game.cpuWeight)||0);
  const weightTotal=gpuWeight+cpuWeight||1;
  const gpuShare=gpuWeight/weightTotal, cpuShare=cpuWeight/weightTotal;
  const componentScale=Math.pow(Math.max(.001,gpuFactor),gpuShare)*Math.pow(Math.max(.001,cpuFactor),cpuShare);
  let fps=Number(game.base||0)*componentScale*ramFactor;

  // Resolution scaling is GPU-weighted. The integrated-GPU path uses the same
  // pixel-load curve but starts from its much smaller graphics tier.
  const resolutionKey=settings.resolution||'1080p';
  const resolution=PRACTICE_RESOLUTION_OPTIONS[resolutionKey]||PRACTICE_RESOLUTION_OPTIONS['1080p'];
  const pixelRatio=(1920*1080)/(resolution.width*resolution.height);
  const gpuResolutionScale=Math.pow(pixelRatio,.70);
  const resolutionScale=gpuResolutionScale*game.gpuWeight+game.cpuWeight;
  fps*=resolutionScale;

  // Graphic quality preset changes the estimated GPU/CPU workload instead of being display-only.
  const qualityKey=settings.quality||'high';
  fps*=Number(PRACTICE_GRAPHICS_QUALITY_FACTORS[qualityKey])||1;

  const upscaler=practiceGameUpscalerList(game).find(key=>(settings[key]||'off')!=='off');
  if(upscaler){
    const mode=settings[upscaler]||'off';
    fps*=practiceUpscalerFactor(upscaler,mode,game,resolutionKey);
  }

  // Small system-compatibility penalty; do not scale FPS by the checklist score.
  const compatibility=practiceCompatibility(practiceBuild).percent;
  if(compatibility<60) fps*=.94;
  else if(compatibility<90) fps*=.98;

  if(game.fpsCap) fps=Math.min(Number(game.fpsCap),fps);
  return Math.max(0,Math.round(fps));
}
function practiceFpsDisplay(game,settings={}){
  const estimate=practiceFpsEstimate(game,settings);
  if(estimate===null) return null;
  if(estimate<10) return '<10';
  const low=Math.max(10,Math.floor(estimate*.95));
  const high=Math.max(low+1,Math.ceil(estimate*1.05));
  return `${low}–${high}`;
}
function practiceRecalculateGameModal(){
  const game=practiceSelectedGame;
  if(!game) return;
  const fpsValue=$('practiceGameFps'),fpsNote=$('practiceGameFpsNote'),fpsLabel=$('practiceGameFpsLabel');
  const disclaimer=$('practiceGameDisclaimer');
  const language=currentLanguage()==='ru'?'ru':'en';
  const resolution=PRACTICE_RESOLUTION_OPTIONS[practiceGameSettings.resolution||'1080p'];
  if(fpsLabel) fpsLabel.textContent=practiceLang({ru:`FPS · ${resolution?.label.ru||'1080p'}`,en:`FPS · ${resolution?.label.en||'1080p'}`});
  if(game.pcAvailable===false){
    if(fpsValue){fpsValue.textContent='—';fpsValue.classList.remove('is-critical');}
    if(fpsNote) fpsNote.textContent=practiceLang({ru:'Оценка FPS для ПК недоступна: у игры пока нет выпущенной версии для ПК.',en:'PC FPS is unavailable because the game does not have a released PC version.'});
    return;
  }
  const estimate=practiceFpsEstimate(game,practiceGameSettings);
  const display=practiceFpsDisplay(game,practiceGameSettings);
  const compat=practiceCompatibility(practiceBuild).percent;
  const cpu=itemById(practiceBuild?.CPU), gpu=itemById(practiceBuild?.GPU);
  const graphics=practiceGraphicsDevice(cpu,gpu);
  if(estimate===null){
    if(fpsValue){fpsValue.textContent='—';fpsValue.classList.remove('is-critical');}
    if(fpsNote) fpsNote.textContent=practiceLang({ru:'Для расчёта FPS установи процессор (CPU).',en:'Install a processor (CPU) to estimate FPS.'});
  }else{
    const isCritical=estimate<10;
    if(fpsValue){fpsValue.textContent=isCritical?'<10':`${display} FPS`;fpsValue.classList.toggle('is-critical',isCritical);}
    const selected=[];
    ['fsr','dlss','xess'].forEach(key=>{const value=practiceGameSettings[key]||'off';if(value!=='off'&&PRACTICE_UPSCALER_OPTIONS[value])selected.push(`${key.toUpperCase()} ${PRACTICE_UPSCALER_OPTIONS[value].label[language]}`);});
    const settingsText=selected.length?selected.join(' · '):practiceLang({ru:'апскейлинг выключен',en:'upscaling off'});
    let graphicsNote='';
    if(graphics.type==='integrated') graphicsNote=practiceLang({ru:' Расчёт по встроенной графике процессора, заметно медленнее дискретной видеокарты.',en:' Estimated with the CPU integrated graphics, substantially slower than a discrete GPU.'});
    if(graphics.type==='none') graphicsNote=practiceLang({ru:' Видеокарты нет, и у этого процессора нет встроенной графики: компьютер не сможет выводить изображение. <10 здесь означает отсутствие графического устройства, а не измеренный FPS.',en:' No graphics card is installed and this CPU has no integrated GPU, so the PC cannot output an image. <10 indicates no graphics device, not measured FPS.'});
    if(fpsNote){
      const qualityLabel=PRACTICE_GRAPHICS_QUALITY_OPTIONS[practiceGameSettings.quality||'high']?.label[language]||'High';
      fpsNote.textContent=practiceLang({ru:`Оценка для текущей сборки: ${resolution?.label.ru||'1080p'} · ${qualityLabel} · ${settingsText}. Совместимость сборки: ${compat}%.`,en:`Estimate for this build: ${resolution?.label.en||'1080p'} · ${qualityLabel} · ${settingsText}. Build compatibility: ${compat}%.`})+graphicsNote;
      if(game.id==='terraria') fpsNote.textContent+=practiceLang({ru:' Модель показывает потенциал ПК без внутриигрового лимита кадров. В Terraria стандартное ограничение частоты кадров по умолчанию — 60 FPS.',en:' This model shows PC performance potential without the in-game frame cap. Terraria defaults to a 60 FPS frame-rate cap.'});
    }
  }
  if(disclaimer) disclaimer.textContent=practiceLang({ru:'Ориентировочная оценка, не реальный бенчмарк. Переключатель качества изменяет расчётную нагрузку; опорные значения: Ryzen 5 5600 + GTX 1660 Super; Starfield — около 20 FPS, Cyberpunk 2077 — около 39 FPS в 1080p High Native. Для других игр используются пересмотренные опорные оценки и модель влияния слабого звена CPU/GPU. Не для каждой игры есть независимый тест именно этой связки. Фактический FPS зависит от сцены, патчей, драйверов, настроек и охлаждения.',en:'Estimate, not a live benchmark. The quality preset adjusts modeled rendering load. Reference hardware: Ryzen 5 5600 + GTX 1660 Super; Starfield is around 20 FPS and Cyberpunk 2077 around 39 FPS at 1080p High Native. Other titles use revised per-game reference estimates and weighted CPU/GPU bottleneck scaling; not every title has an independent benchmark for this exact pairing. Actual FPS varies by scene, patches, drivers, settings, and cooling.'});
}
function practiceOpenGameModal(game,compat){
  const modal=$('practiceGameModal');
  if(!modal) return;
  const info=PRACTICE_GAME_INFO[game.id]||{};
  const year=$('practiceGameYear'),genre=$('practiceGameGenre'),platform=$('practiceGamePlatform');
  const title=$('practiceGameModalTitle'),description=$('practiceGameDescription');
  const image=$('practiceGameImage'),fallback=$('practiceGameImageFallback');
  const fallbackTitle=$('practiceGameImageFallbackTitle'),fallbackHint=$('practiceGameImageFallbackHint');
  const closeButton=$('practiceGameCloseBtn');
  const language=currentLanguage()==='ru'?'ru':'en';
  practiceSelectedGame=game;
  const supported=practiceGameCapabilities(game).resolutions||[];
  practiceGameSettings={resolution:supported.includes('1080p')?'1080p':(supported[0]||'1080p'),quality:'high',fsr:'off',dlss:'off',xess:'off'};
  if(fallbackTitle) fallbackTitle.textContent=practiceLang({ru:'ОБЛОЖКА ИГРЫ',en:'GAME ARTWORK'});
  if(fallbackHint) fallbackHint.textContent=practiceLang({ru:'Добавь изображение в папку im',en:'Place an image in the im folder'});
  if(closeButton) closeButton.setAttribute('aria-label',practiceLang({ru:'Закрыть сведения об игре',en:'Close game details'}));
  if(title) title.textContent=game.name;
  if(year) year.textContent=`${practiceLang({ru:'Год выпуска',en:'Release year'})}: ${info.year||'—'}`;
  if(genre) genre.textContent=info.genre?.[language]||practiceLang({ru:'Игра',en:'Game'});
  if(platform) platform.textContent=info.platform?.[language]||'PC';
  if(description) description.textContent=info.description?.[language]||practiceLang({ru:'Описание для этой игры пока не добавлено.',en:'A description for this game has not been added yet.'});

  const settingsHost=$('practiceGameSettings');
  if(game.pcAvailable===false){
    if(settingsHost) settingsHost.innerHTML='';
  }else practiceRenderGameSettings(game);
  practiceRecalculateGameModal();

  if(image&&fallback){
    const candidates=[`im/${game.id}.jpg`,`im/${game.id}.jpeg`,`im/${game.id}.png`,`im/${game.id}.webp`];
    let candidateIndex=0;
    image.alt=practiceLang({ru:`Изображение игры ${game.name}`,en:`${game.name} game artwork`});
    image.classList.add('hidden');
    fallback.classList.remove('hidden');
    image.onerror=()=>{
      if(candidateIndex<candidates.length){image.src=candidates[candidateIndex++];return;}
      image.classList.add('hidden');
      fallback.classList.remove('hidden');
    };
    image.onload=()=>{image.classList.remove('hidden');fallback.classList.add('hidden');};
    image.removeAttribute('src');
    image.src=candidates[candidateIndex++];
  }
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden','false');
  document.body.classList.add('practice-game-modal-open');
  $('practiceGameCloseBtn')?.focus();
}
function practiceCloseGameModal(){
  const modal=$('practiceGameModal');
  if(!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden','true');
  document.body.classList.remove('practice-game-modal-open');
  $('practiceFpsInput')?.focus();
}
function practiceInitGameModal(){
  const modal=$('practiceGameModal');
  if(!modal||modal.dataset.bound==='1') return;
  modal.dataset.bound='1';
  modal.addEventListener('click',event=>{
    if(event.target.closest('[data-practice-game-close]')) practiceCloseGameModal();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!$('practiceGameModal')?.classList.contains('hidden')) practiceCloseGameModal();
  });
}
function practiceRunFps(){
  const input=$('practiceFpsInput'), out=$('practiceFpsResult'); if(!input||!out) return;
  const query=practiceFindQuery(input.value);
  if(!query){out.innerHTML='';return;}
  if(query.kind==='program'){
    const p=practiceProgramScore();
    out.innerHTML=`<div class="practice-fps-program"><b>${query.name}</b><span>${practiceLang({ru:'Это приложение не использует FPS как основной показатель.',en:'This application does not use FPS as its primary performance metric.'})}</span><strong>${practiceLang({ru:'Производительность',en:'Performance'})}: ${p}/100</strong></div>`;
    return;
  }
  if(query.kind==='unknown'){
    out.innerHTML=`<div class="practice-fps-unknown">${practiceLang({ru:'Игра или программа не найдена в базе Practice. Попробуй другое название.',en:'That game or program is not in the Practice database. Try another name.'})}</div>`;
    return;
  }
  const compat=practiceCompatibility(practiceBuild).percent;
  practiceOpenGameModal(query,compat);
}
function practiceProgramScore(){
  const cpu=itemById(practiceBuild?.CPU), gpu=itemById(practiceBuild?.GPU), ram=itemById(practiceBuild?.RAM), s=practiceCompatibility(practiceBuild).percent;
  const raw=(Number(effectiveItemPerformance(cpu))||0)*.42+(Number(effectiveItemPerformance(gpu))||0)*.38+(ram?ramCapacityGb(ram):0)*.35;
  return Math.max(0,Math.min(100,Math.round(raw*.58+s*.42)));
}
function practiceRender(){
  practiceInitPartSearch();
  practiceInitFpsSuggestions();
  practiceRenderCategories();
  const title=$('practiceTreeTitle'), hint=$('practiceTreeHint');
  if(title) title.textContent=practiceCategory==='ALL'?practiceLang({ru:'Все компоненты',en:'All Components'}):practiceLabel(practiceCategory);
  if(hint) hint.textContent=practiceLang({ru:'Нажми производителя, затем серию: список деталей раскроется прямо под ней.',en:'Choose a manufacturer, then a family. Its component list expands right below the selected branch.'});
  practiceRenderTree(); practiceRenderBuild();
  const buildHint=$('practiceBuildHint'); if(buildHint) buildHint.textContent=practiceLang({ru:'Ориентировочные цены реального рынка США в USD на 1 декабря 2026. Это оценки, а не точные котировки магазинов.',en:'Approximate real-world US market prices in USD as of Dec 1, 2026. These are estimates, not live store quotes.'});
  const input=$('practiceFpsInput'); if(input) input.placeholder=practiceLang({ru:'Например: Apex Legends, Minecraft, GTA 5',en:'Example: Apex Legends, Minecraft, GTA V'});
  const fpsHint=$('practiceFpsHint'); if(fpsHint) fpsHint.textContent=practiceLang({ru:'Введите игру или программу. Для игр показан примерный диапазон FPS в 1080p High.',en:'Enter a game or application. Games show an estimated FPS range at 1080p High.'});
  const partSearch=$('practicePartSearch'); if(partSearch) partSearch.placeholder=practiceLang({ru:'Например: Ryzen 5 5600, RTX 4060, 16 GB DDR4',en:'Example: Ryzen 5 5600, RTX 4060, 16 GB DDR4'});
  const partLabel=$('practicePartSearchLabel'); if(partLabel) partLabel.textContent=practiceLang({ru:'🔎 Быстрый поиск комплектующих',en:'🔎 Quick component search'});
}
function openPracticeWorkspace(){
  if(!practiceInitialized){practiceBuild=practiceLoadBuild();practiceInitialized=true;}
  practiceActive=true; practiceCategory='ALL'; practiceOpenFamilies=new Map(); practiceLastInteraction=null;
  $('mainMenuScreen').classList.add('hidden'); $('modeScreen').classList.add('hidden'); $('gameScreen').classList.add('hidden'); $('practiceScreen').classList.remove('hidden');
  setMoneyVisible(false); practiceRender();
}
function closePracticeWorkspace(){
  practiceActive=false; practiceOpenFamilies=new Map(); practiceLastInteraction=null;
  if(practiceEquipToastTimer){clearTimeout(practiceEquipToastTimer);practiceEquipToastTimer=null;}
  const equipToast=$('practiceEquipToast'); if(equipToast){equipToast.classList.remove('show');equipToast.classList.add('hidden');}
  const suggestions=$('practiceFpsSuggestions'); if(suggestions){suggestions.hidden=true;suggestions.innerHTML='';}
  const partSuggestions=$('practicePartSuggestions'); if(partSuggestions){partSuggestions.hidden=true;partSuggestions.innerHTML='';}
  $('practiceScreen')?.classList.add('hidden');
}

