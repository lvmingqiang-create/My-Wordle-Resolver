# My-Wordle-Resolver

A sophisticated program to automatically solve Wordle games using the API at https://wordle.votee.dev:8000/redoc

## Overview

This Wordle solver intelligently plays the Wordle game by:
1. Using the `/random` API endpoint to get feedback on guesses against a target word generated with a seed
2. Making informed guesses based on feedback from previous attempts
3. Iteratively refining subsequent guesses to converge on the correct word

## Features

- Dynamic word size support (configurable)
- Intelligent constraint-based solving algorithm
- Proper handling of repeated letters in guesses and target words
- Integration with the Wordle API at wordle.votee.dev:8000
- Detailed feedback processing with correct, present, and absent letter tracking
- Configurable parameters through environment variables
- Comprehensive error handling and logging

## Prerequisites

- Node.js (version 14 or higher)
- npm (Node package manager)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/lvmingqiang-create/My-Wordle-Resolver.git
   cd My-Wordle-Resolver
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root with your configuration:
   ```env
   API_BASE_URL=https://wordle.votee.dev:8000
   DEFAULT_SEED= //set your preferred seed
   WORD_SIZE= //set your preferred word size
   MAX_GUESSES= //set your preferred max guesses per game
   REQUEST_TIMEOUT= //set your preferred request timeout in milliseconds
   LOG_LEVEL= //set your preferred log level, defaults to info
   ```

## Usage

### Running the Solver

To run the solver with default settings:
```bash
npm start
```

Or directly with node:
```bash
node app.js
```

### Programmatic Usage

You can also use the WordleApp class in your own code:

```javascript
const WordleApp = require('./app');

async function myFunction() {
  const app = new WordleApp();
  const results = await app.playGame(12345); // with specific seed
  console.log(results);
}
```

## Configuration

The solver can be configured with the following environment variables:

- `API_BASE_URL`: Base URL for the Wordle API (defaults to `https://wordle.votee.dev:8000`)
- `DEFAULT_SEED`: Default seed value for generating target words (defaults to random)
- `WORD_SIZE`: Number of letters in the target word (defaults to 5)
- `MAX_GUESSES`: Maximum number of allowed guesses per game (defaults to 6)
- `REQUEST_TIMEOUT`: Timeout for API requests in milliseconds (defaults to 10000)
- `LOG_LEVEL`: Level of logging detail (defaults to 'info')

## How the Algorithm Works

The solver uses a constraint-based approach:

1. **Initial State**: Starts with all 26 letters as possibilities for each position
2. **Feedback Processing**: After each guess, it analyzes the API response:
   - `absent`: Letter does not exist in the target word at all (or excess occurrences)
   - `present`: Letter exists in the target word but not in the current position
   - `correct`: Letter exists in the target word and is in the correct position
3. **Constraint Propagation**: Updates internal state to reflect new knowledge:
   - Eliminates impossible letters from specific positions
   - Marks confirmed letters in correct positions
   - Tracks which letters must appear in the word
4. **Next Guess Generation**: Creates a new guess that satisfies all known constraints

### Handling Repeated Letters

The algorithm correctly handles cases where:
- Target word contains multiple instances of the same letter
- Guess contains more instances of a letter than exist in the target

## Architecture

The solution consists of four main components:

- `app.js`: Main application entry point and game orchestration
- `api-client.js`: Handles communication with the Wordle API
- `solver.js`: Core solving algorithm with constraint management
- `config.js`: Centralized configuration management

## API Integration

The solver communicates with the Wordle API using the `/random` endpoint with three query parameters:
- `guess`: The word being guessed
- `size`: The number of letters in the target word
- `seed`: The seed used to generate the target word

The API returns feedback for each position in the guessed word, indicating whether each letter is 'absent', 'present', or 'correct'.

## Error Handling

The program includes error handling for:
- Network connectivity issues
- API response errors
- Invalid configurations
- Game state errors

## Performance Considerations

- Efficient constraint propagation reduces the search space quickly
- Minimal API calls to avoid rate limiting
- Optimized data structures for fast lookups

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter issues or have questions about the solver, please open an issue in the repository.
