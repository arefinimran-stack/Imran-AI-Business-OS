(() => {
 const languageButton=document.getElementById('language'),themeButton=document.getElementById('theme'),menuButton=document.getElementById('menu'),nav=document.getElementById('nav');
 let language='en';
 const translations={
  bn:{
   "COUNSEL WITH CLARITY. ACT WITH CONFIDENCE.":"স্পষ্ট পরামর্শ। আত্মবিশ্বাসী সিদ্ধান্ত।",
   "Plan with clarity.":"স্পষ্ট পরিকল্পনা।","Move forward.":"আত্মবিশ্বাসে এগিয়ে চলুন।",
   "Practical legal and business guidance for individuals, entrepreneurs and organisations navigating important decisions in Bangladesh.":"বাংলাদেশে গুরুত্বপূর্ণ সিদ্ধান্ত গ্রহণে ব্যক্তি, উদ্যোক্তা ও প্রতিষ্ঠানের জন্য বাস্তবভিত্তিক আইনগত ও ব্যবসায়িক দিকনির্দেশনা।",
   "Discuss your matter ↗":"আপনার বিষয়টি আলোচনা করুন ↗","Explore services ↓":"সেবাসমূহ দেখুন ↓",
   "Good advice begins":"ভালো পরামর্শের শুরু","with":"হয়","understanding.":"সঠিকভাবে বোঝা থেকে।",
   "Every matter has its own context. I begin by understanding your objectives, identifying the legal and commercial issues, and setting out practical next steps.":"প্রতিটি বিষয়ের প্রেক্ষাপট আলাদা। আপনার লক্ষ্য বোঝা, আইনগত ও বাণিজ্যিক বিষয় চিহ্নিত করা এবং বাস্তবসম্মত পরবর্তী পদক্ষেপ নির্ধারণের মাধ্যমে কাজ শুরু হয়।",
   "My focus is clear communication, careful preparation and advice that helps you make informed decisions—not unnecessary complexity.":"আমার লক্ষ্য স্পষ্ট যোগাযোগ, সতর্ক প্রস্তুতি এবং তথ্যভিত্তিক সিদ্ধান্ত গ্রহণে সহায়ক পরামর্শ—অপ্রয়োজনীয় জটিলতা নয়।",
   "Guidance for matters":"গুরুত্বপূর্ণ বিষয়ে","that":"যেখানে","matter.":"প্রয়োজনীয় দিকনির্দেশনা।",
   "A considered range of legal and business advisory services, bringing together legal insight, commercial awareness and practical direction.":"আইনগত অন্তর্দৃষ্টি, বাণিজ্যিক সচেতনতা ও বাস্তবসম্মত দিকনির্দেশনার সমন্বয়ে পরামর্শসেবা।",
   "Business Formation":"ব্যবসা গঠন","& Contracts":"ও চুক্তি","Corporate Compliance":"কর্পোরেট কমপ্লায়েন্স","& Governance":"ও গভর্ন্যান্স","Property &":"সম্পত্তি ও","Real Estate":"রিয়েল এস্টেট","Personal &":"ব্যক্তিগত ও","Family Matters":"পারিবারিক বিষয়","Litigation-Related":"মামলা-সংক্রান্ত","Advisory":"পরামর্শ","Foreign Investment":"বিদেশি বিনিয়োগ","& Market Entry":"ও বাজারে প্রবেশ",
   "Discuss this service":"এই সেবা নিয়ে আলোচনা করুন","A PRACTICAL PARTNERSHIP":"একটি বাস্তবভিত্তিক অংশীদারিত্ব","Legal perspective.":"আইনগত দৃষ্টিভঙ্গি।","Business direction.":"ব্যবসায়িক দিকনির্দেশনা।",
   "Understand the issue. Consider the options. Decide on a clear next step.":"বিষয়টি বুঝুন। বিকল্প বিবেচনা করুন। পরবর্তী পদক্ষেপ নির্ধারণ করুন।",
   "Begin a conversation ↗":"আলোচনা শুরু করুন ↗","Independent thinking.":"স্বাধীন চিন্তা।","Responsible counsel.":"দায়িত্বশীল পরামর্শ।",
   "A conversation is":"আলোচনাই হতে পারে","a good":"একটি ভালো","first step.":"প্রথম পদক্ষেপ।",
   "Tell me briefly what you are trying to resolve or achieve. I will review your enquiry and respond about the appropriate next step.":"আপনি কী সমাধান করতে বা অর্জন করতে চান, সংক্ষেপে জানান। আমি আপনার বার্তা পর্যালোচনা করে উপযুক্ত পরবর্তী পদক্ষেপ জানাব।",
   "Message THE ADVISOR ↗":"THE ADVISOR-কে বার্তা দিন ↗"
  }
 };
 function translateNode(el){
  if(language==='en'){if(el.dataset.originalText!==undefined)el.textContent=el.dataset.originalText;return}
  if(el.dataset.originalText===undefined)el.dataset.originalText=el.textContent;
  const original=el.dataset.originalText.trim();
  if(translations.bn[original])el.textContent=translations.bn[original];
 }
 function setLanguage(next){
  language=next;document.documentElement.lang=next;document.body.classList.toggle('bn',next==='bn');
  document.querySelectorAll('[data-en][data-bn]').forEach(el=>el.textContent=el.dataset[next]);
  document.querySelectorAll('[data-en-html][data-bn-html]').forEach(el=>el.innerHTML=el.dataset[next+'Html']);
  if(next==='bn'){
   document.querySelectorAll('.service h3,.service a,.feature-band h2,.feature-band p,.contact h2,.contact-inner>p,.contact-actions .button').forEach(translateNode);
  }else{
   document.querySelectorAll('[data-original-text]').forEach(el=>el.textContent=el.dataset.originalText);
  }
  languageButton.textContent=next==='en'?'বাংলা':'English';
  languageButton.setAttribute('aria-label',next==='en'?'Switch language to Bangla':'Switch language to English');
  try{localStorage.setItem('advisor-language',next)}catch(_){}
 }
 function setTheme(dark){document.body.classList.toggle('dark',dark);themeButton.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');themeButton.setAttribute('aria-pressed',String(dark));}
 menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-controls','nav');
 languageButton.addEventListener('click',()=>setLanguage(language==='en'?'bn':'en'));
 themeButton.addEventListener('click',()=>{const dark=!document.body.classList.contains('dark');setTheme(dark);try{localStorage.setItem('advisor-theme',dark?'dark':'light')}catch(_){}});
 menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');menuButton.textContent=open?'×':'☰';});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent='☰';}));
 document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('advisor-service',a.dataset.service)}catch(_){}}));
 try{setTheme(localStorage.getItem('advisor-theme')==='dark');setLanguage(localStorage.getItem('advisor-language')==='bn'?'bn':'en')}catch(_){setTheme(false)}
 document.getElementById('year').textContent=new Date().getFullYear();
})();