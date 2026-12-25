import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const {outputFiles}=await build({entryPoints:['src/main.tsx'],bundle:true,write:false,minify:true,outdir:'out',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline',target:'es2022'})
const get=ext=>outputFiles.find(f=>f.path.endsWith(ext)).text
const link=(await build({entryPoints:['src/link.js'],bundle:true,write:false,minify:true,legalComments:'inline',target:'es2022'})).outputFiles[0].text
const page=readFileSync('src/base.html','utf8').replace('/*KITS10*/',()=>readFileSync('src/kits.js','utf8')).replace('/*POCKET*/',()=>readFileSync('src/pocket.css','utf8')).replace('<!--POCKET-->',()=>readFileSync('src/pocket.html','utf8')).replace('/*POCKETJS*/',()=>readFileSync('src/pocket.js','utf8')).replace('/*COMPOSER*/',()=>get('.css')).replace('<!--COMPOSER-->',()=>'<script>if(!location.hash.startsWith("#remote=")){'+get('.js')+'}\n'+link+'</script>')
mkdirSync('docs',{recursive:true})
const notices=['react','react-dom','scheduler','@ui-sdk/react','@ui-sdk/core'].map(name=>name+'\n'+readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n\n')
const extra=readFileSync('node_modules/peerjs-js-binarypack/LICENSE','utf8')+readFileSync('node_modules/webrtc-adapter/LICENSE.md','utf8')+readFileSync('node_modules/peerjs/LICENSE','utf8')+readFileSync('node_modules/qrcode/license','utf8')
writeFileSync('docs/index.html',page+'\n<!--\n'+(notices+extra).replaceAll('--','- -')+'\n-->')
