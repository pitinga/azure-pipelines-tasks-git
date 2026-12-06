'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const script=path.resolve(__dirname,'../.github/scripts/download-marketplace-vsix.sh');
test('Marketplace preflight accepts stable version changes and reports failed stages',{skip:process.platform!=='linux'},t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'marketplace-preflight-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const gh=path.join(dir,'gh');fs.writeFileSync(gh,'#!/bin/sh\nexit 42\n',{mode:0o755});
 const env={...process.env,GITHUB_REPOSITORY:'pitinga/azure-pipelines-tasks-git',GITHUB_REF:'refs/heads/main',RUNNER_TEMP:dir,PATH:dir+path.delimiter+process.env.PATH};
 const run=(v,p=v,extra={})=>{
  fs.writeFileSync(path.join(dir,'vss-extension.json'),JSON.stringify({version:v}));fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify({version:p}));
  return spawnSync('bash',[script],{cwd:dir,env:{...env,...extra},encoding:'utf8'});
 };
 for(const v of ['0.1.8','1.3.0','2.0.0','12.34.56']){
  const r=run(v);assert.equal(r.status,42,r.stderr);assert.ok(r.stdout.includes('extension version '+v));assert.match(r.stderr,/::error::Marketplace preflight failed: Fetch GitHub Release metadata/);
 }
 for(const v of ['1.3','1.3.0-rc.1','01.3.0','../1.3.0']){
  const r=run(v);assert.equal(r.status,1);assert.match(r.stderr,/Invalid extension version/);assert.doesNotMatch(r.stdout,/Checking immutable/);
 }
 const mismatch=run('1.3.0','1.2.6');assert.equal(mismatch.status,1);assert.match(mismatch.stderr,/Version mismatch/);
 const branch=run('1.3.0','1.3.0',{GITHUB_REF:'refs/heads/feature'});assert.equal(branch.status,1);assert.match(branch.stderr,/restricted to the expected repository and main branch/);
});

test('Existing release metadata rejects mismatched tag, digest, duplicate fields and extra assets',{skip:process.platform!=='linux'},t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'release-provenance-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const sha='a'.repeat(40),digest='b'.repeat(64);
 const asset='pitinga.azure-pipelines-tasks-git-1.0.9.vsix';
 const body='CI run: 123\nSource commit: '+sha+'\nSHA-256: '+digest;
 const good={tag_name:'v1.0.9',draft:false,prerelease:false,body,assets:[{name:asset,state:'uploaded',digest:'sha256:'+digest}]};
 const gh=path.join(dir,'gh');
 fs.writeFileSync(gh,'#!/bin/sh\ncase "$2" in */releases/tags/*) cat "$RUNNER_TEMP/release.json";; */git/ref/tags/*) cat "$RUNNER_TEMP/tag.json";; *) exit 42;; esac\n',{mode:0o755});
 fs.writeFileSync(path.join(dir,'package.json'),'{"version":"1.0.9"}');
 fs.writeFileSync(path.join(dir,'vss-extension.json'),'{"version":"1.0.9"}');
 const env={...process.env,GITHUB_REPOSITORY:'pitinga/azure-pipelines-tasks-git',GITHUB_REF:'refs/heads/main',RUNNER_TEMP:dir,PATH:dir+path.delimiter+process.env.PATH};
 const run=(release,tagSha=sha)=>{
  fs.writeFileSync(path.join(dir,'release.json'),JSON.stringify(release));
  fs.writeFileSync(path.join(dir,'tag.json'),JSON.stringify({object:{type:'commit',sha:tagSha}}));
  return spawnSync('bash',[script],{cwd:dir,env,encoding:'utf8'});
 };
 const accepted=run(good);assert.equal(accepted.status,42,accepted.stderr);assert.match(accepted.stderr,/Fetch approved CI run metadata/);
 for(const bad of [{...good,body:body+'\nCI run: 456'}, {...good,assets:[...good.assets,{name:'extra'}]}, {...good,assets:[{...good.assets[0],digest:'sha256:'+'c'.repeat(64)}]}]){
  const r=run(bad);assert.equal(r.status,1,r.stderr);assert.match(r.stderr,/Validate release metadata/);
 }
 const mismatch=run(good,'d'.repeat(40));assert.equal(mismatch.status,1);assert.match(mismatch.stderr,/tag commit mismatched/);
});
