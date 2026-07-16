const fs = require('fs');

let setup = fs.readFileSync('scripts/setupDb.js', 'utf8');

let catMatch = setup.match(/const CATEGORIES = \[([\s\S]*?)\];/);
let courseMatch = setup.match(/const COURSES = \[([\s\S]*?)\];/);
let modMatch = setup.match(/const MODULES = \[([\s\S]*?)\];/);
let lesMatch = setup.match(/const LESSONS = \[([\s\S]*?)\];/);

let cats = 'export const CATEGORIES = [' + catMatch[1] + '];\n\n';
let courses = 'export const COURSES = [' + courseMatch[1] + '];\n\n';
let mods = 'export const MODULES = [' + modMatch[1] + '];\n\n';
let less = 'export const LESSONS = [' + lesMatch[1] + '];\n\n';

let newMockStr = cats + courses + mods + less;

// Fix docent names since setupDb uses docenteMockId instead of docenteId
newMockStr = newMockStr.replace(/docenteMockId:/g, 'docenteId:');

// Now replace IDs with UUIDs properly using JS replace
newMockStr = newMockStr.replace(/cat_(\d+)/g, '11111111-1111-4111-a111-11111111110$1');
newMockStr = newMockStr.replace(/course_(\d+)/g, '22222222-2222-4222-a222-22222222220$1');
newMockStr = newMockStr.replace(/mod_(\d+)_(\d+)/g, '33333333-3333-4333-a333-333333333$10$2');
newMockStr = newMockStr.replace(/les_(\d+)_(\d+)_(\d+)/g, '44444444-4444-4444-a444-44444444$1$20$3');

let mockPath = 'js/data/mockData.js';
let mockContent = fs.readFileSync(mockPath, 'utf8');

let startIdx = mockContent.indexOf('// ── CATEGORIES ──');
let endIdx = mockContent.indexOf('// ── RESOURCES ──');

let finalContent = mockContent.substring(0, startIdx) + '// ── CATEGORIES ──\n' + newMockStr + mockContent.substring(endIdx);

fs.writeFileSync(mockPath, finalContent, 'utf8');
console.log('Fixed mockData.js with UUIDs successfully!');
