# RobotLab 11.8 | Scenario Designer

## Save a layout

Press Save or Ctrl/Cmd + S to replace the single local map in this browser. Open Map files → Restore local map to recover it. On phones, open Settings first. Download JSON for a portable copy. Save keeps the current assignment. To include a preview route, choose Use destination before saving. Saving does not run a task or send a layout.

## Travel without cargo

Close the designer with × to use Mission control. Select No cargo and a destination, then press Send (Go on a paired phone). If the selectors are hidden, select Use command form. You can also type Go to Intake, Move to Hood or Go to Home. Send each command separately and wait for arrival. Named equipment requires a reachable stopping point beside it. The robot posts a simulated image on arrival.

To deliver cargo, type Move S1 to Analysis. An explicit navigation command clears a pending clarification. Finish or cancel an active task first. To practice without any crates, import examples/Navigation.json and apply the layout.

## Linked delivery on one floor

Select Bay 3 to Analysis and Load. Alternatively import examples/Bay-3.json. The analyst requests a sealed mock sample via a transfer tray. In Edit task, set Pickup to S1 at Intake, Delivery to Bay 3 and Continue to to Analysis. Close the panel and select Run route. On a paired phone, submit the layout for approval, then select Run route in the replies. Move is still a single delivery.

Orange shows the pickup path, green the first delivery and purple the onward trip. The same robot releases the box on the transfer tray and immediately collects it again. There is no simulated inspection or handoff to another robot. Select Finish here for a one-stop delivery. To start directly at Bay 3, put a crate there and select it under Pickup. Routes support a single intermediate stop.

## A single floor and one delivery

Open docs/index.html in a WebGL 2 browser. The editor opens directly on the chemistry teaching lab. The lab is a fictional floor plan for a classroom simulation. No real sample, chemical handling or physical robot is involved.

1. Read the task. The analyst needs a sealed mock sample after the intake team checks its ID. The operator decides when the box is ready.
2. Find Home, Intake and Analysis on the 24 × 22 m floor. Six double-sided benches form two cross aisles and a central passage. The robot must leave clearance around the partition and equipment. Orange connects the start to pickup and green connects pickup to delivery.
3. Predict the path, then choose Run delivery. Observe pickup, movement and release. The mission thread reports simulated travel and time. For a close-up choose Arm detail.
4. Reopen Edit layout. Suppose a team needs more work space. Extend Bench C eastward by increasing its width from 5.8 m to 7.0 m and changing its X position from −4.4 to −3.8 m. Can the robot still use the central passage? Record the new distance and explain the difference. A red mark indicates an access or layout problem. Undo restores the previous edit.

## Compare destinations

Select Two analysis docks and press Load. The isometric editor shows one floor. Top view changes only the camera. Select Analysis 2 on the floor or tap its label. Orange leads to the pickup, green shows the assigned delivery, and dashed blue previews the other delivery. The overall distances include pickup. Select the original dock to leave preview mode. Use destination confirms a new choice without starting the robot. Run delivery starts the simulation. On a paired phone choose Send layout, wait for approval and tap Move. Save after confirmation to export the new assignment. The same example is in examples/Two-Analysis.json.

## Design your own map

Use New map for a blank floor or select an example and press Load. Place two stations, then drag a crate onto one of them. Equipment is solid. Choose an object and edit its name and size. On a phone tap Edit. Advanced contains coordinates and clearance. Edit task or tap the phone task text to set a need, a crate and a destination. Map files (Settings → Map files on phones) saves a starting layout as JSON or exports a PNG. The exported isometric picture depicts the same single floor. Only a structurally valid map can be saved. Blocked drafts can be saved as JSON but cannot run. Use examples/chemistry.json to restore the demonstration.

## Option A | GitHub Pages

Publish docs/index.html as v11.8.html in the existing Pages publishing folder. Open the resulting HTTPS URL on the computer. Do not publish the source ZIP or personal credentials. The page uses PeerJS Cloud for signaling and Google STUN for direct WebRTC connectivity only when pairing. It does not use a paid TURN relay. The provider sees connection metadata. Some networks prevent a direct connection. If pairing fails, use option B on a trusted network that allows communication between devices.

## Option B | Classroom LAN

1. Install Node.js 24 with npm on the computer. Extract this ZIP. Open a terminal in the folder containing package.json.
2. Run npm ci once with internet access. Then run npm run lan. Keep the terminal open.
3. On the computer, open the printed address for the shared local network, for example http://192.168.1.20:8080/?lan (replace the IP with the actual computer address). Do not use localhost or 127.0.0.1 for a real phone.
4. Join the same trusted Wi-Fi with the phone. If devices cannot reach one another on campus Wi-Fi, try a private network that permits device-to-device connections. This mode uses local HTTP and WebSocket on port 8080 without TLS. Use only for non-sensitive simulated classroom tasks. Do not expose this port to the public internet. Ctrl+C stops the server.

## Pair and run

- On the computer, close the starting editor with × and select Pair phone. Scan the QR with the phone camera and open the link in a browser within two minutes. Alternatively use Copy link on HTTPS. Do not post the invitation publicly.
- Check that both devices show the same confirmation code before clicking Approve phone. Do not approve unexpected requests.
- Select S1 and Analysis on the phone and tap Move. Alternatively type Move S1 to Analysis. The computer shows five synchronized views. Select Arm detail for the close-up.
- On the phone, watch status changes and scroll through the received images. Snapshot requests a new simulated front camera still. Pause and Resume control motion. Cancel requests a return where supported. Edit layout is available between missions.
- On the computer use Phone linked, then End session before switching students. Dropping the connection does not stop an ongoing simulation. Pair again after a reload or disconnect. This is a one-controller demo, not a multi-user classroom queue.

A paired phone submits edits for computer review. After approval tap Move on the phone. Running the standalone HTML file does not pair devices. Both devices should use the same release.

## Build

Use npm ci and npm run build. The generated docs/index.html contains the application and notices. Public Pages pairing and physical phones should be tested on the classroom network.

## Chemistry lab visuals

The default room is a teaching simulation. Island bench, Reagent shelf and Analyzer are movable components in the Chemistry lab kit. Use Go to Bench D to see an island up close. The original sparse layout remains available in examples/Compact.json.

Maps with a fume hood or a title containing Chemistry or Chemical Lab use the laboratory finish. Try Go to Workbench and Go to Hood separately. The robot prefers the front of named benches, sinks and hoods when accessible. The equipment is illustrative. The editor and exported maps use simplified geometry.

## Small-screen simulator
Close the designer or run the route. Map shows stations and cargo. Tap an object for its name. Open Commands to dispatch a job. Choose 3D to follow the robot or Camera for a directional view, arm detail, four cameras or the original general view. Open Settings to pair another device. The paired remote still uses its dedicated controls.
