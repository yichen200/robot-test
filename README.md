# COLL 100 · Robot Lab

Can a robot safely choose a package from a short text message? Run a delivery, inspect the evidence, and try again with two identical targets.

## Start in a browser

Download the repository, extract it and open **docs/index.html** locally. No account, server, network or hardware is needed. To publish the demo, see [GitHub Pages setup / 中文发布步骤](PUBLISH.md).

1. Press **Send** to deliver a single red block from the loading dock to Lab A.
2. Select **2 · Ambiguous** and press **Send** again. Explain why the robot paused.
3. Try **0 · Missing**. Then reset to **1 · Normal** and compare the two simulated snapshots.
4. Design a second facility. Name the zones, define the handoff conditions and explain when an operator should take over.

Shortcuts fill the input. Press Send to submit. Stop interrupts a mission. Reset clears the session. English and selected Chinese commands are recognized by exact matching.

## Three ways to use this repository

| Mode | Entry point | What runs |
| --- | --- | --- |
| GitHub Pages / offline | docs/index.html | Animated schematic and synthetic images. Each browser runs its own simulation. |
| Local network | COLL100/server.py | Python simulation with a phone client. The page in COLL100 needs this server. |
| Supervised hardware experiment | COLL100/server.py --real | Experimental A1 Pro adapter requiring installed ROS 2 packages, calibration, physical safeguards and instructor approvals. No hardware validation yet. |

From a terminal with Python 3.10–3.12 in a virtual environment:

    cd COLL100
    python -m pip install -r requirements.txt
    python test_demo.py -v
    python server.py

Visit http://127.0.0.1:8080 and enter the pairing key shown in the terminal. See [Instructor guide (中文)](COLL100/README.md) for LAN and hardware details. Keep robot controls off the public Internet. Do not commit Wi-Fi credentials, tokens, private maps or live calibration files.

## Scope

This is an educational prototype. The browser demo uses scripted motion and scene data, without ROS, a vision model or a connection to hardware. The local Python simulation uses color segmentation. Vendor software and firmware are separate dependencies. See the repository license, if provided, for reuse terms.
