<script>
(function(){
'use strict';
var KEY='nyc_supply_v3',SKEY='nyc_supply_v3_me',SIGNUP_CODE='NYC2569';
var DB=null,ME=null,VIEW='',ST={},TBL={},CH={},VIEWS={},AFTER={},ACT={},CHG={},FORMS={},OKFN=null;
var $=function(s,r){return(r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var ROLES={admin:'ผู้ดูแลระบบ (Admin)',staff:'เจ้าหน้าที่พัสดุ',teacher:'อาจารย์และบุคลากร',library:'เจ้าหน้าที่ห้องสมุด'};
var CATS=['คอมพิวเตอร์และอุปกรณ์','เครื่องมือช่างและเครื่องจักร','เครื่องใช้สำนักงาน','โสตทัศนูปกรณ์','เครื่องใช้ไฟฟ้าและอิเล็กทรอนิกส์','เฟอร์นิเจอร์','ยานพาหนะ','ครุภัณฑ์ห้องสมุด'];
var STAT={good:['ใช้งานได้ดี','good'],borrowed:['ถูกยืม','info'],pending:['รอการตรวจสภาพ','warn'],broken:['ชำรุด/รอจำหน่าย','bad']};
var REQS={pending:['รออนุมัติ','warn'],approved:['อนุมัติแล้ว','good'],rejected:['ไม่อนุมัติ','bad'],returned:['คืนแล้ว','info']};
var REPS={pending:['รอดำเนินการ','warn'],inprogress:['กำลังซ่อม','info'],done:['ซ่อมเสร็จแล้ว','good']};
var METHODS=['ขายทอดตลาด','แปรสภาพหรือทำลาย','โอน','แลกเปลี่ยน'];
var MENU={
 admin:[['a-dash','ภาพรวมระบบ','home'],['a-users','จัดการผู้ใช้งาน','users'],['a-units','ฝ่ายและแผนกวิชา','building'],['a-people','บุคลากรและหัวหน้าแผนก','contact'],['a-reports','รายงานสรุปครุภัณฑ์','file'],['a-log','บันทึกการใช้งานระบบ','history'],['a-settings','ตั้งค่าระบบ','settings']],
 staff:[['dash','หน้าหลัก','home'],['registry','ทะเบียนครุภัณฑ์','box'],['borrow','เบิก-จ่ายและยืม-คืน','swap'],['repairs','จัดการแจ้งซ่อม','wrench'],['intake','รับเข้าพัสดุใหม่','plus'],['inspect','ตรวจนับสภาพประจำปี','clip'],['disposal','จำหน่ายครุภัณฑ์','trash'],['reports','รายงานสรุปทะเบียน','file']],
 teacher:[['u-request','ยื่นคำขอเบิก-ยืม','send'],['u-repair','แจ้งซ่อมและติดตามสถานะ','wrench']],
 library:[['u-request','ยื่นคำขอเบิก-ยืม','send'],['u-repair','แจ้งซ่อมและติดตามสถานะ','wrench']]
};
var P_={home:'M3 10.5 12 3l9 7.5V21H4z M9 21v-7h6v7',box:'M21 8 12 3 3 8v8l9 5 9-5z M3 8l9 5 9-5 M12 13v8',swap:'M7 4 3 8l4 4 M3 8h14 M17 20l4-4-4-4 M21 16H7',plus:'M12 5v14 M5 12h14',clip:'M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 14l2 2 4-4',trash:'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v6 M14 11v6',file:'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6',wrench:'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',users:'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M21 20v-1a4 4 0 0 0-3-3.9 M16 4.2a3.5 3.5 0 0 1 0 6.6',building:'M4 21V4h11v17 M15 9h5v12 M3 21h18 M8 8h3 M8 12h3 M8 16h3',contact:'M4 5h16v14H4z M9 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M5.5 16a3.5 3.5 0 0 1 7 0 M14 10h4 M14 14h4',history:'M12 8v4l3 2 M3 12a9 9 0 1 0 3-6.7 M3 4v5h5',settings:'M4 6h10 M18 6h2 M4 12h4 M12 12h8 M4 18h12 M14 4v4 M8 10v4 M16 16v4',out:'M9 4H5v16h4 M16 8l4 4-4 4 M20 12H9',menu:'M4 6h16 M4 12h16 M4 18h16',x:'M6 6l12 12 M18 6 6 18',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4',edit:'M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',check:'M5 12l5 5L20 7',print:'M7 8V3h10v5 M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3 M7 14h10v7H7z',send:'M21 3 3 11l7 3 3 7z M10 14l11-11',chart:'M4 20V4 M4 20h16 M8 16v-5 M12 16V8 M16 16v-3',coin:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9 9h4.5a1.5 1.5 0 0 1 0 3H9 M9 12h5a1.5 1.5 0 0 1 0 3H9 M11 7v10',shield:'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2'};
function ic(n,s){s=s||18;return '<svg class="ic" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(P_[n]||'')+'"/></svg>'}
function pad(n){return String(n).padStart(2,'0')}
function isoDate(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function todayISO(){return isoDate(new Date())}
var THM=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
function fmtD(s){if(!s)return '-';var a=String(s).slice(0,10).split('-');return (+a[2])+' '+THM[a[1]-1]+' '+(+a[0]+543)}
function fmtT(ts){if(!ts)return '-';var d=new Date(ts);return fmtD(isoDate(d))+' '+pad(d.getHours())+':'+pad(d.getMinutes())}
function isToday(ts){return !!ts&&isoDate(new Date(ts))===todayISO()}
function fiscalYear(){var d=new Date();return String((d.getMonth()>=9?d.getFullYear()+1:d.getFullYear())+543)}
function baht(n){return Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function num(n){return Number(n||0).toLocaleString('en-US')}
function uid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function ago(d){return Date.now()-d*864e5}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return isoDate(d)}

/* ---------- ข้อมูลตัวอย่าง ---------- */
function seed(){
 var P=function(id,n,pos,u,ph){return{id:id,name:n,position:pos,unitId:u,phone:ph||'',email:''}};
 var people=[
 P('p0','นายธีรพงษ์ เจริญสุข','ผู้อำนวยการวิทยาลัยเทคนิคนครนายก','f0','ต่อ 100'),
 P('p1','นายประสิทธิ์ มั่นคง','รองผู้อำนวยการฝ่ายบริหารทรัพยากร','f1','ต่อ 110'),
 P('p2','นางสาวสุนีย์ รุ่งเรือง','รองผู้อำนวยการฝ่ายวิชาการ','f2','ต่อ 120'),
 P('p3','นายอนันต์ ศรีสวัสดิ์','รองผู้อำนวยการฝ่ายพัฒนากิจการนักเรียนนักศึกษา','f3','ต่อ 130'),
 P('p4','นางวิภา แก้วมณี','รองผู้อำนวยการฝ่ายแผนงานและความร่วมมือ','f4','ต่อ 140'),
 P('p5','นายสมศักดิ์ วงศ์ไทย','หัวหน้างานพัสดุ','w1','ต่อ 111'),
 P('p6','นางสาวจิราพร พรหมวงศ์','หัวหน้างานการเงิน','w2','ต่อ 112'),
 P('p7','นายวิชัย ชัยชนะ','หัวหน้างานบุคลากร','w3','ต่อ 113'),
 P('p8','นายสุรชัย ใจกล้า','หัวหน้างานอาคารสถานที่','w4','ต่อ 114'),
 P('p9','นางมาลี สุขสบาย','หัวหน้างานทะเบียน','w5','ต่อ 121'),
 P('p10','นางสุภาพร ปัญญาดี','หัวหน้างานศูนย์วิทยบริการและห้องสมุด','w6','ต่อ 122'),
 P('p11','นายกิตติ ร่าเริง','หัวหน้างานแนะแนวและกิจกรรม','w7','ต่อ 131'),
 P('p12','นางสาวปราณี มีสุข','หัวหน้างานวางแผนและงบประมาณ','w8','ต่อ 141'),
 P('p13','นายสมบัติ ยนต์ดี','หัวหน้าแผนกวิชาช่างยนต์','d1','ต่อ 201'),
 P('p14','นายชาญชัย แสงสว่าง','หัวหน้าแผนกวิชาช่างไฟฟ้ากำลัง','d2','ต่อ 202'),
 P('p15','นายธนา ศรีสุข','หัวหน้าแผนกวิชาช่างอิเล็กทรอนิกส์','d3','ต่อ 203'),
 P('p16','นายพิพัฒน์ ตั้งใจ','หัวหน้าแผนกวิชาช่างกลโรงงาน','d4','ต่อ 204'),
 P('p17','นายวีระ มั่นเหมาะ','หัวหน้าแผนกวิชาช่างเชื่อมโลหะ','d5','ต่อ 205'),
 P('p18','นางอรทัย ทรัพย์มาก','หัวหน้าแผนกวิชาการบัญชี','d6','ต่อ 206'),
 P('p19','นางสาวพิมลพรรณ พาณิชย์','หัวหน้าแผนกวิชาการตลาด','d7','ต่อ 207'),
 P('p20','นายศุภชัย รักเรียน','หัวหน้าแผนกวิชาเทคโนโลยีสารสนเทศ','d8','ต่อ 208'),
 P('p21','นางสาวชลธิชา ใจงาม','หัวหน้าแผนกวิชาสามัญสัมพันธ์','d9','ต่อ 209'),
 P('p22','นายอภิชาติ สายรุ้ง','อาจารย์ (แผนกวิชาเทคโนโลยีสารสนเทศ)','d8','ต่อ 218'),
 P('p23','นายประเสริฐ กลไก','อาจารย์ (แผนกวิชาช่างยนต์)','d1','ต่อ 211'),
 P('p24','นางสาวนภัสสร แสงดาว','อาจารย์ (แผนกวิชาช่างอิเล็กทรอนิกส์)','d3','ต่อ 213'),
 P('p25','นางสาวพิมพ์ใจ ทองดี','เจ้าหน้าที่พัสดุ','w1','ต่อ 115'),
 P('p26','นางสาวรัตนา ใฝ่รู้','เจ้าหน้าที่ห้องสมุด','w6','ต่อ 123'),
 P('p27','นายวัชระ ช่างฝีมือ','อาจารย์ (แผนกวิชาช่างกลโรงงาน)','d4','ต่อ 214'),
 P('p28','นางสาวกมลวรรณ รักษ์ดี','อาจารย์ (แผนกวิชาการบัญชี)','d6','ต่อ 216')];
 var U=function(id,t,n,par,h){return{id:id,type:t,name:n,parent:par,headId:h}};
 var units=[U('f0','ฝ่าย','สำนักงานผู้อำนวยการ','','p0'),U('f1','ฝ่าย','ฝ่ายบริหารทรัพยากร','','p1'),U('f2','ฝ่าย','ฝ่ายวิชาการ','','p2'),U('f3','ฝ่าย','ฝ่ายพัฒนากิจการนักเรียนนักศึกษา','','p3'),U('f4','ฝ่าย','ฝ่ายแผนงานและความร่วมมือ','','p4'),
 U('w1','งาน','งานพัสดุ','f1','p5'),U('w2','งาน','งานการเงิน','f1','p6'),U('w3','งาน','งานบุคลากร','f1','p7'),U('w4','งาน','งานอาคารสถานที่','f1','p8'),
 U('w5','งาน','งานทะเบียน','f2','p9'),U('w6','งาน','งานศูนย์วิทยบริการและห้องสมุด','f2','p10'),U('w7','งาน','งานแนะแนวและกิจกรรม','f3','p11'),U('w8','งาน','งานวางแผนและงบประมาณ','f4','p12'),
 U('d1','แผนกวิชา','ช่างยนต์','f2','p13'),U('d2','แผนกวิชา','ช่างไฟฟ้ากำลัง','f2','p14'),U('d3','แผนกวิชา','ช่างอิเล็กทรอนิกส์','f2','p15'),U('d4','แผนกวิชา','ช่างกลโรงงาน','f2','p16'),U('d5','แผนกวิชา','ช่างเชื่อมโลหะ','f2','p17'),U('d6','แผนกวิชา','การบัญชี','f2','p18'),U('d7','แผนกวิชา','การตลาด','f2','p19'),U('d8','แผนกวิชา','เทคโนโลยีสารสนเทศ','f2','p20'),U('d9','แผนกวิชา','สามัญสัมพันธ์','f2','p21')];
 var C=CATS,A=function(code,name,cat,qty,unit,price,st,loc,dt){return{code:code,name:name,cat:cat,qty:qty,unit:unit,price:price,status:st,location:loc,recvDate:dt,source:'จัดซื้อ',inspectedFy:'',inspectedAt:''}};
 var assets=[
 A('7440-001-0001','คอมพิวเตอร์ตั้งโต๊ะ (Core i5)',C[0],30,'เครื่อง',18500,'good','ห้องปฏิบัติการคอมพิวเตอร์ 1 อาคาร 3','2023-06-15'),
 A('7440-001-0002','คอมพิวเตอร์โน้ตบุ๊ก',C[0],12,'เครื่อง',22900,'good','ห้องแผนกเทคโนโลยีสารสนเทศ','2024-03-10'),
 A('7440-002-0001','เครื่องพิมพ์เลเซอร์ขาวดำ',C[0],6,'เครื่อง',5900,'good','งานพัสดุ อาคาร 1','2022-09-20'),
 A('7440-003-0001','สวิตช์เครือข่าย 24 พอร์ต',C[0],4,'ตัว',7800,'pending','ห้องเครือข่าย อาคาร 3','2021-11-05'),
 A('7440-004-0001','จอมอนิเตอร์ 24 นิ้ว',C[0],20,'จอ',3900,'pending','ห้องปฏิบัติการคอมพิวเตอร์ 2','2022-02-14'),
 A('7520-001-0001','เครื่องฉายโปรเจคเตอร์',C[3],8,'เครื่อง',16500,'good','ห้องโสตทัศนศึกษา','2023-01-18'),
 A('7520-001-0002','ไมโครโฟนไร้สาย',C[3],6,'ชุด',4200,'good','ห้องโสตทัศนศึกษา','2023-01-18'),
 A('7520-002-0001','กล้องถ่ายภาพ DSLR',C[3],3,'ตัว',28900,'good','งานประชาสัมพันธ์','2024-07-01'),
 A('6670-001-0001','เครื่องกลึงโลหะ',C[1],4,'เครื่อง',285000,'good','โรงฝึกงานช่างกลโรงงาน','2020-05-12'),
 A('6670-001-0002','เครื่องเชื่อมไฟฟ้าอินเวอร์เตอร์',C[1],14,'เครื่อง',9800,'good','โรงฝึกงานช่างเชื่อมโลหะ','2022-10-03'),
 A('6670-002-0001','ชุดเครื่องมือช่างยนต์',C[1],10,'ชุด',12500,'good','โรงฝึกงานช่างยนต์','2023-08-22'),
 A('6670-002-0002','เครื่องเจียรไฟฟ้า 4 นิ้ว',C[1],2,'เครื่อง',2800,'broken','โรงฝึกงานช่างกลโรงงาน','2019-04-09'),
 A('6625-001-0001','ออสซิลโลสโคปดิจิทัล',C[4],8,'เครื่อง',24500,'good','ห้องปฏิบัติการอิเล็กทรอนิกส์','2022-12-01'),
 A('6625-001-0002','ชุดฝึกวงจรไฟฟ้ากำลัง',C[4],6,'ชุด',38000,'pending','ห้องปฏิบัติการไฟฟ้ากำลัง','2021-06-30'),
 A('4110-001-0001','เครื่องปรับอากาศ 24,000 BTU',C[4],10,'เครื่อง',32500,'good','ห้องปฏิบัติการคอมพิวเตอร์ / ห้องประชุม','2023-03-28'),
 A('4110-001-0002','เครื่องปรับอากาศ 18,000 BTU',C[4],3,'เครื่อง',26900,'broken','ห้องพักอาจารย์ อาคาร 2','2018-08-15'),
 A('7430-001-0001','เครื่องถ่ายเอกสารดิจิทัล',C[2],2,'เครื่อง',89000,'good','งานพัสดุ / งานทะเบียน','2022-05-17'),
 A('7430-001-0002','เครื่องถ่ายเอกสาร (รุ่นเก่า)',C[2],1,'เครื่อง',45000,'broken','ห้องเก็บของ อาคาร 1','2016-02-11'),
 A('7110-001-0001','โต๊ะทำงานเหล็ก',C[5],20,'ตัว',3200,'good','ห้องพักอาจารย์ / สำนักงาน','2021-04-20'),
 A('7110-001-0002','เก้าอี้สำนักงาน',C[5],40,'ตัว',1850,'good','สำนักงาน / ห้องพักอาจารย์','2021-04-20'),
 A('7110-002-0001','ตู้เก็บเอกสารเหล็ก 4 ลิ้นชัก',C[5],15,'ตู้',4600,'good','งานพัสดุ / งานการเงิน','2020-10-08'),
 A('3510-001-0001','รถยนต์ตู้ 12 ที่นั่ง',C[6],1,'คัน',1250000,'good','โรงจอดรถ','2019-12-20'),
 A('3510-002-0001','รถจักรยานยนต์',C[6],2,'คัน',52000,'good','โรงจอดรถ','2020-01-15'),
 A('7110-003-0001','ชั้นวางหนังสือเหล็ก',C[7],12,'ชุด',6800,'good','ห้องสมุด','2022-07-07'),
 A('7440-005-0001','เครื่องสแกนบาร์โค้ด',C[7],3,'ตัว',3200,'good','ห้องสมุด','2023-02-02'),
 A('7440-005-0002','คอมพิวเตอร์สืบค้นข้อมูลห้องสมุด',C[7],5,'เครื่อง',17500,'good','ห้องสมุด','2023-02-02')];
 var users=[
 {id:'u1',name:'ผู้ดูแลระบบ',email:'admin@nyc.ac.th',password:'admin123',role:'admin',unitId:'d8',position:'ผู้ดูแลระบบสารสนเทศ',phone:'',active:true},
 {id:'u2',name:'นางสาวพิมพ์ใจ ทองดี',email:'staff@nyc.ac.th',password:'staff123',role:'staff',unitId:'w1',position:'เจ้าหน้าที่พัสดุ',phone:'',active:true},
 {id:'u3',name:'นายอภิชาติ สายรุ้ง',email:'teacher@nyc.ac.th',password:'teacher123',role:'teacher',unitId:'d8',position:'อาจารย์',phone:'',active:true},
 {id:'u4',name:'นางสาวรัตนา ใฝ่รู้',email:'library@nyc.ac.th',password:'library123',role:'library',unitId:'w6',position:'เจ้าหน้าที่ห้องสมุด',phone:'',active:true},
 {id:'u5',name:'นายประเสริฐ กลไก',email:'teacher2@nyc.ac.th',password:'teacher123',role:'teacher',unitId:'d1',position:'อาจารย์',phone:'',active:true},
 {id:'u6',name:'นางสาวนภัสสร แสงดาว',email:'teacher3@nyc.ac.th',password:'teacher123',role:'teacher',unitId:'d3',position:'อาจารย์',phone:'',active:true}];
 var T=todayISO(),Q=function(id,code,nm,u,un,qty,b,d,rs,st,cr,dec,note,ret,retAt){return{id:id,assetCode:code,assetName:nm,userId:u.id,userName:u.name,unitName:un,qty:qty,borrowDate:b,dueDate:d,reason:rs,status:st,createdAt:cr,decidedAt:dec||0,decidedBy:dec?'นางสาวพิมพ์ใจ ทองดี':'',note:note||'',returnDate:ret||'',returnedAt:retAt||0,returnCond:''}};
 var requests=[
 Q('q1','7520-001-0001','เครื่องฉายโปรเจคเตอร์',users[2],'เทคโนโลยีสารสนเทศ',2,addDays(-2),addDays(3),'ใช้ในการเรียนการสอนวิชาการเขียนโปรแกรม ห้อง 3302','approved',ago(3),ago(3)),
 Q('q2','7520-001-0002','ไมโครโฟนไร้สาย',users[3],'งานศูนย์วิทยบริการและห้องสมุด',2,addDays(1),addDays(2),'จัดกิจกรรมสัปดาห์ห้องสมุดและนิทรรศการหนังสือ','pending',Date.now()-36e5),
 Q('q3','6670-002-0001','ชุดเครื่องมือช่างยนต์',users[4],'ช่างยนต์',3,addDays(2),addDays(9),'ใช้ในการสอบปฏิบัติปลายภาค ปวช.2','pending',ago(1)),
 Q('q4','7440-001-0002','คอมพิวเตอร์โน้ตบุ๊ก',users[2],'เทคโนโลยีสารสนเทศ',1,addDays(-20),addDays(-13),'นำไปใช้ในการอบรมครูนอกสถานที่','returned',ago(21),ago(21),'',addDays(-13),ago(13)),
 Q('q5','7520-002-0001','กล้องถ่ายภาพ DSLR',users[3],'งานศูนย์วิทยบริการและห้องสมุด',1,addDays(-6),addDays(-4),'ถ่ายภาพกิจกรรมนอกสถานที่','rejected',ago(7),ago(6),'ต้องมีหนังสือขออนุมัติจากฝ่ายก่อนจึงจะอนุมัติได้'),
 Q('q6','6625-001-0001','ออสซิลโลสโคปดิจิทัล',users[5],'ช่างอิเล็กทรอนิกส์',2,addDays(-10),addDays(-3),'ใช้ในโครงงานนักศึกษาระดับ ปวส.','approved',ago(11),ago(10)),
 Q('q7','7440-002-0001','เครื่องพิมพ์เลเซอร์ขาวดำ',users[2],'เทคโนโลยีสารสนเทศ',1,T,addDays(7),'พิมพ์เอกสารประเมินผลโครงงานนักศึกษา','approved',Date.now()-72e5,Date.now()-36e5)];
 var repairs=[
 {id:'r1',assetCode:'4110-001-0002',assetName:'เครื่องปรับอากาศ 18,000 BTU',userId:'u3',userName:'นายอภิชาติ สายรุ้ง',unitName:'เทคโนโลยีสารสนเทศ',symptom:'เครื่องไม่เย็น มีน้ำหยดจากคอยล์เย็น',urgency:'ด่วน',status:'inprogress',createdAt:ago(4),updatedAt:ago(1),note:'ช่างตรวจพบน้ำยาแอร์รั่ว รออะไหล่'},
 {id:'r2',assetCode:'6625-001-0001',assetName:'ออสซิลโลสโคปดิจิทัล',userId:'u6',userName:'นางสาวนภัสสร แสงดาว',unitName:'ช่างอิเล็กทรอนิกส์',symptom:'ปุ่มปรับสัญญาณหลวม หน้าจอกระพริบเป็นบางครั้ง',urgency:'ปกติ',status:'pending',createdAt:ago(1),updatedAt:ago(1),note:''},
 {id:'r3',assetCode:'7440-002-0001',assetName:'เครื่องพิมพ์เลเซอร์ขาวดำ',userId:'u4',userName:'นางสาวรัตนา ใฝ่รู้',unitName:'งานศูนย์วิทยบริการและห้องสมุด',symptom:'กระดาษติดบ่อย พิมพ์แล้วมีเส้นดำ',urgency:'ปกติ',status:'done',createdAt:ago(12),updatedAt:ago(9),note:'เปลี่ยนลูกยางดึงกระดาษและทำความสะอาดดรัมแล้ว'}];
 var logs=[{ts:ago(1),user:'นางสาวพิมพ์ใจ ทองดี',role:'staff',text:'อนุมัติคำขอยืม เครื่องพิมพ์เลเซอร์ขาวดำ x1'},{ts:ago(2),user:'ผู้ดูแลระบบ',role:'admin',text:'เพิ่มข้อมูลฝ่ายและแผนกวิชา (ข้อมูลตัวอย่าง)'}];
 return{assets:assets,requests:requests,repairs:repairs,disposals:[],users:users,units:units,people:people,logs:logs};
}
function load(){var raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}
 if(raw){try{DB=JSON.parse(raw);if(DB&&DB.assets&&DB.users&&DB.units)return}catch(e){}}
 DB=seed();save()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function addLog(t){DB.logs.unshift({ts:Date.now(),user:ME?ME.name:'-',role:ME?ME.role:'',text:t});DB.logs=DB.logs.slice(0,300)}
/* ---------- ตัวช่วยคำนวณ ---------- */
function outQty(code){return DB.requests.filter(function(r){return r.assetCode===code&&r.status==='approved'}).reduce(function(s,r){return s+r.qty},0)}
function availQty(a){return a.qty-outQty(a.code)}
function effSt(a){return a.status==='good'&&availQty(a)<=0?'borrowed':a.status}
function assetBy(code){return DB.assets.find(function(a){return a.code===code})}
function unitBy(id){return DB.units.find(function(u){return u.id===id})}
function unitName(id){var u=unitBy(id);return u?u.name:'-'}
function personBy(id){return DB.people.find(function(p){return p.id===id})}
function badge(k,m){var x=m[k]||[k,'mute'];return '<span class="badge '+x[1]+' tone-'+x[1]+'">'+esc(x[0])+'</span>'}
function statusTotals(){var t={good:0,borrowed:0,pending:0,broken:0};DB.assets.forEach(function(a){var o=outQty(a.code);if(a.status==='good'){t.good+=a.qty-o;t.borrowed+=o}else t[a.status]+=a.qty});return t}
function headTags(pid){return DB.units.filter(function(u){return u.headId===pid}).map(function(u){return 'หัวหน้า'+u.type})}
/* ---------- UI helpers ---------- */
function toast(m,t){var el=document.createElement('div');el.className='toast'+(t==='err'?' err':'');el.textContent=m;$('#toasts').appendChild(el);setTimeout(function(){el.remove()},t==='err'?5200:3600)}
function openModal(title,html,o){o=o||{};$('#modal-root').innerHTML='<div class="overlay"><div class="modal'+(o.wide?' wide':'')+'" role="dialog" aria-modal="true"><div class="modal-h"><h3>'+esc(title)+'</h3><button class="icon-btn" data-act="modal-close" aria-label="ปิด">'+ic('x')+'</button></div><div class="modal-b">'+html+'</div></div></div>';
 var f=$('#modal-root input:not([readonly]):not([type=hidden]):not([type=checkbox]),#modal-root select,#modal-root textarea');if(f)setTimeout(function(){f.focus()},40)}
function closeModal(){$('#modal-root').innerHTML=''}
function confirmBox(o){OKFN=o.onOk;openModal(o.title,'<p>'+o.msg+'</p><div class="modal-f"><button class="btn" data-act="modal-close">ยกเลิก</button><button class="btn '+(o.danger?'dng':'pri')+'" data-act="confirm-ok">'+esc(o.ok||'ยืนยัน')+'</button></div>')}
var F={
 in:function(n,v,o){o=o||{};return '<input id="f-'+n+'" name="'+n+'" type="'+(o.type||'text')+'" value="'+esc(v==null?'':v)+'" placeholder="'+esc(o.ph||'')+'" '+(o.attr||'')+'>'},
 ta:function(n,v,o){o=o||{};return '<textarea id="f-'+n+'" name="'+n+'" rows="'+(o.rows||3)+'" placeholder="'+esc(o.ph||'')+'">'+esc(v||'')+'</textarea>'},
 sel:function(n,opts,v,o){o=o||{};var b=o.blank===false?'':'<option value="">'+esc(o.blank||'— เลือก —')+'</option>';return '<select id="f-'+n+'" name="'+n+'" '+(o.attr||'')+'>'+b+opts.map(function(x){var a=Array.isArray(x)?x:[x,x];return '<option value="'+esc(a[0])+'"'+(String(a[0])===String(v)?' selected':'')+'>'+esc(a[1])+'</option>'}).join('')+'</select>'},
 fld:function(l,n,c,o){o=o||{};return '<div class="fld '+(o.cls||'')+'"><label for="f-'+n+'">'+l+(o.req?'<span class="req">*</span>':'')+'</label>'+c+(o.hint?'<div class="hint">'+o.hint+'</div>':'')+'<div class="err" data-err="'+n+'"></div></div>'}
};
function fd(f){var o={};new FormData(f).forEach(function(v,k){o[k]=typeof v==='string'?v.trim():v});return o}
function showErr(f,er){$$('.err',f).forEach(function(x){x.textContent=''});$$('.invalid',f).forEach(function(x){x.classList.remove('invalid')});
 var ks=Object.keys(er);ks.forEach(function(k){var m=$('[data-err="'+k+'"]',f);if(m)m.textContent=er[k];var i=f.elements[k];if(i&&i.classList)i.classList.add('invalid')});
 if(ks.length){toast(er[ks[0]],'err');var i=f.elements[ks[0]];if(i&&i.focus)i.focus();return true}return false}
function empty(m){return '<div class="empty">'+ic('box',30)+'<p>'+m+'</p></div>'}
function ph(t,s,a){return '<div class="ph"><div><h2>'+t+'</h2>'+(s?'<p class="muted">'+s+'</p>':'')+'</div><div class="ph-a">'+(a||'')+'</div></div>'}
function statCard(l,v,s,i,t){return '<div class="stat"><div class="stat-i tone-'+t+'">'+ic(i,22)+'</div><div style="min-width:0"><div class="stat-v">'+v+'</div><div class="stat-l">'+l+'</div>'+(s?'<div class="stat-s">'+s+'</div>':'')+'</div></div>'}
function chips(k,items,cur){return '<div class="chips">'+items.map(function(x){return '<button class="chip'+((cur||'')===x[0]?' on':'')+'" data-act="chip" data-k="'+k+'" data-v="'+esc(x[0])+'">'+esc(x[1])+(x[2]!=null?' ('+x[2]+')':'')+'</button>'}).join('')+'</div>'}
function cv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
function mkChart(id,cfg){var el=$('#'+id);if(!el)return;if(typeof Chart==='undefined'){el.parentNode.insertAdjacentHTML('beforeend','<p class="muted">โหลดไลบรารีกราฟไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต</p>');return}
 if(CH[id])CH[id].destroy();Chart.defaults.color=cv('--ink-2');Chart.defaults.font.family="Sarabun,sans-serif";Chart.defaults.borderColor=cv('--line');CH[id]=new Chart(el,cfg)}
function killCharts(){Object.keys(CH).forEach(function(k){try{CH[k].destroy()}catch(e){}});CH={}}