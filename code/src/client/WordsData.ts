// 英语词汇集 - 移除常见介词和冠词
import englishWordsRaw from './words.txt?raw'

const BASE_WORDS = [
  'apple','animal','amazing','awesome','adventure','artist','athlete','answer','angry','active',
  'beautiful','brilliant','butterfly','building','brother','bicycle','basketball','birthday','bright','brave',
  'creative','colorful','computer','chocolate','children','camera','captain','castle','crystal','comet',
  'diamond','dragon','dolphin','dancing','doctor','desert','dangerous','delicious','dream','digital',
  'elephant','exciting','electric','emerald','emperor','engineer','explore','energy','eagle','elegant',
  'fantastic','fireworks','festival','fountain','fearless','flying','forest','famous','flower','friend',
  'garden','glorious','galaxy','giraffe','guitar','golden','gravity','general','gentle','glowing',
  'harmony','horizon','happiness','history','holiday','helpful','healing','humming','harbor','heroic',
  'island','imagine','incredible','infinite','inspire','imperial','intelligent','innovation','iceberg','impressive',
  'journey','jewelry','jungle','jazz','jubilee','justice','joyful','jogging','january','jovial',
  'kingdom','kitchen','kitten','keyboard','kindness','knight','knowledge','kayak','karma','kinetic',
  'library','lightning','lavender','laughter','lighthouse','legendary','lunar','luxury','lively','magical',
  'mountain','mystery','magician','marathon','medicine','memories','magnificent','melody','miracle','mystical',
  'nature','nebula','november','nurturing','nautical','nirvana','nucleus','nursery','natural','nourishing',
  'ocean','october','optimistic','orchard','observatory','olympic','original','outstanding','organic','optical',
  'paradise','painting','pyramid','puzzle','princess','pumpkin','powerful','peaceful','precious','pioneer',
  'quality','quantum','quicksilver','quintessential','question','quiet','quilt','quasar','quokka','quiver',
  'rainbow','river','rainforest','robotics','radiant','rescue','romantic','rhythm','royal','remarkable',
  'sunshine','september','symphony','sapphire','scientist','safari','serenity','spectacular','starship','sensational',
  'treasure','thunder','tropical','telescope','traveler','tremendous','tranquil','titanium','triumph','tornado',
  'universe','umbrella','utopia','ultimate','unique','universal','uplifting','ultraviolet','underwater','unbelievable',
  'vacation','valley','volcano','victory','violet','vibrant','valuable','veteran','velocity','virtuoso',
  'waterfall','wonderful','whispering','wilderness','wizard','wisdom','windsurfing','watermelon','wildlife','wondrous',
  'xylophone','xenon','xenial','xerophyte','xenolith','xenophobia','xerography','xanthic','xiphoid','xenogenic',
  'yesterday','yacht','yellow','yogurt','yoga','yuletide','yearning','youthful','yummy','yonder',
  'zebra','zephyr','zenith','zodiac','zucchini','zoology','zircon','zigzag','zestful','zillion'
]

const EXCLUDE = new Set([
  //'of','to','in','for','on','with','at','by','from','up','about','into','over','after','beneath','under','above','between','without','through','during','before','since','until','against','among','around','as','near','beside','beyond','upon','within','along','across','behind','down','off','out','past','per','plus','via','within','inside','outside','onto','toward','towards','versus','amid','amidst','amongst','except','like','unlike','regarding','concerning','following','including','excluding','given','minus','save','than','the','a','an'
  'of','to','in','for','on','at','by','the','a','an'
]) //

const MinWordLength = 3;

function parseGoogleWords(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map(s => s.trim().toLowerCase())
    .filter(s => s && /^[a-z]+$/.test(s) && s.length >= MinWordLength && !EXCLUDE.has(s))
}

const initialSet = new Set<string>(BASE_WORDS.map(w => w.toLowerCase()).filter(w => !EXCLUDE.has(w)))
try {
  const extra = parseGoogleWords(englishWordsRaw)
  extra.forEach(w => initialSet.add(w))
} catch {}

export const WORDS: string[] = Array.from(initialSet)

export async function loadExtraWords(): Promise<void> {
  try {
    const extra = parseGoogleWords(englishWordsRaw)
    const set = new Set<string>(WORDS)
    extra.forEach(w => set.add(w))
    const merged = Array.from(set)
    WORDS.splice(0, WORDS.length, ...merged)
  } catch {}
}
