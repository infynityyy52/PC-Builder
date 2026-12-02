/* ===== v2.2.3 — WORK MODE: coherent client orders, shared saves and catalogue parity ===== */
const WORK_STORAGE_KEY = 'pcBuilder_work_mode_v222';
const WORK_LEGACY_STORAGE_KEY = 'pcBuilder_work_mode_v221';
const WORK_INITIAL_CASH = 500;
const WORK_UTILITY_AMOUNT = 750;
const WORK_MAX_STOCK_PER_ITEM = 10;
const WORK_CUSTOMER_MIN = 2;
const WORK_CUSTOMER_MAX = 5;
let workState = null;
let workToastTimer = null;
let workPurchaseToastTimer = null;
let workSellQuantity = null;
let workCatalogCategory = 'ALL';
let workCatalogSearch = '';

const WORK_CUSTOMERS = [
  {name:'Бабушка Валя',kind:'grandma',intro:'Ох, милок, внучку ноутбук хороший хочу для игрушек, вот тебе деньги, помоги чем сможешь.',success:'Ох спасибо, мальчик, выручил старуху! В следующий раз пирожков тебе принесу!',failure:'Тьфу на тебя, я всем о твоей шарлатанской конторе расскажу!'},
  {name:'Илья',kind:'gamer',intro:'Привет! Мой компьютер уже не вывозит новые игры. Поможешь подобрать нормальную деталь?',success:'Вот теперь другое дело! Спасибо, теперь можно играть без слайд-шоу.',failure:'Ну и сервис… Лучше бы сам разобрался. Больше сюда не приду!'},
  {name:'Марина',kind:'student',intro:'Здравствуйте! Нужен компьютер для учёбы и проектов. Денег немного, поэтому важно уложиться в сумму.',success:'Спасибо большое! Теперь смогу спокойно заниматься и сдавать проекты.',failure:'Жаль, я рассчитывала на помощь. Придётся искать другую мастерскую.'},
  {name:'Сергей Петрович',kind:'office',intro:'Добрый день. На рабочем компьютере начались проблемы. Нужно решить вопрос надёжно и без лишних трат.',success:'Отличная работа. Всё работает, документы открываются. Благодарю.',failure:'Такой результат меня не устраивает. Заказ не принят.'},
  {name:'Даша',kind:'creator',intro:'Привет! Я монтирую видео и иногда играю. Хочу обновить компьютер, но бюджет ограничен.',success:'Ура, это именно то, что мне было нужно! Спасибо!',failure:'Не получилось то, о чём договаривались. Я разочарована.'},
  {name:'Антон',kind:'builder',intro:'Привет. Хочу собрать новый ПК. Вот деньги и требования, подбери совместимые комплектующие.',success:'Сборка выглядит отлично. Спасибо за грамотный подбор!',failure:'Сборка не соответствует требованиям. Заказ не принимаю.'},
  {name:'Олег',kind:'repair',intro:'Здравствуйте. Компьютер стал вести себя странно. Кажется, один компонент пора заменить.',success:'Проверил, всё в порядке. Спасибо за ремонт!',failure:'Проблема осталась. Так дело не пойдёт.'},
  {name:'Кира',kind:'student',intro:'Привет! Помоги обновить мой ПК, пожалуйста. Хочу, чтобы он ещё несколько лет нормально работал.',success:'Класс! Теперь компьютер заметно лучше. Спасибо!',failure:'Это не то обновление, о котором мы договаривались.'}
];
const WORK_REPAIR_CATEGORIES = ['CPU','GPU','RAM','Storage','PSU','Cooling','Motherboard','Case'];
const WORK_WINDOWS_RANK = {
  'windows-xp':1,'windows-vista':2,'windows-7-lite':3,'windows-7-home':4,
  'windows-81-home':5,'windows-10-home':6,'windows-10-pro':7,
  'windows-11-home':8,'windows-11-pro':9,
  'os-windows-xp':1,'os-windows-vista':2,'os-windows-7-lite':3,'os-windows-7-home':4,
  'os-windows-81-home':5,'os-windows-10-home':6,'os-windows-10-pro':7,
  'os-windows-11-home':8,'os-windows-11-pro':9
};
const WORK_BUILD_TEMPLATES = [
  {id:'office',title:'Офисный ПК',parts:{CPU:'cpu-i3-10100',GPU:null,RAM:'ram-ddr4-8',Motherboard:'motherboard-mb-h410-basic',Storage:'storage-ssd-256-sata',PSU:'psu-450',Cooling:'cooling-cooler-stock',Case:'case-case-office',OS:'os-windows-10-home'}},
  {id:'gaming1080',title:'Игровой ПК 1080p',parts:{CPU:'cpu-i5-12400f',GPU:'gpu-rtx-4060',RAM:'ram-ddr4-16',Motherboard:'motherboard-mb-b760-ddr4',Storage:'storage-ssd-1tb-nvme',PSU:'psu-650-bronze',Cooling:'cooling-cooler-tower',Case:'case-case-airflow',OS:'os-windows-11-home'}},
  {id:'gaming1440',title:'Игровой ПК 1440p',parts:{CPU:'cpu-r7-7800x3d',GPU:'gpu-rx-9070',RAM:'ram-ddr5-32',Motherboard:'motherboard-mb-b650',Storage:'storage-ssd-2tb-nvme',PSU:'psu-850-gold',Cooling:'cooling-cooler-dual-tower',Case:'case-case-mesh',OS:'os-windows-11-pro'}}
];

