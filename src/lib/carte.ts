export const SITES: Record<string, { nom: string; lon: number; lat: number }> = {
  'saint-denis': { nom: 'Saint-Denis', lon: 55.45, lat: -20.88 },
  'saint-paul': { nom: 'Saint-Paul', lon: 55.28, lat: -21.01 },
  'saint-gilles': { nom: 'Saint-Gilles', lon: 55.23, lat: -21.055 },
  'saint-leu': { nom: 'Saint-Leu', lon: 55.295, lat: -21.165 },
  'etang-sale': { nom: 'L’Étang-Salé', lon: 55.35, lat: -21.265 },
  'saint-pierre': { nom: 'Saint-Pierre', lon: 55.48, lat: -21.33 },
  'saint-philippe': { nom: 'Saint-Philippe', lon: 55.76, lat: -21.35 },
  'sainte-rose': { nom: 'Sainte-Rose', lon: 55.785, lat: -21.13 },
  'saint-benoit': { nom: 'Saint-Benoît', lon: 55.71, lat: -21.04 },
  mafate: { nom: 'Mafate', lon: 55.41, lat: -21.05 },
  salazie: { nom: 'Salazie', lon: 55.53, lat: -21.03 },
  cilaos: { nom: 'Cilaos', lon: 55.47, lat: -21.135 },
  'plaine-des-palmistes': { nom: 'Plaine-des-Palmistes', lon: 55.63, lat: -21.135 },
  fournaise: { nom: 'Piton de la Fournaise', lon: 55.71, lat: -21.24 },
}
export const placer = (lon: number, lat: number) => ({ x: (lon - 55.2) * 1399, y: (-20.85 - lat) * 1500 })
export const CONTOUR = 'M823 380L843 393L893 415L908 431L913 461L908 486L898 512L873 621L868 653L873 681L868 712L858 740L828 750L777 747L752 752L707 775L677 780L641 780L621 770L596 780L561 780L526 778L495 770L470 757L430 724L385 714L329 691L304 679L294 666L284 651L279 641L264 638L218 636L208 633L198 610L153 555L133 524L128 489L128 464L123 441L67 362L47 329L37 296L37 268L42 241L57 215L107 195L123 172L128 144L123 124L133 114L133 101L123 94L143 84L188 84L228 53L289 20L359 18L379 20L420 35L440 38L460 30L480 38L531 38L551 46L566 58L631 71L652 84L662 94L692 127L702 149L707 198L717 215L752 251L757 261L757 291L762 306L767 319L772 327L798 337L803 344L808 352Z'
