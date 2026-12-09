/* V7 purchase guide multilingual text. No interference with checkout or product data. */
(()=>{const copy={
ru:{k:'КАК ЭТО РАБОТАЕТ',title:'Украшения ближе, чем кажется.',lead:'Выберите любимые изделия, добавьте их в корзину и оформите заказ — всё в одном месте.',steps:[['Выберите украшения','Просмотрите коллекцию и откройте карточку понравившегося изделия.'],['Добавьте в корзину','Укажите количество. Цены и скидка за 30+ изделий в заказе рассчитываются автоматически.'],['Оформите заказ','Укажите имя, контактную информацию и адрес доставки.'],['Ожидайте подтверждения','Мы подтвердим наличие, доставку, итоговую цену и предложим способ оплаты.']],note:'Онлайн-оплата пока не подключена. При оформлении заказа деньги не списываются; окончательная сумма и доставка согласовываются до оплаты.',link:'Перейти к коллекции'},
en:{k:'HOW IT WORKS',title:'Your jewelry journey.',lead:'Choose your pieces, add them to your bag, and place an order in a few easy steps.',steps:[['Discover your favorites','Explore the collection and view the details of your favorite pieces.'],['Add to your bag','Choose quantities. The 30+ mixed pieces per order wholesale price applies automatically.'],['Place your order','Enter your contact details and delivery address.'],['Get confirmation','We will confirm stock, shipping, final total, and payment options.']],note:'Online payment is not connected yet. No funds are charged when you place your order. Shipping and the final amount are confirmed before payment.',link:'Explore the collection'},
zh:{k:'购物流程',title:'轻松选购心仪首饰。',lead:'挑选商品、加入购物袋、填写配送资料，即可提交订单。',steps:[['挑选首饰','浏览系列商品，查看图片与商品详情。'],['加入购物袋','设置数量；不同款式合计满 30 件自动使用批发价。'],['提交订单','填写姓名、联系方式及收货地址。'],['等待确认','我们会确认库存、运费、最终金额及付款方式。']],note:'在线支付暂未接通，提交订单时不会扣款。运费及最终订单金额将在付款前确认。',link:'浏览产品系列'}};
/* V2: observe the canonical language, not only the select event.
   Idempotent writes also repair overwritten labels without observer loops. */
function activeLanguage(){
 const l=(document.documentElement.lang||'').toLowerCase();
 return l.startsWith('zh')?'zh':l.startsWith('en')?'en':l.startsWith('ru')?'ru':'en';
}
function setText(node,value){if(node&&node.textContent!==value)node.textContent=value;}
function update(){
 const w=copy[activeLanguage()];
 for(const [id,key] of [['storeHowKicker','k'],['storeHowTitle','title'],['storeHowLead','lead'],['storeHowNote','note']])setText(document.getElementById(id),w[key]);
 const link=document.getElementById('storeHowLink');
 if(link&&link.textContent!==w.link+' ↗'){
  const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';
  link.replaceChildren(document.createTextNode(w.link+' '),arrow);
 }
 document.querySelectorAll('#storeHowSteps article').forEach((c,i)=>{
  const step=w.steps[i];if(!step)return;
  setText(c.querySelector('h3'),step[0]);setText(c.querySelector('p'),step[1]);
 });
}
let pending=false;
function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;update();});}
function start(){
 update();
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 const section=document.getElementById('storeHow');
 if(section)new MutationObserver(schedule).observe(section,{childList:true,characterData:true,subtree:true});
 document.getElementById('langBtn')?.addEventListener('change',()=>setTimeout(schedule,0));
 window.addEventListener('pageshow',schedule);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
