const packs={A:{name:'Demo Pack A',weight:'600 g',price:400},B:{name:'Demo Pack B',weight:'300 g',price:220}};
const quantities={A:0,B:0};
let step=0;
const app=document.querySelector('#cart-app');
const total=()=>Object.keys(packs).reduce((sum,k)=>sum+quantities[k]*packs[k].price,0);
const money=n=>`NT$${n.toLocaleString('en-US')}`;
function rows(){return Object.keys(packs).filter(k=>quantities[k]>0).map(k=>`<p>${packs[k].name} (${packs[k].weight}) × ${quantities[k]} — ${money(quantities[k]*packs[k].price)}</p>`).join('')}
function renderCart(focus=false){if(!app)return;const titles=['Cart','Delivery details','Review','Mock payment','Result'];let body='';
if(step===0)body=Object.keys(packs).filter(k=>quantities[k]>0).map(k=>`<div class="cart-row"><div><strong>${packs[k].name}</strong><br>${packs[k].weight} · ${money(packs[k].price)}</div><label>Quantity <input type="number" min="1" max="999" step="1" value="${quantities[k]}" data-quantity="${k}" aria-label="${packs[k].name} quantity"></label><button data-remove="${k}">Remove</button></div>`).join('')||'<p>Your demo cart is empty. Add a pack above to get started.</p>';
if(step===1)body='<p>These fictional details are fixed and cannot be edited.</p><p><strong>Test Customer / 測試顧客</strong><br>0000-000-000<br>0 Test Road, Demo City / 示範市測試路0號</p><p>No delivery will take place.</p>';
if(step===2)body=rows()+'<p>Deliver to: Test Customer, 0 Test Road, Demo City.<br>Delivery fee is not calculated or included. No real shipment.</p>';
if(step===3)body='<p>Mock payment method: <strong>模擬信用卡 / Mock credit card</strong></p><p>No card details are requested. Nothing will be charged.</p>';
if(step===4)body='<p><strong>模擬完成：未成立訂單，未收取任何款項。</strong><br>Demo complete. No order was placed and no money was taken.</p>';
app.innerHTML=`<p class="steps">${titles.map((t,i)=>i===step?`<strong>${t}</strong>`:t).join(' / ')}</p><h3 tabindex="-1">${titles[step]}</h3>${body}${step<4?`<p class="summary">Item subtotal (delivery not included): <strong id="subtotal">${money(total())}</strong></p><p class="quiet">商品小計（未含運費） · Demo prices, not real selling prices.</p>`:''}<p class="error" id="cart-error" role="alert"></p><div class="cart-actions">${step>0&&step<4?'<button class="secondary" data-back>Back</button>':''}${step<4?`<button data-next>${['Continue to delivery details','Review demo order','Continue to mock payment','Confirm mock payment'][step]}</button>`:'<button data-reset>Start again</button>'}</div>`;
if(focus)app.querySelector('h3').focus();}
document.addEventListener('click',event=>{const el=event.target.closest('button');if(!el)return;
if(el.dataset.add){const k=el.dataset.add;quantities[k]=Math.min(999,quantities[k]+1);step=0;renderCart();document.querySelector('#added').textContent=`${packs[k].name} added. Your demo cart is below.`;}
if(el.dataset.remove){quantities[el.dataset.remove]=0;renderCart();}
if(el.hasAttribute('data-next')){const inputs=[...app.querySelectorAll('input')];if(inputs.some(x=>!x.checkValidity()||!Number.isInteger(Number(x.value)))){document.querySelector('#cart-error').textContent='Enter a whole quantity between 1 and 999 before continuing.';return;}if(total()===0){document.querySelector('#cart-error').textContent='Add at least one demo pack before continuing.';return;}step++;renderCart(true);}
if(el.hasAttribute('data-back')){step--;renderCart(true);}
if(el.hasAttribute('data-reset')){quantities.A=0;quantities.B=0;step=0;renderCart(true);}});
document.addEventListener('input',event=>{const el=event.target;if(!el.dataset.quantity)return;const n=Number(el.value);if(!el.checkValidity()||!Number.isInteger(n)||n<1||n>999){document.querySelector('#cart-error').textContent='Use a whole quantity between 1 and 999.';return;}quantities[el.dataset.quantity]=n;document.querySelector('#cart-error').textContent='';document.querySelector('#subtotal').textContent=money(total());});
renderCart();
