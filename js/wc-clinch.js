// The World Cup edition's group and bracket engine, ported unchanged from legacy/world-cup-2026/index.html:
// group tables with FIFA's tiebreakers, the ranking of third-placed teams, FIFA's table of which third-placed
// team goes to which Round of 32 slot, and the clinching engine, which names a team in a knockout slot only
// when that holds in every way the unrevealed games could still go (so it never gives anything away).
// clinchedSides() at the end connects it to this site's games. 2026 World Cup only.
/* eslint-disable */
const t = (k) => k; // the engine's slot labels (srcLabel) aren't used here
const GROUPS = {"A": ["Mexico", "South Africa", "South Korea", "Czechia"], "B": ["Canada", "Bosnia and Herzegovina", "Qatar", "Switzerland"], "C": ["Brazil", "Morocco", "Haiti", "Scotland"], "D": ["United States", "Paraguay", "Australia", "Türkiye"], "E": ["Germany", "Curaçao", "Côte d'Ivoire", "Ecuador"], "F": ["Netherlands", "Japan", "Sweden", "Tunisia"], "G": ["Belgium", "Egypt", "Iran", "New Zealand"], "H": ["Spain", "Cabo Verde", "Saudi Arabia", "Uruguay"], "I": ["France", "Senegal", "Iraq", "Norway"], "J": ["Argentina", "Algeria", "Austria", "Jordan"], "K": ["Portugal", "DR Congo", "Uzbekistan", "Colombia"], "L": ["England", "Croatia", "Ghana", "Panama"]};
const GROUP_FIXTURES = [["A1", "A", "Mexico", "South Africa", "2026-06-11T15:00:00-04:00", "Estadio Azteca, Mexico City", "Fox"], ["A2", "A", "South Korea", "Czechia", "2026-06-11T22:00:00-04:00", "Estadio Akron, Guadalajara", "FS1"], ["A3", "A", "Czechia", "South Africa", "2026-06-18T12:00:00-04:00", "Mercedes-Benz Stadium, Atlanta", "Fox"], ["A4", "A", "Mexico", "South Korea", "2026-06-18T21:00:00-04:00", "Estadio Akron, Guadalajara", "Fox"], ["A5", "A", "Czechia", "Mexico", "2026-06-24T21:00:00-04:00", "Estadio Azteca, Mexico City", "Fox"], ["A6", "A", "South Africa", "South Korea", "2026-06-24T21:00:00-04:00", "Estadio BBVA, Monterrey", "FS1"], ["B1", "B", "Canada", "Bosnia and Herzegovina", "2026-06-12T15:00:00-04:00", "BMO Field, Toronto", "Fox"], ["B2", "B", "Qatar", "Switzerland", "2026-06-13T15:00:00-04:00", "Levi's Stadium, Santa Clara", "Fox"], ["B3", "B", "Switzerland", "Bosnia and Herzegovina", "2026-06-18T15:00:00-04:00", "SoFi Stadium, Inglewood", "Fox"], ["B4", "B", "Canada", "Qatar", "2026-06-18T18:00:00-04:00", "BC Place, Vancouver", "FS1"], ["B5", "B", "Switzerland", "Canada", "2026-06-24T15:00:00-04:00", "BC Place, Vancouver", "Fox"], ["B6", "B", "Bosnia and Herzegovina", "Qatar", "2026-06-24T15:00:00-04:00", "Lumen Field, Seattle", "FS1"], ["C1", "C", "Brazil", "Morocco", "2026-06-13T18:00:00-04:00", "MetLife Stadium, East Rutherford", "FS1"], ["C2", "C", "Haiti", "Scotland", "2026-06-13T21:00:00-04:00", "Gillette Stadium, Foxborough", "FS1"], ["C3", "C", "Scotland", "Morocco", "2026-06-19T18:00:00-04:00", "Gillette Stadium, Foxborough", "Fox"], ["C4", "C", "Brazil", "Haiti", "2026-06-19T20:30:00-04:00", "Lincoln Financial Field, Philadelphia", "Fox"], ["C5", "C", "Scotland", "Brazil", "2026-06-24T18:00:00-04:00", "Hard Rock Stadium, Miami", "Fox"], ["C6", "C", "Morocco", "Haiti", "2026-06-24T18:00:00-04:00", "Mercedes-Benz Stadium, Atlanta", "FS1"], ["D1", "D", "United States", "Paraguay", "2026-06-12T21:00:00-04:00", "SoFi Stadium, Inglewood", "Fox"], ["D2", "D", "Australia", "Türkiye", "2026-06-13T00:00:00-04:00", "BC Place, Vancouver", "FS1"], ["D3", "D", "United States", "Australia", "2026-06-19T15:00:00-04:00", "Lumen Field, Seattle", "Fox"], ["D4", "D", "Türkiye", "Paraguay", "2026-06-19T23:00:00-04:00", "Levi's Stadium, Santa Clara", "FS1"], ["D5", "D", "Türkiye", "United States", "2026-06-25T22:00:00-04:00", "SoFi Stadium, Inglewood", "Fox"], ["D6", "D", "Paraguay", "Australia", "2026-06-25T22:00:00-04:00", "Levi's Stadium, Santa Clara", "FS1"], ["E1", "E", "Germany", "Curaçao", "2026-06-14T13:00:00-04:00", "NRG Stadium, Houston", "Fox"], ["E2", "E", "Côte d'Ivoire", "Ecuador", "2026-06-14T19:00:00-04:00", "Lincoln Financial Field, Philadelphia", "FS1"], ["E3", "E", "Germany", "Côte d'Ivoire", "2026-06-20T16:00:00-04:00", "BMO Field, Toronto", "Fox"], ["E4", "E", "Ecuador", "Curaçao", "2026-06-20T20:00:00-04:00", "Arrowhead Stadium, Kansas City", "FS1"], ["E5", "E", "Curaçao", "Côte d'Ivoire", "2026-06-25T16:00:00-04:00", "Lincoln Financial Field, Philadelphia", "FS1"], ["E6", "E", "Ecuador", "Germany", "2026-06-25T16:00:00-04:00", "MetLife Stadium, East Rutherford", "Fox"], ["F1", "F", "Netherlands", "Japan", "2026-06-14T16:00:00-04:00", "AT&T Stadium, Arlington", "Fox"], ["F2", "F", "Sweden", "Tunisia", "2026-06-14T22:00:00-04:00", "Estadio BBVA, Monterrey", "FS1"], ["F3", "F", "Netherlands", "Sweden", "2026-06-20T13:00:00-04:00", "NRG Stadium, Houston", "Fox"], ["F4", "F", "Tunisia", "Japan", "2026-06-20T00:00:00-04:00", "Estadio BBVA, Monterrey", "FS1"], ["F5", "F", "Japan", "Sweden", "2026-06-25T19:00:00-04:00", "AT&T Stadium, Arlington", "FS1"], ["F6", "F", "Tunisia", "Netherlands", "2026-06-25T19:00:00-04:00", "Arrowhead Stadium, Kansas City", "Fox"], ["G1", "G", "Belgium", "Egypt", "2026-06-15T15:00:00-04:00", "Lumen Field, Seattle", "Fox"], ["G2", "G", "Iran", "New Zealand", "2026-06-15T21:00:00-04:00", "SoFi Stadium, Inglewood", "FS1"], ["G3", "G", "Belgium", "Iran", "2026-06-21T15:00:00-04:00", "SoFi Stadium, Inglewood", "FS1"], ["G4", "G", "New Zealand", "Egypt", "2026-06-21T21:00:00-04:00", "BC Place, Vancouver", "FS1"], ["G5", "G", "Egypt", "Iran", "2026-06-26T23:00:00-04:00", "Lumen Field, Seattle", "FS1"], ["G6", "G", "New Zealand", "Belgium", "2026-06-26T23:00:00-04:00", "BC Place, Vancouver", "Fox"], ["H1", "H", "Spain", "Cabo Verde", "2026-06-15T12:00:00-04:00", "Mercedes-Benz Stadium, Atlanta", "Fox"], ["H2", "H", "Saudi Arabia", "Uruguay", "2026-06-15T18:00:00-04:00", "Hard Rock Stadium, Miami", "FS1"], ["H3", "H", "Spain", "Saudi Arabia", "2026-06-21T12:00:00-04:00", "Mercedes-Benz Stadium, Atlanta", "Fox"], ["H4", "H", "Uruguay", "Cabo Verde", "2026-06-21T18:00:00-04:00", "Hard Rock Stadium, Miami", "FS1"], ["H5", "H", "Cabo Verde", "Saudi Arabia", "2026-06-26T20:00:00-04:00", "NRG Stadium, Houston", "FS1"], ["H6", "H", "Uruguay", "Spain", "2026-06-26T20:00:00-04:00", "Estadio Akron, Guadalajara", "Fox"], ["I1", "I", "France", "Senegal", "2026-06-16T15:00:00-04:00", "MetLife Stadium, East Rutherford", "Fox"], ["I2", "I", "Iraq", "Norway", "2026-06-16T18:00:00-04:00", "Gillette Stadium, Foxborough", "Fox"], ["I3", "I", "France", "Iraq", "2026-06-22T17:00:00-04:00", "Lincoln Financial Field, Philadelphia", "Fox"], ["I4", "I", "Norway", "Senegal", "2026-06-22T20:00:00-04:00", "MetLife Stadium, East Rutherford", "Fox"], ["I5", "I", "Norway", "France", "2026-06-26T15:00:00-04:00", "Gillette Stadium, Foxborough", "Fox"], ["I6", "I", "Senegal", "Iraq", "2026-06-26T15:00:00-04:00", "BMO Field, Toronto", "FS1"], ["J1", "J", "Argentina", "Algeria", "2026-06-16T21:00:00-04:00", "Arrowhead Stadium, Kansas City", "Fox"], ["J2", "J", "Austria", "Jordan", "2026-06-17T00:00:00-04:00", "Levi's Stadium, Santa Clara", "FS1"], ["J3", "J", "Argentina", "Austria", "2026-06-22T13:00:00-04:00", "AT&T Stadium, Arlington", "Fox"], ["J4", "J", "Jordan", "Algeria", "2026-06-22T23:00:00-04:00", "Levi's Stadium, Santa Clara", "FS1"], ["J5", "J", "Jordan", "Argentina", "2026-06-27T22:00:00-04:00", "AT&T Stadium, Arlington", "Fox"], ["J6", "J", "Algeria", "Austria", "2026-06-27T22:00:00-04:00", "Arrowhead Stadium, Kansas City", "FS1"], ["K1", "K", "Portugal", "DR Congo", "2026-06-17T13:00:00-04:00", "NRG Stadium, Houston", "Fox"], ["K2", "K", "Uzbekistan", "Colombia", "2026-06-17T22:00:00-04:00", "Estadio Azteca, Mexico City", "FS1"], ["K3", "K", "Portugal", "Uzbekistan", "2026-06-23T13:00:00-04:00", "NRG Stadium, Houston", "Fox"], ["K4", "K", "Colombia", "DR Congo", "2026-06-23T22:00:00-04:00", "Estadio Akron, Guadalajara", "FS1"], ["K5", "K", "Colombia", "Portugal", "2026-06-27T19:30:00-04:00", "Hard Rock Stadium, Miami", "Fox"], ["K6", "K", "DR Congo", "Uzbekistan", "2026-06-27T19:30:00-04:00", "Mercedes-Benz Stadium, Atlanta", "FS1"], ["L1", "L", "England", "Croatia", "2026-06-17T16:00:00-04:00", "AT&T Stadium, Arlington", "Fox"], ["L2", "L", "Ghana", "Panama", "2026-06-17T19:00:00-04:00", "BMO Field, Toronto", "FS1"], ["L3", "L", "England", "Ghana", "2026-06-23T16:00:00-04:00", "Gillette Stadium, Foxborough", "Fox"], ["L4", "L", "Panama", "Croatia", "2026-06-23T19:00:00-04:00", "BMO Field, Toronto", "Fox"], ["L5", "L", "Panama", "England", "2026-06-27T17:00:00-04:00", "MetLife Stadium, East Rutherford", "Fox"], ["L6", "L", "Croatia", "Ghana", "2026-06-27T17:00:00-04:00", "Lincoln Financial Field, Philadelphia", "FS1"]];
const KO = [["73", "R32", "R:A", "R:B", "2026-06-28T15:00:00-04:00", "SoFi Stadium, Los Angeles", "A"], ["74", "R32", "W:E", "T:A,B,C,D,F", "2026-06-29T16:30:00-04:00", "Gillette Stadium, Boston", "A"], ["75", "R32", "W:F", "R:C", "2026-06-29T21:00:00-04:00", "Estadio BBVA, Monterrey", "A"], ["76", "R32", "W:C", "R:F", "2026-06-29T13:00:00-04:00", "NRG Stadium, Houston", "B"], ["77", "R32", "W:I", "T:C,D,F,G,H", "2026-06-30T17:00:00-04:00", "MetLife Stadium, New York/New Jersey", "A"], ["78", "R32", "R:E", "R:I", "2026-06-30T13:00:00-04:00", "AT&T Stadium, Dallas", "B"], ["79", "R32", "W:A", "T:C,E,F,H,I", "2026-06-30T21:00:00-04:00", "Estadio Azteca, Mexico City", "B"], ["80", "R32", "W:L", "T:E,H,I,J,K", "2026-07-01T12:00:00-04:00", "Mercedes-Benz Stadium, Atlanta", "B"], ["81", "R32", "W:D", "T:B,E,F,I,J", "2026-07-01T20:00:00-04:00", "Levi's Stadium, San Francisco Bay Area", "A"], ["82", "R32", "W:G", "T:A,E,H,I,J", "2026-07-01T16:00:00-04:00", "Lumen Field, Seattle", "A"], ["83", "R32", "R:K", "R:L", "2026-07-02T19:00:00-04:00", "BMO Field, Toronto", "A"], ["84", "R32", "W:H", "R:J", "2026-07-02T15:00:00-04:00", "SoFi Stadium, Los Angeles", "A"], ["85", "R32", "W:B", "T:E,F,G,I,J", "2026-07-02T23:00:00-04:00", "BC Place, Vancouver", "B"], ["86", "R32", "W:J", "R:H", "2026-07-03T18:00:00-04:00", "Hard Rock Stadium, Miami", "B"], ["87", "R32", "W:K", "T:D,E,I,J,L", "2026-07-03T21:30:00-04:00", "Arrowhead Stadium, Kansas City", "B"], ["88", "R32", "R:D", "R:G", "2026-07-03T14:00:00-04:00", "AT&T Stadium, Dallas", "B"], ["89", "R16", "MW:74", "MW:77", "2026-07-04T17:00:00-04:00", "Lincoln Financial Field, Philadelphia", "A"], ["90", "R16", "MW:73", "MW:75", "2026-07-04T13:00:00-04:00", "NRG Stadium, Houston", "A"], ["91", "R16", "MW:76", "MW:78", "2026-07-05T16:00:00-04:00", "MetLife Stadium, New York/New Jersey", "B"], ["92", "R16", "MW:79", "MW:80", "2026-07-05T20:00:00-04:00", "Estadio Azteca, Mexico City", "B"], ["93", "R16", "MW:83", "MW:84", "2026-07-06T15:00:00-04:00", "AT&T Stadium, Dallas", "A"], ["94", "R16", "MW:81", "MW:82", "2026-07-06T20:00:00-04:00", "Lumen Field, Seattle", "A"], ["95", "R16", "MW:86", "MW:88", "2026-07-07T12:00:00-04:00", "Mercedes-Benz Stadium, Atlanta", "B"], ["96", "R16", "MW:85", "MW:87", "2026-07-07T16:00:00-04:00", "BC Place, Vancouver", "B"], ["97", "QF", "MW:89", "MW:90", "2026-07-09T16:00:00-04:00", "Gillette Stadium, Boston", "A"], ["98", "QF", "MW:93", "MW:94", "2026-07-10T15:00:00-04:00", "SoFi Stadium, Los Angeles", "A"], ["99", "QF", "MW:91", "MW:92", "2026-07-11T17:00:00-04:00", "Hard Rock Stadium, Miami", "B"], ["100", "QF", "MW:95", "MW:96", "2026-07-11T21:00:00-04:00", "Arrowhead Stadium, Kansas City", "B"], ["101", "SF", "MW:97", "MW:98", "2026-07-14T15:00:00-04:00", "AT&T Stadium, Dallas", "A"], ["102", "SF", "MW:99", "MW:100", "2026-07-15T15:00:00-04:00", "Mercedes-Benz Stadium, Atlanta", "B"], ["103", "3P", "ML:101", "ML:102", "2026-07-18T17:00:00-04:00", "Hard Rock Stadium, Miami", "F"], ["104", "F", "MW:101", "MW:102", "2026-07-19T15:00:00-04:00", "MetLife Stadium, New York/New Jersey", "F"]];
const ALIASES = {"Mexico": ["mexico"], "South Africa": ["south africa", "rsa"], "South Korea": ["south korea", "korea republic", "korea", "republic of korea"], "Czechia": ["czechia", "czech republic", "czech"], "Canada": ["canada"], "Bosnia and Herzegovina": ["bosnia and herzegovina", "bosnia & herzegovina", "bosnia", "bih", "bosnia herzegovina"], "Qatar": ["qatar"], "Switzerland": ["switzerland", "swiss"], "Brazil": ["brazil", "brasil"], "Morocco": ["morocco", "maroc"], "Haiti": ["haiti"], "Scotland": ["scotland"], "United States": ["united states", "usa", "u.s.", "us men", "usmnt", "u s a"], "Paraguay": ["paraguay"], "Australia": ["australia", "socceroos"], "Türkiye": ["turkiye", "türkiye", "turkey"], "Germany": ["germany", "deutschland"], "Curaçao": ["curacao", "curaçao"], "Côte d'Ivoire": ["cote d'ivoire", "côte d'ivoire", "ivory coast", "cote divoire", "cote d ivoire", "ivorycoast"], "Ecuador": ["ecuador"], "Netherlands": ["netherlands", "holland", "dutch"], "Japan": ["japan"], "Sweden": ["sweden"], "Tunisia": ["tunisia"], "Belgium": ["belgium"], "Egypt": ["egypt"], "Iran": ["iran", "ir iran"], "New Zealand": ["new zealand", "nz"], "Spain": ["spain", "espana", "españa"], "Cabo Verde": ["cabo verde", "cape verde"], "Saudi Arabia": ["saudi arabia", "saudi", "ksa"], "Uruguay": ["uruguay"], "France": ["france"], "Senegal": ["senegal"], "Iraq": ["iraq"], "Norway": ["norway"], "Argentina": ["argentina"], "Algeria": ["algeria"], "Austria": ["austria"], "Jordan": ["jordan"], "Portugal": ["portugal"], "DR Congo": ["dr congo", "congo dr", "democratic republic of congo", "drc", "d.r. congo", "congo"], "Uzbekistan": ["uzbekistan"], "Colombia": ["colombia"], "England": ["england"], "Croatia": ["croatia"], "Ghana": ["ghana"], "Panama": ["panama"]};
const SEED_VIDEOS = {};   // no hard-coded videos; highlights come only from the build (data.json)
const TSN_UPLOADS_PLAYLIST = 'UU--i2rV5NCxiEIPefr3l-zQ';
const TSN_CHANNEL_ID = 'UC--i2rV5NCxiEIPefr3l-zQ';
var FIFA_RANK = {"Argentina": 1, "Spain": 2, "France": 3, "England": 4, "Brazil": 5, "Netherlands": 6, "Portugal": 7, "Belgium": 8, "Croatia": 9, "Germany": 10, "Morocco": 11, "Colombia": 12, "Uruguay": 13, "Japan": 14, "United States": 15, "Mexico": 16, "Switzerland": 17, "Senegal": 18, "Iran": 19, "Austria": 20, "Ecuador": 21, "South Korea": 22, "Australia": 23, "Norway": 24, "Sweden": 25, "Türkiye": 26, "Egypt": 27, "Canada": 28, "Panama": 29, "Côte d'Ivoire": 30, "Tunisia": 31, "Algeria": 32, "Qatar": 33, "Scotland": 34, "Czechia": 35, "Paraguay": 36, "Iraq": 37, "DR Congo": 38, "Uzbekistan": 39, "Saudi Arabia": 40, "Jordan": 41, "South Africa": 42, "Ghana": 43, "Cabo Verde": 44, "Bosnia and Herzegovina": 45, "Curaçao": 46, "Haiti": 47, "New Zealand": 48};   // approx men’s FIFA ranking (lower = better); used only as the last group/third-place tiebreaker. EDITABLE.

