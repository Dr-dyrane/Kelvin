import { findTypeLessons } from './studyDiscovery.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { CHAPTERS } from './syllabus.js';
import { HUMAN_CHAPTERS } from './humanPractice.js';
import { LESSON_WORDS } from './humanLessons.js';
import { REFRIGERANTS } from './refrigerants.js';
import { formatStudyReference } from './studyCopy.js';
import { BASICS_ENTRY, BASICS_TITLE } from './refrigerationBasics.js';
import { PASS_MARK, PER_SECTION, TOTAL } from './universalExam.js';

const a = (id, label, identity, value) => ({ id, label, identity, ...(value ? { value } : {}) });
const nav = {
  next: a('continue','Open my next lesson','chapter'),
  path: a('path','Open Path','chapter'),
  reel: a('reel','Open Reels','reelCollection'),
  chart: a('chart','Open the refrigerant chart','ptTable'),
  pt: a('diagram','Open the P/T walkthrough','pt','pt'),
  lab: a('lab','Open Lab','diagrams'),
  diagrams: a('diagram','Browse the diagrams','diagrams','index'),
  basics: a('diagram','Open refrigeration basics','cycle',BASICS_ENTRY),
  walk: a('diagram','Walk through pages 3–4','cycle','pages34'),
  drill: a('drills','Open Drills','question'),
  quick: a('quick','Start a Quick Round','round'),
  study: a('study','Open My Study','profile'),
  proctor: a('proctor','Open the Core practice test','exam'),
  universal: a('universal','Open Universal practice','exam'),
  settings: a('settings','Open Settings','settings'),
  reminders: a('reminders','Open Reminders','reminders'),
};
const trail = (value, name) => a('trail',`Open the ${name} trail`,'specialties',value);
const label = {core:'Core', type1:'Type I', type2:'Type II', type3:'Type III'};
const rows = [
  ['basics', ['refrigeration basics','basic refrigeration','basics of refrigeration','refrigeration quiz','first quiz','study before class'],
    BASICS_TITLE, 'Follow the cooling loop, read a pressure–temperature example, then try a quick check at each step.', [nav.basics]],
  ['start', ['where do i start','where to start','how do i start','first time','i am new','new here','never touched an ac','new to hvac','getting started','first lesson','how to use kelvin','what should i do','what next','next lesson','continue studying','make a plan','study plan','beginner'],
    'Find your next lesson', null, [nav.next, nav.path]],
  ['short', ['5 minutes','five minutes','5 min','10 minutes','10 min','ten minutes','short on time','quick round','three questions','quick practice','something quick','study in five','short review','quick quiz'],
    'Practice in a few minutes', 'A Quick Round gives you three practice questions. If you miss one, Kelvin gives you a clue and a fresh example to try. Reels work well for a short visual refresher.', [nav.quick, nav.reel]],
  ['review', ['what should i review','review my misses','missed questions','questions i missed','my progress','my study','lessons due','what is due','check my progress','how am i doing','quick memory refresh'],
    'Pick up what needs review', null,[nav.study,nav.drill]],
  ['path', ['what is path','what is the path','path tab','different tabs','how do the tabs work','study trail','navigate the app','lesson list'],
    'Path is your lesson map', 'Work through Core for the shared basics. The trail switcher takes you to Type I, II, or III when you want equipment-specific lessons. Use your next lesson button to pick up where you left off.',[nav.path,nav.next]],
  ['reel', ['what are reels','what is reel','reel tab','study reel','short videos','visual review','short visual','reels','saved reel'],
    'Reels are quick visual refreshers', 'Each Reel gives you one idea to review. Swipe up for the next card, or try a quick check before moving on. Use Path when you want the full lesson in order.',[nav.reel,nav.path]],
  ['chart', ['what is chart','chart tab','refrigerant chart','compare gases','compare refrigerants','find a gas','gas chart','look up a refrigerant'],
    'Chart is for refrigerant lookups', 'Look up a refrigerant’s safety class, use, or pressure group. If you already have a gauge reading and need a temperature, open the pressure–temperature walkthrough.',[nav.chart,nav.pt]],
  ['lab', ['what is lab','lab tab','use the lab','practice with math','experiment','interactive tools','practice tools','hands on','what can i tap'],
    'Lab is where you try it', 'In Path, tap Lab beside the track picker. Change a pressure, follow a cooling loop, or watch how a vacuum reading moves.',[nav.lab,nav.diagrams]],
  ['pt', ['pressure temperature chart','p t chart','how to read pt','read the pt chart','how do i use the p t chart','how to use the p t chart','how do i read the p t chart','how do i use the pt chart','how do i read the pt chart','p t table','pt table','pt chart','gauge reading','pressure to temperature','temperature from pressure'],
    'Read the pressure–temperature chart', 'Use the column for the refrigerant you actually have. Find the pressure, then read across to the corresponding saturation temperature. The walkthrough lets you try a worked example first.',[nav.pt,nav.walk]],
  ['drill', ['how do drills work','what are drills','how to practice','practice questions','answer explanations','exam questions','study questions','drills','drill'],
    'Use Drills for practice and explanations', 'Choose a topic in Drills when you want to answer questions and see feedback as you go. Try the practice test later if you want to check your score without hints.',[nav.drill,nav.proctor]],
  ['exam', ['what is proctor mode','how to take a practice exam','practice test','practice exam','core test','core exam','passing score','pass mark','how many questions','test mode','proctor'],
    'Practice for test day', `Kelvin’s Core practice test has ${PER_SECTION} questions. Universal practice has ${TOTAL} questions across four sections, with a target of ${PASS_MARK} out of ${PER_SECTION} in each. Try Drills first if you want explanations as you go.`,[nav.proctor,nav.universal]],
  ['universal', ['open universal','universal exam','universal practice','what is universal certification','get universal','all four sections'],
    'Universal brings all four sections together', `Study Core and Types I, II, and III. When you’re ready to check all four, Kelvin’s Universal practice exam gives you ${PER_SECTION} questions per section.`,[nav.universal,nav.path]],
  ['settings', ['change appearance','dark mode','light mode','where are settings','font size','exam date','study backup','change settings','settings'],
    'Find your study settings', 'On a phone, tap your avatar to open the Study menu, then choose Settings. That’s where you can change Appearance, set an exam date, or manage your study backup.',[nav.settings]],
  ['reminders', ['notification','notifications','reminder','reminders','send test notification','push test','quiet hours'],
    'Find your reminder controls', 'Open Reminders in Settings to see which notification options are available. The app shows due reviews in My Study even when phone reminders are off.',[nav.reminders,nav.study]],
  ['offline', ['offline','no internet','without internet','no wifi','airplane mode','what can i use offline'],
    'Keep studying without a connection', 'Open Kelvin while online first so the app can save what it needs. Once it’s ready, the Guide uses the lessons and references already in Kelvin. External links and notification delivery still need a connection.',[nav.path,nav.study]],
  ['diagrams', ['show diagrams','browse diagrams','study diagrams','pages 3 and 4','pages 3 4','page 3 and 4','loop to gauges','where are diagrams'],
    'Learn from one picture at a time', 'Start with the pages 3–4 walkthrough: follow heat around the loop, try a pressure lookup, then compare the chart temperature with a pipe reading.',[nav.walk,nav.diagrams]],
  ...Object.entries({type1:['type i','type 1','type one'],type2:['type ii','type 2','type two'],type3:['type iii','type 3','type three']}).map(([id,names]) =>
    [id, names, `Study ${label[id]}`, `Choose ${label[id]} on Path for its equipment lessons in order. You can go straight to an individual lesson or take the next one on that trail.`,[trail(id,label[id])]]),
];
const topicAliases = {
  2:['equipment types','hermetically sealed','sealed at the factory','dorm fridge','mini split','small appliance'],
  4:['test day','what to bring','exam day'],
  5:['how cooling works','cooling cycle','refrigeration cycle','how does ac work','how does an ac work','where does heat go','heat pump cycle'],
  6:['when liquids boil','pressure cooker','saturation pressure','boiling point','saturation temp'],
  7:['read the dials','manifold gauge','gauge manifold set','gauge manifold','blue compound gauge','blue gauge','red gauge','clip on thermometer'],
  8:['get the pipes dry','vacuum pump','remove moisture','evacuation'],
  9:['ozone layer','chlorine monoxide','chlorine','gwp','odp','ozone','ozone depletion potential','global warming potential'],
  10:['flammability','safety class','ashrae standard 34','ashrae','toxicity','lower burning velocity'],
  11:['temperature glide','bubble point','dew point','boiling range','glide'],
  12:['poe oil','polyol ester','oil that drinks water','hygroscopic oil'],
  13:['disposing equipment','refrigerant disposal','lost certification card'],
  14:['refrigerant recovery','recover recycle reclaim','recycle vs reclaim'],
  15:['moisture vs leak','vacuum decay','pressure rises','micron gauge'],
  16:['recovery cylinder','recovery tank','cylinder fill'],
};
const display = (s) => String(s ?? '').trim().slice(0, 160);
const normalize = (s) => display(s).normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase()
  .replace(/\bi['’]m\b/g,'i am').replace(/\bsuper[ -]heat\b/g,'superheat')
  .replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const aliasHits = (query, aliases) => Math.max(0,...aliases.map(normalize).filter(n => n && ` ${query} `.includes(` ${n} `))
  .map(n => (query===n ? 10 : 0) + n.split(' ').length * 3 + Math.min(n.length,36)/36));
const glossary = CHAPTERS.flatMap(ch => (LESSON_WORDS[ch.num] ?? []).map(([term,meaning])=>({ch,term,meaning})));
const lookup = new Map(REFRIGERANTS.map(g => [g.ref.toLowerCase().replace(/[^a-z0-9]/g,''),g]));
const sourceFor = ch => `Kelvin lesson ${ch.num} · ${formatStudyReference(ch.page)}`;
const goLesson = chapter => a('lesson',`Open “${HUMAN_CHAPTERS[chapter.num-1]}”`,'chapter',chapter.id);
const ptCardPrompts = new Set([
  'how do i use the p t chart','how do i use the pt chart','how do i read the p t chart',
  'how do i read the pt chart','how to read a p t chart','how to read a pt chart',
  'make sense of the chart','make sense of the p t chart','make sense of the pt chart',
  'show me the p t chart','show me the pt chart','p t chart','pt chart',
  't p chart','tp chart','temperature pressure chart','how do i use the t p chart',
  'how do i read the t p chart','make sense of the t p chart',
  'pressure temperature chart','how do i read the r 32 p t chart','show me the r 32 p t chart',
]);
const prompts = ['Where do I start?','I have five minutes','How do I use the P/T chart?','What should I review?'];
export const GUIDE_STARTERS = Object.freeze([
  { title:'Find my next step', detail:'Start or pick up where you left off.', prompt:prompts[0], identity:'chapter' },
  { title:'I have five minutes', detail:'Try a quick practice round.', prompt:prompts[1], identity:'round' },
  { title:'Make sense of the chart', detail:'Try a worked pressure lookup.', prompt:prompts[2], identity:'pt' },
]);
export const GUIDE_EXAMPLES = Object.freeze(['What is superheat?', 'What is Lab?', 'Can I study offline?']);

// The Guide can explain the learner's actual study location without reading
// assessment questions or treating the previous text as a new instruction.
// Only stable catalog identifiers are used; all answers remain local.
const labTopics = { pt:6, cycle:5, vac:15, ozone:9, tank:16, rules:2 };
const chapterDiagrams = {2:'machines',5:'cycle',6:'pt',7:'gauges',9:'ozone',10:'safety',11:'blend',14:'recovery',15:'vacuum',16:'cylinders'};
const contextualPrompts = new Set([
  'what am i studying', 'explain this', 'explain this topic', 'explain this lesson',
  'what is this about', 'what does this mean', 'tell me about this', 'whats this',
  'tell me more', 'explain more', 'can you explain more', 'why',
  'can you explain that', 'explain that', 'tell me more about that',
  'what does that mean', 'how does that work', 'simplify that',
  'show me an example', 'show me a diagram', 'can you show me an example',
  'open this lesson', 'open the lesson', 'show me the lesson',
]);
const examplePrompts = new Set(['show me an example','show me a diagram','can you show me an example']);
const lockedPrompts = /\b(?:correct answer|answer key|which option|which choice|whats the answer|what is the answer|give me the answer|solve this exam|exam answer|proctor answer)\b/;

function typeTopic(section, id, detail) {
  const lesson = UNIVERSAL_LESSONS[section]?.lessons.find(item => item.id === id);
  if (!lesson) return null;
  return { kind:'typeLesson', section, lesson, detail };
}
function coreTopic(id) {
  const chapter = CHAPTERS.find(ch => ch.id === id || ch.num === id);
  return chapter ? { kind:'lesson', chapter } : null;
}
function previousTopic(answer) {
  const action = answer?.actions?.find(item => item.id === 'lesson' || item.id === 'typeLesson');
  if (answer?.kind === 'term') {
    const item = glossary.find(row => row.term === answer.title && (action?.value === row.ch.id || row.ch.num === 1));
    if (item) return {kind:'term',...item};
  }
  if (action?.id === 'lesson') return coreTopic(action.value);
  if (action?.id === 'typeLesson') return typeTopic(action.section, action.value, action.detail);
  if (answer?.kind === 'ptCard') return coreTopic(6);
  if (answer?.kind === 'gas') {
    const ref = answer.actions?.find(item => item.id === 'search')?.value;
    const gas = ref && lookup.get(normalize(ref).replace(/ /g,''));
    if (gas) return { kind:'gas', gas };
  }
  return null;
}
function screenTopic(context) {
  if (context.currentView === 'path') {
    if (context.basicsPrimary) return { kind:'basics' };
    if (context.activeTrail === 'core') return context.nextTitle ? coreTopic(context.coreChapter) : null;
    return typeTopic(label[context.activeTrail], context.nextTypeLesson);
  }
  if (context.currentView === 'lab') {
    if (context.labTool === 'compare') return { kind:'chart' };
    return coreTopic(context.labTool === 'figures' ? context.labFigure : labTopics[context.labTool]);
  }
  if (context.currentView === 'chart') return { kind:'chart' };
  if (context.currentView === 'reel') return { kind:'reel' };
  return null;
}
export function getKelvinContextStarter(context = {}) {
  if (context.assessmentLocked) return null;
  const topic = screenTopic(context);
  if (!topic) return null;
  const labels = {basics:'Heat & refrigeration basics', chart:'Refrigerant chart', reel:'Reels', gas:'Refrigerant'};
  const title = topic.chapter ? HUMAN_CHAPTERS[topic.chapter.num-1] : topic.lesson?.title ?? labels[topic.kind];
  return { title:'Explain this topic', detail:title, prompt:'Explain this topic', identity:topic.kind === 'chart' ? 'ptTable' : topic.kind === 'reel' ? 'reelCollection' : 'chapter' };
}
function contextualAnswer(topic, q, related) {
  if (!topic) return null;
  switch (topic.kind) {
    case 'term': {
      const {ch,term,meaning} = topic;
      const lessonAction = ch.num === 1 ? a('search','Find this in Kelvin','chapter',term) : goLesson(ch);
      const diagram = ['Superheat','Subcooling','Saturation temperature','PT chart'].includes(term) ? 'pt' : chapterDiagrams[ch.num];
      const actions = diagram && examplePrompts.has(q)
        ? [a('diagram','Open the worked visual','diagrams',diagram),lessonAction] : [lessonAction];
      return {kind:'term',title:term,body:meaning,source:sourceFor(ch),actions,related};
    }
    case 'lesson': {
      const ch = topic.chapter;
      const title = HUMAN_CHAPTERS[ch.num-1];
      const lessonAction = ch.num === 1 ? a('search','Find this in Kelvin','chapter','Section 608') : goLesson(ch);
      const diagram = chapterDiagrams[ch.num];
      const actions = diagram && examplePrompts.has(q)
        ? [a('diagram','Open the worked visual','diagrams',diagram),lessonAction] : [lessonAction];
      return {kind:'lesson',title,body:[ch.beats[0].sHook,ch.beats[1].sHook].join(' '),source:sourceFor(ch),actions,related};
    }
    case 'typeLesson': {
      const {section,lesson,detail} = topic;
      // Use the reviewed lesson's teaching fields, not its question/options/reason.
      const focus = detail && findTypeLessons(detail).find(item=>item.id === lesson.id && item.detail === detail);
      return {kind:'lesson',title:focus?.title ?? lesson.title,
        body:focus?.answer ?? lesson.exam,source:`Kelvin · ${section} lesson`,
        actions:[{...a('typeLesson',`Open “${focus?.title ?? lesson.title}”`,'chapter',lesson.id),section,...(detail ? {detail} : {})}],related};
    }
    case 'gas': {
      const {gas} = topic;
      return {kind:'gas',title:gas.ref,body:`Kelvin lists this refrigerant in the ${gas.family} family, with safety class ${gas.ashrae}. Check the chart entry for its classification and uses; that label does not establish safe substitution or operating pressures.`,
        source:'Kelvin refrigerant chart',actions:[a('search',`Find ${gas.ref} in Kelvin`,'refrigerant',gas.ref),nav.chart],related};
    }
    case 'basics':
      return {kind:'navigation',title:'How heat moves',body:'The evaporator absorbs heat and the condenser releases it. Follow the loop in Refrigeration Basics, then try the check at each step.',source:'Kelvin · Refrigeration Basics',actions:[nav.basics],related};
    case 'chart':
      return {kind:'navigation',title:'How to use this chart',body:'Choose a refrigerant to see its reference entry, safety class and use. For a pressure or saturation-temperature reading, select the matching refrigerant in the P/T walkthrough.',actions:[nav.chart,nav.pt],related};
    case 'reel':
      return {kind:'navigation',title:'How to study with Reels',body:'Reels give you a short visual refresh. Swipe to the next card or try the quick check; open Path for a full lesson. Ask for a specific Reel topic if you want its explanation.',actions:[nav.reel,nav.path],related};
    default: return null;
  }
}

// Choose one next action using the same progress and destinations as Path.
export function getKelvinGreeting(context = {}) {
  if (context.basicsPrimary) {
    return context.basicsStarted
      ? { title: 'Welcome back', body: 'Pick up at the step you left.', action: { ...nav.basics, label: 'Continue Basics' }, narration: 'guide-resume' }
      : { title: 'Hi, I’m Kelvin', body: 'New to refrigeration? Let’s see how an AC moves heat.', action: { ...nav.basics, label: 'Start Refrigeration Basics' }, narration: 'guide-welcome' };
  }
  if (context.dueCount > 0) {
    return { title: 'Ready for a review?', body: 'Revisit a lesson or question that’s ready for another look.', action: nav.study, narration: 'guide-review' };
  }
  if (context.nextTitle) {
    return { title: 'Your next lesson', body: display(context.nextTitle), action: nav.next, narration: 'guide-trail' };
  }
  return { title: 'Got a few minutes?', body: 'Try three questions with feedback as you go.', action: nav.quick, narration: 'guide-quick' };
}

export function answerKelvinGuide(question, context = {}) {
  const raw = display(question);
  const q = normalize(raw);
  if (!q) return null;
  const related = prompts.filter(p => normalize(p) !== q).slice(0,2);
  if (context.assessmentLocked || lockedPrompts.test(q)) return {
    kind:'fallback', title:'Keep the test closed-book',
    body:'Finish your closed-book practice before asking for lesson explanations. The Guide does not look up answer choices or give an answer key.',
    actions:context.assessmentLocked ? [] : [nav.path], related:[],
  };
  if (contextualPrompts.has(q)) {
    const topic = previousTopic(context.previousAnswer) ?? screenTopic(context);
    const reply = contextualAnswer(topic, q, related);
    if (reply) return reply;
    return {kind:'fallback',title:'Which topic do you mean?',body:'Tell me a topic or lesson name so I can point you to the exact explanation.',actions:[nav.path],related};
  }
  if (context.inlinePt && ptCardPrompts.has(q)) return {
    kind:'ptCard', title:'Read a pressure–temperature chart',
    body:'Start with the refrigerant name. For R-32, raise the gauge pressure and watch the saturation temperature rise.',
    actions:[], related, narration:'guide-chart',
  };
  const direct = q.match(/\bchapter (\d{1,2})\b/);
  const byNumber = direct && CHAPTERS.find(ch => ch.num === Number(direct[1]));
  const [specific] = findTypeLessons(raw);
  const typeAnswer = item => ({ kind:'lesson', title:item.title, body:item.answer,
    source:`Kelvin · ${item.section} lesson`, actions:[{ ...a('typeLesson', `Open “${item.title}”`, 'chapter', item.id), section:item.section, ...(item.detail ? { detail:item.detail } : {}) }], related });
  if (!byNumber && specific?.focused) return typeAnswer(specific);
  // Only run a direct gas lookup for a refrigerant actually in Kelvin. Never
  // use a lookup to improvise operating pressures or service instructions.
  const gases = Array.from(raw.toLowerCase().matchAll(/\br[\s\-‐‑–—]*(\d{2,4}(?:[a-z]{1,2})?(?:\(z\))?)(?![a-z0-9])/g), m => lookup.get('r'+m[1].replace(/[^a-z0-9]/g,''))).filter(Boolean);
  const unique = [...new Map(gases.map(g => [g.ref,g])).values()];
  if (unique.length === 1 && !/\b(pressure|psig|charge|use|fix|replace|interchange|safe|temperature|change|can i|compare)\b/.test(q)) {
    const gas = unique[0];
    return {kind:'gas', title:gas.ref, body:`Kelvin lists this in the ${gas.family} family, with safety class ${gas.ashrae}. Open its chart entry to see what the label means and where it’s used.`,
      source:'Kelvin refrigerant chart', actions:[a('search',`Find ${gas.ref} in Kelvin`,'refrigerant',gas.ref),nav.chart],related};
  }
  if (unique.length) return {kind:'navigation',title:'Look it up before drawing a conclusion',
    body:'Use Kelvin’s chart to check the refrigerant and its safety class. For pressure and temperature, open the worked P/T walkthrough; the Guide doesn’t guess readings or recommend substitutions.',
    actions:[nav.chart,nav.pt],related};
  const option = rows.map(row=>({row,score:aliasHits(q,row[1])})).sort((x,y)=>y.score-x.score)[0];
  const vocab = glossary.map(item=>({item,score:aliasHits(q,[item.term,...(item.term==='PT chart' ? ['p t chart'] : [])])}))
    .sort((x,y)=>y.score-x.score)[0];
  const byTopic = CHAPTERS.map(ch=>({ch,score:aliasHits(q,[HUMAN_CHAPTERS[ch.num-1],...(topicAliases[ch.num] ?? [])])}))
    .sort((x,y)=>y.score-x.score)[0];
  const hasTrack = /\btype (i{1,3}|[123]|one|two|three)\b/.test(q);
  if (!byNumber && specific && (hasTrack || !option.score && !vocab.score && !byTopic.score)) {
    return typeAnswer(specific);
  }
  const about = /\b(what (is|are|does)|define|mean|explain)\b/.test(q);
  const wantsTool = /\b(how (do|can|should) i (use|read|open)|how to (use|read|open)|where (is|are)|open|find)\b/.test(q);
  if (!byNumber && (!wantsTool || !option.score) && vocab.score && (vocab.score >= option.score || about && vocab.score > 3 && ['pt','exam','type1','type2','type3'].indexOf(option.row[0])===-1 && option.score < 7)) {
    const {ch,term,meaning} = vocab.item;
    return {kind:'term',title:term,body:meaning,source:sourceFor(ch),actions:[ch.num===1?a('search','Find this in Kelvin','chapter',term):goLesson(ch)],related};
  }
  if (byNumber || byTopic.score > option.score) {
    const ch = byNumber || byTopic.ch;
    if (!byNumber && !wantsTool && ch.num === 5 && context.basicsPrimary) return {
      kind: 'navigation',
      title: 'Cooling moves heat outdoors',
      body: context.basicsStarted
        ? 'The system picks up heat indoors and releases it outdoors. Continue at your saved step, or use the lesson outline to revisit the loop.'
        : 'The system picks up heat indoors and releases it outdoors. Follow the arrows in Refrigeration Basics to see how it happens.',
      actions: [{ ...nav.basics, label: context.basicsStarted ? 'Continue Refrigeration Basics' : 'Open Refrigeration Basics' }],
      related,
    };
    return {kind:'lesson',title:HUMAN_CHAPTERS[ch.num-1],body:[ch.beats[0].sHook,ch.beats[1].sHook].join(' '),
      source:sourceFor(ch),actions:[ch.num===1?a('search','Find the introduction','chapter','Section 608'):goLesson(ch)],related};
  }
  if (option.score) {
    const [id,,title,body,actions] = option.row;
    if (id === 'start') {
      if (context.basicsPrimary) return {
        kind: 'navigation',
        title: context.basicsStarted ? 'Return to Refrigeration Basics' : 'Start with Refrigeration Basics',
        body: context.basicsStarted ? 'Pick up at the step you left. You don’t have to restart the walkthrough.'
          : 'Watch heat move through an AC, then try one question. You don’t need any tools or prior experience.',
        actions: [{ ...nav.basics, label: context.basicsStarted ? 'Continue Refrigeration Basics' : 'Open Refrigeration Basics' }],
        related,
      };
      const count = context.doneCount ?? context.completed ?? 0;
      const active = label[context.activeTrail] ?? 'Core';
      const next = display(context.nextTitle ?? '');
      const describesResume = count > 0 || active !== 'Core' || /continue/i.test(context.primaryLabel ?? '');
      return {kind:'navigation',title:describesResume?'Pick up where you left off':'Start with one Core lesson',
        body:describesResume ? `Keep going on your ${active} trail.${next?` Next up: ${next}.`:' Open your next lesson instead of starting over.'}`
          : 'Start on Core, open your first lesson, and answer its quick check. That’s enough for your first visit. You don’t need to know the trade yet.',
        actions,related};
    }
    const due = context.dueCount ?? 0;
    const reviewCopy = due > 0
      ? `My Study shows ${due} ${due === 1 ? 'item' : 'items'} ready to review. Start there to revisit an older lesson or retry a missed question.`
      : 'My Study shows your progress, recent practice scores, and anything ready to review. If nothing is due, try a few questions in Drills.';
    const narration = { short: 'guide-quick', pt: 'guide-chart' }[id];
    if (id === 'short' && context.inlineSprint) return {kind:'sprint',title:'Five-minute Core sprint',
      body:'Try three Core questions, one at a time. After each, see the clue that matters. This won’t change your study progress.',
      actions:[],related,narration:'guide-quick'};
    return {kind:'navigation',title,body:id==='review'?reviewCopy:body,actions,related,...(narration ? { narration } : {})};
  }
  return {kind:'fallback',title:'I don’t have a reliable answer for that',
    body:'I can help you find your way around Kelvin and explain terms from its lessons. Try a topic name, a chapter number, or a question like “What is superheat?”',
    actions:[a('search','Search Kelvin','chapter',raw),nav.path],related};
}
