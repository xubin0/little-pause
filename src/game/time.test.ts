import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formatTime,MAX_DURATION,timeParts} from './time';
import {initialSave,newSession,parseSave,reconcile,start} from './state';
test('all timer displays include two-digit hours, minutes, and seconds',()=>{assert.equal(formatTime(0),'00:00:00');assert.equal(formatTime(59),'00:00:59');assert.equal(formatTime(60),'00:01:00');assert.equal(formatTime(3600),'01:00:00');assert.equal(formatTime(6307),'01:45:07');assert.equal(formatTime(MAX_DURATION),'99:59:59');assert.equal(formatTime(.1),'00:00:01');assert.deepEqual(timeParts(3661),{hours:1,minutes:1,seconds:1});});
test('hour-scale timers survive reload and long catch-up respects the visitor limit',()=>{const s=start(newSession(initialSave(),'focus',MAX_DURATION),1000);assert.equal(parseSave(JSON.stringify(s)).session.duration,MAX_DURATION);const ended=reconcile(s,1000+MAX_DURATION*1000);assert.equal(ended.session.status,'complete');assert.equal(ended.rooms.sunroom.visitors.length,200);assert.equal(ended.session.arrivals,399);assert.equal(parseSave(JSON.stringify(ended)).session.duration,MAX_DURATION);assert.deepEqual(reconcile(ended),ended);});
