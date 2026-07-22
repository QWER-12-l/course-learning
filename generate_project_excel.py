# -*- coding: utf-8 -*-
"""
京东养车 AI Agent 仿真实训项目 · 完整项目笔记（单Sheet版）
"""
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

wb = openpyxl.Workbook()
ws = wb.active
ws.title = '京东养车AI Agent项目笔记'

# ========== 样式 ==========
TITLE_FONT   = Font(name='微软雅黑', size=18, bold=True, color='FFFFFF')
H1_FONT      = Font(name='微软雅黑', size=14, bold=True, color='FFFFFF')
H2_FONT      = Font(name='微软雅黑', size=12, bold=True, color='1F4E79')
H3_FONT      = Font(name='微软雅黑', size=11, bold=True, color='2E75B6')
HEADER_FONT  = Font(name='微软雅黑', size=10, bold=True, color='FFFFFF')
BODY_FONT    = Font(name='微软雅黑', size=10)
BOLD_FONT    = Font(name='微软雅黑', size=10, bold=True)
SMALL_FONT   = Font(name='微软雅黑', size=9, color='666666')
LINK_FONT    = Font(name='微软雅黑', size=10, color='0563C1', underline='single')
QUOTE_FONT   = Font(name='微软雅黑', size=10, italic=True, color='1F4E79')

TITLE_FILL   = PatternFill(start_color='1A3A5C', end_color='1A3A5C', fill_type='solid')
H1_FILL      = PatternFill(start_color='1F4E79', end_color='1F4E79', fill_type='solid')
H2_FILL      = PatternFill(start_color='D6E4F0', end_color='D6E4F0', fill_type='solid')
HEADER_FILL  = PatternFill(start_color='2E75B6', end_color='2E75B6', fill_type='solid')
GRAY_FILL    = PatternFill(start_color='F5F5F5', end_color='F5F5F5', fill_type='solid')
GREEN_FILL   = PatternFill(start_color='E8F5E9', end_color='E8F5E9', fill_type='solid')
YELLOW_FILL  = PatternFill(start_color='FFF8E1', end_color='FFF8E1', fill_type='solid')
RED_FILL     = PatternFill(start_color='FFEBEE', end_color='FFEBEE', fill_type='solid')
ORANGE_FILL  = PatternFill(start_color='FFF3E0', end_color='FFF3E0', fill_type='solid')
BLUE_FILL    = PatternFill(start_color='E3F2FD', end_color='E3F2FD', fill_type='solid')

CENTER       = Alignment(horizontal='center', vertical='center', wrap_text=True)
LEFT         = Alignment(horizontal='left', vertical='center', wrap_text=True)
LEFT_TOP     = Alignment(horizontal='left', vertical='top', wrap_text=True)

BORDER = Border(
    left=Side('thin', 'D0D0D0'), right=Side('thin', 'D0D0D0'),
    top=Side('thin', 'D0D0D0'), bottom=Side('thin', 'D0D0D0'))

# 列宽 (A-E 五列布局)
col_widths = [22, 48, 48, 48, 48]
for i, w in enumerate(col_widths, 1):
    ws.column_dimensions[get_column_letter(i)].width = w

def h1(row, text):
    """大节标题"""
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=5)
    c = ws.cell(row=row, column=1, value=text)
    c.font = H1_FONT; c.fill = H1_FILL; c.alignment = LEFT
    for col in range(1, 6):
        ws.cell(row=row, column=col).fill = H1_FILL
        ws.cell(row=row, column=col).border = BORDER
    ws.row_dimensions[row].height = 32

def h2(row, text):
    """小节标题"""
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=5)
    c = ws.cell(row=row, column=1, value=text)
    c.font = H2_FONT; c.fill = H2_FILL; c.alignment = LEFT
    for col in range(1, 6):
        ws.cell(row=row, column=col).fill = H2_FILL
        ws.cell(row=row, column=col).border = BORDER
    ws.row_dimensions[row].height = 26

def table_header(row, headers, fills=None):
    """写入表头"""
    for i, h in enumerate(headers, 1):
        c = ws.cell(row=row, column=i, value=h)
        c.font = HEADER_FONT
        c.fill = fills[i-1] if fills else HEADER_FILL
        c.alignment = CENTER; c.border = BORDER

def table_row(row, data, bold_cols=None, row_fill=None):
    """写入一行数据"""
    for i, v in enumerate(data, 1):
        c = ws.cell(row=row, column=i, value=v)
        c.font = BOLD_FONT if (bold_cols and i in bold_cols) else BODY_FONT
        c.alignment = LEFT_TOP if isinstance(v, str) and len(v) > 60 else LEFT
        c.border = BORDER
        if row_fill:
            c.fill = row_fill

def kv_row(row, key, value, key_width=22):
    """键值对行"""
    ck = ws.cell(row=row, column=1, value=key)
    ck.font = BOLD_FONT; ck.alignment = CENTER; ck.border = BORDER; ck.fill = GRAY_FILL
    ws.merge_cells(start_row=row, start_column=2, end_row=row, end_column=5)
    cv = ws.cell(row=row, column=2, value=value)
    cv.font = BODY_FONT; cv.alignment = LEFT; cv.border = BORDER
    for col in range(2, 6):
        ws.cell(row=row, column=col).border = BORDER

def sep(row, height=8):
    """空行分隔"""
    ws.row_dimensions[row].height = height

r = 1  # 当前行号

# ================================================================
# 封面标题
# ================================================================
ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
c = ws.cell(row=r, column=1, value='京东养车 AI Agent 仿真实训项目 · 完整笔记')
c.font = TITLE_FONT; c.fill = TITLE_FILL; c.alignment = CENTER
for col in range(1, 6):
    ws.cell(row=r, column=col).fill = TITLE_FILL; ws.cell(row=r, column=col).border = BORDER
ws.row_dimensions[r].height = 45
r += 1

ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
c = ws.cell(row=r, column=1, value='听风老师 AI Agent 实训课程（86期）| 三大章节迭代 | 六大方法论 | 从纯前端联动到数据库驱动')
c.font = Font(name='微软雅黑', size=11, color='B0C4DE'); c.fill = TITLE_FILL; c.alignment = CENTER
for col in range(1, 6):
    ws.cell(row=r, column=col).fill = TITLE_FILL
ws.row_dimensions[r].height = 25
r += 2

# ================================================================
# 一、项目概况
# ================================================================
h1(r, '一、项目概况')
r += 1

overview = [
    ('项目名称', '京东养车 AI Agent 仿真实训项目'),
    ('项目定位', '系统整理 AI Agent 核心概念与实操方法论，通过「概念理解 → 动手实践 → 总结复盘」循环，从零掌握 AI Agent 使用技巧'),
    ('课程来源', '听风老师 AI Agent 实训课程（86期），共4节课（原定3节 + 额外补1节）'),
    ('实践项目', '京东养车 1:1 还原 —— C端用户端 + 运营端CMS + Node.js服务端 + JSON数据库'),
    ('技术栈 Ch1', '纯前端：HTML + CSS + 原生 JavaScript，IIFE封装 + localStorage持久化 + 事件总线。零框架、零构建工具、零第三方依赖'),
    ('技术栈 Ch3', 'Node.js 服务端（http模块）+ REST API（17个端点）+ JSON文件数据库 + 原生前端（2个独立HTML应用）'),
    ('章节进度', '第一章「C端+运营端数据联动」✅ | 第二章「复盘提炼方法论」✅ | 第三章「数据库驱动构建」🟡 当前'),
]
for k, v in overview:
    kv_row(r, k, v)
    r += 1
