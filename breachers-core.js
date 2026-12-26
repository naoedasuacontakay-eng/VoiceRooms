'use strict';
(function(root){
const stages=[['Portões de Cinzaforte','#7793ae','#49617c','#b4a075','castle'],['Bosque das Lanternas',' #789a72','#365b4b','#6f8d54','forest'],['Ponte dos Saqueadores','#c69c72','#82624c','#aa8d63','bridge'],['Ruínas do Sol','#e4bc78','#9d7557','#d0ab76','ruins'],['Caverna dos Ecos','#7774a8','#3b385d','#665d80','cave'],['Campos de Âmbar','#e9bd77','#9e883c','#a7a45a','field'],['Vila do Corvo','#bca2a9','#6b5c74','#a98d7b','village'],['Montanha de Ferro','#9eb5ca','#5a7289','#a4a9ab','mountain'],['Doca da Tempestade','#7c8fae','#364f74','#9c806a','dock'],['Maré do Abissal','#6fa5bc','#315f81','#657f86','water'],['Praia do Naufrágio','#e8bc84','#779eaa','#d8b47c','beach'],['Deserto Rubro','#eea181','#a45f55','#cd9869','desert'],['Templo das Dunas','#e0bd88','#866b66','#c6a170','ruins'],['Cripta de Cristal','#9883bd','#4b456b','#727aa0','cave'],['Passo Congelado','#c3e1ed','#779eb6','#c5d8df','mountain'],['Pântano Verde','#8da58c','#3e6557','#71936e','forest'],['Fortaleza do Maestro','#e18a66','#8c403f','#8d5b50','ruins'],['Jardim das Esporas','#b9a1cf','#635882','#8e8f67','forest'],['Labirinto da Colheita','#f2cc82','#b59147','#b29b51','field'],['Coração da Colheita','#f7c575','#986b3e','#a68b45','field']];
const knights=[['Brasa','#e7514f','Fogo'],['Glacial','#48aee7','Gelo'],['Musgo','#59bf82','Veneno'],['Raio','#eac64d','Relâmpago'],['Éter','#ad83ef','Arcano'],['Aurora','#e891c1','Luz']];
const quests=[['relíquias','relic'],['lanternas','lantern'],['provisões','crate'],['cristais','relic'],['prisioneiros','rescue']];
const story=['A guarda pediu reforços. Rompam o portão antes que a noite caia.','As lanternas revelam trilhas escondidas na mata.','Os saqueadores fecharam a passagem; recuperem os suprimentos.','Um antigo selo guarda o caminho para o rio.','As vozes na pedra pedem socorro.','A colheita foi tomada pela horda.','A vila precisa da companhia para voltar a viver.','As torres de ferro protegem a rota ao litoral.','Uma tempestade se aproxima. Alcancem a embarcação.','A maré trouxe uma criatura colossal. O canhão é sua chance.','Os destroços revelam a rota à cidadela.','O calor não impedirá os cavaleiros de marchar.','Os guardiões do templo bloquearam a entrada.','O cristal ilumina a cripta e seus segredos.','A neve esconde inimigos nas passagens estreitas.','Os aliados foram capturados no pântano.','O Maestro da Luz protege a fortaleza com sabre, canhão e uma muralha de lasers.','Esporos brilham no caminho da colheita.','Atravessaram o labirinto; o rei espera no campo.','O Rei Espiga emerge: esquivem-se e ataquem nas aberturas.'];
// nome, dano, capítulo de desbloqueio (zero = tesouro), técnica, cor
const swords=[
 ['Ferro',1,1,'Equilíbrio','#d7e3ed'],
 ['Lâmina do Vento',1.30,4,'Rapidez','#99eded'],
 ['Dente de Rubi',1.65,7,'Sangria','#ff7283'],
 ['Espada Lunar',2,10,'Mana','#b3b7ff'],
 ['Quebra-mundos',2.8,0,'Ruptura','#ffdb63'],
 ['Sabre da Guarda',.94,1,'Rapidez','#dbf6ff'],
 ['Espinho de Bronze',1,1,'Alcance','#ffba79'],
 ['Folha do Norte',1.09,2,'Gelo','#86eaff'],
 ['Ferro-vivo',1.14,2,'Cura','#a8ffc4'],
 ['Fio das Marés',1.21,3,'Mana','#65caff'],
 ['Bico de Corvo',1.27,3,'Perfuração','#efadff'],
 ['Sol Partido',1.39,4,'Impacto','#ffd56a'],
 ['Serpentina',1.37,5,'Veneno','#7be78d'],
 ['Prisma Azul',1.46,5,'Gelo','#90edfa'],
 ['Cortadora de Âmbar',1.56,6,'Alcance','#ffa666'],
 ['Véu da Noite',1.53,6,'Cura','#e391ff'],
 ['Sopro da Serra',1.7,8,'Rapidez','#b5ddff'],
 ['Arpão da Doca',1.88,9,'Perfuração','#dadbf9'],
 ['Onda Abissal',1.96,10,'Impacto','#57d6ff'],
 ['Coral Negro',2.02,11,'Veneno','#ff8294'],
 ['Miragem',2.16,12,'Rapidez','#ffbd62'],
 ['Duna de Vidro',2.24,13,'Alcance','#f6e076'],
 ['Sussurro da Cripta',2.28,14,'Mana','#e6a7ff'],
 ['Dente de Geada',2.39,15,'Gelo','#a3efff'],
 ['Raiz Profunda',2.45,16,'Cura','#79ec98'],
 ['Clave de Aço',2.62,17,'Impacto','#eec1ff'],
 ['Espada do Eclipse',2.74,18,'Perfuração','#c499ff'],
 ['Rainha das Esporas',2.72,18,'Veneno','#aef56a'],
 ['Lua da Colheita',2.87,19,'Sangria','#ff8261'],
 ['Aurora de Cinzaforte',3.1,20,'Alcance','#ffed86']
];
function unlock(p,level){
 swords.forEach(([,power,stage],id)=>{
  if((stage>0&&stage<=level+1||id===4&&level>9)&&!p.owned.includes(id))p.owned.push(id);
 });
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), near=(a,b,r)=>dist(a,b)<r;
const PLAYER_HP=60, INTRO_FIRST=10, INTRO_STAGE=4;
const BOSS_STAGES=[9,16,19], SECTOR=960, xpThreshold=l=>250*(l-1)+25*(l-1)*(l-2), playerLevel=xp=>{let l=1;while(xp>=xpThreshold(l+1))l++;return l;};
const mapSectors=i=>BOSS_STAGES.includes(i)?1:3+(i%4===3?1:0);
const fresh=(id,name,k)=>({id,name:String(name).slice(0,24),k,x:160,y:365,hp:PLAYER_HP,mp:100,xp:0,points:0,stats:[0,0,0],sword:0,owned:[0],face:1,z:0,jv:0,attack:0,magic:0,guard:false,cd:0,mcd:0,bcd:0,bow:0,inv:0,combo:0,comboTime:0,walk:0,down:false,input:{},last:0});
class Game{
 constructor(){this.players=Object.create(null);this.level=0;this.mode='lobby';this.enemies=[];this.items=[];this.fx=[];this.hazards=[];this.time=0;this.timer=0;this.task=0;this.taskDone=false;this.boss=null;this.win=false;this.serial=0;this.arrows=[];this.sector=0;this.sectors=3;this.width=2880;this.gate=960;this.exitOpen=false;}
 add(id,name,k=0){if(this.players[id])return this.players[id];if(Object.keys(this.players).length>=6)return;let p=fresh(id,name,clamp(k|0,0,5));this.players[id]=p;if(this.mode!=='lobby')p.x=this.sector*SECTOR+130;unlock(p,this.level);return p;}
 remove(id){delete this.players[id];}
 award(p,n){let prev=playerLevel(p.xp);p.xp+=n;p.points+=playerLevel(p.xp)-prev;}
 eachAward(n){Object.values(this.players).forEach(p=>this.award(p,n));}
 command(id,m){let p=this.players[id];if(!p)return;if(m.kind==='select'&&this.mode==='lobby'&&Number.isInteger(m.k))p.k=clamp(m.k,0,5);if(m.kind==='input'){p.input={};for(let key of ['l','r','u','d','a','m','g','b','h','j'])p.input[key]=m.keys?.[key]===true;for(let axis of ['x','y']){const v=m.keys?.[axis];p.input[axis]=typeof v==='number'&&Number.isFinite(v)?clamp(v,-1,1):0;}p.last=this.time;}if(m.kind==='upgrade'&&p.points>0&&Number.isInteger(m.stat)&&m.stat>=0&&m.stat<3&&p.stats[m.stat]<15){p.stats[m.stat]++;p.points--;}if(m.kind==='sword'&&p.owned.includes(m.sword))p.sword=m.sword;}
 start(){if(this.mode==='lobby')this.load(0);}
 load(i){this.level=i;this.mode='intro';this.timer=i===0?INTRO_FIRST:INTRO_STAGE;this.task=0;this.taskDone=false;this.fx=[];this.hazards=[];this.items=[];this.enemies=[];this.boss=null;this.arrows=[];this.sector=0;this.sectors=mapSectors(i);this.width=this.sectors*SECTOR;this.gate=SECTOR;this.exitOpen=false;Object.values(this.players).forEach((p,j)=>{Object.assign(p,{x:130+j*38,y:340+j%3*35,hp:PLAYER_HP,mp:100,down:false,z:0,jv:0,inv:1});unlock(p,i);p.jumpHeld=false;p.airHits=0;});if(!BOSS_STAGES.includes(i)){this.spawnSector(0);for(let j=0;j<3;j++){let zone=Math.floor(j*(this.sectors-1)/2);this.items.push({id:++this.serial,type:quests[i%quests.length][1],x:zone*SECTOR+440+(j%2)*190,y:300+(j*67+i*29)%170});}}else if(i===16){const max=1800+Math.max(0,Object.keys(this.players).length-1)*280;this.boss={type:'maestro',x:745,y:380,hp:max,max,phase:'duel',timer:5,cycle:0,tx:0,ty:0,laser:620,shot:0};}else{let max=((i===9?470:620)+Math.max(0,Object.keys(this.players).length-1)*110)*(i===9?3:5);this.boss={type:i===9?'cat':'corn',x:720,y:375,hp:max,max,phase:i===9?'rise':'burrow',timer:1.3,cycle:0,tx:680,ty:375,ball:0,extraIndex:0};}}
 spawnSector(zone){const i=this.level,n=3+Math.floor(i/5)+Math.max(0,Object.keys(this.players).length-1);for(let j=0;j<n;j++){let hp=3*(24+i*4);this.enemies.push({id:++this.serial,x:zone*SECTOR+430+(j%5)*88,y:305+((j*53+i*23+zone*31)%158),hp,max:hp,type:j===n-1?4:(i+j+zone)%4,cd:.7+j*.18,hit:0,face:-1,ai:'seek',wind:0,tx:0,ty:0,walk:0,zone});}this.sector=zone;this.gate=(zone+1)*SECTOR;this.exitOpen=false;}
 shoot(x,y,dx,dy,owner,damage){const L=Math.hypot(dx,dy)||1,speed=owner?510:365;if(this.arrows.length>=80)return;this.arrows.push({id:++this.serial,x,y,vx:dx/L*speed,vy:dy/L*speed,owner,damage,life:owner?1.1:1.35});}
 fireBow(p){if(playerLevel(p.xp)<10||p.bcd||p.guard||p.down)return;const targets=[...this.enemies.filter(e=>e.hp>0),...(this.boss?.hp>0?[this.boss]:[])];let b=this.boss;if(b?.type==='cat'&&b.phase==='ball')targets.push({x:b.tx,y:b.ty});const target=targets.filter(e=>near(p,e,470)&&(e.x-p.x)*p.face>=-20).sort((a,b)=>dist(p,a)-dist(p,b))[0];let dx=target?target.x-p.x:p.face,dy=target?target.y-p.y:0;p.bcd=.85;p.bow=.34;this.shoot(p.x+p.face*22,p.y,dx,dy,p.id,11+Math.floor(p.stats[0]*1.5));}
 updateArrows(dt,alive){for(let a of this.arrows){a.life-=dt;let old={x:a.x,y:a.y};a.x+=a.vx*dt;a.y+=a.vy*dt;const contact=(q,r)=>{let dx=a.x-old.x,dy=a.y-old.y,t=clamp(((q.x-old.x)*dx+(q.y-old.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(q.x-old.x-dx*t,(q.y-old.y-dy*t)*1.6)<r;};if(a.owner){let p=this.players[a.owner];if(!p){a.life=0;continue;}let b=this.boss;if(b?.hp>0&&b.type==='cat'&&b.phase==='ball'&&contact({x:b.tx,y:b.ty},36)){this.damageBoss(p,a.damage,true);a.life=0;continue;}let e=this.enemies.find(e=>e.hp>0&&contact(e,28));if(e){this.hit(p,e,e.ai==="block"?2:a.damage);a.life=0;}else if(b?.hp>0&&contact(b,62)){this.damageBoss(p,a.damage,false);a.life=0;}}else{let q=alive.find(q=>!q.down&&contact(q,25));if(q){this.hurt(q,a.damage);a.life=0;}}}this.arrows=this.arrows.filter(a=>a.life>0&&a.x>=0&&a.x<=this.width&&a.y>=250&&a.y<=515);}
 effect(type,x,y,extra={}){if(this.fx.length<100)this.fx.push({id:++this.serial,type,x,y,t:.35,...extra});}
 hurt(p,n){if(p.inv>0||p.down||p.z>30)return;p.hp=Math.max(0,p.hp-(p.guard?Math.ceil(n*.12):n));p.inv=p.guard?.24:.65;this.effect('hurt',p.x,p.y-30);if(!p.hp)p.down=true;}
 hit(p,e,n,melee=false){
   if(e.hp<=0)return;
   const perk=melee?swords[p.sword][3]:'',npc=Number.isInteger(e.type);
   if(npc&&e.ai==='block'&&melee&&!p.heavy&&perk!=='Perfuração'&&p.z===0){
     this.effect('impact',e.x,e.y-32);n=Math.ceil(n*.23);
   }
   if(npc&&melee){
     if(perk==='Ruptura')n=e.hp;
     if(perk==='Gelo')e.slow=1.5;
     if(perk==='Veneno'||perk==='Sangria'){e.poison=perk==='Sangria'?1.3:3;e.poisonOwner=p.id;e.dot=perk==='Sangria'?7:4;}
     if(perk==='Perfuração'&&e.type===4)n=Math.round(n*1.38);
     if(p.heavy||perk==='Impacto'){
       e.x=clamp(e.x+p.face*(p.heavy?36:14),e.zone*SECTOR+33,(e.zone+1)*SECTOR-40);
       if(e.type!==4&&p.heavy&&e.ai==='wind'){e.ai='recover';e.wind=.35}
     }
     if(perk==='Cura'&&p.combo===3)p.hp=Math.min(PLAYER_HP,p.hp+2);
     if(perk==='Mana')p.mp=Math.min(100,p.mp+5);
   }
   e.hp=Math.max(0,e.hp-n);e.hit=.17;
   this.effect('slash',e.x,e.y-28,{color:knights[p.k][1]});
   if(!e.hp){
    this.award(p,25);
    if(npc&&this.level%2===0&&this.items.length<30)this.items.push({id:++this.serial,type:'heal',x:e.x,y:e.y});
   }
 }
 strike(p,magic){let range=magic?[185,190,175,240,200,180][p.k]:105,damage=magic?[15,11,12,12,17,10][p.k]+p.stats[2]*2:Math.round((7+p.stats[0]*2+p.combo)*swords[p.sword][1]);if(!magic){
   if(swords[p.sword][3]==='Alcance')range+=26;
   if(p.heavy){range+=18;damage=Math.round(damage*2.12)}
   if(p.z>0)damage=Math.round(damage*1.26);
  }
  this.effect(magic?'spell':'arc',p.x+p.face*28,p.y-28-p.z*.6,{color:knights[p.k][1],k:p.k,t:.32});if(magic&&p.k===5)for(let q of Object.values(this.players))if(!q.down&&near(p,q,180))q.hp=Math.min(PLAYER_HP,q.hp+4+Math.floor(p.stats[2]/2));for(let e of this.enemies){if(e.hp>0&&near(p,e,range)&&(magic||((e.x-p.x)*p.face>=-24))){this.hit(p,e,damage,!magic);if(magic&&p.k===1)e.slow=2;if(magic&&p.k===2){e.poison=3;e.poisonOwner=p.id;}}}let b=this.boss;if(!b||b.hp<=0)return;if(b.type==='cat'&&b.phase==='ball'&&near(p,{x:b.tx,y:b.ty},range+30)){this.damageBoss(p,damage,true,magic?2:1);return;}if(near(p,b,range+70))this.damageBoss(p,damage,false);}
 damageBoss(p,damage,ball=false,ballPower=1){let b=this.boss;if(!b||b.hp<=0)return;if(ball&&b.type==='cat'&&b.phase==='ball'){b.ball-=ballPower;this.effect('slash',b.tx,b.ty);if(b.ball<=0){b.phase='cannon';b.timer=1;this.task++;this.effect('cannon',b.x,b.y-40,{t:1});}return;}let vuln=b.type==='cat'?b.phase==='stun'||b.phase==='rise':b.type==='maestro'?['duel','exposed','return'].includes(b.phase):b.phase==='exposed';if(vuln){this.hit(p,b,damage);if(b.type==='corn'&&this.items.length<35)this.items.push({id:++this.serial,type:'pop',x:clamp(b.x+(Math.random()-.5)*100,45,915),y:clamp(b.y+(Math.random()-.5)*80,285,485)});if(!b.hp){this.hazards=[];this.eachAward(150);if(b.type==='cat'){this.items.push({id:++this.serial,type:'legend',x:b.x,y:b.y});this.taskDone=true;this.mode='loot';this.timer=0;}else{this.mode='clear';this.timer=3;}}}}
 extra(b,alive){
  const cat=b.type==='cat',i=b.extraIndex++%4,p=alive[b.cycle%alive.length];
  const warning=b.hp<b.max*.45?.8:1.1;
  const name=(cat?['wave','rain','whirlpool','tail']:['kernels','roots','quakes','popburst'])[i];
  const add=(x,y,rx,ry,delay=0,damage=16,duration=.45,vx=0,vy=0)=>this.hazards.push({id:++this.serial,kind:name,x,y,rx,ry,delay:warning+delay,life:duration,damage,vx,vy,hit:[]});
  if(cat){
   if(i===0){for(let j=0;j<2;j++)add(100,300+j*125,65,42,j*.55,19,2.4,325,0);}
   if(i===1){for(let j=0;j<5;j++)add(clamp(p.x+(j-2)*104,55,905),clamp(p.y+(j%2?55:-45),280,485),48,40,j*.18,16,.45);}
   if(i===2){add(clamp(p.x,140,820),clamp(p.y,320,450),116,82,0,22,1.25);}
   if(i===3){for(let j=0;j<3;j++)add(480,300+j*90,480,22,j*.36,17,.27);}
  }else{
   if(i===0){for(let j=0;j<5;j++)add(55,285+j*50,22,18,j*.25,13,2.8,320,0);}
   if(i===1){for(let j=0;j<4;j++)add(clamp(p.x+(j-1.5)*110,55,905),380,27,115,j*.22,19,.55);}
   if(i===2){for(let j=0;j<3;j++)add(clamp(p.x+(j-1)*175,75,885),clamp(p.y,310,460),76,55,j*.48,20,.35);}
   if(i===3){for(let j=0;j<6;j++)add(120+(j%3)*330,310+Math.floor(j/3)*140,66,46,(j%3)*.38,16,.45);}
  }
  b.phase=name;b.timer=Math.max(...this.hazards.map(h=>h.delay+h.life))+.18;
 }
 updateHazards(dt,alive){for(let h of this.hazards){if(h.delay>0){h.delay=Math.max(0,h.delay-dt);continue;}h.life-=dt;if(h.life<=0)continue;h.x+=h.vx*dt;h.y+=h.vy*dt;for(let p of alive){if(p.down||h.hit.includes(p.id))continue;const dx=(p.x-h.x)/h.rx,dy=(p.y-h.y)/h.ry;if(dx*dx+dy*dy<=1&&p.z<=30&&p.inv<=0){this.hurt(p,h.damage);h.hit.push(p.id);}}}this.hazards=this.hazards.filter(h=>h.delay>0||h.life>0);}
 step(dt){this.time+=dt;this.fx=this.fx.filter(f=>(f.t-=dt)>0);if(this.mode==='lobby'||this.mode==='victory')return;if(this.mode==='intro'){if((this.timer-=dt)<=0)this.mode='fight';return;}if(this.mode==='clear'){if((this.timer-=dt)<=0){if(this.level===19){this.mode='victory';this.win=true;}else this.load(this.level+1);}return;}let ps=Object.values(this.players);if(!ps.length)return;if(this.mode==='fight'&&ps.every(p=>p.down)){this.mode='retry';this.timer=2.8;}if(this.mode==='retry'){if((this.timer-=dt)<=0)this.load(this.level);return;}
 for(let p of ps){for(let key of ['attack','magic','cd','mcd','bcd','bow','inv','comboTime'])p[key]=Math.max(0,p[key]-dt);if(!p.comboTime)p.combo=0;if(p.down)continue;let k=this.time-p.last<.65?p.input:{};p.guard=!!k.g;let dx=clamp((k.x||0)+Number(!!k.r)-Number(!!k.l),-1,1),dy=clamp((k.y||0)+Number(!!k.d)-Number(!!k.u),-1,1);let speed=(170+p.stats[1]*9)*(p.guard?.48:1);p.dx=dx*speed;p.dy=dy*speed;if(dx||dy){let len=Math.max(1,Math.hypot(dx,dy));p.x=clamp(p.x+dx/len*speed*dt,35,this.boss?925:Math.min(this.width-35,this.gate+(this.exitOpen?95:-55)));p.y=clamp(p.y+dy/len*speed*dt,270,495);p.walk+=dt*11;if(Math.abs(dx)>.12)p.face=Math.sign(dx);}else p.walk=0; if(k.j&&!p.jumpHeld&&p.z===0&&!p.guard){p.jv=405;p.airHits=0}
 p.jumpHeld=!!k.j;
 if(p.z>0||p.jv>0){
   p.jv-=1160*dt;p.z=Math.max(0,p.z+p.jv*dt);
   if(!p.z)p.jv=0;
 }
 p.mp=Math.min(100,p.mp+dt*12);
 if((k.a||k.h)&&!p.cd&&!p.guard&&(!p.z||p.airHits<3)){
   p.heavy=!!k.h;p.combo=p.combo%3+1;p.comboTime=.88;p.attack=.24;
   p.cd=(p.heavy?.56:p.z?.19:p.combo===3?.38:.244)*(swords[p.sword][3]==='Rapidez'?.75:1);
   if(p.z){p.airHits++;if(p.heavy)p.jv=-480;}
   this.strike(p,false);
 }
if(k.m&&!p.mcd&&p.mp>=24&&!p.guard){p.mp-=24;p.magic=.32;p.mcd=.75;this.strike(p,true);}if(k.b)this.fireBow(p);for(let item of this.items){if(item.used||!near(p,item,32))continue;if(item.type==='legend'){if(!p.owned.includes(4)){p.owned.push(4);p.sword=4;this.effect('reward',p.x,p.y-45,{t:1.2});}continue;}item.used=true;if(['relic','lantern','crate','rescue'].includes(item.type)){this.task++;this.award(p,15);if(this.task>=3&&!this.taskDone){this.taskDone=true;this.eachAward(50);}}else p.hp=Math.min(PLAYER_HP,p.hp+(item.type==='pop'?2:10));}for(let q of ps)if(q.down&&p.guard&&near(p,q,40)){q.revive=(q.revive||0)+dt;if(q.revive>1.4){q.down=false;q.hp=24;q.revive=0;q.inv=2;}}}
 this.items=this.items.filter(i=>!i.used);if(this.mode==='loot'){this.timer+=dt;if(ps.every(p=>p.owned.includes(4)||p.down)||this.timer>25){this.mode='clear';this.timer=3;}return;}let alive=ps.filter(p=>!p.down);if(!alive.length)return;
 for(let e of this.enemies){if(!e.hp)continue;e.hit=Math.max(0,e.hit-dt);e.cd-=dt;e.slow=Math.max(0,(e.slow||0)-dt);if(e.poison>0){e.poison-=dt;e.hp=Math.max(0,e.hp-dt*(e.dot||2));if(!e.hp){if(e.poisonOwner&&this.players[e.poisonOwner])this.award(this.players[e.poisonOwner],25);continue;}} const score=q=>dist(q,e)+(q.guard?59:0)+q.hp*.52+this.enemies.filter(o=>o!==e&&o.hp&&o.target===q.id).length*54;
 let p=alive.reduce((a,b)=>score(a)<score(b)?a:b);
 e.target=p.id;
 let d=dist(p,e);e.face=p.x<e.x?-1:1;
 const ranged=e.type===3,heavy=e.type===4,reach=ranged?300:heavy?68:59,damage=heavy?20+Math.floor(this.level/2):13+Math.floor(this.level/2)+e.type;
 let v=(heavy?36+this.level*1.2:69+this.level*2+e.type*9)*(e.slow>0?.45:1);
 const lo=e.zone*SECTOR+35,hi=(e.zone+1)*SECTOR-35;
 e.defCD=Math.max(0,(e.defCD||0)-dt);
 if(e.ai==='dodge'){
    e.y=clamp(e.y+e.evade*dt*275,270,495);e.x=clamp(e.x-e.face*dt*58,lo,hi);
    if((e.wind-=dt)<=0)e.ai='seek';
    continue;
 }
 if(e.ai==='block'){
    if((e.wind-=dt)<=0)e.ai='seek';
    continue;
 }
 if(e.ai==='wind'){
    e.wind-=dt;
    if(e.wind<=0){
      e.ai='recover';e.wind=.48;e.cd=heavy?1.95:1.16+e.type*.15;
      if(e.bowAttack)this.shoot(e.x,e.y,e.tx-e.x,e.ty-e.y,null,Math.max(8,damage-3));
      else for(let q of alive)if(near(q,{x:e.tx,y:e.ty},64)&&near(q,e,105)){
        this.hurt(q,damage);this.effect('slash',q.x,q.y-20);
      }
    }
    continue;
 }
 if(e.ai==='recover'){e.wind-=dt;if(e.wind>0)continue;e.ai='seek';}
 if(!heavy&&!e.defCD&&((p.attack&&d<104&&!p.heavy)||this.arrows.some(a=>a.owner&&(e.x-a.x)*a.vx>0&&Math.abs(e.y-a.y)<31&&Math.abs(e.x-a.x)<128))){
   e.defCD=2.6+(e.id%4)*.37;
   if(e.type===1){e.ai='block';e.wind=.49}
   else{e.ai='dodge';e.wind=.24;e.evade=e.y<340?1:e.y>425?-1:e.id%2?-1:1}
   continue;
 }
 if(e.hit>0)continue;
 const busy=this.enemies.filter(o=>o!==e&&o.ai==='wind'&&o.target===p.id).length;
 if(busy<2&&(d<=reach||(!ranged&&!heavy&&d>=145&&d<=315&&(e.id+Math.floor(this.time/3))%4===0))&&e.cd<=0){
   e.ai='wind';e.bowAttack=ranged||d>reach;e.wind=e.bowAttack?.66:heavy?.77:.44;
   const look=e.bowAttack?.23:.09;
   e.tx=clamp(p.x+look*(p.dx||0),lo,hi);e.ty=clamp(p.y+look*(p.dy||0),270,495);
   continue;
 }
 let dx=p.x-e.x,dy=p.y-e.y;
 if(ranged&&d<161){
   if(e.x<lo+26||e.x>hi-26){dx=0;dy=e.y<380?1:-1}
   else {dx=-dx;dy=-dy}
 }else if(!ranged&&d>reach){
   const flank=e.id%2?1:-1;
   dx+=clamp(p.x+flank*35,lo,hi)-p.x;
   dy+=clamp(p.y+(e.id%3-1)*Math.min(53,(d-reach)*.44),275,490)-p.y;
 }else if(d<=reach-6){dx=0;dy=0}
 for(const other of this.enemies){
   if(other===e||!other.hp)continue;
   let sep=dist(e,other);
   if(sep<39&&sep>0){dx+=(e.x-other.x)/sep*(39-sep)*1.45;dy+=(e.y-other.y)/sep*(39-sep)*1.45}
 }
 let L=Math.max(1,Math.hypot(dx,dy));
 e.x=clamp(e.x+dx/L*v*dt,lo,hi);e.y=clamp(e.y+dy/L*v*dt,270,495);
 e.walk=L>1?e.walk+dt*10:0;
 }
this.enemies=this.enemies.filter(e=>e.hp>0);this.updateArrows(dt,alive);if(this.mode!=='fight')return;if(!this.boss)this.updateHazards(dt,alive);if(!this.boss&&!this.enemies.length){this.exitOpen=true;if(this.sector+1<this.sectors){if(alive.some(p=>p.x>=this.gate-15))this.spawnSector(this.sector+1);}else if(alive.some(p=>p.x>=this.width-90)){this.mode='clear';this.timer=this.taskDone?2.5:4;this.eachAward(70);}return;}
 let b=this.boss;if(!b||!b.hp)return;this.updateHazards(dt,alive);b.timer-=dt;let p=alive[b.cycle%alive.length];
 if(b.type==='maestro'){
 const bomb=(x,y,delay)=>this.hazards.push({id:++this.serial,kind:'bomb',x:clamp(x,45,915),y:clamp(y,280,485),rx:65,ry:47,delay,life:.45,damage:23,vx:0,vy:0,hit:[]});
 if(b.phase==='return'){ // Run back to the instrument instead of teleporting.
 const dx=785-b.x,dy=380-b.y,d=Math.hypot(dx,dy);b.face=dx<0?-1:1;b.running=d>8;if(d>8){const step=Math.min(d,170*dt);b.x+=dx/d*step;b.y+=dy/d*step;b.walk=(b.walk||0)+dt*16;}else{b.x=785;b.y=380;b.running=false;b.phase='music';b.timer=8;b.shot=0;b.running=false;}}
 else if(b.phase==='music'){for(const q of alive)if(q.x>=b.laser-14){q.x=b.laser-92;q.y=clamp(q.y,270,495);if(q.inv<=0){const guard=q.guard;q.guard=false;this.hurt(q,18);q.guard=guard;}this.effect('impact',b.laser-14,q.y,{color:'#ff4768'});}b.shot-=dt;if(b.shot<=0){b.shot=1.1;bomb(p.x,p.y,.85);bomb(p.x-105,p.y+55,1.15);this.effect('cannon',b.x-45,b.y-75,{t:.4});}if(b.timer<=0){b.phase='exposed';b.timer=5;b.action='';b.attackCd=0;this.hazards=[];}}
 else if(b.phase==='exposed'||b.phase==='duel'){
 // The shield is down, not the Maestro. Attacks have independent timers so the vulnerability never disappears mid-swing.
 const target=alive.reduce((a,q)=>dist(a,b)<=dist(q,b)?a:q),d=dist(b,target),fast=b.hp<b.max*.45;
 b.rangedCd=Math.max(0,(b.rangedCd||0)-dt);const distant=alive.filter(q=>dist(q,b)>190).sort((a,q)=>dist(q,b)-dist(a,b))[0];if(distant&&d<=130&&b.rangedCd<=0){bomb(distant.x,distant.y,.85);b.rangedCd=fast?1.25:1.7;}b.face=target.x<b.x?-1:1;b.running=false;b.attackCd=Math.max(0,(b.attackCd||0)-dt);
 if(b.action==='wind'){b.actionTime-=dt;if(b.actionTime<=0){b.action='swing';b.actionTime=.3;for(const q of alive)if(near(q,b,128)&&((q.x-b.x)*b.swingFace>=-32))this.hurt(q,24);this.effect('slash',b.x+b.swingFace*55,b.y-35,{color:'#71e6ff',t:.4});}}
 else if(b.action==='swing'){b.actionTime-=dt;if(b.actionTime<=0){b.action='';b.attackCd=fast?.32:.5;}}
 else if(b.action==='throw'){b.actionTime-=dt;if(b.actionTime<=0){b.action='';b.attackCd=fast?.48:.72;}}
 else {if(d>78){const speed=fast?175:148;b.running=true;b.walk=(b.walk||0)+dt*16;b.x=clamp(b.x+(target.x-b.x)/d*speed*dt,80,880);b.y=clamp(b.y+(target.y-b.y)/d*speed*dt,290,480);}if(b.attackCd<=0){if(d<=130){b.action='wind';b.actionTime=fast?.24:.36;b.swingFace=b.face;b.tx=target.x;b.ty=target.y;}else{const far=alive.reduce((a,q)=>dist(a,b)>=dist(q,b)?a:q);bomb(far.x,far.y,fast?.65:.85);b.action='throw';b.actionTime=.24;this.effect('cannon',b.x+b.face*30,b.y-65,{t:.3});}}}
 if(b.timer<=0&&b.action!=='wind'&&b.action!=='swing'){b.phase='return';b.timer=0;b.action='';b.attackCd=0;b.running=false;}
 }return;
 }
 if(['wave','rain','whirlpool','tail','kernels','roots','quakes','popburst'].includes(b.phase)){if(b.timer<=0){b.phase=b.type==='cat'?'stun':'exposed';b.timer=b.type==='cat'?3.1:3.5;}return;}
 if(b.type==='cat'){if(b.phase==='rise'&&b.timer<=0){b.phase='pawWarn';b.timer=.8;b.tx=p.x;b.ty=p.y;}else if(b.phase==='pawWarn'&&b.timer<=0){for(let q of alive)if(near(q,{x:b.tx,y:b.ty},92))this.hurt(q,24);this.effect('impact',b.tx,b.ty,{t:.6});b.phase='paw';b.timer=.5;}else if(b.phase==='paw'&&b.timer<=0){b.cycle++;if(b.cycle%2===0){this.extra(b,alive);}else if(b.cycle%4===1||b.hp>b.max/2){b.phase='ball';b.ball=3;b.tx=clamp(b.x-135,100,800);b.ty=b.y;b.timer=7;}else{b.phase='dashWarn';b.tx=p.x;b.ty=p.y;b.timer=1;}}else if(b.phase==='ball'&&b.timer<=0){for(let q of alive)if(near(q,{x:b.tx,y:b.ty},170))this.hurt(q,18);b.phase='rise';b.timer=1.4;}else if(b.phase==='cannon'&&b.timer<=0){b.phase='stun';b.timer=4;b.hp=Math.max(1,b.hp-75);this.effect('impact',b.x,b.y-40,{t:.8});}else if(b.phase==='stun'&&b.timer<=0){b.phase='rise';b.timer=1.3;}else if(b.phase==='dashWarn'&&b.timer<=0){b.phase='dash';b.timer=.9;}else if(b.phase==='dash'){b.x+=(b.tx-b.x)*dt*6;b.y+=(b.ty-b.y)*dt*6;for(let q of alive)if(near(q,b,80))this.hurt(q,25);if(b.timer<=0){b.x=720;b.y=375;b.phase='ball';b.ball=3;b.tx=585;b.ty=375;b.timer=7;}}}else{let fast=b.hp<b.max*.45;if(b.phase==='burrow'&&b.timer<=0){b.phase='warning';b.x=clamp(p.x+60,70,890);b.y=clamp(p.y,280,480);b.timer=fast?.48:.9;}else if(b.phase==='warning'&&b.timer<=0){b.phase='exposed';b.timer=fast?1.45:2.8;for(let q of alive)if(near(q,b,80))this.hurt(q,23);this.effect('impact',b.x,b.y,{t:.6});}else if(b.phase==='exposed'&&b.timer<=0){b.phase='spinWarn';b.timer=.55;b.tx=p.x;b.ty=p.y;}else if(b.phase==='spinWarn'&&b.timer<=0){b.phase='spin';b.timer=fast?1.15:.85;}else if(b.phase==='spin'){b.x+=(b.tx-b.x)*dt*3;b.y+=(b.ty-b.y)*dt*3;for(let q of alive)if(near(q,b,75))this.hurt(q,20);if(b.timer<=0){b.cycle++;if(b.cycle%2===1)this.extra(b,alive);else{b.phase='burrow';b.timer=fast?.6:1.4;}}}}}
 snapshot(){return {level:this.level,mode:this.mode,timer:this.timer,task:this.task,taskDone:this.taskDone,time:this.time,width:this.width,sector:this.sector,sectors:this.sectors,gate:this.gate,exitOpen:this.exitOpen,arrows:this.arrows,players:Object.values(this.players).map(({input,last,...p})=>p),enemies:this.enemies,items:this.items,fx:this.fx,hazards:this.hazards.map(({hit,...h})=>h),boss:this.boss};}
}
root.Breachers={Game,stages,knights,swords,quests,story,PLAYER_HP,INTRO_FIRST,INTRO_STAGE,playerLevel,xpThreshold,mapSectors};if(typeof module!=='undefined')module.exports=root.Breachers;
})(typeof window==='undefined'?globalThis:window);