/* ===== Bracket engine (browser global + Node-eval friendly) ===== */

// Index group fixtures by group
function groupMatches(g){ return GROUP_FIXTURES.filter(function(m){return m[1]===g;}); }
function koById(id){ return KO.find(function(m){return m[0]===id;}); }
// Feeders of a knockout match: the two earlier matches whose winners (or losers,
// for the third-place game) contest it. Returns [topId, bottomId], or null for R32.
function koFeeders(m){
  function dep(s){ var x=/^M[WL]:(\d+)$/.exec(s||''); return x?x[1]:null; }
  var a=dep(m[2]), b=dep(m[3]); return (a&&b)?[a,b]:null;
}
// True top-to-bottom bracket order via in-order DFS from the final (match 104).
// Rendering each round in this order, with equal-height slots (.bx-slot), makes
// every match sit centred between the two matches whose winners feed into it.
var BRACKET_ORDER=(function(){
  var order=[];
  (function visit(id){ var m=koById(id); if(!m) return; var f=koFeeders(m); if(f) visit(f[0]); order.push(id); if(f) visit(f[1]); })('104');
  return order;
})();
function bracketRound(rk){ return BRACKET_ORDER.filter(function(id){ var m=koById(id); return m&&m[1]===rk; }).map(koById); }

// Derive the 8 third-place slots and their pools from KO data
function thirdSlots(){
  var out=[];
  KO.forEach(function(m){
    [m[2],m[3]].forEach(function(src,i){
      if(src.indexOf('T:')===0){
        out.push({match:m[0], side:(i===0?'home':'away'), pool:src.slice(2).split(',')});
      }
    });
  });
  return out; // 8 entries
}

