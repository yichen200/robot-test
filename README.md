# RobotLab 10.3 | Desktop and mobile layout studio

## First delivery
Open Mission control. Choose a crate and destination to fill the command, or type a command. Press Send or Enter to execute. Use delivery form restores the selectors. Pause to see rerouting and cancellation options. Menu contains the layout editor, phone pairing, scenarios and camera settings.

The computer runs the WebGL 2 simulation. A single approved phone sends text commands and receives status and simulated front-camera stills. This does not operate physical hardware, record real cameras, send SMS, or stream live video to the phone. Keep both browsers awake and the simulation tab in the foreground. Opening the HTML file directly works only for solo simulation.

## Option A | GitHub Pages

Publish docs/index.html as v10-3.html in the existing Pages publishing folder. Open the resulting HTTPS URL on the computer. Do not publish the source ZIP or personal credentials. The page uses PeerJS Cloud for signaling and Google STUN for direct WebRTC connectivity only when pairing. It does not use a paid TURN relay. The provider sees connection metadata. Some networks prevent a direct connection. If pairing fails, use option B on a trusted network that allows communication between devices.

## Option B | Classroom LAN

1. Install Node.js 24 with npm on the computer. Extract this ZIP. Open a terminal in the folder containing package.json.
2. Run npm ci once with internet access. Then run npm run lan. Keep the terminal open.
3. On the computer, open the printed address for the shared local network, for example http://192.168.1.20:8080/?lan (replace the IP with the actual computer address). Do not use localhost or 127.0.0.1 for a real phone.
4. Join the same trusted Wi-Fi with the phone. If devices cannot reach one another on campus Wi-Fi, try a private network that permits device-to-device connections. This mode uses local HTTP and WebSocket on port 8080 without TLS. Use only for non-sensitive simulated classroom tasks. Do not expose this port to the public internet. Ctrl+C stops the server.

## Pair and run

- On the computer, select Menu → Pair phone. Scan the QR with the phone camera and open the link in a browser within two minutes. Alternatively use Copy link on HTTPS. Do not post the invitation publicly.
- Check that both devices show the same confirmation code before clicking Approve phone. Do not approve unexpected requests.
- Select S1 and Clean lab on the phone and tap Move. Alternatively type Move S1 to Clean lab. The computer shows five synchronized views. Select Arm detail for the close-up.
- On the phone, watch status changes and scroll through the received images. Snapshot requests a new simulated front camera still. Pause and Resume control motion. Cancel requests a return where supported. Edit layout is available between missions.
- On the computer use Phone linked, then End session before switching students. Dropping the connection does not stop an ongoing simulation. Pair again after a reload or disconnect. This is a one-controller demo, not a multi-user classroom queue.
- If the QR is missing, check that the computer opened the hosted URL and not a local file. If a browser suspends the tab, bring it to the foreground and pair again.

## Mobile building controls

- Open Edit layout on a paired phone, or on a narrow standalone browser (up to 910 CSS pixels wide). The angled view is an isometric drawing of the layout. The computer runs the 3D simulation.
- Use Floor size to resize or start over. Drag a piece upward from the shelf or select it and tap the floor. Swipe the shelf sideways or filter by category. Select a station, then tap its Edit button to change the name, orientation and crate slots. Place a crate on a station.
- Move pieces by dragging. Drag empty ground to pan, pinch to zoom, tap Fit to reset the view or switch to Top view. In landscape, drag left from the component tray. Open Settings → Map files for local storage and JSON files.
- Send layout submits a copy for review. The computer may adjust it before selecting Apply & reset, or Discard. Until approved, the active facility does not change. In standalone mode Apply layout runs the facility locally. A new plan resets the cargo to the designed starting positions. Save the draft before closing the editor or changing sessions.
- If pairing drops during review, reconnect before sending again.

## Validation

Local WebSocket pairing, phone controls, state and three image deliveries were exercised in Chromium with a phone-sized tab and a desktop tab in an accelerated simulation. Public PeerJS connectivity and real phone hardware still need a test on the target network.

## Build a facility

1. Select Edit layout. Choose width and length independently from 10 to 24 metres in 0.2 m steps. New map starts over with a single Home parking space. Resize keeps existing components and moves outlying centers toward the edge. Check for overlaps after shrinking.
2. Drag Station onto the grid twice. The arrow connects the robot stop to the tray. Select a station to rename it, change its direction or set the start. Place Parking to relocate Home and start there. One vehicle uses one home base.
3. Drag Crate onto a tray or its numbered stop. Set its ID and color in the inspector. Each of the eight possible stations holds three crates. Clear an ID to remove it.
4. Place Wall, Tank or Rack, then change width and depth. Drag to reposition. Rotate with R, remove with Delete and undo with Undo. On touchscreens select a piece and tap the map. A maximum of 36 obstacles is supported.
5. Access is checked automatically. Red marks indicate blocked stops or conflicts. All stops must be reachable from the start before Apply & reset. Map files → Download JSON saves the initial design. Version 6 layouts import at 14 × 18.8 m.
6. Try Build kit · K1 for the 20 × 14 m example. Run route delivers K1 to Bay 2. General view shows five synchronized views. Click a view to enlarge it and use General view to return. Choose Arm detail for a gripper close-up. On phones the four cameras sit below the map.

## Classroom demo

