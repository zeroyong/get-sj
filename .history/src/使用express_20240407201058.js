/**
 * @Author: xhg
 * @Date:   2022-08-11 10:02:15
 * @Last Modified by:   xhg
 * @Last Modified time: 2024-04-07 20:10:58
 */
const express = require("express");
const https = require("https");
const http = require("http");
const { url } = require("inspector");
const { stringify } = require("querystring");
const { type } = require("os");
const post = 2000;
const headerType=''
// const host = "192.168.1.243";
// host: 域名的意思 👉 本地和网络域名之分, post: 端口号的意思,
// 定义该对象2
const app = express();
// 设置跨域和相应数据格式
app.all("/api/*", function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "X-Requested-With, mytoken");
  res.header("Access-Control-Allow-Headers", "X-Requested-With, Authorization");
  res.setHeader("Content-Type", "application/json;charset=utf-8");
  res.setHeader("referer", "");
  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type,Content-Length, Authorization, Accept,X-Requested-With"
  );
  res.header("Access-Control-Allow-Methods", "PUT,POST,GET,DELETE,OPTIONS");
  res.header("X-Powered-By", " 3.2.1");
  if (req.method == "OPTIONS") {
    /*让options请求快速返回*/
    res.sendStatus(200);
  } else {
    next();
  }
});
app.get("/image", (req, res) => {
    const src = req.query["src"];
    const date = req.query["data"];
    const host = req.query["host"];
    if (src !== "undefined" && typeof src !== "undefined") {
      var url = src;
      if (date != undefined) {
        httppost(url, date, (data) => {
          console.log(url, date);
          res.end(data);
        });
        console.log("post请求响应成功");
      } else {
        // 1. 对图片数据进行判断
        if (url.match(/\.(png|jpg|jpeg|gif)$/)) {
          https.get(url, (imageRes) => {
            // 设置响应头信息
            // 将图片直接传递给客户端响应流
            imageRes.pipe(res);
            let currdate =
              new Date().getHours() + ":" + new Date().getMinutes();
            console.log(
              `https-> get图片请求『${currdate}』您查询的网址为-->${url} :获取数据成功!!!`
            );
          });
        } else {
          httpget(url, (dat) => {
            res.end(dat);
          });
        }
      }
      console.log(url);
    } else {
      console.log("等待请求网址中...");
      res.status(404).end("404 not found");
    }
});  
// 文本请求
app.get("/", (req, res) => {
  // 最好将其改变一下 设置对应的响应头
  res.writeHead(200, {
    referer: "",
    "Content-Type": "application/json",
    "access-control-allow-origin": "*",
  });
  // req.setTimeout(20000);
  const src = req.query["src"];
  const date = req.query["data"];
  const host = req.query["host"];
  if (src !== "undefined" && typeof src !== "undefined") {
    var url = src;
    if (date != undefined) {
      httppost(url, date, (data) => {
        console.log(url, date);
        res.end(data);
      });
      console.log("post请求响应成功");
    } else {
      // 1. 对图片数据进行判断
      if (url.match(/\.(png|jpg|jpeg|gif)$/)) {
        https.get(url, (imageRes) => {
          // 设置响应头信息
          // 将图片直接传递给客户端响应流
          imageRes.pipe(res)
          let currdate = new Date().getHours() + ":" + new Date().getMinutes();
          console.log(
            `https-> get图片请求『${currdate}』您查询的网址为-->${url} :获取数据成功!!!`
          );
        });
      } else {
        httpget(url, (dat) => {
          res.end(dat);
        });
      }
    }
    console.log(url);
  } else {
    console.log("等待请求网址中...");
    res.status(404).end("404 not found");
  }
});
app.listen(post, () => {
  console.log(`开始监听端口${post},ip...`);
});
function httpget(url, response) {
  var reg = RegExp(/https/);
  var data = "";
  console.log(url);
  if (reg.test(url)) {
    let hname = url.split("/")[2];
    let pathUrl = url.replace(`https://${hname}`, "");
    var option = {
      hostname: hname,
      path: encodeURI(pathUrl),
      headers: {
        Cookie: "",
        "Accept-Encoding": "utf-8", //这里设置返回的编码方式 设置其他的会是乱码
        "Accept-Language": "zh-CN,zh;q=0.8",
        "Sec-Ch-Ua-Platform": "Windows",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/74.0.3729.169 Safari/537.36",
      },
    };
    https.get(option, (res) => {
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        response(data);
        console.log(`这是数据${data}`);
        let currdate = new Date().getHours() + ":" + new Date().getMinutes();
        console.log(
          `https-> get请求『${currdate}』您查询的网址为-->${url} :获取数据成功!!!`
        );
      });
    });    
  } else {
    // 发送http请求
    http.get(url, (res) => {
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        response(data);
        console.log(data);
        console.log(`http您查询的网址为--->${url} :获取数据成功!!!`);
      });
    });
  }
}
function httppost(url, cdate, response) {
  var data = "";
  // const name = host + ".com";
  var options = {
    // hostname: host,
    port: "443",
    path: "/web/abcdefg.ashx",
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  };
  var req = https.request(options, (res) => {
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      response(data);
      console.log("这是数据:" + data);
      console.log(`httpspost请求: ${url} :获取数据成功!!!`);
    });
  });
  // 注意: 如果是x-www-form形式,直接write即可,而不需要json.styfly
  console.log(`参数: ${cdate} ,options:${options}`);
  req.write(cdate);
  req.end();
}
