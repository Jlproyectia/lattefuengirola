const fs=require('node:fs');
const path=require('node:path');
const output=path.join(__dirname,'dist');
fs.mkdirSync(output,{recursive:true});
const files=['index.html','carta.html','styles.css','menu.css','reviews.css','app.js','menu.js','reels.js','reviews.js','menu-data.json','reviews-data.json'];
for(const name of files)fs.copyFileSync(path.join(__dirname,'website',name),path.join(output,name));
function copyAssets(source,target){
  fs.mkdirSync(target,{recursive:true});
  for(const entry of fs.readdirSync(source,{withFileTypes:true})){
    if(entry.isDirectory()){if(entry.name==='raw')continue;copyAssets(path.join(source,entry.name),path.join(target,entry.name));continue;}
    if(!/\.(webp|jpg|svg|woff2|css|mp4)$/.test(entry.name)&&entry.name!=='hero.png')continue;
    if(/-0\.mp4$/.test(entry.name))continue;
    fs.copyFileSync(path.join(source,entry.name),path.join(target,entry.name));
  }
}
copyAssets(path.join(__dirname,'website','assets'),path.join(output,'assets'));
console.log('Static website built in dist/');