// --- Group standings from scores ---
function teamRow(team){ return {team:team,p:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,pts:0}; }

var ALL_DISC = {};   // team -> conduct points (lower = better); populated by the app from card data
function computeStandings(g, gScore, disc){
  var rows={}; GROUPS[g].forEach(function(t){ rows[t]=teamRow(t); });
  var played=0, total=groupMatches(g).length;
  groupMatches(g).forEach(function(m){
    var s=gScore[m[0]];
    if(!s || s[0]===null || s[1]===null || s[0]==='' || s[1]==='') return;
    var h=+s[0], a=+s[1]; if(isNaN(h)||isNaN(a)) return;
    played++;
    var rh=rows[m[2]], ra=rows[m[3]];
    rh.p++; ra.p++; rh.gf+=h; rh.ga+=a; ra.gf+=a; ra.ga+=h;
    if(h>a){ rh.w++; ra.l++; rh.pts+=3; }
    else if(h<a){ ra.w++; rh.l++; ra.pts+=3; }
    else { rh.d++; ra.d++; rh.pts++; ra.pts++; }
  });
  Object.keys(rows).forEach(function(t){ rows[t].gd=rows[t].gf-rows[t].ga; });
  // head-to-head helper among a tied subset
  function h2h(subset){
    var hr={}; subset.forEach(function(t){ hr[t]=teamRow(t); });
    groupMatches(g).forEach(function(m){
      if(subset.indexOf(m[2])<0 || subset.indexOf(m[3])<0) return;
      var s=gScore[m[0]]; if(!s||s[0]===''||s[1]===''||s[0]===null||s[1]===null) return;
      var h=+s[0],a=+s[1]; if(isNaN(h)||isNaN(a)) return;
      var rh=hr[m[2]], ra=hr[m[3]];
      rh.gf+=h; rh.ga+=a; ra.gf+=a; ra.ga+=h;
      if(h>a) rh.pts+=3; else if(h<a) ra.pts+=3; else { rh.pts++; ra.pts++; }
    });
    subset.forEach(function(t){ hr[t].gd=hr[t].gf-hr[t].ga; });
    return hr;
  }
  var arr=Object.keys(rows).map(function(t){return rows[t];});
  if(!disc && typeof ALL_DISC!=='undefined' && ALL_DISC) disc=ALL_DISC;
  var FR=(typeof FIFA_RANK!=='undefined' && FIFA_RANK)?FIFA_RANK:{};
  arr.sort(function(x,y){
    if(y.pts!==x.pts) return y.pts-x.pts;                                        // points
    // head-to-head sub-table among all teams level on points
    var tiedNames=arr.filter(function(r){return r.pts===x.pts;}).map(function(r){return r.team;});
    if(tiedNames.length>1){
      var hr=h2h(tiedNames);
      if(hr[y.team].pts!==hr[x.team].pts) return hr[y.team].pts-hr[x.team].pts;   // 1. head-to-head points
      if(hr[y.team].gd !==hr[x.team].gd ) return hr[y.team].gd -hr[x.team].gd;    // 2. head-to-head goal difference
      if(hr[y.team].gf !==hr[x.team].gf ) return hr[y.team].gf -hr[x.team].gf;    // 3. head-to-head goals
    }
    if(y.gd!==x.gd) return y.gd-x.gd;                                            // 4. overall goal difference
    if(y.gf!==x.gf) return y.gf-x.gf;                                            // 5. overall goals
    if(disc){ var dx=disc[x.team]||0, dy=disc[y.team]||0; if(dx!==dy) return dx-dy; }  // 6. conduct (fewer cards ranks higher)
    var rx=FR[x.team]||999, ry=FR[y.team]||999; if(rx!==ry) return rx-ry;         // 7. FIFA World Ranking
    return GROUPS[g].indexOf(x.team)-GROUPS[g].indexOf(y.team);                   // final fallback
  });
  return {rows:arr, played:played, total:total, complete: played===total};
}

// Positions for a group given current state (pred uses gOrder; results uses scores)
function positionsForGroup(g, state){
  if(state.mode==='pred'){
    var ord=state.gOrder&&state.gOrder[g];
    if(ord && ord.length===4 && ord.every(Boolean)){
      return {pos:{1:ord[0],2:ord[1],3:ord[2],4:ord[3]}, complete:true};
    }
    return {pos:{}, complete:false};
  } else {
    var st=computeStandings(g, state.gScore||{});
    if(st.complete){
      return {pos:{1:st.rows[0].team,2:st.rows[1].team,3:st.rows[2].team,4:st.rows[3].team}, complete:true, st:st};
    }
    return {pos:{}, complete:false, st:st};
  }
}

// Ranked third-placed teams + qualifying set
function qualifiedThirds(state){
  if(state.mode==='pred'){
    var picks=(state.thirdPick||[]).slice();
    // map to {group, team}
    var list=picks.map(function(g){
      var p=positionsForGroup(g,state); return p.complete?{group:g,team:p.pos[3]}:null;
    }).filter(Boolean);
    return {list:list, set:list.map(function(x){return x.group;})};
  }
  // results: need all 12 groups complete to rank reliably; allow ranking of whatever is complete
  var thirds=[];
  Object.keys(GROUPS).forEach(function(g){
    var st=computeStandings(g, state.gScore||{});
    if(st.complete){ var r=st.rows[2]; thirds.push({group:g, team:r.team, pts:r.pts, gd:r.gd, gf:r.gf}); }
  });
  var FR=(typeof FIFA_RANK!=='undefined' && FIFA_RANK)?FIFA_RANK:{}, DC=(typeof ALL_DISC!=='undefined' && ALL_DISC)?ALL_DISC:{};
  thirds.sort(function(x,y){
    if(y.pts!==x.pts) return y.pts-x.pts;            // 1. points
    if(y.gd!==x.gd) return y.gd-x.gd;                // 2. goal difference
    if(y.gf!==x.gf) return y.gf-x.gf;                // 3. goals
    var dx=DC[x.team]||0, dy=DC[y.team]||0; if(dx!==dy) return dx-dy;     // 4. conduct
    var rx=FR[x.team]||999, ry=FR[y.team]||999; if(rx!==ry) return rx-ry; // 5. FIFA World Ranking
    return x.group<y.group?-1:1;
  });
  var top=thirds.slice(0,8);
  return {list:top, set:top.map(function(x){return x.group;}), allComplete: Object.keys(GROUPS).every(function(g){return computeStandings(g,state.gScore||{}).complete;})};
}

