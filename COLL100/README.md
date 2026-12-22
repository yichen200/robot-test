# COLL 100 | 给机器人发一条消息
教师实验手册 · A1 Pro / Jetson / USB 摄像头 · 第一版

**先做无车演练，再做真实巡检，最后开放固定工位取放。** 这是一套课堂应用源码和设备集成步骤。没有实车测试记录。真机必须使用配套下位机固件、ROS 2 驱动和 Nav2 配置。普通 A1、M1 Pro、深度相机版未经适配。模拟器演示通信和状态变化，不模拟底盘动力学、真实相机或抓取精度。

## 1 · 开课前先在笔记本跑一次

解压进入 COLL100 目录。使用 Python 3.10–3.12，模拟只依赖 Pillow。Windows 可将 python3 换为 py。
    
    python3 -m pip install -r requirements.txt
    python3 test_demo.py -v
    python3 server.py

用本机浏览器打开 http://127.0.0.1:8080 ，填入终端 KEY。要换成手机，先 Ctrl+C 停服。把手机和电脑连到同一台独立教学路由器，关闭该网络的客户端隔离，不做公网端口映射。Windows 用 ipconfig，Linux 用 hostname -I 查看电脑的 Wi-Fi IPv4。假设是 192.168.8.10，执行

    python3 server.py --bind 192.168.8.10

在手机访问 http://192.168.8.10:8080 ，输入新 KEY。换成自己的地址。只允许教学内网访问该端口。使用当前版 Safari 或 Chrome。若系统拒绝全局 pip 安装，在模拟机上先用 python3 -m venv .venv 并激活。真机使用系统 Python。

**课堂操作** 点击短语只会填入输入框，再按发送。消息按时间倒序。保持一个配对页面在前台。不要将 KEY 分享给多人，所有配对页面都能发令且任一页面都能维持心跳。HTTP 无加密，只适合受控的隔离实验网。重启清空会话和最近 16 条消息。模拟每次成功配送都会消耗一个红块，重新开始请重启程序。

| 时间 | 教师操作和讲解 | 请学生观察 |
|---|---|---|
| 0–2 分钟 | 展示蓝块与红块。问“如果只能看照片，能知道盒里装了什么吗？” | 区分视觉证据与推断 |
| 2–4 分钟 | 手机发送“盘点装卸区” | 收到、前往、到达、带框照片。黄框为检测区域，青框为红色区域 |
| 4–6 分钟 | 发送“把红块送到实验室并拍照” | 比较两张照片。请学生说出还缺少什么证据才能认定是同一件物品 |
| 6–8 分钟 | 模拟重启时追加 --red 2，重新配对再配送。真机则放两个分开的红块 | 应停在抓取前。再试 --red 0 |
| 8–10 分钟 | 发送“巡检生产区”，把红卡当模拟报警标记，再“返回起点” | 有红色不代表有泄漏。让学生提出误报例子 |

英文可用 Inspect production / Inspect lab A / Count red blocks / Deliver the red block to lab A / Return home。支持的中英文完整句见 mission.py 的 parse。未知句拒绝执行。不接 WhatsApp、OpenClaw 或开放式大模型，无 API 费用。手机收到单帧标注图和任务状态，无连续视频。

## 2 · 设备和资料核对单（每个教师工位）

