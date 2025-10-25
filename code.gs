const SHEET_NAME = 'backend';

function success(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload || {}))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function failure(message, status) {
  return ContentService.createTextOutput(JSON.stringify({ error: message || 'Unknown error', status }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function parseBody(e) {
  if (!e || !e.postData) return {};
  const { type, contents } = e.postData;
  if (!contents) return {};

  if (type === 'application/json') {
    return JSON.parse(contents);
  }

  return contents.split('&').reduce((acc, piece) => {
    if (!piece) return acc;
    const [key, value] = piece.split('=');
    acc[decodeURIComponent(key)] = decodeURIComponent(value || '');
    return acc;
  }, {});
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.getActive();
  const sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error(`找不到工作表：${SHEET_NAME}`);
  }
  return sheet;
}

function listVideos() {
  const sheet = getSheet();
  const rows = sheet.getDataRange().getValues();
  const headers = rows.shift();
  const records = rows.map((row) =>
    headers.reduce((acc, header, idx) => {
      acc[header] = row[idx];
      return acc;
    }, {})
  );
  return success({ records });
}

function incrementLike(request) {
  const youtubeId = request.youtubeId;
  if (!youtubeId) {
    return failure('Missing youtubeId', 400);
  }

  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  const youtubeIndex = headers.indexOf('Youtube ID');
  const webLikeIndex = headers.indexOf('網頁讚數');
  const totalIndex = headers.indexOf('總讚數');

  if (youtubeIndex === -1 || webLikeIndex === -1 || totalIndex === -1) {
    return failure('Sheet headers missing required columns', 500);
  }

  const targetRowIndex = data.findIndex((row) => row[youtubeIndex] === youtubeId);
  if (targetRowIndex === -1) {
    return failure('Video not found', 404);
  }

  const sheetRowNumber = targetRowIndex + 2;
  const currentWebLikes = Number(sheet.getRange(sheetRowNumber, webLikeIndex + 1).getValue()) || 0;
  const currentTotalLikes = Number(sheet.getRange(sheetRowNumber, totalIndex + 1).getValue()) || 0;
  const newWebLikes = currentWebLikes + 1;
  const newTotalLikes = currentTotalLikes + 1;

  sheet.getRange(sheetRowNumber, webLikeIndex + 1).setValue(newWebLikes);
  sheet.getRange(sheetRowNumber, totalIndex + 1).setValue(newTotalLikes);

  const headersMap = headers.reduce((acc, header, idx) => {
    acc[header] = sheet.getRange(sheetRowNumber, idx + 1).getValue();
    return acc;
  }, {});

  return success({ updatedRow: headersMap });
}

function doGet(e) {
  try {
    const action = (e?.parameter?.action || 'listVideos').toString();
    if (action === 'listVideos') {
      return listVideos();
    }
    return failure('Unknown action', 400);
  } catch (err) {
    return failure(err.message, 500);
  }
}

function doPost(e) {
  try {
    const body = parseBody(e);
    const action = (body.action || 'incrementLike').toString();
    if (action === 'incrementLike') {
      return incrementLike(body);
    }
    return failure('Unknown action', 400);
  } catch (err) {
    return failure(err.message, 500);
  }
}