function workEscape(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function workMoney(value){return '$'+formatMoney(Math.round(Number(value)||0));}
function workItem(id){return id?itemById(id):null;}
function workItemCost(item){return Math.max(0,Number(item?.basePrice)||0);}
function workRandom(list){return list[Math.floor(Math.random()*list.length)];}
function workClone(value){return JSON.parse(JSON.stringify(value));}
function workNormalizeState(saved){
  const state={...saved};
  const previousVersion=Number(state.version)||1;
  state.version=4;
  state.cash=Math.max(0,Number(state.cash)||0);
  state.day=Math.max(1,Number(state.day)||1);
  state.completed=Math.max(0,Number(state.completed)||0);
  state.failed=Math.max(0,Number(state.failed)||0);
  state.sequence=Math.max(0,Number(state.sequence)||0);
  state.clients=Array.isArray(state.clients)?state.clients:[];
  // In pre-release saves from the first 2.2.2 build, budgets were already included in the wallet.
  // Mark those clients as funded so loading that save never deposits the same budget twice.
  state.clients.forEach(client=>{if(typeof client.budgetIssued!=='boolean')client.budgetIssued=true;});
  state.inventory=state.inventory&&typeof state.inventory==='object'?state.inventory:{};
  state.stockUnitCost=state.stockUnitCost&&typeof state.stockUnitCost==='object'?state.stockUnitCost:{};
  state.catalogPrices=state.catalogPrices&&typeof state.catalogPrices==='object'?state.catalogPrices:{};
  state.history=Array.isArray(state.history)?state.history.slice(0,12):[];
  state.utilityBill=state.utilityBill||null;
  state.currentClientId=state.currentClientId||null;
  state.gameOver=!!state.gameOver;
  state.reviewingClientId=state.reviewingClientId||null;
  if(previousVersion<4)state.clients.forEach(client=>workRefreshLegacyClientBrief(client));
  return state;
}
function workLoad(){
  try{
    const raw=localStorage.getItem(WORK_STORAGE_KEY);
    if(raw){const saved=JSON.parse(raw);if(saved&&typeof saved==='object'){workState=workNormalizeState(saved);return workState;}}
    const legacyRaw=localStorage.getItem(WORK_LEGACY_STORAGE_KEY);
    if(legacyRaw){
      const old=JSON.parse(legacyRaw);
      // The former one-customer economy is incompatible with the multi-client day system.
      // Carry the old journal forward, but start the new career with the requested $500 capital.
      workState=workNewState(true);
      workState.completed=Math.max(0,Number(old.completed)||0);
      workState.failed=Math.max(0,Number(old.failed)||0);
      workState.history=[...(Array.isArray(old.history)?old.history.slice(0,8):[]),...workState.history].slice(0,12);
      workAddHistory('Система мастерской обновлена: новое прохождение начинается с капитала $500 и очереди клиентов.','neutral');
      workSave();
      return workState;
    }
  }catch{}
  return workNewState(false);
}
function workSave(){if(!workState)return;try{localStorage.setItem(WORK_STORAGE_KEY,JSON.stringify(workState));}catch{workSetFeedback('Не удалось сохранить прогресс: хранилище браузера заполнено.','error');}}
function workWindowsRank(item){
  if(!item)return 0;
  const raw=`${item.id||''} ${item.name||''}`.toLowerCase().replace(/[._-]+/g,' ');
  if(/windows\s*xp/.test(raw))return 1;
  if(/windows\s*vista/.test(raw))return 2;
  if(/windows\s*7/.test(raw))return /lite/.test(raw)?3:4;
  if(/windows\s*8\.?1|windows\s*81/.test(raw))return 5;
  if(/windows\s*10/.test(raw))return /pro/.test(raw)?7:6;
  if(/windows\s*11/.test(raw))return /pro/.test(raw)?9:8;
  return 0;
}
function workIntroForOrder(persona,type,category,template){
  const part=CATEGORY_LABELS[category]||category||'компьютер';
  const lines={
    grandma:{
      repair:`Ох, милок, мой компьютер сломался: похоже, подвёл компонент «${part}». Вот деньги, помоги чем сможешь.`,
      upgrade:`Ох, милок, мой компьютер уже не справляется. Хочу обновить «${part}», вот деньги, подбери что-нибудь получше.`,
      os:'Ох, милок, помоги с Windows на моём компьютере, а то программы уже капризничают. Вот деньги.',
      build:'Ох, милок, внучку хороший компьютер для игрушек хочу. Вот тебе деньги, собери что-нибудь путное.'
    },
    gamer:{repair:`Привет! У меня отказал компонент «${part}». Нужна замена, чтобы снова нормально играть.`,upgrade:`Привет! Хочу прокачать свой ПК: пора обновить «${part}».`,os:'Привет! Переустанови Windows на моём игровом ПК, пожалуйста.',build:'Привет! Хочу новый игровой ПК. Вот бюджет и требования, собери мощную машину.'},
    student:{repair:`Здравствуйте! В компьютере сломался компонент «${part}». Помогите заменить его в рамках бюджета.`,upgrade:`Здравствуйте! Хочу обновить «${part}» в своём компьютере для учёбы и проектов.`,os:'Здравствуйте! Нужно переустановить Windows на моём компьютере для учебных программ.',build:'Здравствуйте! Нужен недорогой компьютер для учёбы. Помогите собрать его в рамках бюджета.'},
    office:{repair:`Добрый день. В рабочем компьютере неисправен компонент «${part}». Нужна надёжная замена.`,upgrade:`Добрый день. Прошу обновить «${part}» в рабочем компьютере.`,os:'Добрый день. На рабочем компьютере нужно переустановить Windows.',build:'Добрый день. Нужен новый офисный компьютер. Прошу собрать надёжную конфигурацию.'},
    creator:{repair:`Привет! У меня вышел из строя компонент «${part}». Помоги подобрать замену.`,upgrade:`Привет! Для монтажа и игр хочу обновить «${part}».`,os:'Привет! Нужно переустановить Windows, чтобы программы для работы запускались нормально.',build:'Привет! Хочу собрать новый ПК для монтажа видео и игр. Вот бюджет.'},
    builder:{repair:`Привет. В моём компьютере неисправен компонент «${part}». Подбери совместимую замену.`,upgrade:`Привет. Хочу обновить «${part}» в своей системе. Нужна совместимая деталь.`,os:'Привет. Переустанови Windows на моём компьютере.',build:`Привет. Нужен готовый компьютер «${template?.title||'по требованиям'}». Подбери комплектующие.`},
    repair:{repair:`Здравствуйте. В компьютере сломался компонент «${part}». Нужна рабочая замена.`,upgrade:`Здравствуйте. Хочу улучшить компьютер заменой категории «${part}».`,os:'Здравствуйте. Требуется переустановка Windows на компьютере.',build:'Здравствуйте. Нужна новая совместимая сборка компьютера.'}
  };
  return lines[persona.kind]?.[type]||lines.repair[type]||'Здравствуйте! Помогите, пожалуйста, с компьютером.';
}
function workRefreshLegacyClientBrief(client){
  if(!client||!client.type)return;
  const template=WORK_BUILD_TEMPLATES.find(entry=>entry.id===client.templateId)||WORK_BUILD_TEMPLATES[0];
  client.intro=workIntroForOrder({kind:client.personaKind||'repair'},client.type,client.category,template);
  if(client.type==='repair'||client.type==='upgrade'){
    const target=workItem(client.targetId);
    if(target&&Number(target.performance)>0)client.minPerformance=Math.floor(Number(target.performance));
  }
  if(client.type==='repair'){
    client.request=`В моём компьютере неисправен компонент «${CATEGORY_LABELS[client.category]||client.category}». Замени его на рабочую деталь с производительностью не ниже ${Number(client.minPerformance)||1}.`;
    client.provided=`Клиент привёз свой ПК «${template.title}». Компонент ${CATEGORY_LABELS[client.category]||client.category} неисправен; этот слот необходимо восстановить.`;
  }else if(client.type==='upgrade'){
    client.request=`Хочу обновить свой компьютер: нынешняя категория «${CATEGORY_LABELS[client.category]||client.category}» уже не справляется. Подбери совместимую замену с производительностью не ниже ${Number(client.minPerformance)||1}.`;
    client.provided=`Клиент привёз свой ПК «${template.title}». Компьютер и остальные комплектующие остаются у клиента; нужно заменить только указанную категорию.`;
  }else if(client.type==='os'){
    const requested=workItem(client.targetId);
    client.minOsRank=Number(client.minOsRank)||workWindowsRank(requested)||8;
    client.request=`Пожалуйста, переустанови Windows. Нужна версия не ниже ${requested?.name||'Windows 11 Home'}, чтобы программы нормально работали.`;
    client.provided=`Клиент привёз свой ПК «${template.title}». Все комплектующие остаются у клиента; нужно проверить и при необходимости обновить только Windows.`;
  }else if(client.type==='build'){
    client.request=`Хочу получить готовый компьютер: «${template.title}». Подбери и установи все необходимые совместимые комплектующие, уложившись в мой бюджет.`;
    client.provided='Клиент предоставил бюджет. Компьютера для этого заказа пока нет: его нужно собрать с нуля.';
  }
}
function workMakeNewClient(){
  const persona=workRandom(WORK_CUSTOMERS);
  let typeRoll=Math.random();
  let type=typeRoll<.34?'repair':typeRoll<.55?'upgrade':typeRoll<.72?'os':'build';
  let template=workRandom(WORK_BUILD_TEMPLATES);
  let clientBuild=(type==='build')?{}:{...template.parts};
  let category=null,targetId=null,minPerformance=0,minOsRank=0,targetParts=null,brokenPartName='';
  if(type==='repair'||type==='upgrade'){
    const preferred=type==='upgrade'?['CPU','GPU','RAM','Storage']:WORK_REPAIR_CATEGORIES;
    category=workRandom(preferred);
    if(category==='GPU'&&!clientBuild.GPU){
      // An Office template may use only iGPU. GPU repair/upgrade orders need a real
      // installed discrete GPU to replace, so choose a client PC that has one.
      const gpuTemplates=WORK_BUILD_TEMPLATES.filter(entry=>entry.parts.GPU);
      template=workRandom(gpuTemplates);clientBuild={...template.parts};
    }
    const current=workItem(clientBuild[category]);
    brokenPartName=current?.name||'';
    const pool=SHOP.filter(item=>item.category===category&&!item.starter&&!item.legacy&&!item.hardcoreOnly&&Number(item.basePrice)>0);
    const better=pool.filter(item=>(Number(item.performance)||0)>(Number(current?.performance)||0));
    const eligible=type==='upgrade'?better:pool;
    const compatibleEligible=eligible.filter(candidate=>{
      if(typeof practiceCompatibility!=='function')return true;
      const testBuild={...clientBuild,[category]:candidate.id};
      return !(practiceCompatibility(testBuild).issues||[]).length;
    });
    // Never generate a task from an incompatible fallback candidate. Switch to a full build instead.
    if(!compatibleEligible.length){type='build';category=null;clientBuild={};}
    else{
      targetId=workRandom(compatibleEligible).id;
      const chosen=workItem(targetId);
      // The selected target itself must satisfy the acceptance threshold; do not
      // generate an impossible order whose threshold is higher than its chosen part.
      minPerformance=Math.max(1,Math.floor(Number(chosen?.performance)||1));
      if(type==='repair')clientBuild[category]=null;
    }
  }
  if(type==='os'){
    category='OS';
    // A customer may already own a newer Windows version. The acceptance check compares the final OS,
    // and an already-satisfied installation must be deliverable without forcing an unnecessary purchase.
    clientBuild.OS=clientBuild.OS||'os-windows-10-home';
    const osPool=['os-windows-10-home','os-windows-10-pro','os-windows-11-home','os-windows-11-pro'].map(workItem).filter(Boolean);
    // The requested minimum is independent of the customer's current OS. A newer
    // installed edition (for example Windows 11 Pro) must pass a Windows 11 Home minimum.
    const target=workRandom(osPool);
    targetId=target?.id||clientBuild.OS;
    minOsRank=WORK_WINDOWS_RANK[targetId]||workWindowsRank(target)||8;
  }
  if(type==='build'){
    targetParts={...template.parts};
    category='ALL';
  }
  const target=workItem(targetId);
  let baseBudget=0;
  if(type==='repair')baseBudget=workItemCost(target)*1.38;
  else if(type==='upgrade')baseBudget=workItemCost(target)*1.65;
  else if(type==='os')baseBudget=workItemCost(target)*1.45;
  else baseBudget=Object.values(targetParts||{}).reduce((sum,id)=>sum+workItemCost(workItem(id)),0)*1.42;
  const budget=Math.max(250,Math.ceil(baseBudget/25)*25);
  const intro=workIntroForOrder(persona,type,category,template);
  let request='';
  if(type==='repair')request=`В моём компьютере неисправен компонент «${brokenPartName||CATEGORY_LABELS[category]||category}». Замени его на рабочую деталь с производительностью не ниже ${minPerformance}.`;
  if(type==='upgrade')request=`Хочу обновить свой компьютер: нынешняя категория «${CATEGORY_LABELS[category]||category}» уже не справляется. Подбери совместимую замену с производительностью не ниже ${minPerformance}.`;
  if(type==='os')request=`Пожалуйста, переустанови Windows. Нужна версия не ниже ${workItem(targetId)?.name||'Windows 11 Home'}, чтобы программы нормально работали.`;
  if(type==='build')request=`Хочу получить готовый компьютер: «${template.title}». Подбери и установи все необходимые совместимые комплектующие, уложившись в мой бюджет.`;
  const provided=type==='build'?'Клиент предоставил бюджет. Компьютера для этого заказа пока нет: его нужно собрать с нуля.':type==='repair'?`Клиент привёз свой ПК «${template.title}». Компонент ${brokenPartName||CATEGORY_LABELS[category]||category} неисправен; в компьютере клиента этот слот оставлен пустым.`:`Клиент привёз свой ПК «${template.title}». Компьютер и остальные комплектующие остаются у клиента; менять нужно только то, что указано в запросе.`;
  const title=type==='repair'?`Ремонт: ${CATEGORY_LABELS[category]||category}`:type==='upgrade'?`Апгрейд: ${CATEGORY_LABELS[category]||category}`:type==='os'?'Переустановка Windows':`Сборка: ${template.title}`;
  return {id:++workState.sequence,customer:persona.name,personaKind:persona.kind,intro,successLine:null,failureLine:null,
    type,category,targetId,minPerformance,minOsRank,targetParts,clientBuild,installedByPlayer:{},budget,spent:0,budgetIssued:false,title,
    request,provided,templateId:template.id,status:'waiting',createdAt:Date.now()};
}
function workNewState(createDay=true){
  workState={version:4,cash:WORK_INITIAL_CASH,day:1,completed:0,failed:0,sequence:0,clients:[],currentClientId:null,reviewingClientId:null,
    inventory:{},stockUnitCost:{},catalogPrices:{},utilityBill:null,history:[],gameOver:false,gameOverText:'',dayTarget:0};
  if(createDay)workCreateDay();
  workSave();
  return workState;
}
function workCreateDay(){
  if(!workState||workState.gameOver)return;
  workState.dayTarget=2+Math.floor(Math.random()*4);
  workState.clients=[];
  workState.currentClientId=null;
  if(workState.day%3===0){workState.utilityBill={amount:WORK_UTILITY_AMOUNT,day:workState.day};}
  for(let i=0;i<workState.dayTarget;i++){
    const client=workMakeNewClient();
    workState.clients.push(client);
  }
  workState.clients.sort((a,b)=>a.id-b.id);
  workState.currentClientId=workState.clients[0]?.id||null;
  workAddHistory(`Начался день ${workState.day}. Сегодня клиентов: ${workState.dayTarget}.`,'neutral');
  workSave();
}
function workAddHistory(text,kind='neutral'){if(!workState)return;workState.history.unshift({text,kind,day:workState.day});workState.history=workState.history.slice(0,12);}
function workCurrentClient(){return workState?.clients.find(client=>client.id===workState.currentClientId)||null;}
function workReviewClient(){return workState?.clients.find(client=>client.id===workState.reviewingClientId)||null;}
function workSetFeedback(message,kind='neutral',dialogue=''){
  const el=$('workResultToast');if(!el)return;
  const text=el.querySelector('[data-work-toast-text]');if(text)text.textContent=dialogue||message;
  el.className=`work-result-toast ${kind} show`;
  if(workToastTimer)clearTimeout(workToastTimer);
  workToastTimer=setTimeout(()=>{el.classList.remove('show');},4400);
}
function workSetClient(clientId){
  const client=workState?.clients.find(item=>item.id===Number(clientId));
  if(!client||client.status!=='waiting')return;
  workState.currentClientId=client.id;workSave();workRender();
}
function workRenderClientList(){
  const host=$('workClientList');if(!host||!workState)return;
  const pending=workState.clients.filter(client=>client.status==='waiting');
  const count=$('workClientCount');if(count)count.textContent=String(pending.length);
  host.innerHTML=pending.length?pending.map(client=>{
    const active=client.id===workState.currentClientId;
    const typeLabel=client.type==='repair'?'Ремонт':client.type==='upgrade'?'Апгрейд':client.type==='os'?'Windows':'Сборка';
    return `<article class="work-client-card${active?' active':''}"><div class="work-client-card-top"><b>${workEscape(client.customer)}</b><span>${workEscape(typeLabel)}</span></div><p>${workEscape(client.request)}</p><small>Бюджет: <b>${workMoney(client.budget)}</b></small><div class="work-client-card-actions"><button type="button" class="small primary" data-work-review="${client.id}">Рассмотреть</button><button type="button" class="small danger" data-work-refuse="${client.id}">Отказаться</button></div></article>`;
  }).join(''):'<div class="work-client-empty">Все клиенты сегодняшнего дня обслужены. День завершён.</div>';
}
function workRenderStats(){
  if(!workState)return;
  const set=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
  set('workWallet',workMoney(workState.cash));set('workDay',String(workState.day));
  const pending=workState.clients.filter(client=>client.status==='waiting').length;
  set('workDayProgress',`${workState.dayTarget-pending} / ${workState.dayTarget}`);
  set('workCompleted',`${workState.completed} выполнено · ${workState.failed} провалено`);
  set('workUtilityStatus',workState.utilityBill?'СЧЁТ ОЖИДАЕТ ОПЛАТЫ':'Оплачено');
  const utilityStatus=$('workUtilityStatus');if(utilityStatus)utilityStatus.classList.toggle('due',!!workState.utilityBill);
  set('workUtilityText',workState.utilityBill?`Счёт ${workMoney(workState.utilityBill.amount)} за день ${workState.utilityBill.day}. Оплати до завершения дня.`:'Коммунальный счёт появляется в начале каждого третьего дня.');
  const pay=$('workPayUtilityBtn');if(pay){pay.disabled=!workState.utilityBill;pay.textContent=workState.utilityBill?'Оплатить '+workMoney(workState.utilityBill.amount):'Нет неоплаченных счетов';}
  const history=$('workHistory');if(history)history.innerHTML=workState.history.length?workState.history.map(entry=>`<div class="work-history-entry ${workEscape(entry.kind)}"><small>День ${entry.day}</small><span>${workEscape(entry.text)}</span></div>`).join(''):'Пока заказов нет.';
}
function workRender(){
  if(!workState)return;
  const client=workCurrentClient();
  const pending=workState.clients.filter(item=>item.status==='waiting').length;
  const title=$('workActiveClientTitle'),brief=$('workActiveClientBrief'),status=$('workActiveClientStatus');
  if(title)title.textContent=client?client.customer:'Сегодняшние клиенты обслужены';
  if(brief)brief.textContent=client?client.intro:'Все заказы на сегодня закрыты. День будет завершён автоматически.';
  if(status)status.textContent=client?`${client.title} · ${workMoney(client.budget)}`:'Ожидание нового дня';
  const dayStatus=$('workDayStatus');if(dayStatus)dayStatus.textContent=`Осталось клиентов: ${pending}`;
  workRenderClientList();workRenderStats();
}
function workOpenClientModal(clientId){
  const client=workState?.clients.find(item=>item.id===Number(clientId));if(!client||client.status!=='waiting')return;
  workState.currentClientId=client.id;workState.reviewingClientId=client.id;
  // Client funds enter the workshop wallet only when the player accepts the order for review.
  if(!client.budgetIssued){workState.cash+=Number(client.budget)||0;client.budgetIssued=true;workAddHistory(`${client.customer} передал бюджет заказа: ${workMoney(client.budget)}.`,'neutral');}
  const modal=$('workClientModal');if(!modal)return;
  const set=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
  set('workClientModalName',client.customer);set('workClientDialogue',client.intro);set('workClientRequest',client.request);set('workClientProvided',client.provided);set('workClientBudget',`${workMoney(client.budget)} · бюджет заказа`);
  const req=$('workClientRequirements');if(req){
    const currentOsId=client.installedByPlayer?.OS||client.clientBuild?.OS;
    const currentOs=workItem(currentOsId);
    const osAlreadyOk=client.type==='os'&&currentOs&&workWindowsRank(currentOs)>=Number(client.minOsRank||1);
    const description=client.type==='build'?`Нужно собрать все обязательные комплектующие. Бюджет: ${workMoney(client.budget)}. Совместимость обязательна.`:
      client.type==='os'?(osAlreadyOk?`Текущая система ${currentOs.name} уже соответствует условию. Можно сдать заказ без изменений. Минимум: ${workItem(client.targetId)?.name||'требуемая версия'}.`:`Установить Windows не ниже ${workItem(client.targetId)?.name||'требуемой версии'}.`):
      `Заменить ${CATEGORY_LABELS[client.category]||client.category} на деталь с производительностью не ниже ${client.minPerformance}.`;
    req.textContent=description;
  }
  workRenderClientBuild(client);
  modal.classList.remove('hidden');modal.setAttribute('aria-hidden','false');
  workSave();workRender();
}
function workRenderClientBuild(client){
  const host=$('workClientBuild');if(!host)return;
  const parts=client.clientBuild||{};
  host.innerHTML=`<div class="work-client-build-grid">${PRACTICE_CATEGORIES.map(category=>{
    const id=parts[category],item=workItem(id),installed=!!client.installedByPlayer?.[category];
    return `<div class="work-client-build-part"><span>${workEscape(CATEGORY_LABELS[category]||category)}</span><b>${item?workEscape(item.name):(category==='GPU'?'Не установлена':'Не выбрано')}</b>${installed?'<small>✓ Установлено из склада</small>':''}</div>`;
  }).join('')}</div>`;
}
function workCloseModal(id){const modal=$(id);if(modal){modal.classList.add('hidden');modal.setAttribute('aria-hidden','true');}if(id==='workClientModal'&&workState){workState.reviewingClientId=null;workSave();}}
function workOpenModal(id){const modal=$(id);if(modal){modal.classList.remove('hidden');modal.setAttribute('aria-hidden','false');}}
function workCatalogPrice(item){
  if(!item||!workState)return 0;
  if(!Number.isFinite(Number(workState.catalogPrices[item.id])))workState.catalogPrices[item.id]=Math.max(1,Math.round(workItemCost(item)*(0.70+Math.random()*1.10)/5)*5);
  return Number(workState.catalogPrices[item.id]);
}
function workOpenCatalog(){
  if(!workState)return;
  workCatalogCategory='ALL';workCatalogSearch='';
  const search=$('workCatalogSearch');if(search)search.value='';
  workRenderCatalog();workOpenModal('workCatalogModal');
}
function workRenderCatalog(){
  const host=$('workCatalogItems');if(!host)return;
  const query=workCatalogSearch.trim().toLowerCase();
  const catalogOrder=workCatalogCategory==='ALL'
    ? CATEGORIES.flatMap(category=>typeof orderedNormalItems==='function'?orderedNormalItems(category):SHOP.filter(item=>item.category===category))
    : (typeof orderedNormalItems==='function'?orderedNormalItems(workCatalogCategory):SHOP.filter(item=>item.category===workCatalogCategory));
  const items=catalogOrder
    .filter(item=>!item.starter&&!item.legacy&&!item.hardcoreOnly&&Number(item.basePrice)>0)
    .filter(item=>!query||`${item.name} ${item.category} ${item.id}`.toLowerCase().includes(query));
  host.innerHTML=items.map(item=>{
    const count=Math.max(0,Number(workState.inventory[item.id])||0),available=Math.max(0,WORK_MAX_STOCK_PER_ITEM-count),price=workCatalogPrice(item);
    return `<article class="work-catalog-card"><div><b>${workEscape(item.name)}</b><small>${workEscape(CATEGORY_LABELS[item.category]||item.category)} · База ${workMoney(workItemCost(item))}</small><strong>${workMoney(price)} <em>${price>=workItemCost(item)?'+':''}${Math.round((price/Math.max(1,workItemCost(item))-1)*100)}%</em></strong></div><div class="work-catalog-buy-row"><label>Кол-во <input type="number" min="1" max="${Math.max(1,available)}" value="1" data-work-buy-qty="${workEscape(item.id)}" ${available<=0?'disabled':''}></label><button type="button" class="primary small" data-work-buy="${workEscape(item.id)}" ${available<=0?'disabled':''}>Купить</button></div><small class="work-catalog-stock">На складе: ${count}/${WORK_MAX_STOCK_PER_ITEM}${available<=0?' · Лимит достигнут':''}</small></article>`;
  }).join('')||'<div class="work-client-empty">Ничего не найдено.</div>';
  const categories=$('workCatalogCategories');if(categories)categories.querySelectorAll('[data-work-catalog-category]').forEach(btn=>btn.classList.toggle('active',btn.dataset.workCatalogCategory===workCatalogCategory));
  workSave();
}
function workBuyItem(itemId,qty){
  const item=workItem(itemId);if(!item)return false;
  const count=Math.max(1,Math.floor(Number(qty)||1));
  const stock=Math.max(0,Number(workState.inventory[itemId])||0);
  if(stock+count>WORK_MAX_STOCK_PER_ITEM){workSetFeedback(`Нельзя хранить больше ${WORK_MAX_STOCK_PER_ITEM} экземпляров одной детали.`,'error');return false;}
  const unit=workCatalogPrice(item),total=unit*count;
  if(total>workState.cash){workSetFeedback(`Не хватает денег. Нужно ${workMoney(total)}, доступно ${workMoney(workState.cash)}.`,'error');return false;}
  const previousCost=Number(workState.stockUnitCost[itemId])||unit;
  workState.stockUnitCost[itemId]=stock?((previousCost*stock)+(unit*count))/(stock+count):unit;
  workState.inventory[itemId]=stock+count;workState.cash-=total;
  workAddHistory(`Закупка: ${item.name} ×${count} за ${workMoney(total)}.`,'neutral');
  workSave();workRenderStats();workRenderCatalog();workRenderWarehouse();
  workShowPurchaseToast(item,count,total);
  return true;
}
function workShowPurchaseToast(item,count,total){
  const name=$('workPurchaseToastName'),cost=$('workPurchaseToastCost');if(name)name.textContent=`${item.name}${count>1?' ×'+count:''}`;if(cost)cost.textContent=`Списано ${workMoney(total)}`;
  workOpenModal('workPurchaseToastModal');
  if(workPurchaseToastTimer)clearTimeout(workPurchaseToastTimer);
  workPurchaseToastTimer=setTimeout(()=>workCloseModal('workPurchaseToastModal'),3000);
}
function workRenderWarehouse(){
  const host=$('workWarehouseItems');if(!host)return;
  const entries=Object.entries(workState.inventory||{}).filter(([,count])=>Number(count)>0).map(([id,count])=>({item:workItem(id),count:Number(count)})).filter(entry=>entry.item).sort((a,b)=>a.item.name.localeCompare(b.item.name));
  host.innerHTML=entries.length?entries.map(({item,count})=>{
    const unit=Number(workState.stockUnitCost[item.id])||workCatalogPrice(item),sell=Math.floor(unit*.70);
    return `<article class="work-stock-card"><div><b>${workEscape(item.name)} <span>(х${count})</span></b><small>${workEscape(CATEGORY_LABELS[item.category]||item.category)} · Закупка ${workMoney(unit)} / шт.</small><strong>Продажа: ${workMoney(sell)} / шт. · За всё: ${workMoney(sell*count)}</strong></div><div class="work-stock-actions"><button type="button" class="small danger" data-work-sell="${workEscape(item.id)}">Продать</button><button type="button" class="small primary" data-work-install="${workEscape(item.id)}" ${!workReviewClient()?'disabled':''}>Установить</button></div></article>`;
  }).join(''):'<div class="work-client-empty">Склад пока пуст. Открой каталог и закупи комплектующие.</div>';
}
function workOpenWarehouse(){workRenderWarehouse();workOpenModal('workWarehouseModal');}
function workOpenSellDialog(itemId){
  const item=workItem(itemId),count=Math.max(0,Number(workState.inventory[itemId])||0);if(!item||count<=0)return;
  const unit=Math.floor((Number(workState.stockUnitCost[itemId])||workCatalogPrice(item))*.70);
  workSellQuantity={itemId,count,unit};
  const name=$('workSellItemName'),unitEl=$('workSellUnitPrice'),allEl=$('workSellAllPrice'),custom=$('workSellCustomQty');
  if(name)name.textContent=item.name;if(unitEl)unitEl.textContent=workMoney(unit);if(allEl)allEl.textContent=workMoney(unit*count);
  if(custom){custom.value='1';custom.max=String(count);}
  const customTotal=$('workSellCustomTotal');if(customTotal)customTotal.textContent=workMoney(unit);
  const customWrap=$('workSellCustomWrap');if(customWrap)customWrap.classList.add('hidden');
  const actions=$('workSellActions');if(actions){actions.querySelector('[data-work-sell-all]')?.classList.toggle('hidden',count<=1);actions.querySelector('[data-work-sell-one]')?.classList.toggle('hidden',false);if(count<=1){const one=actions.querySelector('[data-work-sell-one]');if(one)one.textContent='Продать';}else{const one=actions.querySelector('[data-work-sell-one]');if(one)one.textContent='Только одну';}actions.querySelector('[data-work-sell-custom]')?.classList.toggle('hidden',count<=1);}
  workOpenModal('workSellModal');
}
function workConfirmSell(qty){
  if(!workSellQuantity)return false;
  const {itemId,count,unit}=workSellQuantity;const amount=Math.max(1,Math.min(count,Math.floor(Number(qty)||1)));
  const actual=Math.min(count,Number(workState.inventory[itemId])||0);if(!actual)return false;
  const sold=Math.min(amount,actual),income=sold*unit;
  workState.inventory[itemId]=actual-sold;if(workState.inventory[itemId]<=0)delete workState.inventory[itemId];
  workState.cash+=income;workAddHistory(`Продажа со склада: ${workItem(itemId)?.name} ×${sold}, получено ${workMoney(income)}.`,'success');
  workSellQuantity=null;workCloseModal('workSellModal');workSave();workRenderStats();workRenderWarehouse();
  workSetFeedback(`Продано ${sold} шт. Получено ${workMoney(income)}.`,'success');return true;
}
function workInstallItem(itemId){
  const item=workItem(itemId),client=workReviewClient();if(!item||!client)return false;
  const count=Math.max(0,Number(workState.inventory[itemId])||0);if(count<=0){workSetFeedback('Этой детали нет на складе.','error');return false;}
  const category=item.category;
  if(client.type!=='build'&&category!==client.category){workSetFeedback(`Для этого заказа нужна категория ${CATEGORY_LABELS[client.category]||client.category}.`,'error');return false;}
  if(client.type==='build'&&!PRACTICE_CATEGORIES.includes(category)){workSetFeedback('Эту категорию нельзя установить в сборку.','error');return false;}
  const previous=client.installedByPlayer?.[category];
  if(previous&&previous!==itemId){workState.inventory[previous]=(Number(workState.inventory[previous])||0)+1;client.spent=Math.max(0,client.spent-(Number(workState.stockUnitCost[previous])||workCatalogPrice(workItem(previous))));}
  client.clientBuild=client.clientBuild||{};client.clientBuild[category]=itemId;client.installedByPlayer=client.installedByPlayer||{};client.installedByPlayer[category]=itemId;
  workState.inventory[itemId]=count-1;if(workState.inventory[itemId]<=0)delete workState.inventory[itemId];
  const itemCost=Number(workState.stockUnitCost[itemId])||workCatalogPrice(item);client.spent+=itemCost;
  workCloseModal('workWarehouseModal');workRenderClientBuild(client);workRenderWarehouse();workSave();
  workSetFeedback(`${item.name} установлен в компьютер клиента.`,'success');return true;
}
function workOpenSaveSlots(){
  if(typeof openWorkSaveModal==='function')openWorkSaveModal();
  else workSetFeedback('Общее меню сохранений пока недоступно.','error');
}
function workLoadSharedSnapshot(snapshot){
  if(!snapshot||typeof snapshot!=='object')return false;
  workState=workNormalizeState(workClone(snapshot));
  workState.reviewingClientId=null;
  workState.currentClientId=workState.clients.find(client=>client.status==='waiting')?.id||null;
  workSave();
  return true;
}
function workCustomerDialogue(client,outcome){
  if(client.personaKind==='grandma')return outcome==='success'?'Ох спасибо мальчик, выручил старуху, в следующий раз пирожков тебе принесу!':'Тьфу на тебя, я всем о твоей шарлатанской конторе расскажу!';
  const success=['Отличная работа, всё именно так, как я просил. Спасибо!','Вот теперь компьютер работает как надо. Благодарю!','Супер, уложились в бюджет. Буду советовать вашу мастерскую!'];
  const failure=['Это не то, о чём мы договаривались. Заказ не принят.','Не получилось. Придётся обратиться в другую мастерскую.','Я рассчитывал на другой результат. Очень жаль.'];
  return workRandom(outcome==='success'?success:failure);
}
function workValidateClient(client){
  if(!client)return {ok:false,message:'Клиент не найден.'};
  const build=client.clientBuild||{};
  if(client.type==='repair'||client.type==='upgrade'){
    const installed=client.installedByPlayer?.[client.category],item=workItem(installed);
    if(!item)return {ok:false,message:`Не установлена новая деталь в категорию ${CATEGORY_LABELS[client.category]||client.category}.`};
    if(client.minPerformance>0&&(Number(item.performance)||0)<client.minPerformance)return {ok:false,message:`Производительность ${item.name} недостаточна. Требуется не ниже ${client.minPerformance}.`};
    if(client.spent>client.budget)return {ok:false,message:'На заказ потрачено больше бюджета клиента.'};
    const compat=practiceCompatibility(build);if(compat.issues?.length)return {ok:false,message:compat.issues.join(' ')};
    return {ok:true};
  }
  if(client.type==='os'){
    const finalOsId=client.installedByPlayer?.OS||client.clientBuild?.OS;
    const finalOs=workItem(finalOsId);
    const finalRank=workWindowsRank(finalOs);
    if(!finalOs||finalRank<Number(client.minOsRank||1))return {ok:false,message:`Нужна Windows не ниже ${workItem(client.targetId)?.name||'указанной версии'}. Сейчас установлена ${finalOs?.name||'неизвестная ОС'}.`};
    if(client.spent>client.budget)return {ok:false,message:'На заказ потрачено больше бюджета клиента.'};
    return {ok:true};
  }
  const required=PRACTICE_CATEGORIES.filter(category=>category!=='GPU');
  const missing=required.filter(category=>!build[category]);
  if(missing.length)return {ok:false,message:`Не хватает деталей: ${missing.map(category=>CATEGORY_LABELS[category]||category).join(', ')}.`};
  const cpu=workItem(build.CPU),gpu=workItem(build.GPU);
  const hasIGpu=typeof practiceIntegratedGraphicsScore==='function'&&Number(practiceIntegratedGraphicsScore(cpu))>0;
  if(!gpu&&!hasIGpu)return {ok:false,message:'Для этой сборки нужна рабочая видеокарта или процессор со встроенной графикой.'};
  const compatibility=practiceCompatibility(build);
  if(compatibility.issues?.length)return {ok:false,message:compatibility.issues.join(' ')};
  const items=Object.values(build).filter(Boolean).map(workItem).filter(Boolean);
  const power=items.reduce((sum,item)=>sum+(Number(item.performance)||0),0);
  const targetPower=Object.values(client.targetParts||{}).filter(Boolean).reduce((sum,id)=>sum+(Number(workItem(id)?.performance)||0),0);
  if(power<targetPower*.82)return {ok:false,message:`Мощность сборки ${power}, требуется примерно ${Math.floor(targetPower*.82)}.`};
  if(client.spent>client.budget)return {ok:false,message:'На заказ потрачено больше бюджета клиента.'};
  return {ok:true};
}
function workResolveSuccess(client){
  if(!client||client.status!=='waiting')return false;
  const gotTip=Math.random()<.10,tip=gotTip?Math.ceil(client.budget*.20):0;
  workState.cash+=tip;client.status='completed';client.closedAt=Date.now();workState.completed++;
  const dialogue=workCustomerDialogue(client,'success');
  workAddHistory(`✅ ${client.customer}: ${client.title}. ${gotTip?`Чаевые ${workMoney(tip)}.`:'Без чаевых.'}`,'success');
  workState.reviewingClientId=null;workState.currentClientId=workState.clients.find(item=>item.status==='waiting'&&item.id!==client.id)?.id||null;workCloseModal('workClientModal');workRender();workSetFeedback(dialogue,'success',dialogue);
  if(tip)workSetFeedback(`${dialogue} Чаевые: ${workMoney(tip)}.`,'success',`${dialogue} Чаевые: ${workMoney(tip)}.`);
  workCheckDayComplete();workSave();return true;
}
function workFailClient(client,reason='Заказ провален.'){
  if(!client||client.status!=='waiting')return false;
  const remaining=Math.max(0,Number(client.budget)-Number(client.spent||0));
  const extra=Math.ceil(remaining*.50),fine=remaining+extra,charged=Math.min(workState.cash,fine);
  workState.cash=Math.max(0,workState.cash-charged);client.status='failed';client.closedAt=Date.now();workState.failed++;
  const dialogue=workCustomerDialogue(client,'failure');
  workAddHistory(`❌ ${client.customer}: ${client.title}. ${reason} Штраф ${workMoney(charged)} из ${workMoney(fine)}.`,'error');
  workState.reviewingClientId=null;workState.currentClientId=workState.clients.find(item=>item.status==='waiting'&&item.id!==client.id)?.id||null;workCloseModal('workClientModal');workRender();
  document.body.classList.remove('work-fail-shake');void document.body.offsetWidth;document.body.classList.add('work-fail-shake');setTimeout(()=>document.body.classList.remove('work-fail-shake'),850);
  workSetFeedback(`${dialogue} Списано ${workMoney(charged)}: остаток бюджета ${workMoney(remaining)} + штраф ${workMoney(extra)}.`,'error',`${dialogue} Списано ${workMoney(charged)}: остаток ${workMoney(remaining)} + штраф ${workMoney(extra)}.`);
  workCheckDayComplete();workSave();return true;
}
function workDeliverClient(){
  const client=workReviewClient();if(!client)return false;
  const validation=workValidateClient(client);
  if(!validation.ok){workFailClient(client,validation.message);return false;}
  return workResolveSuccess(client);
}
function workRefuseClient(clientId){
  const client=workState?.clients.find(item=>item.id===Number(clientId));
  if(!client||client.status!=='waiting')return;
  workFailClient(client,'Клиенту отказали в обслуживании.');
}
function workCheckDayComplete(){
  if(!workState||workState.gameOver)return;
  const pending=workState.clients.some(client=>client.status==='waiting');
  if(pending)return;
  if(workState.utilityBill){workGameOver('День закончился, а коммунальный счёт не был оплачен. Электричество отключено.');return;}
  workState.day++;workAddHistory(`Все клиенты обслужены. Начинается день ${workState.day}.`,'success');
  workCreateDay();workRender();workSave();
}
function workPayUtility(){
  const bill=workState?.utilityBill;if(!bill)return false;
  if(workState.cash<bill.amount){workSetFeedback(`Не хватает денег на коммуналку. Нужно ${workMoney(bill.amount)}, у тебя ${workMoney(workState.cash)}.`,'error');return false;}
  workState.cash-=bill.amount;workState.utilityBill=null;workAddHistory(`Оплачен счёт за электричество: ${workMoney(bill.amount)}.`,'neutral');
  workRenderStats();workSave();workSetFeedback(`Коммуналка оплачена: ${workMoney(bill.amount)}.`,'success');return true;
}
function workGameOver(reason){
  if(!workState||workState.gameOver)return;
  workState.gameOver=true;workState.gameOverText=reason||'Электричество отключено. Прохождение завершено.';workSave();
  const text=$('workGameOverText');if(text)text.textContent=workState.gameOverText;
  workOpenModal('workGameOverModal');
}
function workRestart(){
  workState=workNewState(true);workSave();workCloseModal('workGameOverModal');workRender();
}
function workLeaveMode(){
  workSave();if(typeof closeSaveModal==='function')closeSaveModal();['workClientModal','workCatalogModal','workWarehouseModal','workSellModal','workPurchaseToastModal','workGameOverModal'].forEach(workCloseModal);
  $('workScreen')?.classList.add('hidden');showModeScreen();
}
function openWorkMode(skipLoad=false){
  if(typeof closePracticeWorkspace==='function')closePracticeWorkspace();
  $('mainMenuScreen')?.classList.add('hidden');$('modeScreen')?.classList.add('hidden');$('gameScreen')?.classList.add('hidden');$('practiceScreen')?.classList.add('hidden');
  $('workScreen')?.classList.remove('hidden');setMoneyVisible(false);
  if(!skipLoad&&!workState)workState=workLoad();
  if(!workState.clients.length&&!workState.gameOver)workCreateDay();
  workRender();
  if(workState.gameOver){const text=$('workGameOverText');if(text)text.textContent=workState.gameOverText;workOpenModal('workGameOverModal');}
}

// Events are delegated so modal re-renders never duplicate handlers.
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-work-review],[data-work-refuse],[data-work-buy],[data-work-sell],[data-work-install],[data-work-sell-all],[data-work-sell-one],[data-work-sell-custom],[data-work-install-client]');
  if(!target)return;
  if(target.dataset.workReview)workOpenClientModal(target.dataset.workReview);
  else if(target.dataset.workRefuse)workRefuseClient(target.dataset.workRefuse);
  else if(target.dataset.workBuy){const qty=document.querySelector(`[data-work-buy-qty="${target.dataset.workBuy}"]`);workBuyItem(target.dataset.workBuy,qty?.value||1);}
  else if(target.dataset.workSell)workOpenSellDialog(target.dataset.workSell);
  else if(target.dataset.workInstall)workInstallItem(target.dataset.workInstall);
  else if(target.dataset.workSellAll!==undefined)workConfirmSell(workSellQuantity?.count);
  else if(target.dataset.workSellOne!==undefined)workConfirmSell(1);
  else if(target.dataset.workSellCustom!==undefined){$('workSellCustomWrap')?.classList.remove('hidden');$('workSellCustomQty')?.focus();}
  else if(target.dataset.workInstallClient!==undefined){const itemId=target.dataset.workInstallClient;workCloseModal('workClientModal');workOpenWarehouse();}
});
document.addEventListener('input',event=>{
  if(event.target.id==='workCatalogSearch'){workCatalogSearch=event.target.value;workRenderCatalog();}
  if(event.target.id==='workSellCustomQty'&&workSellQuantity){const qty=Math.max(1,Math.min(workSellQuantity.count,Math.floor(Number(event.target.value)||1)));const total=$('workSellCustomTotal');if(total)total.textContent=workMoney(qty*workSellQuantity.unit);}
});
document.addEventListener('click',event=>{
  const category=event.target.closest('[data-work-catalog-category]');if(category){workCatalogCategory=category.dataset.workCatalogCategory;workRenderCatalog();}
});
document.querySelectorAll('[data-work-close]').forEach(element=>element.addEventListener('click',()=>workCloseModal(element.dataset.workClose)));
$('workBackBtn')?.addEventListener('click',workLeaveMode);
$('workSaveBtn')?.addEventListener('click',workOpenSaveSlots);
$('workCatalogBtn')?.addEventListener('click',workOpenCatalog);
$('workWarehouseBtn')?.addEventListener('click',workOpenWarehouse);
$('workClientCatalogBtn')?.addEventListener('click',workOpenCatalog);
$('workClientWarehouseBtn')?.addEventListener('click',workOpenWarehouse);
$('workDeliverClientBtn')?.addEventListener('click',workDeliverClient);
$('workClientRefuseBtn')?.addEventListener('click',()=>{const client=workReviewClient();if(client)workFailClient(client,'Клиент отказался ждать и покинул мастерскую.');});
$('workPayUtilityBtn')?.addEventListener('click',workPayUtility);
$('workRestartBtn')?.addEventListener('click',workRestart);
$('workGameOverBackBtn')?.addEventListener('click',()=>{workCloseModal('workGameOverModal');workLeaveMode();});
$('workSellCustomConfirm')?.addEventListener('click',()=>workConfirmSell($('workSellCustomQty')?.value));
$('workSellCustomCancel')?.addEventListener('click',()=>workCloseModal('workSellModal'));
