// 홈페이지가 일정을 읽어갈 때 실행돼요. '일정' 시트: 날짜 | 시간 | 마감 | 커플수
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const list = ss.getSheetByName('일정').getDataRange().getValues().slice(1)
    .filter(r => r[0] instanceof Date)
    .map(r => ({
      date: Utilities.formatDate(r[0], tz, 'yyyy-MM-dd'),
      time: String(r[1]),
      closed: r[2] === true,
      couples: Number(r[3]) || 0
    }));
  return ContentService.createTextOutput(JSON.stringify(list))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const p = e.parameter;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('신청자목록');

  const folderName = '설렘의 틈 신청사진';
  const folders = DriveApp.getFoldersByName(folderName);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);

  sheet.appendRow([
    new Date(),
    safe(p.name), safe(p.gender), safe(p.birth), safe(p.height),
    p.phone ? "'" + p.phone : '',   // 앞자리 0이 사라지지 않게
    safe(p.time), safe(p.agree),
    savePhoto(p.jobPhoto, 'jobPhoto', folder),
    savePhoto(p.dailyPhoto, 'dailyPhoto', folder)
  ]);
  return ContentService.createTextOutput('ok');
}

// 입력값이 시트 수식으로 실행되지 않게
function safe(v) {
  v = v || '';
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function savePhoto(base64, name, folder) {
  if (!base64) return '';
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), 'image/jpeg',
    Date.now() + '_' + name + '.jpg');
  return folder.createFile(blob).getUrl();
}
