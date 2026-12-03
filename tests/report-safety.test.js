'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {save}=require('../src/runtime');
test('report is no-clobber by default; explicit replacement only for independent regular file',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'git-report-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const file=path.join(dir,'report.json');save(file,'first');
 assert.throws(()=>save(file,'second'),/already exists/);assert.equal(fs.readFileSync(file,'utf8'),'first');
 save(file,'second',true);assert.equal(fs.readFileSync(file,'utf8'),'second');
 const link=path.join(dir,'hard');fs.linkSync(file,link);
 assert.throws(()=>save(link,'third',true),/independent regular file/);
 assert.equal(fs.readFileSync(file,'utf8'),'second');
 if(process.platform!=='win32'){
  const sym=path.join(dir,'symlink');fs.symlinkSync(file,sym);
  assert.throws(()=>save(sym,'third',true),/independent regular file/);
 }
 assert.throws(()=>save(dir,'bad',true),/independent regular file/);
 assert.ok(!fs.readdirSync(dir).some(n=>n.endsWith('.tmp')));
});
test('report tasks expose explicit opt-in overwrite',()=>{
 for(const name of ['GitCompare','GitChangelog']){
  const spec=require('../tasks/'+name+'/task.json');
  assert.equal(spec.inputs.find(i=>i.name==='overwrite').defaultValue,false);
 }
});
