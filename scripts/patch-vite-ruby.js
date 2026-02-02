#!/usr/bin/env node
/**
 * Patches vite-plugin-ruby to fix compatibility issue with Vite 5.x
 * The plugin incorrectly accesses `this.meta` in a context where `this` is undefined.
 * This patch uses optional chaining to safely access the property.
 *
 * Bug: https://github.com/ElMassimo/vite_ruby/issues
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const pluginPath = join(process.cwd(), 'node_modules/vite-plugin-ruby/dist/index.js');

if (!existsSync(pluginPath)) {
  console.log('vite-plugin-ruby not found, skipping patch');
  process.exit(0);
}

let content = readFileSync(pluginPath, 'utf8');

const oldCode = 'const isUsingRolldown = this.meta && this.meta.rolldownVersion;';
const newCode = 'const isUsingRolldown = this?.meta?.rolldownVersion;';

if (content.includes(oldCode)) {
  content = content.replace(oldCode, newCode);
  writeFileSync(pluginPath, content);
  console.log('✓ Patched vite-plugin-ruby to fix this.meta compatibility issue');
} else if (content.includes(newCode)) {
  console.log('✓ vite-plugin-ruby already patched');
} else {
  console.log('⚠ Could not find expected code pattern in vite-plugin-ruby, patch may not be needed');
}
