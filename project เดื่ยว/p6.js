/* ---------- อาจารย์ / ห้องสมุด ---------- */
VIEWS['u-request']=function(){var s=ST['u-request'];
 return ph('ตรวจสอบรายการและยื่นคำขอเบิก-ยืมครุภัณฑ์','ค้นหาครุภัณฑ์ที่พร้อมใช้งาน แล้วกดยื่นคำขอ')+
 '<div class="filters"><input data-f="q" type="search" placeholder="ค้นหาครุภัณฑ์ รหัส / ชื่อ / สถานที่" value="'+esc(s.q||'')+'" aria-label="ค้นหา">'+F.sel('cat',CATS,s.cat||'',{blank:'ทุกหมวดหมู่',attr:'data-f="cat"'})+'</div><div id="tbl"></div><h3 style="margin:22px 0 8px">คำขอของฉัน</h3><div id="tbl2"></div>'};
TBL['u-request']=function(){var s=ST['u-request'],q=(s.q||'').toLowerCase();
 var rows=DB.assets.filter(function(a){return a.status==='good'&&availQty(a)>0&&(!s.cat||a.cat===s.cat)&&(!q||(a.code+' '+a.name+' '+a.location).toLowerCase().indexOf(q)>=0)});
 $('#tbl').innerHTML=rows.length?'<div class="tw"><table><thead><tr><th>รหัส</th><th>ชื่อรายการ</th><th>หมวดหมู่</th><th>สถานที่จัดเก็บ</th><th class="r">คงเหลือ</th><th></th></tr></thead><tbody>'+rows.map(function(a){return '<tr><td class="num">'+esc(a.code)+'</td><td><b>'+esc(a.name)+'</b></td><td>'+esc(a.cat)+'</td><td>'+esc(a.location)+'</td><td class="r num">'+availQty(a)+' / '+a.qty+' '+esc(a.unit)+'</td><td><button class="btn sm pri" data-act="req-new" data-id="'+esc(a.code)+'">ยื่นคำขอ</button></td></tr>'}).join('')+'</tbody></table></div>':empty('ไม่พบครุภัณฑ์ที่พร้อมให้ยืม');
 var mine=DB.requests.filter(function(r){return r.userId===ME.id}).sort(function(a,b){return b.createdAt-a.createdAt});
 $('#tbl2').innerHTML=mine.length?'<div class="tw"><table><thead><tr><th>ครุภัณฑ์</th><th>ช่วงเวลายืม</th><th>เหตุผล</th><th>สถานะ</th><th></th></tr></thead><tbody>'+mine.map(function(r){return '<tr><td>'+esc(r.assetName)+' ×'+r.qty+'</td><td class="num">'+fmtD(r.borrowDate)+' – '+fmtD(r.dueDate)+(isOverdue(r)?'<div><span class="badge tone-bad bad">เกินกำหนดคืน</span></div>':'')+'</td><td style="min-width:180px">'+esc(r.reason)+(r.note?'<div class="sub">เจ้าหน้าที่: '+esc(r.note)+'</div>':'')+'</td><td>'+badge(r.status,REQS)+'</td><td>'+(r.status==='pending'?'<button class="btn sm dng" data-act="req-cancel" data-id="'+r.id+'">ยกเลิกคำขอ</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':empty('ยังไม่มีคำขอ')};
ACT['req-new']=function(t){var a=assetBy(t.dataset.id);if(!a)return;
 openModal('ยื่นคำขอเบิก-ยืม','<div class="sum-box"><b>'+esc(a.name)+'</b><br><span class="sub num">'+esc(a.code)+' · คงเหลือ '+availQty(a)+' '+esc(a.unit)+'</span></div><form data-form="request" data-code="'+esc(a.code)+'" novalidate class="form-grid">'+
 F.fld('จำนวนที่ต้องการ','qty',F.in('qty',1,{type:'number',attr:'min="1" max="'+availQty(a)+'"'}),{req:1,hint:'ไม่เกิน '+availQty(a)+' '+esc(a.unit)})+'<div></div>'+
 F.fld('วันที่ต้องการยืม','borrowDate',F.in('borrowDate',todayISO(),{type:'date',attr:'min="'+todayISO()+'"'}),{req:1})+F.fld('วันที่กำหนดคืน','dueDate',F.in('dueDate',addDays(7),{type:'date',attr:'min="'+todayISO()+'"'}),{req:1})+
 '<div class="full">'+F.fld('เหตุผลการนำไปใช้งาน','reason',F.ta('reason','',{ph:'ระบุวัตถุประสงค์การใช้งาน'}),{req:1})+'</div><div class="modal-f full"><button type="button" class="btn" data-act="modal-close">ยกเลิก</button><button class="btn pri">'+ic('send',16)+' ส่งคำขอ</button></div></form>')};
FORMS.request=function(f){var v=fd(f),a=assetBy(f.dataset.code),er={},q=Number(v.qty);
 if(!a){toast('ไม่พบครุภัณฑ์นี้ในทะเบียน','err');return}
 if(v.qty===''||!Number.isInteger(q)||q<1)er.qty='กรุณากรอกจำนวนเป็นจำนวนเต็มตั้งแต่ 1';else if(q>availQty(a))er.qty='ยืมเกินจำนวนคงเหลือไม่ได้ (คงเหลือ '+availQty(a)+' '+a.unit+')';
 if(!v.borrowDate)er.borrowDate='กรุณาเลือกวันที่ต้องการยืม';else if(v.borrowDate<todayISO())er.borrowDate='วันที่ยืมต้องไม่ย้อนหลัง';
 if(!v.dueDate)er.dueDate='กรุณาเลือกวันที่กำหนดคืน';else if(v.borrowDate&&v.dueDate<v.borrowDate)er.dueDate='วันที่กำหนดคืนต้องไม่ก่อนวันที่ยืม';
 if(!v.reason||v.reason.length<5)er.reason='กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร';
 if(showErr(f,er))return;
 DB.requests.push({id:uid('q'),assetCode:a.code,assetName:a.name,userId:ME.id,userName:ME.name,unitName:unitName(ME.unitId),qty:q,borrowDate:v.borrowDate,dueDate:v.dueDate,reason:v.reason,status:'pending',createdAt:Date.now(),decidedAt:0,decidedBy:'',note:'',returnDate:'',returnedAt:0,returnCond:''});
 addLog('ยื่นคำขอยืม '+a.name+' x'+q);save();closeModal();toast('ส่งคำขอเรียบร้อย รอเจ้าหน้าที่พัสดุอนุมัติ');refresh()};
ACT['req-cancel']=function(t){var r=DB.requests.find(function(x){return x.id===t.dataset.id});if(!r)return;
 confirmBox({title:'ยกเลิกคำขอ',msg:'ยกเลิกคำขอยืม <b>'+esc(r.assetName)+'</b> ใช่หรือไม่?',ok:'ยกเลิกคำขอ',danger:1,onOk:function(){DB.requests=DB.requests.filter(function(x){return x.id!==r.id});addLog('ยกเลิกคำขอยืม '+r.assetName);save();toast('ยกเลิกคำขอแล้ว');refresh()}})};
VIEWS['u-repair']=function(){
 return ph('แจ้งซ่อมครุภัณฑ์และติดตามสถานะ','เลือกครุภัณฑ์ที่พบปัญหา ระบุอาการ แล้วส่งเรื่องให้เจ้าหน้าที่พัสดุ')+
 '<div class="card" style="margin-bottom:18px"><form data-form="repair" novalidate class="form-grid">'+F.fld('ครุภัณฑ์ที่ชำรุด','code',F.sel('code',DB.assets.map(function(a){return [a.code,a.code+' · '+a.name]}),''),{req:1,cls:'full'})+'<div class="full">'+F.fld('อาการชำรุดเสียหาย','symptom',F.ta('symptom','',{ph:'อธิบายอาการที่พบ เช่น เปิดเครื่องไม่ติด มีเสียงดังผิดปกติ'}),{req:1})+'</div>'+F.fld('ความเร่งด่วน','urgency',F.sel('urgency',['ปกติ','ด่วน'],'ปกติ',{blank:false}))+'<div class="full"><button class="btn pri">'+ic('wrench',16)+' ส่งเรื่องแจ้งซ่อม</button></div></form></div><h3 style="margin-bottom:8px">สถานะการซ่อมบำรุงของฉัน</h3><div id="tbl"></div>'};
TBL['u-repair']=function(){var rows=DB.repairs.filter(function(r){return r.userId===ME.id}).sort(function(a,b){return b.createdAt-a.createdAt});
 $('#tbl').innerHTML=rows.length?'<div class="tw"><table><thead><tr><th>ครุภัณฑ์</th><th>อาการ</th><th>วันที่แจ้ง</th><th>สถานะ</th><th>บันทึกจากช่าง</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td><b>'+esc(r.assetName)+'</b><div class="sub num">'+esc(r.assetCode)+'</div></td><td style="min-width:200px">'+esc(r.symptom)+'</td><td class="num">'+fmtD(isoDate(new Date(r.createdAt)))+'</td><td>'+badge(r.status,REPS)+'</td><td>'+esc(r.note||'-')+'</td></tr>'}).join('')+'</tbody></table></div>':empty('ยังไม่มีรายการแจ้งซ่อม')};
FORMS.repair=function(f){var v=fd(f),er={},a=v.code?assetBy(v.code):null;
 if(!a)er.code='กรุณาเลือกครุภัณฑ์ที่พบปัญหา';
 if(!v.symptom||v.symptom.length<8)er.symptom='กรุณาระบุอาการอย่างน้อย 8 ตัวอักษร';
 if(!er.code&&DB.repairs.some(function(r){return r.assetCode===a.code&&r.userId===ME.id&&r.status!=='done'}))er.code='คุณแจ้งซ่อมครุภัณฑ์นี้ไว้แล้ว และยังซ่อมไม่เสร็จ';
 if(showErr(f,er))return;
 DB.repairs.push({id:uid('r'),assetCode:a.code,assetName:a.name,userId:ME.id,userName:ME.name,unitName:unitName(ME.unitId),symptom:v.symptom,urgency:v.urgency,status:'pending',createdAt:Date.now(),updatedAt:Date.now(),note:''});
 addLog('แจ้งซ่อม '+a.name);save();f.reset();toast('ส่งเรื่องแจ้งซ่อมเรียบร้อย');TBL['u-repair']()};

/* ---------- Admin: ภาพรวมระบบ ---------- */
VIEWS['a-dash']=function(){
 var act=DB.users.filter(function(u){return u.active}).length,tl=DB.logs.filter(function(l){return isToday(l.ts)}).length;
 return ph('ภาพรวมระบบ','ผู้ดูแลระบบดูแลผู้ใช้งานและโครงสร้างองค์กร ส่วนงานครุภัณฑ์ดำเนินการโดยเจ้าหน้าที่พัสดุ')+
 '<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">'+statCard('ผู้ใช้งานทั้งหมด',num(DB.users.length),act+' บัญชีใช้งานอยู่','users','brand')+
 statCard('ฝ่าย / งาน / แผนกวิชา',num(DB.units.length),DB.units.filter(function(u){return u.type==='ฝ่าย'}).length+' ฝ่าย · '+DB.units.filter(function(u){return u.type==='งาน'}).length+' งาน · '+DB.units.filter(function(u){return u.type==='แผนกวิชา'}).length+' แผนกวิชา','building','info')+
 statCard('บุคลากรในทะเบียน',num(DB.people.length),'รวมหัวหน้าฝ่าย งาน และแผนกวิชา','contact','good')+statCard('กิจกรรมวันนี้',num(tl),'จากบันทึกการใช้งานระบบ','history','warn')+'</div>'+
 '<div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"><div class="card"><h3>ผู้ใช้งานแยกตามบทบาท</h3><div class="chart-box"><canvas id="c-roles" role="img" aria-label="กราฟผู้ใช้งานตามบทบาท"></canvas></div></div><div class="card"><h3>บุคลากรแยกตามฝ่าย</h3><div class="chart-box"><canvas id="c-ppl" role="img" aria-label="กราฟบุคลากรตามฝ่าย"></canvas></div></div></div>'+
 '<div class="card"><h3>กิจกรรมล่าสุด</h3>'+DB.logs.slice(0,8).map(function(l){return '<div class="unit-row"><div>'+esc(l.text)+'<div class="sub">'+esc(l.user)+'</div></div><span class="sub num">'+fmtT(l.ts)+'</span></div>'}).join('')+'</div>'};
AFTER['a-dash']=function(){var rk=['admin','staff','teacher','library'];
 mkChart('c-roles',{type:'doughnut',data:{labels:rk.map(function(k){return ROLES[k]}),datasets:[{data:rk.map(function(k){return DB.users.filter(function(u){return u.role===k}).length}),backgroundColor:['--bad','--info','--good','--warn'].map(cv),borderColor:cv('--surface'),borderWidth:2}]},options:{maintainAspectRatio:false,cutout:'58%',plugins:{legend:{position:'bottom'}}}});
 var tops=DB.units.filter(function(u){return u.type==='ฝ่าย'}),cnt=tops.map(function(f){return DB.people.filter(function(p){var u=unitBy(p.unitId);return u&&(u.id===f.id||u.parent===f.id)}).length});
 mkChart('c-ppl',{type:'bar',data:{labels:tops.map(function(f){return f.name}),datasets:[{label:'คน',data:cnt,backgroundColor:cv('--brand'),borderRadius:4}]},options:{indexAxis:'y',maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:{precision:0}},y:{grid:{display:false}}}}})};
