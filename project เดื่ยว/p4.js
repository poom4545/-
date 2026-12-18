/* ---------- เจ้าหน้าที่พัสดุ: Dashboard ---------- */
VIEWS.dash=function(){
 var tot=0,val=0;DB.assets.forEach(function(a){tot+=a.qty;val+=a.qty*a.price});
 var td=DB.requests.filter(function(r){return isToday(r.createdAt)||isToday(r.decidedAt)||isToday(r.returnedAt)}).length;
 var pq=DB.requests.filter(function(r){return r.status==='pending'}),pr=DB.repairs.filter(function(r){return r.status==='pending'});
 var m=ST.dash.metric||'qty';
 return ph('หน้าหลัก','ภาพรวมงานพัสดุ ณ วันที่ '+fmtD(todayISO()))+
 '<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">'+
 statCard('จำนวนพัสดุทั้งหมด',num(tot),num(DB.assets.length)+' รายการในทะเบียน','box','brand')+
 statCard('รายการเบิก-จ่ายวันนี้',num(td),'ยื่นขอ อนุมัติ หรือรับคืนวันนี้','swap','info')+
 statCard('รายการรอดำเนินการ',num(pq.length+pr.length),pq.length+' คำขอยืม · '+pr.length+' งานซ่อม','clock','warn')+
 statCard('มูลค่ารวมครุภัณฑ์',baht(val),'บาท','coin','good')+'</div>'+
 '<div class="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4"><div class="card lg:col-span-2"><h3>สัดส่วนสถานะครุภัณฑ์ (ตามจำนวนชิ้น)</h3><div class="chart-box"><canvas id="c-status" role="img" aria-label="กราฟโดนัทสถานะครุภัณฑ์"></canvas></div></div>'+
 '<div class="card lg:col-span-3"><div class="flex justify-between items-center flex-wrap gap-2" style="margin-bottom:10px"><h3 style="margin:0">ครุภัณฑ์ตามหมวดหมู่</h3><div class="chips" style="margin:0"><button class="chip'+(m==='qty'?' on':'')+'" data-act="metric" data-v="qty">จำนวน</button><button class="chip'+(m==='value'?' on':'')+'" data-act="metric" data-v="value">มูลค่า (บาท)</button></div></div><div class="chart-box"><canvas id="c-cat" role="img" aria-label="กราฟแท่งตามหมวดหมู่"></canvas></div></div></div>'+
 '<div class="grid grid-cols-1 lg:grid-cols-2 gap-4"><div class="card"><div class="flex justify-between items-center" style="margin-bottom:8px"><h3 style="margin:0">คำขอเบิก-ยืมที่รออนุมัติ</h3><button class="link-btn" data-act="nav" data-v="borrow">ไปหน้าเบิก-ยืม</button></div>'+
 (pq.length?pq.slice(0,5).map(function(r){return '<div class="unit-row"><div><b>'+esc(r.assetName)+'</b> ×'+r.qty+'<div class="sub">'+esc(r.userName)+' · '+esc(r.unitName)+'</div></div>'+badge('pending',REQS)+'</div>'}).join(''):'<p class="muted">ไม่มีคำขอที่ค้างอยู่</p>')+'</div>'+
 '<div class="card"><div class="flex justify-between items-center" style="margin-bottom:8px"><h3 style="margin:0">งานแจ้งซ่อมที่รอดำเนินการ</h3><button class="link-btn" data-act="nav" data-v="repairs">ไปหน้าจัดการแจ้งซ่อม</button></div>'+
 (pr.length?pr.slice(0,5).map(function(r){return '<div class="unit-row"><div><b>'+esc(r.assetName)+'</b><div class="sub">'+esc(r.symptom)+'</div></div>'+badge('pending',REPS)+'</div>'}).join(''):'<p class="muted">ไม่มีงานซ่อมที่ค้างอยู่</p>')+'</div></div>'};
