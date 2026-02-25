const major = Number.parseInt(process.versions.node.split('.')[0], 10);

if (major >= 20 && major < 24) {
  process.exit(0);
}

console.error('\n[Box Timer] Unsupported Node.js version:', process.version);
console.error('Use Node 20 or 22 (recommended: 20).');
console.error('Run: nvm install 20 && nvm use 20\n');
process.exit(1);
