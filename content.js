'use strict';
// Draft lesson content. Every item starts unchecked and with no recording,
// so children see nothing until a parent has recorded and checked it.
// who: 'friend' | 'elder' | 'any' (drives the "who are you talking to?" game)
// Conversation first: things a child can say to someone that same day come before numbers and colours.
// The order here is the order children meet them, and gives the number they see (Lesson 1, 2, 3...).
// n is a fixed id saved on every device, so never change or reuse it: the extra lessons have 11 to 14.
// challenge: things to say or do away from the screen, ticked off afterwards. The text is read aloud in
// an English voice, so it must never contain a Shona word.
// apart: phrases taken apart and rebuilt inside the lesson. The rest are built in the Build it game.
// stickers: a picture and the phrase it stands for, which is heard when the sticker is tapped. The third is for the challenge.
const LESSONS = [
  { n: 1, title: 'Hello and thank you', art: 'mhoro', stickers: [['hello', 'l1-mhoro'], ['water', 'l1-mvura'], ['clap', 'l1-maita']],
    challenge: { steps: [['🥤', 'At dinner, ask for water in Shona.'], ['👏', 'Say thank you in Shona and clap.']], items: ['l1-mvura', 'l1-maita'] } },
  { n: 2, title: 'Family', art: 'family', stickers: [['gogo', 'l2-gogo'], ['sekuru', 'l2-sekuru'], ['amai', 'l2-amai'], ['baba', 'l2-baba']], apart: ['l2-amai', 'l2-hanzvadzi'],
    challenge: { steps: [['👉', 'Point to someone in your family. Say who they are in Shona.'], ['🤗', 'Hug someone in your family and say who they are in Shona.']], items: ['l2-amai', 'l2-baba'] } },
  { n: 11, title: 'Yes, no and good morning', art: 'mangwanani', stickers: [['🌞', 'l11-mangwanani'], ['🌙', 'l11-manheru'], ['👍', 'l11-hongu']],
    challenge: { steps: [['🌞', 'Greet someone in Shona in the morning, the afternoon or the evening.'], ['👍', 'Ask someone to ask you a question. Say yes or no in Shona.']], items: ['l11-mangwanani', 'l11-hongu'] } },
  { n: 12, title: 'Names, goodbye and sorry', art: 'sarai', stickers: [['badge', 'l12-zitarangu'], ['pal', 'l12-sara'], ['💐', 'l12-urombo']], apart: ['l12-sarai'],
    challenge: { steps: [['🙋', 'Tell someone your name in Shona.'], ['👋', 'When someone is staying and you are leaving, say goodbye in Shona.']], items: ['l12-zitarangu', 'l12-sarai'] } },
  { n: 4, title: 'Food and drink', art: 'asksadza', stickers: [['sadza', 'l4-sadza'], ['mukaka', 'l4-mukaka'], ['🍞', 'l4-chingwa'], ['🍖', 'l4-nyama'], ['🥬', 'l4-muriwo']], apart: ['l4-sadza', 'l4-mukaka'],
    challenge: { steps: [['🍽️', 'At a meal, ask for some food in Shona.'], ['👏', 'Thank the person who cooked. Remember to clap.']], items: ['l4-sadza', 'l1-maita'] } },
  { n: 14, title: 'Keep talking', art: 'kchinonzii', stickers: [['gadget', 'l14-chinonzii'], ['👂', 'l14-tauraizve'], ['❤️', 'l14-ndinokudai']], apart: ['l14-chinonzii'],
    challenge: { steps: [['🔎', 'Point to something and ask what it is called in Shona. Say the new word back.'], ['💛', 'Tell someone in your family that you love them, in Shona.']], items: ['l14-chinonzii', 'l14-ndinokudai'] } },
  { n: 9, title: 'How I feel', art: 'ndinofara', stickers: [['😀', 'l9-ndinofara'], ['😴', 'l9-ndaneta'], ['😢', 'l9-ndasuwa']], apart: ['l9-nzara', 'l9-nyota'],
    challenge: { steps: [['😀', 'Tell someone how you feel in Shona.'], ['💧', 'Next time you are hungry or thirsty, say so in Shona.']], items: ['l9-ndinofara', 'l9-nyota'] } },
  { n: 8, title: 'What I am doing', art: 'dkutamba', stickers: [['⚽', 'l8-kutamba'], ['📖', 'l8-kuverenga'], ['🖍️', 'l8-kudhirowa'], ['🛏️', 'l8-kurara']], apart: ['l8-kudya', 'l8-kutamba'],
    challenge: { steps: [['🎭', 'Act out three things. Say what you are doing in Shona.'], ['⚽', 'Go and play outside. Tell someone in Shona that you are playing.']], items: ['l8-kutamba', 'l8-kumhanya'] } },
  { n: 10, title: 'Talking with Gogo', art: 'gmakadii', stickers: [['gogoWave', 'l10-famba'], ['👋', 'l10-sarai'], ['💐', 'l10-ndafara']],
    challenge: { steps: [['📞', 'Visit or call a grandparent or another grown-up. Greet them and ask how they are in Shona.'], ['👋', 'Before you go, say goodbye to them in Shona.']], items: ['l10-makadii', 'l10-sarai'] } },
  { n: 3, title: 'Numbers 1 to 5', art: 'n3', stickers: [['shirt1', 'l3-1'], ['shirt2', 'l3-2'], ['shirt3', 'l3-3'], ['shirt4', 'l3-4'], ['shirt5', 'l3-5']],
    challenge: { steps: [['⚽', 'Kick or bounce a ball five times. Count in Shona.'], ['🖐', 'Count the fingers on one hand in Shona.']], items: ['l3-1', 'l3-5'] } },
  { n: 13, title: 'Numbers 6 to 10', art: 'n10', stickers: [['shirt6', 'l13-6'], ['shirt7', 'l13-7'], ['shirt8', 'l13-8'], ['shirt9', 'l13-9'], ['shirt10', 'l13-10']],
    challenge: { steps: [['🏀', 'Bounce a ball ten times. Count all the way in Shona.'], ['🥄', 'Count seven spoons for someone in Shona.']], items: ['l13-6', 'l13-10'] } },
  { n: 6, title: 'Animals', art: 'eimbwa', stickers: [['🐕', 'l6-imbwa'], ['🐘', 'l6-nzou'], ['🦁', 'l6-shumba'], ['🐈', 'l6-katsi'], ['🐄', 'l6-mombe'], ['🐓', 'l6-huku']], apart: ['l6-imbwa', 'l6-nzou'],
    challenge: { steps: [['🔎', 'Find an animal outside or in a book. Say what you see in Shona.'], ['🎭', 'Act like an animal. When they guess it, say its name in Shona.']], items: ['l6-imbwa', 'l6-huku'] } },
  { n: 5, title: 'My body', art: 'tmusoro', stickers: [['👃', 'l5-mhuno'], ['👂', 'l5-nzeve'], ['👄', 'l5-muromo'], ['🦵', 'l5-gumbo']], apart: ['l5-musoro', 'l5-gumbo'],
    challenge: { steps: [['☝️', 'Be the leader. Tell someone in Shona what to touch.'], ['🔄', 'Swap over. Listen, and touch what they say.']], items: ['l5-musoro', 'l5-mhuno'] } },
  { n: 7, title: 'Colours', art: 'ctsvuku', stickers: [['cartsvuku', 'l7-tsvuku'], ['caryebhuruu', 'l7-yebhuruu'], ['caryegirini', 'l7-yegirini'], ['carnhema', 'l7-nhema'], ['carchena', 'l7-chena']], apart: ['l7-tsvuku', 'l7-yegirini'],
    challenge: { steps: [['🚗', 'Spot a red, black or white car. Say it in Shona.'], ['🖍️', 'Draw a car. Say what colour it is in Shona.']], items: ['l7-tsvuku', 'l7-nhema'] } },
];
// The vowel sounds sit beside the lessons as group 0. Each vowel has two items:
// the sound itself, and an example word that starts with it.
const SOUNDS = { n: 0, title: 'Sounds: a e i o u' };
// Praise is not taught or tested: it plays in the parent's voice after right answers.
const PRAISE = { n: 90, title: 'Praise' };
// The same from the grandparents. A group of its own, because a device only adds draft words for groups it has not had.
const ELDER_PRAISE = { n: 89, title: 'Praise from Gogo and Sekuru' };
// Build it: phrases the child already knows, taken apart and put back together.
// The whole phrase is the lesson's own item. Each lesson's pieces
// need a group of their own (90 + lesson), because a device only adds draft words for groups it has not had.
const PIECES = [[1, 'the pieces'], [2, 'the family pieces'], [12, 'the goodbye pieces'], [4, 'the food pieces'], [14, 'the question pieces'], [5, 'the body pieces'], [6, 'the animal pieces'], [7, 'the colour pieces'], [8, 'the doing pieces'], [9, 'the feeling pieces']]
  .map(([n, t]) => ({ n: 90 + n, title: 'Build it: ' + t }));