/* ---------- Admin: ผู้ใช้งาน ---------- */
VIEWS['a-users']=function(){var s=ST['a-users'];
 return ph('จัดการผู้ใช้งาน','เพิ่ม แก้ไข กำหนดบทบาท ระงับบัญชี หรือลบผู้ใช้งาน','<button class="btn pri" data-act="user-add">'+ic('plus',16)+' เพิ่มผู้ใช้งาน</button>')+
 '<div class="filters"><input data-f="q" type="search" placeholder="ค้นหา ชื่อ / อีเมล" value="'+esc(s.q||'')+'" aria-label="ค้นหา">'+F.sel('role',Object.keys(ROLES).map(function(k){return [k,ROLES[k]]}),s.role||'',{blank:'ทุกบทบาท',attr:'data-f="role"'})+'</div><div id="tbl"></div>'};
TBL['a-users']=function(){var s=ST['a-users'],q=(s.q||'').toLowerCase();
 var rows=DB.users.filter(function(u){return(!s.role||u.role===s.role)&&(!q||(u.name+' '+u.email).toLowerCase().indexOf(q)>=0)});
 $('#tbl').innerHTML=rows.length?'<div class="tw"><table><thead><tr><th>ชื่อ-สกุล</th><th>บทบาท</th><th>หน่วยงาน</th><th>ตำแหน่ง</th><th>สถานะบัญชี</th><th>จัดการ</th></tr></thead><tbody>'+rows.map(function(u){return '<tr><td><b>'+esc(u.name)+'</b>'+(u.id===ME.id?' <span class="badge mute">คุณ</span>':'')+'<div class="sub">'+esc(u.email)+'</div></td><td>'+esc(ROLES[u.role])+'</td><td>'+esc(unitName(u.unitId))+'</td><td>'+esc(u.position||'-')+'</td><td>'+badge(u.active?'on':'off',{on:['ใช้งาน','good'],off:['ระงับ','bad']})+'</td><td><div class="acts"><button class="icon-btn" title="แก้ไข" aria-label="แก้ไข" data-act="user-edit" data-id="'+u.id+'">'+ic('edit')+'</button><button class="icon-btn" title="ลบ" aria-label="ลบ" data-act="user-del" data-id="'+u.id+'">'+ic('trash')+'</button></div></td></tr>'}).join('')+'</tbody></table></div>':empty('ไม่พบผู้ใช้งาน')};
