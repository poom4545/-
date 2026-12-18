/* ---------- Shell & routing ---------- */
function labelOf(v){var m=MENU[ME.role].find(function(x){return x[0]===v});return m?m[1]:''}
function renderApp(){
 var m=MENU[ME.role],ini=ME.name.replace(/^(นาย|นางสาว|นาง)/,'').trim().charAt(0)||'ผ';
 $('#root').innerHTML='<div class="app"><aside class="sidebar" id="sidebar"><div class="brand"><div class="logo">นย</div><div><div class="b1">ครุภัณฑ์งานพัสดุ</div><div class="b2">วิทยาลัยเทคนิคนครนายก</div></div></div><div class="role-tag">'+ic('shield',14)+' '+esc(ROLES[ME.role])+'</div><nav>'+
 m.map(function(x){return '<a href="#" class="nav-i" data-act="nav" data-v="'+x[0]+'">'+ic(x[2],19)+'<span>'+x[1]+'</span></a>'}).join('')+'</nav><div class="side-foot"><div>พัฒนาโดย</div><b>นายวรธวัช ธนูศร</b><div>ทส.3/1 แผนกวิชาเทคโนโลยีสารสนเทศ</div></div></aside><div class="scrim" data-act="side-close"></div>'+
 '<div class="content"><header class="topbar"><button class="icon-btn mob-only" data-act="side-open" aria-label="เปิดเมนู">'+ic('menu',22)+'</button><span class="t-brand">ครุภัณฑ์งานพัสดุ</span><div class="chip-user"><div style="text-align:right;min-width:0"><div class="u-name">'+esc(ME.name)+'</div><div class="u-role">'+esc(ROLES[ME.role])+'</div></div><div class="avatar">'+esc(ini)+'</div><button class="btn sm" data-act="logout">'+ic('out',16)+' ออกจากระบบ</button></div></header><main id="main" class="main"></main><footer class="foot">ระบบบริหารจัดการครุภัณฑ์งานพัสดุ วิทยาลัยเทคนิคนครนายก · โครงงานนักศึกษา แผนกวิชาเทคโนโลยีสารสนเทศ · ผู้จัดทำ นายวรธวัช ธนูศร ทส.3/1</footer></div></div>';
 go(VIEW)}
function go(v,keep){
 if(!MENU[ME.role].some(function(x){return x[0]===v}))v=MENU[ME.role][0][0];
 VIEW=v;ST[v]=ST[v]||{};killCharts();
 $('#main').innerHTML=VIEWS[v]();if(TBL[v])TBL[v]();if(AFTER[v])AFTER[v]();
 $$('.nav-i').forEach(function(a){a.classList.toggle('on',a.dataset.v===v)});
 $('#sidebar').classList.remove('open');$('.scrim').classList.remove('open');
 if(!keep)window.scrollTo(0,0)}
function refresh(){var y=window.scrollY;go(VIEW,true);window.scrollTo(0,y)}
function login(u,msg){ME=u;try{localStorage.setItem(SKEY,u.id)}catch(e){}VIEW='';addLog('เข้าสู่ระบบ');save();renderApp();toast(msg||('ยินดีต้อนรับ '+u.name))}
function renderLogin(tab){
 tab=tab||'login';
 var demos=[['admin@nyc.ac.th','ผู้ดูแลระบบ (Admin)'],['staff@nyc.ac.th','เจ้าหน้าที่พัสดุ'],['teacher@nyc.ac.th','อาจารย์และบุคลากร'],['library@nyc.ac.th','เจ้าหน้าที่ห้องสมุด']];
 var form=tab==='login'?
 '<form data-form="login" novalidate class="form-grid" style="grid-template-columns:1fr">'+F.fld('อีเมล','email',F.in('email','',{type:'email',ph:'name@nyc.ac.th'}),{req:1})+F.fld('รหัสผ่าน','password',F.in('password','',{type:'password',ph:'อย่างน้อย 6 ตัวอักษร'}),{req:1})+'<button class="btn pri" style="justify-content:center">เข้าสู่ระบบ</button></form>'+
 '<div style="margin:20px 0 8px" class="muted">ทดลองใช้งานด่วน (Quick Demo Login)</div><div class="demo">'+demos.map(function(d){return '<button data-act="demo" data-e="'+d[0]+'"><b>'+d[1]+'</b><span>'+d[0]+'</span></button>'}).join('')+'</div>':
 '<form data-form="signup" novalidate class="form-grid">'+F.fld('ชื่อ-สกุล','name',F.in('name','',{ph:'เช่น นายสมชาย ใจดี'}),{req:1,cls:'full'})+F.fld('อีเมล','email',F.in('email','',{type:'email'}),{req:1,cls:'full'})+F.fld('รหัสผ่าน','password',F.in('password','',{type:'password'}),{req:1})+F.fld('ยืนยันรหัสผ่าน','password2',F.in('password2','',{type:'password'}),{req:1})+
 F.fld('บทบาทผู้ใช้งาน','role',F.sel('role',[['teacher',ROLES.teacher],['library',ROLES.library],['staff',ROLES.staff],['admin',ROLES.admin]],'teacher',{blank:false,attr:'data-chg="su-role"'}),{req:1,cls:'full'})+
 '<div class="full" id="code-box" hidden>'+F.fld('รหัสยืนยันสิทธิ์เจ้าหน้าที่','code',F.in('code','',{ph:'รหัสสำหรับพัสดุ/ผู้ดูแลระบบ'}),{req:1,hint:'สำหรับทดสอบ ใช้รหัส <b>'+SIGNUP_CODE+'</b>'})+'</div>'+
 F.fld('ฝ่าย / งาน / แผนกวิชาที่สังกัด','unitId',F.sel('unitId',DB.units.filter(function(u){return u.type!=='ฝ่าย'}).map(function(u){return [u.id,u.type+u.name]}),''),{req:1,cls:'full'})+F.fld('ตำแหน่ง (ถ้ามี)','position',F.in('position','',{ph:'เช่น อาจารย์'}),{cls:'full'})+'<button class="btn pri full" style="justify-content:center">สมัครสมาชิก</button></form>';
 $('#root').innerHTML='<div class="login"><section class="l-brand"><div class="brand" style="padding:0"><div class="logo">นย</div><div><div class="b1">วิทยาลัยเทคนิคนครนายก</div><div class="b2">Nakhon Nayok Technical College</div></div></div><h1>ระบบบริหารจัดการครุภัณฑ์งานพัสดุ</h1><p>ทะเบียนครุภัณฑ์ เบิก-ยืม แจ้งซ่อม ตรวจนับประจำปี และจำหน่ายตามระเบียบพัสดุภาครัฐ ในระบบเดียว</p><ul>'+
 ['admin','staff','teacher','library'].map(function(r){return '<li>'+ic({admin:'shield',staff:'box',teacher:'contact',library:'file'}[r],18)+'<span>'+ROLES[r]+'</span></li>'}).join('')+'</ul><div class="credit">โครงงานนักศึกษา แผนกวิชาเทคโนโลยีสารสนเทศ<br>ผู้จัดทำ: <b>นายวรธวัช ธนูศร ทส.3/1</b></div></section><section class="l-form"><div class="l-card"><h2 style="font-size:24px;margin-bottom:14px">'+(tab==='login'?'เข้าสู่ระบบ':'สมัครสมาชิก')+'</h2><div class="tabs"><button data-act="ltab" data-v="login" class="'+(tab==='login'?'on':'')+'">เข้าสู่ระบบ</button><button data-act="ltab" data-v="signup" class="'+(tab==='signup'?'on':'')+'">สมัครสมาชิก</button></div>'+form+'</div></section></div>'}
