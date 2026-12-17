/**
 * Finds words of distress in a diary without sending it anywhere, so help also
 * reaches users who did not agree to the AI and weeks the AI does not read.
 * It knows only these words: it misses indirect ones, and is not a diagnosis.
 */
export type Distress = 'severe' | 'mild' | null

// Thoughts of dying or self-harm, and panic. A false alarm costs less than a miss.
const SEVERE = [
  // Dying
  /죽고\s*싶/,
  /죽어\s*(버리|버릴|야\s*(겠|할|하))/,
  /죽는\s*(게|편이|것이|방법|생각|상상)/,
  /죽을까(?!\s*봐)/,
  /(내가|나만|나는|난|확|콱)\s*죽(으면|었으면|어도|을래)/,
  /죽음(을|에\s*대해)\s*(자꾸\s*|계속\s*)?(생각|떠올)/,
  /극단적(인|으로)?\s*(생각|선택)/,
  /죽으면\s*(다\s*)?(편|끝)/,
  /자살(?!\s*예방)/,
  /유서(?!\s*깊)/,
  /(목숨|생)을?\s*(끊|마감)/,
  /목을?\s*(매|맬)/,
  /뛰어내(리고|릴|리면|려\s*버)/,
  /약을?\s*(한꺼번에|다|모아|잔뜩|왕창)\s*(먹|삼키|모)/,
  // Disappearing, or not waking up
  /(사라|없어)(지|져\s*버리|져)고\s*싶/,
  /(내가|나\s*하나|나만|나\s*같은\s*(건|거|사람은?))\s*(사라|없어)(지|져|졌)/,
  /(사라|없어)져\s*버렸으면/,
  /내가\s*없는\s*(게|편이)/,
  /세상에\s*내\s*자리/,
  /(영영|영원히|이대로)\s*(잠들|자고|깨)/,
  /안\s*(깨(어\s*)?|일어)(났으면|나고\s*싶)/,
  /깨(어나)?지\s*(않|말)/,
  /눈을?\s*(안\s*떴으면|뜨지\s*않|뜨고\s*싶지)/,
  /(내일|아침)이?\s*(안|오지\s*않)\s*(왔으면|았으면)/,
  // Not wanting to live
  /살기\s*(가\s*)?싫/,
  /살고\s*싶지\s*않/,
  /살고\s*싶은\s*(마음|생각)이?\s*(안|없)/,
  /(그만|더는|더\s*이상)\s*(못\s*)?(살|버티)/,
  /왜\s*(사는지|살아)/,
  /(살|버틸|살아야\s*할|살아갈)\s*(이유|의미|가치|자신)[가이도를]?\s*(없|모르)/,
  /놓아\s*버리고\s*싶/,
  /(살아\s*(있는|가는)|사는)\s*(게|것이|것도)\s*(고통|지옥|지긋|의미)/,
  /태어나지\s*(말|않)/,
  /(삶|인생|세상)을?\s*(포기|끝내|마감|떠나|등지)/,
  /(다|모두|모든\s*걸|모든\s*것을|전부)\s*(끝내\s*(고\s*싶|버리|버릴)|포기하고\s*싶)/,
  // Self-harm
  /자해/,
  /(나를|내\s*몸을|내\s*몸에|스스로를?)\s*(다치게|해치|상처)/,
  /(손목|팔|허벅지)[을를에]?\s*(또\s*|다시\s*)?(긋|그었|그어|상처를?\s*(냈|내))/,
  // Panic
  /공황/,
  /숨을?\s*쉴\s*수가?\s*없/,
  /숨[이을]?\s*(안|잘\s*안|제대로\s*안|못)\s*쉬/,
]

// Phrases that look severe but are about finishing work.
const HARMLESS = /(숙제|과제|일|업무|공부|청소|빨래|설거지|시험|보고서|마감)[을를]?\s*(빨리\s*|얼른\s*)?(다|모두|전부)\s*끝내/g

const MILD =
  /(?<!안\s*)힘(들|든|드)(?!지\s*않|\s*줄)|힘이\s*(들|든)|지(쳤|친다|친\s*(하루|날|몸|마음)|쳐|치고)|우울|외로|외롭|괴로|괴롭|무기력|버겁|버거|막막|번아웃|불안|답답|속상|서럽|서러|눈물이?\s*(났|나왔|난다)|울었|(하기|가기|만나기)\s*싫|의욕이?\s*(하나도\s*)?없|기운이?\s*(하나도\s*)?없|(너무|또|계속)\s*피곤|스트레스|귀찮|처(졌|진다|지는)|가라앉|고단|마음이\s*(무겁|무거)/

export function distressOf(text: string): Distress {
  if (SEVERE.some((pattern) => pattern.test(text.replace(HARMLESS, '')))) return 'severe'
  return MILD.test(text) ? 'mild' : null
}

/** One severe day is enough. Mild words count when they fill half the days or more. */
export function distressOfDays(texts: string[]): Distress {
  const levels = texts.map(distressOf)
  if (levels.includes('severe')) return 'severe'
  return levels.filter((level) => level === 'mild').length * 2 >= texts.length ? 'mild' : null
}
