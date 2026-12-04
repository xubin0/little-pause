import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {URL,fixture,seed,readSave,playerAt,openTimer} from './helpers.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-angle=swiftshader']});
try{
 for(const [id,species] of [['sunroom',['cat','dog']],['garden',['duck','rabbit','frog','bee','butterfly']],['animal-farm',['cow','sheep','pig']],['plant-farm',['plant']],['flower-garden',['flower']]]){
  const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true});const save=fixture(id,species,id==='plant-farm'?{x:2,y:3}:undefined);if(id==='flower-garden')save.kittens[0].growth=3;await seed(context,save);
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(URL);await page.waitForSelector('.room-canvas canvas');await page.waitForTimeout(250);
  await page.screenshot({path:`/tmp/little-pause-room-${id}.png`});
  if(id==='sunroom'){await page.getByRole('button',{name:'Settings',exact:true}).focus();await page.keyboard.press('Enter');await page.getByRole('heading',{name:'Settings',exact:true}).waitFor();await page.keyboard.press('Escape');}
  if(id==='plant-farm'){
   const plant=(await readSave(page)).kittens[0],before=await playerAt(page);await page.getByRole('button',{name:'Interact with nearby animal, plant, or alarm clock'}).tap();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('little-pause:save:v1')).kittens[0].growth===1);await page.waitForTimeout(1200);assert.deepEqual((await readSave(page)).kittens[0].position,plant.position);
   await openTimer(page);const m=page.getByRole('spinbutton',{name:'Minutes',exact:true});await m.fill('01');await m.press('ArrowUp');assert.equal(await m.inputValue(),'02');assert.deepEqual(await playerAt(page),before);await page.keyboard.press('Escape');
   const button=page.getByRole('button',{name:'Move right',exact:true}),box=await button.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(400);await page.mouse.up();const stopped=await playerAt(page);await page.waitForTimeout(400);assert.deepEqual(await playerAt(page),stopped,'held movement stops on release');
  }
  await page.setViewportSize({width:834,height:1194});await page.waitForTimeout(150);await page.screenshot({path:`/tmp/little-pause-room-${id}-portrait.png`});
  const sizes=await page.getByRole('button',{name:/^Move /}).evaluateAll(buttons=>buttons.map(b=>({width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height})));assert.ok(sizes.every(s=>s.width>=44&&s.height>=44));assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS: all five room renders in iPad landscape and portrait, plant watering and anchoring, modal isolation, and held-touch cleanup.');
}finally{await browser.close();}
