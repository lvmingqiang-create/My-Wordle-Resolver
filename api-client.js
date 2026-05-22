/**
 * API Client for Wordle Game
 */
const axios = require('axios');
const config = require('./config');

class ApiClient {
    constructor() {
        this.client = axios.create({
            baseURL: config.API_BASE_URL,
            timeout: config.REQUEST_TIMEOUT,
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });
    }

    /**
     * Get feedback for a guess against the target word
     * @param {string} guess - The word being guessed
     * @param {number} seed - Seed for the random target word
     * @param {number} size - Size of the target word
     */
    async submitGuess(guess, seed, size = config.WORD_SIZE) {
        const params = {
            guess: guess.toLowerCase(),
            size: size,
            seed: seed
        };
        
        const response = await this.client.get('/random', { params });
        return response.data;
    }
}

module.exports = ApiClient;