sep(r, 6); r += 1

# 核心原则
h2(r, '▸ 三条核心原则（贯穿全项目）')
r += 1
principles = [
    '① 人做两件事：提需求 + 验收结果，中间全让 AI 干',
    '② AI 的本质是上下文管理，文件是管理上下文的工具',
    '③ 先跑通语义，再脚本化 —— 先让 AI 理解，再加代码固化',
]
for p in principles:
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
    c = ws.cell(row=r, column=1, value=p)
    c.font = BOLD_FONT; c.fill = YELLOW_FILL; c.alignment = LEFT; c.border = BORDER
    for col in range(1, 6):
        ws.cell(row=r, column=col).fill = YELLOW_FILL; ws.cell(row=r, column=col).border = BORDER
    r += 1
sep(r, 10); r += 1

# ================================================================
# 二、核心概念地图
# ================================================================
h1(r, '二、核心概念地图（12个概念，分三层）')
r += 1

for level, fill_color, concepts in [
    ('基础篇 — 基础设施', '2E75B6', [
        ('工作区 (Workspace)', '不要只在聊天框对话，要在文件夹里和 AI 协作', '基础设施'),
        ('CLAUDE.md', '项目的"开题报告"，告诉 AI 背景信息、文件在哪', '项目配置'),
        ('文件树', 'AI 能读到你的文件，你也能看到 AI 改了什么', '基础设施'),
    ]),
    ('进阶篇 — 工作方法', '2E75B6', [
        ('Planning with Files', '每做一个新功能，先生成计划文件，人审核通过后再执行', '工作方法'),
        ('Skill (技能)', '把重复性脑力劳动固化，一句话触发——菜谱思维', '效率工具'),
        ('Compact (压缩)', '对话太长时压缩上下文，防止 AI 变傻', '上下文管理'),
        ('Subagent (子代理)', '派独立 AI 处理子任务，不被主对话干扰', '效率工具'),
    ]),
    ('实战篇 — 核心方法论', '2E7D32', [
        ('数据库驱动构建', '从 C 端截图反推数据库表，从后往前建，保证同数据源', '构建方法'),
        ('渐进式披露', 'Skill/索引按需加载——翻菜谱不是背菜谱，炒哪道翻哪页', '上下文管理'),
        ('双向引用/索引', '元知识词条 ↔ 源文档双链，AI 快速定位所需文件', '文件工程'),
        ('Harness (驾驭)', '通过文件工程管控 AI 意图倾向，不让它按自己思路狂奔', '文件工程'),
        ('真字段 vs 假字段', '每个字段标注来源：存储值/计算值/常量，防止 AI 发明假字段', '数据模型'),
    ]),
]:
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
    ws.cell(row=r, column=1, value=level).font = Font(name='微软雅黑', size=11, bold=True, color='FFFFFF')
    level_fill = PatternFill(start_color=fill_color, end_color=fill_color, fill_type='solid')
    for col in range(1, 6):
        ws.cell(row=r, column=col).fill = level_fill
        ws.cell(row=r, column=col).border = BORDER
    r += 1
    table_header(r, ['概念', '一句话解释', '类别', '在项目中的具体体现', '关联方法论'])
    r += 1
    for name, desc, cat in concepts:
        table_row(r, [name, desc, cat, '', ''])
        ws.row_dimensions[r].height = 28
        r += 1
    sep(r, 4); r += 1

sep(r, 6); r += 1

# ================================================================
# 三、六大方法论（核心！）
# ================================================================
h1(r, '三、六大方法论详解（Chapter-2 核心产出）')
r += 1

methods = [
    ('方法论一', 'Planning with Files\n计划文件化',
     '每做一个新功能/模块，先让 AI 生成计划文件（.md），人审核通过后再执行。\n\n三大层次：宏观（章节规划）→ 中观（模块设计）→ 微观（审核表）\n\n核心价值：Plan Mode 关掉就丢了。文件化后任何模型都能接力，每步打勾进度清晰。',
     'Ch1 虽然用了 chapter-1-plan.md，但缺少中观和微观的审核机制。\n正确做法：数据库表要先出列表→人审核→通过后才真正建库。',
     '"永远不要让 AI 直接改东西——先让它说清楚打算怎么改，你审核通过再动手。"'),
    ('方法论二', '文件工程中间层\n（Harness = 驾驭）',
     '在代码之上构建 AI 可读的文档层：\n• 知识类：业务概念、系统知识、数据模型\n• 规则类：全局规范、设计规范、开发规范\n\nHarness = 缰绳——通过文件管控 AI 意图倾向，不让它按自己思路狂奔。',
     'data-model.md 是事后补的——代码先写完，后发现需要中间层才补。\n正确顺序：文档先行 → AI 严格照文档写代码 → 不可能出现假字段。',
     '"AI 读30行字段表就能理解全局，不用读600行JS——这就是中间层的价值。"'),
    ('方法论三', '数据库驱动构建\n（从后往前建）',
     '六步正确流程：\n① C端截图 → ② 反推数据库表列表 → ③ 人审字段（砍掉无关字段）→ ④ ER图理清关系 → ⑤ 服务端+API → ⑥ 运营端 → ⑦ C端\n\n关键：从后往前建，保证同数据源。运营端和C端通过同一套API访问同一个数据库。',
     'Ch1 整个项目没有数据库——数据存 localStorage，两端共享 JS 对象。\n这只是"共享了一个前端变量"，不是真正的系统。',
     '"从C端截图反推数据库表，从后往前建——100%保证同数据源，AI不可能造出假联动。"'),
    ('方法论四', '渐进式披露\n（Progressive Disclosure）',
     '确保 AI 只在需要时加载需要的信息。六种体现：\n① agents.md 只写索引不写全文（30行 vs 1000行）\n② 计划文件一段一段处理\n③ 双向引用按需跳转\n④ Skill 按任务类型加载对应规则\n⑤ ER图只查当前涉及的表\n⑥ Compact 主动压缩上下文',
     'Ch1 的 CLAUDE.md 缺少"任务类型→对应文件"路由表。\nAI 要理解数据关系得读完 696 行 jddata.js。',
     '"翻菜谱不是背菜谱——AI按需加载，炒哪道菜翻哪页，上下文不浪费。"'),
    ('方法论五', '真字段 vs 假字段\n（数据模型约束）',
     '每个字段必须标注来源五分类：\n🔵 用户填写 | 🟢 系统读取（只读）| 🟡 系统计算 | 🔴 状态机驱动 | ⚪ 系统生成\n\nAI 知道"距离是计算字段"就不会把它做成可填文本框。\n价格唯一来源于服务表，不允许在订单里手填。',
     'Ch1 的状态机约束写在代码里（ALLOWED_TRANSITIONS），换AI模型不知道。\n修复：data-model.md 补上字段来源分类表+防造假约束5条。',
     '"定义每个字段的来源——存储/计算/常量——AI就不会发明假字段来"看起来联动"。"'),
    ('方法论六', 'Skill 管理与创建\n（菜谱思维）',
     'Skill = 菜谱（告诉步骤），脚本 = 量勺（精确到克秒）。\n\n四个认识：\n① 全局 vs 项目分开（全局不宜多，>10个AI会选错）\n② 起始0个，缺什么补什么\n③ 创建四步法：跑通语义→确认正确→写成Skill→加脚本\n④ Skill = 渐进式披露的载体（按任务加载规则）',
     'Ch1 只有一个 Skill（sort-lecture-notes），且跟代码无关。\nCh3 补建了 knowledge-extractor Skill。',
     '"跟 DRY 原则一模一样——Don\'t Repeat Yourself。重复性脑力劳动就固化下来。"'),
]

