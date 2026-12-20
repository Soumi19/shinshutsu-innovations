(() => {
  'use strict';
  const $ = (sel, root=document) => root.querySelector(sel);
  const all = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = $('.hamburger'), nav = $('#primary'), sub = $('.show-services'), dropdown = $('#dropdown');
  function services(open) {
    sub.setAttribute('aria-expanded', String(open));
    dropdown.hidden = !open;
  }
  function navigation(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    if(!open) services(false);
  }
  menu.addEventListener('click', () => navigation(!nav.classList.contains('open')));
  sub.addEventListener('click', () => services(dropdown.hidden));
  document.addEventListener('click', e => {
    if(!e.target.closest('.services-nav')) services(false);
    if(!e.target.closest('.nav')) navigation(false);
  });
  document.addEventListener('focusin', e => {
    if(!e.target.closest('.services-nav')) services(false);
    if(!e.target.closest('.nav')) navigation(false);
  });
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    if(!dropdown.hidden){services(false);sub.focus()}
    else if(nav.classList.contains('open')){navigation(false);menu.focus()}
  });
  matchMedia('(max-width:980px)').addEventListener('change', () => navigation(false));
  const header = $('.mast');
  const shadow = () => header.classList.toggle('scrolled', scrollY > 6);
  window.addEventListener('scroll', shadow, {passive:true});
  shadow();
  if('IntersectionObserver' in window && !reduced.matches){
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      });
    }, {rootMargin:'0px 0px 40px 0px'});
    all('.rise').forEach((node,i) => {
      node.style.setProperty('--delay',(i % 3)*60+'ms');
      observer.observe(node);
    });
  }
  // The service rail and the product tour support touch and keyboard input.
  function switcher(buttons,surface,update) {
    if(!buttons.length) return;
    let current=0, start;
    function choose(n,focus=false){
      current=(n+buttons.length)%buttons.length;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(current===i)));
      if(focus) buttons[current].focus({preventScroll:true});
      update(current);
    }
    buttons.forEach((b,i) => {
      b.addEventListener('click',()=>choose(i));
      b.addEventListener('keydown',e=>{
        const index={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:buttons.length-1}[e.key];
        if(index!==undefined){e.preventDefault();choose(index,true)}
      });
    });
    surface.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    surface.addEventListener('touchend',e=>{
      if(!start) return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) choose(current+(dx<0?1:-1));
      start=null;
    },{passive:true});
  }
  const panels=all('.hero-panel'), scenes=all('.scene');
  switcher(all('.slide-link'),$('.hero'),index=>{
    panels.forEach((node,i)=>node.hidden=i!==index);
    scenes.forEach((node,i)=>node.classList.toggle('current',i===index));
  });
  const filters=all('[data-filter]');
  filters.forEach(btn=>btn.addEventListener('click',()=>{
    const ids=btn.dataset.filter.split(',');
    let count=0;
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    all('[data-topic]').forEach(card=>{
      card.hidden=ids[0]!=='all'&&!ids.includes(card.dataset.topic);
      if(!card.hidden){
        count++;
        if(!reduced.matches) card.animate([{opacity:.4,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:350});
      }
    });
    $('#result-count').textContent=count+' services shown';
  }));
  const tour=$('.tour');
  if(tour){
    const controls=all('[data-screen]'), screens=all('.enlarge img');
    const caption=document.createElement('p');
    caption.className='mobile-feature';
    caption.setAttribute('aria-live','polite');
    $('.tour-controls').after(caption);
    function showScreen(n){
      screens.forEach((s,i)=>s.hidden=i!==n);
      caption.textContent=$('.feature-text',controls[n]).textContent;
    }
    showScreen(0);
    switcher(controls,$('#app-display'),showScreen);
    const zoom=$('.zoom'), zoomImage=$('img',zoom);
    function enlarge(img) {
      zoomImage.src=img.src;
      zoomImage.alt=img.alt;
      zoom.showModal();
    }
    $('.enlarge').addEventListener('click',()=>enlarge(screens.find(img=>!img.hidden)));
    $('.zoom-cat').addEventListener('click',e=>{ e.preventDefault();enlarge($('.zoom-cat img')) });
    zoom.addEventListener('click',e=>{if(e.target!==zoomImage)zoom.close()});
  }
  const form=$('#enquiry');
  if(!form) return;
  const wanted=new URLSearchParams(location.search).get('service');
  const sel=form.elements.service;
  const opt=all('option',sel).find(o=>o.dataset.id===wanted||wanted==='portal'&&o.value==='Client portal access');
  if(opt) opt.selected=true;
  for(const k of ['name','message']){
    const field=form.elements[k];
    field.addEventListener('input',()=>field.setCustomValidity(field.value.trim()?'':'Please enter a value.'));
  }
  if(document.body.dataset.mode!=='email') return;
  const draft=$('#draft');
  form.addEventListener('input',()=>draft.hidden=true);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(form));
    const body=['Name: '+d.name,'Email: '+d.email,d.phone&&'Phone: '+d.phone,d.company&&'Company: '+d.company,'Service: '+d.service].filter(Boolean).join('\n')+'\n\n'+d.message;
    $('pre',draft).textContent=body;
    $('#send-mail').href=form.getAttribute('action')+'?subject='+encodeURIComponent('Project enquiry — '+d.service)+'&body='+encodeURIComponent(body);
    $('output',draft).textContent='';
    draft.hidden=false;
    $('#send-mail').focus({preventScroll:true});
    draft.scrollIntoView({block:'nearest'});
  });
  $('#copy').addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText($('pre',draft).textContent);
      $('output',draft).textContent='Draft copied.';
    } catch {
      const range=document.createRange();
      range.selectNodeContents($('pre',draft));
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      $('output',draft).textContent='Draft selected. Use Copy on your device.';
    }
  });
})();
