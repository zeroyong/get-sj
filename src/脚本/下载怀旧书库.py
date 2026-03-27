# -*- coding: utf-8 -*-
"""
怀旧书库小说下载脚本 - requests 版本
通过分析网站 JS 发现：首次请求使用 vcode='1'，当验证失败时会返回真实验证码地址
支持 OCR 自动识别验证码
"""

import requests
from urllib.parse import urlparse, urljoin
import re
import os
import time
import json

# 配置区域
NOVEL_ID = "73814"  # 小说 ID
BASE_URL = "https://www.huaijiushuku.com"
USE_OCR = True  # 是否使用 OCR 自动识别验证码

def recognize_vcode_with_ocr(image_path):
    """
    使用多种变通方法识别验证码图片
    策略：从简单到复杂，从本地到在线 API
    优先尝试 keras-ocr（新安装）
    """
    print(f"\n尝试识别验证码：{image_path}")
    
    # ========== 方法 1: 优先尝试 keras-ocr（新安装） ==========
    try:
        import keras_ocr
        
        print("正在加载 keras-ocr 模型...")
        # 创建 pipeline
        pipeline = keras_ocr.pipeline.Pipeline()
        
        # 读取图片
        from PIL import Image
        import numpy as np
        
        img = Image.open(image_path)
        # 转为 numpy 数组
        img_array = np.array(img)
        
        # 如果是灰度图，转为 RGB
        if len(img_array.shape) == 2:
            img_array = np.stack([img_array]*3, axis=-1)
        
        print("正在识别验证码...")
        # 识别文字
        prediction_groups = pipeline.recognize([img_array])
        
        # 提取所有识别出的文字
        all_text = ""
        for prediction_group in prediction_groups:
            for box, text in prediction_group:
                all_text += text
        
        # 只保留数字
        vcode = re.sub(r'[^0-9]', '', all_text)
        
        if vcode:
            print(f"✓ keras-ocr 识别结果：{vcode}")
            return vcode
        else:
            print(f"keras-ocr 未能识别出数字，原始文本：{all_text}")
            
    except ImportError:
        print("未安装 keras-ocr，跳过...")
    except Exception as e:
        print(f"keras-ocr 失败：{e}")
        print("尝试其他方法...")
    
    # ========== 方法 2: 尝试 ddddocr（可能有兼容性问题） ==========
    try:
        import sys
        # 尝试调整 NumPy 导入顺序
        import numpy as np
        print(f"当前 NumPy 版本：{np.__version__}")
        
        import ddddocr
        
        ocr = ddddocr.DdddOcr(show_ad=False)
        with open(image_path, 'rb') as f:
            image_bytes = f.read()
        
        vcode = ocr.classification(image_bytes)
        # 只保留数字
        vcode = re.sub(r'[^0-9]', '', vcode)
        
        if vcode:
            print(f"✓ ddddocr 识别结果：{vcode}")
            return vcode
        else:
            print("ddddocr 未能识别出数字")
    except Exception as e:
        print(f"ddddocr 失败：{e}")
        print("尝试其他方法...")
    
    # ========== 方法 3: 使用免费的在线 OCR API（OCR.Space） ==========
    try:
        import requests as req
        
        with open(image_path, 'rb') as f:
            files = {'file': f}
            data = {
                'apikey': 'helloworld',  # 免费 API key
                'language': 'eng',
                'isOverlayEnabled': 'false'
            }
            
            print("正在调用 OCR.Space 在线识别服务...")
            response = req.post('https://api.ocr.space/parse/image', 
                              files=files, data=data, timeout=10)
            result = response.json()
            
            if 'ParsedResults' in result:
                text = result['ParsedResults'][0]['ParsedText']
                vcode = re.sub(r'[^0-9]', '', text)
                
                if vcode:
                    print(f"✓ OCR.Space API 识别结果：{vcode}")
                    return vcode
    except Exception as e:
        print(f"在线 OCR API 失败：{e}")
    
    # ========== 方法 4: 图像处理增强（为其他方法做准备） ==========
    try:
        from PIL import Image, ImageEnhance
        
        img = Image.open(image_path)
        
        # 转灰度图
        img = img.convert('L')
        
        # 增强对比度
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(2.0)
        
        # 二值化
        threshold = 150
        img = img.point(lambda p: p > threshold and 255 or 0)
        
        # 保存处理后的图片
        processed_path = "verify_processed.jpg"
        img.save(processed_path)
        print(f"图像已预处理并保存到：{processed_path}")
        
    except Exception as e:
        print(f"图像处理失败：{e}")
    
    return None


