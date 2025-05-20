url =
  "https://search.kuwo.cn/r.s?client=kt&ft=music&encoding=utf8&rformat=json&mobi=1&rn=10&all=%E8%B0%AA%E4%BB%99";
let hname = url.split("/")[2]
let pathUrl ='/'+ url.split("/")[3];
console.log(hname,pathUrl);
