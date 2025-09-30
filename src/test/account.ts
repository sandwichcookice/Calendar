import * as dav from 'dav';
import dotenv from 'dotenv';
import fs from 'node:fs';
import util from 'node:util';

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

  // 將帳號資訊以純文字格式寫入 txt 文件
  const accountInfo = util.inspect(account, { depth: null, colors: false });
  fs.writeFileSync('account-info.txt', accountInfo, 'utf-8');
  console.log('✅ 以文字方式完整寫入 account 物件內容');
}

writeICalEvent().catch((err) => console.error('❌ 錯誤:', err));