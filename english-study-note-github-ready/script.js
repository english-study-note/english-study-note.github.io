'use strict';
const lessons=window.LESSONS||[], cats=window.CATEGORIES||{};
const $=s=>document.querySelector(s);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const search=$('#search'), results=$('#results');
if(search&&results){
 const run=()=>{const q=search.value.trim().toLowerCase();results.replaceChildren();results.hidden=!q;if(!q)return;const matches=lessons.filter(r=>[r.title,r.desc,cats[r.category],...r.examples].join(' ').toLowerCase().includes(q));if(!matches.length){results.append(make('p','검색 결과가 없습니다. 다른 단어를 입력해 주세요.'));return;}for(const r of matches){const a=make('a',r.title);a.href=r.category+'.html#'+r.id;a.append(make('small',cats[r.category]));results.append(a)}};
 search.addEventListener('input',run);search.addEventListener('focus',run);search.addEventListener('keydown',e=>{if(e.key==='Escape')results.hidden=true;if(e.key==='Enter'){const a=results.querySelector('a');if(a&&!results.hidden)location.href=a.href}});
 document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))results.hidden=true});
 results.addEventListener('click',()=>{results.hidden=true;search.value=''});
}
document.querySelectorAll('.mini').forEach(el=>{
 const r=lessons.find(x=>x.id===el.dataset.id);if(!r)return;const choices=[...el.querySelectorAll('.choice')],feedback=el.querySelector('.feedback'),reset=el.querySelector('.reset-mini');
 choices.forEach((b,i)=>b.addEventListener('click',()=>{choices.forEach((c,j)=>{c.disabled=true;if(j===r.answer)c.classList.add('correct')});if(i!==r.answer)b.classList.add('wrong');feedback.textContent=(i===r.answer?'정답입니다! ':'오답입니다. 정답: '+r.options[r.answer]+'. ')+r.why;reset.hidden=false}));
 reset.addEventListener('click',()=>{choices.forEach(c=>{c.disabled=false;c.classList.remove('correct','wrong')});feedback.textContent='';reset.hidden=true});
});
const area=$('#quiz-area'), category=$('#category'), count=$('#count');
if(area){
 let qs=[],position=0,score=0,wrong=[];
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const param=new URLSearchParams(location.search).get('category');if(Object.hasOwn(cats,param))category.value=param;
 function render(){
  area.replaceChildren();
  if(position>=qs.length){
   const result=make('div',score+' / '+qs.length+' 정답','quiz-end');area.append(result,make('p',wrong.length?'틀린 문제를 아래에서 복습하세요.':'모두 맞혔어요! 훌륭합니다.'));
   for(const r of wrong){const p=make('p');p.append(make('strong',r.question),make('br'),document.createTextNode('정답: '+r.options[r.answer]+' · '+r.why));const a=make('a',' 관련 문법 노트');a.href=r.category+'.html#'+r.id;a.className='btn secondary';p.append(make('br'),a);area.append(p)}
   const restart=make('button','다시 풀기','btn');restart.addEventListener('click',start);area.append(restart);return;
  }
  const r=qs[position],status=make('div',null,'quiz-status');status.append(make('span','문제 '+(position+1)+' / '+qs.length),make('span','맞힌 문제 '+score));const progress=make('div',null,'progress'),bar=make('div');bar.style.width=(position/qs.length*100)+'%';progress.append(bar);
  const heading=make('h2',r.question),type=make('p',cats[r.category]);const choices=make('div',null,'choices'),feedback=make('div',null,'feedback');feedback.setAttribute('aria-live','polite');const next=make('button',position===qs.length-1?'결과 보기':'다음 문제','btn');next.hidden=true;
  const order=shuffle(r.options.map((o,i)=>({o,i})));const btns=order.map(({o,i})=>{const b=make('button',o,'choice');b.addEventListener('click',()=>{const correct=i===r.answer;if(correct)score++;else wrong.push(r);btns.forEach((x,j)=>{x.disabled=true;if(order[j].i===r.answer)x.classList.add('correct')});if(!correct)b.classList.add('wrong');feedback.textContent=(correct?'정답입니다! ':'오답입니다. 정답: '+r.options[r.answer]+'. ')+r.why;status.lastChild.textContent='맞힌 문제 '+score;bar.style.width=((position+1)/qs.length*100)+'%';next.hidden=false;next.focus()});return b});choices.append(...btns);
  next.addEventListener('click',()=>{position++;render();area.querySelector('h2, .quiz-end')?.setAttribute('tabindex','-1');area.querySelector('h2, .quiz-end')?.focus()});
  area.append(status,progress,type,heading,choices,feedback,next);
 }
 function start(){const pool=lessons.filter(r=>category.value==='all'||r.category===category.value);qs=shuffle(pool).slice(0,count.value==='all'?pool.length:Number(count.value));position=0;score=0;wrong=[];render()}
 $('#start').addEventListener('click',start);
}
