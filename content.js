'use strict';
// Draft lesson content. Every item starts unchecked and with no recording,
// so children see nothing until a parent has recorded and checked it.
// who: 'friend' | 'elder' | 'any' (drives the "who are you talking to?" game)
const LESSONS = [
  { n: 1, title: 'Hello and thank you', art: 'mhoro',
    challenge: { text: 'At dinner, ask for water in Shona. Then say thank you and clap!', items: ['l1-mvura', 'l1-maita'] } },
];
const SEED = [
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