// FIFA 2026 Annex C: the official mapping of which group's 3rd-placed team
// plays each winner in the Round of 32, for every one of the 495 possible sets
// of eight qualifying third-placed groups. Packed as "COMBO:ASSIGN|..." where
// COMBO is the eight qualifying groups sorted, and ASSIGN gives the group whose
// 3rd is assigned to slots in THIRD_COLS order. This is authoritative (parsed and
// validated against the published table: every row is a pool-respecting
// permutation), and replaces the old bipartite-matching guess.
var THIRD_COLS=["79","85","81","74","82","77","87","80"]; // 1A,1B,1D,1E,1G,1I,1K,1L (3rd = away side)
var THIRD_COMBO=(function(){ var o={}, s="ABCDEFGH:HGBCAFDE|ABCDEFGI:CGBDAFEI|ABCDEFGJ:CGBDAFEJ|ABCDEFGK:CGBDAFEK|ABCDEFGL:CGBDAFLE|ABCDEFHI:HEBCAFDI|ABCDEFHJ:HJBCAFDE|ABCDEFHK:HEBCAFDK|ABCDEFHL:HFBCADLE|ABCDEFIJ:CJBDAFEI|ABCDEFIK:CEBDAFIK|ABCDEFIL:CEBDAFLI|ABCDEFJK:CJBDAFEK|ABCDEFJL:CJBDAFLE|ABCDEFKL:CEBDAFLK|ABCDEGHI:HGBCADEI|ABCDEGHJ:HGBCADEJ|ABCDEGHK:HGBCADEK|ABCDEGHL:HGBCADLE|ABCDEGIJ:EGBCADIJ|ABCDEGIK:EGBCADIK|ABCDEGIL:EGBCADLI|ABCDEGJK:EGBCADJK|ABCDEGJL:EGBCADLJ|ABCDEGKL:EGBCADLK|ABCDEHIJ:HJBCADEI|ABCDEHIK:HEBCADIK|ABCDEHIL:HEBCADLI|ABCDEHJK:HJBCADEK|ABCDEHJL:HJBCADLE|ABCDEHKL:HEBCADLK|ABCDEIJK:EJBCADIK|ABCDEIJL:EJBCADLI|ABCDEIKL:EIBCADLK|ABCDEJKL:EJBCADLK|ABCDFGHI:HGBCAFDI|ABCDFGHJ:HGBCAFDJ|ABCDFGHK:HGBCAFDK|ABCDFGHL:CGBDAFLH|ABCDFGIJ:CGBDAFIJ|ABCDFGIK:CGBDAFIK|ABCDFGIL:CGBDAFLI|ABCDFGJK:CGBDAFJK|ABCDFGJL:CGBDAFLJ|ABCDFGKL:CGBDAFLK|ABCDFHIJ:HJBCAFDI|ABCDFHIK:HFBCADIK|ABCDFHIL:HFBCADLI|ABCDFHJK:HJBCAFDK|ABCDFHJL:CJBDAFLH|ABCDFHKL:HFBCADLK|ABCDFIJK:CJBDAFIK|ABCDFIJL:CJBDAFLI|ABCDFIKL:CIBDAFLK|ABCDFJKL:CJBDAFLK|ABCDGHIJ:HGBCADIJ|ABCDGHIK:HGBCADIK|ABCDGHIL:HGBCADLI|ABCDGHJK:HGBCADJK|ABCDGHJL:HGBCADLJ|ABCDGHKL:HGBCADLK|ABCDGIJK:CJBDAGIK|ABCDGIJL:CJBDAGLI|ABCDGIKL:IGBCADLK|ABCDGJKL:CJBDAGLK|ABCDHIJK:HJBCADIK|ABCDHIJL:HJBCADLI|ABCDHIKL:HIBCADLK|ABCDHJKL:HJBCADLK|ABCDIJKL:IJBCADLK|ABCEFGHI:HGBCAFEI|ABCEFGHJ:HGBCAFEJ|ABCEFGHK:HGBCAFEK|ABCEFGHL:HGBCAFLE|ABCEFGIJ:EGBCAFIJ|ABCEFGIK:EGBCAFIK|ABCEFGIL:EGBCAFLI|ABCEFGJK:EGBCAFJK|ABCEFGJL:EGBCAFLJ|ABCEFGKL:EGBCAFLK|ABCEFHIJ:HJBCAFEI|ABCEFHIK:HEBCAFIK|ABCEFHIL:HEBCAFLI|ABCEFHJK:HJBCAFEK|ABCEFHJL:HJBCAFLE|ABCEFHKL:HEBCAFLK|ABCEFIJK:EJBCAFIK|ABCEFIJL:EJBCAFLI|ABCEFIKL:EIBCAFLK|ABCEFJKL:EJBCAFLK|ABCEGHIJ:HJBCAGEI|ABCEGHIK:EGBCAHIK|ABCEGHIL:EGBCAHLI|ABCEGHJK:HJBCAGEK|ABCEGHJL:HJBCAGLE|ABCEGHKL:EGBCAHLK|ABCEGIJK:EJBCAGIK|ABCEGIJL:EJBCAGLI|ABCEGIKL:EGBAICLK|ABCEGJKL:EJBCAGLK|ABCEHIJK:EJBCAHIK|ABCEHIJL:EJBCAHLI|ABCEHIKL:EIBCAHLK|ABCEHJKL:EJBCAHLK|ABCEIJKL:EJBAICLK|ABCFGHIJ:HGBCAFIJ|ABCFGHIK:HGBCAFIK|ABCFGHIL:HGBCAFLI|ABCFGHJK:HGBCAFJK|ABCFGHJL:HGBCAFLJ|ABCFGHKL:HGBCAFLK|ABCFGIJK:CJBFAGIK|ABCFGIJL:CJBFAGLI|ABCFGIKL:IGBCAFLK|ABCFGJKL:CJBFAGLK|ABCFHIJK:HJBCAFIK|ABCFHIJL:HJBCAFLI|ABCFHIKL:HIBCAFLK|ABCFHJKL:HJBCAFLK|ABCFIJKL:IJBCAFLK|ABCGHIJK:HJBCAGIK|ABCGHIJL:HJBCAGLI|ABCGHIKL:IGBCAHLK|ABCGHJKL:HJBCAGLK|ABCGIJKL:IJBCAGLK|ABCHIJKL:IJBCAHLK|ABDEFGHI:HGBDAFEI|ABDEFGHJ:HGBDAFEJ|ABDEFGHK:HGBDAFEK|ABDEFGHL:HGBDAFLE|ABDEFGIJ:EGBDAFIJ|ABDEFGIK:EGBDAFIK|ABDEFGIL:EGBDAFLI|ABDEFGJK:EGBDAFJK|ABDEFGJL:EGBDAFLJ|ABDEFGKL:EGBDAFLK|ABDEFHIJ:HJBDAFEI|ABDEFHIK:HEBDAFIK|ABDEFHIL:HEBDAFLI|ABDEFHJK:HJBDAFEK|ABDEFHJL:HJBDAFLE|ABDEFHKL:HEBDAFLK|ABDEFIJK:EJBDAFIK|ABDEFIJL:EJBDAFLI|ABDEFIKL:EIBDAFLK|ABDEFJKL:EJBDAFLK|ABDEGHIJ:HJBDAGEI|ABDEGHIK:EGBDAHIK|ABDEGHIL:EGBDAHLI|ABDEGHJK:HJBDAGEK|ABDEGHJL:HJBDAGLE|ABDEGHKL:EGBDAHLK|ABDEGIJK:EJBDAGIK|ABDEGIJL:EJBDAGLI|ABDEGIKL:EGBAIDLK|ABDEGJKL:EJBDAGLK|ABDEHIJK:EJBDAHIK|ABDEHIJL:EJBDAHLI|ABDEHIKL:EIBDAHLK|ABDEHJKL:EJBDAHLK|ABDEIJKL:EJBAIDLK|ABDFGHIJ:HGBDAFIJ|ABDFGHIK:HGBDAFIK|ABDFGHIL:HGBDAFLI|ABDFGHJK:HGBDAFJK|ABDFGHJL:HGBDAFLJ|ABDFGHKL:HGBDAFLK|ABDFGIJK:FJBDAGIK|ABDFGIJL:FJBDAGLI|ABDFGIKL:IGBDAFLK|ABDFGJKL:FJBDAGLK|ABDFHIJK:HJBDAFIK|ABDFHIJL:HJBDAFLI|ABDFHIKL:HIBDAFLK|ABDFHJKL:HJBDAFLK|ABDFIJKL:IJBDAFLK|ABDGHIJK:HJBDAGIK|ABDGHIJL:HJBDAGLI|ABDGHIKL:IGBDAHLK|ABDGHJKL:HJBDAGLK|ABDGIJKL:IJBDAGLK|ABDHIJKL:IJBDAHLK|ABEFGHIJ:HJBFAGEI|ABEFGHIK:EGBFAHIK|ABEFGHIL:EGBFAHLI|ABEFGHJK:HJBFAGEK|ABEFGHJL:HJBFAGLE|ABEFGHKL:EGBFAHLK|ABEFGIJK:EJBFAGIK|ABEFGIJL:EJBFAGLI|ABEFGIKL:EGBAIFLK|ABEFGJKL:EJBFAGLK|ABEFHIJK:EJBFAHIK|ABEFHIJL:EJBFAHLI|ABEFHIKL:EIBFAHLK|ABEFHJKL:EJBFAHLK|ABEFIJKL:EJBAIFLK|ABEGHIJK:EJBAHGIK|ABEGHIJL:EJBAHGLI|ABEGHIKL:EGBAIHLK|ABEGHJKL:EJBAHGLK|ABEGIJKL:EJBAIGLK|ABEHIJKL:EJBAIHLK|ABFGHIJK:HJBFAGIK|ABFGHIJL:HJBFAGLI|ABFGHIKL:HGBAIFLK|ABFGHJKL:HJBFAGLK|ABFGIJKL:IJBFAGLK|ABFHIJKL:HJBAIFLK|ABGHIJKL:HJBAIGLK|ACDEFGHI:HGECAFDI|ACDEFGHJ:HGJCAFDE|ACDEFGHK:HGECAFDK|ACDEFGHL:HGFCADLE|ACDEFGIJ:CGJDAFEI|ACDEFGIK:CGEDAFIK|ACDEFGIL:CGEDAFLI|ACDEFGJK:CGJDAFEK|ACDEFGJL:CGJDAFLE|ACDEFGKL:CGEDAFLK|ACDEFHIJ:HJECAFDI|ACDEFHIK:HEFCADIK|ACDEFHIL:HEFCADLI|ACDEFHJK:HJECAFDK|ACDEFHJL:HJFCADLE|ACDEFHKL:HEFCADLK|ACDEFIJK:CJEDAFIK|ACDEFIJL:CJEDAFLI|ACDEFIKL:CEIDAFLK|ACDEFJKL:CJEDAFLK|ACDEGHIJ:HGJCADEI|ACDEGHIK:HGECADIK|ACDEGHIL:HGECADLI|ACDEGHJK:HGJCADEK|ACDEGHJL:HGJCADLE|ACDEGHKL:HGECADLK|ACDEGIJK:EGJCADIK|ACDEGIJL:EGJCADLI|ACDEGIKL:EGICADLK|ACDEGJKL:EGJCADLK|ACDEHIJK:HJECADIK|ACDEHIJL:HJECADLI|ACDEHIKL:HEICADLK|ACDEHJKL:HJECADLK|ACDEIJKL:EJICADLK|ACDFGHIJ:HGJCAFDI|ACDFGHIK:HGFCADIK|ACDFGHIL:HGFCADLI|ACDFGHJK:HGJCAFDK|ACDFGHJL:CGJDAFLH|ACDFGHKL:HGFCADLK|ACDFGIJK:CGJDAFIK|ACDFGIJL:CGJDAFLI|ACDFGIKL:CGIDAFLK|ACDFGJKL:CGJDAFLK|ACDFHIJK:HJFCADIK|ACDFHIJL:HJFCADLI|ACDFHIKL:HFICADLK|ACDFHJKL:HJFCADLK|ACDFIJKL:CJIDAFLK|ACDGHIJK:HGJCADIK|ACDGHIJL:HGJCADLI|ACDGHIKL:HGICADLK|ACDGHJKL:HGJCADLK|ACDGIJKL:IGJCADLK|ACDHIJKL:HJICADLK|ACEFGHIJ:HGJCAFEI|ACEFGHIK:HGECAFIK|ACEFGHIL:HGECAFLI|ACEFGHJK:HGJCAFEK|ACEFGHJL:HGJCAFLE|ACEFGHKL:HGECAFLK|ACEFGIJK:EGJCAFIK|ACEFGIJL:EGJCAFLI|ACEFGIKL:EGICAFLK|ACEFGJKL:EGJCAFLK|ACEFHIJK:HJECAFIK|ACEFHIJL:HJECAFLI|ACEFHIKL:HEICAFLK|ACEFHJKL:HJECAFLK|ACEFIJKL:EJICAFLK|ACEGHIJK:EGJCAHIK|ACEGHIJL:EGJCAHLI|ACEGHIKL:EGICAHLK|ACEGHJKL:EGJCAHLK|ACEGIJKL:EJICAGLK|ACEHIJKL:EJICAHLK|ACFGHIJK:HGJCAFIK|ACFGHIJL:HGJCAFLI|ACFGHIKL:HGICAFLK|ACFGHJKL:HGJCAFLK|ACFGIJKL:IGJCAFLK|ACFHIJKL:HJICAFLK|ACGHIJKL:HJICAGLK|ADEFGHIJ:HGJDAFEI|ADEFGHIK:HGEDAFIK|ADEFGHIL:HGEDAFLI|ADEFGHJK:HGJDAFEK|ADEFGHJL:HGJDAFLE|ADEFGHKL:HGEDAFLK|ADEFGIJK:EGJDAFIK|ADEFGIJL:EGJDAFLI|ADEFGIKL:EGIDAFLK|ADEFGJKL:EGJDAFLK|ADEFHIJK:HJEDAFIK|ADEFHIJL:HJEDAFLI|ADEFHIKL:HEIDAFLK|ADEFHJKL:HJEDAFLK|ADEFIJKL:EJIDAFLK|ADEGHIJK:EGJDAHIK|ADEGHIJL:EGJDAHLI|ADEGHIKL:EGIDAHLK|ADEGHJKL:EGJDAHLK|ADEGIJKL:EJIDAGLK|ADEHIJKL:EJIDAHLK|ADFGHIJK:HGJDAFIK|ADFGHIJL:HGJDAFLI|ADFGHIKL:HGIDAFLK|ADFGHJKL:HGJDAFLK|ADFGIJKL:IGJDAFLK|ADFHIJKL:HJIDAFLK|ADGHIJKL:HJIDAGLK|AEFGHIJK:EGJFAHIK|AEFGHIJL:EGJFAHLI|AEFGHIKL:EGIFAHLK|AEFGHJKL:EGJFAHLK|AEFGIJKL:EJIFAGLK|AEFHIJKL:EJIFAHLK|AEGHIJKL:EJIAHGLK|AFGHIJKL:HJIFAGLK|BCDEFGHI:CGBDHFEI|BCDEFGHJ:HGBCJFDE|BCDEFGHK:CGBDHFEK|BCDEFGHL:CGBDHFLE|BCDEFGIJ:CGBDJFEI|BCDEFGIK:CGBDEFIK|BCDEFGIL:CGBDEFLI|BCDEFGJK:CGBDJFEK|BCDEFGJL:CGBDJFLE|BCDEFGKL:CGBDEFLK|BCDEFHIJ:CJBDHFEI|BCDEFHIK:CEBDHFIK|BCDEFHIL:CEBDHFLI|BCDEFHJK:CJBDHFEK|BCDEFHJL:CJBDHFLE|BCDEFHKL:CEBDHFLK|BCDEFIJK:CJBDEFIK|BCDEFIJL:CJBDEFLI|BCDEFIKL:CEBDIFLK|BCDEFJKL:CJBDEFLK|BCDEGHIJ:HGBCJDEI|BCDEGHIK:EGBCHDIK|BCDEGHIL:EGBCHDLI|BCDEGHJK:HGBCJDEK|BCDEGHJL:HGBCJDLE|BCDEGHKL:EGBCHDLK|BCDEGIJK:EGBCJDIK|BCDEGIJL:EGBCJDLI|BCDEGIKL:EGBCIDLK|BCDEGJKL:EGBCJDLK|BCDEHIJK:EJBCHDIK|BCDEHIJL:EJBCHDLI|BCDEHIKL:EIBCHDLK|BCDEHJKL:EJBCHDLK|BCDEIJKL:EJBCIDLK|BCDFGHIJ:HGBCJFDI|BCDFGHIK:CGBDHFIK|BCDFGHIL:CGBDHFLI|BCDFGHJK:HGBCJFDK|BCDFGHJL:CGBDHFLJ|BCDFGHKL:CGBDHFLK|BCDFGIJK:CGBDJFIK|BCDFGIJL:CGBDJFLI|BCDFGIKL:CGBDIFLK|BCDFGJKL:CGBDJFLK|BCDFHIJK:CJBDHFIK|BCDFHIJL:CJBDHFLI|BCDFHIKL:CIBDHFLK|BCDFHJKL:CJBDHFLK|BCDFIJKL:CJBDIFLK|BCDGHIJK:HGBCJDIK|BCDGHIJL:HGBCJDLI|BCDGHIKL:HGBCIDLK|BCDGHJKL:HGBCJDLK|BCDGIJKL:IGBCJDLK|BCDHIJKL:HJBCIDLK|BCEFGHIJ:HGBCJFEI|BCEFGHIK:EGBCHFIK|BCEFGHIL:EGBCHFLI|BCEFGHJK:HGBCJFEK|BCEFGHJL:HGBCJFLE|BCEFGHKL:EGBCHFLK|BCEFGIJK:EGBCJFIK|BCEFGIJL:EGBCJFLI|BCEFGIKL:EGBCIFLK|BCEFGJKL:EGBCJFLK|BCEFHIJK:EJBCHFIK|BCEFHIJL:EJBCHFLI|BCEFHIKL:EIBCHFLK|BCEFHJKL:EJBCHFLK|BCEFIJKL:EJBCIFLK|BCEGHIJK:EJBCHGIK|BCEGHIJL:EJBCHGLI|BCEGHIKL:EGBCIHLK|BCEGHJKL:EJBCHGLK|BCEGIJKL:EJBCIGLK|BCEHIJKL:EJBCIHLK|BCFGHIJK:HGBCJFIK|BCFGHIJL:HGBCJFLI|BCFGHIKL:HGBCIFLK|BCFGHJKL:HGBCJFLK|BCFGIJKL:IGBCJFLK|BCFHIJKL:HJBCIFLK|BCGHIJKL:HJBCIGLK|BDEFGHIJ:HGBDJFEI|BDEFGHIK:EGBDHFIK|BDEFGHIL:EGBDHFLI|BDEFGHJK:HGBDJFEK|BDEFGHJL:HGBDJFLE|BDEFGHKL:EGBDHFLK|BDEFGIJK:EGBDJFIK|BDEFGIJL:EGBDJFLI|BDEFGIKL:EGBDIFLK|BDEFGJKL:EGBDJFLK|BDEFHIJK:EJBDHFIK|BDEFHIJL:EJBDHFLI|BDEFHIKL:EIBDHFLK|BDEFHJKL:EJBDHFLK|BDEFIJKL:EJBDIFLK|BDEGHIJK:EJBDHGIK|BDEGHIJL:EJBDHGLI|BDEGHIKL:EGBDIHLK|BDEGHJKL:EJBDHGLK|BDEGIJKL:EJBDIGLK|BDEHIJKL:EJBDIHLK|BDFGHIJK:HGBDJFIK|BDFGHIJL:HGBDJFLI|BDFGHIKL:HGBDIFLK|BDFGHJKL:HGBDJFLK|BDFGIJKL:IGBDJFLK|BDFHIJKL:HJBDIFLK|BDGHIJKL:HJBDIGLK|BEFGHIJK:EJBFHGIK|BEFGHIJL:EJBFHGLI|BEFGHIKL:EGBFIHLK|BEFGHJKL:EJBFHGLK|BEFGIJKL:EJBFIGLK|BEFHIJKL:EJBFIHLK|BEGHIJKL:EJIBHGLK|BFGHIJKL:HJBFIGLK|CDEFGHIJ:CGJDHFEI|CDEFGHIK:CGEDHFIK|CDEFGHIL:CGEDHFLI|CDEFGHJK:CGJDHFEK|CDEFGHJL:CGJDHFLE|CDEFGHKL:CGEDHFLK|CDEFGIJK:CGEDJFIK|CDEFGIJL:CGEDJFLI|CDEFGIKL:CGEDIFLK|CDEFGJKL:CGEDJFLK|CDEFHIJK:CJEDHFIK|CDEFHIJL:CJEDHFLI|CDEFHIKL:CEIDHFLK|CDEFHJKL:CJEDHFLK|CDEFIJKL:CJEDIFLK|CDEGHIJK:EGJCHDIK|CDEGHIJL:EGJCHDLI|CDEGHIKL:EGICHDLK|CDEGHJKL:EGJCHDLK|CDEGIJKL:EGICJDLK|CDEHIJKL:EJICHDLK|CDFGHIJK:CGJDHFIK|CDFGHIJL:CGJDHFLI|CDFGHIKL:CGIDHFLK|CDFGHJKL:CGJDHFLK|CDFGIJKL:CGIDJFLK|CDFHIJKL:CJIDHFLK|CDGHIJKL:HGICJDLK|CEFGHIJK:EGJCHFIK|CEFGHIJL:EGJCHFLI|CEFGHIKL:EGICHFLK|CEFGHJKL:EGJCHFLK|CEFGIJKL:EGICJFLK|CEFHIJKL:EJICHFLK|CEGHIJKL:EJICHGLK|CFGHIJKL:HGICJFLK|DEFGHIJK:EGJDHFIK|DEFGHIJL:EGJDHFLI|DEFGHIKL:EGIDHFLK|DEFGHJKL:EGJDHFLK|DEFGIJKL:EGIDJFLK|DEFHIJKL:EJIDHFLK|DEGHIJKL:EJIDHGLK|DFGHIJKL:HGIDJFLK|EFGHIJKL:EJIFHGLK"; s.split("|").forEach(function(p){ var i=p.indexOf(":"); o[p.slice(0,i)]=p.slice(i+1); }); return o; })();
// Assign qualifying third-placed groups to their R32 slots via the official table.
// qualGroups: array of group letters whose 3rd-placed teams qualify (any count).
// Returns { matchId: {side:"away", group} }. Falls back to bipartite matching when
// the set is not a complete, valid 8-group combination (e.g. partial prediction picks).
function assignThirds(qualGroups){
  var key=qualGroups.slice().sort().join("");
  var combo=THIRD_COMBO[key];
  if(combo && combo.length===8){
    var out={};
    for(var i=0;i<THIRD_COLS.length;i++){ out[THIRD_COLS[i]]={side:"away", group:combo.charAt(i)}; }
    return out;
  }
  return assignThirdsBipartite(qualGroups);
}
// Previous heuristic, kept only as a fallback for non-standard inputs.
function assignThirdsBipartite(qualGroups){
  var slots=thirdSlots(); // [{match, side, pool}]
  var groups=qualGroups.slice().sort(); // deterministic
  // adjacency: slot index -> list of group indices allowed
  var matchSlot={}; // slotIndex -> groupIndex
  var matchGroup={}; // groupIndex -> slotIndex
  function canMatch(si, visited){
    for(var gi=0; gi<groups.length; gi++){
      if(slots[si].pool.indexOf(groups[gi])>=0 && !visited[gi]){
        visited[gi]=true;
        if(matchGroup[gi]===undefined || canMatch(matchGroup[gi], visited)){
          matchSlot[si]=gi; matchGroup[gi]=si; return true;
        }
      }
    }
    return false;
  }
  for(var si=0; si<slots.length; si++){ canMatch(si, {}); }
  var out={}; // match id -> {side, group}
  Object.keys(matchSlot).forEach(function(si){
    var s=slots[si]; out[s.match]={side:s.side, group:groups[matchSlot[si]]};
  });
  return out; // may omit slots if no perfect matching (arbitrary pred picks)
}

