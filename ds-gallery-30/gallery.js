
import * as T from './three.js';
const {json,assets}=await loadData()
const [D,casts,kitData]=json
document.getElementById('printMap').href=assets['Main455.pdf']
const diagrams=['Plan.png','Roof.png','Cards.webp'].map(k=>assets[k]), $=x=>document.getElementById(x), mains=$('modes'), layers=$('layers'), hint=$('hint'),sheet=$('map'), tools=$('tools'), places=$('places'),pad=$('pad');
let r;try{r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:false})}catch(e){$('alert').innerHTML='当前浏览器未启用 WebGL　<a href="'+assets["overview.webp"]+'">打开静态预览</a>';throw e}
$('alert').hidden=true;const cv=r.domElement;document.body.append(cv);
r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.02;r.setPixelRatio(density());r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
function density(){return Math.min(window.devicePixelRatio||1,1.75,Math.sqrt(1750000/(innerWidth*innerHeight)))}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-22,22,16,-16,.1,200),eye=new T.PerspectiveCamera(72,1,.045,95),V=T.Vector3;
cam.up.set(0,0,1);eye.up.copy(cam.up);scene.background=new T.Color(0xe8eae7)
const ambient=new T.HemisphereLight(0xfffdf7,0xdbe4ea,1.68);ambient.position.set(0,0,10);scene.add(ambient);
const sun=new T.DirectionalLight(0xfff3df,2.05);sun.position.set(-15,-26,58);sun.target.position.set(5,0,0);scene.add(sun.target,sun)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-48,right:48,bottom:-48,top:48,near:1,far:146});sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.024;sun.shadow.bias=-.0002;
const ground=new T.Mesh(new T.PlaneGeometry(250,250),new T.ShadowMaterial({opacity:.15}));ground.position.z=-.345;ground.receiveShadow=true;scene.add(ground)
let groups={},mats={},extras=[];
const loader=new T.TextureLoader(),oakMap=loader.load(assets['Oak.webp'],()=>dirty=true);
oakMap.wrapS=oakMap.wrapT=T.RepeatWrapping;oakMap.colorSpace=T.SRGBColorSpace;oakMap.anisotropy=8;
const studio=new T.Scene();studio.background=new T.Color(0xa9a195)
for(const [x,y,z,s,h,b] of [[-3,-4,4,5,3,5],[4,2,2,1.5,6,7],[0,1,6,7,3,2.5],[-4,1,0,1,6,2],[3,-3,1,2,5,.1],[0,0,-3,9,9,.13]]){
 let l=new T.Mesh(new T.PlaneGeometry(s,h),new T.MeshBasicMaterial({color:new T.Color(b,b*.964,b*.87),side:T.DoubleSide}));l.position.set(x,y,z);l.lookAt(0,0,0);studio.add(l)
}
const pmrem=new T.PMREMGenerator(r),hdr=pmrem.fromScene(studio,.04).texture;pmrem.dispose()
const bronzeGroup=new T.Group(),bronzes=[],bronzeMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.77,roughness:.355,envMap:hdr,envMapIntensity:1.14});
groups.Mass=bronzeGroup;scene.add(bronzeGroup)
for(let [id,n,p,f,c] of casts){
 let a=D.ped[bronzes.length],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));g.setIndex(f);g.computeVertexNormals()
 let obj=new T.Mesh(g,bronzeMat);obj.position.set(a.x,a.y,a.h);obj.castShadow=true;obj.receiveShadow=true;obj.userData={id,n};bronzeGroup.add(obj);bronzes.push(obj)
}
const reflection=new T.WebGLRenderTarget(512,320,{generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter,type:T.UnsignedByteType}),mirror=eye.clone()
const mirrorUniforms={mirrorTex:{value:reflection.texture},uResolution:{value:new T.Vector2()},uWalk:{value:0}}
function finishMat(mat,c){
 if(c=='Oak'){
  mat.color.set(0xedeff6);mat.map=oakMap;mat.bumpMap=oakMap;mat.bumpScale=.003;mat.roughness=.46
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,mirrorUniforms)
   shader.fragmentShader='uniform sampler2D mirrorTex;uniform vec2 uResolution;uniform float uWalk;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(uWalk>.5 && normal.z>-.99){
      vec2 q=gl_FragCoord.xy/uResolution; q.y=1.-q.y;
      float L=length(vViewPosition);
      float blur=clamp(2.25+log2(1.+L*.25),2.25,4.4);
      q.y+=.004*(texture2D(map,vMapUv).r-.5);
      vec3 reflected=textureLod(mirrorTex,q,blur).rgb;
      float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      outgoingLight=mix(outgoingLight,min(reflected,vec3(1.3)),.073+.235*f);
    }
    #include <opaque_fragment>`)
  }
 }else if(c=='Light'){mat.color.set(0xfffdf8);mat.emissiveIntensity=2.2}
 else if(c=='Sky'){mat.color.set(0x318fc8);mat.emissive.set(0x42b7f7);mat.emissiveIntensity=1.14;mat.roughness=.73
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 daylightPt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ndaylightPt=position;')
   s.fragmentShader='varying vec3 daylightPt;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p=daylightPt.xy;
    float z=sin(7.*p.x+4.*p.y+sin(10.*p.y))+sin(11.*p.y+sin(7.*p.x))+.6*sin(18.*p.x+8.*p.y)+.3*cos(p.x*32.-p.y*27.);
    outgoingLight=mix(outgoingLight,vec3(.78,.92,1.18),.36*smoothstep(.55,2.61,z));
    #include <opaque_fragment>`)
  }
 }
 else if(c=='Well'){
  mat.roughness=.96;mat.onBeforeCompile=s=>{
   s.vertexShader='varying float wellZ;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwellZ=position.z;')
   s.fragmentShader='varying float wellZ;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float h=clamp((wellZ-5.395)/2.305,0.,1.);
    vec3 well=mix(vec3(.565,.557,.512),vec3(.305,.438,.532),smoothstep(.03,.79,h));
    well+=vec3(-.135,.142,.377)*smoothstep(.64,1.,h);
    outgoingLight=.20*outgoingLight+.795*well;
    #include <opaque_fragment>`)
  }
 }
 else if(c=='Trim'||c=='EdgeGold'||c=='Frame'){mat.envMap=hdr;mat.roughness=.42;mat.metalness=c=='Frame'?.23:.67}
 else if(c=='White'||c=='Green'||c=='Red'||c=='Mat'){
  mat.roughness=.94;mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 wPos;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n wPos=(modelMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader='varying vec3 wPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float h=wPos.z;
   if(h<5.41){
    float arc=cos((wPos.x+wPos.y)*1.97)*.5+.5;
    float pool=smoothstep(.06,2.75,h)*(1.-smoothstep(2.85,5.04,h));
    outgoingLight*=.88+.34*pool*(.24+.76*arc);
    outgoingLight*=1.-.26*exp(-h*6.);
    if(wPos.x>11.6&&wPos.x<23.1&&wPos.y>1.1&&wPos.y<11.)outgoingLight+=vec3(.058,.009,.006)*(.28+pool);
    if(wPos.y<0.&&wPos.x<23.)outgoingLight+=vec3(.015,.026,.04)*smoothstep(1.,5.3,h);
    if(wPos.x>24.5&&wPos.y< -8.)outgoingLight+=vec3(.36,.272,.183)*smoothstep(4.56,5.4,h);
   }
   #include <opaque_fragment>`.replace('smoothstep(4.,3.43,h)','(1.-smoothstep(3.43,4.,h))'))
  }
 }
}
function renderWalk(){
 let close=indoor.slice().sort((a,b)=>a.position.distanceToSquared(walk)-b.position.distanceToSquared(walk)).slice(0,6);
 for(let l of indoor)l.visible=close.includes(l)
 mirrorUniforms.uWalk.value=1;r.getDrawingBufferSize(mirrorUniforms.uResolution.value)
 mirror.copy(eye);mirror.up.set(0,0,1);mirror.position.z=-walk.z
 mirror.lookAt(walk.x+Math.sin(yaw)*Math.cos(pitch),walk.y+Math.cos(yaw)*Math.cos(pitch),-walk.z-Math.sin(pitch))
 groups.Floor.visible=false;r.setRenderTarget(reflection);r.render(scene,mirror);r.setRenderTarget(null);groups.Floor.visible=true;r.render(scene,eye)
}


