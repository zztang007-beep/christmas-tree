const fs=require('fs'),cp=require('child_process');cp.execSync('npx tailwindcss -i in.css -o out.css --minify',{stdio:'pipe'});
const r=f=>fs.readFileSync(f,'utf8'),e='node_modules/three/examples/js/',f=(n,p)=>`@font-face{font-family:"${n}";font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource/'+p+'-latin-400-normal.woff2').toString('base64')}) format("woff2")}`;
const libs=[r('node_modules/three/build/three.min.js'),...['controls/OrbitControls','shaders/CopyShader','shaders/LuminosityHighPassShader','postprocessing/EffectComposer','postprocessing/RenderPass','postprocessing/ShaderPass','postprocessing/UnrealBloomPass'].map(x=>r(e+x+'.js'))].join('\n;\n');
let h=r('page.html');for(const [k,v] of [['FONTS',f('Great Vibes','great-vibes/files/great-vibes')+f('Cinzel','cinzel/files/cinzel')],['CSS',r('out.css')],['LIBS',libs],['APP',r('app.js').replace('/*__PLAY__*/',()=>r('play.js'))]])h=h.replace(`/*__${k}__*/`,()=>v);

const once=(s,x,y)=>{if(s.split(x).length!==2)throw Error('once '+x);return s.replace(x,()=>y)},O='/home/user/christmas/圣诞小镇';fs.mkdirSync(O+'/site/hands',{recursive:true});
fs.writeFileSync(O+'/圣诞小镇.html',h);fs.writeFileSync(O+'/site/index.html',once(h,'</title>\n','</title>\n<meta name="description" content="有人在雪夜里，为你点亮了一座圣诞小镇" />\n<meta name="gift-site" content="1" />\n'));
const H='/home/user/christmas/国内托管版/hands/';for(const f of fs.readdirSync(H))fs.copyFileSync(H+f,O+'/site/hands/'+f);console.log('built',h.length);
