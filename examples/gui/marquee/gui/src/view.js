(function(root,factory){
 'use strict';
 const view=factory();
 if(typeof module==='object'&&module.exports)module.exports=view;
 else{root.PaleAppViews=root.PaleAppViews||{};root.PaleAppViews.marquee=view;}
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=cents=>{const abs=Math.abs(cents);return (cents<0?'-':'')+'$'+Math.floor(abs/100)+'.'+String(abs%100).padStart(2,'0');};
 const when=iso=>escape(iso).replace('T',' ').slice(0,16);
 function board(showtimes){
  const cards=showtimes.map(s=>'<a class="show-card" href="#/showtime/'+escape(s.id)+'" data-showtime-id="'+escape(s.id)+'" data-price-cents="'+s.price_cents+'" data-seats-open="'+s.seats_open+'"><span class="kicker">'+escape(s.format)+' · screen '+escape(s.screen)+'</span><strong>'+escape(s.film)+'</strong><span>'+escape(s.theatre)+'</span><span>'+when(s.starts_at)+'</span><span class="price">'+money(s.price_cents)+'</span><span>'+s.seats_open+' open</span></a>').join('');
  return '<section data-route="board"><h2>Now showing</h2>'+(cards||'<p class="empty">No showtimes match.</p>')+'</section>';
 }
 function showtime(show,holds){
  const active=(holds||[]).filter(h=>h.showtime_id===show.id&&h.status==='held');
  const rows=active.map(h=>'<li data-hold-id="'+escape(h.id)+'">'+h.seats+' seats · '+money(h.amount_cents)+'</li>').join('');
  return '<article data-route="showtime" data-showtime-id="'+escape(show.id)+'" data-price-cents="'+show.price_cents+'" data-seats-open="'+show.seats_open+'"><p class="kicker">'+escape(show.theatre)+' · screen '+escape(show.screen)+' · '+escape(show.format)+'</p><h2>'+escape(show.film)+'</h2><p>'+when(show.starts_at)+'</p><p class="price">'+money(show.price_cents)+' each</p><p>'+show.seats_open+' of '+show.seats_total+' seats open</p><ul>'+rows+'</ul></article>';
 }
 function holds(rows){
  const items=(rows||[]).map(h=>{
   const title=h.film||h.showtime_id||'';
   const detail=escape(h.status)+' · '+h.seats+' seats · '+money(h.amount_cents);
   return '<li data-hold-id="'+escape(h.id)+'" data-showtime-id="'+escape(h.showtime_id)+'"><div class="hold-summary"><strong>'+escape(title)+'</strong><span>'+detail+'</span></div></li>';
  }).join('');
  return '<section data-route="holds"><h2>Holds</h2>'+(items?'<ul class="hold-list">'+items+'</ul>':'<p class="empty">No holds yet.</p>')+'</section>';
 }
 return {board,showtime,holds,money};
});
