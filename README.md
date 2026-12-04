# 个人时间管理 Lite V1.0

简体中文 PWA，仅包含：
1. Dashboard：首页概览、完成率、每日评分、重点任务。
2. Schedule：每日时间表、打卡、编辑、添加临时任务。

## 技术
- HTML / CSS / JavaScript
- IndexedDB：每日数据保存在当前设备浏览器本地
- Service Worker：离线缓存
- GitHub Pages：仅托管静态程序文件

## Windows 11 本地预览
1. 解压项目 ZIP。
2. 安装 Visual Studio Code。
3. 在 VS Code 中打开 `Personal-Life-Management-Lite` 文件夹。
4. 安装扩展 `Live Server`。
5. 右键 `index.html`，选择 `Open with Live Server`。
6. 用电脑浏览器检查首页、日程打卡、任务编辑和添加。

注意：本地预览地址通常是 localhost。iPhone 不能通过 localhost 访问 Windows 电脑；正式 iPhone 安装请使用 HTTPS 部署地址。

## GitHub Pages 部署
1. 登录 GitHub，创建新仓库，例如 `personal-life-management-lite`。
2. 将本文件夹内的所有文件和 `icons` 文件夹上传到仓库根目录。
3. 进入仓库 Settings → Pages。
4. 在 Build and deployment 中选择 `Deploy from a branch`。
5. Branch 选择 `main`，目录选择 `/ (root)`，点击 Save。
6. 等待部署完成，打开 GitHub Pages 给出的 HTTPS 地址。

## iPhone 安装
1. 在 iPhone 上用 Safari 打开 GitHub Pages HTTPS 地址。
2. 点击 Safari 的分享按钮。
3. 选择“添加到主屏幕”。
4. 确认名称后添加。
5. 从主屏幕图标打开应用。

## 离线测试
1. 首次联网打开应用，等待页面加载完成。
2. 进入首页和日程页各一次。
3. 关闭 Safari 或回到主屏幕，再打开 PWA。
4. 开启飞行模式，再次打开已安装应用，检查界面能否显示。
5. 进行一次打卡，关闭后重新打开，确认记录仍在。

## 数据保存与备份
- 日常记录保存在打开应用的那个浏览器/设备的 IndexedDB 中。
- GitHub 仓库不会收到日常打卡数据。
- 在日程页面底部可导出 JSON 备份或导入备份。
- 清除 Safari 网站数据、删除网站数据或更换设备前，先导出备份。
- PWA 的本地数据不会自动跨设备同步。

## 评分规则
- 工作：25分
- 学习：30分
- 健康：20分
- 生活：15分
- 总结与计划：10分

每个分类的分数按该分类已完成任务比例计算。每日总分为各分类分数之和。
任务完成率 = 已完成任务数 / 今日任务总数。

## 注意事项
- 应用没有账户、云端数据库、广告或第三方分析代码。
- GitHub Pages 仅提供静态文件。访问 GitHub Pages 本身仍会连接 GitHub 服务器加载程序。
- iOS 可能在存储空间紧张时清理网站数据，务必定期备份。
- 当前版本不包含自动推送提醒、语言切换、独立学习模块、图表或 Excel/PDF 导出。
