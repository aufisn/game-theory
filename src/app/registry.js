// The ten games, in the order shown on Home.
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

export const GAMES = [prisonersDilemma, rubinstein, ultimatum, chicken, dollarAuction, winnersCurse, stagHunt, commons, focalPoints, hotelling].filter(Boolean);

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
];

export const byId = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export function gameList() {
  return GAME_ORDER.map((id) => byId[id]).filter(Boolean);
}
