// Every competition the site knows about. `active` ones are built on each run.
// names/short are shown in the interface (en, Québec fr, Latin American es).
// aliases add extra spellings for title matching, keyed by ESPN team abbreviation.
export const LEAGUES = {
  nba: {
    sport: 'basketball', espn: 'basketball/nba', tz: 'America/New_York', color: '#1d428a', active: true,
    names: { en: 'National Basketball Association', fr: 'Association nationale de basketball', es: 'Asociación Nacional de Básquetbol' },
    short: { en: 'NBA', fr: 'NBA', es: 'NBA' },
    aliases: { PHI: ['Sixers'], POR: ['Blazers'], MIN: ['Wolves'], CLE: ['Cavs'], DAL: ['Mavs'], GS: ['Golden State'], OKC: ['Oklahoma City'] },
  },
  nhl: {
    sport: 'hockey', espn: 'hockey/nhl', tz: 'America/New_York', color: '#000000', active: true,
    names: { en: 'National Hockey League', fr: 'Ligue nationale de hockey', es: 'Liga Nacional de Hockey' },
    short: { en: 'NHL', fr: 'LNH', es: 'NHL' },
    aliases: { VGK: ['Knights'], OTT: ['Sénateurs'], MTL: ['Canadien', 'Habs'], UTAH: ['Utah Mammoth'] },
  },
  nfl: {
    sport: 'football', espn: 'football/nfl', tz: 'America/New_York', color: '#013369', active: true,
    names: { en: 'National Football League', fr: 'Ligue nationale de football', es: 'Liga Nacional de Fútbol Americano' },
    short: { en: 'NFL', fr: 'NFL', es: 'NFL' },
    aliases: { SF: ['Niners'] },
  },
  mlb: {
    sport: 'baseball', espn: 'baseball/mlb', tz: 'America/New_York', color: '#041e42', active: true,
    names: { en: 'Major League Baseball', fr: 'Ligue majeure de baseball', es: 'Grandes Ligas de Béisbol' },
    short: { en: 'MLB', fr: 'MLB', es: 'MLB' },
    aliases: { ARI: ['D-backs', 'Dbacks'], TOR: ['Jays'], ATH: ["A's"] },
  },
  f1: {
    sport: 'motorsport', espn: null, tz: 'UTC', color: '#e10600', active: true,
    names: { en: 'Formula 1', fr: 'Formule 1', es: 'Fórmula 1' }, short: { en: 'F1', fr: 'F1', es: 'F1' }, aliases: {},
  },
  // Next in line (phase 1b): data and channels exist, highlight sources still to confirm.
  wnba: { sport: 'basketball', espn: 'basketball/wnba', tz: 'America/New_York', color: '#ff6f00', active: false,
    names: { en: "Women's National Basketball Association", fr: 'WNBA', es: 'WNBA' }, short: { en: 'WNBA', fr: 'WNBA', es: 'WNBA' }, aliases: {} },
  pwhl: { sport: 'hockey', espn: 'hockey/pwhl', tz: 'America/New_York', color: '#2e1a47', active: false,
    names: { en: "Professional Women's Hockey League", fr: 'Ligue professionnelle de hockey féminin', es: 'PWHL' }, short: { en: 'PWHL', fr: 'LPHF', es: 'PWHL' }, aliases: {} },
  cfl: { sport: 'football', espn: 'football/cfl', tz: 'America/Toronto', color: '#c8102e', active: false,
    names: { en: 'Canadian Football League', fr: 'Ligue canadienne de football', es: 'Liga Canadiense de Fútbol' }, short: { en: 'CFL', fr: 'LCF', es: 'CFL' }, aliases: {} },
};
export const ACTIVE = Object.keys(LEAGUES).filter(k => LEAGUES[k].active);