headers_m = ['编号', '方法论', '核心内容', 'Ch1反面教训', '面试金句 / 核心认知']
table_header(r, headers_m)
r += 1
for i, (num, name, content, lesson, quote) in enumerate(methods):
    table_row(r, [num, name, content, lesson, quote])
    ws.row_dimensions[r].height = 145
    ws.cell(row=r, column=1).alignment = CENTER
    ws.cell(row=r, column=2).font = BOLD_FONT
    # 交替背景
    if i % 2 == 0:
        for col in range(1, 6):
            ws.cell(row=r, column=col).fill = GRAY_FILL
    r += 1

# 方法论关系链
sep(r, 4); r += 1
ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
c = ws.cell(row=r, column=1, value='方法论关系链：Planning with Files（一切起点）→ 文件工程中间层 + 数据库驱动构建 + 渐进式披露 → 真字段约束 → Skill 菜谱思维')
c.font = Font(name='微软雅黑', size=10, bold=True, color='C04000'); c.fill = ORANGE_FILL; c.alignment = CENTER
for col in range(1, 6):
    ws.cell(row=r, column=col).fill = ORANGE_FILL; ws.cell(row=r, column=col).border = BORDER
r += 1
sep(r, 10); r += 1

# ================================================================
# 四、项目文件结构
# ================================================================
h1(r, '四、完整项目文件结构（40+文件，按层次组织）')
r += 1

files_data = [
    ('【配置层 — 项目入口】', [
        ('CLAUDE.md', '项目"开题报告"——简介、概念地图、文件结构、维护规则', 'Ch1'),
        ('agents.md', 'AI 开题报告——项目目标、全局规范、文件夹索引、任务→文件路由', 'Ch3'),
        ('chapter-1-plan.md', '第一章提纲：C端+运营端数据联动，架构图+6个任务+验收标准', 'Ch1'),
        ('chapter-2-plan.md', '第二章提纲：复盘项目→提炼五大方法论→面试话术', 'Ch2'),
        ('chapter-3-plan.md', '第三章提纲：九步实施流程+实战记录+6个错误复盘', 'Ch3'),
    ]),
    ('【Ch1 源码层 — 纯前端版】', [
        ('index.html', '主入口——三栏Grid布局（左侧导航220px+中间1fr+右侧AI聊天340px）', 'Ch1'),
        ('css/style.css', '全局样式约500行——三栏布局、服务卡片、订单看板、AI聊天气泡', 'Ch1'),
        ('js/jddata.js (696行)', 'IIFE数据层——localStorage+事件总线(on/off/emit)+订单状态机+深浅拷贝', 'Ch1'),
        ('js/app.js (1468行)', '应用层——6个视图渲染器+AI聊天引擎(关键词匹配)+事件委托处理', 'Ch1'),
    ]),
    ('【中间层 — AI可读文档】', [
        ('docs/data-model.md', '数据字典——4张表字段定义+状态机流转规则+字段来源五分类+防造假约束', 'Ch1'),
        ('docs/architecture.md', '架构约定——C端/运营端职责边界+数据流向+事件约定+AI理解流程', 'Ch1'),
        ('docs/retrospective.md', 'Ch1复盘报告——五大方法论逐条对照+架构缺陷诊断（时序问题）+面试话术', 'Ch2'),
        ('src/ARCHITECTURE.md', 'Ch3架构说明——如何证明三方联动而非强制协作', 'Ch3'),
    ]),
    ('【Ch3 源码层 — 数据库驱动版】', [
        ('src/server/server.js (514行)', 'Node.js服务端——JSON文件数据库+REST API路由(17端点)+状态机+距离计算', 'Ch3'),
        ('src/server/database.json', 'JSON数据库——5张表(stores/services/coupons/orders/reviews)含种子数据', 'Ch3'),
        ('src/frontend/api.js', 'API层——纯fetch封装，统一base URL，不碰localStorage，唯一数据通道', 'Ch3'),
        ('src/frontend/admin/index.html', '运营端CMS——三个Tab(服务管理+优惠券管理+订单四列看板)', 'Ch3'),
        ('src/frontend/customer/index.html', 'C端6页面——首页/服务列表/门店详情/预约下单/我的订单/功能描述面板', 'Ch3'),
    ]),
    ('【知识层 — 业务+系统】', [
        ('business-knowledge/ (5文件)', '业务概念：门店/服务/订单/优惠券/车型——每个含定义+属性+示例', 'Ch3'),
        ('business-knowledge/glossary/ (5文件)', '元知识词条：状态机/核销/价格/上架/评分——含[[双链]]指向源文档', 'Ch3'),
        ('system-knowledge/database/ (3文件)', '数据库表列表+字段审核表(砍7字段)+ER图(Mermaid)', 'Ch3'),
    ]),
    ('【规则层 — 约束AI行为】', [
        ('rules/全局规范.md', '4条铁律：不mock数据/接口断开暴露错误/数据只能来自数据库/运营端走接口', 'Ch3'),
        ('rules/设计规范.md', 'C端专业简洁/运营端实用优先/品牌色字体统一', 'Ch3'),
        ('rules/coding-standards.md', 'API响应统一格式{success,data}/命名规范(蛇形命名)/接口约定', 'Ch3'),
    ]),
    ('【笔记层 — 课堂+复盘】', [
        ('lecture-notes/ (7篇笔记)', '工作区→Agent技巧→行业面试→比喻速查→会话附录→文件工程→数据库构建', '全章'),
        ('复盘/ (3文件)', '实习复盘(三轮迭代+方法论)+实习日志(3月周记)+面试题库', 'Ch2'),
        ('个人履历.md / AI知识.md', 'AI Agent产品经理简历 + AI基础概念自学笔记(Token/RAG/微调/Agent)', 'Ch3'),
    ]),
    ('【Skills层】', [
        ('.claude/skills/sort-lecture-notes.md', '课堂笔记整理——原始转写→结构化笔记（全局可用）', '全章'),
        ('.claude/skills/knowledge-extractor.md', '知识清洗——从业务文档提取关键词条+建立双向[[双链]]引用', 'Ch3'),
    ]),
]

