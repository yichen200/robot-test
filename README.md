# RobotLab 6.0 · COLL 100

用浏览器打开 docs/index.html，启用 WebGL 2 和硬件加速。页面内置 JavaScript、着色器和模型生成代码，离线即可运行。无需 npm、API key 或服务器。手机与电脑各自运行独立的模拟场景。

## 三分钟课堂演示

1. 选择 Detour challenge，点击 Run route。AGV 从 Home 出发，到 Receiving 夹起绿色 S1，绕过横墙，到 Clean lab 放下。Overhead 看路径，Arm detail 看抓取，Director 自动跟拍。可暂停、调速或拖动画面。
2. 点 Edit layout，在 Test route 选择 Receiving 和 Clean lab，记录距离和转弯数。选 Wall 1，将 Width 从 9 改成 6，比较新路线，解释为什么距离变化。点 Apply & reset 重建场景。点 Dispatch 或发送 Move S1 to Clean lab。
3. 在编辑器点 Import JSON，导入 examples/Blocked.json。选择 Receiving 和 Clean lab，再试 Apply & reset。为什么无法通过？将 Wall 1 的 X 设成 -1.8，Width 设成 9，恢复通路。也可先缩短再移动。
4. 导入 examples/Inspection.json 并应用。发送“把T5从原料区送到检验室”，观察任务回传。送达后发“把T5送到原料区”。也可以选择货物和目的地，用 Dispatch 派车。命令按关键词和名称匹配，复杂句建议使用下拉菜单。
5. 原来的 Lab transfer 场景支持 Move R2 to Lab B 和 Move R2 to Loading dock。Reset 还原当前设计，切换场景前先导出自己的布局。

## 学生设计练习

Edit layout → Starter floor → Load。设计一座化学实验教学模型厂，包含收货、检验、暂存、出库。说明每个工位负责什么，为什么使用移动机械臂，哪些工作还需要其他机器人。所有货物均为模拟箱体。

- 厂房 14 × 18.8 米，以中心为原点，向东 X 增大，向南 Y 增大。拖动圆形停车点或托盘，或输入 0.2 米间隔的坐标。箭头从车指向托盘。用 Tray direction 旋转，Set robot start 指定初始站。
- Home 为停车位，另可设 2–8 个货站，每站三个货位。ID 为 2–6 位字母数字，首位字母、末位数字，如 T5。填 ID 后选颜色，清空 ID 删除。工位和货物名称不可重复。删除工位会移除该站货物，Undo 可撤销。
- 添加墙、货架、储罐，最多 36 件。Show robot clearance 显示规划预留范围。修改后先测试路径，再应用，所有站点均须可达。运动期间禁止编辑。
- Save locally 保存一份设计，Restore 从当前浏览器恢复。Export JSON 保存初始布局，跨设备交换请用 Import JSON。不会保存当前运输进度。提交两版 JSON、各自的路线长度和转弯数、完成任务的截图及设计理由。
- A* 在 0.2 米八邻域网格上搜索，按矩形障碍物外扩 1.03 米，检查线段并合并可直达的路径点。先去货物当前站，再送到目标。该模型只处理静态布局和单车，使用运动学夹取，未模拟传感器误差、刚体碰撞、摩擦或实时人车避障。狭窄处跟拍视角可能被遮挡，可切换 Overhead。不能用于真实设备控制或工程安全评估。

## GitHub Pages

若仓库已发布 main 的 /docs，把 docs/index.html 放到同一目录。想保留原版可改名为 docs/v6.html。若发布源是根目录，则将 HTML 放在根目录。提交后待部署完成，访问站点相应文件名。examples 仅供导入练习，无需部署。覆盖原文件前请保留旧版。