def get_download_links(novel_id, vcode="1"):
    """
    获取下载链接
    根据网站 JS，首次请求 vcode 默认为 '1'
    """
    url = f"{BASE_URL}/api.php"
    
    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "*/*",
        "X-Requested-With": "XMLHttpRequest",
        "Referer": f"{BASE_URL}/id/{novel_id}",
        "Content-Type": "application/x-www-form-urlencoded"
    })
    
    # 先访问网页获取 Cookie
    print(f"访问小说页面获取 Cookie...")
    novel_url = f"{BASE_URL}/id/{novel_id}"
    try:
        session.get(novel_url)
        print(f"获取到 Cookie: {session.cookies.get_dict()}")
    except Exception as e:
        print(f"访问页面失败：{e}")
    
    data = {
        "id": novel_id,
        "issear": "0",
        "vcode": vcode,
        "fun": "get_pan"
    }
    
    print(f"\n调用 API 获取资源...")
    print(f"请求参数：{data}")
    
    response = session.post(url, data=data)
    print(f"API 响应状态码：{response.status_code}")
    
    try:
        result = response.json()
        print(f"JSON 响应：{json.dumps(result, indent=2, ensure_ascii=False)}")
        
        # 检查是否需要验证码
        if response.status_code == 401 and "vcode" in result:
            vcode_url = result["vcode"]
            print(f"\n⚠️ 需要验证码！")
            print(f"验证码地址：{vcode_url}")
            
            # 下载验证码图片
            if not vcode_url.startswith("http"):
                vcode_url = urljoin(BASE_URL, vcode_url)
            
            img_response = session.get(vcode_url)
            if img_response.status_code == 200:
                img_path = "verify_code.jpg"
                with open(img_path, "wb") as f:
                    f.write(img_response.content)
                print(f"✓ 验证码图片已保存到：{img_path}")
                
                user_vcode = None
                
                # 尝试 OCR 自动识别
                if USE_OCR:
                    print("\n正在使用 OCR 自动识别验证码...")
                    user_vcode = recognize_vcode_with_ocr(img_path)
                    
                    if user_vcode:
                        print(f"\nOCR 识别成功！验证码：{user_vcode}")
                        confirm = input("是否使用此验证码？(y/n，默认 y): ").strip().lower()
                        if confirm == 'n':
                            user_vcode = None
                
                # OCR 失败或用户选择手动输入
                if not user_vcode:
                    print("\n" + "="*60)
                    print("请手动输入验证码（查看 verify_code.jpg）")
                    print("="*60)
                    user_vcode = input("验证码：").strip()
                
                if not user_vcode:
                    print("未输入验证码，退出")
                    return None, session
                
                # 使用正确的验证码再次请求
                print(f"\n使用验证码 {user_vcode} 重新请求...")
                data["vcode"] = user_vcode
                response2 = session.post(url, data=data)
                print(f"第二次请求状态码：{response2.status_code}")
                
                try:
                    result2 = response2.json()
                    print(f"响应结果：{json.dumps(result2, indent=2, ensure_ascii=False)}")
                    
                    if "pan" in result2:
                        print("\n✓ 验证成功！获取到下载链接")
                        return result2["pan"], session
                    else:
                        print(f"\n验证失败：{result2.get('msg', '未知错误')}")
                        
                        # 询问是否重试
                        retry = input("是否重新输入验证码？(y/n): ").strip().lower()
                        if retry == 'y':
                            return get_download_links_retry(novel_id, session)
                        return None, session
                        
                except Exception as e:
                    print(f"解析失败：{e}")
                    return None, session
        
        elif "pan" in result:
            print("\n✓ 成功获取下载链接！")
            return result["pan"], session
        else:
            print(f"\n获取失败：{result}")
            return None, session
            
    except Exception as e:
        print(f"解析错误：{e}")
        print(f"响应文本：{response.text[:500]}")
        return None, session