for section_title, items in files_data:
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
    ws.cell(row=r, column=1, value=section_title).font = H3_FONT
    for col in range(1, 6):
        ws.cell(row=r, column=col).fill = BLUE_FILL; ws.cell(row=r, column=col).border = BORDER
    r += 1
    for fname, fdesc, chapter in items:
        table_row(r, [fname, fdesc, chapter, '', ''])
        ws.cell(row=r, column=1).font = BOLD_FONT
        ws.cell(row=r, column=3).alignment = CENTER
        ws.row_dimensions[r].height = 26
        r += 1
    sep(r, 2); r += 1

sep(r, 8); r += 1

# ================================================================
# 五、架构演进：Chapter-1 → Chapter-3
# ================================================================
h1(r, '五、架构演进：从"纯前端联动"到"数据库驱动"')
r += 1

# 架构对比图
arch_data = [
    ('', '❌ Chapter-1（纯前端联动）', '✅ Chapter-3（数据库驱动）'),
    ('架构图', 'C端视图 ──函数调用──→ JDData IIFE ←──函数调用── 运营端视图\n                         ↓\n                    localStorage（浏览器端）\n\n两端在同一个 SPA 里，共享 JS 内存空间', 'C端(独立HTML) ──fetch──→ REST API ──→ server.js ──→ database.json\n运营端(独立HTML) ──fetch──→    ↑              ↑            ↑\n                          17个端点      业务逻辑层      唯一数据源\n                        统一响应格式   状态机+券核销    JSON文件数据库\n\n两端是独立应用，仅通过 HTTP 通信'),
    ('数据存储', 'localStorage（浏览器键值存储）', 'JSON 文件（服务端读写）'),
    ('数据访问', '直接调用 JS 函数 JDData.createOrder()', 'HTTP fetch POST /api/orders'),
    ('服务端', '❌ 没有——业务逻辑全在浏览器', '✅ Node.js http模块 514行'),
    ('接口层', '❌ 没有——函数调用代替API', '✅ 17个REST端点，统一{success,data}格式'),
    ('数据库', '❌ 没有——localStorage ≠ 数据库', '✅ JSON文件 5张表(stores/services/coupons/orders/reviews)'),
    ('跨设备', '❌ 不能——同一浏览器不同标签页勉强同步', '✅ 可以——任何访问 localhost:3000 的设备'),
    ('服务端断开', '❌ 不适用（没有服务端）', '✅ 两端同时报错，不静默降级——证明真联动'),
    ('业务逻辑归属', '浏览器端——app.js 里散落校验逻辑', '服务端——状态机/券核销/折扣计算全在 server.js'),
    ('AI理解成本', '需读696行 jddata.js 理解数据关系', '读30行字段表+API文档即可，降低20倍'),
    ('换模型风险', '高——代码逻辑需重新理解', '低——文档是模型无关的，任何模型都能接力'),
]
table_header(r, arch_data[0])
ws.cell(row=r, column=1).font = HEADER_FONT; ws.cell(row=r, column=1).fill = HEADER_FILL
r += 1
for i, (label, ch1, ch3) in enumerate(arch_data[1:]):
    table_row(r, [label, ch1, ch3, '', ''])
    ws.cell(row=r, column=1).font = BOLD_FONT
    if 'Ch1' in str(ch1) and '函数调用' in str(ch1):
        ws.row_dimensions[r].height = 85
    elif 'Ch3' in str(ch3) and 'fetch' in str(ch3):
        ws.row_dimensions[r].height = 85
    else:
        ws.row_dimensions[r].height = 30
    if i % 2 == 0:
        for col in range(1, 6):
            ws.cell(row=r, column=col).fill = GRAY_FILL
    r += 1

sep(r, 10); r += 1

# ================================================================
# 六、数据库设计
# ================================================================
h1(r, '六、数据库设计（5张表 + ER关系 + 状态机）')
r += 1

db_tables = [
    ('stores（门店表）— 8字段', [
        ('id', 'string', '✅', '唯一标识', '系统生成'),
        ('name', 'string', '✅', '门店名称', '运营端配置'),
        ('address', 'string', '✅', '详细地址', '运营端配置'),
        ('latitude / longitude', 'number', '✅', '坐标（用于Haversine距离计算）', '运营端配置'),
        ('phone', 'string', '✅', '门店电话', '运营端配置'),
        ('hours', 'string', '✅', '营业时间', '运营端配置'),
        ('rating', 'number', '❌', '⭐计算字段——从reviews表实时算平均分', '系统计算'),
        ('image', 'string', '❌', '门店图片URL', '运营端配置'),
    ]),
    ('services（服务表）— 8字段', [
        ('id / name', 'string', '✅', '服务名称如"机油更换"', '系统生成/运营端'),
        ('category', 'string', '✅', '保养/轮胎/清洁/安全/检测', '运营端配置'),
        ('description', 'string', '❌', '服务描述', '运营端配置'),
        ('price', 'number', '✅', '⭐唯一价格来源——所有地方显示价格必须读此字段', '运营端配置'),
        ('duration', 'string', '✅', '预计耗时', '运营端配置'),
        ('icon', 'string', '✅', 'emoji图标', '运营端配置'),
        ('available', 'boolean', '✅', '是否上架——运营端控制，C端只看上架的', '运营端控制'),
    ]),
    ('orders（订单表）— 18字段 ★最复杂', [
        ('id', 'string', '✅', 'ord_xxx', '系统生成'),
        ('store_id / store_name', 'string', '✅', '关联门店 FK→stores.id + 冗余名称', 'C端选择/系统读取'),
        ('service_id / service_name', 'string', '✅', '关联服务 FK→services.id + 冗余名称', 'C端选择/系统读取'),
        ('price', 'number', '✅', '⭐从服务表读取，不可手填——防止客户端篡改', '系统读取'),
        ('coupon_id / coupon_name', 'string', '❌', '关联优惠券 FK→coupons.id', 'C端选券/系统填入'),
        ('discount', 'number', '✅', '⭐计算字段——优惠券抵扣金额（0=未用券）', '系统计算'),
        ('final_price', 'number', '✅', '⭐计算字段——price - discount，不可编辑', '系统计算'),
        ('customer_name / customer_phone / car_model / car_plate', 'string', '✅', '客户信息——C端表单填写', 'C端填写'),
        ('status', 'string', '✅', '⭐状态机驱动——pending/confirmed/in_progress/completed/cancelled', '状态机'),
        ('notes', 'string', '❌', '备注', 'C端填写'),
        ('created_at / updated_at', 'string', '✅', 'ISO时间戳', '系统生成'),
    ]),
    ('coupons（优惠券表）— 10字段', [
        ('id / name', 'string', '✅', '如"新用户满200减30"', '系统生成/运营端'),
        ('type', 'string', '✅', 'full_reduction（满减）或 discount（折扣）', '运营端选择'),
        ('threshold', 'number', '❌', '满减门槛(元)——折扣券为0', '运营端填写'),
        ('value', 'number', '✅', '满减=减多少元 / 折扣=90表示9折', '运营端填写'),
        ('stock / used', 'number', '✅', '库存总量 / ⭐系统累加已使用数', '运营端/系统累加'),
        ('status', 'string', '✅', 'active(进行中) / inactive(已停用)', '运营端控制'),
        ('valid_from / valid_to', 'string', '❌', '有效期', '运营端填写'),
    ]),
    ('reviews（评价表）— 6字段', [
        ('id', 'string', '✅', 'rev_xxx', '系统生成'),
        ('store_id', 'string', '✅', '关联门店 FK→stores.id', 'C端选择'),
        ('order_id', 'string', '❌', '关联订单 FK→orders.id', '系统关联'),
        ('rating', 'number', '✅', '评分 1-5', 'C端填写'),
        ('comment', 'string', '❌', '评价内容', 'C端填写'),
        ('created_at', 'string', '✅', '创建时间', '系统生成'),
    ]),
]

