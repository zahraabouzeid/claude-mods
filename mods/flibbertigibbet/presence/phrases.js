export const PHRASES = {
  working: [
    'Flibbertigibbeting with Claude…',
    'Discombobulating with Claude…',
    'Recombobulating with Claude…',
    'Shenaniganing with Claude…',
    'Overengineering with Claude…',
    'Boondoggling with Claude…',
    'Hullaballooing with Claude…',
    'Whatchamacalliting with Claude…',
    'Razzmatazzing with Claude…',
    'Tomfoolering with Claude…',
    'Prestidigitating with Claude…',
    'Skedaddling with Claude…',
    'Lollygagging with Claude…',
    'Dilly-dallying with Claude…',
    'Fiddle-faddling with Claude…',
    'Kerfuffling with Claude…',
    'Moonwalking with Claude…',
    'Schlepping with Claude…',
    'Noodling with Claude…',
    'Honking with Claude…',
    'Gitifying with Claude…',
  ],
  waiting: ['Awaiting input…', 'Touching grass…', 'Got distracted…'],
  idle: ['Collecting dust…'],
}

export function pick(status, previous, random = Math.random) {
  const choices = PHRASES[status].filter(phrase => phrase !== previous)
  return choices[Math.floor(random() * choices.length)]
}