FORMS.login=function(f){var v=fd(f),er={};
 if(!v.email)er.email='กรุณากรอกอีเมล';else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))er.email='รูปแบบอีเมลไม่ถูกต้อง';
 if(!v.password)er.password='กรุณากรอกรหัสผ่าน';
 if(showErr(f,er))return;
 var u=DB.users.find(function(x){return x.email.toLowerCase()===v.email.toLowerCase()&&x.password===v.password});
 if(!u){showErr(f,{password:'อีเมลหรือรหัสผ่านไม่ถูกต้อง'});return}
 if(!u.active){showErr(f,{email:'บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ'});return}
 login(u)};
FORMS.signup=function(f){var v=fd(f),er={};
 if(!v.name||v.name.length<3)er.name='กรุณากรอกชื่อ-สกุล (อย่างน้อย 3 ตัวอักษร)';
 if(!v.email)er.email='กรุณากรอกอีเมล';else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))er.email='รูปแบบอีเมลไม่ถูกต้อง';else if(DB.users.some(function(x){return x.email.toLowerCase()===v.email.toLowerCase()}))er.email='อีเมลนี้ถูกใช้สมัครแล้ว';
 if(!v.password||v.password.length<6)er.password='รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
 if(v.password2!==v.password)er.password2='รหัสผ่านทั้งสองช่องไม่ตรงกัน';
 if((v.role==='staff'||v.role==='admin')&&v.code!==SIGNUP_CODE)er.code='รหัสยืนยันสิทธิ์ไม่ถูกต้อง';
 if(!v.unitId)er.unitId='กรุณาเลือกหน่วยงานที่สังกัด';
 if(showErr(f,er))return;
 var u={id:uid('u'),name:v.name,email:v.email,password:v.password,role:v.role,unitId:v.unitId,position:v.position||ROLES[v.role],phone:'',active:true};
 DB.users.push(u);login(u,'สมัครสมาชิกสำเร็จ ยินดีต้อนรับ '+u.name)};
CHG['su-role']=function(el){$('#code-box').hidden=!(el.value==='staff'||el.value==='admin')};
ACT.ltab=function(t){renderLogin(t.dataset.v)};
ACT.demo=function(t){var u=DB.users.find(function(x){return x.email===t.dataset.e});if(u)login(u)};
ACT.logout=function(){addLog('ออกจากระบบ');save();ME=null;try{localStorage.removeItem(SKEY)}catch(e){}killCharts();renderLogin()};
ACT.nav=function(t){go(t.dataset.v)};
ACT['side-open']=function(){$('#sidebar').classList.add('open');$('.scrim').classList.add('open')};
ACT['side-close']=function(){$('#sidebar').classList.remove('open');$('.scrim').classList.remove('open')};
ACT['modal-close']=closeModal;
ACT['confirm-ok']=function(){var f=OKFN;OKFN=null;closeModal();if(f)f()};
ACT.chip=function(t){ST[VIEW][t.dataset.k]=t.dataset.v;refresh()};
ACT.print=function(){toast('กำลังเปิดหน้าต่างพิมพ์ (หากไม่แสดง ให้เปิดไฟล์ HTML ในเบราว์เซอร์แล้วกด Ctrl+P)');try{window.print()}catch(e){}};