ACT.metric=function(t){ST.dash.metric=t.dataset.v;refresh()};
AFTER.dash=function(){
 var t=statusTotals(),keys=['good','borrowed','pending','broken'],cols=['--good','--info','--warn','--bad'];
 mkChart('c-status',{type:'doughnut',data:{labels:keys.map(function(k){return STAT[k][0]+': '+num(t[k])}),datasets:[{data:keys.map(function(k){return t[k]}),backgroundColor:cols.map(cv),borderColor:cv('--surface'),borderWidth:2}]},options:{maintainAspectRatio:false,cutout:'58%',plugins:{legend:{position:'bottom'}}}});
 var m=ST.dash.metric||'qty',ag=CATS.map(function(c){var s=0;DB.assets.forEach(function(a){if(a.cat===c)s+=m==='qty'?a.qty:a.qty*a.price});return s});
 mkChart('c-cat',{type:'bar',data:{labels:CATS,datasets:[{label:m==='qty'?'จำนวน (ชิ้น)':'มูลค่า (บาท)',data:ag,backgroundColor:cv('--brand'),borderRadius:4}]},options:{indexAxis:'y',maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return (m==='qty'?num(c.raw)+' ชิ้น':baht(c.raw)+' บาท')}}}},scales:{x:{ticks:{callback:function(v){return v>=1e6?(v/1e6)+' ล.':v>=1e3?(v/1e3)+' พ.':v}}},y:{grid:{display:false}}}}})};

/* ---------- ทะเบียนครุภัณฑ์ ---------- */
function assetForm(a,mode){
 a=a||{};var ed=mode==='edit',intake=mode==='intake';
 return '<form data-form="asset" data-mode="'+mode+'" novalidate class="form-grid">'+
 F.fld('รหัสครุภัณฑ์','code',F.in('code',a.code||'',{ph:'เช่น 7440-001-0003',attr:ed?'readonly':''})+(ed?'':'<button type="button" class="link-btn" data-act="gen-code">สร้างรหัสอัตโนมัติ</button>'),{req:1,hint:ed?'รหัสครุภัณฑ์แก้ไขไม่ได้':''})+
 F.fld('ชื่อรายการ','name',F.in('name',a.name||''),{req:1})+
 F.fld('หมวดหมู่','cat',F.sel('cat',CATS,a.cat||''),{req:1})+
 F.fld('สถานที่จัดเก็บ','location',F.in('location',a.location||''),{req:1})+
 F.fld('จำนวน','qty',F.in('qty',a.qty==null?'':a.qty,{type:'number',attr:'min="1" step="1" data-calc="1"'}),{req:1})+
 F.fld('หน่วยนับ','unit',F.in('unit',a.unit||'',{ph:'เครื่อง / ชุด / ตัว'}),{req:1})+
 F.fld('ราคาต่อหน่วย (บาท)','price',F.in('price',a.price==null?'':a.price,{type:'number',attr:'min="0" step="0.01" data-calc="1"'}),{req:1})+
 F.fld('วันที่ตรวจรับ','recvDate',F.in('recvDate',a.recvDate||todayISO(),{type:'date',attr:'max="'+todayISO()+'"'}),{req:1})+
 (intake?F.fld('ที่มา','source',F.sel('source',['จัดซื้อ','ได้รับมอบ','ได้รับบริจาค'],'จัดซื้อ',{blank:false})):F.fld('สถานะการใช้งาน','status',F.sel('status',[['good','ใช้งานได้ดี'],['pending','รอการตรวจสภาพ'],['broken','ชำรุด/รอจำหน่าย']],a.status||'good',{blank:false})))+
 '<div class="total-box full">มูลค่ารวม <b id="calc-total">'+baht((a.qty||0)*(a.price||0))+'</b> บาท</div>'+
 '<div class="modal-f full">'+(intake?'':'<button type="button" class="btn" data-act="modal-close">ยกเลิก</button>')+'<button class="btn pri">'+ic('check',16)+' บันทึก'+(ed?'การแก้ไข':'ข้อมูล')+'</button></div></form>'}