for(let [g,n,c,p,f] of D.parts){
 if(!groups[g]){groups[g]=new T.Group();scene.add(groups[g])}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(f);geo=geo.toNonIndexed();geo.computeVertexNormals()
 let col=new T.Color('#'+D.colors[c]);mats[c]??=new T.MeshStandardMaterial({color:col,roughness:.9,emissive:c=='Light'?0xfffaf2:c=='Sky'?0x567d9d:0});
 if(c=='Oak'){let a=geo.getAttribute('position'),uv=[];for(let i=0;i<a.count;i++)uv.push(a.getX(i)/4.32,a.getY(i)/4.32);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}
 if(!mats[c].userData.ready){finishMat(mats[c],c);mats[c].userData.ready=true}
 let o=new T.Mesh(geo,mats[c]);o.castShadow=true;o.receiveShadow=true;groups[g].add(o)
 if(['Walls','Headers','Canopy','Floor','Stands'].includes(g)&&!n.startsWith('NW_')&&n!='A06'){
 let e=new T.LineSegments(new T.EdgesGeometry(geo,22),new T.LineBasicMaterial({color:0x3a493f,transparent:true,opacity:.24}));groups[g].add(e);extras.push(e)}
}
groups.Oil=new T.Group();groups.Labels=new T.Group();scene.add(groups.Oil,groups.Labels)
const pic=['Atlas1.webp','Atlas2.webp','Atlas3.webp'].map(url=>{let tx=new T.TextureLoader().load(assets[url],()=>dirty=true);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return new T.MeshBasicMaterial({map:tx,side:T.DoubleSide,toneMapped:false})})
function tag(text,x,y,z,blue){
 let c=document.createElement('canvas');c.width=192;c.height=96;let ctx=c.getContext('2d');ctx.fillStyle=blue?'#106884':'#795132';ctx.beginPath();ctx.roundRect(6,6,180,84,25);ctx.fill();ctx.font='bold 55px Arial';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(text,96,68)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let o=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));o.position.set(x,y,z);o.scale.set(blue?1.8:1.45,blue?.9:.725,1);o.renderOrder=8;groups.Labels.add(o)
}
D.art.forEach((a,i)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.pts.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(a.uv.flat(),2));g.setIndex([0,2,1,0,3,2]);let o=new T.Mesh(g,pic[Math.floor(i/16)]);groups.Oil.add(o);tag(a.id,a.x+a.nx*.49,a.y+a.ny*.49,2.44,false)})
for(let a of D.ped)tag(a.id,a.x,a.y,a.h+.43,true)
const lampMaterials={}
const glowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float a=exp(-6.*q.y*q.y-7.*pow(abs(q.x),5.));gl_FragColor=vec4(1.,.82,.49,a*.25);}'})
for(let [group,type,vs,n] of D.tracks){
 if(!lampMaterials[type]){
 let [ink,glow]={"Spot": ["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"], "Beam": ["iVBORw0KGgoAAAANSUhEUgAABUYAAACQCAYAAADEHrH0AAAEi0lEQVR4nO3dMWpUURiG4UTOMgKxFALjJmytlGAfbEwhKUIgCwiIhVhoI/YhxCorcSCpDWQfY62MYdBz/HPv9zzdNDNfe17O3Lu1BQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsLHt6gEAc3Z0eLCq3gAAwHR9+PTVuR1gkEfVAwAAAAAA/jdhFAAAAACII4wCAAAAAHGEUQAAAAAgjjAKAAAAAMQRRgEAAACAOMIoAAAAABCnVQ8AYHPv351WTwAA4B7HJ2fVEwDYkBujAAAAAEAcYRQAAAAAiCOMAgAAAABx2pfPH1fVIwDm6uZ6WT0BAIAJc2YHGMeNUQAAAAAgjjAKAAAAAMRp5xcX1RsAZmux96R6AgAAE+bMDjCOG6MAAAAAQBxhFAAAAACII4wCAAAAAHGEUQAAAAAgTvtxe1e9AWC2vHwJAIB/4cwOMI4bowAAAABAHGEUAAAAAIgjjAIAAAAAcYRRAAAAACBOe7pYVG8AAAAA1nBmBxin9fyy5y9f/PL56vJbz68HAAAAAEKMbo3d/kr/+1AAAAAAgL+xrjX27o9DnzEqlgIAAAAAD5GXLwEAAAAAcYaGUc8YBQAAAAAeom5hVAQFAAAAAHpY1xp798eub6UXRwEAAACAHka3xvZ9uRz6AwDJdneeVU8AAGDCnNkBxvHyJQAAAAAgjjAKAAAAAMQRRgEAAACAOMIoAAAAABCnPd7dqd4AAAAArOHMDjCOG6MAAAAAQBxhFAAAAACII4wCAAAAAHGEUQAAAAAgTnu1v1+9AWC2bq6X1RMAAJgwZ3aAcdwYBQAAAADiCKMAAAAAQJz2+s3b7eoRAHN1dHiwqt4AAMB0ObMDjOPGKAAAAAAQRxgFAAAAAOIIowAAAABAnFY9AIDNHZ+cVU8AAACAWXBjFAAAAACII4wCAAAAAHGEUQAAAAAgjjAKAAAAAMQRRgEAAACAOMIoAAAAABBHGAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+LOfXsJBz7yFQDkAAAAASUVORK5CYII=", "iVBORw0KGgoAAAANSUhEUgAABUYAAACQCAIAAABLfCajAAACwUlEQVR4nO3XQQ2AQBDAQI4gAv/qEEECHvhsSmYU9NttAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4iTUdAOQ99zWdAABJ6zinE4C2fToAAAAA+MLSAwAAQJKlBwAAgCRLDwAAAEmWHgAAAJIsPQAAACRZegAAAEiy9AAAAJBk6QEAACDJ0gMAAECSpQcAAIAkSw8AAABJlh4AAACSLD0AAAAkWXoAAABIsvQAAACQZOkBAAAgydIDAABAkqUHAACAJEsPAAAASZYeAAAAkiw9AAAAJFl6AAAASLL0AAAAkGTpAQAAIMnSAwAAQJKlBwAAgCRLDwAAAEmWHgAAAJIsPQAAACRZegAAAEiy9AAAAJBk6QEAACDJ0gMAAECSpQcAAIAkSw8AAABJlh4AAACSLD0AAAAkWXoAAABIsvQAAACQZOkBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBJL/f2A1RW48lzAAAAAElFTkSuQmCC"], "Cove": ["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"]}[type].map(src=>{let tx=loader.load('data:image/png;base64,'+src,()=>dirty=true);tx.wrapS=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return tx})
 lampMaterials[type]=new T.MeshStandardMaterial({map:ink,alphaTest:.35,emissive:0xfff2df,emissiveMap:glow,emissiveIntensity:2.2,roughness:.55,side:T.DoubleSide})
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,n,0,n,1,0,1],2));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals()
 groups[group].add(new T.Mesh(g,lampMaterials[type]))
 if(type=='Beam'){
  let m=new T.Mesh(new T.PlaneGeometry(2.2,.74),glowMat)
  m.rotation.z=Math.PI/2;m.position.set((vs[0]+vs[6])/2,(vs[1]+vs[7])/2,vs[2]-.031);groups[group].add(m)
 }
}
function castShadowPlane(parent,w,d,x,y,z,angle,opacity,vertical=false){
 let g=new T.PlaneGeometry(w,d)
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alpha:{value:opacity}},vertexShader:'varying vec2 q; void main(){q=abs(uv*2.-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q; uniform float alpha; void main(){float f=1.-smoothstep(.53,1.,max(q.x,q.y));gl_FragColor=vec4(.075,.046,.025,alpha*f);}'})
 let m=new T.Mesh(g,mat);m.position.set(x,y,z);m.rotation.order='ZXY';m.rotation.z=angle;if(vertical)m.rotation.x=Math.PI/2;parent.add(m)
}
for(let p of D.ped){
 castShadowPlane(groups.Stands,p.w*1.85,p.d*1.86,p.x,p.y,.003,0,.28)
 castShadowPlane(groups.Stands,p.w*1.28,p.d*1.28,p.x,p.y,.005,0,.40)
 castShadowPlane(groups.Mass,p.sw*1.26,p.sd*1.25,p.x,p.y,p.h+.001,0,.32)
}
for(let a of D.art){castShadowPlane(groups.Frames,2.49,1.61,a.x+a.nx*.005,a.y+a.ny*.005,1.506,T.MathUtils.degToRad(a.yaw),.48,true)}


