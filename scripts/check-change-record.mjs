import { execFileSync } from 'node:child_process';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
if(process.argv.includes('--staged')){
  const files=git('diff','--cached','--name-only').split('\n');
  if(files.some(Boolean)&&!files.includes('docs/DEVELOPMENT_LOG.md'))throw new Error('本次提交必须同步更新 docs/DEVELOPMENT_LOG.md');
}else{
  let base=process.env.BASE_SHA||process.argv[2]||git('rev-parse','HEAD^');
  if(/^0+$/.test(base))base=git('rev-parse','HEAD^');
  if(!/^[a-f0-9]{40}$/.test(base))throw new Error('Expected a full base commit SHA');
  const commits=git('rev-list','--reverse',`${base}..HEAD`).split('\n').filter(Boolean);
  for(const commit of commits){
    const files=git('diff-tree','--no-commit-id','--name-only','-r',commit).split('\n').filter(Boolean);
    if(files.length&&!files.includes('docs/DEVELOPMENT_LOG.md'))throw new Error(`${commit}: 缺少同步开发记录`);
  }
}
console.log('Development record check passed');