document.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.calc){var f=t.form,b=$('#calc-total',f);if(b)b.textContent=baht((Number(f.elements.qty.value)||0)*(Number(f.elements.price.value)||0))}});
ACT['gen-code']=function(t){var f=t.closest('form'),mx=0,y=new Date().getFullYear();DB.assets.forEach(function(a){var m=/^NYC-\d{4}-(\d+)$/.exec(a.code);if(m)mx=Math.max(mx,+m[1])});f.elements.code.value='NYC-'+y+'-'+pad3(mx+1)};
function pad3(n){return String(n).padStart(3,'0')}
FORMS.asset=function(f){
 var v=fd(f),mode=f.dataset.mode,ed=mode==='edit',er={},code=v.code,qty=Number(v.qty),price=Number(v.price);
 if(!code)er.code='กรุณากรอกรหัสครุภัณฑ์';else if(!ed&&DB.assets.some(function(x){return x.code.toLowerCase()===code.toLowerCase()}))er.code='รหัสครุภัณฑ์ "'+code+'" ซ้ำกับรายการที่มีอยู่ในทะเบียน';
 if(!v.name)er.name='กรุณากรอกชื่อรายการ';
 if(!v.cat)er.cat='กรุณาเลือกหมวดหมู่';
 if(!v.location)er.location='กรุณากรอกสถานที่จัดเก็บ';
 if(v.qty===''||!Number.isInteger(qty)||qty<1)er.qty='จำนวนต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป';
 else if(ed&&qty<outQty(code))er.qty='จำนวนต้องไม่น้อยกว่าจำนวนที่ถูกยืมอยู่ ('+outQty(code)+')';
 if(!v.unit)er.unit='กรุณากรอกหน่วยนับ';
 if(v.price===''||isNaN(price)||price<0)er.price='กรุณากรอกราคาต่อหน่วย (ตัวเลข 0 ขึ้นไป)';
 if(!v.recvDate)er.recvDate='กรุณาเลือกวันที่ตรวจรับ';else if(v.recvDate>todayISO())er.recvDate='วันที่ตรวจรับต้องไม่เกินวันนี้';
 if(ed&&v.status&&v.status!=='good'&&outQty(code)>0)er.status='ครุภัณฑ์ถูกยืมอยู่ ต้องรับคืนก่อนเปลี่ยนสถานะ';
 if(showErr(f,er))return;
 if(ed){var a=assetBy(code);a.name=v.name;a.cat=v.cat;a.location=v.location;a.qty=qty;a.unit=v.unit;a.price=price;a.recvDate=v.recvDate;a.status=v.status;addLog('แก้ไขข้อมูลครุภัณฑ์ '+code);save();closeModal();toast('บันทึกการแก้ไขเรียบร้อย');refresh();return}
 DB.assets.push({code:code,name:v.name,cat:v.cat,qty:qty,unit:v.unit,price:price,status:v.status||'good',location:v.location,recvDate:v.recvDate,source:v.source||'จัดซื้อ',inspectedFy:'',inspectedAt:''});
 addLog('รับเข้าครุภัณฑ์ '+code+' '+v.name+' x'+qty);save();toast('บันทึกครุภัณฑ์ "'+v.name+'" เข้าทะเบียนเรียบร้อย');
 if(mode==='intake'){f.reset();f.elements.recvDate.value=todayISO();$('#calc-total').textContent='0.00';if(TBL.intake)TBL.intake()}else{closeModal();refresh()}};
VIEWS.registry=function(){var s=ST.registry;
 return ph('ทะเบียนพัสดุ/ครุภัณฑ์','รายการครุภัณฑ์ทั้งหมดในความรับผิดชอบของงานพัสดุ','<button class="btn pri" data-act="asset-add">'+ic('plus',16)+' เพิ่มครุภัณฑ์</button>')+
 '<div class="filters"><input data-f="q" type="search" placeholder="ค้นหา รหัส / ชื่อ / สถานที่" value="'+esc(s.q||'')+'" aria-label="ค้นหา">'+F.sel('cat',CATS,s.cat||'',{blank:'ทุกหมวดหมู่',attr:'data-f="cat"'})+F.sel('st',Object.keys(STAT).map(function(k){return [k,STAT[k][0]]}),s.st||'',{blank:'ทุกสถานะ',attr:'data-f="st"'})+'</div><div id="tbl"></div>'};