for tbl_name, fields in db_tables:
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
    ws.cell(row=r, column=1, value=tbl_name).font = Font(name='微软雅黑', size=11, bold=True, color='1F4E79')
    for col in range(1, 6):
        ws.cell(row=r, column=col).fill = BLUE_FILL; ws.cell(row=r, column=col).border = BORDER
    r += 1
    table_header(r, ['字段名', '类型', '必填', '说明', '来源分类'])
    r += 1
    for fname, ftype, req, desc, src in fields:
        table_row(r, [fname, ftype, req, desc, src])
        ws.cell(row=r, column=1).font = BOLD_FONT
        ws.cell(row=r, column=3).alignment = CENTER
        ws.row_dimensions[r].height = 24
        r += 1
    sep(r, 3); r += 1

# ER 关系
h2(r, '▸ 表间关联关系（ER）')
r += 1
er_headers = ['关联方向', '关系类型', '关联字段', '说明', '']
table_header(r, er_headers)
r += 1
ers = [
    ('stores → orders', '一对多', 'orders.store_id → stores.id', '一个门店有多个订单'),
    ('services → orders', '一对多', 'orders.service_id → services.id', '一个服务被多个订单引用，价格从服务表读取'),
    ('coupons → orders', '一对多', 'orders.coupon_id → coupons.id', '一张优惠券可被多个订单使用，核销时递增used'),
    ('stores → reviews', '一对多', 'reviews.store_id → stores.id', '门店评分=该门店所有评价的平均分（实时计算）'),
    ('orders → reviews', '一对一', 'reviews.order_id → orders.id', '一个订单对应一条评价'),
]
for er in ers:
    table_row(r, er)
    r += 1

# 状态机
sep(r, 4); r += 1
h2(r, '▸ 订单状态机（ALLOWED_TRANSITIONS）—— 状态不能跳！')
r += 1
status_headers = ['当前状态', '允许变更为', '禁止跳转', '说明', '']
table_header(r, status_headers)
r += 1
statuses = [
    ('pending（待确认）', 'confirmed / cancelled', 'completed / in_progress', '初始状态——C端提交订单'),
    ('confirmed（已确认）', 'in_progress / cancelled', 'pending / completed', '运营端已接单'),
    ('in_progress（进行中）', 'completed', 'pending / confirmed / cancelled', '技师正在施工'),
    ('completed（已完成）', '— 终态，不可再变', '任何状态', '服务完成，进入历史记录'),
    ('cancelled（已取消）', '— 终态，不可再变', '任何状态', '订单取消'),
]
for s in statuses:
    table_row(r, s)
    ws.cell(row=r, column=4).font = Font(name='微软雅黑', size=10, color='C00000')
    r += 1

sep(r, 6); r += 1

# 防造假约束
h2(r, '▸ 关键数据约束（防AI造假5条）')
r += 1
constraints = [
    '① 价格只有一处来源：services.price。任何地方显示价格必须读此字段，不允许在订单里手填价格',
    '② 状态只有一条路径：ALLOWED_TRANSITIONS 状态机规定了所有合法流转，不能跳状态',
    '③ 计算字段不可编辑：discount / final_price / rating 是算出来的，UI上不能出现输入框',
    '④ 冗余字段跟着源头走：service_name 在订单里是冗余的，但它跟着 service_id 自动填入，不是用户选的',
    '⑤ 服务端过滤业务数据：GET /api/services 默认只返回上架服务。客户端不做业务过滤——那是假联动',
]
for c in constraints:
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
    ws.cell(row=r, column=1, value=c).font = BODY_FONT
    ws.cell(row=r, column=1).fill = RED_FILL; ws.cell(row=r, column=1).border = BORDER
    for col in range(1, 6):
        ws.cell(row=r, column=col).fill = RED_FILL; ws.cell(row=r, column=col).border = BORDER
    r += 1

sep(r, 10); r += 1

# ================================================================
# 七、API 接口清单 + 关键设计
# ================================================================
h1(r, '七、REST API 接口清单（17个端点 + 6个关键设计决策）')
r += 1

api_headers = ['方法', '端点', '功能', '使用方', '关键逻辑']
table_header(r, api_headers)
r += 1

apis = [
    ('GET', '/api/stores', '获取所有门店列表', 'C端', ''),
    ('GET', '/api/stores/:id', '门店详情（含实时计算评分+评价数）', 'C端', 'rating从reviews表实时算平均'),
    ('GET', '/api/services', '服务列表（默认只返上架，?all=true看全部）', 'C端/运营端', '服务端过滤——?all=true仅运营端用'),
    ('GET', '/api/services/:id', '服务详情', 'C端/运营端', ''),
    ('POST', '/api/services', '创建新服务', '运营端', '必填：name/category/price'),
    ('PATCH', '/api/services/:id', '更新服务（含上下架 available）', '运营端', 'available变更直接影响C端可见性'),
    ('GET', '/api/coupons', '获取所有优惠券', '运营端', ''),
    ('GET', '/api/coupons/available?amount=xxx', '获取可用于指定金额的优惠券', 'C端', '实时校验：状态/库存/日期/门槛+计算折扣'),
    ('POST', '/api/coupons', '创建优惠券', '运营端', 'type=full_reduction时threshold必填'),
    ('PATCH', '/api/coupons/:id', '更新优惠券', '运营端', ''),
    ('PATCH', '/api/coupons/:id/toggle', '启用/停用优惠券', '运营端', 'active↔inactive切换'),
    ('GET', '/api/orders', '订单列表（?status=&phone=筛选）', 'C端/运营端', '按created_at倒序'),
    ('GET', '/api/orders/:id', '订单详情', 'C端/运营端', ''),
    ('POST', '/api/orders', '创建订单 ★最复杂端点', 'C端', '校验必填→查门店→查服务→验券→算折扣→核销(used++)→入库'),
    ('PATCH', '/api/orders/:id/status', '更新订单状态', '运营端', 'ALLOWED_TRANSITIONS查表——状态不能跳'),
    ('GET', '/api/reviews?store_id=xxx', '获取评价', 'C端', ''),
    ('POST', '/api/reviews', '创建评价', 'C端', ''),
    ('GET', '/api/stats', '统计概览（各状态订单数+今日营收）', '运营端', '营收=completed订单final_price累加'),
]

