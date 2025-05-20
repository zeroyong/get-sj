'''
Author: xhg
Date: 2025-01-05 12:14:54
LastEditors: xhg
LastEditTime: 2025-01-05 14:52:58
'''
import requests
from bs4 import BeautifulSoup
import json

def fetch_blessings():
    url = 'https://www.ruiwen.com/zhufuyu/6718620.html'
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        response = requests.get(url, headers=headers)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 找到所有p标签
        paragraphs = soup.select('.content p')[3:]
        
        # 提取并处理祝福语
        blessings = []
        for p in paragraphs:
            text = p.get_text().strip()
            # 如果遇到"相关文章"就停止
            if "相关文章" in text:
                break
            # 去掉序号和顿号，并添加到列表
            if text:
                text = text.split('、', 1)[-1] if '、' in text else text
                blessings.append(text)
                print(text)  # 打印提取的文本
        
        # 保存到当前文件夹的blessings.json
        with open('blessings.json', 'w', encoding='utf-8') as f:
            json.dump({'blessings': blessings}, f, ensure_ascii=False, indent=2)
            
        print(f"\n共提取了 {len(blessings)} 条祝福语")
        
    except Exception as e:
        print(f"发生错误: {e}")

if __name__ == '__main__':
    fetch_blessings()
