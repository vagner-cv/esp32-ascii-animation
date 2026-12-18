'use strict';
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..'),out=path.join(root,'dist','web');
fs.mkdirSync(out,{recursive:true});fs.cpSync(path.join(root,'app'),out,{recursive:true});
let domain=process.env.CARD_ORIGIN||(process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:(process.env.VERCEL_URL?'https://'+process.env.VERCEL_URL:''));
if(domain){domain=new URL(domain).origin;let p=path.join(out,'index.html');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('content="./cover.png"','content="'+domain+'/cover.png"'))}
console.log('Static card prepared:',out);
