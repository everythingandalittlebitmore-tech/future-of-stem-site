# Keep a list of requests in a Google Sheet (optional)

Every talk request and chapter request is emailed to Niels. This also adds each one as a row in a Google Sheet, so nothing gets lost in the inbox. It takes about five minutes, and the site works the same without it.

1. Make a new Google Sheet. Call it something like "Talk requests".
2. In the sheet, open **Extensions > Apps Script**. Delete what's there and paste this in:

   ```js
   function doPost(event) {
     const lock = LockService.getScriptLock();
     lock.waitLock(5000);
     try {
       const data = JSON.parse(event.postData.contents);
       const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
       if (sheet.getLastRow() === 0) {
         sheet.appendRow(["When", "Type", "Name", "Email", "School", "Note", "Email to Niels", "Replied?"]);
         sheet.setFrozenRows(1);
       }
       // A leading apostrophe keeps anything typed into the form from running as a formula.
       const plain = (value) => "'" + String(value || "").slice(0, 2000);
       sheet.appendRow([new Date(), plain(data.type), plain(data.name), plain(data.email), plain(data.school), plain(data.message), plain(data.emailStatus), ""]);
       return ContentService.createTextOutput("ok");
     } finally {
       lock.releaseLock();
     }
   }
   ```

3. Press **Deploy > New deployment**. Choose **Web app**. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Press **Deploy** and allow access when Google asks.
4. Copy the web app address. It starts with `https://script.google.com/`.
5. In Vercel, open the project's **Settings > Environment Variables**. Add `FOS_SHEET_URL` with that address as the value, then redeploy.

Treat the address like a password. Anyone who has it can add rows to the sheet, though they can't read it.

If the sheet is ever slow or broken, the form still works and the email still goes out. The "Email to Niels" column says "not sent" if the email service refused a message, so the person's details are still there to reply to.
