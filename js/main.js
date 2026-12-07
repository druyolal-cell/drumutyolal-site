// Remove first-party measurement data left by older versions of the site.
try {
  localStorage.removeItem('analytics_consent_v1');
} catch (error) {
  // Storage may be blocked by the browser.
}
document.cookie.split(';').forEach(function (entry) {
  var name = entry.split('=')[0].trim();
  if (!/^(_ga(?:_|$)|_gid$|_gcl_)/.test(name)) return;
  var expiredCookie = name + '=; Max-Age=0; Path=/';
  document.cookie = expiredCookie;
  document.cookie = expiredCookie + '; Domain=' + location.hostname.replace(/^www\./, '');
});

document.addEventListener('DOMContentLoaded',function(){
  var h=document.querySelector('.hamburger'),n=document.querySelector('nav');
  if(h){h.addEventListener('click',function(){var o=n.classList.toggle('open');h.setAttribute('aria-expanded',o?'true':'false');h.setAttribute('aria-label',o?'Menüyü kapat':'Menüyü aç');});}
  document.querySelectorAll('nav li').forEach(function(li){
    var dd=li.querySelector('.dropdown');
    if(dd){li.querySelector('a').addEventListener('click',function(e){
      if(window.innerWidth<=900){e.preventDefault();li.classList.toggle('open');}
    });}
  });
});