// Determine winner/loser of a KO match given resolved teams + state
function koOutcome(id, state, homeName, awayName){
  if(!homeName || !awayName) return {winner:null, loser:null};
  var pick=state.koPick&&state.koPick[id];
  if(pick==='home') return {winner:homeName, loser:awayName};
  if(pick==='away') return {winner:awayName, loser:homeName};
  var s=state.koScore&&state.koScore[id];
  if(s && s[0]!=='' && s[1]!=='' && s[0]!==null && s[1]!==null){
    var h=+s[0], a=+s[1];
    if(!isNaN(h)&&!isNaN(a)&&h!==a) return {winner: h>a?homeName:awayName, loser: h>a?awayName:homeName};
  }
  return {winner:null, loser:null}; // undecided (e.g., draw with no pick)
}

// Resolve all knockout slots. Returns map id -> {home,away,winner,loser, homeSrc,awaySrc}
function resolveBracket(state){
  var pos={}; Object.keys(GROUPS).forEach(function(g){ pos[g]=positionsForGroup(g,state); });
  var thirds=qualifiedThirds(state);
  var thirdAssign=assignThirds(thirds.set);
  var res={};
  function srcTeam(src, matchId, side){
    if(src.indexOf('W:')===0){ var g=src.slice(2); return pos[g].complete?pos[g].pos[1]:null; }
    if(src.indexOf('R:')===0){ var g2=src.slice(2); return pos[g2].complete?pos[g2].pos[2]:null; }
    if(src.indexOf('T:')===0){
      var a=thirdAssign[matchId];
      if(a && a.side===side){ return pos[a.group]&&pos[a.group].complete?pos[a.group].pos[3]:null; }
      // fallback: pick a qualifying group from pool not yet used elsewhere
      return null;
    }
    if(src.indexOf('MW:')===0){ var m=res[src.slice(3)]; return m?m.winner:null; }
    if(src.indexOf('ML:')===0){ var m2=res[src.slice(3)]; return m2?m2.loser:null; }
    return null;
  }
  KO.forEach(function(m){
    var id=m[0];
    var home=srcTeam(m[2], id, 'home');
    var away=srcTeam(m[3], id, 'away');
    var o=koOutcome(id, state, home, away);
    res[id]={home:home, away:away, winner:o.winner, loser:o.loser, homeSrc:m[2], awaySrc:m[3], round:m[1]};
  });
  return {res:res, thirds:thirds, pos:pos, thirdAssign:thirdAssign};
}