TBL.registry=function(){var s=ST.registry,q=(s.q||'').toLowerCase();
 var rows=DB.assets.filter(function(a){return(!s.cat||a.cat===s.cat)&&(!s.st||effSt(a)===s.st)&&(!q||(a.code+' '+a.name+' '+a.location).toLowerCase().indexOf(q)>=0)});
 $('#tbl').innerHTML='<p class="sub" style="margin-bottom:6px">แสดง '+rows.length+' จาก '+DB.assets.length+' รายการ</p>'+(rows.length?'<div class="tw"><table><thead><tr><th>รหัสครุภัณฑ์</th><th>ชื่อรายการ</th><th>หมวดหมู่</th><th class="r">จำนวน</th><th>หน่วย</th><th class="r">ราคา (บาท)</th><th>สถานะ</th><th>สถานที่จัดเก็บ</th><th>จัดการ</th></tr></thead><tbody>'+
 rows.map(function(a){var o=outQty(a.code);return '<tr><td class="num">'+esc(a.code)+'</td><td><b>'+esc(a.name)+'</b></td><td>'+esc(a.cat)+'</td><td class="r num">'+num(a.qty)+(o?'<div class="sub">คงเหลือ '+availQty(a)+'</div>':'')+'</td><td>'+esc(a.unit)+'</td><td class="r num">'+baht(a.price)+'</td><td>'+badge(effSt(a),STAT)+'</td><td>'+esc(a.location)+'</td><td><div class="acts"><button class="icon-btn" title="ดูรายละเอียด" aria-label="ดูรายละเอียด" data-act="asset-view" data-id="'+esc(a.code)+'">'+ic('eye')+'</button><button class="icon-btn" title="แก้ไข" aria-label="แก้ไข" data-act="asset-edit" data-id="'+esc(a.code)+'">'+ic('edit')+'</button><button class="icon-btn" title="ลบ" aria-label="ลบ" data-act="asset-del" data-id="'+esc(a.code)+'">'+ic('trash')+'</button></div></td></tr>'}).join('')+'</tbody></table></div>':empty('ไม่พบรายการที่ตรงกับเงื่อนไข'))};
ACT['asset-add']=function(){openModal('เพิ่มครุภัณฑ์ใหม่',assetForm(null,'add'),{wide:1})};
ACT['asset-edit']=function(t){openModal('แก้ไขข้อมูลครุภัณฑ์',assetForm(assetBy(t.dataset.id),'edit'),{wide:1})};
ACT['asset-view']=function(t){var a=assetBy(t.dataset.id);if(!a)return;
 var hist=DB.requests.filter(function(r){return r.assetCode===a.code}).slice(0,5);
 openModal('รายละเอียดครุภัณฑ์','<dl class="kv"><dt>รหัสครุภัณฑ์</dt><dd class="num">'+esc(a.code)+'</dd><dt>ชื่อรายการ</dt><dd><b>'+esc(a.name)+'</b></dd><dt>หมวดหมู่</dt><dd>'+esc(a.cat)+'</dd><dt>จำนวน</dt><dd>'+num(a.qty)+' '+esc(a.unit)+' (คงเหลือ '+availQty(a)+')</dd><dt>ราคาต่อหน่วย</dt><dd>'+baht(a.price)+' บาท</dd><dt>มูลค่ารวม</dt><dd>'+baht(a.price*a.qty)+' บาท</dd><dt>สถานะ</dt><dd>'+badge(effSt(a),STAT)+'</dd><dt>สถานที่จัดเก็บ</dt><dd>'+esc(a.location)+'</dd><dt>วันที่ตรวจรับ</dt><dd>'+fmtD(a.recvDate)+' ('+esc(a.source||'จัดซื้อ')+')</dd></dl>'+
 '<h4 style="margin:16px 0 6px">ประวัติการเบิก-ยืมล่าสุด</h4>'+(hist.length?hist.map(function(r){return '<div class="unit-row"><div>'+esc(r.userName)+' ×'+r.qty+'<div class="sub">'+fmtD(r.borrowDate)+' – '+fmtD(r.dueDate)+'</div></div>'+badge(r.status,REQS)+'</div>'}).join(''):'<p class="muted">ยังไม่มีประวัติ</p>'),{wide:1})};
ACT['asset-del']=function(t){var a=assetBy(t.dataset.id);if(!a)return;
 if(outQty(a.code)>0){toast('ลบไม่ได้: ครุภัณฑ์นี้ถูกยืมอยู่ กรุณารับคืนก่อน','err');return}
 confirmBox({title:'ลบครุภัณฑ์ออกจากทะเบียน',msg:'ต้องการลบ <b>'+esc(a.name)+'</b> ('+esc(a.code)+') ใช่หรือไม่? การลบไม่สามารถย้อนกลับได้',ok:'ลบรายการ',danger:1,onOk:function(){
  DB.requests.forEach(function(r){if(r.assetCode===a.code&&r.status==='pending'){r.status='rejected';r.note='ครุภัณฑ์ถูกลบออกจากทะเบียน';r.decidedAt=Date.now()}});
  DB.assets=DB.assets.filter(function(x){return x.code!==a.code});addLog('ลบครุภัณฑ์ '+a.code+' '+a.name);save();toast('ลบรายการเรียบร้อย');refresh()}})};

