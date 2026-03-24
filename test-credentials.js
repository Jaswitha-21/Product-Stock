const mysql = require('mysql2/promise');

const attempts = [
  {port:3306,user:'root',password:''},
  {port:3306,user:'root',password:'root'},
  {port:3306,user:'root',password:'password'},
  {port:3306,user:'root',password:'1234'},
  {port:3306,user:'root',password:'admin'},
  {port:3306,user:'root',password:'rskyamini'},
  {port:3307,user:'root',password:''},
];

(async()=>{
  for (const c of attempts) {
    try {
      const conn = await mysql.createConnection({host:'localhost',...c});
      console.log(`OK: port=${c.port} user=${c.user} pwd='${c.password}'`);
      await conn.end();
      return;
    } catch (e) {
      console.log(`FAIL: port=${c.port} user=${c.user} pwd='${c.password}' => ${e.code||e.message}`);
    }
  }
  console.log('No working credentials found.');
})();