| 数量 | 要准备的部件 | 到货前核对 |
|---|---|---|
| 1 套 | ROSMASTER A1 Pro 散件，阿克曼底盘、电机、编码器、转向舵机、驱动及控制板、IMU、车轮、紧固件、配套线束 | 要 A1 Pro 的下位机固件、接线图、板卡版本、串口规则。不要将普通 A1 当作等价底盘 |
| 1 套 | 匹配的 5 关节机械臂及第 6 路夹爪、舵机板和支架 | 确认 /arm6_joints，抓取尺寸及负载，夹爪不压坏泡沫块 |
| 1 套 | Jetson Orin Nano Super 8GB 开发板含载板、散热、无线网络及天线，匹配 NVMe SSD | 建议 256 GB 或更大且容量满足实际镜像，核对板载固件和 JetPack。确认是否已含在套件中 |
| 各 1 | 随套件的二维激光雷达、USB RGB 摄像头及固定支架 | 按对应驱动型号购买，确认能同时看到 /scan 和压缩图像 |
| 1 套 | 厂商配套电池、充电器、稳压供电、总开关、独立可触及的硬件急停 | 核对整车含机械臂峰值供电，急停由实验室技术人员验收，确认制动及失电时机械臂下落风险 |
| 各 1 | 教师笔记本、手机、独立 Wi-Fi 路由器、显示器键鼠、适配 SSD 的 USB 读写盒 | 显示器用于首次启动，笔记本用于写盘及投影，手机只用浏览器 |
| 1 组 | 地面胶带、雷达高度可见的硬纸板墙、红蓝轻质泡沫积木、两个固定托盘、靠位标线、卷尺 | 先量车宽、转弯空间、夹爪开口和工作半径。只用无害道具，远离真正化学品和人员通道 |

向供货方一次索取 SystemFile、Code、Hardware_Info、Introduction_Manual、Script_File、固件、配套 JetPack/ROS 版本清单及恢复方法。官方目录有 Download 分栏，公开教程不能代替完整驱动包。缺少这些时可上模拟课，不能把裸板当作已完成驱动的机器人。不要根据其他版本的板子猜电压、引脚或舵机零位。

## 3 · 从散件和空盘到 ROS 2

1. 在文末官方目录的 00 章节打开 Assembly Videos、User Manual，按板卡版本断电装配。固定底盘、转向、轮组，再装雷达、相机、机械臂、计算板，线缆留出全转向余量。逐项按 Hardware_Info 核对供电和信号，确认各电机与编码器配对。首次上电架空驱动轮、支撑机械臂、清空周围。验收急停后按教程做前轮回中、线速度、角速度和相机标定。
2. 优先用厂商针对该板的匹配系统作驱动基线。按 20721 教程核对 JetPack、解压镜像并写入专用空 SSD；写盘会覆盖目标盘，先确认设备和备份。装回 Jetson，接屏幕键盘启动，设置新密码和隔离 Wi-Fi。此路线仍需自己搭建本项目的手机、任务和视觉服务。
3. **自行编译路线**。若取得的是源码，先按供货清单安装匹配 JetPack、ROS 2 Desktop、Nav2、SLAM、USB 相机及雷达 SDK、串口库、udev 规则和板级依赖。只用供应商为该机型给出的版本。新建工作空间，将官方 Code 中互不重复的 ROS 包放到 src，必须包含底盘、雷达、相机、导航、机械臂接口及自定义控制器。若供应商规定分层构建，先构建接口层，source 后再构建第二层。下面脚本仅处理标准 colcon 工作区，不能生成缺失的专用驱动。已用完整镜像时不要重复叠加同名包。

       sudo apt update
       sudo apt install python3-pil python3-colcon-common-extensions python3-rosdep
       # 只有从未初始化 rosdep 时运行 sudo rosdep init
       rosdep update
       # 下面以 Humble 为例，先确认实际发行版
       source /opt/ros/humble/setup.bash
       bash build.sh "$HOME/coll_ws"
       source "$HOME/coll_ws/install/setup.bash"

4. 镜像路线只需 sudo apt install python3-pil，并检查每个新终端是否已经加载 ROS 环境。若没有，按实际文件 source /opt/ros/发行版/setup.bash 和厂商工作区 install/setup.bash。用 printenv ROS_DISTRO、ros2 pkg prefix yahboomcar_nav、ros2 pkg prefix dofbot_pro_interface、ls -l /dev/serial/by-id/ 核对。串口异常时核对设备规则和用户组。停止出厂自启的重复控制、巡逻或远程遥控进程，确保只有一个底盘驱动节点。以下命令在车载机上运行，需 GUI 的终端用车载桌面。

