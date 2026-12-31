(function(){
  var GA_ID='G-DKQKJH285Q';
  var ADS_ID='AW-680530470';
  var ADS_CONVERSIONS={
    whatsapp:'AW-680530470/S-_BCPPHh9YcEKakwMQC',
    whatsapp_form:'AW-680530470/_GbJCLqIyaodEKakwMQC',
    phone:'AW-680530470/mtpBCPbHh9YcEKakwMQC'
  };

  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  window.gtag('consent','default',{
    analytics_storage:'denied',
    ad_storage:'denied',
    ad_user_data:'denied',
    ad_personalization:'denied',
    wait_for_update:500
  });
  // Onay verilmediğinde reklam tıklama kimliğini (gclid) sayfalar arasında URL ile taşı
  window.gtag('set','url_passthrough',true);
  window.gtag('js',new Date());
  window.gtag('config',GA_ID,{anonymize_ip:true});
  window.gtag('config',ADS_ID);

  var tag=document.createElement('script');
  tag.async=true;
  tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA_ID);
  document.head.appendChild(tag);

  function langCode(){
    var code=(document.documentElement.lang||'tr').slice(0,2).toLowerCase();
    return code==='en'||code==='fr'?code:'tr';
  }

  window.trackContact=function(eventName,method){
    window.gtag('event',eventName,{
      contact_method:method,
      site_language:langCode(),
      page_path:window.location.pathname,
      transport_type:'beacon'
    });

    var destination=ADS_CONVERSIONS[method];
    if(destination){
      window.gtag('event','conversion',{
        send_to:destination,
        transport_type:'beacon'
      });
    }
  };
})();

