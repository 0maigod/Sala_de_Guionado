import fs from 'fs';

const journalStr = fs.readFileSync('src/db/migrations/meta/_journal.json', 'utf8');
const journal = JSON.parse(journalStr);

const entries = journal.entries;

// Check if 0018_pr4a_schema_preflight is already there
let has18 = entries.some((e: any) => e.tag === '0018_pr4a_schema_preflight');

if (!has18) {
  // Find the index of 0019 (which used to be 0018)
  const idx19 = entries.findIndex((e: any) => e.tag === '0018_closed_blockbuster' || e.tag === '0019_closed_blockbuster');
  if (idx19 !== -1) {
    entries[idx19].tag = '0019_closed_blockbuster';
    entries[idx19].idx = 17; // Wait, idx is sequential. The previous one is idx 15 (0015)
    
    // Insert 0018
    const preflight = {
      idx: 16,
      version: '7',
      when: Date.now(),
      tag: '0018_pr4a_schema_preflight',
      breakpoints: true
    };
    
    entries.splice(idx19, 0, preflight);
    
    // Fix indices
    entries.forEach((e: any, i: number) => {
      e.idx = i;
    });
  }
  
  fs.writeFileSync('src/db/migrations/meta/_journal.json', JSON.stringify(journal, null, 2));
  console.log('Updated journal with 0018 and 0019');
}
