import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const {outputFiles}=await build({entryPoints:['src/main.tsx'],bundle:true,write:false,minify:true,outdir:'out',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline',target:'es2022'})
const get=ext=>outputFiles.find(f=>f.path.endsWith(ext)).text
const page=readFileSync('src/base.html','utf8').replace('/*COMPOSER*/',()=>get('.css')).replace('<!--COMPOSER-->',()=>'<script>'+get('.js')+'</script>')
mkdirSync('docs',{recursive:true})
const notices=['react','react-dom','scheduler','@ui-sdk/react','@ui-sdk/core'].map(name=>name+'\n'+readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n\n')
writeFileSync('docs/index.html',page+'\n<!--\n'+notices.replaceAll('--','- -')+'\n-->')
