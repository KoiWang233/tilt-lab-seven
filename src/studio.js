const $=s=>document.querySelector(s), form=$('#profile');
const tips={
 '颈部':'把屏幕移到正前方，放大文字，观察能否少向前探头。',
 '肩部':'放松双肩，让肘部靠近身体，不必抬肩够键盘。',
 '上背':'把电脑拉近一些，试试靠住椅背后能否自然打字。',
 '腰部':'坐到椅面后方，让靠背支撑腰部，双脚平放或用脚踏。',
 '前臂':'把键盘移到肘部附近，给前臂留出支撑空间，避免压在桌沿。',
 '手腕':'让手背和前臂自然成线。若手背上翘，试试降低一档或使用外接键盘。'
};
for(const area of Object.keys(tips)){
 $('.chips').insertAdjacentHTML('beforeend','<label class="chip"><input type="checkbox" value="'+area+'"><span>'+area+'</span></label>');
}

function showTips(){
 const parts=Array.from($('.chips').querySelectorAll(':checked'),c=>c.value+'　'+tips[c.value]);
 $('#tip').replaceChildren(...parts.map(s=>{const p=document.createElement('p');p.textContent=s;return p}));
}
const scenarios={
 write:'写作业时，两档各输入同一段文字，比较错字和手腕感受。',
 code:'写代码时，选一段包含符号和缩进的代码，观察按组合键时手腕是否上翘。',
 read:'阅读时，保持字号不变，比较哪一档更容易看清小字。角度来自打字实验，阅读时仅供试调。',
 notes:'记笔记时，交替看屏幕和打字，留意是否需要频繁探头或抬肩。'
};
function calculate(){
 const goal=form.elements.goal.value;
 const values=['age','height','hours'].map(k=>form.elements[k].valueAsNumber);
 const complete=goal==="wrist"&&values.every(Number.isFinite);
 const r=choose(complete?values:[0,0,0],goal);
 const plan=trialPlan(r,goal);
 const current=form.elements.current.value;
 const manual=current!==''&&Number(current)!==r.angle;
 const other=manual?Number(current):plan.next;
 $('#taskTip').textContent=scenarios[form.elements.task.value];
 $('#angle').textContent=r.angle+'°';
 $('#next').textContent=(manual?'当前档 ':'对比档 ')+other+'°';
 $('#why').textContent=plan.reason;
 $('#trial').textContent=manual?'与现在的 '+other+'° 相比，留意颈部和手腕的变化。':(current!==''?'当前档位已与建议一致。':'')+plan.cue+'，可再试 '+other+'°。';
 $('#scope').textContent=(r.personalized?'按资料估算。':complete&&r.outside?'资料超出样本范围，采用组平均。':'按目标使用组平均。')+'仅供短时试调。网站沿用 20 人汇总，其中 4 人的姿势评分为样例。';
 $('#reason').textContent=manual?'表中比较的是推荐档位与当前档位的实验均值，个人感受可能不同。':postureAdvice(goal,r.angle,other);
 const rows=['速度','错误率','颈疲劳','肩疲劳','腕疲劳','舒适度','RULA 总分'].map((name,i)=>
   '<tr><th>'+name+'</th>'+[r.angle,other].map(a=>'<td>'+MODEL.means[a/10][i].toFixed(2)+(i===1?'%':'')+'</td>').join('')+'</tr>');
 $('#compare').innerHTML='<thead><tr><th>指标</th><th>'+r.angle+'°</th><th>'+other+'°</th></tr></thead><tbody>'+rows.join('')+'</tbody>';
 document.querySelectorAll("#result details").forEach(d=>d.open=false);
 showTips();$('#result').hidden=false;$('#profile').hidden=true;
}
form.oninput=e=>{
 if(e.target.type==='file')return;
 if(!$('#result').hidden&&form.checkValidity())calculate();
 else{$('#result').hidden=true;$('#profile').hidden=false}
};
form.addEventListener('invalid',()=>$('#info').open=true,true);
form.onsubmit=e=>{e.preventDefault();calculate();$('#result').focus();$('#result').scrollIntoView({block:'nearest'})};


$('#again').onclick=()=>{$('#result').hidden=true;form.hidden=false;form.elements.goal.focus()};
function toggleInfo(){
 const info=$('#info');
 info.hidden=form.elements.goal.value!=='wrist';
 info.querySelectorAll('input').forEach(x=>x.disabled=info.hidden);
}
form.elements.goal.onchange=toggleInfo;toggleInfo();
