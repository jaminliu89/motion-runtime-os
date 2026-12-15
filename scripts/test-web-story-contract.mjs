import assert from 'node:assert/strict';
import fs from 'node:fs';

const web = JSON.parse(fs.readFileSync('schemas/web-story-ir.schema.json', 'utf8'));
const motion = JSON.parse(fs.readFileSync('schemas/motion-ir.schema.json', 'utf8'));

assert.equal(web.title, 'WebStoryIR');
assert.deepEqual(web.required, ['version', 'canvas', 'scenes', 'assets', 'accessibility']);
assert.ok(web.properties.scenes.items.required.includes('scroll_range'));
assert.ok(web.properties.scenes.items.properties.scroll_range.properties.start);
assert.ok(web.properties.scenes.items.properties.scroll_range.properties.end);
assert.ok(web.properties.scenes.items.properties.layers.items.required.includes('asset_ref'));
assert.ok(web.properties.scenes.items.properties.layers.items.required.includes('depth'));
assert.ok(web.properties.accessibility.required.includes('reduced_motion'));
assert.ok(web.properties.assets.items.required.includes('sha256'));
assert.equal(web.properties.canvas.properties.fps, undefined);
assert.equal(web.properties.scenes.items.properties.duration, undefined);

// Guard the existing video contract: MotionIR remains time/fps driven.
assert.ok(motion.properties.canvas.required.includes('fps'));
assert.ok(motion.properties.scenes.items.required.includes('duration'));

console.log('PASS: WebStoryIR remains scroll-driven and separate from time-based MotionIR.');
console.log('SCOPE: JSON parse + contract-shape assertions only; full JSON Schema instance validation and browser runtime QA are not covered.');
