import fs from 'fs';

const preflight = {
  idx: 0,
  version: '7',
  when: Date.now(),
  tag: '0018_pr4a_schema_preflight',
  breakpoints: true
};

const mainMig = {
  idx: 1,
  version: '7',
  when: Date.now() + 1000,
  tag: '0019_closed_blockbuster',
  breakpoints: true
};

const journal = {
  version: '7',
  dialect: 'postgresql',
  entries: [preflight, mainMig]
};

fs.writeFileSync('src/db/migrations/meta/_journal.json', JSON.stringify(journal, null, 2));
console.log('Reset journal to only contain 0018 and 0019');