const indoor=[];for(let [x,y,z,I] of [[11,-11,5.5,75],[5,-6,4,32],[17,-6,4,32],[4,-17,4,32],[16,-17,4,32],[14,12,3,12],[19,13,4.4,24],[17.5,6,4.8,34],[27,13,4.2,19],[31,5,4.3,24],[27.6,-3.8,4.8,30],[28,-11,4.8,28],[26.3,-19.4,4.8,21],[-8,-3,4.4,33],[-7,4,4.2,30],[4,7,4.2,30],[2,18,4.2,30]]){
 let light=new T.PointLight((x<23&&y<0?0xd8e9ff:0xffe8ce),I*.42,12,1.7);light.position.set(x,y,z-.68);scene.add(light);indoor.push(light)}
const kit=new T.Group(), split=$('split'), ray=new T.Raycaster();scene.add(kit)
for(let [id,n,c,p,f,dims] of kitData){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(f);geo=geo.toNonIndexed();geo.computeVertexNormals();geo.computeBoundingBox()
 const color=id[0]=='H'?0x955d34:id[0]=='K'?0xc66337:id[0]=='S'?0x5093ad:id[0]=='R'?0x8bbdbb:(+id.slice(1)%2?0xdadcd4:0xfdfbf3);
 let o=new T.Mesh(geo,new T.MeshStandardMaterial({color}));o.castShadow=o.receiveShadow=true
 let e=new T.LineSegments(new T.EdgesGeometry(geo,20),new T.LineBasicMaterial({color:0x334e49,transparent:true,opacity:.48}));o.add(e)
 o.userData={id,n,dims,color,center:geo.boundingBox.getCenter(new V())};kit.add(o)
}
function explode(j){
 Array.from(split.children).forEach((b,i)=>b.classList.toggle('on',j==i));
 for(let o of kit.children){
 if(o.userData.id.startsWith("V")){o.visible=[0,1,3,6].includes(j);continue}
 o.material.color.set(o.userData.color)
 let {id,center:p}=o.userData,top='RK'.includes(id[0]);o.visible=(j!=3||!top)
 if(j==4)o.visible=['C04','C05','C06','B08','R01','R02'].includes(id)||id.startsWith('K02');
 if(j==5)o.visible=id.startsWith('A')||id=='P01'||['B09','R03','R04','R05','R06'].includes(id)||id.startsWith('K01')||id.startsWith('K03');
 if(j==6)o.visible=!top||id=='R01'||id=='R02'||id.startsWith('K02')
 if(j==7)o.visible='ABCP'.includes(id[0])||id=='R01'||id=='R02'||id.startsWith('K02')
 if(j==8)o.visible='DE'.includes(id[0])
 let lift=id.startsWith('K03')?3.6:id[0]=='K'?9:6;
 o.position.set(j==2&&!top?(p.x-15)*.09:0,j==2&&!top?(p.y+4)*.085:0,j==2?(top?lift+2:0):j==1&&top?lift:(j==4||j==5)&&top?(id.startsWith('K03')?1.4:id[0]=='K'?5.1:2.7):0)
 }
 hint.innerHTML='橙色为插键及定位脚　·　蓝色为底座<br>点选零件查询编号及打印包络'
 center.set(16,-4,j==3?1.2:4);zoom=j==2?1.03:1.15;az=-2.66;el=1.03;
 if(j==7){center.set(15.5,-5.2,2.6);az=-2.84;el=1.04;zoom=1.29;hint.innerHTML='主要打印　·　40 件<br>墙柱门 36 件 · 弧顶 2 件 · K02 插键 2 枚'}
 if(j==8){center.set(-6,.7,2);az=-2.84;el=1.09;zoom=1.24;hint.innerHTML='次要打印　·　21 件<br>展厅 1、展厅 6 与中庭　/　D、E 组'}
 if(j==6){center.set(16,-4,2);hint.innerHTML='实体装到第 126 步，主厅敞开。<br>点“落顶”预演完整天井。'}
 if(j==4){center.set(19.4,12,4.4);az=-.32;el=.83;zoom=3.36;hint.innerHTML='R01 ＋ R02　/　两枚 K02 自上插入<br>C04 圆孔定位　·　C05 长孔调节　·　B08 平托　·　C06 圆柱'}
 if(j==5){center.set(11.45,-11.75,4);az=-.26;el=.91;zoom=1.87;hint.innerHTML='R03 至 R06　/　上面插入 8 枚 K01<br>下面安装 4 枚 K03，落入主厅墙内侧'}
 dirty=true
}
Array.from(split.children).forEach((b,i)=>b.onclick=()=>explode(i))
let start;cv.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY])
cv.addEventListener('pointerup',e=>{
 if(gesture||mode!=4||!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight),cam)
 let hit=ray.intersectObjects(kit.children.filter(o=>o.visible),false)[0]?.object;
 for(let o of kit.children)o.material.color.set(o==hit?0xdc985c:o.userData.color)
 if(hit){let d=hit.userData;hint.innerHTML=d.id+'　'+d.n+'<br>打印尺寸　'+d.dims+' mm'}else hint.innerHTML='点选零件查看编号及打印尺寸';dirty=true
})
let mode=0,yaw=0,pitch=0,az=0,el=0,zoom=1,center=new V(),walk=new V(),drag=null,dirty=true,keys={},roof=[false,false,false,true,true,true,true,false,false];
const ids=['Grid','Roof','Canopy','Frames','Stands','Mass','Way','Labels'],spots=[['入口',11.18,14.46,2.13,-.045],['西北门',5.65,-4.32,5.065,.131],['白色暗门',4.15,-17.6,3.535,.118],['序厅',13.95,8.63,2.30,-.035],['转角',22.04,11.9,1.36,-.03],['分流区',29.85,-.88,3.45,-.04],['主厅',21.38,-3.06,3.99,.042],['中轴',11.46,-8.15,3.14,-.105],['弧墙',25.98,-16.18,1.35,-.036],['天顶',8.05,-9.12,1.73,1.31],['门头',15.26,-6.7,1.106,.112],['灯轨',27.23,-12.22,3.15,.81],['天井',8.465,-9.49,0,1.53],['同筑',10.18,-15.89,.35,-.09],['红墙',19.44,9.21,3.48,-.085]]
function show(){ids.forEach((g,i)=>groups[g].visible=roof[i]);groups.Oil.visible=roof[3];Array.from(layers.children).forEach((b,i)=>b.classList.toggle('on',roof[i]));dirty=true}
function spot(i){let [n,x,y,a,b]=spots[i];walk.set(x,y,1.6);yaw=a;pitch=b;
 Array.from(places.children).forEach((o,j)=>o.classList.toggle('on',i==j));if(n=='天顶')roof[0]=true;show()}
