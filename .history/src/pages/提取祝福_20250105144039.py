'''
Author: xhg
Date: 2025-01-05 12:14:54
LastEditors: xhg
LastEditTime: 2025-01-05 14:40:15
'''
import requests
from bs4 import BeautifulSoup
import json

def fetch_blessings():
    # 获取网页内容
    url = 'https://www.ruiwen.com/zhufuyu/6718620.html'
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        response = requests.get(url, headers=headers)
        response.encoding = 'utf-8'  # 设置编码
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 找到指定区域
        content_box = soup.find('div', class_='excellent_articles_box')
        if not content_box:
            print("未找到内容区域")
            return
        
        # 获取所有p标签
        paragraphs = content_box.find_all('p')[3:]  # 跳过前三个标签
        
        # 提取并处理祝福语
        blessings = []
        for p in paragraphs:
            text = p.get_text().strip()
            # 去掉序号和顿号
            if text:
                text = text.split('、', 1)[-1] if '、' in text else text
                blessings.append(text)
                print(text)  # 打印提取的文本
        
        # 保存到JSON文件
        # with open('../assets/blessings.json', 'w', encoding='utf-8') as f:
        #     json.dump({'blessings': blessings}, f, ensure_ascii=False, indent=2)
            
        print(f"\n共提取了 {len(blessings)} 条祝福语")
        
    except Exception as e:
        print(f"发生错误: {e}")

if __name__ == '__main__':
    fetch_blessings()
