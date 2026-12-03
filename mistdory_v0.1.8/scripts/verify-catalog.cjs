'use strict';

const lib = require('./catalog-lib.cjs');

function main() {
  const args = process.argv.slice(2);
  let requireRefresh = false; let requireDayRefresh = false; let maxAgeHours = 24;
  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--require-refresh') requireRefresh = true;
    else if (args[index] === '--require-day-refresh') requireDayRefresh = true;
    else if (args[index] === '--max-age-hours') {
      maxAgeHours = Number(args[++index]);
      if (!Number.isFinite(maxAgeHours) || maxAgeHours <= 0) throw new Error('--max-age-hours must be positive');
    } else if (args[index] === '--help') {
      console.log('Usage: node scripts/verify-catalog.cjs [--require-refresh|--require-day-refresh] [--max-age-hours 24]\nOffline structural validation. Full release mode requires complete, recent public verification; day mode never satisfies it.');
      return;
    } else throw new Error('Unknown argument: ' + args[index]);
  }
  console.log(JSON.stringify({ valid: true, requireRefresh, requireDayRefresh, summary: lib.verifyCatalogs(lib.readCatalogs(), { requireRefresh, requireDayRefresh, maxAgeHours }) }, null, 2));
}

try { main(); } catch (error) { console.error('Catalog verification failed: ' + error.message); process.exitCode = 1; }