for(let i=0;i<spots.length;i++){let b=document.createElement('button');b.textContent=spots[i][0];b.onclick=()=>spot(i);places.append(b)}
function reset(){az=-2.66;el=1.03;zoom=roof[8]?.78:1.225;center.set(7,-.22,2);dirty=true}
function setMode(i){mode=i;keys={};let w=i==2,s=i==1||i==3||i==5;document.body.classList.toggle('inside',w)
 Array.from(mains.children).forEach((n,j)=>n.classList.toggle('on',i==j))
 split.hidden=i!=4;kit.visible=i==4
 tools.hidden=i!=0&&i!=4;layers.hidden=s||i==4;places.hidden=pad.hidden=!w;hint.hidden=s;cv.hidden=s;sheet.style.display=s?'block':'none'
 if(s){sheet.firstChild.alt=['展位图','顶件图','画芯'][Math.floor(i/2)];sheet.firstChild.src=diagrams[i==5?2:i==3?1:0];sheet.firstChild.className='';sheet.scrollTo(0,0);sheet.firstChild.title=i==5?'点击放大':'点击放大';return}
 groups.Atrium.visible=i!=4;ground.visible=!w;extras.forEach(e=>e.visible=!w);indoor.forEach(l=>l.visible=w)
 sun.intensity=w?.37:1.77;ambient.intensity=w?1.68:1.58;ambient.color.set(w?0xfff8ed:0xfffdf7);ambient.groundColor.set(w?0xe3d6c7:0xdbe4ea)
 hint.innerHTML=w?'眼高 1.60 m　·　拖动转头<br>W A S D 移动　·　Esc 返回':'拖动旋转　·　滚轮缩放　·　右键平移<br>主展区 455 × 600 mm　·　实物 1∶75'
 roof=[w,w,w,true,true,true,!w,false,false];if(w)spot(0);else reset();show()
 for(let g of ['Floor','Walls','Fixtures','Headers'])groups[g].visible=i!=4
 if(i==4){for(let g of Object.values(groups))g.visible=false;hint.innerHTML='点选零件查看编号及打印尺寸<br>含 K01、K02 和 K03';explode(1)}
}
sheet.firstChild.onclick=e=>{let img=sheet.firstChild,x=e.offsetX/img.clientWidth,y=e.offsetY/img.clientHeight;
 if(img.classList.toggle('big'))sheet.scrollTo(x*img.clientWidth-sheet.clientWidth/2,y*img.clientHeight-sheet.clientHeight/2);else sheet.scrollTo(0,0)}
Array.from(mains.children).forEach((b,i)=>b.onclick=()=>setMode(i))
Array.from(layers.children).forEach((b,i)=>b.onclick=()=>{
 if(i==8&&mode==2){selectMode(0);roof[8]=true;reset();show();return}
 roof[i]=!roof[i];if(i==5&&roof[5])roof[4]=true;if(i==4&&!roof[4])roof[5]=false;if(i==8)reset();show()
})
function scale(a){zoom=Math.min(mode==7?190:mode==6?22:8,Math.max(.5,zoom*a));dirty=true}
Array.from(tools.children).forEach((b,i)=>b.onclick=()=>i==1?(reset(),mode==4&&explode(0)):scale(i?1.2:1/1.2))
function size(){r.setPixelRatio(density());r.setSize(innerWidth,innerHeight);eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix();dirty=true}
window.onresize=size;cv.oncontextmenu=e=>e.preventDefault();cv.onwheel=e=>{if(mode==0||mode==4||mode>=6)scale(Math.exp(-e.deltaY*.001))}
let touch=new Map(),last=0,gesture=false;
function pan(x,y){
 let k=(cam.right-cam.left)/innerWidth
 center.addScaledVector(new V(Math.cos(az),Math.sin(az),0),-x*k).addScaledVector(new V(-Math.sin(az),Math.cos(az),0),y*k/Math.max(.3,Math.sin(el)));dirty=true
}
cv.onpointerdown=e=>{
 gesture=touch.size>0||panelOpen();closePanel()
 cv.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY])
}
cv.onpointermove=e=>{
 if(!touch.has(e.pointerId))return
 const a=touch.get(e.pointerId),b=[e.clientX,e.clientY],x=b[0]-a[0],y=b[1]-a[1]
 touch.set(e.pointerId,b)
 if(touch.size>=2){
  if(mode==2)return
  let p=[...touch.values()].find(v=>v!==b),l=Math.hypot(a[0]-p[0],a[1]-p[1]),q=Math.hypot(b[0]-p[0],b[1]-p[1])
  if(l>10&&q>10){pan(x/2,y/2);scale(q/l)}return
 }
 if(mode==2){yaw-=x*.004;pitch=T.MathUtils.clamp(pitch+y*.004,-1.45,1.54)}
 else if(e.buttons==2||e.shiftKey)pan(x,y)
 else{az-=x*.006;el=T.MathUtils.clamp(el+y*.005,.085,1.569)}
 dirty=true
}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>touch.delete(e.pointerId)


window.onkeydown=e=>{keys[e.key.toLowerCase()]=1;if(e.key=='Escape')selectMode(0)}
window.onkeyup=e=>keys[e.key.toLowerCase()]=0;window.onblur=()=>{keys={};drag=null;touch.clear()}
for(let b of pad.querySelectorAll('button')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys[b.dataset.k]=0}
function free(x,y){let inside=false;for(let i=0,j=D.outline.length-1;i<D.outline.length;j=i++){
 let [a,b]=D.outline[i],[c,d]=D.outline[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}
 if(!inside)return false
 for(let poly of D.loops){
 let blocked=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  let [a,b]=poly[i],[c,d]=poly[j],u=c-a,v=d-b;
  if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)blocked=!blocked;
  if(x<Math.min(a,c)-.21||x>Math.max(a,c)+.21||y<Math.min(b,d)-.21||y>Math.max(b,d)+.21)continue
  let t=T.MathUtils.clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1)
  if(Math.hypot(x-a-t*u,y-b-t*v)<.21)return false
 }
 if(blocked)return false
 }
 if(roof[4]&&D.ped.some(a=>Math.abs(x-a.x)<a.w/2+.23&&Math.abs(y-a.y)<a.d/2+.23))return false
 for(let [a,b,c,d,r] of D.block){if(!roof[3]&&r==.235)continue;let u=c-a,v=d-b,t=T.MathUtils.clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1)
 if(Math.hypot(x-a-t*u,y-b-t*v)<r+.21)return false}return true}
