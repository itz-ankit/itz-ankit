// The MoltZip cover: a three.js scene, rendered once at 1440 x 900 into assets/work/moltzip.webp.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const W=1440,H=900,DPR=1.5;
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.setPixelRatio(DPR);r.setSize(W,H);document.body.append(r.domElement);
r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.0;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const s=new THREE.Scene();s.background=new THREE.Color('#04122c');
s.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.38;
const cam=new THREE.PerspectiveCamera(30,W/H,.1,100);cam.position.set(.6,-6.6,15.4);cam.lookAt(0,-.15,0);
const key=new THREE.DirectionalLight('#fff',2.9);key.position.set(-5,6,9);key.castShadow=true;key.shadow.mapSize.set(4096,4096);key.shadow.radius=7;key.shadow.bias=-.0004;key.shadow.normalBias=.02;
Object.assign(key.shadow.camera,{left:-11,right:11,top:8,bottom:-8,near:.1,far:30});s.add(key);
const rim=new THREE.DirectionalLight('#7fd6ff',.7);rim.position.set(7,-3,5);s.add(rim);
const glow=new THREE.PointLight('#37b6ff',26,8,1.6);glow.position.set(-4.3,0,-.5);s.add(glow);
const root=new THREE.Group();root.rotation.z=.2;s.add(root);
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
// ---- the opening
const SX=2.35,G=2.05,sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const gap=x=>x>SX?.0:G*sm((SX-x)/6.2);
const slope=x=>(gap(x+.01)-gap(x-.01))/.02;
// ---- fabric
const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle='#808080';c.fillRect(0,0,256,256);
for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=((x+y)%4<2?150:104)+rnd()*22;c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(x*4,y*4,4,4)}
const weave=new THREE.CanvasTexture(cv);weave.wrapS=weave.wrapT=THREE.RepeatWrapping;weave.repeat.set(1.5,1.5);weave.anisotropy=8;
const teal=new THREE.Color('#066166'),blue=new THREE.Color('#1238a0');
function flap(dir){
 const nx=260,ny=60,g=new THREE.BufferGeometry(),p=[],col=[],uv=[],ix=[];
 for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
  const x=-13+26*i/nx,e=gap(x)+.13,v=j/ny,y=e+(9-e)*v*v*.999,d=y-e;
  const roll=Math.min(1,d/.22);
  let z=-.2*(1-Math.sqrt(Math.max(0,1-(1-roll)**2)));
  z+=.34*Math.exp(-((d-.75)**2)/.35)*Math.min(1,gap(x)/1.2+.18);
  z+=.07*Math.sin(x*.9+d*1.3*dir)*Math.min(1,d*.6);
  p.push(x,y*dir,z);const k=sm((x+7.5)/14);const cc=teal.clone().lerp(blue,k);col.push(cc.r,cc.g,cc.b);uv.push(x,y);
 }
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j,b=a+ny+1;dir>0?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.78,bumpMap:weave,bumpScale:.9,sheen:.25,sheenRoughness:.5,sheenColor:new THREE.Color('#8fe3ff'),side:THREE.DoubleSide}));
 m.castShadow=m.receiveShadow=true;root.add(m);
 // stitched seam
 const st=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.018,.13,4,8),new THREE.MeshStandardMaterial({color:'#bfeaf5',roughness:.6}),130);const o=new THREE.Object3D();
 for(let i=0;i<130;i++){const x=-12+i*.2,e=gap(x)+.13+.62,d=.62;const z=.34*Math.exp(-((d-.75)**2)/.35)*Math.min(1,gap(x)/1.2+.18)+.07*Math.sin(x*.9+d*1.3*dir)*Math.min(1,d*.6);
  o.position.set(x,e*dir,z+.012);o.rotation.set(0,0,Math.atan(slope(x))*dir+Math.PI/2);o.updateMatrix();st.setMatrixAt(i,o.matrix)}
 st.castShadow=true;root.add(st);
}
flap(1);flap(-1);
// ---- teeth
const enamel=new THREE.MeshPhysicalMaterial({color:'#f6fbff',roughness:.22,clearcoat:1,clearcoatRoughness:.12});
const tg=new RoundedBoxGeometry(.2,.36,.26,5,.055),P=.31;
for(const dir of[1,-1]){const list=[];let x=-12+(dir>0?0:P/2);while(x<12){list.push(x);x+=P/Math.hypot(1,slope(x))}
 const im=new THREE.InstancedMesh(tg,enamel,list.length),o=new THREE.Object3D();
 // keep both rows interlocked past the slider
 list.forEach((x,i)=>{if(x>SX)x=SX+P*Math.round((x-SX)/P)+(dir>0?0:P/2);const y=(gap(x)+.09)*dir;o.position.set(x,y,.06);o.rotation.z=Math.atan(slope(x))*dir;o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.castShadow=im.receiveShadow=true;root.add(im)}
// ---- slider
const sl=new THREE.Group();sl.position.set(SX+.02,0,.3);root.add(sl);
const sh=new THREE.Shape();sh.moveTo(-.95,-.62);sh.quadraticCurveTo(-1.1,0,-.95,.62);sh.bezierCurveTo(-.3,.74,.25,.5,.86,.42);sh.quadraticCurveTo(1.02,0,.86,-.42);sh.bezierCurveTo(.25,-.5,-.3,-.74,-.95,-.62);
const ex=(shape,d,b)=>new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:8,curveSegments:40});
const add=(g,m,x,y,z)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;sl.add(k);return k};
add(ex(sh,.16,.09),enamel,0,0,0);
const metal=new THREE.MeshPhysicalMaterial({color:'#dfe9f5',metalness:1,roughness:.18});
const blueM=new THREE.MeshPhysicalMaterial({color:'#1746b8',roughness:.6,envMapIntensity:.3});
add(new THREE.TorusGeometry(.24,.075,20,50,Math.PI),metal,.02,0,.24).rotation.set(Math.PI/2,0,0);
const rr=(w,h,q)=>{const a=new THREE.Shape(),x=0,y=-h/2;a.moveTo(x+q,y);a.lineTo(x+w-q,y);a.quadraticCurveTo(x+w,y,x+w,y+q);a.lineTo(x+w,y+h-q);a.quadraticCurveTo(x+w,y+h,x+w-q,y+h);a.lineTo(x+q,y+h);a.quadraticCurveTo(x,y+h,x,y+h-q);a.lineTo(x,y+q);a.quadraticCurveTo(x,y,x+q,y);return a};
const tab=rr(2.05,.74,.3),hole=new THREE.Path();hole.absarc(.34,0,.17,0,Math.PI*2,true);tab.holes.push(hole);
const pull=new THREE.Group();pull.position.set(-.08,0,.44);pull.rotation.set(0,-.1,-.16);sl.add(pull);
const t1=new THREE.Mesh(ex(tab,.07,.045),enamel);t1.castShadow=t1.receiveShadow=true;pull.add(t1);
const t2=new THREE.Mesh(ex(rr(.86,.3,.13),.03,.02),blueM);t2.position.set(.86,0,.1);pull.add(t2);
// ---- inside
const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,30),new THREE.MeshStandardMaterial({color:'#0a2452',roughness:.9}));floor.position.z=-2.1;floor.receiveShadow=true;root.add(floor);
// ---- the files coming out
const mats=['#ffffff','#cfeffb','#8fdcf2','#2459e0','#12a39c'].map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.28,clearcoat:.8,clearcoatRoughness:.2}));
const put=[];let tries=0;
while(put.length<40&&tries++<30000){
 const x=-8.6+rnd()*9.6,g=gap(x);const q=.22+rnd()*.5;const lim=g-q*.85-.12;if(lim<.02)continue;
 const y=(rnd()*2-1)*lim,z=-1.7+rnd()*(x<-1?3.4:1.6);
 if(put.some(o=>Math.hypot(o[0]-x,o[1]-y,(o[2]-z)*.45)<(o[3]+q)*.8))continue;put.push([x,y,z,q]);
}
put.forEach(([x,y,z,q],i)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(q,q,q,6,q*.16),mats[[0,1,0,2,3,0,4,1][i%8]]);m.position.set(x,y,z);const a=(z+1.8)*.28;m.rotation.set((rnd()-.5)*a*2,(rnd()-.5)*a*2,(rnd()-.5)*1.1);m.castShadow=m.receiveShadow=true;root.add(m)});
r.render(s,cam);window.done=true;
