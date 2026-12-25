const $=id=>document.getElementById(id), KEY='wheather';
let data={};try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const mm=h=>h==null?'–':Math.round(h*0.750062);
const icon=c=>c==0?'☀️':c<4?'⛅':c<50?'🌫️':c<70?'🌧️':c<80?'❄️':c<85?'🌧️':c<90?'❄️':'⛈️';
function list(){const q=$('q').value.toLowerCase(),old=$('sel').value||localStorage.getItem('region');
 $('sel').replaceChildren(...R.filter(r=>r[0].toLowerCase().includes(q)).map(r=>new Option(r[0])));
 if([...$('sel').options].some(o=>o.value===old))$('sel').value=old;show()}
function show(){const n=$('sel').value,w=data[n];$('days').innerHTML='';
 if(n)localStorage.setItem('region',n);
 if(!w){$('now').textContent=n?'Нет сохранённых данных. Подключитесь к интернету и нажмите «Обновить».':'Ничего не найдено';return}
 const c=w.current,d=w.daily;
 $('now').innerHTML=`${n}<b>${icon(c.weather_code)} ${Math.round(c.temperature_2m)}°</b>Ветер ${c.wind_speed_10m} м/с<br>Давление ${mm(c.surface_pressure)} мм рт. ст.<br>Данные от ${new Date(w.saved).toLocaleString('ru')}`;
 d.time.forEach((t,i)=>{const p=w.hourly.surface_pressure[i*24+12];
  $('days').insertAdjacentHTML('beforeend',`<div class="d"><span>${new Date(t+'T12:00').toLocaleDateString('ru',{weekday:'short',day:'numeric',month:'short'})} ${icon(d.weather_code[i])}</span><b>${Math.round(d.temperature_2m_max[i])}° / ${Math.round(d.temperature_2m_min[i])}°</b><small>ветер до ${d.wind_speed_10m_max[i]} м/с</small><small>${mm(p)} мм</small></div>`)})}
async function update(){if(!navigator.onLine){$('st').textContent='Нет интернета: показаны сохранённые данные.';return}
 $('btn').disabled=true;
 try{for(let i=0;i<R.length;i+=20){const part=R.slice(i,i+20);$('st').textContent=`Загрузка ${i+part.length} из ${R.length}…`;
  const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+part.map(r=>r[1])+'&longitude='+part.map(r=>r[2])+'&current=temperature_2m,weather_code,wind_speed_10m,surface_pressure&hourly=surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max&wind_speed_unit=ms&timezone=auto&forecast_days=7');
  if(!res.ok)throw Error(res.status);
  [].concat(await res.json()).forEach((w,j)=>{w.saved=Date.now();data[part[j][0]]=w});
  localStorage.setItem(KEY,JSON.stringify(data));show()}
  $('st').textContent='Все регионы сохранены для офлайна.'}
 catch(e){$('st').textContent='Не удалось обновить ('+e.message+'). Попробуйте позже.'}
 $('btn').disabled=false}
$('q').oninput=list;$('sel').onchange=show;$('btn').onclick=update;addEventListener('online',update);
list();
if(!R.every(r=>data[r[0]]&&Date.now()-data[r[0]].saved<36e5))update();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
