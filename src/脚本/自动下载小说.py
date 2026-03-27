# -*- coding: utf-8 -*-
import requests
import re
import os
from urllib.parse import urljoin

NOVEL_ID = "73814"
BASE_URL = "https://www.huaijiushuku.com"

session = requests.Session()
session.headers.update({
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Referer": BASE_URL,
    "Accept": "application/json",
    "X-Requested-With": "XMLHttpRequest"
})

def get_pan(novel_id, vcode="", issear=0):
    url = f"{BASE_URL}/api.php"
    data = {
        "id": novel_id,
        "issear": issear,
        "vcode": vcode,
        "fun": "get_pan"
    }
    response = session.post(url, data=data)
    print(f"API响应状态: {response.status_code}")
    return response

def extract_vcode_from_response(response):
    try:
        data = response.json()
        print(f"响应内容: {data}")
        
        if response.status_code == 401:
            if "vcode" in data:
                return data["vcode"], data.get("msg", "")
        elif response.status_code == 200:
            if "pan" in data:
                return None, data
    except:
        pass
    return None, None

def download_vcode_image(vcode_path):
    full_url = urljoin(BASE_URL, vcode_path)
    print(f"验证码图片地址: {full_url}")
    
    response = session.get(full_url)
    if response.status_code == 200:
        save_path = "vcode.jpg"
        with open(save_path, "wb") as f:
            f.write(response.content)
        print(f"验证码图片已保存到: {save_path}")
        return save_path
    return None

def download_novel(url, filename):
    response = session.get(url, stream=True)
    if response.status_code == 200:
        with open(filename, "wb") as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        print(f"小说已下载到: {filename}")
    else:
        print(f"下载失败，状态码: {response.status_code}")

def main():
    print(f"开始请求小说资源, ID: {NOVEL_ID}")
    
    response = get_pan(NOVEL_ID)
    vcode_path, result = extract_vcode_from_response(response)
    
    if vcode_path:
        print(f"\n需要验证码: {vcode_path}")
        
        if vcode_path.endswith(".mp4"):
            print("验证码是视频，请查看")
        else:
            img = download_vcode_image(vcode_path)
            if img:
                print(f"\n请查看 {img} 图片并输入验证码:")
                vcode = input("请输入验证码: ").strip()
                
                print(f"\n提交验证码: {vcode}")
                response2 = get_pan(NOVEL_ID, vcode)
                _, result2 = extract_vcode_from_response(response2)
                
                if result2 and "pan" in result2:
                    pans = result2["pan"]
                    for source, items in pans.items():
                        print(f"\n来源: {source}")
                        for item in items:
                            print(f"  - {item.get('name')}: {item.get('url')}")
                            if item.get('url'):
                                filename = f"小说_{NOVEL_ID}_{item.get('name', 'download')}"
                                download_novel(item['url'], filename)
                else:
                    print(f"提交验证码后失败: {result2}")
    elif result and "pan" in result:
        print("\n无需验证码，直接获取到资源:")
        pans = result["pan"]
        for source, items in pans.items():
            print(f"\n来源: {source}")
            for item in items:
                print(f"  - {item.get('name')}: {item.get('url')}")
                if item.get('url'):
                    filename = f"小说_{NOVEL_ID}_{item.get('name', 'download')}"
                    download_novel(item['url'], filename)
    else:
        print(f"请求结果: {result}")

if __name__ == "__main__":
    main()
