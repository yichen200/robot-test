# 用 GitHub 网页发布 COLL 100 Demo

1. 先在电脑解压 ZIP。进入含 README.md、PUBLISH.md、docs、COLL100 的目录。双击 docs/index.html，点 Send，观察车辆移动及模拟图。不要直接双击 COLL100/index.html，后者需要 Python 服务器。
2. 登录 https://github.com/new ，选择你能管理的 Owner。仓库名填 coll100-robot-lab。希望面向全班公开可选 Public。不要自动添加 README。开源许可证由有权发布代码的人决定，可按课程政策选择 MIT 或其他许可。若未选许可，公开可见不代表已授予开源复用权。
3. 点 Create repository。空仓库点击 uploading an existing file。已有文件的仓库点 Add file → Upload files。
4. 将解压后同一级的 docs 文件夹、COLL100 文件夹、README.md、PUBLISH.md 一起拖入上传框。不要上传 ZIP 或外层文件夹。确认文件列表里是 docs/index.html，提交到 main，点 Commit changes。
5. 在仓库 Settings → Pages → Build and deployment 选择 Deploy from a branch，Branch 选 main，目录选 /docs，点 Save。若默认分支名称不同，选择实际上传文件所在的分支。
6. 等待 Actions 中 pages build and deployment 完成，在 Settings → Pages 点 Visit site。默认地址为 https://你的用户名.github.io/coll100-robot-lab/ 。以 GitHub 显示的地址为准。
7. 用独立浏览器打开链接。点 Send 测试正常配送，再选 2 · Ambiguous 重新发送。若提示配对码，说明发布了错误的 index.html。若 404，检查分支、目录大小写和部署状态。
8. 在 VC_Lab 原课程主页合适位置加入下方链接，先替换地址。无需改变 VC_Lab 原有的 Pages 配置。

       <a href="https://你的用户名.github.io/coll100-robot-lab/">Try the Robot Lab demo</a>

更新演示只需改 docs/index.html 并提交。若只想公开演示，可只上传 docs 目录，保留 Python 项目在本地。所有访问者都有独立的模拟状态，课堂投屏请镜像教师手机屏幕。
