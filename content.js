'use strict';
// Draft lesson content. Every item starts unchecked and with no recording,
// so children see nothing until a parent has recorded and checked it.
// who: 'friend' | 'elder' | 'any' (drives the "who are you talking to?" game)
const LESSONS = [
  { n: 1, title: 'Hello and thank you', art: 'mhoro',
    challenge: { text: 'At dinner, ask for water in Shona. Then say thank you and clap!', items: ['l1-mvura', 'l1-maita'] } },
];
// The vowel sounds sit beside the lessons as group 0. Each vowel has two items:
// the sound itself, and an example word that starts with it.
const SOUNDS = { n: 0, title: 'Sounds: a e i o u' };
// Praise is not taught or tested: it plays in the parent's voice after right answers.
const PRAISE = { n: 90, title: 'Praise' };
// Build it: phrases the child already knows, taken apart and put back together.
// The whole phrase is the lesson's own item; the pieces are group 91.
const PIECES = { n: 91, title: 'Build it: the pieces' };
const BUILDS = [{ whole: 'l1-ndiripo', parts: ['b-ndiripo', 'b-makadiiwo'] }, { whole: 'l1-mvura', parts: ['b-ndokumbirawo', 'b-mvura'] }];
const GROUPS = [...LESSONS, SOUNDS, PIECES, PRAISE];
const vowelPair = (v, like, word, english, note) => [
  { id: 's-' + v, lesson: 0, vowel: v, role: 'sound', shona: v, english: like, who: 'any', art: '', when: 'Say just the sound, short and clear.', note },
  { id: 's-' + v + '-word', lesson: 0, vowel: v, role: 'word', shona: word, english, who: 'any', art: word, when: 'Example word for the sound "' + v + '".', note: '' },
];
const SEED = [
  { id: 'b-ndiripo', lesson: 91, shona: 'Ndiripo', english: 'I am fine', who: 'any', art: 'fine', when: 'First half of "Ndiripo, makadiiwo?".', note: '' },
  { id: 'b-makadiiwo', lesson: 91, shona: 'Makadiiwo?', english: 'And you?', who: 'elder', art: 'andyou', when: 'Second half of "Ndiripo, makadiiwo?". To an elder, or to several people.', note: 'To a friend it would be "Wakadiiwo?".' },
  { id: 'b-ndokumbirawo', lesson: 91, shona: 'Ndokumbirawo', english: 'Please may I have', who: 'any', art: 'ask', when: 'First half of "Ndokumbirawo mvura". Later it goes in front of other food and drink words.', note: 'Please confirm this is the form you want. The longer form is "Ndinokumbirawo".' },
  { id: 'b-mvura', lesson: 91, shona: 'Mvura', english: 'Water', who: 'any', art: 'water', when: 'Second half of "Ndokumbirawo mvura".', note: '' },
  { id: 'x-wagona', lesson: 90, shona: 'Wagona!', english: 'Well done!', who: 'friend', art: '', emoji: '🌟', when: 'The app plays this when a child gets something right. Say it with a smile!', note: '' },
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
    note: 'You said "maybe" to this one, so please confirm. The longer form is "Ndinokumbirawo mvura". Very formal: "Ndapota ndipeiwo mvura".' },
  { id: 'l1-maita', lesson: 1, shona: 'Maita basa', english: 'Thank you', who: 'any', art: 'maita', clap: true,
    when: 'When someone gives you something or helps you.',
    note: 'You said Maita, Maita basa and Mazvita are all used. Please confirm this pick. Unsure: would you teach "Waita" or "Waita basa" for thanking one friend?' },
];
