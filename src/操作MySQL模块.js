// 1. 导入mysql 模块
const mysql = require("mysql");
// 2.建立连接
const db = mysql.createPool({
  host: "127.0.0.1",
  user: "root",
  password: "131452",
  database: "mysql",
});
// 测试工作
const insertsql = "insert into edu_db.classes(id, dept_id) values (?,?)";
const ingoodsql = "insert into edu_db.departments set ?"; //更好的方法
const class_in = { id: "200406", dept_id: "6" }; //非常古板的方法, 可以优化
const dept = { id: 6, name: "外语学院" };
const upda = { id: 6, name: "外语经贸学院" };
const updatesql = "update edu_db.departments set ? where id=?";
const updabjsql = "update edu_db.departments set status=1 where id=?";
const delesql = "delete from  edu_db.departments where id=?";
const sqlstr = "SELECT * FROM edu_db.course_info";
//执行的select语句结果会是数组
// 如果是查询: 只需要一个参数即可, 但是插入需要 插入语句+数据
// db.query(insertsql, [class_in.id, class_in.dept_id], (err, results) => {
//   //可以先测试一下, 然后需要输入具体的数据库名.表名即可
//   if (err) return console.log(err.message);
//   if (results.affectedRows === 1) {
//     console.log(`插入数据: ${(class_in.id, class_in.dept_id)}成功...`);
//   }
// });
// db.query(ingoodsql, dept, (err, results) => {
//   //可以先测试一下, 然后需要输入具体的数据库名.表名即可
//   if (err) return console.log(err.message);
//   if (results.affectedRows === 1) {
//     console.log(`插入数据: ${(dept.id, dept.name)}成功...`);
//   }
// });
// db.query(updatesql, [upda, upda.id], (err, results) => {
//   //可以先测试一下, 然后需要输入具体的数据库名.表名即可
//   if (err) return console.log(err.message);
//   if (results.affectedRows === 1) {
//     console.log(`更新数据: ${(dept.id, dept.name)}成功...`);
//   }
// });
// 当有多个占位符 >1 时, 需要以数组的形式输入, 但是只有一位时, 可以直接输入
// db.query(delesql, 6, (err, results) => {
//   //可以先测试一下, 然后需要输入具体的数据库名.表名即可
//   if (err) return console.log(err.message);
//   if (results.affectedRows === 1) {
//     console.log(`删除数据成功...`);
// });
db.query(updabjsql, 3, (err, results) => {
  //可以先测试一下, 然后需要输入具体的数据库名.表名即可
  if (err) return console.log(err.message);
  if (results.affectedRows === 1) {
    console.log(`删除标记数据成功...`);
  }
});



// https://wap.2meinv.com/index.html
// https://m.tuiimg.com/meinv/
// https://www.pic12345.net
// http://www.ikmt.net
// https://www.mtku.cc/s