function userForm(u){u=u||{};var ed=!!u.id;
 return '<form data-form="user" data-id="'+esc(u.id||'')+'" novalidate class="form-grid">'+F.fld('ชื่อ-สกุล','name',F.in('name',u.name||''),{req:1,cls:'full'})+F.fld('อีเมล','email',F.in('email',u.email||'',{type:'email'}),{req:1})+F.fld(ed?'รหัสผ่านใหม่':'รหัสผ่าน','password',F.in('password','',{type:'password',ph:ed?'เว้นว่างหากไม่เปลี่ยน':'อย่างน้อย 6 ตัวอักษร'}),ed?{}:{req:1})+
 F.fld('บทบาท','role',F.sel('role',Object.keys(ROLES).map(function(k){return [k,ROLES[k]]}),u.role||'teacher',{blank:false}),{req:1})+F.fld('สังกัด','unitId',F.sel('unitId',DB.units.map(function(x){return [x.id,x.type+x.name]}),u.unitId||''),{req:1})+F.fld('ตำแหน่ง','position',F.in('position',u.position||''))+
 F.fld('สถานะบัญชี','active',F.sel('active',[['1','ใช้งาน'],['0','ระงับ']],u.active===false?'0':'1',{blank:false}))+'<div class="modal-f full"><button type="button" class="btn" data-act="modal-close">ยกเลิก</button><button class="btn pri">บันทึก</button></div></form>'}
