import * as dav from 'dav';
import dotenv from 'dotenv';

dotenv.config();

const username = process.env.ICLOUD_USERNAME!;
const password = process.env.ICLOUD_APP_SPECIFIC_PASSWORD!;

async function writeICalEvent() {
  const xhr = new dav.transport.Basic(
    new dav.Credentials({
      username,
      password,
    })
  );

  const account = await dav.createAccount({
    server: 'https://caldav.icloud.com/',
    xhr,
    loadObjects: true,
    loadCollections: true,
  });

  const calendars = account.calendars;
  if (!calendars || calendars.length === 0) {
    throw new Error('未找到任何日曆');
  }

  const calendar = calendars[0];

  const ical = `
BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:${Date.now()}@yourdomain.com
DTSTAMP:20250330T120000Z
DTSTART:20250415T100000Z
DTEND:20250415T110000Z
SUMMARY:AI會議：討論城市規劃
LOCATION:台北市
DESCRIPTION:透過AI技術討論如何改善城市建設
END:VEVENT
END:VCALENDAR
`;

  await dav.createCalendarObject(calendar, {
    filename: `event-${Date.now()}.ics`,
    data: ical,
    xhr,
  });

  console.log('✅ 日程已成功新增到 iCloud 行事曆');
}

writeICalEvent().catch((err) => console.error('❌ 錯誤:', err));