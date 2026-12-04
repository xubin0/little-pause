import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {completeProfile,URL,readSave,openTimer} from './helpers.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-angle=swiftshader']});
try{
 const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date('2026-11-11T06:00:00Z')});
 await page.goto(URL);await completeProfile(page);await page.waitForSelector('.room-canvas canvas');assert.equal(await page.locator('.species-row').count(),0);await openTimer(page);await page.getByRole('spinbutton',{name:'Minutes',exact:true}).fill('30');await page.getByRole('button',{name:'Start focus',exact:true}).tap();
 assert.equal((await readSave(page)).rooms.sunroom.visitors.length,0);const started=(await readSave(page)).session.runningSince;await page.clock.setSystemTime(new Date(started+900050));await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await page.waitForFunction(()=>JSON.parse(localStorage.getItem('little-pause:save:v1')).rooms.sunroom.visitors.length===1);await page.waitForTimeout(150);
 const button=page.getByRole('button',{name:'Interact with nearby animal, plant, or alarm clock'});await page.evaluate(()=>{Math.random=()=>0;});await button.tap();assert.match(await page.getByRole('log').innerText(),/likes the pat/);
 await page.evaluate(()=>{Math.random=()=>.99;});await button.tap();assert.match(await page.getByRole('log').innerText(),/didn’t feel like a pat/);const original=(await readSave(page)).rooms.sunroom.visitors[0].position;await page.waitForFunction(p=>{const k=JSON.parse(localStorage.getItem('little-pause:save:v1')).rooms.sunroom.visitors[0];return k.position.x!==p.x||k.position.y!==p.y;},original);
 assert.equal((await readSave(page)).kittens.length,0,'petting cannot adopt');await page.reload();await page.waitForSelector('.room-canvas canvas');assert.equal((await readSave(page)).rooms.sunroom.visitors.length,1);assert.deepEqual(errors,[]);
 console.log('PASS: only earned visitors, proximity interaction, two pet reactions, real escape movement, no free adoption, and reload persistence.');await context.close();
}finally{await browser.close();}
