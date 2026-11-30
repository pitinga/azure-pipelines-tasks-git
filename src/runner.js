'use strict';
const {AzureClient,API_VERSION}=require('./azure');
const fs=require('node:fs'),path=require('node:path');
const {issue,finish}=require('./runtime');
const tasks={
  GitTag:'tag',GitBranch:'branch',GitCompare:'compare',GitChangelog:'changelog',
  GitVerify:'verify',GitCommitStatus:'status',GitPullRequest:'pr',GitMerge:'merge'
};
async function run(task) {
  if(!Object.hasOwn(tasks,task))throw new Error('Task desconhecida: '+task);
  try {
    const file=path.join(__dirname,'task.json');
    const v=JSON.parse(fs.readFileSync(fs.existsSync(file)?file:path.join(__dirname,'../tasks',task,'task.json'),'utf8')).version;
    console.log(['==================================================','Azure Pipelines Git Task : '+task,'Task Version             : '+[v.Major,v.Minor,v.Patch].join('.'),'Node.js                  : '+process.versions.node,'Azure Pipelines Agent    : '+(process.env.AGENT_VERSION||'unknown'),'Azure DevOps REST API    : '+API_VERSION,'=================================================='].join('\n'));
    const api=new AzureClient();
    await require('./actions')[tasks[task]](api);
    finish(true,task+' concluída.');
  } catch(err) {
    const message=String(err && err.message || err);
    issue('error',message);
    finish(false,message);
    process.exitCode=1;
  }
}
module.exports={run};
