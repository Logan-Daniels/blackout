// Official YouTube highlight sources. One channel can feed several sources (the NBA channel has
// per-game videos and the nightly recap); each upload goes to the first source whose `include`
// matches its title. prio orders sources for a viewer (lower first), after country and language.
// kind 'game' = one video per game; 'nightly' = one video per night with a chapter per game.
// embed: false marks channels whose owner blocks playback on other sites even though the API
// reports them embeddable (tested in a real browser, Nov 2026: error 150 for NFL, NBA, MLB and
// WNBA uploads; NHL, Sportsnet, TSN, ESPN and Prime Video play). Those open on YouTube instead.
// si: 1 marks sources whose titles can hint at the result, so the player covers the title bar.
// Coverage (embeddable, countries, spoiler titles) is in docs/COVERAGE.md.
const lgFrom = map => t => { for (const [re, lg] of map) if (re.test(t)) return lg; return null; };
export const SOURCES = [
  { id: 'nba', handle: 'NBA', name: 'NBA', lang: 'en', leagues: ['nba'], kind: 'game', prio: 1, embed: false,
    include: /\| FULL GAME HIGHLIGHTS \|/i, ext: /^EXTENDED:/i, date: 'mdy' },
  { id: 'nbanight', handle: 'NBA', name: 'NBA Nightly Recap', lang: 'en', leagues: ['nba'], kind: 'nightly', prio: 5, embed: false,
    include: /^NBA's Nightly Recap \|/i, date: 'mdy' },
  { id: 'nhl', handle: 'NHL', name: 'NHL', lang: 'en', leagues: ['nhl'], kind: 'game', prio: 1,
    include: /\| NHL Highlights \|/i, date: 'mdy' },
  { id: 'nhlfr', handle: 'NHL', name: 'LNH', lang: 'fr', leagues: ['nhl'], kind: 'game', prio: 1,
    include: /\| Faits saillants$/i, date: 'dmy' },
  { id: 'sportsnet', handle: 'Sportsnet', name: 'Sportsnet', lang: 'en', leagues: ['nhl'], kind: 'game', prio: 2,
    include: /^NHL Highlights \|/i, date: 'mdy' },
  { id: 'tsn', handle: 'tsn_sports', name: 'TSN', lang: 'en', leagues: ['nhl', 'nba'], kind: 'game', prio: 3,
    include: /\| (NHL|NBA) Highlights$/i, league: lgFrom([[/NHL Highlights$/i, 'nhl'], [/NBA Highlights$/i, 'nba']]) },
  { id: 'nfl', handle: 'NFL', name: 'NFL', lang: 'en', leagues: ['nfl'], kind: 'game', prio: 1, embed: false,
    include: /Game Highlights \|/i, exclude: /Every Game|Recap from/i },
  { id: 'mlb', handle: 'MLB', name: 'MLB', lang: 'en', leagues: ['mlb'], kind: 'game', prio: 1, embed: false,
    include: /Game Highlights/i, date: 'mdy' },
  { id: 'espndeportes', handle: 'espndeportes', name: 'ESPN Deportes', lang: 'es', leagues: ['nba', 'nfl', 'mlb'], kind: 'game', prio: 4, si: 1,
    include: /\| (NBA|NFL|MLB) \| Highlights$/i, league: lgFrom([[/\| NBA \|/i, 'nba'], [/\| NFL \|/i, 'nfl'], [/\| MLB \|/i, 'mlb']]) },
  // F1: the official channel and Sky Sports F1 block playback on other sites (tested from the UK);
  // TSN's race highlights are Canada-only, so they could not be tested from here.
  { id: 'f1', handle: 'Formula1', name: 'Formula 1', lang: 'en', leagues: ['f1'], kind: 'game', prio: 1, embed: false,
    include: /Highlights \| \d{4} .+ Grand Prix$/i, exclude: /FP[123]|Practice/i },
  { id: 'skyf1', handle: 'SkySportsF1', name: 'Sky Sports F1', lang: 'en', leagues: ['f1'], kind: 'game', prio: 2, embed: false,
    include: /Grand Prix .*Highlights/i, exclude: /Practice|FP[123]/i },
  { id: 'tsnf1', handle: 'tsn_sports', name: 'TSN', lang: 'en', leagues: ['f1'], kind: 'game', prio: 2,
    include: /^Formula 1: .+ \| FULL HIGHLIGHTS$/i },
];