1. Send the prefilled "Move S1 to Clean lab" with Enter or the arrow. Shift+Enter inserts a line break. The square pauses the task. Resume continues it. Cancel requests a return when available.
2. Watch the robot pick up S1 and deliver it. The transcript includes camera snapshots. Use Arm detail for a close-up or Overhead for the route.
3. Click Edit layout. Shorten Wall 1, preview the new path, and apply. Map files → Download JSON to preserve your initial design. Try importing examples/Blocked.json, then restore access by shortening the wall.
4. Test the Two red crates scenario and answer the clarification with "The left red one".

Commands are parsed locally using keywords. This is a single-robot simulation with static obstacles, simulated images and kinematic grasping. It does not connect to a cloud model or real hardware.

## Develop and publish

Use Node 24 and npm. Run npm ci, then npm run build. Edit src/base.html for the simulation, src/main.tsx for the bridge and the two component modules for the interface. The supplied ChatThread was adapted as a controlled transcript. The supplied AiComposer handles text commands in place of its embedded input. Styles are custom. Attachments and scripted sample replies are disabled. No Pro registry download is required for these supplied-source adaptations.

If GitHub Pages serves /docs, copy docs/index.html to docs/v10-3.html in the published branch to retain the previous edition. For a root publishing directory put v10-3.html in the root. The source ZIP is for editing. Only the generated HTML is needed for deployment. Check your component redistribution rights before publishing.

## Screen layout

The desktop console uses the available viewport height. The conversation scrolls independently. Below 911 px wide, use Missions to open the chat and Back to map to return. Guide opens the student instructions. For very short windows below 520 px high, allow vertical scrolling.

## Desktop studio
Open Edit layout to use the same isometric rendering as the phone. Drag from Build Kit or select a piece and click the floor. Scroll over a point to zoom, drag empty space to pan, and use Fit to reset. Top view keeps the same editor. Blueprint switches to the original engineering grid. The desktop reviews a submitted phone layout before applying it. Both devices should open the same release.

## Student maps
Use Menu → Edit layout → Map files. In the mobile editor use Settings → Map files. Name the scenario and team, explain the need and choose the demonstration task. JSON stores the starting layout, not live robot state. A structurally valid unfinished draft can be reopened. Under PNG style, choose Scene + route for a 2560 × 1440 slide, Scene only for a clean isometric rendering, or Blueprint for the top view. Exports frame the full floor regardless of editor zoom. Scene only accepts a structurally valid draft. Each route export requires a valid layout with reachable stops and an available destination. Gold shows the approach and teal shows delivery. The planned distance includes both legs. 

Open a JSON map → Apply & reset restores a runnable design. The example in examples/Team-01-Campus-library-returns.json is paired with a PNG. See examples/COLL100-Scenario-Design.pdf for the student activity.

## Scene kits in 10.0
Open Menu → Edit layout. Under Site, select a floor and press Load to replace the current layout, or choose New map to build on an empty floor. Under Build kit, switch collections without replacing the floor. On mobile, switch collections immediately above the cards. Templates are under Floor size. Drag a piece onto the floor or select it and tap a location.

| Kit | Delivery docks | Fixed equipment |
| --- | --- | --- |
| Hospital | Pharmacy, Ward desk | Patient bed, Supply cart, Privacy screen, Med cabinet |
| Library | Book returns, Sorting | Bookshelf, Study desk, Self checkout, Book cart |
| Chemistry lab | Sample intake, Analysis | Lab bench, Fume hood, Safety cabinet, Wash station |

A DOCK is a named station with three crate slots and a robot stop. Rename it or change its direction in the inspector. Place crates on docks. Furniture and equipment are static obstacles, including carts. The robot handles simulated crates only. No clinical or chemical operations are modeled.

Choose Map files to save a project as JSON or export a labeled floor plan as PNG. Use RobotLab 10.3 on both devices for new maps. Older builds cannot load the new furniture types. The examples folder contains hospital.json, library.json and chemistry.json.

## Design your own setting
Open Menu → Edit layout. In Site, choose Neighborhood and Load for a worked example. For a blank site set the dimensions and choose New map. Select Custom shapes in Build kit to mix assets without replacing your floor. Drag an item onto the floor or tap its card and then tap the floor. Select it and edit Map label (up to 22 characters), width and depth. On phones tap Edit on the selected item. Use Advanced to enter precise coordinates or show clearance. Blank block is a generic solid.
 
All scenery is treated as a solid obstacle. A label alone does not create a destination. Add a Station next to a building, give the station a distinct name, and leave its approach clear. Use two stations and a crate to test a delivery. Parking sets Home. The Neighborhood example uses a small indoor test floor representing a residential block. Run "Move P1 to East lobby". Try moving a planter, then compare the planned paths.

Map files saves editable JSON. Scene + route and Blueprint include object labels. Scene only hides labels. The simulator shows map labels in the bird's-eye view. Dense designs may hide overlapping labels. Use this build on both devices.

## Automatic access checks
Open examples/Blocked.json via Map files. Select the long wall and reduce Depth from 14 to 8 m. The red marks clear when a detour becomes possible. Undo to see the warning again. Layout studio checks every stop from the selected start using the simulation planner. It also checks docking space, the gripper approach and intersecting footprints. When a route is impossible a separate diagnostic search highlights a possible passage to widen. This is a suggestion and never a robot command. The simulation still requires a valid map with at least two cargo stations and one crate. You can save a structurally valid blocked draft in Map files.
