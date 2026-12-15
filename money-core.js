(function(root){
'use strict';
function evaluate(expression){
 const s=String(expression||'').replace(/\s+/g,'');if(!s)throw Error('Empty expression');
 const tokens=s.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/]/g)||[];if(tokens.join('')!==s)throw Error('Invalid expression');
 const output=[],ops=[],prec={'+':1,'-':1,'*':2,'/':2},rightAssoc={u:1};
 let prev='start';
 for(let i=0;i<tokens.length;i++){let t=tokens[i];
  if(/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)){output.push(Number(t));prev='num';continue}
  if(t==='('){ops.push(t);prev='(';continue}
  if(t===')'){while(ops.length&&ops.at(-1)!=='(')output.push(ops.pop());if(ops.pop()!=='(')throw Error('Mismatched parentheses');prev=')';continue}
  if((t==='-'||t==='+')&&(prev==='start'||prev==='op'||prev==='(')){if(t==='+'){prev='op';continue}t='u'}
  if(!prec[t]&&t!=='u')throw Error('Invalid operator');
  while(ops.length&&ops.at(-1)!=='('&&((rightAssoc[t]?prec[ops.at(-1)]>prec[t]:prec[ops.at(-1)]>=prec[t])||ops.at(-1)==='u'))output.push(ops.pop());
  ops.push(t);prev='op';
 }
 while(ops.length){const op=ops.pop();if(op==='(')throw Error('Mismatched parentheses');output.push(op)}
 const stack=[];for(const t of output){if(typeof t==='number'){stack.push(t);continue}if(t==='u'){if(!stack.length)throw Error('Invalid expression');stack.push(-stack.pop());continue}if(stack.length<2)throw Error('Invalid expression');const b=stack.pop(),a=stack.pop();let v=t==='+'?a+b:t==='-'?a-b:t==='*'?a*b:a/b;if(!Number.isFinite(v))throw Error('Invalid result');stack.push(v)}
 if(stack.length!==1||!Number.isFinite(stack[0]))throw Error('Invalid expression');return Math.round((stack[0]+Number.EPSILON)*100)/100;
}
function accountBalances(accounts=[],transactions=[]){return accounts.map(a=>{let balance=Number(a.opening||0);transactions.forEach(x=>{const n=Number(x.amount||0);if(x.type==='Transfer'){if(x.fromAccountId===a.id)balance-=n;if(x.toAccountId===a.id)balance+=n}else if(x.accountId===a.id)balance+=(x.type==='Income'?1:-1)*n});return {...a,balance}})}
function monthTotals(transactions=[]){return transactions.reduce((a,x)=>{if(x.type==='Income')a.income+=Number(x.amount||0);if(x.type==='Expense')a.expense+=Number(x.amount||0);return a},{income:0,expense:0})}
function categoryTotals(transactions=[],type='Expense'){const map=new Map();transactions.filter(x=>x.type===type).forEach(x=>map.set(x.category||'Uncategorised',(map.get(x.category||'Uncategorised')||0)+Number(x.amount||0)));return [...map].map(([name,total])=>({name,total})).sort((a,b)=>b.total-a.total)}
function monthKey(date){const d=date instanceof Date?date:new Date(date);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function addDays(date,delta){const [y,m,d]=date.split('-').map(Number),v=new Date(Date.UTC(y,m-1,d+delta,6));return v.toISOString().slice(0,10)}
root.DaylightMoneyCore={evaluate,accountBalances,monthTotals,categoryTotals,monthKey,addDays};if(typeof module!=='undefined'&&module.exports)module.exports=root.DaylightMoneyCore;
})(typeof window!=='undefined'?window:globalThis);
