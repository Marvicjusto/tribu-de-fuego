// Arma index.html metiendo src/game.css y src/game.js dentro del HTML. uso: node tools/build.js
const fs=require('fs'),p=require('path'),R=p.join(__dirname,'..'),rd=f=>fs.readFileSync(p.join(R,f),'utf8').replace(/\r\n/g,'\n');
let s=rd('index.html');const css=rd('src/game.css'),js=rd('src/game.js');
let a=s.indexOf('<style>')+7,b=s.indexOf('</style>');s=s.slice(0,a)+'\n'+css+'\n'+s.slice(b);
a=s.indexOf('>',s.indexOf('<script id="artsz"'))+1;b=s.indexOf('</script>',a);s=s.slice(0,a)+rd('art/medidas.json')+s.slice(b);
a=s.lastIndexOf('<script>')+8;b=s.lastIndexOf('</script>');s=s.slice(0,a)+'\n'+js+'\n'+s.slice(b);
fs.writeFileSync(p.join(R,'index.html'),s);console.log('index.html listo');
