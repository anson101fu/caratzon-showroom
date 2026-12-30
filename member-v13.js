/* CARATZON V13: real Supabase auth. Checkout is deliberately disabled unless verified server endpoint is ready. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const overlay=$('memberOverlay'),form=$('memberForm'),checkout=$('checkout'),button=$('memberBtn');
if(!overlay||!form||!checkout)return;
const copy={
ru:{login:'Войти',register:'Регистрация',reset:'Восстановить пароль',account:'Аккаунт',lead:'Войдите, чтобы оформить заказ.',create:'Создать аккаунт',signin:'Уже есть аккаунт?',forgot:'Забыли пароль?',logout:'Выйти',send:'Отправить ссылку',submit:'Войти',signup:'Зарегистрироваться',confirm:'Проверьте вашу почту и подтвердите адрес.',sent:'Ссылка отправлена, проверьте почту.',locked:'Войдите в аккаунт, чтобы оформить заказ.',backend:'Оформление заказов будет доступно после подключения защищённого сервера.',unconfigured:'Система входа ещё не настроена.',orderok:'Заказ получен. Ожидает подтверждения, оплата не произведена.',unpaid:'Оплата не производится на сайте.'},
en:{login:'Sign in',register:'Create account',reset:'Reset password',account:'Account',lead:'Sign in to place an order.',create:'Create account',signin:'Already have an account?',forgot:'Forgot password?',logout:'Sign out',send:'Send reset link',submit:'Sign in',signup:'Sign up',confirm:'Check your inbox and verify your email address.',sent:'A reset link has been sent. Check your email.',locked:'Sign in before placing your order.',backend:'Checkout will be available when the secure order server is connected.',unconfigured:'Member sign-in has not been configured yet.',orderok:'Order received, pending confirmation. No payment taken.',unpaid:'No payment will be charged on this site.'},
zh:{login:'登录',register:'注册账户',reset:'重置密码',account:'会员账户',lead:'登录后才能提交订单。',create:'创建账户',signin:'已有账户？',forgot:'忘记密码？',logout:'退出登录',send:'发送重置邮件',submit:'登录',signup:'注册',confirm:'请检查邮箱并完成验证。',sent:'重置链接已发送，请检查邮箱。',locked:'请先登录会员账户，再提交订单。',backend:'安全订单服务器尚未连接，暂时不能提交订单。',unconfigured:'会员登录服务尚未配置。',orderok:'订单已收到，待确认，未扣款。',unpaid:'本网站不会即时扣款。'}};
const language=()=>{let x=document.documentElement.lang||'ru';return x.startsWith('zh')?'zh':x.startsWith('en')?'en':'ru'};
const tr=k=>copy[language()][k];
const cfg=window.CARATZON_AUTH_CONFIG||{};
const ready=typeof cfg.url==='string'&&/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(cfg.url)&&typeof cfg.publishableKey==='string'&&cfg.publishableKey.length>20&&window.supabase?.createClient;
const client=ready?window.supabase.createClient(cfg.url,cfg.publishableKey,{auth:{detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}}):null;
let current=null,mode='login',busy=false;
const showMessage=(msg,isError=false)=>{const el=$('memberMessage');el.textContent=msg;el.style.color=isError?'#a44738':'#6f5a4f'};
function paint(){const signed=!!current;window.CARATZON_PRICE_ACCESS=signed;window.dispatchEvent(new CustomEvent('caratzon:auth',{detail:{signedIn:signed}}));button.textContent=signed?(current.email||tr('account')):tr('login');$('memberTitle').textContent=signed?tr('account'):(mode==='register'?tr('register'):mode==='reset'?tr('reset'):tr('login'));
 $('memberLead').textContent=signed?(current.email||''):tr('lead');form.hidden=signed&&mode!=='recovery';$('memberPasswordLabel').hidden=mode==='reset';$('memberPassword').hidden=mode==='reset';$('memberPassword').required=mode!=='reset';$('memberSubmit').textContent=mode==='register'?tr('signup'):mode==='reset'?tr('send'):mode==='recovery'?'Update password':tr('submit');$('memberSwitch').textContent=mode==='login'?tr('create'):tr('signin');$('memberReset').textContent=tr('forgot');$('memberReset').hidden=mode==='reset'||signed;$('memberSwitch').hidden=signed;$('memberLogout').hidden=!signed;$('memberLogout').textContent=tr('logout');
 if(!client&&!signed)showMessage(tr('unconfigured'),true);
 // Never trust the browser alone for checkout permission: backend must re-check JWT.
 const panel=$('memberCheckoutLock');if(panel){panel.querySelector('span').textContent=!signed?tr('locked'):tr('backend');panel.querySelector('button').hidden=signed;panel.querySelector('button').textContent=tr('login');}
}
function open(modeWanted){mode=modeWanted||'login';overlay.hidden=false;document.body.style.overflow='hidden';paint();$('memberEmail').focus()}
function close(){overlay.hidden=true;document.body.style.overflow=''}
button.addEventListener('click',()=>open());$('memberClose').onclick=close;overlay.addEventListener('click',e=>{if(e.target===overlay)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)close()});
$('memberSwitch').onclick=()=>{mode=mode==='login'?'register':'login';showMessage('');paint()};$('memberReset').onclick=()=>{mode='reset';showMessage('');paint()};
$('memberLogout').onclick=async()=>{if(client){const {error}=await client.auth.signOut();if(error){showMessage(error.message,true);return}}current=null;mode='login';paint();close()};
form.onsubmit=async e=>{e.preventDefault();if(busy)return;if(!client){showMessage(tr('unconfigured'),true);return}busy=true;$('memberSubmit').disabled=true;try{
 const email=$('memberEmail').value.trim(),password=$('memberPassword').value;let result;
 if(mode==='recovery'){result=await client.auth.updateUser({password});if(!result.error){showMessage('Password updated. You can now sign in.');mode='login'}}
 else if(mode==='register'){result=await client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});if(!result.error)showMessage(tr('confirm'))}
 else if(mode==='reset'){result=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(!result.error)showMessage(tr('sent'))}
 else{result=await client.auth.signInWithPassword({email,password});if(!result.error){current=result.data.user;close()}}
 if(result.error)showMessage(result.error.message,true);
 }catch(err){showMessage(err.message||String(err),true)}finally{busy=false;$('memberSubmit').disabled=false;paint()}};
const lock=document.createElement('div');lock.className='member-order-lock';lock.id='memberCheckoutLock';lock.innerHTML='<span></span><button type="button"></button>';lock.querySelector('button').onclick=()=>open();
checkout.prepend(lock);
const submitButton=$('submitBtn');
if(submitButton)submitButton.disabled=true;
// Override legacy FormSubmit handler. This is a UX control only; the Edge Function enforces auth independently.

// CARATZON order confirmation: only called following a confirmed server response.
function showOrderConfirmation(orderId){
 const translations={
 zh:{title:'订单已成功提交',lead:'感谢您选择 Caratzon.com！我们已收到您的订单，将尽快与您联系，确认商品库存、最终金额、配送及付款安排。',id:'您的订单编号',copy:'复制编号',copied:'已复制',manual:'请选中编号进行复制',missing:'订单编号暂未返回，请联系客服核实。',contact:'如您对订单有任何疑问，欢迎通过微信或 WhatsApp 联系我们。为便于查询，敬请提供您的订单编号。我们将竭诚为您服务。',scan:'扫码添加或长按保存二维码',done:'继续浏览',close:'关闭',note:'订单待确认，尚未扣款。'},
 en:{title:'Order submitted successfully',lead:'Thank you for choosing Caratzon.com. We have received your order and will be in touch shortly to confirm availability, the final total, shipping and payment arrangements.',id:'Your order ID',copy:'Copy ID',copied:'Copied',manual:'Please select the ID to copy it.',missing:'The order ID was not returned. Please contact our team for assistance.',contact:'Should you have any questions about your order, please feel free to contact us via WeChat or WhatsApp. Kindly quote your order ID so we can assist you more efficiently. We look forward to helping you.',scan:'Scan or press and hold to save the QR code',done:'Continue browsing',close:'Close',note:'Pending confirmation. No payment has been taken.'},
 ru:{title:'Заказ успешно отправлен',lead:'Благодарим вас за выбор Caratzon.com! Мы получили ваш заказ и в ближайшее время свяжемся с вами, чтобы подтвердить наличие товаров, итоговую сумму, условия доставки и оплаты.',id:'Номер вашего заказа',copy:'Копировать номер',copied:'Скопировано',manual:'Выделите номер, чтобы скопировать его.',missing:'Номер заказа не был получен. Пожалуйста, обратитесь в службу поддержки.',contact:'Если у вас возникнут вопросы по заказу, пожалуйста, свяжитесь с нами через WeChat или WhatsApp. Укажите номер вашего заказа, чтобы мы могли быстрее вам помочь. Будем рады вам помочь!',scan:'Отсканируйте QR-код или сохраните его долгим нажатием',done:'Продолжить просмотр',close:'Закрыть',note:'Заказ ожидает подтверждения. Оплата не списана.'}
 };
 const c=translations[language()];
 const id=typeof orderId==='string'||typeof orderId==='number'?String(orderId).trim():'';
 document.getElementById('cz-order-confirmation')?.remove();
 if(!document.getElementById('cz-order-confirmation-style')){
   const style=document.createElement('style');style.id='cz-order-confirmation-style';
   style.textContent=`
   #cz-order-confirmation{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(540px,calc(100% - 24px));max-width:calc(100% - 24px);max-height:calc(100% - 24px);max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;border:1px solid #ded4ca;padding:0;border-radius:12px;background:#fdfbf7;color:#342a25;z-index:2147483647;font:15px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center;box-shadow:0 18px 70px #0004;}
   #cz-order-confirmation:not([open]){display:none}
   #cz-order-confirmation::backdrop{background:rgba(30,23,19,.62)}
   #cz-order-confirmation.cz-order-fallback{box-shadow:0 0 0 100vmax #1e1713a0}
   #cz-order-confirmation *{box-sizing:border-box}
   #cz-order-confirmation .czoc-body{position:relative;padding:28px 24px 24px}
   #cz-order-confirmation .czoc-close{position:absolute;top:12px;right:12px;border:1px solid #dfd6cc;border-radius:50%;width:34px;height:34px;background:#fff;color:#342a25;cursor:pointer;font:21px/1 system-ui}
   #cz-order-confirmation .czoc-mark{display:grid;place-items:center;margin:0 auto 10px;width:48px;height:48px;border:1px solid #b8c4af;border-radius:50%;color:#42633c;background:#edf2e9;font-size:27px}
   #cz-order-confirmation h2{margin:0 16px 10px;color:#342a25;font:500 clamp(22px,4.5vw,30px)/1.2 Georgia,"Times New Roman",serif;letter-spacing:0}
   #cz-order-confirmation p{margin:8px 0;color:#665950;font-size:14px;line-height:1.6}
   #cz-order-confirmation .czoc-order{margin:17px 0 13px;padding:12px;border:1px solid #e4dad0;background:#f3eee8;border-radius:6px}
   #cz-order-confirmation .czoc-label{color:#665950;font-size:12px}
   #cz-order-confirmation .czoc-id{display:block;user-select:all;overflow-wrap:anywhere;font-size:17px;font-weight:650;color:#342a25;margin:5px 0 8px}
   #cz-order-confirmation .czoc-copy{padding:6px 12px;background:#fff;border:1px solid #b9a99a;border-radius:4px;color:#342a25;font:13px system-ui;cursor:pointer}
   #cz-order-confirmation .czoc-note{font-size:12px;color:#76665c}
   #cz-order-confirmation .czoc-qr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:15px auto 8px;max-width:360px}
   #cz-order-confirmation .czoc-qr figure{margin:0;padding:8px;background:white;border:1px solid #e7e0d8;border-radius:6px;min-width:0}
   #cz-order-confirmation .czoc-qr img{display:block;width:100%;max-width:155px;height:auto;aspect-ratio:1;object-fit:contain;margin:0 auto}
   #cz-order-confirmation figcaption{margin-top:5px;color:#342a25;font:600 13px system-ui}
   #cz-order-confirmation .czoc-done{width:100%;margin-top:14px;padding:12px 10px;border:0;border-radius:4px;background:#352923;color:white;font:600 14px system-ui;cursor:pointer}
   @media(max-width:380px){#cz-order-confirmation .czoc-body{padding:22px 13px 16px}#cz-order-confirmation .czoc-qr{gap:8px}#cz-order-confirmation .czoc-qr figure{padding:5px}}
   `;
   document.head.append(style);
 }
 const dialog=document.createElement('dialog');dialog.id='cz-order-confirmation';
 dialog.setAttribute('aria-labelledby','czoc-title');dialog.setAttribute('aria-modal','true');
 dialog.innerHTML='<div class="czoc-body"><button type="button" class="czoc-close">×</button><div class="czoc-mark" aria-hidden="true">✓</div><h2 id="czoc-title"></h2><p class="czoc-lead"></p><div class="czoc-order"><div class="czoc-label"></div><strong class="czoc-id"></strong><button class="czoc-copy" type="button"></button><div class="czoc-copy-status" role="status"></div></div><p class="czoc-note"></p><p class="czoc-contact"></p><div class="czoc-qr"><figure><img src="caratzon-wechat-qr.png" alt="WeChat QR code"><figcaption>WeChat</figcaption></figure><figure><img src="caratzon-whatsapp-qr.png" alt="WhatsApp QR code"><figcaption>WhatsApp</figcaption></figure></div><p class="czoc-scan czoc-note"></p><button type="button" class="czoc-done"></button></div>';
 const q=sel=>dialog.querySelector(sel);
 q('h2').textContent=c.title;q('.czoc-lead').textContent=c.lead;
 q('.czoc-label').textContent=c.id;q('.czoc-id').textContent=id||c.missing;
 q('.czoc-note').textContent=c.note;q('.czoc-contact').textContent=c.contact;
 q('.czoc-scan').textContent=c.scan;q('.czoc-done').textContent=c.done;
 q('.czoc-close').setAttribute('aria-label',c.close);
 const copyButton=q('.czoc-copy');copyButton.textContent=c.copy;copyButton.hidden=!id;
 if(!id)copyButton.style.display='none';
 copyButton.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(id);copyButton.textContent=c.copied;q('.czoc-copy-status').textContent='';}
   catch(e){const selection=window.getSelection();const range=document.createRange();range.selectNodeContents(q('.czoc-id'));selection.removeAllRanges();selection.addRange(range);q('.czoc-copy-status').textContent=c.manual;}
 });
 const previousFocus=$('cartBtn');
 const dispose=()=>{dialog.remove();previousFocus?.focus();};
 const close=()=>{if(typeof dialog.close==='function'&&dialog.open){dialog.close();}dispose();};
 q('.czoc-close').addEventListener('click',close);q('.czoc-done').addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 document.body.append(dialog);
 if(typeof dialog.showModal==='function'){dialog.showModal();}else{dialog.setAttribute('open','');dialog.classList.add('cz-order-fallback');dialog.setAttribute('role','dialog');}
 q('.czoc-done').focus({preventScroll:true});
}

let ordering=false;
checkout.onsubmit=async e=>{
 e.preventDefault();e.stopImmediatePropagation();
 if(!current){open();$('submitMsg').textContent=tr('locked');return}
 if(!client){$('submitMsg').textContent=tr('unconfigured');return}
 if(ordering||!checkout.reportValidity())return;
 ordering=true;submitButton.disabled=true;
 try{
 const session=(await client.auth.getSession()).data.session;
 if(!session?.user||session.user.id!==current?.id){current=null;paint();open();return}
 if(typeof products==='undefined'||!Array.isArray(products)){$('submitMsg').textContent=tr('backend');return}
 const lines=products.filter(p=>cart[p.sku]>0).map(p=>({sku:p.sku,quantity:cart[p.sku]}));if(!lines.length)return;
 const f=checkout.elements;
 const payload={items:lines,name:f.customer_name.value.trim(),contact:f.contact.value.trim(),notes:f.notes.value.trim(),shipping:{country:f.shipping_country.value,city:f.shipping_city.value,region:f.shipping_region.value,address:f.shipping_address.value,postal:f.shipping_postal.value}};
 $('submitMsg').textContent='...';const {data,error}=await client.functions.invoke('place-order',{body:payload});if(error)throw error;if(!data?.success)throw Error(data?.error||'Order not accepted');const confirmedId=data.order_id??data.id;$('submitMsg').textContent=tr('orderok')+(confirmedId!=null?' #'+confirmedId:'');$('submitMsg').style.color='#38734e';for(const line of lines){const n=(cart[line.sku]||0)-line.quantity;if(n>0)cart[line.sku]=n;else delete cart[line.sku]}try{saveCart();checkout.reset();if(typeof showCart==='function')showCart(false);showOrderConfirmation(confirmedId)}catch(uiError){console.warn('Order accepted; confirmation dialog could not open',uiError)}}
 catch(err){$('submitMsg').textContent=tr('backend')+' '+({zh:'未确认收单，请先联系客户服务核对，避免重复提交。',en:'Receipt unconfirmed. Check with support before retrying.',ru:'Заказ не подтверждён. Перед повтором уточните у поддержки.'})[language()];$('submitMsg').style.color='#a44738'}
 finally{ordering=false;unlockWhenReady()}
};
// Older app.js periodically disables button based on cart content. Preserve hard lock until backend and sign-in configured.
const unlockWhenReady=()=>{const backendReady=!!client&&!!current;if(submitButton)submitButton.disabled=ordering||!backendReady||!products.some(p=>cart[p.sku]>0)};
const obs=new MutationObserver(()=>{if(submitButton&&(ordering||!client)&& !submitButton.disabled)submitButton.disabled=true});if(submitButton)obs.observe(submitButton,{attributes:true,attributeFilter:['disabled']});
$('cartItems')&&new MutationObserver(()=>{if(client)unlockWhenReady()}).observe($('cartItems'),{childList:true,subtree:false});
// Allow signed-in checkout only when auth configured and signed in; backend still authenticates request.
if(client){client.auth.onAuthStateChange((event,session)=>{current=session?.user||null;if(event==='PASSWORD_RECOVERY'){mode='recovery';open('recovery')}paint();unlockWhenReady()});client.auth.getUser().then(({data,error})=>{current=error?null:data.user;paint();unlockWhenReady()}).catch(()=>{current=null;paint()});}
window.initProductEnquiries?.(client, () => open());
$('langBtn')?.addEventListener('change',()=>setTimeout(paint,0));
paint();
})();

(()=>{
const t=(z,e,r)=>document.documentElement.lang.startsWith('zh')?z:document.documentElement.lang.startsWith('ru')?r:e;
const f=document.getElementById('cz-oem-enquiry-form'),send=document.getElementById('cz-oem-send');
if(f&&send){
 f.target='_blank';f.rel='noopener';
 const id=document.createElement('input');id.type='hidden';id.name='request_reference';f.append(id);
 const copy=document.createElement('button'),note=document.createElement('p');
 copy.type='button';copy.style.cssText='padding:12px 18px;border:1px solid #baaa90;border-radius:6px;cursor:pointer;background:white;color:#193e35;margin:10px 0';
 note.setAttribute('role','status');send.after(copy,note);
 const sub=f.elements._subject,original=sub.value,source=f.elements.source,src=source.value,body=f.elements.message;
 let last='',busy=false;
 function sync(){
  const visit=/^(工坊到访意向|Workshop request|Визит) · /m.test(body.value);
  const stamp=JSON.stringify([...new FormData(f)].filter(([k])=>!k.startsWith('_')&&!['request_reference','source'].includes(k)).map(([k,v])=>[k,typeof v==='string'?v:[v.name,v.size,v.lastModified]]));
  if(last!==stamp){last=stamp;id.value=(visit?'WS-':'CZ-')+crypto.randomUUID().slice(0,12).toUpperCase()}
  sub.value=(/\bTEST\b/i.test(f.elements.namedItem('name').value)?'TEST · ':'')+(visit?'Caratzon.com · Workshop':original)+' · '+id.value;
  source.value=visit?'02 Workshop':src;
  copy.textContent=t('下载申请副本 TXT','Download request TXT','Скачать заявку TXT');
  note.textContent=id.value+' · '+t('请在新页面完成验证。收到工作人员确认后才算预约成功。','Complete verification in the new tab. Wait for staff confirmation.','Завершите проверку в новой вкладке и дождитесь подтверждения.');
 }
 copy.onclick=()=>{sync();const lines=[sub.value,...[...new FormData(f)].filter(([k,v])=>!k.startsWith('_')&&(typeof v==='string'?v:v.name)).map(([k,v])=>k+' — '+(typeof v==='string'?v:v.name))];const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.download=id.value+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
 f.addEventListener('change',sync);body.addEventListener('input',sync);new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});sync();
 f.addEventListener('submit',e=>{if(e.defaultPrevented)return;if(busy){e.preventDefault();return}sync();busy=true;send.disabled=true;setTimeout(()=>{busy=false;send.disabled=false},15000)});
}
})();
