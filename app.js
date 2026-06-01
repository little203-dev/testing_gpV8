
const overlay=document.getElementById('overlay');
const pickerCards=document.getElementById('pickerCards');
const rankGrid=document.getElementById('rankGrid');
const pickerTitle=document.getElementById('pickerTitle');

const R=['A','K','Q','J','T','9','8','7','6','5','4','3','2'];
const positions=['UTG','HJ','CO','BTN','SB','BB'];

let posIndex=3;
let activeGroup='hero';
let activeIndex=0;

const state={
hero:[{r:'A',s:'♠'},{r:'K',s:'♦'}],
board:[
{r:'Q',s:'♣'},
{r:'J',s:'♥'},
{r:'7',s:'♠'},
{r:'+',s:''},
{r:'+',s:''}
]
};

function currentCards(){
 return activeGroup==='hero'?state.hero:state.board;
}

function currentCard(){
 return currentCards()[activeIndex];
}

function renderMain(){
 state.hero.forEach((c,i)=>{
   const el=document.getElementById('hero'+i);
   el.textContent=c.r+c.s;
   el.classList.toggle('red',c.s==='♥'||c.s==='♦');
 });
 state.board.forEach((c,i)=>{
   const el=document.getElementById('board'+i);
   el.textContent=c.r+c.s;
   el.classList.toggle('red',c.s==='♥'||c.s==='♦');
   el.classList.toggle('empty',c.r==='+');
 });
}

function openPicker(group,index){
 activeGroup=group;
 activeIndex=index;
 pickerTitle.textContent=group==='hero'?'Hero Cards':'Board';
 overlay.classList.remove('hidden');
 renderPicker();
}

function renderPicker(){
 pickerCards.innerHTML='';
 currentCards().forEach((c,i)=>{
   const d=document.createElement('div');
   d.className='pick'+(i===activeIndex?' active':'');
   if(c.s==='♥'||c.s==='♦') d.classList.add('red');
   d.textContent=c.r+c.s;
   d.onclick=()=>{
     activeIndex=i;
     renderPicker();
   };
   pickerCards.appendChild(d);
 });
}

document.querySelectorAll('.mini-card').forEach(card=>{
 card.onclick=()=>{
   openPicker(card.dataset.group, Number(card.dataset.index));
 };
});

R.forEach(r=>{
 const b=document.createElement('button');
 b.className='rank';
 b.textContent=r;
 b.onclick=()=>{
   currentCard().r=r;
   renderPicker();
   renderMain();
 };
 rankGrid.appendChild(b);
});

document.querySelectorAll('.suit').forEach(btn=>{
 btn.onclick=()=>{
   currentCard().s=btn.textContent;
   if(currentCard().r==='+') currentCard().r='A';
   renderPicker();
   renderMain();
 };
});

document.getElementById('doneBtn').onclick=()=>{
 overlay.classList.add('hidden');
};

document.getElementById('resetBtn').onclick=()=>{
 currentCard().r='+';
 currentCard().s='';
 renderPicker();
 renderMain();
};

function setupStepper(minus,plus,val,suffix=' BB'){
 const minusBtn=document.getElementById(minus);
 const plusBtn=document.getElementById(plus);
 const value=document.getElementById(val);

 function num(){
   return parseInt(value.textContent)||0;
 }

 function set(v){
   if(v<0)v=0;
   value.textContent=v+suffix;
 }

 function tap(dir){
   set(num()+dir);
 }

 function hold(dir){
   let step=1;
   const interval=setInterval(()=>{
      set(num()+(dir*step));
      if(step<10) step++;
   },120);

   const stop=()=>{
      clearInterval(interval);
      document.removeEventListener('touchend',stop);
      document.removeEventListener('mouseup',stop);
   };

   document.addEventListener('touchend',stop,{once:true});
   document.addEventListener('mouseup',stop,{once:true});
 }

 minusBtn.onclick=()=>tap(-1);
 plusBtn.onclick=()=>tap(1);

 minusBtn.addEventListener('touchstart',()=>hold(-1),{passive:true});
 plusBtn.addEventListener('touchstart',()=>hold(1),{passive:true});
}

setupStepper('stackMinus','stackPlus','stackVal');
setupStepper('potMinus','potPlus','potVal');
setupStepper('callMinus','callPlus','callVal');

document.getElementById('posVal').textContent=positions[posIndex];

document.getElementById('posMinus').onclick=()=>{
 posIndex=(posIndex-1+positions.length)%positions.length;
 document.getElementById('posVal').textContent=positions[posIndex];
};

document.getElementById('posPlus').onclick=()=>{
 posIndex=(posIndex+1)%positions.length;
 document.getElementById('posVal').textContent=positions[posIndex];
};

const sheet=document.getElementById('sheet');
let startY=0;

sheet.addEventListener('touchstart',(e)=>{
 startY=e.touches[0].clientY;
},{passive:true});

sheet.addEventListener('touchmove',(e)=>{
 const diff=startY-e.touches[0].clientY;
 if(diff>40){
   sheet.classList.add('expanded');
 }
 if(diff<-40){
   sheet.classList.remove('expanded');
 }
},{passive:true});

renderMain();

if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js');
}