let prev=0;function loop(now){
 requestAnimationFrame(loop);let dt=Math.min(.06,(now-prev)/1000);prev=now;
 if(mode==2){
 let a=(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),b=(keys.d||0)-(keys.a||0),c=(keys.arrowright||0)-(keys.arrowleft||0)
 if(a||b||c){yaw+=c*dt*1.75;let k=dt*2.5/Math.max(Math.hypot(a,b),1),x=walk.x+(a*Math.sin(yaw)+b*Math.cos(yaw))*k,y=walk.y+(a*Math.cos(yaw)-b*Math.sin(yaw))*k
 if(free(x,walk.y))walk.x=x;if(free(walk.x,y))walk.y=y;dirty=true}
 }
 moveStep(now);if(!dirty||cv.hidden)return;dirty=false;
 if(mode==2){eye.position.copy(walk);eye.lookAt(walk.x+Math.sin(yaw)*Math.cos(pitch),walk.y+Math.cos(yaw)*Math.cos(pitch),walk.z+Math.sin(pitch));renderWalk()}
 else{let ratio=innerWidth/innerHeight,w=Math.max(73,68*ratio)/zoom;
 let top= document.querySelector('header').getBoundingClientRect().bottom+4;
let bottom=(mode===6?tray:mode===7?artPanel:mains).getBoundingClientRect().top-8;
let side=(mode===6||mode===7)&&innerHeight<=540
if(side)bottom=mains.getBoundingClientRect().top-6
if(mode===0)bottom-=22
if(mode===4)bottom-=54
let region=side?(mode===6?tray:artPanel).getBoundingClientRect().left:innerWidth
let avail=Math.max(104,bottom-top),width=innerWidth
if(mode===0||mode===4){
 let big=mode===0?roof[8]:[0,1,2,3,6].includes(activeSplit())
 let norm=mode===0?(big?.78:1.225):[1.15,1.15,1.03,1.15,3.36,1.87,1.15,1.29,1.24][activeSplit()]
 let bounds=mode===0?(big?[72,71]:[66,64]):[[70,65],[70,69],[79,78],[70,64],[29,28],[37,38],[70,64],[51,51],[51,55]][activeSplit()]
 w=Math.max(bounds[0],bounds[1]*width/avail)*norm/zoom
}else if(mode===6||mode===7){
 w*=Math.max(width/region*1.12,width/avail)/Math.max(1.14,ratio)
 if(mode===6&&(!follow||!sequence))w=Math.max(74*width/region,70*width/avail)*.76/zoom
}
let off=((top+bottom)/2-innerHeight/2)*w/width
let dx=(width-region)*w/width/2;cam.left=-w/2+dx;cam.right=w/2+dx;cam.bottom=-w/ratio/2+off;cam.top=w/ratio/2+off;cam.updateProjectionMatrix()

 cam.position.set(Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)).multiplyScalar(98).add(center);cam.lookAt(center);r.render(scene,cam)}
}
const order=["A02", "A09", "A08-1", "A08-2", "A10-1", "A10-2", "B01-1", "B01-2", "B03", "B05", "B02", "B06", "B07", "B09", "B08", "B10", "B11", "B12", "C01", "C02", "C05", "B04", "C06", "C07", "C04", "D04", "D02", "D01", "D03", "A03", "A01", "D05", "A04", "A05", "A06", "A07", "D06", "D07", "E02", "E06", "E07", "E08", "E09", "E10", "E03", "E01", "E04", "E05", "E11", "E12", "E13", "E14", "C03", "P01", "A08", "A10", "B01"],joints=[["1", "A01", "A02", "3.2", "\u76f4\u69ab", "A02", "A01", "1.6", "2.25", "0.25", "\u5148\u653e A02 \u518d\u4e0b\u63d2 A01"], ["2", "A01", "A03", "12.67", "\u71d5\u5c3e", "A03", "A01", "3.2", "3.95", "0.25", "\u5148\u653e A03 \u518d\u4e0b\u63d2 A01"], ["3", "A01", "C07", "10.93", "\u71d5\u5c3e", "C07", "A01", "3.2", "3.95", "0.25", "\u5148\u653e C07 \u518d\u4e0b\u63d2 A01"], ["4", "A01", "D03", "3.2", "\u76f4\u69ab", "D03", "A01", "1.6", "2.25", "0.25", "\u5148\u653e D03 \u518d\u4e0b\u63d2 A01"], ["5", "A02", "B09", "16.67", "\u71d5\u5c3e", "A02", "B09", "3.2", "3.95", "0.25", "\u5148\u653e A02 \u518d\u4e0b\u63d2 B09"], ["6", "A02", "C07", "13.47", "\u71d5\u5c3e", "A02", "C07", "3.2", "3.95", "0.25", "\u5148\u653e A02 \u518d\u4e0b\u63d2 C07"], ["7", "A03", "P01", "12.67", "\u5e73\u63a5", "", "", "0", "0", "0.16", "\u95e8\u6963\u7aef\u9762\u7559 0.16 mm\uff0c\u5148\u8bd5\u62fc\uff0c\u80cc\u9762\u9f50\u5899"], ["8", "A03", "D03", "9.33", "\u71d5\u5c3e", "D03", "A03", "3.2", "3.95", "0.25", "\u5148\u653e D03 \u518d\u4e0b\u63d2 A03"], ["9", "A04", "A05", "3.33", "\u76f4\u69ab", "A04", "A05", "1.6", "2.25", "0.25", "\u5148\u653e A04 \u518d\u4e0b\u63d2 A05"], ["10", "A04", "P01", "12.67", "\u5e73\u63a5", "", "", "0", "0", "0.16", "\u95e8\u6963\u7aef\u9762\u7559 0.16 mm\uff0c\u5148\u8bd5\u62fc\uff0c\u80cc\u9762\u9f50\u5899"], ["11", "A04", "D05", "4.01", "\u76f4\u69ab", "D05", "A04", "1.6", "2.25", "0.25", "\u5148\u653e D05 \u518d\u4e0b\u63d2 A04"], ["12", "A05", "A06", "3.33", "\u76f4\u69ab", "A05", "A06", "1.6", "2.25", "0.25", "\u5148\u653e A05 \u518d\u4e0b\u63d2 A06"], ["13", "A06", "A07", "3.33", "\u76f4\u69ab", "A06", "A07", "1.6", "2.25", "0.25", "\u5148\u653e A06 \u518d\u4e0b\u63d2 A07"], ["14", "A07", "A10", "3.33", "\u76f4\u69ab", "A10", "A07", "1.6", "2.25", "0.25", "\u5148\u653e A10 \u518d\u4e0b\u63d2 A07"], ["15", "A08", "A09", "20.0", "\u71d5\u5c3e", "A09", "A08", "3.2", "3.95", "0.25", "\u5148\u653e A09 \u518d\u4e0b\u63d2 A08"], ["16", "A08", "B07", "3.33", "\u76f4\u69ab", "A08", "B07", "1.6", "2.25", "0.25", "\u5148\u653e A08 \u518d\u4e0b\u63d2 B07"], ["17", "A08", "B09", "3.33", "\u76f4\u69ab", "A08", "B09", "1.6", "2.25", "0.25", "\u5148\u653e A08 \u518d\u4e0b\u63d2 B09"], ["18", "A09", "A10", "23.33", "\u71d5\u5c3e", "A09", "A10", "3.2", "3.95", "0.25", "\u5148\u653e A09 \u518d\u4e0b\u63d2 A10"], ["19", "A09", "B01", "20.0", "\u71d5\u5c3e", "A09", "B01", "3.2", "3.95", "0.25", "\u5148\u653e A09 \u518d\u4e0b\u63d2 B01"], ["20", "A10", "B12", "3.33", "\u76f4\u69ab", "A10", "B12", "1.6", "2.25", "0.25", "\u5148\u653e A10 \u518d\u4e0b\u63d2 B12"], ["21", "B01", "B02", "16.67", "\u71d5\u5c3e", "B01", "B02", "3.2", "3.95", "0.25", "\u5148\u653e B01 \u518d\u4e0b\u63d2 B02"], ["22", "B02", "B03", "3.33", "\u76f4\u69ab", "B03", "B02", "1.6", "2.25", "0.25", "\u5148\u653e B03 \u518d\u4e0b\u63d2 B02"], ["23", "B02", "B05", "16.67", "\u71d5\u5c3e", "B05", "B02", "3.2", "3.95", "0.25", "\u5148\u653e B05 \u518d\u4e0b\u63d2 B02"], ["24", "B02", "B10", "3.16", "\u76f4\u69ab", "B02", "B10", "1.6", "2.25", "0.25", "\u5148\u653e B02 \u518d\u4e0b\u63d2 B10"], ["25", "B03", "B04", "3.33", "\u76f4\u69ab", "B03", "B04", "1.6", "2.25", "0.25", "\u5148\u653e B03 \u518d\u4e0b\u63d2 B04"], ["26", "B04", "C03", "3.33", "\u5e73\u63a5", "", "", "0", "0", "0", "\u77ed\u63a5\u5934\u8d34\u5408\uff0c\u65b9\u4fbf\u6700\u540e\u95ed\u5408"], ["27", "B04", "C05", "17.33", "\u71d5\u5c3e", "C05", "B04", "3.2", "3.95", "0.25", "\u5148\u653e C05 \u518d\u4e0b\u63d2 B04"], ["28", "B06", "B07", "3.27", "\u76f4\u69ab", "B06", "B07", "1.6", "2.25", "0.25", "\u5148\u653e B06 \u518d\u4e0b\u63d2 B07"], ["29", "B06", "B08", "3.27", "\u76f4\u69ab", "B06", "B08", "1.6", "2.25", "0.25", "\u5148\u653e B06 \u518d\u4e0b\u63d2 B08"], ["30", "B08", "B09", "3.33", "\u76f4\u69ab", "B09", "B08", "1.6", "2.25", "0.25", "\u5148\u653e B09 \u518d\u4e0b\u63d2 B08"], ["31", "B10", "B11", "3.51", "\u76f4\u69ab", "B10", "B11", "1.6", "2.25", "0.25", "\u5148\u653e B10 \u518d\u4e0b\u63d2 B11"], ["32", "B11", "B12", "3.33", "\u76f4\u69ab", "B11", "B12", "1.6", "2.25", "0.25", "\u5148\u653e B11 \u518d\u4e0b\u63d2 B12"], ["33", "C01", "C02", "3.56", "\u76f4\u69ab", "C01", "C02", "1.6", "2.25", "0.25", "\u5148\u653e C01 \u518d\u4e0b\u63d2 C02"], ["34", "C01", "E07", "3.87", "\u76f4\u69ab", "C01", "E07", "1.6", "2.25", "0.25", "\u5148\u653e C01 \u518d\u4e0b\u63d2 E07"], ["35", "C02", "C03", "3.47", "\u5e73\u63a5", "", "", "0", "0", "0", "\u77ed\u63a5\u5934\u8d34\u5408\uff0c\u65b9\u4fbf\u6700\u540e\u95ed\u5408"], ["36", "C04", "C07", "10.93", "\u71d5\u5c3e", "C07", "C04", "3.2", "3.95", "0.25", "\u5148\u653e C07 \u518d\u4e0b\u63d2 C04"], ["37", "C04", "E13", "36.4", "\u71d5\u5c3e", "C04", "E13", "3.2", "3.95", "0.25", "\u5148\u653e C04 \u518d\u4e0b\u63d2 E13"], ["38", "D01", "D02", "20.78", "\u71d5\u5c3e", "D02", "D01", "3.2", "3.95", "0.25", "\u5148\u653e D02 \u518d\u4e0b\u63d2 D01"], ["39", "D02", "D04", "20.38", "\u71d5\u5c3e", "D04", "D02", "3.2", "3.95", "0.25", "\u5148\u653e D04 \u518d\u4e0b\u63d2 D02"], ["40", "D03", "D04", "19.02", "\u71d5\u5c3e", "D04", "D03", "3.2", "3.95", "0.25", "\u5148\u653e D04 \u518d\u4e0b\u63d2 D03"], ["41", "D05", "D06", "7.33", "\u71d5\u5c3e", "D05", "D06", "3.2", "3.95", "0.25", "\u5148\u653e D05 \u518d\u4e0b\u63d2 D06"], ["42", "E01", "E02", "4.27", "\u76f4\u69ab", "E02", "E01", "1.6", "2.25", "0.25", "\u5148\u653e E02 \u518d\u4e0b\u63d2 E01"], ["43", "E01", "E03", "4.27", "\u76f4\u69ab", "E03", "E01", "1.6", "2.25", "0.25", "\u5148\u653e E03 \u518d\u4e0b\u63d2 E01"], ["44", "E02", "E06", "4.27", "\u76f4\u69ab", "E02", "E06", "1.6", "2.25", "0.25", "\u5148\u653e E02 \u518d\u4e0b\u63d2 E06"], ["45", "E03", "E04", "4.27", "\u76f4\u69ab", "E03", "E04", "1.6", "2.25", "0.25", "\u5148\u653e E03 \u518d\u4e0b\u63d2 E04"], ["46", "E03", "E10", "18.6", "\u71d5\u5c3e", "E10", "E03", "3.2", "3.95", "0.25", "\u5148\u653e E10 \u518d\u4e0b\u63d2 E03"], ["47", "E04", "E05", "4.02", "\u76f4\u69ab", "E04", "E05", "1.6", "2.25", "0.25", "\u5148\u653e E04 \u518d\u4e0b\u63d2 E05"], ["48", "E06", "E07", "3.98", "\u76f4\u69ab", "E06", "E07", "1.6", "2.25", "0.25", "\u5148\u653e E06 \u518d\u4e0b\u63d2 E07"], ["49", "E11", "E12", "3.0", "\u5e73\u63a5", "", "", "0", "0", "0", "\u63a5\u8fb9\u4ec5 3 mm\uff0c\u4fdd\u62a4\u8584\u58c1"]],byID=new Map(kit.children.map(o=>[o.userData.id,o])),steps=[[]];
for(let k of order)steps.push([k])
for(let k of D.art)steps.push([k.id])
for(let k of D.ped)steps.push([k.id])
for(let [j,b] of bronzes.entries()){
 let id='V'+b.userData.id.slice(1),o=b.clone(),a=D.ped[j];o.material=b.material.clone()
 o.userData={id,n:b.userData.n,dims:[a.sw,a.sd,a.sh].map(x=>(x/.075).toFixed(2)).join(' × '),center:new V(a.x,a.y,a.h+a.sh*.5),color:0xffffff};kit.add(o);byID.set(id,o);steps.push([id])
}
steps.push(['R01','R02','K02-1','K02-2'],Array.from(byID.keys()).filter(k=>/^R0[3-6]|^K0[13]/.test(k)))
let sequence=1,watch=0,follow=true,artIndex=0,drop=null;
const tray=$('manual'),slide=$('range'),artPanel=$('artPanel')
function stop(){clearInterval(watch);watch=0;$('auto').textContent='播放'}
function locate(n){
 if(!follow||n==0){center.set(4.4,.3,2);az=-2.84;el=1.13;zoom=innerWidth<720?.87:.76;return}
 let k=steps[n][0],pos=byID.get(k).userData.center,ratio=innerWidth/innerHeight
 center.copy(pos);az=-2.7;el=.96;let span=23
 if(n>=58&&n<=105){let a=D.art[n-58];az=Math.atan2(a.nx,-a.ny)+.25;el=.42;span=10}
 if(n>=106&&n<=125){az=-.39;el=n<116?1.19:.75;span=10}
 if(follow&&n>=58&&n<=125)for(let o of kit.children){
 let b=byID.get(k).userData.center,d=o.userData.center.clone().sub(b)
 if(o.userData.id==k||o.userData.id[0]=='V')continue
 let dir=new V(Math.sin(az),-Math.cos(az),0)
 if(d.dot(dir)>.95&&d.dot(dir)<14&&'ABCDEPH'.includes(o.userData.id[0])){
   let test=new T.Ray(b,dir.setZ(Math.tan(el)).normalize())
   if(test.intersectsBox(o.geometry.boundingBox.clone().expandByScalar(.43)))o.visible=false
  }
 }
 if(n==54){center.set(.1,-1.5,2.7);az=1.35;el=.43;span=10}if(n==126){center.set(19.3,12,4);az=-.26;el=.86;span=24}
 if(n==127){center.set(11.5,-11.9,6);az=-.26;el=.99;span=39}
 center.z-=0
 zoom=Math.min(9,Math.max(73,68*ratio)/(span*Math.max(1.14,ratio)))
}
function go(n,animate=true,resetView=true){
 sequence=Math.max(0,Math.min(steps.length-1,n));n=sequence;slide.value=n;slide.max=steps.length-1
 let ids=steps[n],k=ids[0],q=byID.get(k),i=steps.slice(1,n+1).flat(),shown=new Set(i)
 for(let o of kit.children){
  let {id,color}=o.userData,active=ids.includes(id);o.visible=shown.has(id);if(id[0]!='V')o.position.set(0,0,0)
  o.material.color.set(active&&id[0]!='V'?(id[0]=='K'?0x994517:0xe4994f):color)
  o.material.emissive.set(active&&id[0]!='V'?0x964111:0x000000)
 }
 $('count').textContent=n+' / '+(steps.length-1);$('forward').textContent=n==126?'预演格顶':'下一步';$('back').disabled=!n;$('forward').disabled=n==steps.length-1
 let title=n?k+'　'+q.userData.n:'准备底板',desc='按放样图摆放泡沫板。橙色标出本步新增零件，拖动滑块可回看。'
 if(n&&n<=54){
  let links=joints.filter(row=>[row[1],row[2]].includes(k)).filter(row=>shown.has(row[1]==k?row[2]:row[1]))
  desc=links.map(row=>(row[1]==k?row[2]:row[1])+' · '+row[4]).join('　')||'按墙脚轮廓定位'
  desc+='　'+(k=='P01'?'夹在 A03 与 A04 之间，门扇内退，门楣朝主厅，试拼后点粘。':k=='C06'?'圆柱顶面承托弧顶。':links.some(x=>x[4]!='平接')?'对准已装墙件，从上方垂直插入。':'平底贴板，先试摆。')
 }
 if(n>=55&&n<=57)desc='门楣底部两孔分别对准 '+k+'-1 和 '+k+'-2 柱顶，垂直下压。'
 if(n>=58&&n<=105){let a=D.art[n-58];title=k+'　装框挂画';desc='墙号 '+a.wall+'　·　F01 框底距板面 11.87 mm　·　'+(n>=97&&n<=100?'顺弧面切线调平。':'先装画芯，再对齐框底。')}
 if(n>=106&&n<=115){let a=D.ped[n-106];title=k+'　'+a.name;desc='455 × 600 mm 板，台座中心距左边 '+(17.1+a.x/.075).toFixed(1)+' mm，距下边 '+((27.5+a.y)/.075-3.533333).toFixed(1)+' mm。'}
 if(n>=116&&n<=125)desc='置于 S'+k.slice(1)+' 台座中央，保留可移动。此处为青铜雕塑方案。'
 if(n==126){title='R01 ＋ R02　入口弧顶 · 实体完成';desc='先用 2 枚 K02 拼成整弧。圆孔对 C04，长孔对 C05，平放在 B08 与 C06 上。'}
 if(n==127){title='R03 – R06　主厅格顶 · 仅演示';desc='先在桌面装 8 枚 K01 和 4 枚 K03，R04 缺口朝楼梯间。四角对齐后整体落顶。'}
 $('piece').textContent=title;$('instruction').textContent=desc
 for(let b of $('chapters').querySelectorAll('[data-s]'))b.classList.toggle('on',n>=+b.dataset.s&&n<+(b.nextElementSibling?.dataset.s||999))
 if(resetView)locate(n)
 drop=null
 if(n&&animate&&!(n>115&&n<126)){
  let delta=new V(0,0,n>125?6:n>105?1.5:5.8)
  if(n>=58&&n<=105){let a=D.art[n-58];delta.set(a.nx,a.ny,0).multiplyScalar(1.23)}
  drop={objs:ids.map(id=>byID.get(id)),delta,time:performance.now()}
 }
 dirty=true
}
function moveStep(t){
 if(!drop||mode!=6)return
 let u=Math.min(1,Math.max(0,(t-drop.time)/640))
 for(let o of drop.objs)o.position.copy(drop.delta).multiplyScalar(1-u*u*(3-2*u))
 if(u===1)drop=null;dirty=true
}
slide.oninput=()=>{stop();go(+slide.value,false)}
$('back').onclick=()=>{stop();go(sequence-1,false)}
$('forward').onclick=()=>{stop();go(sequence+1)}
$('auto').onclick=()=>{if(watch)return stop();if(sequence>=126)go(0,false);$('auto').textContent='暂停';watch=setInterval(()=>{go(sequence+1);if(sequence>=126)stop()},1450)}
$('focus').onclick=()=>{follow=!follow;$('focus').textContent=follow?'看全馆':'跟随零件';go(sequence,false);dirty=true}
for(let b of $('chapters').querySelectorAll('[data-s]'))b.onclick=()=>{stop();go(+b.dataset.s)}
function selectArt(j){
 artIndex=j;let a=D.ped[j],span=Math.max(a.sw,a.sd,a.sh)
 groups.Mass.visible=true;bronzes.forEach((b,i)=>b.visible=i==j)
 let ratio=innerWidth/innerHeight
 center.set(a.x,a.y,a.h+a.sh*.5);az=j==0?.64:-.37;el=.24
 zoom=Math.max(73,68*ratio)/(span*Math.max(1.55,ratio*1.74));ground.position.z=a.h-.002
 $('workname').textContent=a.id+'　'+casts[j][1]
 $('sizeinfo').textContent=a.name+'　·　'+[a.sw,a.sd,a.sh].map(x=>Math.round(x*100)).join(' × ')+' cm　·　青铜概念稿'
 Array.from($('collection').children).forEach((b,i)=>b.classList.toggle('on',i==j));dirty=true
}
for(let [i,a] of D.ped.entries()){let b=document.createElement('button');b.textContent=a.id.slice(1);b.onclick=()=>selectArt(i);$('collection').append(b)}
function selectMode(i){document.body.dataset.mode=i;closePanel();
 stop();drop=null;tray.hidden=i!=6;artPanel.hidden=i!=7;document.body.classList.toggle('special',i>=6)
 ground.position.z=-.345;bronzes.forEach(b=>b.visible=true);mirrorUniforms.uWalk.value=0
 for(let o of kit.children)if(o.userData.id.startsWith('V'))o.visible=false
 setMode(i>=6?4:i)
 mode=i;Array.from(mains.children).forEach((b,j)=>b.classList.toggle('on',i==j))
 if(i<6)for(let o of kit.children)o.material.emissive.set(0);if(i==4)explode(7)
 if(i>=6){split.hidden=hint.hidden=true;kit.visible=i==6; if(i==6)go(sequence,false);else selectArt(artIndex)}
 dirty=true
}
Array.from(mains.children).forEach((b,i)=>b.onclick=()=>selectMode(i))
$('tools').children[1].onclick=()=>{if(mode==6)go(sequence,false);else if(mode==7)selectArt(artIndex);else if(mode==4)explode(activeSplit());else reset()}
window.addEventListener('keydown',e=>{if(![6,7].includes(mode)||!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();stop();let d=e.key=='ArrowRight'?1:-1;if(mode==6)go(sequence+d,d>0);else selectArt((artIndex+d+10)%10)})

const paths={
 '立体':'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
 '漫游':'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-2.5 5.5L8 16l2.5-5.5z',
 '展位图':'M3 3h18v18H3zM11 3v7m0 5v6m0-9h5m3 0h2M3 14h4',
 '拆件':'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
 '逐步装配':'M3 6l2 2 4-5m3 3h9M3 14l2 2 4-5m3 3h9M3 21h18',
 '顶件图':'M3 4h18v16H3zM9 4v16m6-16v16M3 12h18',
 '画芯':'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8h.2',
 '铜雕':'M9 21h9l-2-4 2-6-3-3-1-5H9L8 8l-3 3 3 6-2 4zM8 17h8',
 '更多':'M4 12h.1m7.9 0h.1m7.9 0h.1',
 '复位':'M4 10a8 8 0 1 1 2 8M4 4v6h6',
 '关闭':'M5 5l14 14M19 5 5 19'}
const svg=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(n=='更多'?4:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
const altMenu=$('secondary'),toggle=$('toggle'),resetButton=$('reset'),tip=$('tips')
let expanded=false,more=false
function activeSplit(){return [...split.children].findIndex(b=>b.classList.contains('on'))}
function panelOpen(){return expanded||more}
function closePanel(){expanded=more=false;sync()}
let tabNames=['立体','展位图','漫游','顶件图','拆件','画芯','逐步装配','铜雕']
let tabs=[...mains.children]
for(let [i,b] of tabs.entries()){
 b.innerHTML=svg(tabNames[i])+'<span>'+tabNames[i]+'</span>'
 b.onclick=()=>{selectMode(i);sync();if(i==4)split.scrollTop=0}
 if([3,5,7].includes(i)){b.className='extra';let next=b.cloneNode(true);next.onclick=b.onclick;altMenu.append(next)}
}
let moreBtn=document.createElement('button');moreBtn.innerHTML=svg('更多')+'<span>更多</span>';moreBtn.id='more';mains.append(moreBtn)
moreBtn.onclick=()=>{expanded=false;more=!more;sync()}
toggle.onclick=()=>{more=false;expanded=!expanded;sync()}
resetButton.innerHTML=svg('复位')
resetButton.onclick=()=>{if(mode===2)spot(Math.max(0,[...places.children].findIndex(b=>b.classList.contains('on'))));else tools.children[1].click();closePanel()}
function sync(){
 document.body.dataset.mode=mode;document.body.classList.toggle('expanded',expanded)
 altMenu.hidden=!more
 moreBtn.classList.toggle('on',more||[3,5,7].includes(mode))
 for(let [j,b] of [...altMenu.children].entries())b.classList.toggle('on',[3,5,7][j]===mode)
 toggle.hidden=![0,2,4].includes(mode)
 resetButton.hidden=[1,3,5].includes(mode)
 toggle.innerHTML=svg(expanded?'关闭':'拆件')+(expanded?'关闭':mode===4?'选件':'图层')
 toggle.setAttribute('aria-expanded',String(expanded))
 tip.textContent=mode===2?'拖动转头　·　长按方向键移动':mode===4?'轻触零件查看编号和尺寸':'单指旋转　·　双指缩放或平移'
 tip.hidden=![0,2,4].includes(mode)||expanded||more
 dirty=true
}
for(let el of [layers,split,places])el.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return
 if(el!==layers||innerWidth<600)closePanel()
 if(el===places)b.scrollIntoView({inline:'center',block:'nearest'})
})
for(let el of [tray,artPanel,sheet])el.addEventListener('pointerdown',()=>{if(more)closePanel()})
cv.addEventListener('pointerup',()=>{if(mode===4)tip.hidden=true})
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();$('splash').hidden=false;$('progress').innerHTML='图形内存已释放。<button onclick="location.reload()">重新加载</button>'})
window.addEventListener('resize',()=>{if(mode===6)go(sequence,false);if(mode===7)selectArt(artIndex);sync()})
window.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();keys={};touch.clear()}else dirty=true})
$('identity').onclick=()=>{selectMode(0);sync()}


