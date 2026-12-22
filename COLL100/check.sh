#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
echo "ROS_DISTRO ${ROS_DISTRO:-unset}"
python3 -c 'import PIL,rclpy,nav2_msgs,tf2_ros,sensor_msgs,action_msgs'
for pkg in yahboomcar_nav yahboomcar_bringup usb_cam; do ros2 pkg prefix "$pkg"; done
ros2 action list -t | grep -F '/navigate_to_pose [nav2_msgs/action/NavigateToPose]'
ros2 lifecycle get /bt_navigator | grep -w active
ros2 topic info /scan
camera=$(python3 -c 'import json;print(json.load(open("config.json"))["camera"])')
ros2 topic info "$camera" | grep 'sensor_msgs/msg/CompressedImage'
timeout 8 ros2 topic echo "$camera" --once --field header
timeout 8 ros2 topic echo /scan --once --field header
ros2 topic info /cmd_vel -v
if [[ "${1:-}" == arm ]];then
  ros2 interface show dofbot_pro_interface/msg/ArmJoints
  ros2 topic info /arm6_joints -v
fi
echo "Read-only checks finished. Verify TF, localization and physical stop separately."
