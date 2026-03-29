# LennyRPG 题目批量生成程序

## 功能说明

基于 Python 的题目批量生成程序，调用 Moonshot AI (kimi-k2.5) 大模型 API 为 Lenny's Newsletter 文章和播客内容生成选择题。

## 文件结构

```
src/
├── generate_questions.py  # 主程序
└── requirements.txt       # 依赖文件
```

## 安装依赖

```bash
cd src
pip install -r requirements.txt
```

## 配置 API Key

设置 Moonshot API Key 环境变量：

```bash
export MOONSHOT_API_KEY='your-moonshot-api-key'
```

或者直接在代码中传入（不推荐用于生产环境）：

```python
generator = QuestionGenerator(api_key='your-api-key')
```

## 使用方法

### 1. 生成全部题目

```bash
cd /Users/kenshin/Projects/lennyrpg
python src/generate_questions.py
```

程序会：
1. 扫描 `articles/02-newsletters/` 和 `articles/03-podcasts/` 目录
2. 为每篇有嘉宾信息的文章/播客生成 5 道选择题
3. 将结果写入 `public/assets/questions.json`

### 2. 仅测试前 N 篇文章

修改 `main()` 函数中的 `max_articles` 参数：

```python
generator.process_articles(
    articles_dir=ARTICLES_DIR,
    output_path=OUTPUT_PATH,
    max_articles=5,  # 只处理前 5 篇
    delay=1.0
)
```

### 3. 作为模块使用

```python
from src.generate_questions import QuestionGenerator

generator = QuestionGenerator()  # 需要设置 MOONSHOT_API_KEY 环境变量

# 处理单篇文章
article_data = generator.parse_markdown_file('path/to/article.md')
episode = generator.generate_questions(article_data, num_questions=5)

# 批量处理
generator.process_articles(
    articles_dir='./articles',
    output_path='./public/assets/questions.json'
)
```

## 输出格式

生成的 `questions.json` 格式如下：

```json
{
  "episodes": [
    {
      "title": "嘉宾名",
      "guest": "嘉宾名",
      "category": "分类",
      "questions": [
        {
          "question": "问题文本",
          "choices": ["选项A", "选项B", "选项C", "选项D"],
          "answer": "正确选项",
          "explanation": "解释",
          "difficulty": "Easy/Medium/Hard"
        }
      ],
      "url": "播客/文章链接"
    }
  ]
}
```

## 注意事项

1. **API 调用频率**: 程序默认每次调用间隔 1 秒，避免请求过快
2. **Token 限制**: 文章内容过长时会自动截断到 15000 字符
3. **错误处理**: 单篇文章生成失败不会影响整体流程
4. **URL 填充**: 生成的 JSON 中的 `url` 字段来自文章 frontmatter，后续可运行 `scripts/add-episode-urls.js` 从 RSS feed 抓取 episode 链接进行补全

## 获取 Moonshot API Key

1. 访问 [Moonshot AI 开放平台](https://platform.moonshot.cn/)
2. 注册账号并创建 API Key
3. 确保账户有足够的余额（新用户有免费额度）
