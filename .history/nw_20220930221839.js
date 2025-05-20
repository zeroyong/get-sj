let Service = require("node-windows").Service;

let svc = new Service({
  name: "node_test", //服务名称
  description: "测试项目服务器", //描述
  script: "D:前端开发\\基础学习\\node.js学习\\模块学习\\http模\\块get-sj\\src", //nodejs项目要启动的文件路径
});

svc.on("install", () => {
  svc.start();
});

svc.install();
