# RobotLab 7.2

Open docs/index.html directly in a WebGL 2 browser. The page bundles React, UI SDK, the simulator, and its styles. No registry credentials, API key or server are needed at runtime.

## Build a facility

1. Select Edit layout. Choose width and length independently from 10 to 24 metres in 0.2 m steps. New map starts over with a single Home parking space. Resize keeps existing components and moves outlying centers toward the edge. Check for overlaps after shrinking.
2. Drag Station onto the grid twice. The arrow connects the robot stop to the tray. Select a station to rename it, change its direction or set the start. Place Parking to relocate Home and start there. One vehicle uses one home base.
3. Drag Crate onto a tray or its numbered stop. Set its ID and color in the inspector. Each of the eight possible stations holds three crates. Clear an ID to remove it.
4. Place Wall, Tank or Rack, then change width and depth. Drag to reposition. Rotate with R, remove with Delete and undo with Undo. On touchscreens select a piece and tap the map. A maximum of 36 obstacles is supported.
5. Test routes with the two selectors. All stops must be reachable from the start before Apply & reset. Export JSON saves the initial design. Version 6 layouts import at 14 × 18.8 m.
6. Try Build kit · K1 for the 20 × 14 m example. Run route delivers K1 to Bay 2. General view shows five synchronized views. Click a view to enlarge it and use General view to return. Choose Arm detail for a gripper close-up. On phones the four cameras sit below the map.

## Classroom demo

1. Send the prefilled "Move S1 to Clean lab" with Enter or the arrow. Shift+Enter inserts a line break. The square pauses the task. Resume continues it. Cancel requests a return when available.
2. Watch the robot pick up S1 and deliver it. The transcript includes camera snapshots. Use Arm detail for a close-up or Overhead for the route.
3. Click Edit layout. Shorten Wall 1, preview the new path, and apply. Export JSON to preserve your initial design. Try importing examples/Blocked.json, then restore access by shortening the wall.
4. Test the Two red crates scenario and answer the clarification with "The left red one".

Commands are parsed locally using keywords. This is a single-robot simulation with static obstacles, simulated images and kinematic grasping. It does not connect to a cloud model or real hardware.

## Develop and publish

Use Node 24 and npm. Run npm ci, then npm run build. Edit src/base.html for the simulation, src/main.tsx for the bridge and the two component modules for the interface. The supplied ChatThread was adapted as a controlled transcript. The supplied AiComposer handles text commands in place of its embedded input. Styles are custom. Attachments and scripted sample replies are disabled. No Pro registry download is required for these supplied-source adaptations.

If GitHub Pages serves /docs, copy docs/index.html to docs/v7-2.html in the published branch to retain the previous edition. For a root publishing directory put v7-2.html in the root. The source ZIP is for editing. Only the generated HTML is needed for deployment. Check your component redistribution rights before publishing.

## Screen layout

The desktop console uses the available viewport height. The conversation scrolls independently. Below 911 px wide, use Missions to open the chat and Back to map to return. Guide opens the student instructions. For very short windows below 520 px high, allow vertical scrolling.
