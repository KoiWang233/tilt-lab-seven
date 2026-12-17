const $=s=>document.querySelector(s);

const metrics=['打字速度','错误率','颈部疲劳','肩部疲劳','腕部疲劳','整体舒适度','RULA 总分'];
const picker=$('#metric');
for(const i of [5,2,3,4,6,0,1]) picker.add(new Option(metrics[i],i));
function draw(){
 const i=Number(picker.value),values=MODEL.means.map(row=>row[i]);
 const high=i===0||i===5,best=(high?Math.max:Math.min)(...values);
 const unit=i===0?'字符/分钟':i===1?'%':'分';
 const ceiling=i===0?60:i===1?6:7;
 $('#chartTitle').innerHTML='<em>'+values.indexOf(best)*10+'°</em> 的'+metrics[i]+'均值'+(high?'最高':'最低');
 $('.scale').innerHTML=values.map((v,j)=>'<div class="bar '+(v===best?'best':'')+'">'+v.toFixed(2)+'<i style="height:'+v*120/ceiling+'px"></i>'+j*10+'°</div>').join('');
 $('figcaption').textContent='20 人均值 · 单位为'+unit+(i===6?' · 含 4 人的姿势评分样例':'')+' · 仅限短时打字';
}
picker.onchange=draw;draw();
  const means = MODEL.means.map(r=>[r[2],r[4],r[5]]);
  const dialog = document.getElementById('angleCompare');
  const first = document.getElementById('angleA'), second = document.getElementById('angleB');
  for (const select of [first,second]) {
    means.forEach((_, i) => select.add(new Option(i * 10 + '°', i)));
    select.addEventListener('change', renderComparison);
  }
  first.value = '2'; second.value = '3';
  function renderComparison() {
    const a = Number(first.value), b = Number(second.value);
    document.getElementById('headA').textContent = a * 10 + '°';
    document.getElementById('headB').textContent = b * 10 + '°';
    const diff=i=>{const v=means[b][i]-means[a][i];return v===0?'不变':(v>0?'上升':'下降')+Math.abs(v).toFixed(2)+' 分'};
    document.getElementById('delta').textContent=a===b?'请选择两个不同档位。':'从 '+a*10+'° 到 '+b*10+'°，颈疲劳'+diff(0)+'，腕疲劳'+diff(1)+'，舒适度'+diff(2)+'。';
    const rows = ['颈部疲劳','腕部疲劳','整体舒适度'].map((label,i) => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row'; heading.textContent = label; row.append(heading);
      for (const index of [a,b]) row.insertCell().textContent = means[index][i].toFixed(2);
      return row;
    });
    document.getElementById('metricRows').replaceChildren(...rows);
  }
  document.getElementById('compareOpen').addEventListener('click', () => {
    renderComparison(); dialog.showModal();
  });
