#!/usr/bin/env bash
# Run in a fresh terminal with only the matching base ROS 2 underlay sourced.
set -eo pipefail
: "${ROS_DISTRO:?source your base ROS setup.bash first}"
: "${1:?supply a fresh workspace with vendor packages under src}"
cd "$1"
test -d src
colcon list
rosdep install --from-paths src --ignore-src -r --rosdistro "$ROS_DISTRO"
colcon build --symlink-install --executor sequential
echo "Source $PWD/install/setup.bash in each new terminal after the base ROS setup."
