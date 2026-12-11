/**
 * Greater Tomorrow Model College — WAEC & NECO Registration
 * Standalone Google Apps Script + Google Sheets application.
 * Run setupSystem() once, set ADMIN_PASSWORD in Script Properties, then deploy as Web App.
 */
const APP = {
  NAME: 'Greater Tomorrow Model College',
  VERSION: '1.0.0',
  HEADERS: {
    Students: ['StudentID','AdmissionNo','Surname','FirstName','MiddleName','Class','Arm','Active','CreatedAt','UpdatedAt'],
    Registrations: ['RegistrationID','SubmittedAt','ExamType','ExamYear','StudentID','StudentName','AdmissionNo','Class','Surname','FirstName','MiddleName','DateOfBirth','Gender','StateOfOrigin','LGA','Nationality','HomeTown','ResidentialAddress','NIN','StudentPhone','StudentEmail','FatherName','MotherName','GuardianName','GuardianPhone','AlternativePhone','GuardianAddress','SpecialNeeds','Subjects','PassportFileId','PassportUrl','SubmitterName','SubmitterSignature','SubmitterDeclaration','Status','AdminNote'],
    Settings: ['Key','Value']
  }
};
const INITIAL_CANDIDATES = ["Ali Aafebayo","Abdurauf Lateef","Adenigba Joseph","Adeniran Samson","Afolayan Ayoola","Aina Demilade","Ajayi Richard","Ajayi Stephen","Ajetomobi John","Akerele Okikijesu","Akinkunmi Richard","Bakare Oluwatobiloba","Boboye Jahswill","Chuckwuema Somto","Ekeh Pascal","Ekundayo Ayomide","Ezekiel James","Fadamiro Darasimi","Ibijoju Jasper","Madukairo Christian","Ogungbe Enoch","Oladeji Okikiola","Olaniyan Timilehin","Olumide Ikeoluwa","Omotehinse Stephen","Onibon Blessing","Peter Goodluck","Pius Gideon","Rahmon Khaled","Abere Ireoluwa","Adedoyin Eniola","Adejumo Testimony","Agbaje Rachael","Agbetuyi Ayomide","Akinola Rejoice","Fajilade Inioluwa","Famoye Ruth","Ilugbemi Dominion","Joseph Adah","Kehinde Oluwatomilayo","Olaiya Temiloluwa","Olutoye Princess","Oluwajana Praise","Oluwatobi Iyanuoluwa","Oluyemi Iyanuoluwa","Peters Hephzibah","Oluwatemidayo Oyedayo"];
// GitHub Pages calls this project as a JSON API; the HTML frontend is hosted separately.
function doGet(e){
  const p=e&&e.parameter||{};
  if(p.action==='publicStudents') return jsonOut_({ok:true,data:publicStudents()});
  return jsonOut_({ok:false,error:'Unknown API action. Use the GitHub Pages frontend.'});
}
function doPost(e){
  try {
    const raw=e&&e.postData&&e.postData.contents;
    if(!raw) throw new Error('Missing request payload.');
    const req=JSON.parse(raw), a=req.action, x=req.args||[];
    let data;
    switch(a){
      case 'publicStudents': data=publicStudents(); break;
      case 'submitRegistration': data=submitRegistration(x[0]); break;
      case 'adminLogin': data=adminLogin(x[0]); break;
      case 'adminData': data=adminData(x[0]); break;
      case 'saveStudent': data=saveStudent(x[0],x[1]); break;
      case 'updateRegistration': data=updateRegistration(x[0],x[1],x[2],x[3]); break;
      default: throw new Error('Unsupported API action.');
    }
    return jsonOut_({ok:true,data:data});
  } catch(err) { return jsonOut_({ok:false,error:String(err&&err.message||err)}); }
}
function jsonOut_(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);}
function setupSystem(){
  let ss=SpreadsheetApp.getActiveSpreadsheet();
  if(!ss) ss=SpreadsheetApp.create('GTMC WAEC NECO Registration Database');
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID',ss.getId());
  Object.keys(APP.HEADERS).forEach(n=>{
    let sh=ss.getSheetByName(n)||ss.insertSheet(n);
    if(sh.getLastRow()===0){
      sh.appendRow(APP.HEADERS[n]);sh.setFrozenRows(1);
      sh.getRange(1,1,1,APP.HEADERS[n].length).setFontWeight('bold').setBackground('#0756a8').setFontColor('#ffffff');
    } else {
      const existing=sh.getRange(1,1,1,Math.max(1,sh.getLastColumn())).getValues()[0].map(String);
      const missing=APP.HEADERS[n].filter(header=>!existing.includes(header));
      if(missing.length)sh.getRange(1,sh.getLastColumn()+1,1,missing.length).setValues([missing]);
    }
  });
  let folderId=PropertiesService.getScriptProperties().getProperty('PASSPORT_FOLDER_ID');
  if(!folderId){const folder=DriveApp.createFolder('GTMC WAEC NECO Passport Photographs');PropertiesService.getScriptProperties().setProperty('PASSPORT_FOLDER_ID',folder.getId());}
  const studentsSheet=ss.getSheetByName('Students');
  if(studentsSheet.getLastRow()===1){
    const seeded=INITIAL_CANDIDATES.map((fullName,i)=>{const parts=fullName.trim().split(/\s+/);return ['GTMC-'+String(i+1).padStart(3,'0'),'',parts[0],parts[1]||'',parts.slice(2).join(' '),'SS 3','',true,new Date(),new Date()];});
    if(seeded.length)studentsSheet.getRange(2,1,seeded.length,APP.HEADERS.Students.length).setValues(seeded);
  }
  const settings=ss.getSheetByName('Settings');if(settings.getLastRow()===1)settings.appendRow(['SchoolName',APP.NAME]);
  if(!PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD'))PropertiesService.getScriptProperties().setProperty('ADMIN_PASSWORD','ChangeMe-2027!');
  return {ok:true,spreadsheet:ss.getUrl(),message:'Setup complete. Change ADMIN_PASSWORD in Script Properties before deployment.'};
}
function db_(){const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');if(!id)throw new Error('Run setupSystem() first.');return SpreadsheetApp.openById(id);}
function rows_(name){const sh=db_().getSheetByName(name);if(sh.getLastRow()<2)return [];const v=sh.getDataRange().getValues();return v.slice(1).map(r=>Object.fromEntries(v[0].map((h,i)=>[h,r[i]])));}
function objRow_(headers,o){return headers.map(h=>o[h]===undefined?'':o[h]);}
function publicStudents(){return rows_('Students').filter(s=>String(s.Active).toLowerCase()!=='false'&&s.Active!==0).map(s=>({id:s.StudentID,name:[s.Surname,s.FirstName,s.MiddleName].filter(String).join(' '),surname:s.Surname||'',firstName:s.FirstName||'',middleName:s.MiddleName||'',admissionNo:s.AdmissionNo,className:[s.Class,s.Arm].filter(String).join(' ')}));}
const REQUIRED_SUBJECTS = ['English Language','General Mathematics','Livestock Farming','Citizenship and Heritage Studies','Digital Technologies'];
function submitRegistration(data){
  if(!data||!data.examType||!data.examYear)throw new Error('Select the examination and year.');
  if(!String(data.surname||'').trim()||!String(data.firstName||'').trim())throw new Error('Enter the candidate surname and first name.');
  if(!String(data.submitterName||'').trim()||!String(data.submitterSignature||'').trim()||data.submitterDeclaration!==true)throw new Error('Enter the parent/guardian name and signature, then confirm the declaration.');
  // A school database selection is optional. If an ID is supplied, it must identify an active student.
  let student=null;
  if(String(data.studentId||'').trim()){
    student=rows_('Students').find(s=>String(s.StudentID)===String(data.studentId)&&String(s.Active).toLowerCase()!=='false'&&s.Active!==0);
    if(!student)throw new Error('The selected school record is no longer active. Clear the dropdown and enter the candidate names manually, or reload the student list.');
  }
  const allowedExams=['WAEC','NECO'];if(!allowedExams.includes(String(data.examType)))throw new Error('Select WAEC or NECO.');
  const submittedSubjects=Array.isArray(data.subjects)?data.subjects.map(s=>String(s).trim()).filter(Boolean):[];
  const subjects=[...new Set([...REQUIRED_SUBJECTS,...submittedSubjects])];
  if(!['Science','Arts','Commercial'].includes(String(data.stream)))throw new Error('Select Science, Arts or Commercial.');
  const sh=db_().getSheetByName('Registrations');
  // Repeated submissions are allowed; the administrator can review each record.
  let photo={id:'',url:''};
  if(data.passportData){const m=String(data.passportData).match(/^data:(image\/(?:jpeg|png|webp));base64,([\s\S]+)$/);if(!m)throw new Error('Passport must be JPG, PNG or WebP.');const bytes=Utilities.base64Decode(m[2]);if(bytes.length>2*1024*1024)throw new Error('Passport image must not exceed 2 MB.');const blob=Utilities.newBlob(bytes,m[1],'passport-'+(student?student.StudentID:'candidate')+'.'+(m[1].split('/')[1]));const folder=DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('PASSPORT_FOLDER_ID'));const f=folder.createFile(blob);photo={id:f.getId(),url:f.getUrl()};}
  const h=APP.HEADERS.Registrations;
  const o={RegistrationID:Utilities.getUuid(),SubmittedAt:new Date(),ExamType:data.examType,ExamYear:data.examYear,StudentID:student?student.StudentID:'',StudentName:[data.surname,data.firstName,data.middleName].filter(String).join(' '),AdmissionNo:student?student.AdmissionNo:'',Class:student?[student.Class,student.Arm].filter(String).join(' '):'',Surname:String(data.surname).trim(),FirstName:String(data.firstName).trim(),MiddleName:String(data.middleName||'').trim(),DateOfBirth:data.dateOfBirth,Gender:data.gender,StateOfOrigin:data.stateOfOrigin,LGA:data.lga,Nationality:data.nationality||'Nigerian',HomeTown:data.homeTown,ResidentialAddress:data.residentialAddress,NIN:data.nin,StudentPhone:data.studentPhone,StudentEmail:data.studentEmail,FatherName:data.fatherName,MotherName:data.motherName,GuardianName:data.guardianName,GuardianPhone:data.guardianPhone,AlternativePhone:data.alternativePhone,GuardianAddress:data.guardianAddress,SpecialNeeds:data.specialNeeds,Subjects:subjects.join(', '),PassportFileId:photo.id,PassportUrl:photo.url,SubmitterName:String(data.submitterName).trim(),SubmitterSignature:String(data.submitterSignature).trim(),SubmitterDeclaration:'Confirmed',Status:'Pending',AdminNote:''};
  sh.appendRow(objRow_(h,o));return {ok:true,message:'Registration submitted successfully. The school will verify your details.'};
}
function requireAdmin_(token){if(!token||!CacheService.getScriptCache().get('admin:'+token))throw new Error('Administrator session expired. Please sign in again.');}
function adminLogin(password){const expected=PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');if(!expected||String(password)!==expected)throw new Error('Incorrect administrator password.');const token=Utilities.getUuid();CacheService.getScriptCache().put('admin:'+token,'1',21600);return {ok:true,token};}
function adminData(token){requireAdmin_(token);return {students:rows_('Students'),registrations:rows_('Registrations').map(r=>({...r,SubmittedAt:r.SubmittedAt instanceof Date?r.SubmittedAt.toISOString():r.SubmittedAt}))};}
function saveStudent(token,s){
  requireAdmin_(token);if(!s||!s.surname||!s.firstName)throw new Error('Surname and first name are required.');
  const sh=db_().getSheetByName('Students'),all=rows_('Students'),id=s.studentId||Utilities.getUuid(),idx=all.findIndex(x=>String(x.StudentID)===String(id));
  const o={StudentID:id,AdmissionNo:s.admissionNo||'',Surname:s.surname.trim(),FirstName:s.firstName.trim(),MiddleName:s.middleName||'',Class:s.className||'',Arm:s.arm||'',Active:s.active!==false,CreatedAt:idx>=0?all[idx].CreatedAt:new Date(),UpdatedAt:new Date()};
  const row=objRow_(APP.HEADERS.Students,o);if(idx>=0)sh.getRange(idx+2,1,1,row.length).setValues([row]);else sh.appendRow(row);return {ok:true};
}
function updateRegistration(token,id,status,note){requireAdmin_(token);const sh=db_().getSheetByName('Registrations'),data=sh.getDataRange().getValues(),headers=data[0],i=headers.indexOf('RegistrationID'),s=headers.indexOf('Status'),n=headers.indexOf('AdminNote');for(let r=1;r<data.length;r++)if(String(data[r][i])===String(id)){sh.getRange(r+1,s+1).setValue(status);sh.getRange(r+1,n+1).setValue(note||'');return {ok:true};}throw new Error('Registration not found.');}
function exportRows(token){requireAdmin_(token);return rows_('Registrations');}


// Simple API health check. Deploy this Apps Script as a Web App (execute as owner).
function apiHealth(){return {ok:true,version:APP.VERSION,service:'GTMC WAEC NECO API'};}