/* ---------- เบิก-จ่าย ยืม-คืน ---------- */
function isOverdue(r){return r.status==='approved'&&r.dueDate<todayISO()}
VIEWS.borrow=function(){var s=ST.borrow,c=function(k){return DB.requests.filter(function(r){return r.status===k}).length};
 return ph('เบิก-จ่ายและยืม-คืนครุภัณฑ์','ตรวจสอบคำขอจากอาจารย์และบุคลากร อนุมัติ ไม่อนุมัติ และบันทึกการรับคืน')+
 chips('st',[['','ทั้งหมด',DB.requests.length],['pending','รออนุมัติ',c('pending')],['approved','อนุมัติแล้ว/อยู่ระหว่างยืม',c('approved')],['returned','คืนแล้ว',c('returned')],['rejected','ไม่อนุมัติ',c('rejected')]],s.st)+
 '<div class="filters"><input data-f="q" type="search" placeholder="ค้นหา ผู้ขอ / ครุภัณฑ์ / หน่วยงาน" value="'+esc(s.q||'')+'" aria-label="ค้นหา"></div><div id="tbl"></div>'};
TBL.borrow=function(){var s=ST.borrow,q=(s.q||'').toLowerCase();
 var rows=DB.requests.filter(function(r){return(!s.st||r.status===s.st)&&(!q||(r.userName+' '+r.assetName+' '+r.assetCode+' '+r.unitName).toLowerCase().indexOf(q)>=0)}).sort(function(a,b){return b.createdAt-a.createdAt});
 $('#tbl').innerHTML=rows.length?'<div class="tw"><table><thead><tr><th>ผู้ขอ</th><th>ครุภัณฑ์</th><th>ช่วงเวลายืม</th><th>เหตุผล</th><th>สถานะ</th><th>ดำเนินการ</th></tr></thead><tbody>'+rows.map(function(r){
  var act=r.status==='pending'?'<button class="btn sm pri" data-act="req-approve" data-id="'+r.id+'">อนุมัติ</button><button class="btn sm dng" data-act="req-reject" data-id="'+r.id+'">ไม่อนุมัติ</button>':r.status==='approved'?'<button class="btn sm pri" data-act="req-return" data-id="'+r.id+'">บันทึกรับคืน</button>':'<span class="sub">'+(r.status==='returned'?'คืนเมื่อ '+fmtD(r.returnDate):'-')+'</span>';
  return '<tr><td><b>'+esc(r.userName)+'</b><div class="sub">'+esc(r.unitName)+'</div></td><td>'+esc(r.assetName)+' ×'+r.qty+'<div class="sub num">'+esc(r.assetCode)+'</div></td><td class="num">'+fmtD(r.borrowDate)+' – '+fmtD(r.dueDate)+(isOverdue(r)?'<div><span class="badge tone-bad bad">เกินกำหนดคืน</span></div>':'')+'</td><td style="min-width:200px">'+esc(r.reason)+(r.note?'<div class="sub">หมายเหตุ: '+esc(r.note)+'</div>':'')+'</td><td>'+badge(r.status,REQS)+'</td><td><div class="acts">'+act+'</div></td></tr>'}).join('')+'</tbody></table></div>':empty('ไม่พบคำขอตามเงื่อนไข')};
ACT['req-approve']=function(t){var r=DB.requests.find(function(x){return x.id===t.dataset.id});if(!r)return;
 confirmBox({title:'อนุมัติคำขอเบิก-ยืม',msg:'อนุมัติให้ <b>'+esc(r.userName)+'</b> ยืม <b>'+esc(r.assetName)+'</b> จำนวน '+r.qty+' ?',ok:'อนุมัติ',onOk:function(){
  var a=assetBy(r.assetCode);
  if(!a){toast('ไม่พบครุภัณฑ์ในทะเบียน','err');return}
  if(a.status!=='good'){toast('ครุภัณฑ์นี้ไม่พร้อมให้ยืม (สถานะ: '+STAT[a.status][0]+')','err');return}
  if(r.qty>availQty(a)){toast('จำนวนคงเหลือไม่พอ (คงเหลือ '+availQty(a)+' '+a.unit+')','err');return}
  r.status='approved';r.decidedAt=Date.now();r.decidedBy=ME.name;addLog('อนุมัติคำขอยืม '+r.assetName+' x'+r.qty+' ('+r.userName+')');save();toast('อนุมัติแล้ว คงเหลือ '+availQty(a)+' '+a.unit);refresh()}})};
