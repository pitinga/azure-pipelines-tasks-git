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

test('GitHub release reuse executes provenance, ancestry and shipped-source gates without writes',{skip:process.platform!=='linux'},t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'release-reuse-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const scripts=path.join(dir,'.github/scripts');fs.mkdirSync(scripts,{recursive:true});
 for(const name of ['github-release.sh','download-marketplace-vsix.sh'])fs.copyFileSync(path.resolve(__dirname,'../.github/scripts',name),path.join(scripts,name));
 const sha='a'.repeat(40),prior='b'.repeat(40),repo='pitinga/azure-pipelines-tasks-git',asset='pitinga.azure-pipelines-tasks-git-1.0.9.vsix';
 fs.writeFileSync(path.join(dir,'package.json'),'{"version":"1.0.9"}');
 fs.writeFileSync(path.join(dir,'vss-extension.json'),JSON.stringify({version:'1.0.9',id:'azure-pipelines-tasks-git',publisher:'pitinga',public:true,contributions:[]}));
 fs.writeFileSync(path.join(dir,'LICENSE'),'fixture license');
 const zip=spawnSync('python3',['-c','import zipfile; z=zipfile.ZipFile("fixture.vsix","w"); z.writestr("LICENSE","fixture license"); z.writestr("extension.vsixmanifest",\'<PackageManifest><Identity Id="azure-pipelines-tasks-git" Publisher="pitinga" Version="1.0.9"/></PackageManifest>\'); z.close()'],{cwd:dir,encoding:'utf8'});
 assert.equal(zip.status,0,zip.stderr);
 const digest=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dir,'fixture.vsix'))).digest('hex');
 const release={tag_name:'v1.0.9',draft:false,prerelease:false,body:'CI run: 123\nSource commit: '+prior+'\nSHA-256: '+digest,assets:[{name:asset,state:'uploaded',digest:'sha256:'+digest}]};
 const ci=id=>({id,name:'Validate and Package',status:'completed',conclusion:'success',head_sha:id===456?sha:prior,head_branch:'main',head_repository:{full_name:repo},event:'push'});
 fs.writeFileSync(path.join(dir,'current.json'),JSON.stringify(ci(456)));
 fs.writeFileSync(path.join(dir,'git'),'#!/bin/sh\ncase "$1" in rev-parse) printf "%s\\n" "$CURRENT_SHA";; fetch|cat-file) exit 0;; merge-base) exit "$ANCESTRY";; diff) exit "$CHANGED";; *) exit 88;; esac\n',{mode:0o755});
 fs.writeFileSync(path.join(dir,'gh'),'#!/bin/sh\nprintf "%s\\n" "$*" >> "$RUNNER_TEMP/gh.log"\ncase "$1 $2" in "release view") exit 0;; "release download") cp "$RUNNER_TEMP/fixture.vsix" "dist/'+asset+'";; "api repos/'+repo+'/actions/runs/456") cat "$RUNNER_TEMP/current.json";; "api repos/'+repo+'/actions/runs/123") cat "$RUNNER_TEMP/prior.json";; "api repos/'+repo+'/releases/tags/v1.0.9") cat "$RUNNER_TEMP/release.json";; "api repos/'+repo+'/git/ref/tags/v1.0.9") cat "$RUNNER_TEMP/tag.json";; *) exit 88;; esac\n',{mode:0o755});
 const run=({tag=prior,metadata=release,approved=ci(123),ancestry=0,changed=0}={})=>{
  fs.rmSync(path.join(dir,'dist'),{recursive:true,force:true});
  fs.writeFileSync(path.join(dir,'gh.log'),'');
  fs.writeFileSync(path.join(dir,'release.json'),JSON.stringify(metadata));
  fs.writeFileSync(path.join(dir,'prior.json'),JSON.stringify(approved));
  fs.writeFileSync(path.join(dir,'tag.json'),JSON.stringify({object:{type:'commit',sha:tag}}));
  const result=spawnSync('bash',[path.join(scripts,'github-release.sh')],{cwd:dir,encoding:'utf8',env:{...process.env,PATH:dir+path.delimiter+process.env.PATH,RUNNER_TEMP:dir,GITHUB_REPOSITORY:repo,GITHUB_REF:'refs/heads/main',APPROVED_RUN_ID:'456',CURRENT_SHA:sha,ANCESTRY:String(ancestry),CHANGED:String(changed)}});
  assert.doesNotMatch(fs.readFileSync(path.join(dir,'gh.log'),'utf8'),/release create|api -X POST|run download/);
  return result;
 };
 const ok=run();assert.equal(ok.status,0,ok.stderr);assert.match(ok.stdout,/passed provenance and VSIX validation/);
 for(const scenario of [{tag:sha},{ancestry:1},{changed:1},{approved:{...ci(123),head_sha:sha}},{metadata:{...release,assets:[]}}]){
  const bad=run(scenario);assert.notEqual(bad.status,0,bad.stdout);
 }
});
