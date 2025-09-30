import dav from 'dav';
import ICAL from 'ical.js';
import dotenv from 'dotenv';

dotenv.config();

async function getICloudEvents() {
  // iCloud CalDAV URL
  const url = 'https://caldav.icloud.com/';

  // Apple ID 與 App 專用密碼（必須啟用兩步驟驗證後建立）
  const username = process.env.ICLOUD_USERNAME;
  const appSpecificPassword = process.env.ICLOUD_APP_SPECIFIC_PASSWORD;

  // 建立連線設定
  const xhr = new dav.transport.Basic(
    new dav.Credentials({
      username: username,
      password: appSpecificPassword
    })
  );

  try {
    // 取得使用者 CalDAV 帳戶
    const account = await dav.createAccount({
      server: url,
      xhr: xhr,
      accountType: 'caldav',
      loadCollections: true,
      loadObjects: true,
    });

    console.log('帳戶:', account);

    // 列出所有行事曆及事件
    for (const calendar of account.calendars) {  

      for (const object of calendar.objects) {

        const icsData = object.calendarData;

        if (icsData == null || icsData == undefined) {
          console.log('非事件物件，略過');
          continue;
        }
        
        // 如果需要解析 ICS，可搭配 `ical.js` 進行：
        const jcalData = ICAL.parse(icsData);
        const vcalendar = new ICAL.Component(jcalData);
        const vevent = vcalendar.getFirstSubcomponent('vevent');

        if (!vevent) continue;

        const summary = vevent.getFirstPropertyValue('summary');
        const dtstart = vevent.getFirstPropertyValue('dtstart');
        const dtend = vevent.getFirstPropertyValue('dtend');

        console.log(`事件標題: ${summary}`);
        console.log(`開始時間: ${dtstart}`);
        console.log(`結束時間: ${dtend}`);
        console.log('---');
      }

    }

  } catch (error) {
    console.error('發生錯誤:', error);
  }
}

getICloudEvents();