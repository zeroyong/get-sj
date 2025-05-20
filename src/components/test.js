var str='http://biadfed'
var reg = RegExp(/https/);
if (reg.test(str)) {
    console.log('找到了https');
}
else {
    console.log('可能为httP链接');
}