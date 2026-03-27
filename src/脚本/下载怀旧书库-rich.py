# -*- coding: utf-8 -*-
"""
怀旧书库小说下载脚本 - Rich 美化版
自动识别验证码并下载，无需手动确认
"""

import requests
from urllib.parse import urlparse, urljoin
import re
import os
import time
import json
import zipfile
import shutil
from rich.console import Console
from rich.table import Table
from rich.progress import Progress, SpinnerColumn, BarColumn, TextColumn, TimeRemainingColumn
from rich.panel import Panel
from rich import box

# 初始化 Rich Console
console = Console()

# 多个 User-Agent 用于随机切换
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
]

import random

def get_random_ua():
    """获取随机 User-Agent"""
    return random.choice(USER_AGENTS)

# 配置区域
NOVEL_ID = "73814"  # 小说 ID
BASE_URL = "https://www.huaijiushuku.com"
AUTO_DOWNLOAD = True  # 是否自动下载，不询问
SAVE_DIR = "怀旧书库"  # 保存目录
USE_PROXY = False  # 是否使用代理（需要自己配置）
RANDOM_UA = True  # 是否随机 User-Agent
DELAY_REQUEST = True  # 是否延迟请求（避免频率限制）

def recognize_vcode_with_ocr(image_path):
    """使用 OCR 识别验证码图片"""
    console.print(f"\n[cyan]尝试识别验证码：{image_path}[/cyan]")
    
    # ========== 方法 1: 优先尝试 ddddocr ==========
    try:
        import numpy as np
        import ddddocr
        
        ocr = ddddocr.DdddOcr(show_ad=False)
        with open(image_path, 'rb') as f:
            image_bytes = f.read()
        
        vcode = ocr.classification(image_bytes)
        vcode = re.sub(r'[^0-9]', '', vcode)
        
        if vcode:
            console.print(f"[green]✓ ddddocr 识别成功：{vcode}[/green]")
            return vcode
    except Exception as e:
        console.print(f"[yellow]ddddocr 失败：{e}[/yellow]")
    
    # ========== 方法 2: 尝试 keras-ocr ==========
    try:
        import keras_ocr
        from PIL import Image
        import numpy as np
        
        console.print("[cyan]正在加载 keras-ocr 模型...[/cyan]")
        pipeline = keras_ocr.pipeline.Pipeline()
        
        img = Image.open(image_path)
        img_array = np.array(img)
        
        if len(img_array.shape) == 2:
            img_array = np.stack([img_array]*3, axis=-1)
        
        console.print("[cyan]正在识别验证码...[/cyan]")
        prediction_groups = pipeline.recognize([img_array])
        
        all_text = ""
        for prediction_group in prediction_groups:
            for box, text in prediction_group:
                all_text += text
        
        vcode = re.sub(r'[^0-9]', '', all_text)
        
        if vcode:
            console.print(f"[green]✓ keras-ocr 识别成功：{vcode}[/green]")
            return vcode
        else:
            console.print(f"[yellow]keras-ocr 未能识别出数字[/yellow]")
            
    except ImportError:
        console.print("[yellow]未安装 keras-ocr，跳过...[/yellow]")
    except Exception as e:
        console.print(f"[yellow]keras-ocr 失败：{e}[/yellow]")
    
    # ========== 方法 3: OCR.Space 在线 API ==========
    try:
        import requests as req
        
        console.print("[cyan]正在调用 OCR.Space 在线识别服务...[/cyan]")
        with open(image_path, 'rb') as f:
            files = {'file': f}
            data = {
                'apikey': 'helloworld',
                'language': 'eng',
                'isOverlayEnabled': 'false'
            }
            
            response = req.post('https://api.ocr.space/parse/image', 
                              files=files, data=data, timeout=10)
            result = response.json()
            
            if 'ParsedResults' in result:
                text = result['ParsedResults'][0]['ParsedText']
                vcode = re.sub(r'[^0-9]', '', text)
                
                if vcode:
                    console.print(f"[green]✓ OCR.Space API 识别成功：{vcode}[/green]")
                    return vcode
    except Exception as e:
        console.print(f"[yellow]在线 OCR API 失败：{e}[/yellow]")
    
    return None


