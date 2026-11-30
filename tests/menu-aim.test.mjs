import test from 'node:test';
import assert from 'node:assert/strict';
import {MenuAim,headsTowardPanel,AIM_MAX_MS,AIM_IDLE_MS} from '../packages/angular/src/lib/menu-aim.ts';

const panel={left:220,right:460,top:80,bottom:260};
test('real submenu edge: diagonal protects, vertical and away motions do not',()=>{
  const origin={x:60,y:300};
  assert.equal(headsTowardPanel(origin,{x:150,y:230},panel),true);
  assert.equal(headsTowardPanel(origin,{x:61,y:230},panel),false);
  assert.equal(headsTowardPanel(origin,{x:40,y:230},panel),false);
  const left={left:0,right:200,top:80,bottom:260};
  assert.equal(headsTowardPanel({x:360,y:300},{x:270,y:230},left),true);
});
test('trajectory releases immediately outside triangle and does not hold stale movement',()=>{
  const aim=new MenuAim();
  aim.seed({x:60,y:300},'a',0);
  assert.deepEqual(aim.move({x:150,y:230},'b','a',panel,20),{kind:'hold',delay:AIM_IDLE_MS});
  assert.deepEqual(aim.move({x:155,y:310},'b','a',panel,30),{kind:'switch'});
  aim.seed({x:60,y:300},'a',0);
  assert.deepEqual(aim.move({x:150,y:230},'b','a',panel,101),{kind:'switch'});
});
test('crossing further groups never extends the 300 ms budget',()=>{
  const aim=new MenuAim();
  aim.seed({x:60,y:300},'a',0);
  assert.equal(aim.move({x:80,y:290},'b','a',panel,10).kind,'hold');
  assert.equal(aim.move({x:100,y:280},'b','a',panel,100).kind,'hold');
  assert.equal(aim.move({x:120,y:270},'c','a',panel,190).kind,'hold');
  const late=aim.move({x:140,y:260},'c','a',panel,280);
  assert.deepEqual(late,{kind:'hold',delay:30});
  assert.deepEqual(aim.move({x:150,y:250},'c','a',panel,10+AIM_MAX_MS),{kind:'switch'});
});
test('entering panel, leaving nav or returning to active row cancels pending switch',()=>{
  const aim=new MenuAim();
  aim.seed({x:60,y:300},'a',0);
  assert.equal(aim.move({x:150,y:230},'b','a',panel,20).kind,'hold');
  assert.equal(aim.move({x:225,y:180},null,'a',panel,30).kind,'keep');
  assert.equal(aim.move({x:150,y:230},'b','a',panel,40).kind,'switch');
  aim.seed({x:60,y:300},'a',0);
  assert.equal(aim.move({x:150,y:230},'b','a',panel,20).kind,'hold');
  assert.equal(aim.move({x:70,y:300},'a','a',panel,30).kind,'keep');
});

test('zero horizontal progress and invalid edge never delay a switch',()=>{
  const aim=new MenuAim();
  aim.seed({x:60,y:300},'a',0);
  assert.equal(aim.move({x:60,y:250},'b','a',panel,10).kind,'switch');
  assert.equal(headsTowardPanel({x:230,y:200},{x:240,y:210},panel),false);
});
