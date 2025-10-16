# 🚀 部署指南

## GitHub Pages 部署步骤

### 方法一：通过GitHub网页界面（推荐）

1. **登录GitHub**
   - 访问 [GitHub.com](https://github.com)
   - 登录您的账户

2. **创建新仓库**
   - 点击右上角的 "+" 号
   - 选择 "New repository"
   - 仓库名称建议：`tetris-game` 或 `my-tetris-game`
   - 选择 "Public"（公开）
   - 勾选 "Add a README file"
   - 点击 "Create repository"

3. **上传文件**
   - 在仓库页面点击 "uploading an existing file"
   - 将以下文件拖拽到页面：
     - `index.html`
     - `styles.css`
     - `script.js`
     - `README.md`
   - 在底部填写提交信息："Initial commit: Add Tetris game"
   - 点击 "Commit changes"

4. **启用GitHub Pages**
   - 在仓库页面点击 "Settings" 标签
   - 滚动到 "Pages" 部分
   - 在 "Source" 下选择 "Deploy from a branch"
   - 选择 "main" 分支和 "/ (root)" 文件夹
   - 点击 "Save"

5. **获取访问链接**
   - 等待几分钟后，在 "Pages" 部分会显示您的网站链接
   - 链接格式：`https://您的用户名.github.io/仓库名称`

### 方法二：使用Git命令行（需要安装Git）

如果您已安装Git，可以使用以下命令：

```bash
# 初始化Git仓库
git init

# 添加文件
git add .

# 提交
git commit -m "Initial commit: Add Tetris game"

# 添加远程仓库（替换为您的仓库URL）
git remote add origin https://github.com/您的用户名/仓库名称.git

# 推送到GitHub
git push -u origin main
```

## 🎮 游戏特色

- **现代化设计**：渐变背景、毛玻璃效果、粒子动画
- **完整功能**：经典俄罗斯方块玩法
- **响应式**：支持桌面和移动设备
- **流畅体验**：60FPS游戏循环，流畅动画

## 📱 兼容性

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ 移动浏览器

## 🔧 自定义

您可以轻松自定义游戏：

1. **修改颜色**：在 `styles.css` 中调整颜色变量
2. **调整难度**：在 `script.js` 中修改 `dropInterval` 相关设置
3. **添加音效**：可以添加背景音乐和音效文件

## 📞 支持

如果您在部署过程中遇到问题，请检查：

1. 所有文件都已上传到仓库
2. 仓库设置为公开
3. GitHub Pages已正确配置
4. 等待几分钟让更改生效

---

祝您游戏愉快！🎉