def get_download_links(novel_id):
    """获取下载链接"""
    url = f"{BASE_URL}/api.php"
    
    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "*/*",
        "X-Requested-With": "XMLHttpRequest",
        "Referer": f"{BASE_URL}/id/{novel_id}",
        "Content-Type": "application/x-www-form-urlencoded"
    })
    
    # 访问网页获取 Cookie
    with console.status("[bold green]访问小说页面获取 Cookie...", spinner="dots"):
        novel_url = f"{BASE_URL}/id/{novel_id}"
        try:
            session.get(novel_url)
        except Exception as e:
            console.print(f"[red]访问页面失败：{e}[/red]")
    
    # 首次请求（使用默认 vcode='1'）
    data = {
        "id": novel_id,
        "issear": "0",
        "vcode": "1",
        "fun": "get_pan"
    }
    
    with console.status("[bold green]调用 API 获取资源...", spinner="dots"):
        response = session.post(url, data=data)
    
    try:
        result = response.json()
        
        # 需要验证码
        if response.status_code == 401 and "vcode" in result:
            vcode_url = result["vcode"]
            console.print(Panel(f"[yellow]⚠️ 需要验证码！[/yellow]\n验证码地址：{vcode_url}", 
                              title="验证码提示", border_style="yellow"))
            
            # 下载验证码图片
            if not vcode_url.startswith("http"):
                vcode_url = urljoin(BASE_URL, vcode_url)
            
            with console.status("[bold green]下载验证码图片...", spinner="dots"):
                img_response = session.get(vcode_url)
                if img_response.status_code == 200:
                    img_path = "verify_code.jpg"
                    with open(img_path, "wb") as f:
                        f.write(img_response.content)
            
            console.print(f"[green]✓ 验证码图片已保存到：{img_path}[/green]")
            
            # OCR 自动识别
            user_vcode = None
            console.print("\n[bold cyan]正在使用 OCR 自动识别验证码...[/bold cyan]")
            user_vcode = recognize_vcode_with_ocr(img_path)
            
            if not user_vcode:
                # 回退到手动输入
                console.print(Panel(
                    "[yellow]OCR 识别失败，请手动输入验证码[/yellow]\n"
                    f"请查看 [bold]{img_path}[/bold] 文件",
                    title="手动输入", border_style="yellow"
                ))
                user_vcode = input("请输入验证码：").strip()
            
            if not user_vcode:
                console.print("[red]未输入验证码，退出[/red]")
                return None, session
            
            # 使用验证码重新请求
            console.print(f"\n[bold green]使用验证码 {user_vcode} 重新请求...[/bold green]")
            data["vcode"] = user_vcode
            response2 = session.post(url, data=data)
            result2 = response2.json()
            
            if "pan" in result2:
                console.print("[green]✓ 验证成功！获取到下载链接[/green]")
                return result2["pan"], session
            else:
                console.print(f"[red]验证失败：{result2.get('msg', '未知错误')}[/red]")
                return None, session
        
        elif "pan" in result:
            console.print("[green]✓ 成功获取下载链接（无需验证码）[/green]")
            return result["pan"], session
        else:
            console.print(f"[red]获取失败：{result}[/red]")
            return None, session
            
    except Exception as e:
        console.print(f"[red]解析错误：{e}[/red]")
        return None, session


