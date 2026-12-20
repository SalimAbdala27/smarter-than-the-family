'use strict';
// Game registry. To add a game: write a class extending BaseGame with a static `meta`, then add it here.
const StoryTime = require('./storytime');
const HeadToHead = require('./headtohead');
const PubQuiz = require('./pubquiz');
const StopTheBus = require('./stopthebus');
const Imposter = require('./imposter');
const Doodle = require('./doodle');
const Longshots = require('./longshots');
const SayWhat = require('./saywhat');
const Awards = require('./awards');

const GAMES = Object.fromEntries([StoryTime, HeadToHead, PubQuiz, Longshots, SayWhat, StopTheBus, Imposter, Doodle, Awards].map((G) => [G.meta.id, G]));

module.exports = { GAMES };
