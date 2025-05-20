'''
Author: xhg
Date: 2025-01-05 14:58:24
LastEditors: xhg
LastEditTime: 2025-01-05 14:58:24
'''
import http.server
import socketserver
import webbrowser
import os
import sys

def resource_path(relative_path):
    """ 获取资源的绝对路径 """
    if hasattr(sys, '_MEIPASS'):
        return os.path.join(sys._MEIPASS, relative_path)
    return os.path.join(os.path.abspath("."), relative_path)

class MyHttpRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=resource_path("."), **kwargs)

def main():
    PORT = 8000
    
    # 尝试启动服务器，如果端口被占用则尝试下一个端口
    while PORT < 8100:
        try:
            with socketserver.TCPServer(("", PORT), MyHttpRequestHandler) as httpd:
                print(f"服务器启动在端口 {PORT}")
                # 打开默认浏览器
                webbrowser.open(f'http://localhost:{PORT}/蛇年祝福.html')
                httpd.serve_forever()
        except OSError:
            PORT += 1
            continue
        break

if __name__ == '__main__':
    main() 