## 4 · 建图与实车首跑

布置一个可掉头的环形通道，外圈依次设 home 起点、dock 装卸、lab 实验室、plant 生产观察点。靠位时托盘应在手臂可达区，相机看得到托盘。先手推测量或低速实测转弯包络，留出停车余量。胶带对雷达不可见，禁区要有实体隔离。该程序没有虚拟围栏。固定墙体和托盘后再建图。每条 launch 在独立已加载环境的终端执行。

**第一次建图**（只开建图组）

    ros2 launch yahboomcar_nav map_gmapping_launch.py
    ros2 launch yahboomcar_nav display_map_launch.py
    ros2 run yahboomcar_ctrl yahboom_keyboard

教师按终端提示低速开一圈回到起点，确认墙体重合。另开终端保存地图，先备份同名文件。

    ros2 launch yahboomcar_nav save_map_launch.py map_name:=map

确认生成 map.yaml 和 map.pgm，再停止上述建图与键盘节点。源码版需核对保存路径与 launch 文件中的固定路径。

**每次上课**（导航组）

    ros2 launch yahboomcar_nav laser_bringup_launch.py
    ros2 launch yahboomcar_nav display_nav_launch.py
    ros2 launch yahboomcar_nav navigation_teb_launch.py map:=$HOME/yahboomcar_ros2_ws/yahboomcar_ws/src/yahboomcar_nav/maps/map.yaml
    ros2 launch usb_cam camera.launch.py

替换为实际地图路径。已有相机时跳过相机启动。若只有 /usb_cam/image_raw，可安装对应发行版的 compressed_image_transport，检查发布节点是否支持压缩图，必要时按 image_transport 的 republish 工具配置转换，再改 config.json。不能把 raw 话题直接填入 compressed 配置。

在 RViz 用 2D Pose Estimate 设真实位置和朝向，确认激光点云与墙重合。先由教师使用 Nav2 Goal 单点测试。检查本机 Nav2 控制器已配置低速、停车距离、足迹、障碍物检测和速度超时，阿克曼不能原地旋转。确认没有其他速度发布者干扰。回到项目目录：

    bash check.sh
    python3 robot.py home

车辆停稳在起点后输入 YES 保存。再将车依次开到每个目标并停稳，在对应位置分别运行以下命令。坐标来自 map → base_link 的 TF，单位米和弧度。若实际为 base_footprint，修改 config.json 的 base。

    python3 robot.py dock
    python3 robot.py lab
    python3 robot.py plant

检查 config.json 四个点位不同，备份并与地图成套保存。移动墙体或重建地图后重新记录。保持机械臂列表为空，先跑巡检。

    python3 server.py --real --bind 192.168.8.10

这里换成车载机地址。手机重新配对并发送“巡检生产区”。**每一段导航前必须在教师前台终端输入大写 YES**。核对实车到位和新图时间。若只收到“前往”，先查看教师终端。检查黄框位置，roi 为左、上、右、下四个 0–1 比例。若照片无图，检查话题类型、时间戳、相机和 ROS 时钟。软件只接受请求之后带新时间戳的压缩帧。单段导航限 100 秒，授权限 60 秒。

## 5 · 机械臂固定工位示教（进阶）

程序只支持固定治具内唯一红块的示教回放。不能根据任意位置的像素自动计算抓取姿态。不要把“Nav2 到达”当作毫米级对准。

1. 停止导航与相机组后单独示教。按 20578 章节启动下列命令，每行一个终端。集成驱动也会打开底盘串口，不能与 laser_bringup 的同名驱动同时运行。

       ros2 launch dofbot_pro_driver A1pro_camera_arm.launch.py
       ros2 run movelt_demo arm_pose_monitor
       ros2 interface show dofbot_pro_interface/msg/ArmJoints