// Human label for an unresolved source slot
function srcLabel(src){
  if(src.indexOf('W:')===0) return t('slot_win').replace('{g}', src.slice(2));
  if(src.indexOf('R:')===0) return t('slot_run').replace('{g}', src.slice(2));
  if(src.indexOf('T:')===0) return t('slot_3rd');
  if(src.indexOf('MW:')===0) return t('slot_tbd');
  if(src.indexOf('ML:')===0) return t('slot_tbd');
  return src;
}

// ---- Clinching engine -------------------------------------------------- //
// Given the revealed group scores, work out for every team what is already
// mathematically guaranteed: their finishing position in the group (locked),
// a top-two finish, a Round of 32 berth, or elimination from the knockout.
// Method: enumerate every win/draw/loss combination of the group's remaining
// (unrevealed) matches with unit scorelines, run the real tiebreak each time,
// and record the best and worst finishing position each team can reach. This
// is sound: a clinch is only reported when it holds across every combination.
// The 8-best-thirds race is cross-group, so a third-place berth is only judged
// clinched/eliminated when it is cheaply certain (see clinchThirds).
function groupRemaining(g, gScore){
  return groupMatches(g).filter(function(m){
    var s=gScore[m[0]];
    return !(s && s[0]!==null && s[1]!==null && s[0]!=='' && s[1]!=='' && !isNaN(+s[0]) && !isNaN(+s[1]));
  });
}
// ---- goal-difference-aware position helpers (shared by bands + explanations) ----
// Within a FIXED win/draw/loss branch, goal margins are still free (>=1 for a
// decisive result, exactly 0 net for a draw). So a win can only RAISE a team's
// goal difference (unbounded up), a loss can only LOWER it (unbounded down), and a
// draw leaves it unchanged. These bounds are what make "a team can't gain GD in a
// loss or lose GD in a win" hold, which the old adversarial assumption ignored.
function gdBoundsInBranch(T, rem, outcomeOf, baseGD){
  var min=baseGD[T]||0, max=baseGD[T]||0, minU=false, maxU=false;
  rem.forEach(function(m){
    var isH=(m[2]===T), isA=(m[3]===T); if(!isH&&!isA) return;
    var o=outcomeOf(m[0]); var win=(isH&&o===0)||(isA&&o===2), loss=(isH&&o===2)||(isA&&o===0);
    if(o===1) return;                 // draw: no GD change
    if(win){ min+=1; maxU=true; }     // win: at least +1, up to +infinity
    else { minU=true; max-=1; }       // loss: down to -infinity, at most -1
  });
  return {min:min, max:max, minU:minU, maxU:maxU};
}
// Is A CERTAIN to finish above B on overall goal difference in this branch?
// Sound: only true when A's lowest possible GD still strictly beats B's highest.
function certainGDAbove(A, B, rem, outcomeOf, baseGD){
  var a=gdBoundsInBranch(A,rem,outcomeOf,baseGD), b=gdBoundsInBranch(B,rem,outcomeOf,baseGD);
  if(a.minU || b.maxU) return false;
  return a.min > b.max;
}
// For one fixed W/D/L branch, count rivals that CAN (worst) and MUST (best) finish
// above X, honouring points -> head-to-head points -> goal difference. The GD step
// is EXACT for two-way points ties (a head-to-head tie there means the pair drew,
// so head-to-head GD/goals are level and overall GD decides) and conservative for
// larger ties (treats the rival as possibly above -> never a false clinch).
function branchAbove(teams, X, pts, hpOf, rem, outcomeOf, baseGD){
  var px=pts[X], canAbove=0, mustAbove=0;
  var tiedPts=teams.filter(function(t){ return pts[t]===px; });
  var hp=(tiedPts.length>1)?hpOf(tiedPts):null;
  teams.forEach(function(Y){
    if(Y===X) return;
    if(pts[Y]>px){ canAbove++; mustAbove++; return; }
    if(pts[Y]<px) return;
    if(hp){
      if(hp[Y]>hp[X]){ canAbove++; mustAbove++; return; }
      if(hp[Y]<hp[X]) return;
    }
    if(tiedPts.length===2){
      if(certainGDAbove(X,Y,rem,outcomeOf,baseGD)) return;                       // X certainly above Y
      if(certainGDAbove(Y,X,rem,outcomeOf,baseGD)){ canAbove++; mustAbove++; return; }
      canAbove++; return;                                                        // neither certain on GD
    }
    canAbove++;                                                                  // 3+ way tie: conservative
  });
  return {canAbove:canAbove, mustAbove:mustAbove};
}
// Goal difference accrued from already-played matches in a group.
function baseGDof(g, gScore){
  var teams=GROUPS[g], gd={}; teams.forEach(function(t){ gd[t]=0; });
  groupMatches(g).forEach(function(m){ var s=gScore[m[0]]; if(!s||s[0]===''||s[1]===''||s[0]===null||s[1]===null) return; var h=+s[0],a=+s[1]; if(isNaN(h)||isNaN(a))return; gd[m[2]]+=(h-a); gd[m[3]]+=(a-h); });
  return gd;
}
// Position bands per team across completions of a group, given revealed scores.
// Returns { team: {best:Int, worst:Int} }, 1 = top of group.
//
// SOUNDNESS: a clinch must never be reported unless it is mathematically
// guaranteed, so we do NOT sample scorelines (that misses goal-difference swings
// — e.g. a team caught only if it loses 0-5 while a rival wins 5-0). Instead we
// enumerate the win/draw/loss outcomes of the remaining matches (3^k, small) and,
// within each outcome, reason exactly about who can finish above team X:
//   * points are fixed by the W/D/L outcome;
//   * the ONLY tiebreak criterion that goal margins cannot change is head-to-head
//     POINTS among the teams level on points (it is applied before any GD/goals).
// So for X's WORST position we count every other team that could be placed above
// it: any team with more points, plus any team level on points that X does not
// strictly lead on head-to-head points (because an adversary can then win the
// GD/goals tiebreaks by running up scores). For X's BEST position we count only
// teams that MUST finish above it: more points, or level on points while strictly
// leading X on head-to-head points. Both directions are sound (no false clinch,
// no false elimination) and tight in practice.
function groupPositionBands(g, gScore){
  var teams=GROUPS[g], N=teams.length;
  var rem=groupRemaining(g, gScore);
  var k=rem.length;
  var band={}; teams.forEach(function(t){ band[t]={best:N, worst:1}; });
  if(k>8){ teams.forEach(function(t){ band[t]={best:1, worst:N}; }); return band; }
  // base points + base goal difference from played matches
  var basePts={}; teams.forEach(function(t){ basePts[t]=0; });
  groupMatches(g).forEach(function(m){
    var s=gScore[m[0]]; if(!s||s[0]===''||s[1]===''||s[0]===null||s[1]===null) return;
    var h=+s[0], a=+s[1]; if(isNaN(h)||isNaN(a)) return;
    if(h>a) basePts[m[2]]+=3; else if(h<a) basePts[m[3]]+=3; else { basePts[m[2]]++; basePts[m[3]]++; }
  });
  var baseGD=baseGDof(g, gScore);
  var combos=Math.pow(3, k);
  for(var c=0;c<combos;c++){
    var pts=Object.assign({}, basePts), x=c, outc=new Array(k);
    for(var i=0;i<k;i++){ var o=x%3; x=Math.floor(x/3); outc[i]=o;
      var hm=rem[i][2], am=rem[i][3];
      if(o===0) pts[hm]+=3; else if(o===2) pts[am]+=3; else { pts[hm]++; pts[am]++; }
    }
    var outcomeOf=function(mid){ for(var j=0;j<k;j++){ if(rem[j][0]===mid) return outc[j]; } return 1; };
    function hpOf(tied){
      var hp={}; tied.forEach(function(t){ hp[t]=0; });
      groupMatches(g).forEach(function(m){
        if(tied.indexOf(m[2])<0 || tied.indexOf(m[3])<0) return;
        var s=gScore[m[0]];
        if(s&&s[0]!==''&&s[1]!==''&&s[0]!==null&&s[1]!==null){
          var h=+s[0], a=+s[1]; if(isNaN(h)||isNaN(a)) return;
          if(h>a) hp[m[2]]+=3; else if(h<a) hp[m[3]]+=3; else { hp[m[2]]++; hp[m[3]]++; }
        } else { var oo=outcomeOf(m[0]); if(oo===0) hp[m[2]]+=3; else if(oo===2) hp[m[3]]+=3; else { hp[m[2]]++; hp[m[3]]++; } }
      });
      return hp;
    }
    teams.forEach(function(X){
      var r=branchAbove(teams, X, pts, hpOf, rem, outcomeOf, baseGD);
      var bestPos=1+r.mustAbove, worstPos=1+r.canAbove;
      if(bestPos<band[X].best) band[X].best=bestPos;
      if(worstPos>band[X].worst) band[X].worst=worstPos;
    });
  }
  return band;
}
// Full clinch picture for all groups at a given reveal cutoff.
// gScore should already be filtered to revealed matches.
function clinchInfo(gScore){
  var info={}; // team -> flags
  var bands={}; // group -> bands
  Object.keys(GROUPS).forEach(function(g){
    var anyPlayed=groupMatches(g).some(function(m){ var s=gScore[m[0]]; return s&&s[0]!==''&&s[1]!==''&&s[0]!==null&&s[1]!==null; });
    var band=groupPositionBands(g, gScore);
    bands[g]=band;
    GROUPS[g].forEach(function(t){
      var b=band[t];
      var f={ group:g, anyPlayed:anyPlayed,
        clinchTop2: b.worst<=2,           // cannot finish below 2nd
        clinchR32: b.worst<=2,            // guaranteed knockout via top two (thirds handled below)
        elimAuto: b.best>2,               // cannot reach top two
        elim: false,                      // full knockout elimination, set by clinchThirds
        lockPos: (b.best===b.worst)?b.best:null,   // exact finishing position fixed
        best: b.best, worst: b.worst
      };
      info[t]=f;
    });
  });
  clinchThirds(gScore, bands, info);
  return info;
}
// Decide third-place berths only where cheap and certain.
// A team is knockout-eliminated only if it cannot finish top two (elimAuto)
// AND cannot be one of the 8 best thirds in any completion. To stay sound and
// bounded we only declare third-place clinch/elimination once all 12 groups are
// numerically settled enough; otherwise we leave it open (no symbol), which is
// the honest state during the busy middle of the group stage.
function clinchThirds(gScore, bands, info){
  var groups=Object.keys(GROUPS);
  var allComplete=groups.every(function(g){ return computeStandings(g, gScore).complete; });
  if(allComplete){
    // Everything is known: mark the 8 qualifying thirds through, the rest out,
    // and any non-top-two non-qualifying team eliminated.
    var q=qualifiedThirds({mode:'res', gScore:gScore});
    var qSet={}; q.set.forEach(function(g){ qSet[g]=true; });
    groups.forEach(function(g){
      var st=computeStandings(g, gScore);
      var third=st.rows[2].team;
      if(qSet[g]){ info[third].clinchR32=true; }
      else { info[third].elim=true; }
      info[st.rows[3].team].elim=true; // 4th never qualifies
    });
    return;
  }
  // Not all settled: a team is eliminated only if it cannot finish top two in
  // its group (elimAuto) and is already certain to miss the thirds cut. The
  // thirds cut is cross-group and unbounded in GD, so we conservatively mark
  // elimination only for teams that cannot even finish third (best<=3 fails),
  // i.e. teams locked into 4th, or third-placed teams already behind 8 better
  // thirds that are themselves locked. The latter is rare mid-tournament, so we
  // limit the certain case to "locked 4th".
  groups.forEach(function(g){
    GROUPS[g].forEach(function(t){
      var b=bands[g][t];
      if(b.best>=4){ info[t].elim=true; } // cannot escape 4th -> out
    });
  });
}