for i, (method, endpoint, func, user, logic) in enumerate(apis):
    table_row(r, [method, endpoint, func, user, logic])
    ws.cell(row=r, column=1).font = BOLD_FONT
    ws.cell(row=r, column=1).alignment = CENTER
    # 方法颜色
    colors = {'GET': '2E7D32', 'POST': '1565C0', 'PATCH': '6A1B9A'}
    if method in colors:
        ws.cell(row=r, column=1).font = Font(name='Consolas', size=10, bold=True, color=colors[method])
    if i % 2 == 0:
        for col in range(1, 6):
            ws.cell(row=r, column=col).fill = GRAY_FILL
    r += 1

sep(r, 4); r += 1
h2(r, '▸ 关键设计决策')
r += 1
decisions = [
    ('① 服务端过滤', 'GET /api/services 默认只返回 available=true。运营端传 ?all=true。业务逻辑在服务端——客户端过滤=假联动'),
    ('② 价格唯一来源', '订单 price 从服务表读取，不由C端传。防止客户端篡改：即使前端改JS发假价格，服务端也不认'),
    ('③ 状态机校验', 'PATCH /api/orders/:id/status 在服务端执行 ALLOWED_TRANSITIONS 查表，非法跳转返回400'),
    ('④ 优惠券核销', 'POST /api/orders 时校验5项（状态/库存/日期/门槛/类型），通过后递增 coupon.used。全在服务端一个事务里'),
    ('⑤ 评分实时计算', 'GET /api/stores/:id 时不读存储字段——每次从 reviews 表实时 AVG。确保新增评价立即反映'),
    ('⑥ 统一响应格式', '成功 {success:true, data:...} / 失败 {success:false, error:"..."}。写在 coding-standards.md 里固化'),
]
for d, desc in decisions:
    kv_row(r, d, desc)
    r += 1

sep(r, 10); r += 1

# ================================================================
# 八、核心代码模块分析
# ================================================================
h1(r, '八、核心代码模块分析')
r += 1

code_modules = [
    ('Chapter-1: jddata.js (696行)', 'IIFE封装 + localStorage + 事件总线 + 状态机',
     [('IIFE 闭包', '(function(){...})() 包裹全部代码，_data 对象在闭包内，外部只能通过返回的API访问'),
      ('localStorage 持久化', '_load()从localStorage读→_save()写回。首次启动调_seedServices()播种8项服务'),
      ('事件总线', '_listeners = {} → on/off/emit 三件套。视图和数据层通过事件解耦——谁关心谁订阅'),
      ('状态机', 'ALLOWED_TRANSITIONS 查表——updateOrderStatus() 先校验 allowed.indexOf(newStatus)===-1 则拒绝'),
      ('深浅拷贝防护', '所有 getter 返回 _clone(obj) = JSON.parse(JSON.stringify(obj))。防止外部意外修改内部状态'),
      ('跨标签页同步', "window.addEventListener('storage',...) 监听其他标签页的 localStorage 变更→自动刷新_data"),
      ('优惠券核销', "createOrder()中5步校验→计算折扣→递增coupon.used。满减券check threshold、折扣券value=90表9折"),
     ]),
    ('Chapter-1: app.js (1468行)', '视图渲染 + AI聊天引擎 + 事件委托',
     [('6个render函数', 'renderServiceCatalog / renderBooking / renderMyOrders / renderOrderDashboard / renderCouponManagement / renderHistory——数据驱动视图，数据变了就重渲染'),
      ('AI聊天引擎', 'generateAIResponse()——关键词匹配+上下文模板规则引擎。非真正LLM，但体现了Agent交互模式'),
      ('上下文切换', 'currentChatContext 根据当前页面切换AI行为——服务目录页推服务，订单页查状态，运营端报统计'),
      ('事件委托', "domMainContent.addEventListener('click',...) 在父元素统一监听——避免给每个动态渲染的按钮绑事件"),
     ]),
    ('Chapter-3: server.js (514行)', 'Node.js HTTP服务 + REST API路由 + JSON数据库',
     [('零依赖', '只用 Node.js 内置 http/fs/path 三个模块。无 Express、无第三方包'),
      ('JSON文件数据库', 'readDB()/writeDB() 封装 fs.readFileSync/writeFileSync。database.json 5张表'),
      ('路由匹配', 'ROUTES = [{method, pattern: RegExp, handler}]——遍历匹配，正则提取路径参数'),
      ('业务逻辑全在服务端', '状态机校验 ALLOWED_TRANSITIONS + 优惠券5步核验 + Haversine距离计算 + 折扣计算'),
      ('CORS + OPTIONS', 'Access-Control-Allow-Origin: * + OPTIONS 204预检——本地开发跨域'),
      ('静态文件服务', 'serveStatic()——/admin/→运营端 /customer/→C端。MIME类型映射，Cache-Control: no-cache'),
     ]),
    ('Chapter-3: api.js (~80行)', 'fetch 封装——唯一数据通道',
     [('纯 fetch', '所有函数内部都是 fetch(BASE_URL + "/api/...")。不碰 localStorage，不碰 DOM'),
      ('统一 base URL', "const BASE = 'http://localhost:3000'——环境切换时只改一处"),
      ('与Ch1本质区别', 'Ch1的api是localStorage包装器(函数名对架构错)，Ch3走真正的HTTP——C端和运营端通过网络隔离'),
     ]),
]

for title, subtitle, points in code_modules:
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
    ws.cell(row=r, column=1, value=f'{title}  —  {subtitle}').font = H3_FONT
    for col in range(1, 6):
        ws.cell(row=r, column=col).fill = BLUE_FILL; ws.cell(row=r, column=col).border = BORDER
    r += 1
    for pname, pdesc in points:
        table_row(r, [pname, pdesc, '', '', ''])
        ws.cell(row=r, column=1).font = BOLD_FONT
        ws.row_dimensions[r].height = 32
        r += 1
    sep(r, 3); r += 1

sep(r, 8); r += 1

# ================================================================
# 九、业务知识体系
# ================================================================
h1(r, '九、业务知识体系（概念文档 + 元知识词条 + 双向引用）')
r += 1

biz_headers = ['类型', '名称', '核心内容', '关联词条', '文件']
table_header(r, biz_headers)
r += 1

