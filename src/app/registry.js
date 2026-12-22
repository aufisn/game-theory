// The sixteen games, in the order shown on Home.
import prisonersDilemma from '../games/prisoners-dilemma/index.js';
import rubinstein from '../games/rubinstein-bargaining/index.js';
import ultimatum from '../games/ultimatum/index.js';
import chicken from '../games/chicken/index.js';
import dollarAuction from '../games/dollar-auction/index.js';
import winnersCurse from '../games/winners-curse/index.js';
import stagHunt from '../games/stag-hunt/index.js';
import commons from '../games/commons/index.js';
import focalPoints from '../games/focal-points/index.js';
import hotelling from '../games/hotelling/index.js';
import bridgeToll from '../games/bridge-toll/index.js';
import oasisAuction from '../games/oasis-auction/index.js';
import tradeDontSplit from '../games/trade-dont-split/index.js';
import designTheContract from '../games/design-the-contract/index.js';
import penaltyKicks from '../games/penalty-kicks/index.js';
import centipede from '../games/centipede/index.js';

export const GAMES = [prisonersDilemma, rubinstein, ultimatum, chicken, dollarAuction, winnersCurse, stagHunt, commons, focalPoints, hotelling, bridgeToll, oasisAuction, tradeDontSplit, designTheContract, penaltyKicks, centipede].filter(Boolean);

export const GAME_ORDER = [
  'prisoners-dilemma',
  'rubinstein-bargaining',
  'ultimatum',
  'chicken',
  'dollar-auction',
  'winners-curse',
  'stag-hunt',
  'commons',
  'focal-points',
  'hotelling',
  'bridge-toll',
  'oasis-auction',
  'trade-dont-split',
  'design-the-contract',
  'penalty-kicks',
  'centipede',
];

export const byId = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export function gameList() {
  return GAME_ORDER.map((id) => byId[id]).filter(Boolean);
}
