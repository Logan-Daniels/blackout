// Every competition the site knows about. `active` ones are built on each run.
// names/short are shown in the interface (en, Québec fr, Latin American es).
// aliases add extra spellings for title matching, keyed by ESPN team abbreviation.
// soccer competitions all come from ESPN; tz decides which day "today" is for the refresh window
const soccer = (espn, tz, names, short, logo) => ({ sport: 'soccer', espn: 'soccer/' + espn, tz, color: '#3d195b', active: true, names, short, logo, aliases: {} });
const same = x => ({ en: x, fr: x, es: x });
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
  epl: soccer('eng.1', 'Europe/London', same('Premier League'), same('Premier League'), '/i/leaguelogos/soccer/500/23.png'),
  ucl: soccer('uefa.champions', 'Europe/London', { en: 'UEFA Champions League', fr: 'Ligue des champions de l’UEFA', es: 'UEFA Champions League' }, { en: 'Champions League', fr: 'Ligue des champions', es: 'Champions League' }, '/i/leaguelogos/soccer/500/2.png'),
  uel: soccer('uefa.europa', 'Europe/London', { en: 'UEFA Europa League', fr: 'Ligue Europa de l’UEFA', es: 'UEFA Europa League' }, { en: 'Europa League', fr: 'Ligue Europa', es: 'Europa League' }, '/i/leaguelogos/soccer/500/2310.png'),
  uecl: soccer('uefa.europa.conf', 'Europe/London', { en: 'UEFA Conference League', fr: 'Ligue Conférence de l’UEFA', es: 'UEFA Conference League' }, { en: 'Conference League', fr: 'Ligue Conférence', es: 'Conference League' }, '/i/leaguelogos/soccer/500/20296.png'),
  laliga: soccer('esp.1', 'Europe/Madrid', same('LaLiga'), same('LaLiga'), '/i/leaguelogos/soccer/500/15.png'),
  bundesliga: soccer('ger.1', 'Europe/Berlin', same('Bundesliga'), same('Bundesliga'), '/i/leaguelogos/soccer/500/10.png'),
  seriea: soccer('ita.1', 'Europe/Rome', same('Serie A'), same('Serie A'), '/i/leaguelogos/soccer/500/12.png'),
  ligue1: soccer('fra.1', 'Europe/Paris', same('Ligue 1'), same('Ligue 1'), '/i/leaguelogos/soccer/500/9.png'),
  mls: soccer('usa.1', 'America/New_York', same('Major League Soccer'), same('MLS'), '/i/leaguelogos/soccer/500/19.png'),
  uwcl: soccer('uefa.wchampions', 'Europe/London', { en: "UEFA Women's Champions League", fr: 'Ligue des champions féminine de l’UEFA', es: 'UEFA Champions League Femenina' }, { en: "Women's Champions League", fr: 'Ligue des champions féminine', es: 'Champions League Femenina' }, '/i/leaguelogos/soccer/500/2408.png'),
  // finished tournaments: imported once into pipeline/archive/ (see pipeline/tools/import-world-cup.mjs),
  // not fetched on every run; pin keeps their filter chip visible after the tournament
  wc: { ...soccer('fifa.world', 'America/New_York', { en: 'FIFA World Cup 2026', fr: 'Coupe du monde de la FIFA 2026', es: 'Copa Mundial de la FIFA 2026' },
    { en: 'World Cup 2026', fr: 'Coupe du monde 2026', es: 'Mundial 2026' }, '/i/leaguelogos/soccer/500/4.png'), active: false, archive: 'wc2026', pin: true },
  // Next in line (phase 1b): data and channels exist, highlight sources still to confirm.
  wnba: { sport: 'basketball', espn: 'basketball/wnba', tz: 'America/New_York', color: '#ff6f00', active: false,
    names: { en: "Women's National Basketball Association", fr: 'WNBA', es: 'WNBA' }, short: { en: 'WNBA', fr: 'WNBA', es: 'WNBA' }, aliases: {} },
  pwhl: { sport: 'hockey', espn: 'hockey/pwhl', tz: 'America/New_York', color: '#2e1a47', active: false,
    names: { en: "Professional Women's Hockey League", fr: 'Ligue professionnelle de hockey féminin', es: 'PWHL' }, short: { en: 'PWHL', fr: 'LPHF', es: 'PWHL' }, aliases: {} },
  cfl: { sport: 'football', espn: 'football/cfl', tz: 'America/Toronto', color: '#c8102e', active: false,
    names: { en: 'Canadian Football League', fr: 'Ligue canadienne de football', es: 'Liga Canadiense de Fútbol' }, short: { en: 'CFL', fr: 'LCF', es: 'CFL' }, aliases: {} },
};
export const ACTIVE = Object.keys(LEAGUES).filter(k => LEAGUES[k].active);