biz_items = [
    ('业务概念', '门店', '京东养车线下实体门店——名称/地址/坐标/电话/营业时间。评分从评价表实时计算', '[[评分]]', 'business-knowledge/门店.md'),
    ('业务概念', '服务', '养车服务类型5种：保养/轮胎/清洁/安全/检测。每服务有名称/价格/时长/图标', '[[价格]] [[上架]]', 'business-knowledge/服务.md'),
    ('业务概念', '订单', '从下单到完成完整流程——5个状态节点。含优惠券核销、折扣计算、金额组成', '[[状态机]] [[核销]]', 'business-knowledge/订单.md'),
    ('业务概念', '优惠券', '两种：满减券(满X减Y)+折扣券(X折)。含库存/有效期/使用条件/核销逻辑', '[[核销]]', 'business-knowledge/优惠券.md'),
    ('业务概念', '车型', '京东养车覆盖车型范围+与服务类型对应关系', '—', 'business-knowledge/车型.md'),
    ('元知识词条', '[[状态机]]', '订单状态合法流转规则——pending→confirmed→in_progress→completed。不能跳状态', '—', 'glossary/状态机.md'),
    ('元知识词条', '[[核销]]', '优惠券使用时的验证+扣减流程——5步校验→计算折扣→递增used', '—', 'glossary/核销.md'),
    ('元知识词条', '[[价格]]', '价格只有一处来源：services.price。C端展示/运营端看板/营收统计全部读此字段', '—', 'glossary/价格.md'),
    ('元知识词条', '[[上架]]', '服务/券的可见性控制——available字段由运营端控制，C端只看上架内容', '—', 'glossary/上架.md'),
    ('元知识词条', '[[评分]]', '门店评分从reviews表实时计算平均值——不是存储字段，是计算字段', '—', 'glossary/评分.md'),
]
for i, (typ, name, content, link, file) in enumerate(biz_items):
    table_row(r, [typ, name, content, link, file])
    ws.cell(row=r, column=1).alignment = CENTER
    ws.cell(row=r, column=2).font = BOLD_FONT
    ws.row_dimensions[r].height = 32
    if i % 2 == 0:
        for col in range(1, 6):
            ws.cell(row=r, column=col).fill = GRAY_FILL
    r += 1

sep(r, 4); r += 1
ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
ws.cell(row=r, column=1, value='双向引用机制：每个元知识词条 ← [[双链]] → 源文档。词条标注"来源：[源文档]"，源文档标注"关键词条：[[词条名]]"。AI按需跳转加载，不占上下文。').font = Font(name='微软雅黑', size=10, italic=True)
ws.cell(row=r, column=1).fill = GREEN_FILL
for col in range(1, 6):
    ws.cell(row=r, column=col).fill = GREEN_FILL; ws.cell(row=r, column=col).border = BORDER
r += 1

sep(r, 10); r += 1

# ================================================================
# 十、踩坑实录 —— 6个关键错误
# ================================================================
h1(r, '十、Chapter-3 踩坑实录（6个关键错误 → 修正 → 规范兜底）')
r += 1

bug_headers = ['序号', '错误', '问题描述', '修正方案', '严重级']
table_header(r, bug_headers)
r += 1

bugs = [
    ('1', 'API层 = localStorage包装器',
     'api.js和C端/运营端直接操作localStorage。API只是包了层好看外壳——函数名对、架构错。\nC端 ─→ api(localStorage包装) ─→ localStorage ←─ 运营端',
     '重写api.js，全部替换为 fetch("http://localhost:3000/api/...")。\nC端 ─fetch→ server.js ─→ database.json ←─ 运营端。真正的HTTP隔离',
     '🔴 致命'),
    ('2', 'API响应格式不统一',
     '端点返回格式混乱——有的{success,data}，有的返回原始数组[]，有的{success, service}。\n前端 r.success 取到 undefined 判为失败，页面空白',
     '统一所有端点：成功 {success:true, data:...} / 失败 {success:false, error:"..."}。写入 coding-standards.md 固化',
     '🔴 致命'),
    ('3', '服务端不过滤 available',
     'GET /api/services 返回所有服务（含已下架）。C端在客户端做 filter(s=>s.available)。\n业务逻辑在客户端 = 假联动。',
     '服务端默认只返回 available=true。运营端传 ?all=true 才看全部。业务逻辑归属服务端',
     '🔴 致命'),
    ('4', 'C端页面白屏',
     'C端首页所有内容在异步API回调里渲染。请求未返回前 innerHTML 从未设置，页面完全白屏。',
     'render()开头先设 innerHTML = "⏳ 加载中…"。确保异步请求期间页面始终有内容',
     '🟡 中等'),
    ('5', '静态文件路径问题',
     '从 file:// 协议打开HTML，/api.js 绝对路径加载失败。跨域+路径双重问题。',
     'server.js加静态文件服务——统一通过 localhost:3000/customer/ 和 /admin/ 访问',
     '🟡 中等'),
    ('6', '事件绑定失效',
     '所有按钮点不动。innerHTML替换渲染时旧DOM销毁，addEventListener 监听器全部丢失。',
     '交互元素改用 onclick="函数()" 内联事件。牺牲优雅换可靠性——每次重渲染后事件仍有效',
     '🟡 中等'),
]

for i, (num, title, desc, fix, level) in enumerate(bugs):
    table_row(r, [num, title, desc, fix, level])
    ws.cell(row=r, column=1).font = BOLD_FONT; ws.cell(row=r, column=1).alignment = CENTER
    ws.cell(row=r, column=2).font = BOLD_FONT
    ws.row_dimensions[r].height = 85
    if '致命' in level:
        ws.cell(row=r, column=5).font = Font(name='微软雅黑', size=10, bold=True, color='C00000')
    r += 1

sep(r, 4); r += 1
ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
c = ws.cell(row=r, column=1, value='核心教训：AI 容易走捷径——用 localStorage 模拟 API 看起来"功能一样"，但架构截然不同。每个坑对应一条规则写入 norms/，防止同类问题复发。必须让两端通过 HTTP 通信，服务端是唯一数据入口。')
c.font = Font(name='微软雅黑', size=10, bold=True, color='B71C1C'); c.fill = RED_FILL; c.alignment = LEFT
for col in range(1, 6):
    ws.cell(row=r, column=col).fill = RED_FILL; ws.cell(row=r, column=col).border = BORDER
r += 1

sep(r, 10); r += 1

# ================================================================
# 十一、面试话术速查
# ================================================================
h1(r, '十一、面试话术速查（7个高频问题）')
r += 1

qa_headers = ['面试官问', '回答策略（核心锚点）', '展示材料', '覆盖方法论', '']
table_header(r, qa_headers)
r += 1