// One first word, many last words: the same first piece is used by every phrase in the lesson.
const frame = (n, first, words) => words.map(w => ({ whole: `l${n}-${w}`, parts: [first, `b${n}-${w}`] }));
const BUILDS = [{ whole: 'l1-ndiripo', parts: ['b-ndiripo', 'b-makadiiwo'] }, { whole: 'l1-mvura', parts: ['b-ndokumbirawo', 'b-mvura'] },
  ...['amai', 'baba', 'gogo', 'sekuru'].map(w => ({ whole: 'l2-' + w, parts: ['b2-' + w, 'b2-vangu'] })), { whole: 'l2-hanzvadzi', parts: ['b2-hanzvadzi', 'b2-yangu'] },
  { whole: 'l12-sarai', parts: ['b12-sarai', 'b12-zvakanaka'] }, { whole: 'l14-chinonzii', parts: ['b14-ichi', 'b14-chinonzii'] },
  ...frame(4, 'b-ndokumbirawo', ['sadza', 'nyama', 'muriwo', 'chingwa', 'mukaka']), ...frame(5, 'b5-bata', ['musoro', 'mhuno', 'nzeve', 'muromo', 'gumbo']),
  ...frame(6, 'b6-ndinoona', ['imbwa', 'katsi', 'mombe', 'huku', 'nzou', 'shumba']), ...frame(7, 'b7-motokari', ['tsvuku', 'nhema', 'chena', 'yegirini', 'yebhuruu']),
  ...frame(8, 'b8-ndiri', ['kudya', 'kutamba', 'kumhanya', 'kuverenga', 'kudhirowa']), ...frame(9, 'b9-ndine', ['nzara', 'nyota'])];