ACT['req-reject']=function(t){var r=DB.requests.find(function(x){return x.id===t.dataset.id});if(!r)return;
 openModal('ไม่อนุมัติคำขอ','<div class="sum-box">'+esc(r.userName)+' ขอยืม <b>'+esc(r.assetName)+'</b> ×'+r.qty+'</div><form data-form="reject" data-id="'+r.id+'" novalidate>'+F.fld('เหตุผลที่ไม่อนุมัติ','reason',F.ta('reason','',{ph:'ระบุเหตุผล เพื่อให้ผู้ขอทราบ'}),{req:1})+'<div class="modal-f"><button type="button" class="btn" data-act="modal-close">ยกเลิก</button><button class="btn dng">ยืนยันไม่อนุมัติ</button></div></form>')};
FORMS.reject=function(f){var v=fd(f),r=DB.requests.find(function(x){return x.id===f.dataset.id});if(showErr(f,v.reason.length<3?{reason:'กรุณาระบุเหตุผลอย่างน้อย 3 ตัวอักษร'}:{}))return;
 r.status='rejected';r.note=v.reason;r.decidedAt=Date.now();r.decidedBy=ME.name;addLog('ไม่อนุมัติคำขอยืม '+r.assetName+' ('+r.userName+')');save();closeModal();toast('บันทึกการไม่อนุมัติแล้ว');refresh()};
ACT['req-return']=function(t){var r=DB.requests.find(function(x){return x.id===t.dataset.id});if(!r)return;
 openModal('บันทึกการรับคืนครุภัณฑ์','<div class="sum-box">'+esc(r.userName)+' คืน <b>'+esc(r.assetName)+'</b> ×'+r.qty+'<br><span class="sub">ยืมเมื่อ '+fmtD(r.borrowDate)+' กำหนดคืน '+fmtD(r.dueDate)+'</span></div><form data-form="return" data-id="'+r.id+'" novalidate class="form-grid">'+
 F.fld('วันที่รับคืน','returnDate',F.in('returnDate',todayISO(),{type:'date',attr:'max="'+todayISO()+'"'}),{req:1})+F.fld('สภาพครุภัณฑ์ที่รับคืน','cond',F.sel('cond',[['ok','สภาพปกติ'],['broken','ชำรุด/เสียหาย']],'ok',{blank:false}),{req:1})+
 '<div class="full">'+F.fld('หมายเหตุ','note',F.ta('note','',{rows:2,ph:'ถ้ามี'}))+'</div><div class="modal-f full"><button type="button" class="btn" data-act="modal-close">ยกเลิก</button><button class="btn pri">บันทึกการรับคืน</button></div></form>')};
FORMS['return']=function(f){var v=fd(f),r=DB.requests.find(function(x){return x.id===f.dataset.id}),er={};
 if(!v.returnDate)er.returnDate='กรุณาเลือกวันที่รับคืน';else if(v.returnDate<r.borrowDate)er.returnDate='วันที่รับคืนต้องไม่ก่อนวันที่ยืม';else if(v.returnDate>todayISO())er.returnDate='วันที่รับคืนต้องไม่เกินวันนี้';
 if(showErr(f,er))return;
 r.status='returned';r.returnDate=v.returnDate;r.returnedAt=Date.now();r.returnCond=v.cond;if(v.note)r.note=v.note;
 var a=assetBy(r.assetCode);if(a&&v.cond==='broken'){a.status='broken'}
 addLog('รับคืน '+r.assetName+' x'+r.qty+(v.cond==='broken'?' (ชำรุด)':''));save();closeModal();toast(v.cond==='broken'?'รับคืนแล้ว และปรับสถานะเป็น ชำรุด/รอจำหน่าย':'รับคืนเรียบร้อย คงเหลือในระบบอัปเดตแล้ว');refresh()};