// --- Third-place SLOT clinch (sound across all 495 qualifying combinations) ---
// A given R32 3rd-place slot is resolved only when ONE team is locked into it in
// EVERY still-possible scenario. Method: (1) per group, the exact min/max points
// its 3rd-placed team can finish with, enumerating only W/D/L of unrevealed
// matches (points are margin-independent, so this is exact and bounded); (2)
// classify each group's third as certain-to-qualify (qIn), certain-to-miss (qOut),
// or undecided, using sound cross-group point bounds; (3) walk the 495 official
// combinations consistent with that classification and, per slot, collect the set
// of groups it could be assigned to. If that set is a single group whose 3rd place
// is itself locked to one team, the slot is clinched for that team. Over-approxing
// the possible combinations only makes a clinch harder to declare, so this never
// reports a team that is not mathematically certain (no spoilers).
function thirdInfo(g, fgs){
  var ms=groupMatches(g), rem=[];
  ms.forEach(function(m){ var sc=fgs[m[0]]; if(!(sc&&sc[0]!==''&&sc[1]!==''&&sc[0]!=null&&sc[1]!=null)) rem.push(m[0]); });
  if(rem.length===0){
    var st=computeStandings(g, fgs), r=st.rows[2]||{team:null,pts:0,gd:0,gf:0};
    return {group:g, complete:true, lo:r.pts, hi:r.pts, pts:r.pts, gd:r.gd, gf:r.gf,
            disc:((typeof ALL_DISC!=='undefined'&&ALL_DISC[r.team])||0), fr:((typeof FIFA_RANK!=='undefined'&&FIFA_RANK[r.team])||999)};
  }
  var lo=Infinity, hi=-Infinity, total=Math.pow(3, rem.length);
  for(var c=0;c<total;c++){ var sim={}; for(var k in fgs){ sim[k]=fgs[k]; } var n=c;
    for(var i=0;i<rem.length;i++){ var o=n%3; n=(n-o)/3; sim[rem[i]]= o===0?[1,0]:(o===1?[0,1]:[0,0]); }
    var st2=computeStandings(g, sim), pp=(st2.rows[2]?st2.rows[2].pts:0); if(pp<lo) lo=pp; if(pp>hi) hi=pp;
  }
  if(lo===Infinity){ lo=0; hi=0; }
  return {group:g, complete:false, lo:lo, hi:hi};
}
// Strict "ranked above" between two COMPLETE thirds, in the official thirds
// tiebreak order: points, goal difference, goals, conduct, FIFA ranking, group.
function thirdRankAbove(h, g){
  if(h.pts!==g.pts) return h.pts>g.pts;
  if(h.gd!==g.gd) return h.gd>g.gd;
  if(h.gf!==g.gf) return h.gf>g.gf;
  if(h.disc!==g.disc) return h.disc<g.disc;
  if(h.fr!==g.fr) return h.fr<g.fr;
  return h.group<g.group;
}
// Could h's third rank strictly above g's third in SOME joint completion?
function couldBeAbove(h, g){
  var hHi=h.complete?h.pts:h.hi, gLo=g.complete?g.pts:g.lo;
  if(hHi>gLo) return true; if(hHi<gLo) return false;
  return (h.complete&&g.complete)?thirdRankAbove(h,g):true; // an open group can swing GD either way
}
// Does h's third rank strictly above g's third in EVERY joint completion?
function guaranteedAbove(h, g){
  var hLo=h.complete?h.pts:h.lo, gHi=g.complete?g.pts:g.hi;
  if(hLo>gHi) return true; if(hLo<gHi) return false;
  return (h.complete&&g.complete)?thirdRankAbove(h,g):false;
}
var _tsgCache={};
// Per-slot set of groups whose 3rd-placed team could STILL be assigned to each
// R32 3rd-place slot, given the still-possible qualifying combinations. Drives
// both the clinch resolver and the slot explainer (so a group locked into one
// slot stops appearing as a candidate for any other slot).
function thirdSlotGroups(fgs, cutoff){
  var ckey=JSON.stringify(fgs); // (was keyed on the reveal cutoff and the data's timestamp)
  if(_tsgCache.key===ckey) return _tsgCache.val;
  var groups=Object.keys(GROUPS), info={};
  groups.forEach(function(g){ info[g]=thirdInfo(g, fgs); });
  var qIn={}, qOut={};
  groups.forEach(function(g){
    var could=0, sure=0;
    groups.forEach(function(h){ if(h===g) return; if(couldBeAbove(info[h], info[g])) could++; if(guaranteedAbove(info[h], info[g])) sure++; });
    if(could<=7) qIn[g]=true;     // at most 7 thirds can rank above g's worst -> g is top 8 in every case
    if(sure>=8) qOut[g]=true;     // at least 8 thirds rank above g's best -> g misses in every case
  });
  var colIndex={}; for(var ci=0;ci<THIRD_COLS.length;ci++) colIndex[THIRD_COLS[ci]]=ci;
  var asg={}; THIRD_COLS.forEach(function(mid){ asg[mid]={}; });
  var keys=Object.keys(THIRD_COMBO), keysOK=[];
  for(var k=0;k<keys.length;k++){ var Q=keys[k], bad=false, gg;
    for(gg in qIn){ if(Q.indexOf(gg)<0){ bad=true; break; } } if(bad) continue;
    for(gg in qOut){ if(Q.indexOf(gg)>=0){ bad=true; break; } } if(bad) continue;
    var a=THIRD_COMBO[Q]; if(!a||a.length!==8) continue;
    keysOK.push(Q);
    for(var ci2=0;ci2<THIRD_COLS.length;ci2++){ asg[THIRD_COLS[ci2]][a.charAt(ci2)]=true; }
  }
  var R={asg:asg, info:info, keys:keysOK};
  _tsgCache={key:ckey, val:R};
  return R;
}
function thirdSlotClinch(fgs, clinch, cutoff){
  var R=thirdSlotGroups(fgs, cutoff), asg=R.asg, out={};
  THIRD_COLS.forEach(function(mid){
    var gs=Object.keys(asg[mid]);
    if(gs.length===1){ var g=gs[0], locked=null; (GROUPS[g]||[]).forEach(function(t){ var f=clinch&&clinch[t]; if(f&&f.lockPos===3) locked=t; }); if(locked) out[mid]=locked; }
  });
  return out;
}