// Things a child can draw after hearing them.
const DRAW = ['b-mvura', 'b2-amai', 'b2-baba', 'b2-gogo', 'b2-sekuru', 's-i-word', 'l11-mangwanani', 'l11-manheru', 'l3-3', 'l3-5', 'l13-6', 'l13-10', 'b4-chingwa', 'b4-mukaka', 'b4-sadza', 'b5-musoro', 'b5-nzeve', 'b5-gumbo', 'b6-imbwa', 'b6-katsi', 'b6-mombe', 'b6-huku', 'b6-nzou', 'b6-shumba', 'l7-tsvuku', 'l7-yebhuruu', 'l7-nhema', 'l9-ndinofara', 'l9-ndasuwa'];
// Picture hunt: each big picture, and the words hidden in it.
const SCENES = [
  { art: 'sFamily', spots: ['b2-amai', 'b2-baba', 'b2-gogo', 'b2-sekuru', 'b2-hanzvadzi', 'b-mvura'] },
  { art: 'sTeam', spots: ['l3-1', 'l3-2', 'l3-3', 'l3-4', 'l3-5', 'l13-6', 'l13-7', 'l13-8', 'l13-9', 'l13-10'] },
  { art: 'sTable', spots: ['b4-sadza', 'b4-nyama', 'b4-muriwo', 'b4-chingwa', 'b4-mukaka', 'b-mvura'] },
  { art: 'sBody', spots: ['b5-musoro', 'b5-mhuno', 'b5-nzeve', 'b5-muromo', 'b5-gumbo'] },
  { art: 'sFarm', spots: ['b6-imbwa', 'b6-katsi', 'b6-mombe', 'b6-huku', 'b6-nzou', 'b6-shumba'] },
  { art: 'sCars', spots: ['l7-tsvuku', 'l7-nhema', 'l7-chena', 'l7-yegirini', 'l7-yebhuruu'] },
  { art: 'sPark', spots: ['l8-kudya', 'l8-kutamba', 'l8-kumhanya', 'l8-kuverenga', 'l8-kudhirowa', 'l8-kurara'] },
];
// Little chats: a real moment, and what to say in it. l: the lesson it belongs to. say: English, read aloud,
// so never put Shona in it. hear: what the other person says. others: wrong answers that really are wrong.
const T = (l, art, say, hear, reply, ...others) => ({ l, art, say, hear, reply, others });
const TALK = [
  T(1, 'friend', 'Your friend comes to play. Say hello.', '', 'l1-mhoro', 'l1-maita', 'l1-mvura'),
  T(1, 'gogo', 'Gogo is at the door. Say hello to her.', '', 'l1-mhoroi', 'l1-maita', 'l1-mvura'),
  T(1, 'water', 'You are thirsty. Ask nicely.', '', 'l1-mvura', 'l1-mhoro', 'l1-maita'),
  T(1, 'sekuru', 'Sekuru gave you a present. What do you say?', '', 'l1-maita', 'l1-mhoroi', 'l1-mvura'),
  T(2, 'amaiOne', 'Someone asks who this is. Tell them.', 'b72-ndiani', 'l2-amai', 'l2-baba', 'l2-gogo'),
  T(2, 'sekuru', 'Someone asks who this is. Tell them.', 'b72-ndiani', 'l2-sekuru', 'l2-amai', 'l2-hanzvadzi'),
  T(2, 'baba', 'Someone asks who this is. Tell them.', 'b72-ndiani', 'l2-baba', 'l2-gogo', 'l2-sekuru'),
  T(11, 'mangwanani', 'You just woke up. Greet your family.', '', 'l11-mangwanani', 'l11-manheru', 'l11-aiwa'),
  T(11, 'kplay', 'Your friend asks if you want to play. You do!', '', 'l11-hongu', 'l11-aiwa', 'l11-manheru'),
  T(11, 'kndaguta', 'You are full. Someone asks if you want more food.', '', 'l11-aiwa', 'l11-hongu', 'l11-masikati'),
  T(11, 'manheru', 'It is getting dark. Greet your neighbour.', '', 'l11-manheru', 'l11-mangwanani', 'l11-hongu'),
  T(12, 'friend', 'A new friend asks your name. What do you say?', 'l12-zitarako', 'l12-zitarangu', 'l12-urombo', 'l12-sara'),
  T(12, 'urombo', 'You bumped into your friend by accident.', '', 'l12-urombo', 'l12-zitarangu', 'l12-sarai'),
  T(12, 'pamusoroi', 'Grown-ups are in the way. Get past politely.', '', 'l12-pamusoroi', 'l12-zitarako', 'l12-sara'),
  T(12, 'sekuru', 'You are going home. Sekuru is staying.', '', 'l12-sarai', 'l12-zitarako', 'l12-urombo'),
  T(4, 'sadza', 'Someone asks what you want. You want this.', 'b74-unodachii', 'l4-sadza', 'l4-mukaka', 'l4-chingwa'),
  T(4, 'mukaka', 'Someone asks what you want. You want this.', 'b74-unodachii', 'l4-mukaka', 'l4-nyama', 'l4-muriwo'),
  T(4, 'chingwa', 'Someone asks what you want. You want this.', 'b74-unodachii', 'l4-chingwa', 'l4-sadza', 'l4-mukaka'),
  T(9, 'fnzara', 'Someone asks if you are hungry. You are!', 'b79-unenzara', 'l9-nzara', 'l9-nyota', 'l9-ndaneta'),
  T(9, 'fnyota', 'Someone asks if you are thirsty. You are!', 'b79-unenyota', 'l9-nyota', 'l9-nzara', 'l9-ndinofara'),
  T(9, 'ndaneta', 'You played football all day. How do you feel?', '', 'l9-ndaneta', 'l9-nyota', 'l9-ndasuwa'),
  T(8, 'dkutamba', 'Someone asks what you are doing.', 'b78-kuitachii', 'l8-kutamba', 'l8-kuverenga', 'l8-kudya'),
  T(8, 'dkudhirowa', 'Someone asks what you are doing.', 'b78-kuitachii', 'l8-kudhirowa', 'l8-kumhanya', 'l8-kurara'),
  T(8, 'dkuverenga', 'Someone asks what you are doing.', 'b78-kuitachii', 'l8-kuverenga', 'l8-kutamba', 'l8-kudhirowa'),
  T(10, 'gogo', 'You see Gogo. Ask how she is.', '', 'l10-makadii', 'l10-sarai', 'l10-ndafara'),
  T(10, 'gogo', 'Listen to Gogo. What do you say back?', 'l10-wakadiiwo', 'l10-ndiripo', 'l10-makadii', 'l10-sarai'),
  T(10, 'gndafara', 'Tell Gogo you are happy to see her.', '', 'l10-ndafara', 'l10-sarai', 'l10-ndiripo'),
  T(10, 'gsarai', 'It is time to go home. Say goodbye to Gogo.', '', 'l10-sarai', 'l10-makadii', 'l10-ndiripo'),
  T(6, 'imbwa', 'Someone asks what you see.', 'b76-unoonachii', 'l6-imbwa', 'l6-katsi', 'l6-huku'),
  T(6, 'nzou', 'Someone asks what you see.', 'b76-unoonachii', 'l6-nzou', 'l6-mombe', 'l6-shumba'),
  T(7, 'ctsvuku', 'Someone asks what colour the car is.', 'b77-yakaitasei', 'l7-tsvuku', 'l7-nhema', 'l7-yebhuruu'),
  T(7, 'cyegirini', 'Someone asks what colour the car is.', 'b77-yakaitasei', 'l7-yegirini', 'l7-chena', 'l7-tsvuku'),
  // Add new chats at the end: a half-finished practice remembers its chat by its place in this list.
  T(14, 'ktauraizve', 'Gogo said something too fast. Ask her to say it again.', '', 'l14-tauraizve', 'l14-ndaguta', 'l14-ndinokudai'),
  T(14, 'kthing', 'You found something new. Ask what it is called.', '', 'l14-chinonzii', 'l14-ndaguta', 'l14-ndinokudai'),
  T(14, 'kstranger', 'Someone asks who this is. You have never met them.', 'b72-ndiani', 'l14-handizivi', 'l14-ndaguta', 'l14-ndinokudai'),
  T(14, 'kndaguta', 'Gogo asks if you are hungry. You have eaten a lot already!', 'b79-unenzara', 'l14-ndaguta', 'l14-chinonzii', 'l14-ndinokudai'),
  T(14, 'amaiOne', 'It is bedtime. Tell your mother that you love her.', '', 'l14-ndinokudai', 'l14-chinonzii', 'l14-handizivi'),
];
// Questions other people ask in the little chats: groups 70 + lesson. The child only has to understand them.
const CHATS = [2, 4, 9, 8, 6, 7].map(n => ({ n: 70 + n, title: 'Little chat: what the other person says' }));
// Order in the grown-ups area: each lesson, then its pieces, then its chat questions.
const GROUPS = [...LESSONS.flatMap(l => [l, ...PIECES.filter(p => p.n === 90 + l.n), ...CHATS.filter(p => p.n === 70 + l.n)]), SOUNDS, PRAISE, ELDER_PRAISE];
const vowelPair = (v, like, word, english, note) => [
  { id: 's-' + v, lesson: 0, vowel: v, role: 'sound', shona: v, english: like, who: 'any', art: '', when: 'Say just the sound, short and clear.', note },
  { id: 's-' + v + '-word', lesson: 0, vowel: v, role: 'word', shona: word, english, who: 'any', art: word, when: 'Example word for the sound "' + v + '".', note: '' },
];
const SEED = [
  { id: 'b-ndiripo', lesson: 91, shona: 'Ndiripo', english: 'I am fine', who: 'any', art: 'fine', when: 'First half of "Ndiripo, makadiiwo?".', note: '' },
  { id: 'b-makadiiwo', lesson: 91, shona: 'Makadiiwo?', english: 'And you?', who: 'elder', art: 'andyou', when: 'Second half of "Ndiripo, makadiiwo?". To an elder, or to several people.', note: 'To a friend it would be "Wakadiiwo?".' },
  { id: 'b-ndokumbirawo', lesson: 91, shona: 'Ndokumbirawo', english: 'Please may I have', who: 'any', art: 'ask', when: 'First half of "Ndokumbirawo mvura". Later it goes in front of other food and drink words.', note: 'You said "Ndinokumbirawo" is fine too. If you change it here, change "Ndokumbirawo mvura" to match.' },
  { id: 'b-mvura', lesson: 91, shona: 'Mvura', english: 'Water', who: 'any', art: 'water', when: 'Second half of "Ndokumbirawo mvura".', note: '' },
  { id: 'x-gogo', lesson: 89, shona: 'Wagona, muzukuru!', english: 'Well done, my grandchild! (Gogo says)', who: 'any', art: 'gogo', when: 'Plays at the end of some lessons and games, with Gogo waving. For Gogo to record.', note: '"Muzukuru" is grandchild. Gogo can use other words, just change the text to match.' },
  { id: 'x-sekuru', lesson: 89, shona: 'Wagona, muzukuru!', english: 'Well done, my grandchild! (Sekuru says)', who: 'any', art: 'sekuru', when: 'Plays at the end of some lessons and games, with Sekuru waving. For Sekuru to record.', note: '"Muzukuru" is grandchild. Sekuru can use other words, just change the text to match.' },
  { id: 'x-wagona', lesson: 90, shona: 'Wagona!', english: 'Well done!', who: 'friend', art: '', emoji: '🌟', when: 'The app plays this when a child finishes a lesson or a game. Say it with a smile!', note: '' },
  ...vowelPair('a', 'like a in father', 'amai', 'mother', ''),
  ...vowelPair('e', 'like e in bed', 'enda', 'go', 'The English comparison is only approximate.'),
  ...vowelPair('i', 'like ee in see', 'imba', 'house', ''),
  ...vowelPair('o', 'like o in more', 'ona', 'see', 'The English comparison is only approximate.'),
  ...vowelPair('u', 'like oo in food', 'uya', 'come', ''),
  { id: 'l1-mhoro', lesson: 1, shona: 'Mhoro', english: 'Hello (to a friend)', who: 'friend', art: 'mhoro',
    when: 'To one friend or a younger child.',
    note: '"Hesi" and "Ndeipi" are also used with friends. Mhoro was picked because it pairs with Mhoroi.' },
  { id: 'l1-mhoroi', lesson: 1, shona: 'Mhoroi', english: 'Hello (to Gogo or Sekuru)', who: 'elder', art: 'mhoroi',
    when: 'To an elder, or to several people.', note: '' },
  { id: 'l1-makadii', lesson: 1, shona: 'Makadii?', english: 'How are you?', who: 'elder', art: 'makadii',
    when: 'To an elder, or to several people.', note: '"Makadini?" is also heard.' },
  { id: 'l1-ndiripo', lesson: 1, shona: 'Ndiripo, makadiiwo?', english: 'I am fine, and you?', who: 'elder', art: 'ndiripo',
    when: 'Answering an elder who asks how you are.', note: 'To a friend the ending would be "wakadiiwo?".' },
  { id: 'l1-mvura', lesson: 1, shona: 'Ndokumbirawo mvura', english: 'Please may I have water', who: 'any', art: 'mvura',
    when: 'Asking politely. Later lessons swap the last word.',
    note: 'You said "Ndinokumbirawo mvura" is fine too. Very formal: "Ndapota ndipeiwo mvura".' },
  { id: 'l1-maita', lesson: 1, shona: 'Maita basa', english: 'Thank you', who: 'any', art: 'maita', clap: true,
    when: 'When someone gives you something or helps you.',
    note: '"Maita" and "Mazvita" are also used.' },
  // Lesson 2. vangu (not yangu) shows respect to a parent or grandparent.
  { id: 'l2-amai', lesson: 2, shona: 'Amai vangu', english: 'My mother', who: 'any', art: 'myamai', when: 'Talking about your mother, with respect.', note: 'You said "Mai" is more usual in the middle of a sentence.' },
  { id: 'l2-baba', lesson: 2, shona: 'Baba vangu', english: 'My father', who: 'any', art: 'mybaba', when: 'Talking about your father, with respect.', note: '' },
  { id: 'l2-gogo', lesson: 2, shona: 'Gogo vangu', english: 'My grandmother', who: 'any', art: 'mygogo', when: 'Talking about your grandmother, with respect.', note: 'Same pattern as "Ambuya vangu", also my grandmother, which is in the traditional song "Hurombo gara wega".' },
  { id: 'l2-sekuru', lesson: 2, shona: 'Sekuru vangu', english: 'My grandfather', who: 'any', art: 'mysekuru', when: 'Talking about your grandfather, with respect.', note: '"Sekuru vangu" is in the traditional song "Hurombo gara wega".' },
  { id: 'l2-hanzvadzi', lesson: 2, shona: 'Hanzvadzi yangu', english: 'My brother or sister', who: 'any', art: 'mysibling', when: 'A boy says it about his sister. A girl says it about her brother.', note: 'Not for two brothers or two sisters: that is mukoma (older) or munin\'ina (younger).' },
  { id: 'b2-amai', lesson: 92, shona: 'Amai', english: 'Mother', who: 'any', art: 'amaiOne', when: 'First half of "Amai vangu".', note: '' },
  { id: 'b2-baba', lesson: 92, shona: 'Baba', english: 'Father', who: 'any', art: 'baba', when: 'First half of "Baba vangu".', note: '' },
  { id: 'b2-gogo', lesson: 92, shona: 'Gogo', english: 'Grandmother', who: 'any', art: 'gogo', when: 'First half of "Gogo vangu".', note: '' },
  { id: 'b2-sekuru', lesson: 92, shona: 'Sekuru', english: 'Grandfather', who: 'any', art: 'sekuru', when: 'First half of "Sekuru vangu".', note: '' },
  { id: 'b2-hanzvadzi', lesson: 92, shona: 'Hanzvadzi', english: 'Brother or sister', who: 'any', art: 'siblings', when: 'First half of "Hanzvadzi yangu".', note: '' },
  { id: 'b2-vangu', lesson: 92, shona: 'vangu', english: 'My', who: 'any', art: 'my', when: 'After a parent or grandparent, to show respect.', note: '' },
  { id: 'b2-yangu', lesson: 92, shona: 'yangu', english: 'My', who: 'any', art: 'my', when: 'After hanzvadzi.', note: '' },
  // Yes, no and good morning
  { id: 'l11-hongu', lesson: 11, shona: 'Hongu', english: 'Yes', who: 'any', art: 'hongu', when: 'Saying yes politely.', note: 'The formal yes. "Ehe" is the everyday one.' },
  { id: 'l11-aiwa', lesson: 11, shona: 'Aiwa', english: 'No', who: 'any', art: 'aiwa', when: 'Saying no politely.', note: '"Kwete" is also right. Which one fits depends on the moment.' },
  { id: 'l11-mangwanani', lesson: 11, shona: 'Mangwanani', english: 'Good morning', who: 'any', art: 'mangwanani', when: 'In the morning, to anyone.', note: 'The Zezuru course draws out the last sound: "Mangwanani-i", "Masikati-i". Say it the way you do.' },
  { id: 'l11-masikati', lesson: 11, shona: 'Masikati', english: 'Good afternoon', who: 'any', art: 'masikati', when: 'In the middle of the day and the afternoon.', note: '' },
  { id: 'l11-manheru', lesson: 11, shona: 'Manheru', english: 'Good evening', who: 'any', art: 'manheru', when: 'In the evening.', note: '' },
  // Numbers, as used for counting aloud
  { id: 'l3-1', lesson: 3, shona: 'Poshi', english: 'One', who: 'any', art: 'n1', when: 'Counting aloud.', note: '"Imwe" is also used.' },
  { id: 'l3-2', lesson: 3, shona: 'Piri', english: 'Two', who: 'any', art: 'n2', when: 'Counting aloud.', note: 'When counting real things the start changes, for example "imbwa mbiri" (two dogs). Here it is only for counting aloud.' },
  { id: 'l3-3', lesson: 3, shona: 'Tatu', english: 'Three', who: 'any', art: 'n3', when: 'Counting aloud.', note: '' },
  { id: 'l3-4', lesson: 3, shona: 'Ina', english: 'Four', who: 'any', art: 'n4', when: 'Counting aloud.', note: '"China" is also listed for four. Ina was picked because China also means Thursday.' },
  { id: 'l3-5', lesson: 3, shona: 'Shanu', english: 'Five', who: 'any', art: 'n5', when: 'Counting aloud.', note: '' },
  { id: 'l13-6', lesson: 13, shona: 'Tanhatu', english: 'Six', who: 'any', art: 'n6', when: 'Counting aloud.', note: '"Nhanhatu" is also listed.' },
  { id: 'l13-7', lesson: 13, shona: 'Nomwe', english: 'Seven', who: 'any', art: 'n7', when: 'Counting aloud.', note: '"Chinomwe" is also listed.' },
  { id: 'l13-8', lesson: 13, shona: 'Sere', english: 'Eight', who: 'any', art: 'n8', when: 'Counting aloud.', note: '"Rusere" is also listed.' },
  { id: 'l13-9', lesson: 13, shona: 'Pfumbamwe', english: 'Nine', who: 'any', art: 'n9', when: 'Counting aloud.', note: '' },
  { id: 'l13-10', lesson: 13, shona: 'Gumi', english: 'Ten', who: 'any', art: 'n10', when: 'Counting aloud.', note: '' },
  // Food and drink: the last word is swapped
  { id: 'l4-sadza', lesson: 4, shona: 'Ndokumbirawo sadza', english: 'Please may I have sadza', who: 'any', art: 'asksadza', when: 'Asking politely for sadza.', note: '' },
  { id: 'l4-nyama', lesson: 4, shona: 'Ndokumbirawo nyama', english: 'Please may I have meat', who: 'any', art: 'asknyama', when: 'Asking politely for meat.', note: '' },
  { id: 'l4-muriwo', lesson: 4, shona: 'Ndokumbirawo muriwo', english: 'Please may I have vegetables', who: 'any', art: 'askmuriwo', when: 'Asking politely for vegetables.', note: '' },
  { id: 'l4-chingwa', lesson: 4, shona: 'Ndokumbirawo chingwa', english: 'Please may I have bread', who: 'any', art: 'askchingwa', when: 'Asking politely for bread.', note: '' },
  { id: 'l4-mukaka', lesson: 4, shona: 'Ndokumbirawo mukaka', english: 'Please may I have milk', who: 'any', art: 'askmukaka', when: 'Asking politely for milk.', note: '' },
  // Names, goodbye and sorry
  { id: 'l12-zitarangu', lesson: 12, shona: 'Zita rangu ndinonzi...', english: 'My name is...', who: 'any', art: 'zitarangu', when: 'Saying who you are. The child adds their own name at the end.', note: 'Record only "Zita rangu ndinonzi" and stop there, so no name is saved.' },
  { id: 'l12-zitarako', lesson: 12, shona: 'Unonzi ani?', english: 'What is your name?', who: 'friend', art: 'zitarako', when: 'Asking a friend or a younger child.', note: 'To an elder it would be "Munonzi ani?".' },
  { id: 'l12-sara', lesson: 12, shona: 'Sara zvakanaka', english: 'Goodbye (to a friend)', who: 'friend', art: 'sara', when: 'You are leaving and one friend is staying.', note: '"Chisara" and "Sara mushe" are also listed.' },
  { id: 'l12-sarai', lesson: 12, shona: 'Sarai zvakanaka', english: 'Goodbye (to Gogo or Sekuru)', who: 'elder', art: 'sarai', when: 'You are leaving and an elder, or several people, are staying.', note: '' },
  { id: 'l12-pamusoroi', lesson: 12, shona: 'Pamusoroi', english: 'Excuse me', who: 'any', art: 'pamusoroi', when: 'Getting past someone politely, or getting their attention.', note: 'Always the respectful form.' },
  { id: 'l12-urombo', lesson: 12, shona: 'Ndine urombo', english: 'I am sorry', who: 'any', art: 'urombo', when: 'Saying sorry.', note: '"Ndine hurombo" is also said.' },
  // My body: a touch game
  { id: 'l5-musoro', lesson: 5, shona: 'Bata musoro', english: 'Touch your head', who: 'any', art: 'tmusoro', when: 'Telling a friend or child what to touch. To an elder it would be "Batai".', note: 'I built this from "bata" (touch or hold) and did not find the whole phrase in a source. Please check it sounds natural.' },
  { id: 'l5-mhuno', lesson: 5, shona: 'Bata mhuno', english: 'Touch your nose', who: 'any', art: 'tmhuno', when: 'Telling a friend or child what to touch. To an elder it would be "Batai".', note: 'I built this from "bata" (touch or hold) and did not find the whole phrase in a source. Please check it sounds natural.' },
  { id: 'l5-nzeve', lesson: 5, shona: 'Bata nzeve', english: 'Touch your ears', who: 'any', art: 'tnzeve', when: 'Telling a friend or child what to touch. To an elder it would be "Batai".', note: 'I built this from "bata" (touch or hold) and did not find the whole phrase in a source. Please check it sounds natural.' },
  { id: 'l5-muromo', lesson: 5, shona: 'Bata muromo', english: 'Touch your mouth', who: 'any', art: 'tmuromo', when: 'Telling a friend or child what to touch. To an elder it would be "Batai".', note: 'I built this from "bata" (touch or hold) and did not find the whole phrase in a source. Please check it sounds natural.' },
  { id: 'l5-gumbo', lesson: 5, shona: 'Bata gumbo', english: 'Touch your leg', who: 'any', art: 'tgumbo', when: 'Telling a friend or child what to touch. To an elder it would be "Batai".', note: 'I built this from "bata" (touch or hold) and did not find the whole phrase in a source. Please check it sounds natural.' },
  // Animals
  { id: 'l6-imbwa', lesson: 6, shona: 'Ndiri kuona imbwa', english: 'I see a dog', who: 'any', art: 'eimbwa', when: 'Saying what you can see.', note: '' },
  { id: 'l6-katsi', lesson: 6, shona: 'Ndiri kuona katsi', english: 'I see a cat', who: 'any', art: 'ekatsi', when: 'Saying what you can see.', note: 'Borrowed from English. "Mangoi" is the older word.' },
  { id: 'l6-mombe', lesson: 6, shona: 'Ndiri kuona mombe', english: 'I see a cow', who: 'any', art: 'emombe', when: 'Saying what you can see.', note: '' },
  { id: 'l6-huku', lesson: 6, shona: 'Ndiri kuona huku', english: 'I see a chicken', who: 'any', art: 'ehuku', when: 'Saying what you can see.', note: '' },
  { id: 'l6-nzou', lesson: 6, shona: 'Ndiri kuona nzou', english: 'I see an elephant', who: 'any', art: 'enzou', when: 'Saying what you can see.', note: '' },
  { id: 'l6-shumba', lesson: 6, shona: 'Ndiri kuona shumba', english: 'I see a lion', who: 'any', art: 'eshumba', when: 'Saying what you can see.', note: '' },
  // Colours. The word for the colour changes to match the thing: these forms go with mota
  { id: 'l7-tsvuku', lesson: 7, shona: 'Mota tsvuku', english: 'A red car', who: 'any', art: 'ctsvuku', when: 'Talking about a red car.', note: '' },
  { id: 'l7-nhema', lesson: 7, shona: 'Mota nhema', english: 'A black car', who: 'any', art: 'cnhema', when: 'Talking about a black car.', note: 'With other things the colour word can change, for example "bhachi dema" (a black jacket).' },
  { id: 'l7-chena', lesson: 7, shona: 'Mota chena', english: 'A white car', who: 'any', art: 'cchena', when: 'Talking about a white car.', note: '' },
  { id: 'l7-yegirini', lesson: 7, shona: 'Mota yegirini', english: 'A green car', who: 'any', art: 'cyegirini', when: 'Talking about a green car.', note: 'Borrowed from English, with ye- in front.' },
  { id: 'l7-yebhuruu', lesson: 7, shona: 'Mota yebhuruu', english: 'A blue car', who: 'any', art: 'cyebhuruu', when: 'Talking about a blue car.', note: 'Borrowed from English, with ye- in front.' },
  // What I am doing
  { id: 'l8-kudya', lesson: 8, shona: 'Ndiri kudya', english: 'I am eating', who: 'any', art: 'dkudya', when: 'Saying that you are eating right now.', note: '' },
  { id: 'l8-kutamba', lesson: 8, shona: 'Ndiri kutamba', english: 'I am playing', who: 'any', art: 'dkutamba', when: 'Saying that you are playing right now.', note: 'The same word also means dancing.' },
  { id: 'l8-kumhanya', lesson: 8, shona: 'Ndiri kumhanya', english: 'I am running', who: 'any', art: 'dkumhanya', when: 'Saying that you are running right now.', note: '' },
  { id: 'l8-kuverenga', lesson: 8, shona: 'Ndiri kuverenga', english: 'I am reading', who: 'any', art: 'dkuverenga', when: 'Saying that you are reading right now.', note: 'The same word also means counting.' },
  { id: 'l8-kudhirowa', lesson: 8, shona: 'Ndiri kudhirowa', english: 'I am drawing', who: 'any', art: 'dkudhirowa', when: 'Saying that you are drawing right now.', note: 'Borrowed from English. Please check your family says it this way.' },
  { id: 'l8-kurara', lesson: 8, shona: 'Ndakarara', english: 'I am asleep', who: 'any', art: 'dkurara', when: 'You are already asleep. Fun for pretend play.', note: 'On the way to bed: "Ndakuenda kunorara" (I am going to sleep).' },
  // How I feel
  { id: 'l14-tauraizve', lesson: 14, shona: 'Tauraizve', english: 'Please say it again', who: 'elder', art: 'ktauraizve', when: 'You missed what an elder said.', note: 'To a friend: "Taurazve". You can also ask "Matii?" (what did you say?), or "Watii?" to a friend.' },
  { id: 'l14-chinonzii', lesson: 14, shona: 'Ichi chinonzii?', english: 'What is this called?', who: 'any', art: 'kchinonzii', when: 'Pointing at something to learn its name.', note: '' },
  { id: 'l14-handizivi', lesson: 14, shona: 'Handizivi', english: 'I do not know', who: 'any', art: 'khandizivi', when: 'Someone asks something you cannot answer.', note: '' },
  { id: 'l14-ndaguta', lesson: 14, shona: 'Ndaguta', english: 'I am full', who: 'any', art: 'kndaguta', when: 'You have had enough to eat.', note: 'To turn down more food politely: "Maita basa, ndaguta".' },
  { id: 'l14-ndinokudai', lesson: 14, shona: 'Ndinokudai', english: 'I love you', who: 'elder', art: 'kndinokudai', when: 'To a parent, Gogo or Sekuru.', note: 'To a friend, brother or sister: "Ndinokuda".' },
  { id: 'l9-ndinofara', lesson: 9, shona: 'Ndafara', english: 'I am happy', who: 'any', art: 'ndinofara', when: 'Saying you are happy.', note: '' },
  { id: 'l9-ndasuwa', lesson: 9, shona: 'Ndasuwa', english: 'I am sad', who: 'any', art: 'ndasuwa', when: 'Saying you are sad.', note: 'It also means missing someone or something: "Ndasuwa kumba" is I miss home, and "Ndakusuwa" is I miss you.' },
  { id: 'l9-ndaneta', lesson: 9, shona: 'Ndaneta', english: 'I am tired', who: 'any', art: 'ndaneta', when: 'Saying you are tired.', note: '' },
  { id: 'l9-nzara', lesson: 9, shona: 'Ndine nzara', english: 'I am hungry', who: 'any', art: 'fnzara', when: 'Saying you are hungry.', note: '' },
  { id: 'l9-nyota', lesson: 9, shona: 'Ndine nyota', english: 'I am thirsty', who: 'any', art: 'fnyota', when: 'Saying you are thirsty.', note: '' },
  // Talking with Gogo. Two lines are Gogo's own, so a grandparent could record them
  { id: 'l10-makadii', lesson: 10, shona: 'Makadii, Gogo?', english: 'How are you, Gogo?', who: 'elder', art: 'gmakadii', when: 'You speak first.', note: 'For Sekuru, say "Makadii, Sekuru?".' },
  { id: 'l10-wakadiiwo', lesson: 10, shona: 'Ndiripo, wakadiiwo?', english: 'I am fine, and you? (Gogo says)', who: 'any', art: 'gwakadiiwo', when: 'Gogo answers a child, so it is wakadiiwo, not makadiiwo.', note: 'A grandparent could record this one.' },
  { id: 'l10-ndiripo', lesson: 10, shona: 'Ndiripo, Gogo', english: 'I am fine, Gogo', who: 'any', art: 'gndiripo', when: 'Answering Gogo.', note: '' },
  { id: 'l10-ndafara', lesson: 10, shona: 'Ndafara kukuonai', english: 'I am happy to see you', who: 'elder', art: 'gndafara', when: 'To an elder.', note: 'The -i at the end is for elders. To a friend: "Ndafara kukuona".' },
  { id: 'l10-sarai', lesson: 10, shona: 'Sarai zvakanaka, Gogo', english: 'Goodbye, Gogo', who: 'elder', art: 'gsarai', when: 'You are leaving and Gogo is staying.', note: '' },
  { id: 'l10-famba', lesson: 10, shona: 'Famba zvakanaka', english: 'Go well (Gogo says)', who: 'any', art: 'gfamba', when: 'Gogo says this to one child who is leaving.', note: 'A grandparent could record this one.' },
  // Pieces for Build it
  { id: 'b12-sarai', lesson: 102, shona: 'Sarai', english: 'Stay', who: 'any', art: 'pstay', when: 'First half of "Sarai zvakanaka".', note: '' },
  { id: 'b12-zvakanaka', lesson: 102, shona: 'zvakanaka', english: 'Well', who: 'any', art: 'pwell', when: 'Second half of "Sarai zvakanaka".', note: '' },
  { id: 'b4-sadza', lesson: 94, shona: 'Sadza', english: 'Sadza', who: 'any', art: 'sadza', when: 'Second half of "Ndokumbirawo sadza".', note: '' },
  { id: 'b4-nyama', lesson: 94, shona: 'Nyama', english: 'Meat', who: 'any', art: 'nyama', when: 'Second half of "Ndokumbirawo nyama".', note: '' },
  { id: 'b4-muriwo', lesson: 94, shona: 'Muriwo', english: 'Vegetables', who: 'any', art: 'muriwo', when: 'Second half of "Ndokumbirawo muriwo".', note: '' },
  { id: 'b4-chingwa', lesson: 94, shona: 'Chingwa', english: 'Bread', who: 'any', art: 'chingwa', when: 'Second half of "Ndokumbirawo chingwa".', note: '' },
  { id: 'b4-mukaka', lesson: 94, shona: 'Mukaka', english: 'Milk', who: 'any', art: 'mukaka', when: 'Second half of "Ndokumbirawo mukaka".', note: '' },
  { id: 'b5-bata', lesson: 95, shona: 'Bata', english: 'Touch', who: 'any', art: 'bata', when: 'First half of the touch game phrases.', note: '' },
  { id: 'b5-musoro', lesson: 95, shona: 'Musoro', english: 'Head', who: 'any', art: 'bmusoro', when: 'Second half of "Bata musoro".', note: '' },
  { id: 'b5-mhuno', lesson: 95, shona: 'Mhuno', english: 'Nose', who: 'any', art: 'bmhuno', when: 'Second half of "Bata mhuno".', note: '"Mhino" is also listed.' },
  { id: 'b5-nzeve', lesson: 95, shona: 'Nzeve', english: 'Ears', who: 'any', art: 'bnzeve', when: 'Second half of "Bata nzeve".', note: 'The same word is used for one ear or two.' },
  { id: 'b5-muromo', lesson: 95, shona: 'Muromo', english: 'Mouth', who: 'any', art: 'bmuromo', when: 'Second half of "Bata muromo".', note: '' },
  { id: 'b5-gumbo', lesson: 95, shona: 'Gumbo', english: 'Leg', who: 'any', art: 'bgumbo', when: 'Second half of "Bata gumbo".', note: '' },
  { id: 'b6-ndinoona', lesson: 96, shona: 'Ndiri kuona', english: 'I see', who: 'any', art: 'ndinoona', when: 'First half of the animal phrases.', note: 'Seeing it right now. Afterwards, the same day: "Ndaona" (I saw).' },
  { id: 'b6-imbwa', lesson: 96, shona: 'Imbwa', english: 'Dog', who: 'any', art: 'imbwa', when: 'Second half of "Ndiri kuona imbwa".', note: '' },
  { id: 'b6-katsi', lesson: 96, shona: 'Katsi', english: 'Cat', who: 'any', art: 'katsi', when: 'Second half of "Ndiri kuona katsi".', note: 'Borrowed from English. "Mangoi" is the older word.' },
  { id: 'b6-mombe', lesson: 96, shona: 'Mombe', english: 'Cow', who: 'any', art: 'mombe', when: 'Second half of "Ndiri kuona mombe".', note: '' },
  { id: 'b6-huku', lesson: 96, shona: 'Huku', english: 'Chicken', who: 'any', art: 'huku', when: 'Second half of "Ndiri kuona huku".', note: '' },
  { id: 'b6-nzou', lesson: 96, shona: 'Nzou', english: 'Elephant', who: 'any', art: 'nzou', when: 'Second half of "Ndiri kuona nzou".', note: '' },
  { id: 'b6-shumba', lesson: 96, shona: 'Shumba', english: 'Lion', who: 'any', art: 'shumba', when: 'Second half of "Ndiri kuona shumba".', note: '' },
  { id: 'b7-motokari', lesson: 97, shona: 'Mota', english: 'Car', who: 'any', art: 'motokari', when: 'First half of the colour phrases.', note: 'The longer word is "motokari".' },
  { id: 'b7-tsvuku', lesson: 97, shona: 'tsvuku', english: 'Red', who: 'any', art: 'ptsvuku', when: 'Second half of "Mota tsvuku".', note: '' },
  { id: 'b7-nhema', lesson: 97, shona: 'nhema', english: 'Black', who: 'any', art: 'pnhema', when: 'Second half of "Mota nhema".', note: '' },
  { id: 'b7-chena', lesson: 97, shona: 'chena', english: 'White', who: 'any', art: 'pchena', when: 'Second half of "Mota chena".', note: '' },
  { id: 'b7-yegirini', lesson: 97, shona: 'yegirini', english: 'Green', who: 'any', art: 'pyegirini', when: 'Second half of "Mota yegirini".', note: '' },
  { id: 'b7-yebhuruu', lesson: 97, shona: 'yebhuruu', english: 'Blue', who: 'any', art: 'pyebhuruu', when: 'Second half of "Mota yebhuruu".', note: '' },
  { id: 'b8-ndiri', lesson: 98, shona: 'Ndiri', english: 'I am', who: 'any', art: 'ndiri', when: 'First half of the doing phrases.', note: '' },
  { id: 'b8-kudya', lesson: 98, shona: 'kudya', english: 'Eating', who: 'any', art: 'kkudya', when: 'Second half of "Ndiri kudya".', note: '' },
  { id: 'b8-kutamba', lesson: 98, shona: 'kutamba', english: 'Playing', who: 'any', art: 'kkutamba', when: 'Second half of "Ndiri kutamba".', note: '' },
  { id: 'b8-kumhanya', lesson: 98, shona: 'kumhanya', english: 'Running', who: 'any', art: 'kkumhanya', when: 'Second half of "Ndiri kumhanya".', note: '' },
  { id: 'b8-kuverenga', lesson: 98, shona: 'kuverenga', english: 'Reading', who: 'any', art: 'kkuverenga', when: 'Second half of "Ndiri kuverenga".', note: '' },
  { id: 'b8-kudhirowa', lesson: 98, shona: 'kudhirowa', english: 'Drawing', who: 'any', art: 'kkudhirowa', when: 'Second half of "Ndiri kudhirowa".', note: '' },
  { id: 'b14-ichi', lesson: 104, shona: 'Ichi', english: 'This', who: 'any', art: 'kichi', when: 'First half of "Ichi chinonzii?".', note: '' },
  { id: 'b14-chinonzii', lesson: 104, shona: 'chinonzii?', english: 'What is it called?', who: 'any', art: 'klabel', when: 'Second half of "Ichi chinonzii?".', note: '' },
  { id: 'b9-ndine', lesson: 99, shona: 'Ndine', english: 'I have', who: 'any', art: 'ndine', when: 'First half of "Ndine nzara". Shona says "I have hunger".', note: '' },
  { id: 'b9-nzara', lesson: 99, shona: 'nzara', english: 'Hunger', who: 'any', art: 'nzara', when: 'Second half of "Ndine nzara".', note: '' },
  { id: 'b9-nyota', lesson: 99, shona: 'nyota', english: 'Thirst', who: 'any', art: 'nyota', when: 'Second half of "Ndine nyota".', note: '' },
  // What the other person says in the little chats
  { id: 'b72-ndiani', lesson: 72, shona: 'Ndiani?', english: 'Who is it?', who: 'any', art: 'family', when: 'Asking who someone is.', note: 'The 1965 course lists "ndiani" for "who is it?". For a respected person you may prefer something else, such as "Ndivanaani?".' },
  { id: 'b74-unodachii', lesson: 74, shona: 'Uri kudei?', english: 'What do you want?', who: 'any', art: 'asksadza', when: 'Asking a child what they would like.', note: 'To an elder: "Muri kudei?". Only about food: "Uri kuda kudyei?" (what do you want to eat?).' },
  { id: 'b79-unenzara', lesson: 79, shona: 'Une nzara here?', english: 'Are you hungry?', who: 'any', art: 'fnzara', when: 'Asking a child if they are hungry.', note: '' },
  { id: 'b79-unenyota', lesson: 79, shona: 'Une nyota here?', english: 'Are you thirsty?', who: 'any', art: 'fnyota', when: 'Asking a child if they are thirsty.', note: 'Made on the same pattern as "Une nzara here?".' },
  { id: 'b78-kuitachii', lesson: 78, shona: 'Uri kuitei?', english: 'What are you doing?', who: 'any', art: 'dkutamba', when: 'Asking a child what they are doing.', note: 'To an elder: "Muri kuitei?".' },
  { id: 'b76-unoonachii', lesson: 76, shona: 'Uri kuonei?', english: 'What do you see?', who: 'any', art: 'ndinoona', when: 'Asking a child what they see.', note: 'Made on the same pattern as "Uri kuitei?". To an elder: "Muri kuonei?".' },
  { id: 'b77-yakaitasei', lesson: 77, shona: 'Mota ine ruvara rupi?', english: 'What colour is the car?', who: 'any', art: 'motokari', when: 'Asking what colour a car is.', note: 'Please check the whole sentence. "Ruvara rupi" is "which colour". "Mota yakaita sei?" is more "what is the car like?".' },
];
// Earlier draft wording, since corrected. A device that still holds one of these, untouched and with no
// recording, takes the wording now in SEED.
const WAS = { 'l8-kurara': ['Ndiri kurara'], 'l11-hongu': ['Ehe'], 'l3-1': ['Motsi'], 'l12-zitarangu': ['Zita rangu ndi...', 'Ndinonzi...'], 'l12-zitarako': ['Zita rako ndiani?'], 'l6-imbwa': ['Ndinoona imbwa', 'Ndaona imbwa'], 'l6-katsi': ['Ndinoona katsi', 'Ndaona katsi'], 'l6-mombe': ['Ndinoona mombe', 'Ndaona mombe'], 'l6-huku': ['Ndinoona huku', 'Ndaona huku'], 'l6-nzou': ['Ndinoona nzou', 'Ndaona nzou'], 'l6-shumba': ['Ndinoona shumba', 'Ndaona shumba'], 'l7-tsvuku': ['Motokari tsvuku'], 'l7-nhema': ['Motokari nhema'], 'l7-chena': ['Motokari chena'], 'l7-yegirini': ['Motokari yegirini'], 'l7-yebhuruu': ['Motokari yebhuruu'], 'l9-ndinofara': ['Ndinofara'], 'l9-ndasuwa': ['Ndasuwa kumba'], 'b6-ndinoona': ['Ndinoona', 'Ndaona'], 'b7-motokari': ['Motokari'], 'b74-unodachii': ['Unoda chii?', 'Unodei?'], 'b78-kuitachii': ['Uri kuita chii?'], 'b76-unoonachii': ['Unoona chii?', 'Waonei?'], 'b77-yakaitasei': ['Mota yakaita sei?', 'Motokari yakaita sei?'] };
// Words that one version dropped and the next brought back. 1001 in the seeded list marks that it is done.
const BACK = { mark: 1001, ids: ['l7-yegirini', 'l7-yebhuruu', 'b7-yegirini', 'b7-yebhuruu'] };
// Words with something for the parent to decide, or to watch for while recording. They show a yellow warning
// until ticked as Checked. Every other note is only background.
const ASK = new Set(['l12-zitarangu', 'l5-musoro', 'l5-mhuno', 'l5-nzeve', 'l5-muromo', 'l5-gumbo', 'l8-kudhirowa', 'b72-ndiani', 'b77-yakaitasei']);
// Notes that asked a question which is now settled. Devices still holding the old text take the new one from SEED.
const OLD_NOTES = {
  'l1-maita': 'You said Maita, Maita basa and Mazvita are all used. Please confirm this pick. Unsure: would you teach "Waita" or "Waita basa" for thanking one friend?',
  'l2-gogo': 'I did not find this pair in a course I trust, so please check it.',
  'l2-sekuru': 'I did not find this pair in a course I trust, so please check it.',
  'l11-mangwanani': ['One university course adds an extra i for elders ("Mangwananii"). Please say if you do that.', 'The Zezuru course greets an elder with a longer ending, "Mangwanani-i". Say it that way if you do.'],
  'l8-kurara': 'Fun for pretend play.', 'l12-pamusoroi': '', 'l12-urombo': '',
};
// A piece whose phrase was reworded, so nothing uses it now.
const GONE = ['b8-kurara'];
// Phrases that are for elders, first sent out as "for anyone". 1002 in the seeded list marks that it is done.
const ELDERS = { mark: 1002, ids: ['l10-makadii', 'l10-ndafara', 'l10-sarai'] };
// Gogo's own lines. A child hears them and answers, but is never asked to say them.
const HEAR_ONLY = ['l10-wakadiiwo', 'l10-famba'];
// Phrases that sound or look so alike that they must never be rival answers to one question.
const TWINS = [['l12-sarai', 'l10-sarai'], ['l1-makadii', 'l10-makadii'], ['l1-ndiripo', 'l10-ndiripo', 'l10-wakadiiwo'], ['l9-ndinofara', 'l11-masikati']];
const twins = (a, b) => a.id !== b.id && TWINS.some(t => t.includes(a.id) && t.includes(b.id));
// What a grown-up answers when a child greets them. Z confirmed it. Shown beside the first phrase when it is recorded.
const ANSWER_BACK = { 'l1-ndiripo': 'l10-wakadiiwo' };
// Lines another grown-up can record, from several lessons, in the order to read them out.
// Only lines a grandparent would really say to a child. A new friend asks "What is your name?", so that one is not here.
const VOICES = [
  { who: 'Gogo', ids: ['l10-wakadiiwo', 'l10-famba', 'b79-unenzara', 'b79-unenyota', 'b72-ndiani', 'x-gogo'] },
  { who: 'Sekuru', ids: ['b78-kuitachii', 'b76-unoonachii', 'b77-yakaitasei', 'b74-unodachii', 'x-sekuru'] },
];

