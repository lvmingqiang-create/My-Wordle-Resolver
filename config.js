/**
 * Configuration file for Wordle Solver
 */
require('dotenv').config();

module.exports = {
    API_BASE_URL: process.env.API_BASE_URL || 'https://wordle.votee.dev:8000',
    DEFAULT_SEED: process.env.DEFAULT_SEED || Math.floor(Math.random() * 10000),
    WORD_SIZE: parseInt(process.env.WORD_SIZE) || 5,
    MAX_GUESSES: parseInt(process.env.MAX_GUESSES) || 6,
    REQUEST_TIMEOUT: parseInt(process.env.REQUEST_TIMEOUT) || 10000,
    LOG_LEVEL: process.env.LOG_LEVEL || 'info'
};