/**
 * Core Wordle Solving Logic
 */
const config = require('./config');

class WordleSolverCore {
    constructor() {
        this.wordSize = config.WORD_SIZE;
        this.knownAbsent = new Set(); // Letters that are definitely not in the word
        this.knownPresent = new Map(); // Letters that are in the word but wrong position
        this.knownCorrect = new Array(this.wordSize).fill(null); // Correct letters in correct positions
        this.impossibleLettersAtPosition = Array.from({ length: this.wordSize }, () => new Set()); // Letters impossible at specific positions
        this.allPossibleLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    }

    /**
     * Process feedback from a guess
     * @param {Array} feedback - API response with slot, guess, result
     */
    processFeedback(feedback) {
        // Count occurrences of each letter in the target word based on feedback
        // We need to handle repeated letters properly
        const letterStatuses = {};

        // First, categorize all feedback items by letter
        feedback.forEach(item => {
            const { slot, guess, result } = item;
            const letter = guess.toUpperCase();

            if (!letterStatuses[letter]) {
                letterStatuses[letter] = [];
            }
            letterStatuses[letter].push({ slot, result });
        });

        // Process each letter's feedback
        for (const [letter, statuses] of Object.entries(letterStatuses)) {
            // Count how many times this letter is 'correct' or 'present'
            const correctCount = statuses.filter(s => s.result === 'correct').length;
            const presentCount = statuses.filter(s => s.result === 'present').length;
            const knownExistanceCount = correctCount + presentCount;

            // Process each occurrence of the letter
            for (const status of statuses) {
                const { slot, result } = status;

                if (result === 'absent') {

                    // This letter doesn't exist in the target word at all
                    this.knownAbsent.add(letter);
                    // And mark this position as impossible for this letter
                    this.impossibleLettersAtPosition[slot].add(letter);
                } else if (result === 'present') {
                    // Letter exists in the word but not in this position
                    if (!this.knownPresent.has(letter)) {
                        this.knownPresent.set(letter, []);
                    }
                    this.knownPresent.get(letter).push(slot);
                    // Mark that this letter cannot be in this specific position
                    this.impossibleLettersAtPosition[slot].add(letter);
                } else if (result === 'correct') {
                    // Letter is correct in this position
                    this.knownCorrect[slot] = letter;
                }
            }
        }
    }

    /**
     * Generate next guess based on current knowledge
     */
    generateNextGuess() {
        // Start with a blank guess template
        let guess = Array(this.wordSize).fill('_');

        // Fill in known correct positions
        for (let i = 0; i < this.wordSize; i++) {
            if (this.knownCorrect[i] !== null) {
                guess[i] = this.knownCorrect[i];
            }
        }

        // Create a copy of knownPresent to track which positions we've filled
        const remainingPresent = new Map();
        for (let [letter, positions] of this.knownPresent) {
            remainingPresent.set(letter, [...positions]); // Copy the array
        }

        // Place known present letters in positions that are still empty
        for (let [letter, positions] of remainingPresent) {
            for (let i = 0; i < this.wordSize; i++) {
                // If position is unfilled and this letter is not impossible at this position
                // and this position is not where the letter is known to be present
                if (guess[i] === '_' &&
                    !this.impossibleLettersAtPosition[i].has(letter) &&
                    !positions.includes(i)) {
                    // Place the letter in this position
                    guess[i] = letter;
                    break; // Move to the next letter
                }
            }
        }

        // Fill remaining positions with possible letters
        for (let i = 0; i < this.wordSize; i++) {
            if (guess[i] === '_') {
                // Find a suitable letter for this position
                const possibleLetters = this.allPossibleLetters.filter(letter =>
                    !this.knownAbsent.has(letter) &&
                    !this.impossibleLettersAtPosition[i].has(letter)
                );

                // Choose the first available letter
                if (possibleLetters.length > 0) {
                    guess[i] = possibleLetters[0];
                } else {
                    // Fallback to 'A' if no possible letters found
                    guess[i] = 'A';
                }
            }
        }

        return guess.join('');
    }

    /**
     * Check if this is the initial guess (no feedback processed yet)
     */
    isInitialGuess() {
        return this.knownAbsent.size === 0 &&
            this.knownPresent.size === 0 &&
            this.knownCorrect.every(pos => pos === null);
    }

    /**
     * Reset the solver state
     */
    reset() {
        this.knownAbsent.clear();
        this.knownPresent.clear();
        this.knownCorrect = new Array(this.wordSize).fill(null);
        this.impossibleLettersAtPosition = Array.from({ length: this.wordSize }, () => new Set());
    }
}

module.exports = WordleSolverCore;