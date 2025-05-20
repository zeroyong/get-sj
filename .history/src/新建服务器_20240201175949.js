var https = require('https');
var http = require('http');
var url = require('url');
var cheerio = require('cheerio');
http.createServer((req, res) => {
    var urlobj=url.parse(req.url,true);
    res.writeHead(200, {
        'Content-Type': 'application/json',
        'access-control-allow-origin':'*'
    })
    switch (urlobj.pathname) {
        case '/':
            // res.end(`${JSON.stringify({
            //     name: 'xhg最帅',
            //     age: 18
            // })}`)
            // 客户端获得数据
            const src='https://pre-api.tuishujun.com/api/searchBookByTag?search_value=%E5%9B%BD%E6%9C%AF&sort_field=score&page=1&pageSize=10'
            const url='https://www.meitu131.com'
            httpget(url,(data) => {
                res.end(data);  
            })
            break;
        default:
            res.end('404 Not Found');
    }        
}).listen(2000)

function httpget(url,response) {
    var data =''
    https.get(url, (res) => {
        res.on('data', (chunk) => {
            data+=chunk
        })
        res.on('end', () => {

            response(data)
            console.log('成功连接');
        })
    })
}

function spider(data) {
    // console.log(data);
   const $ = cheerio.load(data);
    // // 选择元素
     $('.title-info').each(function (i, e) {
        let ph=[]
        href='https://www.meitu131.com'+$(this).find('a').attr('href')
        name=$(this).find('p').text()
         ph.push({
             title: name,
             src:href
        })
        console.log('解析数据成功!');
        return ph;
        // console.log(ph);
    })
}