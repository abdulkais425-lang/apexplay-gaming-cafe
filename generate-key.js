import crypto from 'crypto';

function generateLicenseKey(year = 2026) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing 0/O, 1/I
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += chars[crypto.randomInt(0, chars.length)];
    seg2 += chars[crypto.randomInt(0, chars.length)];
  }
  return `APEX-${year}-${seg1}-${seg2}`;
}

const count = parseInt(process.argv[2] || '3', 10);
console.log('========================================================');
console.log('  👑 ApexPlay Commercial License Key Generator (1 Year)');
console.log('  Price: ₹10,000 / Year | Valid for 365 Days');
console.log('========================================================\n');

for (let i = 1; i <= count; i++) {
  const key = generateLicenseKey();
  console.log(`  [Key #${i}]:  ${key}`);
}

console.log('\n========================================================');
console.log('  How to use:');
console.log('  1. Give this 16-character key to the gaming cafe owner.');
console.log('  2. In the software, they click the Crown icon in the header.');
console.log('  3. Select "Offline Key", paste this code, and click Activate!');
console.log('========================================================\n');
