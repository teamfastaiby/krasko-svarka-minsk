(function(){
  "use strict";
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* появление блоков */
  function reveal(){
    var els=$$(".rv");
    if(!("IntersectionObserver" in window)){els.forEach(function(e){e.classList.add("in")});return;}
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target);} });
    },{rootMargin:"0px 0px -8% 0px",threshold:.12});
    els.forEach(function(e){io.observe(e)});
  }

  /* меню */
  function menu(){
    var b=$(".bg"), m=$(".mnav");
    if(!b||!m) return;
    b.addEventListener("click",function(){ m.classList.toggle("on"); document.body.style.overflow=m.classList.contains("on")?"hidden":""; });
    $$("a",m).forEach(function(a){a.addEventListener("click",function(){ m.classList.remove("on"); document.body.style.overflow=""; });});
  }

  /* искры в герое */
  function sparks(){
    var cv=$("#sparks"); if(!cv) return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx=cv.getContext("2d"), dpr=Math.min(window.devicePixelRatio||1,2), ps=[], W=0,H=0, run=true;
    function size(){
      var r=cv.parentElement.getBoundingClientRect();
      W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function make(){
      return {x:W*(0.55+Math.random()*0.45), y:H*(0.35+Math.random()*0.4),
        vx:(Math.random()-0.5)*1.1, vy:-0.35-Math.random()*0.9,
        r:0.6+Math.random()*1.5, a:0.35+Math.random()*0.5,
        c:Math.random()<0.62?"255,176,58":"143,198,255"};
    }
    size();
    for(var i=0;i<46;i++){ var p=make(); p.y=Math.random()*H; ps.push(p); }
    window.addEventListener("resize",size);
    function tick(){
      if(!run) return;
      ctx.clearRect(0,0,W,H);
      ps.forEach(function(p){
        p.x+=p.vx; p.y+=p.vy; p.vy+=0.004; p.a-=0.0035;
        if(p.a<=0||p.y<-10){ var n=make(); for(var k in n) p[k]=n[k]; p.y=H+6; }
        ctx.beginPath();
        ctx.fillStyle="rgba("+p.c+","+Math.max(p.a,0)+")";
        ctx.shadowBlur=8; ctx.shadowColor="rgba("+p.c+",.7)";
        ctx.arc(p.x,p.y,p.r,0,6.2832); ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    tick();
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting&&!run){run=true;tick();} else if(!e.isIntersecting){run=false;} }); },{threshold:0}).observe(cv);
    }
  }

  /* шкала «от мангала до ангара» */
  var SCALE=[
    {k:"Мангал",img:"mangal.jpg",t:"Мангал и печь",d:"Мангал из толстого металла: корпус, поддон, ножки, ручки. Прогар швов, чтобы не вело от температуры.",m:["Цех","Металл 4–6 мм"]},
    {k:"Стол",img:"shop.jpg",t:"Стол, стеллаж, каркас",d:"Сварные каркасы столов, стеллажей, лавок, подставок. Геометрия по месту, без люфтов в соединениях.",m:["Цех","Каркас"]},
    {k:"Козырёк",img:"canopy.jpg",t:"Козырёк и навес",d:"Каркас козырька над входом, навес для машины или террасы. Считаем узлы крепления к стене и опоры.",m:["Цех + выезд","Монтаж"]},
    {k:"Ворота",img:"gate.jpg",t:"Ворота и забор",d:"Откатные и распашные ворота, калитки, столбы, направляющие. Ролики и привод обсуждаем отдельно.",m:["Цех + выезд","Монтаж"]},
    {k:"Лестница",img:"stair.jpg",t:"Лестница и ограждения",d:"Каркас лестницы, перила, ограждения балкона. Варим по размерам проёма, с подгонкой по месту.",m:["Цех + выезд","По месту"]},
    {k:"Ангар",img:"arc.jpg",t:"Ангар и металлоконструкции",d:"Каркасы ангаров, фермы, балки, ремонт существующих металлоконструкций. Работа на объекте.",m:["Выезд на объект","Договор"]}
  ];
  function scale(){
    var box=$("#scale"); if(!box) return;
    var marks=$("#scaleMarks"), knob=$("#scaleKnob"), img=$("#scaleImg"), t=$("#scaleT"), d=$("#scaleD"), m=$("#scaleMeta"), cur=0;
    marks.innerHTML=SCALE.map(function(s,i){return '<button type="button" data-i="'+i+'">'+s.k+'</button>'}).join("");
    function paint(i){
      cur=i; var s=SCALE[i];
      $$("button",marks).forEach(function(b,k){ b.classList.toggle("on",k===i); });
      knob.style.left=(i/(SCALE.length-1)*100)+"%";
      img.src="assets/img/"+s.img; img.alt=s.t;
      t.textContent=s.t; d.textContent=s.d;
      m.innerHTML=s.m.map(function(x){return "<span>"+x+"</span>"}).join("");
    }
    marks.addEventListener("click",function(e){
      var b=e.target.closest("button"); if(!b) return; paint(Number(b.dataset.i));
    });
    paint(0);
    box.__paint=paint;
  }

  /* форма */
  function forms(){
    $$("form[data-wa]").forEach(function(f){
      f.addEventListener("submit",function(e){
        e.preventDefault();
        var num=f.getAttribute("data-wa");
        var val=function(n){var el=f.querySelector("[name="+n+"]");return el?String(el.value||"").trim():""};
        var lines=["Заявка с сайта — сварка, ИП Краско"];
        if(val("name")) lines.push("Имя: "+val("name"));
        if(val("phone")) lines.push("Телефон: "+val("phone"));
        if(val("what")) lines.push("Что нужно: "+val("what"));
        if(val("where")) lines.push("Где: "+val("where"));
        if(val("msg")) lines.push("Комментарий: "+val("msg"));
        window.open("https://wa.me/"+num+"?text="+encodeURIComponent(lines.join("\n")),"_blank","noopener");
        var ok=$(".form__ok",f); if(ok) ok.classList.add("on");
      });
    });
  }

  /* активная ссылка */
  function nav(){
    var here=location.pathname.split("/").pop()||"index.html";
    $$(".nav a,.mnav a").forEach(function(a){
      if(a.getAttribute("href")===here) a.classList.add("on");
    });
  }

  /* счётчик-тикер для цифр */
  function tickers(){
    $$("[data-count]").forEach(function(el){
      var to=parseFloat(el.dataset.count), suf=el.dataset.suf||"", t0=null;
      if(!("IntersectionObserver" in window)){el.textContent=to+suf;return;}
      new IntersectionObserver(function(es,io){
        es.forEach(function(e){
          if(!e.isIntersecting) return;
          io.unobserve(el);
          function step(ts){ if(!t0)t0=ts; var k=Math.min((ts-t0)/900,1); el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+suf; if(k<1)requestAnimationFrame(step); }
          requestAnimationFrame(step);
        });
      },{threshold:.4}).observe(el);
    });
  }

  document.addEventListener("DOMContentLoaded",function(){ reveal(); menu(); sparks(); scale(); forms(); nav(); tickers(); });
})();