if(typeof module!=='undefined'){ module.exports={computeStandings:computeStandings, resolveBracket:resolveBracket, thirdSlots:thirdSlots}; }

/* ===================== BLACKOUT app ===================== */
'use strict';


// ---- This site's connection to the engine ---------------------------------------------------------------

// The teams locked into each knockout game's two places, given the revealed results (as the World Cup
// edition's clinchSlotTeams: locked group places, third-place slots once settled in every combination,
// and the winners and losers of revealed knockout games).
function clinchSlotTeams(fgs, koResult) {
  var clinch = clinchInfo(fgs);
  var lock = {};
  Object.keys(GROUPS).forEach(function (g) {
    lock[g] = {};
    GROUPS[g].forEach(function (tm) { var f = clinch[tm]; if (f && f.lockPos === 1) lock[g][1] = tm; else if (f && f.lockPos === 2) lock[g][2] = tm; });
  });
  var thirdLock = thirdSlotClinch(fgs, clinch, null);
  function teamForSrc(src, id, side) {
    if (src.indexOf('W:') === 0) return lock[src.slice(2)][1] || null;
    if (src.indexOf('R:') === 0) return lock[src.slice(2)][2] || null;
    if (src.indexOf('T:') === 0) return (side === 'away' && thirdLock[id]) ? thirdLock[id] : null;
    var mw = /^MW:(\d+)$/.exec(src); if (mw) { var ow = koResult(mw[1]); return ow ? ow.win : null; }
    var ml = /^ML:(\d+)$/.exec(src); if (ml) { var ol = koResult(ml[1]); return ol ? ol.lose : null; }
    return null;
  }
  var out = {};
  KO.forEach(function (m) { out[m[0]] = { home: teamForSrc(m[2], m[0], 'home'), away: teamForSrc(m[3], m[0], 'away') }; });
  return out;
}

const nrmKey = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const ALIAS = { ivorycoast: 'cotedivoire', capeverde: 'caboverde', turkey: 'turkiye', usa: 'unitedstates', bosniaherzegovina: 'bosniaandherzegovina',
  congodr: 'drcongo', democraticrepublicofthecongo: 'drcongo', drc: 'drcongo', korearepublic: 'southkorea', republicofkorea: 'southkorea', czechrepublic: 'czechia', iriran: 'iran' };
const keyOf = (s) => { const k = nrmKey(s); return ALIAS[k] || k; };

/**
 * evs: this site's World Cup games; nameOf(id): a team's name; revealed(e): whether e's result is revealed.
 * Returns Map(game id -> Set of team ids that have clinched a place in that game).
 */
export function clinchedSides(evs, nameOf, revealed) {
  // the four teams of each group, matched to the World Cup edition's names (the last one by elimination)
  const L = new Map(), N = new Map(), ids = {};
  for (const e of evs) { const g = /^Group ([A-L])$/.exec(e.note || ''); if (g) (ids[g[1]] ||= new Set()).add(e.h).add(e.a); }
  for (const [g, names] of Object.entries(GROUPS)) {
    const pool = [...(ids[g] || [])], left = [...names];
    for (const id of [...pool]) {
      const k = keyOf(nameOf(id)), i = left.findIndex((n) => keyOf(n) === k);
      if (i >= 0) { L.set(id, left[i]); N.set(left[i], id); left.splice(i, 1); pool.splice(pool.indexOf(id), 1); }
    }
    if (pool.length === 1 && left.length === 1) { L.set(pool[0], left[0]); N.set(left[0], pool[0]); }
  }
  // revealed group results, in the World Cup edition's home and away order
  const fgs = {};
  for (const e of evs) {
    if (!/^Group /.test(e.note || '') || !revealed(e) || !Number.isFinite(e.sc?.[0])) continue;
    const a = L.get(e.h), b = L.get(e.a); if (!a || !b) continue;
    const fx = GROUP_FIXTURES.find((m) => (m[2] === a && m[3] === b) || (m[2] === b && m[3] === a)); if (!fx) continue;
    fgs[fx[0]] = fx[2] === a ? [e.sc[1], e.sc[0]] : [e.sc[0], e.sc[1]];
  }
  // knockout games by kickoff time: no two knockout games kicked off at the same time
  const byNum = {}, kos = evs.filter((e) => !/^Group /.test(e.note || ''));
  for (const m of KO) {
    const at = Date.parse(m[4]); let best = null, gap = 3 * 3600e3;
    for (const e of kos) { const d = Math.abs(Date.parse(e.t) - at); if (d <= gap) { gap = d; best = e; } }
    if (best) byNum[m[0]] = best;
  }
  const koResult = (num) => {
    const e = byNum[num]; if (!e || !revealed(e) || !Number.isFinite(e.sc?.[0])) return null;
    const hs = e.sc[1], as = e.sc[0], hp = e.so?.[1], ap = e.so?.[0];
    const w = hs > as ? e.h : as > hs ? e.a : hp != null && hp !== ap ? (hp > ap ? e.h : e.a) : null;
    return w ? { win: L.get(w), lose: L.get(w === e.h ? e.a : e.h) } : null;
  };
  const slots = clinchSlotTeams(fgs, koResult), out = new Map();
  for (const [num, s] of Object.entries(slots)) {
    const e = byNum[num]; if (!e) continue;
    out.set(e.id, new Set([s.home, s.away].filter(Boolean).map((n) => N.get(n)).filter(Boolean)));
  }
  return out;
}