def get_download_links_retry(novel_id, session):
    """重试模式：手动输入验证码"""
    url = f"{BASE_URL}/api.php"
    
    user_vcode = input("请输入验证码：").strip()
    if not user_vcode:
        return None, session
    
    data = {
        "id": novel_id,
        "issear": "0",
        "vcode": user_vcode,
        "fun": "get_pan"
    }
    
    print(f"\n使用验证码 {user_vcode} 请求...")
    response = session.post(url, data=data)
    print(f"请求状态码：{response.status_code}")
    
    try:
        result = response.json()
        print(f"响应：{json.dumps(result, indent=2, ensure_ascii=False)}")
        
        if "pan" in result:
            return result["pan"], session
        else:
            print(f"失败：{result.get('msg', '未知错误')}")
            return None, session
    except Exception as e:
        print(f"解析失败：{e}")
        return None, session


def download_file(url, filename, session):
    """下载文件"""
    print(f"\n开始下载：{filename}")
    print(f"下载地址：{url}")
    
    try:
        response = session.get(url, stream=True, timeout=30)
        if response.status_code == 200:
            safe_filename = re.sub(r'[^\w\u4e00-\u9fa5\.]', '_', filename)
            
            total_size = int(response.headers.get('content-length', 0))
            downloaded = 0
            
            with open(safe_filename, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
                        downloaded += len(chunk)
                        if total_size > 0:
                            percent = (downloaded / total_size) * 100
                            print(f"\r下载进度：{percent:.1f}%", end='')
            
            print(f"\n✓ 下载完成：{safe_filename}")
            return True
        else:
            print(f"下载失败，状态码：{response.status_code}")
            return False
    except Exception as e:
        print(f"下载出错：{e}")
        return False


def main():
    print("="*60)
    print("怀旧书库小说下载工具 - Requests 版")
    print("="*60)
    print(f"小说 ID: {NOVEL_ID}")
    print(f"网站：{BASE_URL}")
    print("="*60)
    
    # 获取下载链接
    pans, session = get_download_links(NOVEL_ID)
    
    if not pans:
        print("\n未获取到下载链接")
        return
    
    # 显示所有资源
    print("\n" + "="*60)
    print("找到的资源:")
    print("="*60)
    
    all_links = []
    for source, items in pans.items():
        print(f"\n来源：{source}")
        for item in items:
            name = item.get('name', '未知')
            url = item.get('url', '')
            print(f"  - {name}: {url}")
            if url:
                all_links.append({"name": name, "url": url})
    
    print(f"\n共找到 {len(all_links)} 个下载链接")
    
    # 询问是否下载
    print("\n是否开始下载？(y/n): ", end='')
    choice = input().strip().lower()
    if choice != 'y':
        print("已取消下载")
        return
    
    # 下载所有文件
    download_count = 0
    for item in all_links:
        name = item["name"]
        url = item["url"]
        
        # 生成文件名
        parsed_url = urlparse(url)
        filename = os.path.basename(parsed_url.path)
        if not filename or filename == "index.php":
            filename = f"小说_{NOVEL_ID}_{name.replace('/', '_')}"
        
        if download_file(url, filename, session):
            download_count += 1
        
        time.sleep(1)
    
    print("\n" + "="*60)
    print(f"下载完成！成功下载 {download_count}/{len(all_links)} 个文件")
    print("="*60)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n用户中断下载")
    except Exception as e:
        print(f"\n发生错误：{e}")
        import traceback
        traceback.print_exc()