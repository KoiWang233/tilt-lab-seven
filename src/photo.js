const $=s=>document.querySelector(s);
let photoTip='',engine,revision=0;
const canvas=$('canvas'),ctx=canvas.getContext('2d'),photo=$('#photo'),statusLine=$('#status');
async function loadPose(){
 const path=new URL('../pose/',location.href).href;
 const {FilesetResolver,PoseLandmarker}=await import(path+'vision_bundle.mjs');
 return PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(path.slice(0,-1)),{
  baseOptions:{modelAssetPath:path+'pose.task'},runningMode:'IMAGE',numPoses:2
 });
}
function describe(poses){
 if(poses.length!==1)return poses.length?'画面中有多人，请裁剪为一人后重试。':'没有识别到完整坐姿。请换一张光线充足的单人侧面照。';
 const points=poses[0].map(p=>({x:p.x*canvas.width,y:p.y*canvas.height,
  v:p.x>0&&p.y>0&&p.x<1&&p.y<1?p.visibility:0}));
 const sides=[0,1].map(i=>[7,11,23,13,15].map(j=>points[j+i]));
 const score=side=>Math.min(...side.slice(0,3).map(p=>p.v));
 const [ear,shoulder,hip,elbow,wrist]=sides.sort((a,b)=>score(b)-score(a))[0];
 const height=hip.y-shoulder.y;
 if(score(sides[0])<.55||height<canvas.height*.12||ear.y>=shoulder.y)
  return '耳、肩或髋的位置不清楚，请露出上半身并保持相机水平。';
 if(Math.abs(points[11].x-points[12].x)>height*.52||Math.abs(points[0].x-ear.x)<height*.06)
  return '拍摄角度偏正面，请从桌子正侧方拍摄。';
 const dir=Math.sign(points[0].x-ear.x);
 ctx.lineWidth=Math.max(3,canvas.width/180);ctx.strokeStyle='#ffc262';ctx.fillStyle='#fff';
 for(const line of [[ear,shoulder,hip],[shoulder,elbow,wrist]]){
  if(line.some(p=>p.v<.55))continue;
  ctx.beginPath();for(const p of line)ctx.lineTo(p.x,p.y);ctx.stroke();
  for(const p of line){ctx.beginPath();ctx.arc(p.x,p.y,ctx.lineWidth*1.4,0,Math.PI*2);ctx.fill()}
 }
 // Relative offsets only trigger prompts to check the workstation.
 const notes=[];
 if((ear.x-shoulder.x)*dir>height*.19)notes.push('耳部在肩前方，试着放大文字，看看能否减少探头。');
 if((shoulder.x-hip.x)*dir>height*.2)notes.push('躯干看起来向前倾，试着靠住椅背，把键盘拉近。');
 if(Math.min(elbow.v,wrist.v)>.55&&elbow.y-wrist.y>height*.19)notes.push('手腕明显高于肘部，试试调低键盘，比较前臂是否更放松。');
 return notes.join('')||'画面中耳、肩、髋大致上下排列或偏后。试打时留意能否自然靠坐，双肩保持放松。';
}
let original,marked;
$('#overlay input').onchange=e=>ctx.putImageData(e.target.checked?marked:original,0,0);
function resetPhoto(){
 original=marked=null;$('#overlay').hidden=true;$('#overlay input').checked=true;
 revision++;photoTip='';canvas.width=0;$('#preview').hidden=true;statusLine.textContent='';
}
$('#clear').onclick=()=>{photo.value='';resetPhoto()};
photo.onchange=async()=>{
 resetPhoto();const file=photo.files[0],id=revision;if(!file)return;
 $('#preview').hidden=false;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024){
  statusLine.textContent='请选择 12 MB 以内的 JPG、PNG 或 WebP 图片。';return;
 }
 statusLine.textContent='正在读取照片…';
 try{
  const img=await createImageBitmap(file);
  if(id!==revision){img.close();return}
  const scale=Math.min(1,1200/Math.max(img.width,img.height));
  canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
  ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close();
  statusLine.textContent='正在加载本地识别模型…';
  const task=await(engine??=loadPose());if(id!==revision)return;
  const poses=task.detect(canvas).landmarks;
  original=ctx.getImageData(0,0,canvas.width,canvas.height);
  photoTip=describe(poses);
  if(poses.length===1&&!photoTip.includes('请从桌子')&&!photoTip.includes('不清楚')){
    marked=ctx.getImageData(0,0,canvas.width,canvas.height);
    $('#overlay').hidden=false;
  }
  statusLine.textContent=photoTip;
 }catch{
  if(id!==revision)return;
  engine=null;statusLine.textContent=canvas.width?'模型未能运行，请联网重试或更换浏览器。仍可直接获取选档建议。':'图片读取失败，请换一张照片。';
 }
};
