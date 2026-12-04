import {build,version} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),check=process.argv.includes('--check');
const result=await build({absWorkingDir:root,entryPoints:['app.mjs'],bundle:true,format:'esm',platform:'browser',target:['es2020','safari16.4'],minify:true,charset:'utf8',legalComments:'eof',write:false,metafile:true,outfile:'runtime.mjs',plugins:[{name:'canonical-local-modules',setup(api){api.onResolve({filter:/^\..*\?/},args=>({path:resolve(args.resolveDir,args.path.split('?')[0])}))}}]});
const output=result.outputFiles[0].contents,path=resolve(root,'runtime.mjs');
if(check){const current=await readFile(path);if(!Buffer.from(output).equals(current))throw Error('Arcade runtime is stale. Run pnpm build.');console.log('Arcade runtime matches its source.');process.exit(0)}
await writeFile(path,output);
const inputs=await Promise.all(Object.keys(result.metafile.inputs).sort().map(async path=>({path:relative(root,resolve(root,path)),sha256:createHash('sha256').update(await readFile(resolve(root,path))).digest('hex')})));
await writeFile(resolve(root,'docs/runtime-build.json'),JSON.stringify({bundler:'esbuild '+version,target:'Safari 16.4 / ES2020',inputs,output:{path:'runtime.mjs',bytes:output.length,gzip_bytes:gzipSync(output).length,sha256:createHash('sha256').update(output).digest('hex')}},null,2)+'\n');
console.log(`Arcade: ${inputs.length} modules → one ${output.length.toLocaleString()} byte runtime (${gzipSync(output).length.toLocaleString()} gzip).`);