size();selectMode(0);loop(0);if(location.hash=="#well"){selectMode(2);spot(spots.findIndex(x=>x[0]=="天井"))}else if(location.hash=="#nw"||location.hash=="#sw"){selectMode(2);spot(location.hash=="#nw"?1:2)}else if(location.hash=="#primary"){selectMode(4);explode(7)}else if(location.hash=="#steps"){selectMode(6)}else if(location.hash=="#open"){selectMode(6);follow=false;go(126,false)}else if(location.hash=="#bronze"){selectMode(7)}

sync();requestAnimationFrame(()=>{document.body.classList.add('ready');$('splash').hidden=true});

async function loadData(){
 const files=["scene.json","casts.json","fullkit.json","Atlas1.webp","Atlas2.webp","Atlas3.webp","Oak.webp","Plan.png","Roof.png","Cards.webp","Main455.pdf","overview.webp"],assets={},json=[],progress=document.getElementById('progress')
 let key=location.hash.slice(1),count=0
 if(!key)try{key=localStorage.getItem('ds-gallery-30-access')}catch{}
 if(!key||!(/^[A-Za-z0-9_-]{43}$/).test(key))throw Error('link')
 const raw=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),v=>v.charCodeAt(0))
 const crypt=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
 async function get(name,i){
  const res=await fetch('./'+name+'.bin')
  if(!res.ok)throw Error('resource '+res.status)
  const data=new Uint8Array(await res.arrayBuffer())
  let bytes
  try{bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12),additionalData:new TextEncoder().encode(name)},crypt,data.subarray(12))}
  catch{throw Error('link')}
  if(i<3)json[i]=JSON.parse(new TextDecoder().decode(bytes))
  else assets[name]=URL.createObjectURL(new Blob([bytes],{type:name.endsWith('.pdf')?'application/pdf':name.endsWith('.webp')?'image/webp':'image/png'}))
  progress.textContent='正在载入三维展厅　'+(++count)+' / '+files.length
 }
 await Promise.all(files.map(get))
 try{localStorage.setItem('ds-gallery-30-access',key)}catch{}
 window.fallback=assets['overview.webp']
 return {json,assets}
}
