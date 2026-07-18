const { config } = require('dotenv');
const { resolve } = require('path');
const { existsSync } = require('fs');

// Load .env.test first (overrides .env for integration tests)
const envTest = resolve(__dirname, '../.env.test');
if (existsSync(envTest)) {
  config({ path: envTest });
} else {
  config({ path: resolve(__dirname, '../.env') });
}

// Globally configure BigInt serialization (matching src/main.ts)
Object.defineProperty(BigInt.prototype, 'toJSON', {
  value: function () { return this.toString(); },
});