document.addEventListener('DOMContentLoaded',function(){
  var consentKey='analytics_consent_v1';
  var savedConsent='';
  try{savedConsent=localStorage.getItem(consentKey)||'';}catch(e){}

  function updateConsent(granted){
    window.gtag('consent','update',{
      analytics_storage:granted?'granted':'denied',
      ad_storage:granted?'granted':'denied',
      // Reklam ölçümü için gerekli; yalnızca ziyaretçi "Kabul et" dediğinde verilir
      ad_user_data:granted?'granted':'denied',
      // Kişiselleştirilmiş reklam her zaman kapalı (çerez metnindeki taahhüt)
      ad_personalization:'denied'
    });
  }

  var lang=(document.documentElement.lang||'tr').slice(0,2).toLowerCase();
  var TEXTS={
    tr:{label:'Çerez tercihleri',text:'Site kullanımını ve reklamlarımızın performansını ölçmek için analiz ve reklam ölçüm çerezleri kullanmak istiyoruz. Bu izin reklam kişiselleştirmesi için kullanılmaz. Reddetmeniz siteyi kullanmanızı engellemez.',link:'/cerez-politikasi',linkText:'Çerez Politikası',deny:'Reddet',accept:'Kabul et'},
    en:{label:'Cookie preferences',text:'We would like to use analytics and advertising measurement cookies to understand how the site is used and how our ads perform. This consent is not used for personalised advertising. Declining does not stop you from using the site.',link:'/en/cerez-politikasi',linkText:'Cookie policy',deny:'Decline',accept:'Accept'},
    fr:{label:'Préférences de cookies',text:'Nous souhaitons utiliser des cookies de mesure d’audience et de mesure publicitaire pour comprendre l’utilisation du site et la performance de nos annonces. Ce consentement n’est pas utilisé pour la publicité personnalisée. Refuser ne vous empêche pas d’utiliser le site.',link:'/fr/cerez-politikasi',linkText:'Politique relative aux cookies',deny:'Refuser',accept:'Accepter'}
  };
  var T=TEXTS[lang]||TEXTS.tr;

  function showNotice(){
    var notice=document.createElement('div');
    notice.setAttribute('role','dialog');
    notice.setAttribute('aria-label',T.label);
    notice.style.cssText='position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:9999;max-width:760px;margin:auto;padding:1rem 1.1rem;background:#fff;color:#222;border:1px solid #ddd;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.18);font:14px/1.45 Inter,Arial,sans-serif';
    notice.innerHTML='<div style="margin-bottom:.75rem">'+T.text+' <a href="'+T.link+'" style="color:#a51955">'+T.linkText+'</a></div><div style="display:flex;gap:.6rem;justify-content:flex-end"><button type="button" data-consent="denied" style="padding:.55rem .9rem;border:1px solid #bbb;border-radius:8px;background:#fff;cursor:pointer">'+T.deny+'</button><button type="button" data-consent="granted" style="padding:.55rem .9rem;border:0;border-radius:8px;background:#a51955;color:#fff;cursor:pointer">'+T.accept+'</button></div>';
    document.body.appendChild(notice);
    notice.addEventListener('click',function(e){
      var button=e.target.closest('[data-consent]');
      if(!button)return;
      var granted=button.getAttribute('data-consent')==='granted';
      try{localStorage.setItem(consentKey,granted?'granted':'denied');}catch(err){}
      updateConsent(granted);
      notice.remove();
    });
  }

  if(savedConsent==='granted'){
    updateConsent(true);
  }else if(savedConsent!=='denied'){
    showNotice();
  }

  // Harita yalnızca ziyaretçi "Haritayı göster" dediğinde Google Haritalar'dan yüklenir
  document.addEventListener('click',function(e){
    var btn=e.target.closest('[data-map-load]');
    if(!btn)return;
    var box=btn.closest('.map-consent');
    if(!box)return;
    var f=document.createElement('iframe');
    f.src=box.getAttribute('data-map-src');
    f.title=box.getAttribute('data-map-title')||'';
    f.setAttribute('referrerpolicy','no-referrer-when-downgrade');
    f.setAttribute('style',box.getAttribute('style').split(';display:flex')[0]);
    box.replaceWith(f);
  });

  // Kısa video (YouTube) yalnızca ziyaretçi "Videoyu oynat" dediğinde, çerezsiz youtube-nocookie adresinden yüklenir
  document.addEventListener('click',function(e){
    var btn=e.target.closest('[data-video-load]');
    if(!btn)return;
    var box=btn.closest('.video-consent');
    if(!box)return;
    var id=box.getAttribute('data-video-id');
    if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1';
    f.title=box.getAttribute('data-video-title')||'Video';
    f.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; fullscreen');
    f.setAttribute('allowfullscreen','');
    f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    box.replaceWith(f);
  });

  // KVKK sayfasındaki "Çerez tercihlerimi değiştir" düğmesi: izni geri al ve tercih penceresini yeniden göster
  document.addEventListener('click',function(e){
    var reset=e.target.closest('[data-cookie-reset]');
    if(!reset)return;
    try{localStorage.removeItem(consentKey);}catch(err){}
    updateConsent(false);
    // Daha önce kaydedilmiş Google Analytics / Google Ads çerezlerini sil
    document.cookie.split(';').forEach(function(c){
      var name=c.split('=')[0].trim();
      if(/^(_ga|_gid|_gcl_)/.test(name)){
        var host=location.hostname.replace(/^www\./,'');
        ['', ';domain='+host, ';domain=.'+host].forEach(function(d){
          document.cookie=name+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+d;
        });
      }
    });
    var old=document.querySelector('[role="dialog"][aria-label="'+T.label+'"]');
    if(old)old.remove();
    showNotice();
  });

  document.addEventListener('click',function(e){
    var link=e.target.closest('a[href]');
    if(!link)return;
    var href=link.getAttribute('href')||'';
    if(href.indexOf('https://wa.me/')===0||href.indexOf('https://api.whatsapp.com/')===0){
      window.trackContact('whatsapp_click','whatsapp');
    }else if(/^tel:/i.test(href)){
      window.trackContact('phone_click','phone');
    }else if(href.indexOf('https://www.google.com/maps/dir/')===0){
      // Yol tarifi tıklaması: yalnızca GA4 olayı; Ads dönüşümü değildir.
      window.trackContact('directions_click','directions');
    }
  });

  var h=document.querySelector('.hamburger'),n=document.querySelector('nav');
  if(h){h.addEventListener('click',function(){var o=n.classList.toggle('open');h.setAttribute('aria-expanded',o?'true':'false');h.setAttribute('aria-label',o?'Menüyü kapat':'Menüyü aç');});}
  document.querySelectorAll('nav li').forEach(function(li){
    var dd=li.querySelector('.dropdown');
    if(dd){li.querySelector('a').addEventListener('click',function(e){
      if(window.innerWidth<=900){e.preventDefault();li.classList.toggle('open');}
    });}
  });

  // Numaranın biçimini kontrol eder; hattın aktif olduğunu doğrulamaz.
  function normalizeContactPhone(value){
    var raw=value.trim();
    if(!raw||raw.length>32||!/^[+0-9\s()\-]+$/.test(raw))return '';
    var number=raw.replace(/[\s()\-]/g,'');
    if(number.indexOf('00')===0)number='+'+number.slice(2);
    if(number.indexOf('+90')===0){
      return /^\+90[2-589][0-9]{9}$/.test(number)?number:'';
    }
    if(number.charAt(0)==='+'){
      return /^\+[1-9][0-9]{7,14}$/.test(number)?number:'';
    }
    if(number.charAt(0)==='0')number=number.slice(1);
    return /^[2-589][0-9]{9}$/.test(number)?'+90'+number:'';
  }

  // Formu WhatsApp mesajina donustur
  var WA = '905454717579';
  var formTexts={
    tr:{
      required:'Lütfen ad soyad ve telefon bilgilerinizi giriniz.',
      phone:'Türkiye numaranızı 10 haneli veya başında 0 ile girin. Yurt dışı için +ülke kodunu kullanın.',
      consent:'Devam etmek için özel nitelikli kişisel verilerin işlenmesine ilişkin açık rıza onayını işaretlemeniz gerekir.',
      intro:'Merhaba, web siteniz üzerinden yazıyorum.',
      name:'Ad Soyad: ',tel:'Telefon: ',subject:'Konu: ',message:'Mesaj: '
    },
    en:{
      required:'Please enter your full name and phone number.',
      phone:'Enter a 10-digit Turkish number (optional leading 0), or an international number with +country code.',
      consent:'To continue, please tick the box to give explicit consent to the processing of special categories of personal data.',
      intro:'Hello, I am contacting you through your website.',
      name:'Full name: ',tel:'Phone: ',subject:'Subject: ',message:'Message: '
    },
    fr:{
      required:'Veuillez indiquer votre nom complet et votre numéro de téléphone.',
      phone:'Pour un numéro turc, saisissez 10 chiffres, éventuellement précédés d’un 0. Pour un autre pays, ajoutez le signe + et l’indicatif du pays.',
      consent:'Pour continuer, cochez la case pour consentir explicitement au traitement de vos données personnelles sensibles.',
      intro:'Bonjour, je vous contacte via votre site internet.',
      name:'Nom complet : ',tel:'Téléphone : ',subject:'Objet : ',message:'Message : '
    }
  };
  var copy=formTexts[lang]||formTexts.tr;
  document.querySelectorAll('form.wa-form').forEach(function(f){
    var phone=f.querySelector('[name="telefon"]');
    var phoneFeedback=f.querySelector('[id="telefon-hata"]');
    var phoneError=copy.phone;
    function validatePhone(){
      if(!phone)return true;
      var valid=!!normalizeContactPhone(phone.value);
      phone.setCustomValidity(phone.value&&!valid?phoneError:'');
      phone.setAttribute('aria-invalid',phone.value&&!valid?'true':'false');
      if(phoneFeedback){
        phoneFeedback.textContent=phone.value&&!valid?phoneError:'';
        phoneFeedback.hidden=!phone.value||valid;
      }
      return valid;
    }
    if(phone){
      phone.setAttribute('autocomplete','tel');
      phone.setAttribute('inputmode','tel');
      phone.addEventListener('input',validatePhone);
      phone.addEventListener('change',validatePhone);
      f.addEventListener('reset',function(){
        phone.setCustomValidity('');
        phone.removeAttribute('aria-invalid');
        if(phoneFeedback){phoneFeedback.textContent='';phoneFeedback.hidden=true;}
      });
    }
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var g=function(n){var el=f.querySelector('[name="'+n+'"]');return el?el.value.trim():'';};
      var ad=g('ad_soyad'), tel=g('telefon'), konu=g('konu'), mesaj=g('mesaj');
      var ok=f.querySelector('[name="onay"]');
      if(!ad||!tel){alert(copy.required);return;}
      if(!validatePhone()){
        phone.reportValidity();
        phone.focus();
        return;
      }
      tel=normalizeContactPhone(tel);
      if(ok&&!ok.checked){alert(copy.consent);return;}
      var t=copy.intro+'\n\n'+copy.name+ad+'\n'+copy.tel+tel;
      if(konu) t+='\n'+copy.subject+konu;
      if(mesaj) t+='\n\n'+copy.message+mesaj;
      window.trackContact('whatsapp_form_submit','whatsapp_form');
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(t),'_blank');
    });
  });
});