2. 由教师按官方拖动示教步骤支撑机械臂、释放扭矩、记录舵机角度并恢复扭矩。确认记录的是目标接口使用的舵机角度而非 JointState 弧度。每行写入 [关节1,关节2,关节3,关节4,关节5,夹爪,毫秒]，均为整数。程序只接受 0–180 度和 1500–5000 ms，实际范围必须再受机械限位约束。没有通用安全角度。
3. 在 config.json 的 arm.pick 数组依次放入张爪接近、下降、夹持、提升、收回行驶姿态各行。arm.place 数组依次放入保持夹持接近、下降、松开、抬升和收回各行。角度和时长以每台实测为准。两组都要配置。先用厂商工具验证每段空载轨迹和夹持姿态，再测试轻质块，检查与车体、托盘和相机是否干涉。
4. 关闭示教组，重新启动导航组。在车载机运行 bash check.sh arm。确认 /arm6_joints 只有一个正确的驱动订阅者；缺少订阅时需用该版本支持机械臂的底盘驱动替换导航启动文件中的底盘驱动，不能双开。缺少该集成时仅运行巡检。
5. 重启真机服务。装卸区红块置于唯一固定槽，实验室托盘为空。发送配送。教师按顺序确认导航到 dock、对位允许抓取、抓取成功、导航到 lab、对位允许放置、放置完成。任何不对齐都直接回车拒绝。程序采用定时发布，未读回夹持力或关节到位反馈，目标照片不能证明物品身份。
6. 手机取消或心跳丢失超过约 5 秒会请求取消导航并阻止后续动作。**已发出的舵机动作可能继续，进程崩溃也可能留下导航目标。软件取消不具备硬件急停能力。** 现场异常先用独立硬件急停，核实车体停稳、机械臂和负载状态，清除所有目标并复位后再运行。教师全程在场，禁止对人或实际危险品操作。

## 6 · 现场验收和学生设计

| 实测项目 | 通过条件 | 记录 |
|---|---|---|
| 生产区巡检 3 次 | 正确到点、真实照片、角度可用，照片与现场一致 | __ / 3 |
| 分别放 0、1、2 个红块 | 仅 1 个时可进入教师抓取授权，其他不动臂 | __ / 3 |
| 导航途中取消、手机断网 | 分别验证停车与无后续动作，记录停车距离 | __ |
| 取放重复 5 次 | 记录靠位误差、夹取、掉落、最终照片与人工核对 | __ / 5 |
| 遮挡、反光、相邻块 | 记录误报漏报，讨论为何颜色计数可能失效 | __ |

颜色算法把黄框缩放到 160×120，保留 R>105 且 R>1.65G、R>1.65B 的像素，再计数面积至少 100 像素的四连通区域。相接目标可能合并，红色背景也会误报。遇到疑问由教师拒绝执行。模拟器可以测正常与异常分支，不能替代上表实测。

学生复用项目时先画新场地，说明谁需要机器人、每区任务、证据及何时停下。可保留四个内部点位键并重录坐标，在 mission.py 的 parse 增加句子、在 index.html 的 examples 按钮列表同步改文案。换检测对象需改 analyze 并重新测试。建议每组交一张平面图、一份任务表、一段手机实录和一次失败分析。

## 官方资料索引

- [A1 Pro 教程目录、装配与下载分栏](https://www.yahboom.net/study/ROSMASTER-A1PRO/20545)
- [Jetson SSD 系统恢复](https://www.yahboom.net/study/ROSMASTER-A1PRO/20721)
- [建图和地图保存](https://www.yahboom.net/study/ROSMASTER-A1PRO/20556)
- [导航与 RViz 定位](https://www.yahboom.net/study/ROSMASTER-A1PRO/20561)
- [USB 相机及压缩话题](https://www.yahboom.net/study/ROSMASTER-A1PRO/20566)
- [机械臂驱动与示教](https://www.yahboom.net/study/ROSMASTER-A1PRO/20578)
- [厂商 WhatsApp 方案，独立于本项目](https://www.yahboom.net/study/ROSMASTER-A1PRO/20609)
- [厂商多模态视觉](https://www.yahboom.net/study/ROSMASTER-A1PRO/20614)
