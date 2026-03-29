#!/usr/bin/env python3
"""
LennyRPG 题目批量生成程序
调用 Moonshot AI (kimi-k2.5) API 为文章和播客内容生成选择题
"""

import os
import json
import glob
import re
import time
from pathlib import Path
from dataclasses import dataclass, asdict
from typing import List, Optional
from openai import OpenAI
from dotenv import load_dotenv

# 加载 .env 文件中的环境变量
load_dotenv()


@dataclass
class Question:
    """单个题目数据结构"""
    question: str
    choices: List[str]
    answer: str
    explanation: str
    difficulty: str


@dataclass
class Episode:
    """单集/文章数据结构"""
    title: str
    guest: str
    category: str
    questions: List[Question]
    url: str = ""


class QuestionGenerator:
    """题目生成器"""

    def __init__(self, api_key: Optional[str] = None):
        """
        初始化生成器

        Args:
            api_key: Moonshot API Key, 默认从环境变量 MOONSHOT_API_KEY 读取
        """
        self.api_key = api_key or os.environ.get("MOONSHOT_API_KEY")
        if not self.api_key:
            raise ValueError("请设置 MOONSHOT_API_KEY 环境变量或直接传入 api_key")

        self.client = OpenAI(
            api_key=self.api_key,
            base_url="https://api.moonshot.cn/v1"
        )

    def parse_markdown_file(self, filepath: str) -> dict:
        """
        解析 Markdown 文件，提取 frontmatter 和正文内容

        Args:
            filepath: Markdown 文件路径

        Returns:
            包含 frontmatter 和 content 的字典
        """
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()

        # 解析 frontmatter
        frontmatter = {}
        content_text = content

        if content.startswith('---'):
            parts = content.split('---', 2)
            if len(parts) >= 3:
                frontmatter_text = parts[1].strip()
                content_text = parts[2].strip()

                # 解析 YAML 格式的 frontmatter
                for line in frontmatter_text.split('\n'):
                    if ':' in line and not line.startswith('#'):
                        key, value = line.split(':', 1)
                        key = key.strip()
                        value = value.strip().strip('"').strip("'")
                        frontmatter[key] = value

        return {
            'frontmatter': frontmatter,
            'content': content_text,
            'filepath': filepath
        }

    def get_category_from_tags(self, tags: str) -> str:
        """
        从标签中推断分类

        Args:
            tags: 标签字符串

        Returns:
            分类名称
        """
        if not tags:
            return "General"

        tags_lower = tags.lower()

        category_map = {
            'growth': 'Growth',
            'design': 'Design',
            'product': 'Product',
            'leadership': 'Leadership',
            'career': 'Career',
            'strategy': 'Strategy',
            'marketing': 'Marketing',
            'ai': 'AI',
            'startups': 'Startups'
        }

        for key, value in category_map.items():
            if key in tags_lower:
                return value

        return "General"

    def generate_questions(self, article_data: dict, num_questions: int = 5) -> Episode:
        """
        调用 Moonshot AI API 为单篇文章生成题目

        Args:
            article_data: 解析后的文章数据
            num_questions: 每篇文章生成的题目数量

        Returns:
            Episode 对象
        """
        frontmatter = article_data['frontmatter']
        content = article_data['content']

        # 获取文章信息
        title = frontmatter.get('title', 'Unknown')
        guest = frontmatter.get('guest', frontmatter.get('author', 'Unknown'))
        tags = frontmatter.get('tags', '')
        category = self.get_category_from_tags(tags)

        # 限制内容长度（避免超出 token 限制）
        max_content_length = 15000
        if len(content) > max_content_length:
            content = content[:max_content_length] + "..."

        # 构建 prompt
        prompt = f"""请基于以下内容为 "{guest}" 生成 {num_questions} 道选择题。

内容类型: {frontmatter.get('type', 'article')}
标题: {title}
描述: {frontmatter.get('description', '')}

内容正文:
{content}

请严格按照以下 JSON 格式返回题目（不要包含 markdown 代码块标记）:

{{
  "questions": [
    {{
      "question": "问题文本",
      "choices": ["选项A", "选项B", "选项C", "选项D"],
      "answer": "正确选项的文本",
      "explanation": "解释为什么这个答案是正确的",
      "difficulty": "Easy/Medium/Hard"
    }}
  ]
}}

要求:
1. 每道题目必须有 4 个选项 (A, B, C, D)
2. 答案必须是选项中的某一个的完整文本
3. 难度分布: 2道 Easy, 2道 Medium, 1道 Hard
4. 问题应该涵盖内容中的关键概念、建议和观点
5. 解释应该引用内容中的具体信息
6. 只返回 JSON，不要有其他文字说明
"""

        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = self.client.chat.completions.create(
                    model="kimi-k2.5",
                    messages=[
                        {"role": "system", "content": "你是一个专业的教育内容生成助手，擅长基于文章和播客内容生成高质量的选择题。"},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=4000
                )

                # 解析响应
                response_text = response.choices[0].message.content.strip()

                # 清理可能的 markdown 代码块
                if response_text.startswith('```json'):
                    response_text = response_text[7:]
                elif response_text.startswith('```'):
                    response_text = response_text[3:]
                if response_text.endswith('```'):
                    response_text = response_text[:-3]

                response_text = response_text.strip()

                # 解析 JSON
                data = json.loads(response_text)
                questions_data = data.get('questions', [])

                # 转换为 Question 对象
                questions = []
                for q in questions_data:
                    question = Question(
                        question=q.get('question', ''),
                        choices=q.get('choices', []),
                        answer=q.get('answer', ''),
                        explanation=q.get('explanation', ''),
                        difficulty=q.get('difficulty', 'Medium')
                    )
                    questions.append(question)

                return Episode(
                    title=guest,
                    guest=guest,
                    category=category,
                    questions=questions,
                    url=frontmatter.get('youtube_url', '')
                )

            except Exception as e:
                print(f"  生成失败 (尝试 {attempt + 1}/{max_retries}): {e}")
                if attempt < max_retries - 1:
                    time.sleep(2)
                else:
                    print(f"  最终失败，为此嘉宾生成空题目")
                    return Episode(
                        title=guest,
                        guest=guest,
                        category=category,
                        questions=[],
                        url=frontmatter.get('youtube_url', '')
                    )

    def process_articles(
        self,
        articles_dir: str,
        output_path: str,
        max_articles: Optional[int] = None,
        delay: float = 1.0
    ):
        """
        批量处理文章生成题目

        Args:
            articles_dir: 文章目录路径
            output_path: 输出 JSON 文件路径
            max_articles: 最大处理文章数（用于测试）
            delay: API 调用间隔（秒）
        """
        # 收集所有 Markdown 文件
        md_files = []

        newsletters_dir = os.path.join(articles_dir, "02-newsletters")
        podcasts_dir = os.path.join(articles_dir, "03-podcasts")

        if os.path.exists(newsletters_dir):
            md_files.extend(glob.glob(os.path.join(newsletters_dir, "*.md")))

        if os.path.exists(podcasts_dir):
            md_files.extend(glob.glob(os.path.join(podcasts_dir, "*.md")))

        print(f"找到 {len(md_files)} 篇文章")

        if max_articles:
            md_files = md_files[:max_articles]
            print(f"限制处理前 {max_articles} 篇")

        # 处理每篇文章
        episodes = []

        for i, filepath in enumerate(md_files, 1):
            filename = os.path.basename(filepath)
            print(f"[{i}/{len(md_files)}] 处理: {filename}")

            try:
                # 解析文章
                article_data = self.parse_markdown_file(filepath)

                # 检查是否有 guest 信息（播客）或者是 newsletter
                frontmatter = article_data['frontmatter']
                if frontmatter.get('guest') or frontmatter.get('type') == 'podcast':
                    # 生成题目
                    episode = self.generate_questions(article_data, num_questions=5)

                    if episode.questions:
                        episodes.append(episode)
                        print(f"  ✓ 成功生成 {len(episode.questions)} 道题目")
                    else:
                        print(f"  ✗ 未能生成题目")
                else:
                    print(f"  ⊘ 跳过（无嘉宾信息）")

                # 延迟避免请求过快
                if i < len(md_files):
                    time.sleep(delay)

            except Exception as e:
                print(f"  ✗ 错误: {e}")
                continue

        # 保存结果
        output_data = {"episodes": [asdict(ep) for ep in episodes]}

        # 确保输出目录存在
        os.makedirs(os.path.dirname(output_path), exist_ok=True)

        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(output_data, f, ensure_ascii=False, indent=2)

        print(f"\n✓ 完成! 已生成 {len(episodes)} 位嘉宾的题目")
        print(f"✓ 结果已保存至: {output_path}")

        return output_data


def main():
    """主函数"""
    # 配置
    ARTICLES_DIR = "/Users/kenshin/Projects/lennyrpg/articles"
    OUTPUT_PATH = "/Users/kenshin/Projects/lennyrpg/public/assets/questions.json"

    # 获取 API Key
    api_key = os.environ.get("MOONSHOT_API_KEY") or "sk-kimi-BSibWh4zuCQyblkeg4LZhGEshO38mAH5jZKnJFkIfGhXIbpT7UD2KOZGR7f4trGG"

    if not api_key:
        print("错误: 请设置 MOONSHOT_API_KEY 环境变量")
        print("例如: export MOONSHOT_API_KEY='your-api-key'")
        return

    # 创建生成器并运行
    generator = QuestionGenerator(api_key=api_key)

    # 处理文章（可以设置 max_articles 参数来限制测试数量）
    generator.process_articles(
        articles_dir=ARTICLES_DIR,
        output_path=OUTPUT_PATH,
        max_articles=None,  # 设为数字如 5 可以只处理前5篇用于测试
        delay=1.0  # API 调用间隔（秒）
    )


if __name__ == "__main__":
    main()
