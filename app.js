/**
 * Main Application File for Wordle Solver
 */
const ApiClient = require('./api-client');
const WordleSolverCore = require('./solver');
const config = require('./config');

class WordleApp {
    constructor() {
        this.apiClient = new ApiClient();
        this.solver = new WordleSolverCore();
        this.currentSeed = null;
        this.guessCount = 0;
    }

    /**
     * Play a complete game
     */
    async playGame(seed = config.DEFAULT_SEED) {
        console.log(`Starting Wordle game with seed: ${seed}, word size: ${config.WORD_SIZE}`);
        
        this.currentSeed = seed;
        this.solver.reset();
        this.guessCount = 0;
        
        try {
            // Main game loop
            while (this.guessCount < config.MAX_GUESSES) {
                const guess = this.solver.generateNextGuess();
                this.guessCount++;
                
                console.log(`Guess #${this.guessCount}: ${guess}`);
                
                // Submit guess to API to get feedback
                const feedback = await this.apiClient.submitGuess(guess, this.currentSeed, config.WORD_SIZE);
                
                console.log('Feedback received:', feedback);
                
                // Check if we've won (all results are 'correct')
                if (this.checkWinCondition(feedback)) {
                    console.log(`✅ Success! Guessed "${guess}" in ${this.guessCount} attempts`);
                    return {
                        success: true,
                        word: guess,
                        seed: this.currentSeed,
                        guesses: this.guessCount,
                        feedback
                    };
                }
                
                // Process feedback for next guess
                this.solver.processFeedback(feedback);
                
                // Small delay to prevent overwhelming the API
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            console.log(`❌ Game over! Failed to guess in ${config.MAX_GUESSES} attempts`);
            
            return {
                success: false,
                seed: this.currentSeed,
                guesses: this.guessCount
            };
            
        } catch (error) {
            console.error('Error during game:', error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check if all positions are correct (win condition)
     */
    checkWinCondition(feedback) {
        return feedback.every(item => item.result === 'correct');
    }
}

// Main execution
async function main() {
    console.log('🚀 Starting Wordle Solver...\n');
    
    const app = new WordleApp();
    const result = await app.playGame();
    
    console.log('\n--- GAME RESULT ---');
    console.log(`Success: ${result.success ? 'YES' : 'NO'}`);
    if (result.word) {
        console.log(`Guessed word: ${result.word}`);
    }
    console.log(`Seed: ${result.seed}`);
    console.log(`Guesses: ${result.guesses}`);
    
    if (result.error) {
        console.log(`Error: ${result.error}`);
    }
}

// Only run if this file is executed directly
if (require.main === module) {
    main();
}

module.exports = WordleApp;