(function(){
  var ID='G-20FZL4NM7W', KEY='site_consent_choice';
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){dataLayer.push(arguments);};
  function saved(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  if(saved()==='accepted')gtag('consent','update',{analytics_storage:'granted'});
  gtag('js',new Date());
  gtag('config',ID);
  if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
    var s=document.createElement('script');s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(s);
  }

  // Interaction events. Capture phase, so the page's own handlers cannot swallow them.
  function send(name,params){gtag('event',name,params||{});}
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('a,button,[role=button],.sim,[data-open],[data-flip],[data-project],[data-goto]');
    if(!t||t.closest('#consent'))return;
    var d=t.dataset, href=t.getAttribute('href')||'';
    if(/resume.*\.pdf/i.test(href))send('resume_click');
    else if(/^mailto:/i.test(href))send('contact_click',{method:'email'});
    else if(/^https?:/i.test(href)&&t.hostname!==location.hostname)send('outbound_link',{link_domain:t.hostname,link_url:t.href});
    else if(t.classList.contains('sim'))send('avatar_click',{avatar:(t.getAttribute('aria-label')||t.textContent||'').trim().slice(0,60)});
    else if(d.flip)send('project_flip',{project:d.flip});
    else if(d.project||d.goto)send('project_view',{project:d.project||d.goto});
    else if(d.filter)send('project_filter',{filter:d.filter});
    else if(d.open)send('section_open',{section:d.open});
    else if(t.id==='hire')send('hire_click');
    else if(t.id==='profile-like'||t.id==='profile-pass')send('profile_swipe',{choice:t.id.slice(8)});
    else if(t.id==='copy-email')send('contact_click',{method:'copy_email'});
    else if(t.classList.contains('booth'))send('photo_booth_click');
  },true);
  document.addEventListener('submit',function(e){if(e.target.id==='compose-form')send('contact_click',{method:'compose_form'});},true);

  // Cookie banner
  document.addEventListener('DOMContentLoaded',function(){
    if(saved())return;
    var b=document.createElement('div');b.id='consent';b.setAttribute('role','region');b.setAttribute('aria-label','Cookies');
    b.style.cssText='position:fixed;left:16px;bottom:16px;z-index:10000;max-width:320px;background:#fffaf6;color:#2b2320;border:1px solid #e9b8c8;border-radius:14px;box-shadow:0 8px 22px #4a352030;padding:14px 16px;font:14px/1.5 Inter,system-ui,sans-serif';
    var btn='border-radius:99px;padding:7px 16px;cursor:pointer;font:600 13px Inter,system-ui,sans-serif;border:1px solid #c24370;';
    b.innerHTML='<p style="margin:0 0 10px">This site uses analytics cookies to see how people use the portfolio.</p><button type="button" data-c="accepted" style="'+btn+'background:#c24370;color:#fff;margin-right:8px">Accept</button><button type="button" data-c="rejected" style="'+btn+'background:#fff;color:#c24370">Reject</button>';
    b.addEventListener('click',function(e){
      var c=e.target.getAttribute('data-c');if(!c)return;
      e.stopPropagation();
      if(c==='accepted')gtag('consent','update',{analytics_storage:'granted'});
      try{localStorage.setItem(KEY,c);}catch(x){}
      b.remove();
    });
    document.body.appendChild(b);
  });
})();
