'use strict';
const {AzureClient,API_VERSION}=require('./azure');
const {issue,finish}=require('./runtime');
const tasks={
  GitTag:'tag',GitBranch:'branch',GitCompare:'compare',GitChangelog:'changelog',
  GitVerify:'verify',GitCommitStatus:'status',GitPullRequest:'pr',GitMerge:'merge'
};
function versionBanner(fields){
 const divider='='.repeat(78);
 const safe=value=>String(value).replace(/[\x00-\x1f\x7f]/g,c=>JSON.stringify(c).slice(1,-1));
 return [divider,...fields.map(([label,value])=>label.padEnd(21)+' : '+safe(value)),divider].join('\n');
}
async function run(task) {
  if(!Object.hasOwn(tasks,task))throw new Error('Task desconhecida: '+task);
  try {
    console.log(versionBanner([['Azure DevOps REST API',API_VERSION],['Node.js Version',process.versions.node],['Azure Pipelines Agent',process.env.AGENT_VERSION||'unknown']]));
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
module.exports={run,versionBanner};