ACT['user-add']=function(){openModal('เพิ่มผู้ใช้งาน',userForm(),{wide:1})};
ACT['user-edit']=function(t){openModal('แก้ไขผู้ใช้งาน',userForm(DB.users.find(function(u){return u.id===t.dataset.id})),{wide:1})};
function activeAdmins(ex){return DB.users.filter(function(u){return u.role==='admin'&&u.active&&u.id!==ex}).length}
FORMS.user=function(f){var v=fd(f),id=f.dataset.id,ed=!!id,er={},u=ed?DB.users.find(function(x){return x.id===id}):null;
 if(!v.name||v.name.length<3)er.name='กรุณากรอกชื่อ-สกุล';
 if(!v.email)er.email='กรุณากรอกอีเมล';else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))er.email='รูปแบบอีเมลไม่ถูกต้อง';else if(DB.users.some(function(x){return x.id!==id&&x.email.toLowerCase()===v.email.toLowerCase()}))er.email='อีเมลนี้มีอยู่ในระบบแล้ว';
 if((!ed||v.password)&&(v.password||'').length<6)er.password='รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
 if(!v.unitId)er.unitId='กรุณาเลือกสังกัด';
 var act=v.active==='1';
 if(ed&&u.id===ME.id&&(v.role!==u.role||!act))er.role='ไม่สามารถเปลี่ยนบทบาทหรือระงับบัญชีของตนเองได้';
 else if(ed&&u.role==='admin'&&(v.role!=='admin'||!act)&&activeAdmins(u.id)===0)er.role='ต้องมีผู้ดูแลระบบที่ใช้งานอยู่อย่างน้อย 1 บัญชี';
 if(showErr(f,er))return;
 if(ed){u.name=v.name;u.email=v.email;u.role=v.role;u.unitId=v.unitId;u.position=v.position;u.active=act;if(v.password)u.password=v.password;addLog('แก้ไขผู้ใช้งาน '+u.email)}
 else{DB.users.push({id:uid('u'),name:v.name,email:v.email,password:v.password,role:v.role,unitId:v.unitId,position:v.position||ROLES[v.role],phone:'',active:act});addLog('เพิ่มผู้ใช้งาน '+v.email)}
 save();closeModal();toast('บันทึกข้อมูลผู้ใช้งานเรียบร้อย');refresh()};
ACT['user-del']=function(t){var u=DB.users.find(function(x){return x.id===t.dataset.id});if(!u)return;
 if(u.id===ME.id){toast('ไม่สามารถลบบัญชีของตนเองได้','err');return}
 if(u.role==='admin'&&activeAdmins(u.id)===0){toast('ต้องมีผู้ดูแลระบบอย่างน้อย 1 บัญชี','err');return}
 confirmBox({title:'ลบผู้ใช้งาน',msg:'ต้องการลบบัญชี <b>'+esc(u.name)+'</b> ('+esc(u.email)+') ใช่หรือไม่?',ok:'ลบบัญชี',danger:1,onOk:function(){DB.users=DB.users.filter(function(x){return x.id!==u.id});addLog('ลบผู้ใช้งาน '+u.email);save();toast('ลบผู้ใช้งานแล้ว');refresh()}})};