def download_file(url, filename, session):
    """下载文件"""
    console.print(f"\n[bold blue]开始下载：{filename}[/bold blue]")
    console.print(f"[dim]下载地址：{url}[/dim]")
    
    try:
        response = session.get(url, stream=True, timeout=30)
        if response.status_code == 200:
            # 确保保存目录存在
            if not os.path.exists(SAVE_DIR):
                os.makedirs(SAVE_DIR)
                console.print(f"[green]✓ 创建保存目录：{SAVE_DIR}[/green]")
            
            safe_filename = re.sub(r'[^\w\u4e00-\u9fa5\.]', '_', filename)
            save_path = os.path.join(SAVE_DIR, safe_filename)
            
            total_size = int(response.headers.get('content-length', 0))
            
            with Progress(
                SpinnerColumn(),
                TextColumn("[progress.description]{task.description}"),
                BarColumn(),
                TextColumn("[progress.percentage]{task.percentage:>3.1f}%"),
                console=console,
            ) as progress:
                
                download_task = progress.add_task(
                    f"[cyan]下载 {safe_filename}...",
                    total=total_size if total_size > 0 else 100
                )
                
                downloaded = 0
                with open(save_path, "wb") as f:
                    for chunk in response.iter_content(chunk_size=8192):
                        if chunk:
                            f.write(chunk)
                            downloaded += len(chunk)
                            progress.update(download_task, completed=downloaded)
            
            console.print(f"[green]✓ 下载完成：{save_path}[/green]")
            console.print(f"[dim]保存位置：{os.path.abspath(save_path)}[/dim]")
            
            # 如果是 ZIP 文件，自动解压
            if save_path.lower().endswith('.zip'):
                console.print(f"\n[cyan]正在解压 ZIP 文件...[/cyan]")
                extract_dir = os.path.join(SAVE_DIR, os.path.splitext(os.path.basename(safe_filename))[0])
                
                try:
                    with zipfile.ZipFile(save_path, 'r') as zip_ref:
                        # 获取压缩包内的文件列表
                        file_list = zip_ref.namelist()
                        console.print(f"[dim]包含 {len(file_list)} 个文件[/dim]")
                        
                        # 解压到指定目录
                        zip_ref.extractall(extract_dir)
                    
                    console.print(f"[green]✓ 解压完成：{extract_dir}[/green]")
                    
                    # 删除原始 ZIP 文件
                    os.remove(save_path)
                    console.print(f"[yellow]✓ 已删除原始 ZIP 文件[/yellow]")
                    
                except zipfile.BadZipFile:
                    console.print(f"[yellow]⚠️ 不是有效的 ZIP 文件，保留原文件[/yellow]")
                except Exception as e:
                    console.print(f"[yellow]解压失败：{e}[/yellow]")
            
            return True
        else:
            console.print(f"[red]下载失败，状态码：{response.status_code}[/red]")
            return False
    except Exception as e:
        console.print(f"[red]下载出错：{e}[/red]")
        return False


def main():
    """主函数"""
    console.print(Panel.fit(
        "[bold magenta]怀旧书库小说下载工具 - Rich 美化版[/bold magenta]\n\n"
        f"小说 ID: [yellow]{NOVEL_ID}[/yellow]\n"
        f"网站：[cyan]{BASE_URL}[/cyan]",
        title="📚 下载工具",
        border_style="magenta",
        box=box.DOUBLE
    ))
    
    # 获取下载链接
    pans, session = get_download_links(NOVEL_ID)
    
    if not pans:
        console.print("[red]未获取到下载链接[/red]")
        return
    
    # 显示所有资源
    console.print("\n[bold]找到的资源:[/bold]")
    table = Table(show_header=True, header_style="bold magenta", box=box.ROUNDED)
    table.add_column("来源", style="cyan")
    table.add_column("文件名", style="green")
    table.add_column("链接", style="dim")
    
    all_links = []
    for source, items in pans.items():
        for item in items:
            name = item.get('name', '未知')
            url = item.get('url', '')
            table.add_row(source, name, url[:50] + "..." if len(url) > 50 else url)
            if url:
                all_links.append({"name": name, "url": url})
    
    console.print(table)
    console.print(f"\n[bold]共找到 {len(all_links)} 个下载链接[/bold]")
    
    # 自动下载
    if AUTO_DOWNLOAD:
        console.print("\n[bold green]开始自动下载...[/bold green]")
    else:
        choice = console.input("\n[bold yellow]是否开始下载？(y/n): [/bold yellow]").strip().lower()
        if choice != 'y':
            console.print("[blue]已取消下载[/blue]")
            return
    
    # 下载所有文件
    download_count = 0
    for item in all_links:
        name = item["name"]
        url = item["url"]
        
        parsed_url = urlparse(url)
        filename = os.path.basename(parsed_url.path)
        if not filename or filename == "index.php":
            filename = f"小说_{NOVEL_ID}_{name.replace('/', '_')}"
        
        if download_file(url, filename, session):
            download_count += 1
        
        time.sleep(1)
    
    # 最终总结
    console.print(Panel.fit(
        f"[bold green]下载完成！[/bold green]\n\n"
        f"成功下载：[green]{download_count}/{len(all_links)}[/green] 个文件",
        title="🎉 完成",
        border_style="green"
    ))


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        console.print("\n[red]用户中断下载[/red]")
    except Exception as e:
        console.print(f"[red]发生错误：{e}[/red]")
