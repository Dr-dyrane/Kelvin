# Path sheet interaction pattern

The Path hero stays behind its rising trail. Core trail is the right-hand index in the same utility row; it has a compact visible title and jumps to a named checkpoint without scrolling through unrelated lessons. The dock stays unchanged.

The trail index is the first mobile sheet to use the new release behavior. Study options is the next screen to use it; related groups still open inside that same sheet. The gesture starts on the grabber, tracks the finger vertically, and uses recent speed and travel to choose whether to close or return to rest. A slight pull does not dismiss. Grabbing again during a settle picks up the current position. The content scrolls normally without moving the page behind it. The open and close controls work without a gesture, and Reduce Motion avoids the moving treatment. No gesture changes in Proctor.

Cycle guide now shares the mobile swipe; a short pull stays in the current P/T or check view and Back still returns one step. A closing swipe exits to the original trigger. Real-iPhone feel and top/bottom edge checks are still open. Do not change app-wide scroll or apply mobile dismissal to desktop side panels.

Regression check: the mobile browser suite asserts that both sheets use the glide handler, and that grabbing during a settle resumes from the current offset rather than restarting.