qas = [
    ('"这个项目怎么做出来的？"',
     '先讲 Planning with Files（计划驱动）→ 再讲文件工程中间层（文档先行）→ 最后讲数据库驱动构建（从后往前）。\n不要讲代码细节——讲方法论和架构决策。展示你的体系化思维。',
     '打开 chapter-3-plan.md\n展示九步流程+打勾进度', 'Planning with Files\n文件工程中间层\n数据库驱动构建'),
    ('"用AI写代码遇到过什么困难？"',
     '讲"API层=localStorage包装器"经典案例——AI把fetch()降级为localStorage，函数名对、架构错。\n引出解决方案：规范文件兜底——每个坑对应一条规则写入rules/，防止同类复发。展示思考深度。',
     '打开 rules/全局规范.md\n展示4条铁律', 'Harness\n数据库驱动构建'),
    ('"你和别的用AI写代码的人有什么不同？"',
     '大部分人只会和AI对话生成代码（Vibe Coding）。我构建的是一套文件工程体系：知识层(业务概念+系统知识)→规则层(全局+设计+开发规范)→中间层(数据模型+架构约定)。AI基于这套体系工作，产出质量稳定可控。',
     '打开 agents.md\n展示文件夹索引+任务路由', '文件工程中间层\n渐进式披露'),
    ('"对AI Agent的理解是什么？"',
     'Agent核心是上下文管理。我的工作就是给Agent准备好它能高效利用的上下文——不多不少、结构清晰、按需加载。翻菜谱不是背菜谱。agents.md只写索引不写全文。Skill按任务类型动态加载规则。',
     '打开 CLAUDE.md\n展示渐进式披露设计', '渐进式披露\nSkill菜谱思维'),
    ('"项目的价值是什么？"',
     '沉淀的不是代码，是可迁移的方法论和基础设施。六大方法论全部可复用到下一个AI项目。换一个项目——CLAUDE.md + agents.md + rules/ 直接复用。模型无关、团队可接力。',
     '展示六大方法论总结', '全部六大方法论'),
    ('"Skill是怎么建的？"',
     '不是一开始规划的——起始0个，缺什么补什么。创建四步法：①对话跑通语义→②确认结果正确→③发现是重复性劳动→④让AI自己写成Skill。跟DRY原则一模一样。',
     '触发 knowledge-extractor\n演示自动化提词条+双链', 'Skill管理与创建\n渐进式披露'),
    ('"怎么保证AI产出质量？"',
     '三层防线：①Planning with Files——永远不让AI直接改，先说清楚→②规则文件约束——全局规范+设计规范管控意图→③数据模型约束——真字段vs假字段，每个字段标注来源分类。',
     '打开 docs/data-model.md\n展示字段来源五分类', 'Planning with Files\nHarness\n真字段约束'),
]

for i, (q, a, show, methods_covered) in enumerate(qas):
    table_row(r, [q, a, show, methods_covered, ''])
    ws.cell(row=r, column=1).font = BOLD_FONT
    ws.row_dimensions[r].height = 90
    if i % 2 == 0:
        for col in range(1, 6):
            ws.cell(row=r, column=col).fill = GRAY_FILL
    r += 1

sep(r, 10); r += 1

# ================================================================
# 十二、学习进度 + 金句
# ================================================================
h1(r, '十二、课程进度 + 自学拓展 + 核心金句')
r += 1

# 课程进度
h2(r, '▸ 课程进度（4节课）')
r += 1
course_headers = ['节次', '主题', '核心内容', '笔记产出', '状态']
table_header(r, course_headers)
r += 1
courses = [
    ('第1节', 'AI Native 概念引入', '布置作业：京东养车1:1还原', '01-工作区与文件工程', '✅'),
    ('第2节（加课）', '实操技巧大补课', '工作区/Skill/上下文管理/同学演示', '02-Agent核心技巧', '✅'),
    ('第3节', 'Agent底层逻辑+方法论', '文件工程方法论+数据库驱动构建法+作业点评', '06-文件工程方法论\n07-数据库驱动构建法', '✅'),
    ('第4节', '额外补课', '—', '—', '🔜 待定'),
]
for c in courses:
    table_row(r, c)
    r += 1

# Skills
sep(r, 4); r += 1
h2(r, '▸ 项目 Skills（2个，起始0个→动态演进）')
r += 1
skill_headers = ['Skill名称', '路径', '用途', '创建方式', '状态']
table_header(r, skill_headers)
r += 1
skills = [
    ('课堂笔记整理', '.claude/skills/sort-lecture-notes.md', '原始课堂转写→结构化笔记，存入 lecture-notes/', '四步法创建：跑通语义→确认→固化→脚本', '✅'),
    ('知识清洗', '.claude/skills/knowledge-extractor.md', '从业务文档提取关键词条+建立[[双链]]双向引用', '四步法创建：跑通语义→确认→固化→脚本', '✅'),
]
for s in skills:
    table_row(r, s)
    r += 1

# 自学拓展
sep(r, 4); r += 1
h2(r, '▸ 自学拓展（AI基础知识体系）')
r += 1
study_headers = ['领域', '进度', '核心内容', '比喻/关键词', '']
table_header(r, study_headers)
r += 1
studies = [
    ('AI基础概念', '✅ 完成', 'Token / 上下文窗口 / Temperature / Top-P', '见 AI知识.md', ''),
    ('LLM内部原理', '✅ 完成', '训练三阶段(Pre-training/SFT/RLHF) + Self-Attention', '米其林大厨比喻', ''),
    ('RAG vs 微调 vs Agent', '✅ 完成', '知识易变→RAG / 行为要稳→微调 / 复杂任务→Agent', '选工具三问', ''),
    ('Agent深入', '🟡 进行中', 'Tool Use / MCP协议 / 多Agent协作', '见 AI知识.md 第四轮', ''),
    ('MCP协议', '🔴 待学习', 'Model Context Protocol——Agent工具调用标准协议', '—', ''),
    ('LLMOps/评估', '🔴 待学习', 'Prompt版本管理、A/B测试、质量评估体系', '—', ''),
]
for s in studies:
    table_row(r, s)
    r += 1

# 核心金句
sep(r, 6); r += 1
h2(r, '▸ 课堂核心金句（反复出现的元认知）')
r += 1
quotes = [
    '"人做两件事：提需求 + 验收结果，中间全让 AI 干"',
    '"AI 的本质是上下文管理，文件是管理上下文的工具"',
    '"先跑通语义，再脚本化 —— 先让 AI 理解，再加代码固化"',
    '"如果你的项目做完了还只知道 WebCoding，你真是白学了"',
    '"不要一上来就和 AI 对话，至少确定你是在一个文件区里和他对话"',
    '"翻菜谱不是背菜谱 —— AI按需加载，炒哪道菜翻哪页"',
    '"Harnessing——我怎么让上下文管控后续执行意图，让它按我的倾向性去运转"',
]
for q in quotes:
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
    ws.cell(row=r, column=1, value=q).font = QUOTE_FONT
    ws.cell(row=r, column=1).fill = YELLOW_FILL; ws.cell(row=r, column=1).border = BORDER
    for col in range(1, 6):
        ws.cell(row=r, column=col).fill = YELLOW_FILL; ws.cell(row=r, column=col).border = BORDER
    r += 1

sep(r, 8); r += 1

# ================================================================
# 尾注
# ================================================================
ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
c = ws.cell(row=r, column=1, value='项目仓库：course-learning/  |  运行方式：node src/server/server.js → http://localhost:3000  |  生成日期：2026-07-03')
c.font = Font(name='微软雅黑', size=9, color='999999'); c.alignment = CENTER; c.border = BORDER
for col in range(1, 6):
    ws.cell(row=r, column=col).border = BORDER

# 打印设置
ws.sheet_properties.pageSetUpPr = openpyxl.worksheet.properties.PageSetupProperties(fitToPage=True)
ws.page_setup.orientation = 'landscape'
ws.freeze_panes = 'A1'

# ========== 保存 ==========
output_path = r'd:\course-learning\JD-AI-Agent-Project-Notes.xlsx'
wb.save(output_path)
print(f'Saved: {output_path}')
print(f'Sheets: {len(wb.sheetnames)}, Rows: {r}')