// ---- For grown-ups who are learning. Every Shona word here is already in a phrase or a note above. ----
// How each lesson works, by lesson number.
const HOW = {
  1: 'Shona changes with who you are talking to. The -i at the end of "Mhoroi" shows respect to an elder. You also use it when you speak to several people. Your children use the respectful form to you. You answer them with the friend form: "Ndiripo, wakadiiwo?".',
  2: 'The word for "my" comes after the person. Use "vangu" for a parent or grandparent, to show respect, and "yangu" with "hanzvadzi".',
  11: 'You can use all of these with anyone.',
  12: 'Goodbye depends on who is staying behind: "Sara" to one friend, "Sarai" to an elder or to several people.',
  4: '"Ndokumbirawo" means "please may I have". Put any food or drink after it.',
  14: 'For the moments when a chat gets stuck. "Tauraizve" and "Ndinokudai" end in the respectful -i.',
  9: '"Ndine" means "I have", so in Shona you say "I have hunger" and "I have thirst".',
  8: '"Ndiri" and then a word that starts with "ku-" says what you are doing right now. "Ndakarara" is different: it means you are already asleep.',
  10: 'A whole conversation. Gogo says "wakadiiwo" to someone younger. You say "makadii" to Gogo.',
  3: 'These are for counting aloud. With real things, the start of the number can change.',
  13: 'Six to ten, for counting aloud.',
  6: '"Ndiri kuona" means "I see". Put any animal after it.',
  5: '"Bata" means "touch". This is how you speak to a friend or a child.',
  7: 'The colour comes after the thing. The two borrowed from English, green and blue, start with "ye-".',
};
// A tip for one phrase. It shows only while the phrase still has the wording above.
const TIPS = {
  'l1-mhoro': '"Hesi" and "Ndeipi" are also used with friends.', 'l1-makadii': '"Makadini?" is also heard.', 'l1-ndiripo': 'To your children or a friend: "Ndiripo, wakadiiwo?".', 'l8-kurara': 'On the way to bed: "Ndakuenda kunorara" (I am going to sleep).', 'l12-urombo': '"Ndine hurombo" is also said.',
  'l1-mvura': '"Ndinokumbirawo mvura" is fine too.', 'l1-maita': '"Maita" and "Mazvita" are also used. Clap gently with cupped hands as you say it.',
  'l2-hanzvadzi': 'Not for two brothers or two sisters.', 'l11-hongu': 'This is the polite yes. "Ehe" is the everyday one.', 'l11-aiwa': '"Kwete" also means no. Which one fits depends on the moment.', 'l3-1': '"Imwe" is also used.',
  'l12-zitarangu': 'Add your own name at the end.', 'l12-zitarako': 'To an elder: "Munonzi ani?".', 'l8-kutamba': 'The same word also means dancing.', 'l8-kuverenga': 'The same word also means counting.',
  'l14-tauraizve': 'To a friend: "Taurazve". You can also ask "Matii?" (what did you say?), or "Watii?" to a friend.', 'l14-ndaguta': 'To turn down more food politely: "Maita basa, ndaguta".', 'l14-ndinokudai': 'To your children or a friend: "Ndinokuda".',
  'l9-ndasuwa': '"Ndakusuwa" is "I miss you".', 'l10-makadii': 'For Sekuru: "Makadii, Sekuru?".', 'l10-ndafara': 'To a friend, leave off the last -i: "Ndafara kukuona".', 'b78-kuitachii': 'To an elder: "Muri kuitei?".',
};
// When to say it, where the line above is written for the parent who records.
const WHEN = { 'l12-zitarangu': 'Saying who you are.', 'l1-mvura': 'Asking politely.', 'x-wagona': 'When someone does something well.', 'x-gogo': 'A grandparent praising a grandchild.', 'x-sekuru': 'A grandparent praising a grandchild.', 'l10-wakadiiwo': 'Gogo answers someone younger.', 'l10-famba': 'Gogo says this to one person who is leaving.' };
