# RobotLab 6.2 | COLL/CSCI 100

Open docs/index.html directly in a WebGL 2 browser. The page bundles React, UI SDK, the simulator, and its styles. No registry credentials, API key or server are needed at runtime.

## Classroom demo

1. Send the prefilled "Move S1 to Clean lab" with Enter or the arrow. Shift+Enter inserts a line break. The square pauses the task. Resume continues it. Cancel requests a return when available.
2. Watch the robot pick up S1 and deliver it. The transcript includes camera snapshots. Use Arm detail for a close-up or Overhead for the route.
3. Click Edit layout. Shorten Wall 1, preview the new path, and apply. Export JSON to preserve your initial design. Try importing examples/Blocked.json, then restore access by shortening the wall.
4. Test the Two red crates scenario and answer the clarification with "The left red one".

Commands are parsed locally using keywords. This is a single-robot simulation with static obstacles, simulated images and kinematic grasping. It does not connect to a cloud model or real hardware.

## Develop and publish

Use Node 24 and npm. Run npm ci, then npm run build. Edit src/base.html for the simulation, src/main.tsx for the bridge and the two component modules for the interface. The supplied ChatThread was adapted as a controlled transcript. The supplied AiComposer handles text commands in place of its embedded input. Styles are custom. Attachments and scripted sample replies are disabled. No Pro registry download is required for these supplied-source adaptations.

If GitHub Pages serves /docs, copy docs/index.html to docs/v6-2.html in the published branch to retain the previous edition. For a root publishing directory put v6-2.html in the root. The source ZIP is for editing. Only the generated HTML is needed for deployment. Check your component redistribution rights before publishing.
