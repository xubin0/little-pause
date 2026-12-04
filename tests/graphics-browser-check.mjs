import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fixture,seed,readSave} from './helpers.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:4181,strictPort:true}});
await server.listen();
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1120,height:1280}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4181/tests/graphics-fixture.html');
 await page.waitForFunction(()=>window.graphicsReady);
 await page.waitForTimeout(500);
 await mkdir('docs/graphics-review',{recursive:true});
 await page.screenshot({path:`docs/graphics-review/${process.env.GRAPHICS_STAGE??'current'}-species.png`,fullPage:true});
 await page.goto('http://127.0.0.1:4181/tests/graphics-fixture.html?coats');
 await page.waitForFunction(()=>window.graphicsReady);await page.waitForTimeout(150);
 await page.screenshot({path:'docs/graphics-review/coats.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: every species, four directions, walk poses, reactions, sizes, growth and portraits render without errors.');
 await page.close();
 for(const [id,species] of [['sunroom',['cat','dog']],['garden',['duck','chicken','rabbit','frog','bee','butterfly']],['animal-farm',['cow','sheep','pig']],['plant-farm',['plant']],['flower-garden',['flower']]]){
  const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true});
  const save=fixture(id,species,id==='plant-farm'?{x:2,y:3}:undefined);
  save.settings.reducedMotion=true;
  if(id==='garden')save.kittens.forEach((k,i)=>{k.position=[{x:9,y:6},{x:12,y:6},{x:7,y:8},{x:14,y:9},{x:6,y:11},{x:11,y:11}][i];});
  if(id==='flower-garden')save.kittens[0].growth=3;
  await seed(context,save);const room=await context.newPage();
  const roomErrors=[];room.on('pageerror',e=>roomErrors.push(e.message));
  await room.goto('http://127.0.0.1:4181/');await room.waitForSelector('.room-canvas canvas');
  await room.waitForTimeout(150);
  await room.screenshot({path:`docs/graphics-review/${id}.png`});
  if(id==='plant-farm'){
   const before=(await readSave(room)).kittens[0];
   await room.getByRole('button',{name:'Interact with nearby animal, plant, or alarm clock'}).tap();
   await room.waitForFunction(()=>JSON.parse(localStorage.getItem('little-pause:save:v1')).kittens[0].growth===1);
   assert.deepEqual((await readSave(room)).kittens[0].position,before.position);
   await room.screenshot({path:'docs/graphics-review/watering.png'});
  }
  assert.deepEqual(roomErrors,[]);await context.close();
 }
 console.log('PASS: all five live rooms, all six garden species, rooted watering, and reduced-motion rendering.');
}finally{await browser.close();await server.close();}
